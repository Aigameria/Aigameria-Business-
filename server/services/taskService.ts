import { randomUUID } from 'node:crypto';
import type { Database } from '../db/database';
import { HttpError } from '../http/errors';
import { loadFounderFacts } from './documentService';
import { loadPlanSections } from './businessPlanService';

export interface TaskRow {
  id: string;
  workflowId: string | null;
  taskKey: string | null;
  title: string;
  description: string;
  category: string;
  status: 'OPEN' | 'DONE' | 'BLOCKED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueAt: string | null;
  evidenceRequired: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

const iso = (value: unknown): string | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const mapTask = (row: Record<string, unknown>): TaskRow => ({
  id: String(row.id),
  workflowId: row.workflow_id ? String(row.workflow_id) : null,
  taskKey: row.task_key ? String(row.task_key) : null,
  title: String(row.title),
  description: String(row.description ?? ''),
  category: String(row.category ?? 'evidence'),
  status: row.status as TaskRow['status'],
  priority: row.priority as TaskRow['priority'],
  dueAt: iso(row.due_at),
  evidenceRequired: row.evidence_required ? String(row.evidence_required) : null,
  createdAt: iso(row.created_at) ?? '',
  updatedAt: iso(row.updated_at) ?? '',
  completedAt: iso(row.completed_at),
});

export async function listTasks(db: Database, userId: string, workflowId?: string): Promise<TaskRow[]> {
  const params: unknown[] = [userId];
  let sql = 'SELECT * FROM founder_tasks WHERE user_id = $1';
  if (workflowId) {
    params.push(workflowId);
    sql += ` AND workflow_id = $${params.length}`;
  }
  sql += ' ORDER BY CASE priority WHEN \'HIGH\' THEN 1 WHEN \'MEDIUM\' THEN 2 ELSE 3 END, created_at DESC';
  const result = await db.query(sql, params);
  return result.rows.map(mapTask);
}

export async function createTask(
  db: Database,
  userId: string,
  input: {
    workflowId?: string | null;
    title: string;
    description?: string;
    category?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    dueAt?: string | null;
    evidenceRequired?: string | null;
    taskKey?: string | null;
  }
): Promise<TaskRow> {
  if (input.workflowId) {
    const workflow = await db.query(
      'SELECT id FROM workflows WHERE id = $1 AND user_id = $2',
      [input.workflowId, userId]
    );
    if (!workflow.rows[0]) throw new HttpError(404, 'Workflow not found.', 'NOT_FOUND');
  }
  const id = `TASK-${randomUUID()}`;
  try {
    const result = await db.query(
      `INSERT INTO founder_tasks
        (id, user_id, workflow_id, task_key, title, description, category, priority, due_at, evidence_required)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        id,
        userId,
        input.workflowId ?? null,
        input.taskKey ?? `manual:${id}`,
        input.title.trim(),
        input.description?.trim() ?? '',
        input.category?.trim() ?? 'evidence',
        input.priority ?? 'MEDIUM',
        input.dueAt ?? null,
        input.evidenceRequired?.trim() ?? null,
      ]
    );
    return mapTask(result.rows[0]);
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (code === '23505') throw new HttpError(409, 'Task already exists.', 'TASK_EXISTS');
    throw error;
  }
}

export async function updateTask(
  db: Database,
  userId: string,
  taskId: string,
  input: { status?: 'OPEN' | 'DONE' | 'BLOCKED'; dueAt?: string | null }
): Promise<TaskRow> {
  const existing = await db.query(
    'SELECT * FROM founder_tasks WHERE id = $1 AND user_id = $2',
    [taskId, userId]
  );
  if (!existing.rows[0]) throw new HttpError(404, 'Task not found.', 'NOT_FOUND');
  const status = input.status ?? (existing.rows[0].status as TaskRow['status']);
  const completedAt = status === 'DONE' ? new Date().toISOString() : null;
  const dueAt = input.dueAt !== undefined ? input.dueAt : existing.rows[0].due_at;
  const result = await db.query(
    `UPDATE founder_tasks
     SET status = $3, completed_at = $4, due_at = coalesce($5, due_at), updated_at = now()
     WHERE id = $1 AND user_id = $2 RETURNING *`,
    [taskId, userId, status, completedAt, dueAt]
  );
  return mapTask(result.rows[0]);
}

export async function deleteTask(db: Database, userId: string, taskId: string): Promise<void> {
  const result = await db.query('DELETE FROM founder_tasks WHERE id = $1 AND user_id = $2', [
    taskId,
    userId,
  ]);
  if (!result.rowCount) throw new HttpError(404, 'Task not found.', 'NOT_FOUND');
}

export async function recommendFounderTasks(
  db: Database,
  userId: string,
  workflowId?: string
): Promise<{ tasks: TaskRow[]; generated: number }> {
  const facts = await loadFounderFacts(db, userId);
  const plan = await loadPlanSections(db, userId);
  const generated: { key: string; title: string; description: string; category: string; priority: TaskRow['priority']; evidence: string }[] = [];
  const unknown = facts.filter((fact) => fact.status === 'UNKNOWN');
  if (unknown.length > 0) {
    generated.push({
      key: `gap:facts-unknown:${unknown.length}`,
      title: `Provide ${unknown.length} missing founder facts`,
      description: `Complete: ${unknown.slice(0, 8).map((fact) => fact.label).join('; ')}${unknown.length > 8 ? '; …' : ''}. Enter only real founder information with a source.`,
      category: 'founder_evidence',
      priority: 'HIGH',
      evidence: 'Founder confirmation and supporting documents',
    });
  }
  const unapproved = facts.filter((fact) => fact.status !== 'UNKNOWN' && fact.status !== 'APPROVED');
  if (unapproved.length > 0) {
    generated.push({
      key: `gap:facts-approval:${facts.filter((fact) => fact.status === 'APPROVED').length}`,
      title: `Verify and approve ${unapproved.length} founder facts`,
      description:
        'Upload supporting evidence, verify each fact against the document and record founder approval. AI suggestions are not verified facts.',
      category: 'founder_evidence',
      priority: 'HIGH',
      evidence: 'Documents plus human verification note',
    });
  }
  const missingPlan = plan.filter((section) => section.missingEvidence.length > 0);
  if (missingPlan.length > 0) {
    generated.push({
      key: `gap:plan-missing:${missingPlan.length}`,
      title: `Review missing evidence in ${missingPlan.length} business plan sections`,
      description: `Start with section ${missingPlan[0].number} (${missingPlan[0].title}). Keep projections labelled and never invent evidence.`,
      category: 'business_plan',
      priority: 'MEDIUM',
      evidence: 'Founder-reviewed business plan sections',
    });
  }
  generated.push({
    key: 'gap:financial-assumptions-review',
    title: 'Review and validate the three-year financial assumptions',
    description:
      'Check every editable assumption, scenario comparison, runway and sensitivity row. The GBP 250,000 request is proposed and not secured.',
    category: 'financial_model',
    priority: 'MEDIUM',
    evidence: 'Founder-confirmed assumptions and export',
  });
  let count = 0;
  for (const task of generated) {
    const result = await db.query(
      `INSERT INTO founder_tasks
        (id, user_id, workflow_id, task_key, title, description, category, priority, evidence_required)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (user_id, task_key) DO NOTHING RETURNING id`,
      [
        `TASK-${randomUUID()}`,
        userId,
        workflowId ?? null,
        task.key,
        task.title,
        task.description,
        task.category,
        task.priority,
        task.evidence,
      ]
    );
    count += result.rowCount ?? 0;
  }
  return { tasks: await listTasks(db, userId, workflowId), generated: count };
}
