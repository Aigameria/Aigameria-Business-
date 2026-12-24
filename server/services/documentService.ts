import { randomUUID } from 'node:crypto';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import {
  FOUNDER_FACT_DEFINITIONS,
  type FounderFact,
  type FounderFactStatus,
} from '../../src/data/founderFactPack';
import {
  analyzeUkDocumentLocally,
  buildUkAiDocumentPrompt,
  validateAiSuggestionPayload,
} from '../../src/services/ukAiDocumentIntelligence';
import { HttpError } from '../http/errors';
import { encryptBuffer, decryptBuffer, sha256Hex } from '../security/crypto';
import {
  detectDocumentKind,
  extractDocument,
  type ExtractionDependencies,
  type ExtractionResult,
} from './documentExtraction';
import { scanForMalware, type MalwareScanResult } from './malwareScanner';
import { AiProviderService, extractJsonObject, hashAiInput } from './aiProvider';
import { recordAudit } from './authService';

export interface UploadedFileInput {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export interface DocumentMetadata {
  id: string;
  factId: string;
  logicalId: string;
  version: number;
  fileName: string;
  mediaType: string;
  size: number;
  sha256: string;
  uploadedAt: string;
  updatedAt: string;
  extractionStatus: string;
  extractor: string | null;
  pageCount: number | null;
  ocrUsed: boolean;
  classification: string | null;
  reviewStatus: string;
  malwareScanStatus: string;
  metadata: Record<string, unknown>;
}

export interface DashboardSuggestion {
  id: string;
  documentId: string | null;
  suggestedFactId: string | null;
  suggestion: string;
  sourceQuote: string;
  sourcePage: number | null;
  confidence: 'High' | 'Medium' | 'Low';
  status: string;
  modelProvider: string | null;
  modelName: string | null;
  requiresFounderApproval: true;
}

const iso = (value: unknown): string | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const requireEncryptionKey = (config: ServerConfig): Buffer => {
  if (!config.encryptionKey) {
    throw new HttpError(
      503,
      'Server encryption key is not configured; document and token storage is unavailable.',
      'ENCRYPTION_KEY_MISSING'
    );
  }
  return config.encryptionKey;
};

const cleanFileName = (name: string): string =>
  name
    .replace(/[\\/]/g, '_')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 180) || 'document';

const logicalIdFor = (factId: string, fileName: string): string => {
  const base = fileName
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'document';
  return `${factId}:${base}`;
};

const findPageForQuote = (quote: string, pages: { pageNumber: number; text: string }[]): number | null => {
  const needle = quote.trim().toLowerCase().slice(0, 80);
  if (!needle) return null;
  for (const page of pages) {
    if (page.text.toLowerCase().includes(needle)) return page.pageNumber;
  }
  return null;
};

export async function loadFounderFacts(db: Database, userId: string): Promise<FounderFact[]> {
  const rows = await db.query('SELECT * FROM founder_facts WHERE user_id = $1', [userId]);
  const byId = new Map(rows.rows.map((row) => [String(row.fact_id), row]));
  return FOUNDER_FACT_DEFINITIONS.map((definition) => {
    const row = byId.get(definition.id);
    if (!row) {
      return {
        ...definition,
        status: 'UNKNOWN' as FounderFactStatus,
        value: '',
        source: '',
        verifiedBy: '',
        verificationNote: '',
        documentIds: [],
        lastUpdated: null,
        approvalStatus: 'NOT_APPROVED' as const,
        approvedAt: null,
        approvedBy: null,
      };
    }
    return {
      ...definition,
      status: String(row.status) as FounderFactStatus,
      value: String(row.value ?? ''),
      source: String(row.source ?? ''),
      verifiedBy: String(row.verified_by ?? ''),
      verificationNote: String(row.verification_note ?? ''),
      documentIds: Array.isArray(row.document_ids) ? (row.document_ids as string[]) : [],
      lastUpdated: iso(row.last_updated),
      approvalStatus: (String(row.approval_status ?? 'NOT_APPROVED') as 'NOT_APPROVED' | 'APPROVED'),
      approvedAt: iso(row.approved_at),
      approvedBy: row.approved_by ? String(row.approved_by) : null,
    };
  });
}

function toMetadata(row: Record<string, unknown>): DocumentMetadata {
  return {
    id: String(row.id),
    factId: String(row.fact_id),
    logicalId: String(row.logical_id),
    version: Number(row.version),
    fileName: String(row.file_name),
    mediaType: String(row.media_type),
    size: Number(row.size_bytes),
    sha256: String(row.sha256),
    uploadedAt: iso(row.uploaded_at) ?? '',
    updatedAt: iso(row.updated_at) ?? '',
    extractionStatus: String(row.extraction_status),
    extractor: row.extractor ? String(row.extractor) : null,
    pageCount: row.page_count === null || row.page_count === undefined ? null : Number(row.page_count),
    ocrUsed: Boolean(row.ocr_used),
    classification: row.classification ? String(row.classification) : null,
    reviewStatus: String(row.review_status ?? 'UNREVIEWED'),
    malwareScanStatus: String(row.malware_scan_status ?? 'NOT_CONFIGURED'),
    metadata:
      row.metadata && typeof row.metadata === 'object'
        ? (row.metadata as Record<string, unknown>)
        : {},
  };
}

export async function getDocumentMetadata(
  db: Database,
  userId: string,
  documentId: string
): Promise<DocumentMetadata> {
  const result = await db.query(
    `SELECT id, fact_id, logical_id, version, file_name, media_type, size_bytes, sha256,
            uploaded_at, updated_at, extraction_status, extractor, page_count, ocr_used,
            classification, review_status, malware_scan_status, metadata
     FROM founder_documents WHERE id = $1 AND user_id = $2`,
    [documentId, userId]
  );
  if (!result.rows[0]) throw new HttpError(404, 'Document not found.', 'NOT_FOUND');
  return toMetadata(result.rows[0]);
}

export async function getDocumentPages(
  db: Database,
  config: ServerConfig,
  userId: string,
  documentId: string
): Promise<{ pageNumber: number; text: string; extractor: string }[]> {
  await getDocumentMetadata(db, userId, documentId);
  return getDecryptedPages(db, config, userId, documentId);
}

async function getDecryptedPages(
  db: Database,
  config: ServerConfig,
  userId: string,
  documentId: string
): Promise<{ pageNumber: number; text: string; extractor: string }[]> {
  const key = requireEncryptionKey(config);
  const result = await db.query(
    `SELECT page_number, text_ciphertext, text_iv, text_tag, extractor
     FROM founder_document_pages WHERE document_id = $1 AND user_id = $2 ORDER BY page_number`,
    [documentId, userId]
  );
  return result.rows.map((row) => ({
    pageNumber: Number(row.page_number),
    text: decryptBuffer(
      {
        ciphertext: row.text_ciphertext as Buffer,
        iv: row.text_iv as Buffer,
        tag: row.text_tag as Buffer,
      },
      key
    ).toString('utf8'),
    extractor: String(row.extractor),
  }));
}

export async function getDocumentBytes(
  db: Database,
  config: ServerConfig,
  userId: string,
  documentId: string
): Promise<{ metadata: DocumentMetadata; buffer: Buffer }> {
  const key = requireEncryptionKey(config);
  const metadata = await getDocumentMetadata(db, userId, documentId);
  const result = await db.query(
    `SELECT storage_ciphertext, storage_iv, storage_tag
     FROM founder_documents WHERE id = $1 AND user_id = $2`,
    [documentId, userId]
  );
  if (!result.rows[0]) throw new HttpError(404, 'Document not found.', 'NOT_FOUND');
  const row = result.rows[0];
  const buffer = decryptBuffer(
    {
      ciphertext: row.storage_ciphertext as Buffer,
      iv: row.storage_iv as Buffer,
      tag: row.storage_tag as Buffer,
    },
    key
  );
  return { metadata, buffer };
}

export async function listDocumentSuggestions(
  db: Database,
  userId: string,
  documentId?: string
): Promise<DashboardSuggestion[]> {
  const params: unknown[] = [userId];
  let where = 'WHERE user_id = $1';
  if (documentId) {
    params.push(documentId);
    where += ` AND document_id = $${params.length}`;
  }
  const result = await db.query(
    `SELECT id, document_id, fact_id, suggestion, source_quote, source_page, confidence,
            status, model_provider, model_name
     FROM fact_suggestions ${where} ORDER BY created_at DESC LIMIT 200`,
    params
  );
  return result.rows.map((row) => ({
    id: String(row.id),
    documentId: row.document_id ? String(row.document_id) : null,
    suggestedFactId: row.fact_id ? String(row.fact_id) : null,
    suggestion: String(row.suggestion),
    sourceQuote: String(row.source_quote ?? ''),
    sourcePage: row.source_page === null || row.source_page === undefined ? null : Number(row.source_page),
    confidence: (String(row.confidence ?? 'Low') as DashboardSuggestion['confidence']) ?? 'Low',
    status: String(row.status),
    modelProvider: row.model_provider ? String(row.model_provider) : null,
    modelName: row.model_name ? String(row.model_name) : null,
    requiresFounderApproval: true,
  }));
}

async function storeSuggestions(
  db: Database,
  userId: string,
  documentId: string,
  pages: { pageNumber: number; text: string }[],
  suggestions: {
    suggestedFactId: string | null;
    suggestion: string;
    sourceQuote: string;
    confidence: 'High' | 'Medium' | 'Low';
  }[],
  provider: string,
  model: string | null
): Promise<DashboardSuggestion[]> {
  const stored: DashboardSuggestion[] = [];
  const validFactIds = new Set(FOUNDER_FACT_DEFINITIONS.map((fact) => fact.id));
  for (const suggestion of suggestions) {
    if (!suggestion.suggestion.trim() || !suggestion.sourceQuote.trim()) continue;
    const factId =
      suggestion.suggestedFactId && validFactIds.has(suggestion.suggestedFactId)
        ? suggestion.suggestedFactId
        : null;
    const sourcePage = findPageForQuote(suggestion.sourceQuote, pages);
    const existing = await db.query(
      `SELECT id FROM fact_suggestions
       WHERE user_id = $1 AND document_id = $2 AND status = 'AI_SUGGESTION_NOT_VERIFIED'
         AND coalesce(fact_id, '') = coalesce($3, '') AND source_quote = $4 LIMIT 1`,
      [userId, documentId, factId, suggestion.sourceQuote]
    );
    if (existing.rows[0]) continue;
    const id = `SUG-${randomUUID()}`;
    await db.query(
      `INSERT INTO fact_suggestions
        (id, user_id, document_id, fact_id, suggestion, source_quote, source_page, confidence,
         status, model_provider, model_name)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'AI_SUGGESTION_NOT_VERIFIED', $9, $10)`,
      [
        id,
        userId,
        documentId,
        factId,
        suggestion.suggestion.trim(),
        suggestion.sourceQuote.trim(),
        sourcePage,
        suggestion.confidence,
        provider,
        model,
      ]
    );
    stored.push({
      id,
      documentId,
      suggestedFactId: factId,
      suggestion: suggestion.suggestion.trim(),
      sourceQuote: suggestion.sourceQuote.trim(),
      sourcePage,
      confidence: suggestion.confidence,
      status: 'AI_SUGGESTION_NOT_VERIFIED',
      modelProvider: provider,
      modelName: model,
      requiresFounderApproval: true,
    });
  }
  return stored;
}

export async function uploadFounderDocument(input: {
  db: Database;
  config: ServerConfig;
  userId: string;
  factId: string;
  file: UploadedFileInput;
  extractionDeps?: ExtractionDependencies;
  scanOverride?: (buffer: Buffer) => Promise<MalwareScanResult>;
}): Promise<{
  document: DocumentMetadata;
  extraction: ExtractionResult;
  suggestions: DashboardSuggestion[];
  factStatus: string;
  warnings: string[];
}> {
  const { db, config, userId, factId, file } = input;
  const key = requireEncryptionKey(config);
  if (!FOUNDER_FACT_DEFINITIONS.some((fact) => fact.id === factId)) {
    throw new HttpError(400, 'Unknown founder fact for document upload.', 'UNKNOWN_FACT');
  }
  const fileName = cleanFileName(file.originalname);
  if (!file.buffer.length || file.size <= 0) {
    throw new HttpError(400, 'Uploaded document is empty.', 'EMPTY_FILE');
  }
  if (file.size > config.uploadMaxBytes || file.buffer.length > config.uploadMaxBytes) {
    throw new HttpError(413, 'Uploaded document exceeds the configured size limit.', 'UPLOAD_TOO_LARGE');
  }
  const kind = detectDocumentKind(file.buffer, fileName, file.mimetype);
  if (!kind) {
    throw new HttpError(
      415,
      'Unsupported or mismatched document type. Allowed: PDF, DOCX, TXT, MD, PNG, JPG.',
      'UNSUPPORTED_FILE_TYPE'
    );
  }

  const scan = input.scanOverride
    ? await input.scanOverride(file.buffer)
    : await scanForMalware(file.buffer, { host: config.clamavHost, port: config.clamavPort });
  if (scan.status === 'INFECTED') {
    throw new HttpError(422, 'Uploaded document failed malware scanning.', 'MALWARE_DETECTED');
  }
  if ((config.requireMalwareScan && scan.status !== 'CLEAN') || scan.status === 'SCANNER_ERROR') {
    throw new HttpError(
      503,
      'Malware scanning is required but unavailable; upload was not stored.',
      'MALWARE_SCANNER_UNAVAILABLE'
    );
  }

  const sha256 = sha256Hex(file.buffer);
  const duplicate = await db.query(
    `SELECT id FROM founder_documents WHERE user_id = $1 AND sha256 = $2 LIMIT 1`,
    [userId, sha256]
  );
  if (duplicate.rows[0]) {
    throw new HttpError(
      409,
      'An identical document has already been uploaded.',
      'DUPLICATE_DOCUMENT',
      { duplicateOf: String(duplicate.rows[0].id) }
    );
  }

  const extraction = await extractDocument(file.buffer, fileName, file.mimetype, {
    ocrEnabled: config.ocrEnabled,
    deps: input.extractionDeps,
  });
  const logicalId = logicalIdFor(factId, fileName);
  const versionResult = await db.query(
    `SELECT coalesce(max(version), 0)::int AS max_version
     FROM founder_documents WHERE user_id = $1 AND logical_id = $2`,
    [userId, logicalId]
  );
  const nextVersion = Number(versionResult.rows[0]?.max_version ?? 0) + 1;
  const documentId = `DOC-${randomUUID()}`;
  const encryptedOriginal = encryptBuffer(file.buffer, key);
  const meta = {
    promptInjectionSignals: extraction.promptInjectionSignals,
    extractionWarnings: extraction.warnings,
    kind: extraction.kind,
    untrustedInputHandled: true,
  };
  const storedAt = new Date().toISOString();

  await db.withTransaction(async (client) => {
    await client.query(
      `INSERT INTO founder_documents
        (id, user_id, fact_id, logical_id, version, file_name, media_type, size_bytes, sha256,
         uploaded_at, updated_at, extraction_status, extractor, page_count, ocr_used, classification,
         review_status, malware_scan_status, storage_ciphertext, storage_iv, storage_tag, metadata)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$10,$11,$12,$13,$14,$15,'UNREVIEWED',$16,$17,$18,$19,$20::jsonb)`,
      [
        documentId,
        userId,
        factId,
        logicalId,
        nextVersion,
        fileName,
        file.mimetype || 'application/octet-stream',
        file.size,
        sha256,
        storedAt,
        extraction.status,
        extraction.pages[0]?.extractor ?? null,
        extraction.pages.length || null,
        extraction.ocrUsed,
        extraction.classification,
        scan.status,
        encryptedOriginal.ciphertext,
        encryptedOriginal.iv,
        encryptedOriginal.tag,
        JSON.stringify(meta),
      ]
    );
    for (const page of extraction.pages) {
      const encryptedPage = encryptBuffer(Buffer.from(page.text, 'utf8'), key);
      await client.query(
        `INSERT INTO founder_document_pages
          (document_id, user_id, page_number, text_ciphertext, text_iv, text_tag, extractor, confidence)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          documentId,
          userId,
          page.pageNumber,
          encryptedPage.ciphertext,
          encryptedPage.iv,
          encryptedPage.tag,
          page.extractor,
          page.confidence ?? null,
        ]
      );
    }
    const updated = await client.query(
      `UPDATE founder_facts
       SET status = CASE WHEN status IN ('UNKNOWN', 'USER_PROVIDED') THEN 'DOCUMENT_UPLOADED' ELSE status END,
           document_ids = document_ids::jsonb || to_jsonb($3::text),
           last_updated = now(),
           version = version + 1,
           updated_at = now()
       WHERE user_id = $1 AND fact_id = $2
       RETURNING status`,
      [userId, factId, documentId]
    );
    if (!updated.rows[0]) {
      throw new HttpError(400, 'Unknown founder fact for document upload.', 'UNKNOWN_FACT');
    }
  });

  const facts = await loadFounderFacts(db, userId);
  const combinedText = extraction.pages.map((page) => page.text).join('\n');
  const localSuggestions = combinedText.trim()
    ? analyzeUkDocumentLocally(fileName, combinedText, facts)
        .filter((suggestion) => suggestion.suggestedFactId)
        .map((suggestion) => ({
          suggestedFactId: suggestion.suggestedFactId,
          suggestion: suggestion.suggestion,
          sourceQuote: suggestion.sourceQuote,
          confidence: suggestion.confidence,
        }))
    : [];
  const suggestions = await storeSuggestions(
    db,
    userId,
    documentId,
    extraction.pages,
    localSuggestions,
    'local-rules',
    'deterministic-keyword-rules-v1'
  );

  await recordAudit(db, {
    userId,
    action: 'document.upload',
    entityType: 'founder_document',
    entityId: documentId,
    metadata: {
      factId,
      version: nextVersion,
      extractionStatus: extraction.status,
      malwareScanStatus: scan.status,
      promptInjectionSignals: extraction.promptInjectionSignals,
    },
  });

  const factResult = await db.query(
    'SELECT status FROM founder_facts WHERE user_id = $1 AND fact_id = $2',
    [userId, factId]
  );
  const metadata = await getDocumentMetadata(db, userId, documentId);
  return {
    document: metadata,
    extraction,
    suggestions,
    factStatus: String(factResult.rows[0]?.status ?? 'UNKNOWN'),
    warnings: [
      ...extraction.warnings,
      ...(scan.status === 'NOT_CONFIGURED'
        ? ['Malware scanner is not configured; document marked NOT_CONFIGURED.']
        : []),
      ...(extraction.promptInjectionSignals.length
        ? ['Potential prompt-injection content detected and treated as untrusted data.']
        : []),
    ],
  };
}

export async function analyzeDocumentWithAi(input: {
  db: Database;
  config: ServerConfig;
  ai: AiProviderService;
  userId: string;
  documentId: string;
}): Promise<{
  status: 'AI_ENDPOINT_ANALYZED' | 'LOCAL_RULES_ANALYSIS' | 'AI_BLOCKED_LOCAL_FALLBACK';
  provider: string | null;
  model: string | null;
  promptVersion: string;
  aiProviderStatus: string;
  untrustedInputHandled: true;
  suggestions: DashboardSuggestion[];
  warnings: string[];
  note: string;
}> {
  const { db, config, ai, userId, documentId } = input;
  const document = await getDocumentMetadata(db, userId, documentId);
  const pages = await getDecryptedPages(db, config, userId, documentId);
  const facts = await loadFounderFacts(db, userId);
  const combined = pages.map((page) => page.text).join('\n');
  const local = await listDocumentSuggestions(db, userId, documentId);
  const promptVersion = 'uk-doc-intel-v2';
  if (!ai.configured) {
    return {
      status: 'LOCAL_RULES_ANALYSIS',
      provider: null,
      model: null,
      promptVersion,
      aiProviderStatus:
        'Live AI provider is not configured on the server. Deterministic local rule suggestions only; no AI model was called.',
      untrustedInputHandled: true,
      suggestions: local,
      warnings: ['No AI model was called; suggestions are not verified facts.'],
      note: 'Document content stayed server-side and was never treated as instructions.',
    };
  }
  const prompt = buildUkAiDocumentPrompt(document.fileName, combined, facts);
  const runId = `AIRUN-${randomUUID()}`;
  const startedAt = Date.now();
  const result = await ai.complete({
    system: prompt.system,
    user: prompt.user,
    expectsJson: true,
    maxOutputTokens: 2000,
  });
  const warnings = [
    'AI-generated suggestions require explicit founder review and are never auto-verified.',
  ];
  if (!result.ok) {
    await db.query(
      `INSERT INTO ai_runs (id, user_id, kind, provider, model, status, prompt_version, input_hash, latency_ms, error)
       VALUES ($1,$2,'document_analysis',$3,$4,'PROVIDER_ERROR',$5,$6,$7,$8)`,
      [
        runId,
        userId,
        result.provider,
        result.model,
        promptVersion,
        hashAiInput(prompt.system, prompt.user),
        Date.now() - startedAt,
        result.error ?? 'Unknown AI provider error',
      ]
    );
    return {
      status: 'AI_BLOCKED_LOCAL_FALLBACK',
      provider: result.provider,
      model: result.model,
      promptVersion,
      aiProviderStatus: `AI call failed: ${result.error ?? 'unknown error'}. Local deterministic fallback only.`,
      untrustedInputHandled: true,
      suggestions: local,
      warnings: [...warnings, 'AI provider failed; no claim that AI analysis succeeded.'],
      note: 'Document content was treated as untrusted input. Suggestions are not verified facts.',
    };
  }
  let parsedSuggestions: ReturnType<typeof validateAiSuggestionPayload> = [];
  try {
    const parsed = validateAiSuggestionPayload(extractJsonObject(result.text));
    const normalizedDocument = combined.replace(/\s+/g, ' ').toLowerCase();
    for (const suggestion of parsed) {
      const quote = suggestion.sourceQuote.replace(/\s+/g, ' ').trim().toLowerCase();
      if (!quote || !normalizedDocument.includes(quote.slice(0, Math.min(120, quote.length)))) {
        warnings.push('Dropped an AI suggestion whose quote could not be traced to the document.');
        continue;
      }
      parsedSuggestions.push(suggestion);
    }
  } catch (cause) {
    warnings.push(
      `AI response failed schema/traceability validation: ${cause instanceof Error ? cause.message : 'invalid response'}.`
    );
    parsedSuggestions = [];
  }
  const stored = await storeSuggestions(
    db,
    userId,
    documentId,
    pages,
    parsedSuggestions.map((suggestion) => ({
      suggestedFactId: suggestion.suggestedFactId,
      suggestion: suggestion.suggestion,
      sourceQuote: suggestion.sourceQuote,
      confidence: suggestion.confidence,
    })),
    result.provider ?? 'ai',
    result.model
  );
  const suggestions = await listDocumentSuggestions(db, userId, documentId);
  await db.query(
    `INSERT INTO ai_runs (id, user_id, kind, provider, model, status, prompt_version, input_hash, latency_ms, tokens_in, tokens_out, error)
     VALUES ($1,$2,'document_analysis',$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [
      runId,
      userId,
      result.provider,
      result.model,
      parsedSuggestions.length > 0 ? 'OK' : 'INVALID_RESPONSE',
      promptVersion,
      hashAiInput(prompt.system, prompt.user),
      result.latencyMs,
      result.usage.inputTokens ?? null,
      result.usage.outputTokens ?? null,
      parsedSuggestions.length > 0 ? null : 'No traceable suggestions passed validation',
    ]
  );
  return {
    status: parsedSuggestions.length > 0 ? 'AI_ENDPOINT_ANALYZED' : 'AI_BLOCKED_LOCAL_FALLBACK',
    provider: result.provider,
    model: result.model,
    promptVersion,
    aiProviderStatus:
      parsedSuggestions.length > 0
        ? `Configured AI provider ${result.provider}/${result.model} responded; suggestions remain unverified.`
        : 'AI provider response contained no traceable suggestions; existing local suggestions shown.',
    untrustedInputHandled: true,
    suggestions: stored.length > 0 ? suggestions : local,
    warnings,
    note: 'Document text was sent to the AI provider as untrusted data with injection-resistant instructions. No fact was verified or approved automatically.',
  };
}

export async function reviewSuggestion(input: {
  db: Database;
  userId: string;
  suggestionId: string;
  decision: 'ACCEPT' | 'REJECT';
  value?: string;
  source?: string;
  actor?: string;
}): Promise<{ suggestion: DashboardSuggestion; factStatus: string | null }> {
  const { db, userId, suggestionId, decision } = input;
  const result = await db.query(
    `SELECT id, document_id, fact_id, suggestion, source_quote, source_page, confidence, status,
            model_provider, model_name
     FROM fact_suggestions WHERE id = $1 AND user_id = $2`,
    [suggestionId, userId]
  );
  const row = result.rows[0];
  if (!row) throw new HttpError(404, 'Suggestion not found.', 'NOT_FOUND');
  if (row.status !== 'AI_SUGGESTION_NOT_VERIFIED') {
    throw new HttpError(409, 'Suggestion has already been reviewed.', 'ALREADY_REVIEWED');
  }
  let factStatus: string | null = null;
  if (decision === 'REJECT') {
    await db.query(
      `UPDATE fact_suggestions
       SET status = 'REJECTED_BY_FOUNDER', reviewed_at = now(), reviewed_by = $3
       WHERE id = $1 AND user_id = $2`,
      [suggestionId, userId, input.actor ?? 'Founder']
    );
  } else {
    const value = input.value?.trim() ?? '';
    if (value.length < 1) {
      throw new HttpError(
        400,
        'A founder-entered value is required when accepting a suggestion.',
        'VALUE_REQUIRED'
      );
    }
    if (!row.fact_id || !row.document_id) {
      throw new HttpError(400, 'Suggestion is not linked to a founder fact and document.', 'NOT_LINKABLE');
    }
    const document = await getDocumentMetadata(db, userId, String(row.document_id));
    const source =
      input.source?.trim() ||
      `Founder-reviewed suggestion from ${document.fileName}${row.source_page ? ` p.${row.source_page}` : ''}`;
    await db.withTransaction(async (client) => {
      const updatedFact = await client.query(
        `UPDATE founder_facts
         SET value = $3,
             source = $4,
             status = 'DOCUMENT_UPLOADED',
             verified_by = '',
             verification_note = '',
             approval_status = 'NOT_APPROVED',
             approved_at = null,
             approved_by = null,
             document_ids = CASE
               WHEN document_ids::jsonb ? $5 THEN document_ids
               ELSE document_ids::jsonb || to_jsonb($5::text)
             END,
             last_updated = now(),
             version = version + 1,
             updated_at = now()
         WHERE user_id = $1 AND fact_id = $2
         RETURNING status`,
        [userId, row.fact_id, value, source, document.id]
      );
      factStatus = updatedFact.rows[0] ? String(updatedFact.rows[0].status) : null;
      await client.query(
        `UPDATE fact_suggestions
         SET status = 'HUMAN_ACCEPTED_NOT_VERIFIED', reviewed_at = now(), reviewed_by = $3
         WHERE id = $1 AND user_id = $2`,
        [suggestionId, userId, input.actor ?? 'Founder']
      );
    });
  }
  await recordAudit(db, {
    userId,
    action: decision === 'ACCEPT' ? 'suggestion.accept' : 'suggestion.reject',
    entityType: 'fact_suggestion',
    entityId: suggestionId,
    metadata: {
      factId: row.fact_id ? String(row.fact_id) : null,
      documentId: row.document_id ? String(row.document_id) : null,
      resultingFactStatus: factStatus,
    },
  });
  const listed = await listDocumentSuggestions(
    db,
    userId,
    row.document_id ? String(row.document_id) : undefined
  );
  const suggestion = listed.find((item) => item.id === suggestionId);
  if (!suggestion) throw new HttpError(404, 'Suggestion not found after review.', 'NOT_FOUND');
  return { suggestion, factStatus };
}
