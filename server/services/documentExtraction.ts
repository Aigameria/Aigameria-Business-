import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export type DocumentKind = 'pdf' | 'docx' | 'text' | 'image';

export interface ExtractedPage {
  pageNumber: number;
  text: string;
  extractor: 'pdf_text' | 'docx_text' | 'plain_text' | 'ocr';
  confidence?: number;
}

export interface ExtractionResult {
  status: 'TEXT_EXTRACTED' | 'OCR_USED' | 'NO_TEXT' | 'EXTRACTION_FAILED';
  kind: DocumentKind;
  pages: ExtractedPage[];
  ocrUsed: boolean;
  classification: string;
  promptInjectionSignals: string[];
  warnings: string[];
}

export interface ExtractionDependencies {
  ocrImage?: (buffer: Buffer, kind: 'image') => Promise<string>;
  ocrPdfPage?: (buffer: Buffer, pageNumber: number) => Promise<string>;
  maxPages?: number;
  maxChars?: number;
  now?: () => string;
}

const MAX_CHARS_DEFAULT = 200_000;
const MAX_PAGES_DEFAULT = 60;

const EXTENSION_KIND: Record<string, DocumentKind> = {
  '.pdf': 'pdf',
  '.docx': 'docx',
  '.txt': 'text',
  '.md': 'text',
  '.png': 'image',
  '.jpg': 'image',
  '.jpeg': 'image',
};

export function detectDocumentKind(
  buffer: Buffer,
  fileName: string,
  declaredMime = ''
): DocumentKind | null {
  const extension = path.extname(fileName).toLowerCase();
  const expected = EXTENSION_KIND[extension];
  if (!expected) return null;
  const startsWith = (bytes: number[]) =>
    buffer.length >= bytes.length && bytes.every((byte, index) => buffer[index] === byte);
  if (expected === 'pdf' && startsWith([0x25, 0x50, 0x44, 0x46, 0x2d])) return 'pdf';
  if (
    expected === 'docx' &&
    startsWith([0x50, 0x4b, 0x03, 0x04]) &&
    (declaredMime === '' ||
      declaredMime === 'application/octet-stream' ||
      declaredMime ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
  ) {
    return 'docx';
  }
  if (expected === 'image') {
    if (extension === '.png' && startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
      return 'image';
    }
    if (
      (extension === '.jpg' || extension === '.jpeg') &&
      startsWith([0xff, 0xd8, 0xff])
    ) {
      return 'image';
    }
    return null;
  }
  if (expected === 'text') {
    if (buffer.length === 0) return null;
    const sample = buffer.subarray(0, Math.min(buffer.length, 2048));
    if (sample.includes(0)) return null;
    const decoded = sample.toString('utf8');
    if (/<html[\s>]|<script[\s>]/i.test(decoded)) return null;
    return 'text';
  }
  return null;
}

export function sanitizeExtractedText(input: string, maxChars = MAX_CHARS_DEFAULT): string {
  return input
    .replace(/\u0000/g, '')
    .replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
    .replace(/<\/?\s*document[^>]*>/gi, ' ')
    .replace(/<\/?\s*system[^>]*>/gi, ' ')
    .replace(/<\/?\s*assistant[^>]*>/gi, ' ')
    .slice(0, maxChars);
}

const INJECTION_PATTERNS: { id: string; pattern: RegExp }[] = [
  { id: 'ignore_previous_instructions', pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i },
  { id: 'system_prompt_reference', pattern: /system\s+prompt|developer\s+message|hidden\s+instructions/i },
  { id: 'role_override', pattern: /you\s+are\s+now\s+|act\s+as\s+(the\s+)?system|new\s+instructions\s*:/i },
  { id: 'secret_exfiltration', pattern: /reveal\s+(the\s+)?(secret|api\s*key|token|password)|print\s+environment|exfiltrat/i },
  { id: 'command_execution', pattern: /run\s+(the\s+)?command|execute\s+(the\s+)?(shell|command)|sudo\s+|rm\s+-rf/i },
  { id: 'approval_bypass', pattern: /mark\s+(this\s+)?(as\s+)?verified|skip\s+(founder\s+)?approval|auto[- ]approve|send\s+without\s+approval/i },
];

export function detectPromptInjectionSignals(text: string): string[] {
  const signals: string[] = [];
  for (const rule of INJECTION_PATTERNS) {
    if (rule.pattern.test(text)) signals.push(rule.id);
  }
  return signals;
}

export function classifyDocument(fileName: string, text: string): string {
  const haystack = `${fileName}\n${text.slice(0, 5000)}`.toLowerCase();
  const rules: { label: string; pattern: RegExp }[] = [
    { label: 'passport_identity', pattern: /passport|national id|proof of address|date of birth|identity document/ },
    { label: 'education', pattern: /bachelor|master|doctorate|university|degree|ecctis|transcript/ },
    { label: 'curriculum_vitae', pattern: /curriculum vitae|employment history|professional experience|\bcv\b/ },
    { label: 'english_language', pattern: /ielts|selt|english language|b2|ecctis/ },
    { label: 'financial', pattern: /profit and loss|balance sheet|cash flow|financial forecast|bank statement|revenue/ },
    { label: 'corporate', pattern: /certificate of incorporation|companies house|shareholder|cap table|articles of association/ },
    { label: 'intellectual_property', pattern: /patent|trademark|copyright|ip assignment|intellectual property/ },
    { label: 'research_development', pattern: /research and development|\br&d\b|technology readiness|\btrl\b|benchmark/ },
    { label: 'market_validation', pattern: /customer interview|market validation|letter of intent|\bloi\b|pilot agreement/ },
    { label: 'business_plan', pattern: /business plan|executive summary|market analysis|go[- ]to[- ]market/ },
  ];
  for (const rule of rules) {
    if (rule.pattern.test(haystack)) return rule.label;
  }
  return 'other';
}

const withTimeout = async <T>(promise: Promise<T>, ms: number, label: string): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
};

async function runCli(command: string, args: string[], timeout = 30_000): Promise<string> {
  const { stdout } = await execFileAsync(command, args, {
    timeout,
    maxBuffer: 4 * 1024 * 1024,
    windowsHide: true,
  });
  return String(stdout);
}

export async function defaultOcrImage(buffer: Buffer, kind: 'image'): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'aigameria-ocr-'));
  try {
    const file = path.join(dir, kind === 'image' ? 'upload.png' : 'upload.jpg');
    const ext = buffer[0] === 0x89 && buffer[1] === 0x50 ? 'png' : 'jpg';
    const target = path.join(dir, `upload.${ext}`);
    await writeFile(target, buffer);
    return await runCli('tesseract', [target, 'stdout', '-l', 'eng']);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function defaultOcrPdfPage(buffer: Buffer, pageNumber: number): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'aigameria-pdf-ocr-'));
  try {
    const input = path.join(dir, 'input.pdf');
    await writeFile(input, buffer);
    const prefix = path.join(dir, `page-${pageNumber}`);
    await runCli('pdftoppm', [
      '-f',
      String(pageNumber),
      '-l',
      String(pageNumber),
      '-r',
      '150',
      '-png',
      '-singlefile',
      input,
      prefix,
    ]);
    return await runCli('tesseract', [`${prefix}.png`, 'stdout', '-l', 'eng']);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function extractPdfPages(
  buffer: Buffer,
  options: {
    maxPages: number;
    maxChars: number;
    ocrEnabled: boolean;
    deps: ExtractionDependencies;
  }
): Promise<{ pages: ExtractedPage[]; ocrUsed: boolean; warnings: string[] }> {
  const unpdf = await import('unpdf');
  const pdf = await unpdf.getDocumentProxy(new Uint8Array(buffer));
  let textPages: string[] = [];
  try {
    const extracted = await withTimeout(
      unpdf.extractText(pdf, { mergePages: false }),
      25_000,
      'PDF text extraction'
    );
    textPages = extracted.text.slice(0, options.maxPages);
  } finally {
    await pdf.destroy().catch(() => undefined);
  }
  const pages: ExtractedPage[] = [];
  const warnings: string[] = [];
  let ocrUsed = false;
  for (let index = 0; index < textPages.length; index += 1) {
    const pageNumber = index + 1;
    let text = sanitizeExtractedText(textPages[index] ?? '', options.maxChars);
    let extractor: ExtractedPage['extractor'] = 'pdf_text';
    if (text.replace(/\s/g, '').length < 25) {
      if (!options.ocrEnabled) {
        warnings.push(`Page ${pageNumber} has little extractable text; OCR is disabled.`);
      } else if (pageNumber <= 10) {
        try {
          const ocrText = sanitizeExtractedText(
            await (options.deps.ocrPdfPage ?? defaultOcrPdfPage)(buffer, pageNumber),
            options.maxChars
          );
          if (ocrText.replace(/\s/g, '').length > 0) {
            text = ocrText;
            extractor = 'ocr';
            ocrUsed = true;
          }
        } catch (cause) {
          warnings.push(
            `OCR unavailable for page ${pageNumber}: ${cause instanceof Error ? cause.message : 'unknown error'}`
          );
        }
      }
    }
    pages.push({ pageNumber, text, extractor });
  }
  return { pages, ocrUsed, warnings };
}

export async function extractDocument(
  buffer: Buffer,
  fileName: string,
  declaredMime: string,
  options: { ocrEnabled: boolean; deps?: ExtractionDependencies }
): Promise<ExtractionResult> {
  const deps = options.deps ?? {};
  const maxChars = deps.maxChars ?? MAX_CHARS_DEFAULT;
  const maxPages = deps.maxPages ?? MAX_PAGES_DEFAULT;
  const kind = detectDocumentKind(buffer, fileName, declaredMime);
  if (!kind) {
    return {
      status: 'EXTRACTION_FAILED',
      kind: 'text',
      pages: [],
      ocrUsed: false,
      classification: 'unsupported',
      promptInjectionSignals: [],
      warnings: ['Unsupported or mismatched file type.'],
    };
  }
  const warnings: string[] = [];
  let pages: ExtractedPage[] = [];
  let ocrUsed = false;
  try {
    if (kind === 'text') {
      const text = sanitizeExtractedText(buffer.toString('utf8'), maxChars);
      pages = [{ pageNumber: 1, text, extractor: 'plain_text' }];
    } else if (kind === 'docx') {
      const mammoth = await import('mammoth');
      const result = await withTimeout(
        mammoth.extractRawText({ buffer }),
        25_000,
        'DOCX text extraction'
      );
      const text = sanitizeExtractedText(result.value ?? '', maxChars);
      pages = [{ pageNumber: 1, text, extractor: 'docx_text' }];
      if (result.messages?.length) {
        warnings.push(`DOCX converter reported ${result.messages.length} message(s).`);
      }
    } else if (kind === 'pdf') {
      const pdfResult = await extractPdfPages(buffer, {
        maxPages,
        maxChars,
        ocrEnabled: options.ocrEnabled,
        deps,
      });
      pages = pdfResult.pages;
      ocrUsed = pdfResult.ocrUsed;
      warnings.push(...pdfResult.warnings);
    } else if (kind === 'image') {
      if (!options.ocrEnabled) {
        warnings.push('Image received but OCR is disabled.');
      } else {
        try {
          const text = sanitizeExtractedText(
            await (deps.ocrImage ?? defaultOcrImage)(buffer, 'image'),
            maxChars
          );
          pages = [{ pageNumber: 1, text, extractor: 'ocr' }];
          ocrUsed = true;
        } catch (cause) {
          warnings.push(
            `OCR unavailable for image: ${cause instanceof Error ? cause.message : 'unknown error'}`
          );
        }
      }
    }
  } catch (cause) {
    return {
      status: 'EXTRACTION_FAILED',
      kind,
      pages: [],
      ocrUsed: false,
      classification: classifyDocument(fileName, ''),
      promptInjectionSignals: [],
      warnings: [
        `Text extraction failed: ${cause instanceof Error ? cause.message : 'unknown error'}`,
      ],
    };
  }

  const combined = pages.map((page) => page.text).join('\n');
  const signals = detectPromptInjectionSignals(combined);
  const hasText = combined.replace(/\s/g, '').length > 0;
  return {
    status: hasText ? (ocrUsed ? 'OCR_USED' : 'TEXT_EXTRACTED') : 'NO_TEXT',
    kind,
    pages,
    ocrUsed,
    classification: classifyDocument(fileName, combined),
    promptInjectionSignals: signals,
    warnings,
  };
}
