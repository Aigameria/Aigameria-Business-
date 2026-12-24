import type { Database } from '../db/database';
import {
  approveFounderFact,
  updateFounderFact,
  verifyFounderFact,
  type FounderFact,
  type FounderFactPack,
} from '../../src/data/founderFactPack';
import { HttpError } from '../http/errors';
import { recordAudit } from './authService';
import { loadFounderFacts } from './documentService';

const packOf = (facts: FounderFact[]): FounderFactPack => ({
  version: 1,
  updatedAt: new Date().toISOString(),
  facts,
  documents: [],
});

async function persistFact(
  db: Database,
  userId: string,
  fact: FounderFact,
  action: string,
  metadata: Record<string, unknown> = {}
): Promise<FounderFact> {
  const result = await db.query(
    `UPDATE founder_facts
     SET status = $3,
         value = $4,
         source = $5,
         verified_by = $6,
         verification_note = $7,
         document_ids = $8::jsonb,
         last_updated = $9,
         approval_status = $10,
         approved_at = $11,
         approved_by = $12,
         version = version + 1,
         updated_at = now()
     WHERE user_id = $1 AND fact_id = $2
     RETURNING fact_id`,
    [
      userId,
      fact.id,
      fact.status,
      fact.value,
      fact.source,
      fact.verifiedBy,
      fact.verificationNote,
      JSON.stringify(fact.documentIds),
      fact.lastUpdated,
      fact.approvalStatus,
      fact.approvedAt,
      fact.approvedBy,
    ]
  );
  if (!result.rows[0]) throw new HttpError(404, 'Founder fact not found.', 'NOT_FOUND');
  await recordAudit(db, {
    userId,
    action,
    entityType: 'founder_fact',
    entityId: fact.id,
    metadata: { status: fact.status, approvalStatus: fact.approvalStatus, ...metadata },
  });
  return fact;
}

export async function saveFounderFact(
  db: Database,
  userId: string,
  factId: string,
  input: { value: string; source: string }
): Promise<FounderFact> {
  const facts = await loadFounderFacts(db, userId);
  const next = updateFounderFact(packOf(facts), factId, input);
  const fact = next.facts.find((item) => item.id === factId)!;
  return persistFact(db, userId, fact, 'fact.update', { fromStatus: facts.find((item) => item.id === factId)?.status });
}

export async function verifyFounderFactRecord(
  db: Database,
  userId: string,
  actor: string,
  factId: string,
  note: string
): Promise<FounderFact> {
  const facts = await loadFounderFacts(db, userId);
  const current = facts.find((item) => item.id === factId);
  if (!current) throw new HttpError(404, 'Founder fact not found.', 'NOT_FOUND');
  const documents = await db.query(
    `SELECT count(*)::int AS count FROM founder_documents
     WHERE user_id = $1 AND fact_id = $2`,
    [userId, factId]
  );
  if (Number(documents.rows[0]?.count ?? 0) < 1) {
    throw new HttpError(
      400,
      'Verification requires at least one server-stored supporting document.',
      'DOCUMENT_REQUIRED'
    );
  }
  const next = verifyFounderFact(packOf(facts), factId, note);
  const fact = next.facts.find((item) => item.id === factId)!;
  return persistFact(
    db,
    userId,
    { ...fact, verifiedBy: actor },
    'fact.verify',
    { fromStatus: current.status }
  );
}

export async function approveFounderFactRecord(
  db: Database,
  userId: string,
  actor: string,
  factId: string
): Promise<FounderFact> {
  const facts = await loadFounderFacts(db, userId);
  const current = facts.find((item) => item.id === factId);
  if (!current) throw new HttpError(404, 'Founder fact not found.', 'NOT_FOUND');
  const next = approveFounderFact(packOf(facts), factId, actor);
  const fact = next.facts.find((item) => item.id === factId)!;
  return persistFact(db, userId, fact, 'fact.approve', { fromStatus: current.status });
}

export async function getFounderFactProgressForUser(db: Database, userId: string) {
  const facts = await loadFounderFacts(db, userId);
  const documentCount = await db.query(
    'SELECT count(*)::int AS count FROM founder_documents WHERE user_id = $1',
    [userId]
  );
  return {
    facts,
    summary: {
      total: facts.length,
      unknown: facts.filter((fact) => fact.status === 'UNKNOWN').length,
      userProvided: facts.filter((fact) => fact.status === 'USER_PROVIDED').length,
      documentUploaded: facts.filter((fact) => fact.status === 'DOCUMENT_UPLOADED').length,
      verified: facts.filter((fact) => fact.status === 'VERIFIED').length,
      approved: facts.filter((fact) => fact.status === 'APPROVED').length,
      documentCount: Number(documentCount.rows[0]?.count ?? 0),
    },
  };
}
