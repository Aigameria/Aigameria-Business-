import type { Database } from '../db/database';
import type { UkPlanEvidenceLabel } from '../../src/data/ukBusinessPlan';
import { HttpError } from '../http/errors';
import { recordAudit } from './authService';

export interface StoredPlanSection {
  number: number;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets: string[];
  evidenceLabel: UkPlanEvidenceLabel;
  evidenceRefs: string[];
  missingEvidence: string[];
  source: string;
  version: number;
  updatedAt: string;
  updatedBy: string;
}

export interface PlanSectionUpdateInput {
  summary: string;
  paragraphs: string[];
  bullets: string[];
  evidenceLabel: UkPlanEvidenceLabel;
  evidenceRefs: string[];
  missingEvidence: string[];
  note?: string;
}

const iso = (value: unknown): string => {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
};

const toSection = (row: Record<string, unknown>): StoredPlanSection => ({
  number: Number(row.section_number),
  title: String(row.title),
  summary: String(row.summary),
  paragraphs: Array.isArray(row.paragraphs) ? (row.paragraphs as string[]) : [],
  bullets: Array.isArray(row.bullets) ? (row.bullets as string[]) : [],
  evidenceLabel: String(row.evidence_label) as UkPlanEvidenceLabel,
  evidenceRefs: Array.isArray(row.evidence_refs) ? (row.evidence_refs as string[]) : [],
  missingEvidence: Array.isArray(row.missing_evidence) ? (row.missing_evidence as string[]) : [],
  source: String(row.source ?? 'SEED'),
  version: Number(row.version ?? 1),
  updatedAt: iso(row.updated_at),
  updatedBy: String(row.updated_by ?? 'system'),
});

export async function loadPlanSections(db: Database, userId: string): Promise<StoredPlanSection[]> {
  const result = await db.query(
    'SELECT * FROM business_plan_sections WHERE user_id = $1 ORDER BY section_number',
    [userId]
  );
  return result.rows.map((row) => toSection(row));
}

export async function validateEditedSectionInput(
  input: PlanSectionUpdateInput
): Promise<string[]> {
  const issues: string[] = [];
  if (!input.summary.trim() || input.summary.trim().length > 3000) {
    issues.push('Summary must be between 1 and 3000 characters.');
  }
  if (input.paragraphs.length > 40 || input.paragraphs.some((item) => item.trim().length > 6000 || !item.trim())) {
    issues.push('Paragraphs must contain 1-6000 characters each and at most 40 entries.');
  }
  if (input.bullets.length > 60 || input.bullets.some((item) => item.trim().length > 2000 || !item.trim())) {
    issues.push('Bullets must contain 1-2000 characters each and at most 60 entries.');
  }
  if (!['VERIFIED', 'PLANNED', 'CONCEPT', 'PROJECTED', 'MISSING'].includes(input.evidenceLabel)) {
    issues.push('Evidence label is invalid.');
  }
  if (input.evidenceRefs.length > 60 || input.missingEvidence.length > 60) {
    issues.push('Evidence reference lists are too long.');
  }
  if (input.paragraphs.join(' ').length + input.bullets.join(' ').length > 90_000) {
    issues.push('Section content exceeds the size limit.');
  }
  const text = [input.summary, ...input.paragraphs, ...input.bullets].join('\n');
  if (/\bpatent granted\b/i.test(text)) issues.push('Cannot claim a patent is granted without verified evidence.');
  if (/\bmarket leader\b/i.test(text)) issues.push('Cannot claim market leadership without evidence.');
  if (/\bwe (?:have|generated|achieved)\s+[1-9][\d,.]*\s+(?:users|customers|partners|contracts)\b/i.test(text)) {
    issues.push('Cannot claim achieved users, customers, partners or contracts in this evidence field.');
  }
  if (/\b(?:revenue|funding)\s+(?:of\s+)?[1-9][\d,.]*\s*(?:usd|gbp|£|\$)/i.test(text) && !/\b(?:projected|forecast|target|proposed)\b/i.test(text)) {
    issues.push('Revenue or funding figures must be labelled projected, forecast, target or proposed.');
  }
  return issues;
}

export async function updatePlanSection(input: {
  db: Database;
  userId: string;
  sectionNumber: number;
  actor: string;
  data: PlanSectionUpdateInput;
}): Promise<StoredPlanSection> {
  const { db, userId, sectionNumber, actor, data } = input;
  if (!Number.isInteger(sectionNumber) || sectionNumber < 1 || sectionNumber > 23) {
    throw new HttpError(404, 'Business plan section not found.', 'NOT_FOUND');
  }
  const issues = await validateEditedSectionInput(data);
  if (issues.length > 0) {
    throw new HttpError(400, issues.join(' '), 'UNSUPPORTED_CLAIM', issues);
  }
  const existing = await db.query(
    'SELECT * FROM business_plan_sections WHERE user_id = $1 AND section_number = $2',
    [userId, sectionNumber]
  );
  if (!existing.rows[0]) throw new HttpError(404, 'Business plan section not found.', 'NOT_FOUND');
  const nextVersion = Number(existing.rows[0].version ?? 1) + 1;
  const source = actor ? 'FOUNDER_EDITED' : 'SEED';
  const result = await db.withTransaction(async (client) => {
    const updated = await client.query(
      `UPDATE business_plan_sections
       SET summary = $3,
           paragraphs = $4::jsonb,
           bullets = $5::jsonb,
           evidence_label = $6,
           evidence_refs = $7::jsonb,
           missing_evidence = $8::jsonb,
           source = $9,
           version = $10,
           updated_at = now(),
           updated_by = $11
       WHERE user_id = $1 AND section_number = $2
       RETURNING *`,
      [
        userId,
        sectionNumber,
        data.summary.trim(),
        JSON.stringify(data.paragraphs.map((item) => item.trim())),
        JSON.stringify(data.bullets.map((item) => item.trim())),
        data.evidenceLabel,
        JSON.stringify(data.evidenceRefs.map((item) => item.trim()).filter(Boolean)),
        JSON.stringify(data.missingEvidence.map((item) => item.trim()).filter(Boolean)),
        source,
        nextVersion,
        actor,
      ]
    );
    await client.query(
      `INSERT INTO business_plan_section_history
        (user_id, section_number, version, content, created_by, note)
       VALUES ($1,$2,$3,$4::jsonb,$5,$6)`,
      [
        userId,
        sectionNumber,
        nextVersion,
        JSON.stringify(updated.rows[0]),
        actor,
        data.note?.trim() || 'Founder-edited business plan section',
      ]
    );
    return toSection(updated.rows[0]);
  });
  await recordAudit(db, {
    userId,
    action: 'business_plan.update',
    entityType: 'business_plan_section',
    entityId: String(sectionNumber),
    metadata: { version: nextVersion, source },
  });
  return result;
}

export async function getPlanSectionHistory(
  db: Database,
  userId: string,
  sectionNumber: number
): Promise<{ version: number; createdAt: string; createdBy: string; note: string | null }[]> {
  const result = await db.query(
    `SELECT version, created_at, created_by, note
     FROM business_plan_section_history
     WHERE user_id = $1 AND section_number = $2 ORDER BY version DESC`,
    [userId, sectionNumber]
  );
  return result.rows.map((row) => ({
    version: Number(row.version),
    createdAt: iso(row.created_at),
    createdBy: String(row.created_by),
    note: row.note ? String(row.note) : null,
  }));
}
