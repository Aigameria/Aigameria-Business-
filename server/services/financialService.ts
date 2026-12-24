import type { Database } from '../db/database';
import {
  UK_ASSUMPTION_DEFINITIONS,
  buildUkThreeYearModel,
  validateUkFinancialModel,
  type UkEditableAssumptionId,
  type UkFinancialOverrides,
  type UkFinancialScenario,
  type UkThreeYearModel,
} from '../../src/data/ukFinancialModel';
import { HttpError } from '../http/errors';
import { recordAudit } from './authService';

export const FINANCIAL_SCENARIOS: UkFinancialScenario[] = ['worst', 'base', 'best'];

export function isFinancialScenario(value: string): value is UkFinancialScenario {
  return (FINANCIAL_SCENARIOS as string[]).includes(value);
}

export async function loadFinancialOverrides(
  db: Database,
  userId: string
): Promise<UkFinancialOverrides> {
  const result = await db.query(
    'SELECT scenario, assumptions FROM financial_models WHERE user_id = $1',
    [userId]
  );
  const overrides: UkFinancialOverrides = {};
  for (const row of result.rows) {
    if (isFinancialScenario(String(row.scenario))) {
      overrides[String(row.scenario) as UkFinancialScenario] =
        row.assumptions && typeof row.assumptions === 'object'
          ? (row.assumptions as Partial<Record<UkEditableAssumptionId, number>>)
          : {};
    }
  }
  return overrides;
}

export async function buildModelForUser(
  db: Database,
  userId: string,
  scenario: UkFinancialScenario,
  generatedAt = new Date().toISOString()
): Promise<{ model: UkThreeYearModel; issues: string[]; overrides: UkFinancialOverrides }> {
  const overrides = await loadFinancialOverrides(db, userId);
  const model = buildUkThreeYearModel(scenario, overrides, generatedAt);
  const issues = validateUkFinancialModel(model);
  return { model, issues, overrides };
}

export async function saveFinancialScenario(input: {
  db: Database;
  userId: string;
  scenario: UkFinancialScenario;
  assumptions: Record<string, unknown>;
  actor: string;
  note?: string;
}): Promise<{ model: UkThreeYearModel; issues: string[]; overrides: UkFinancialOverrides }> {
  const { db, userId, scenario, actor } = input;
  const definitions = new Map(UK_ASSUMPTION_DEFINITIONS.map((definition) => [definition.id, definition]));
  const validated: Partial<Record<UkEditableAssumptionId, number>> = {};
  for (const [key, raw] of Object.entries(input.assumptions)) {
    const definition = definitions.get(key as UkEditableAssumptionId);
    if (!definition) {
      throw new HttpError(400, `Unknown financial assumption: ${key}`, 'UNKNOWN_ASSUMPTION');
    }
    const value = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(value)) {
      throw new HttpError(400, `Assumption ${key} must be a finite number.`, 'INVALID_ASSUMPTION');
    }
    if (value < definition.min || value > definition.max) {
      throw new HttpError(
        400,
        `Assumption ${key} must be between ${definition.min} and ${definition.max}.`,
        'ASSUMPTION_OUT_OF_RANGE'
      );
    }
    validated[definition.id] = value;
  }
  const existing = await db.query(
    'SELECT version FROM financial_models WHERE user_id = $1 AND scenario = $2',
    [userId, scenario]
  );
  const nextVersion = Number(existing.rows[0]?.version ?? 0) + 1;
  await db.withTransaction(async (client) => {
    await client.query(
      `INSERT INTO financial_models (user_id, scenario, assumptions, version, updated_at, updated_by)
       VALUES ($1,$2,$3::jsonb,$4,now(),$5)
       ON CONFLICT (user_id, scenario) DO UPDATE SET
         assumptions = EXCLUDED.assumptions,
         version = EXCLUDED.version,
         updated_at = now(),
         updated_by = EXCLUDED.updated_by`,
      [userId, scenario, JSON.stringify(validated), nextVersion, actor]
    );
    await client.query(
      `INSERT INTO financial_model_history
        (user_id, scenario, version, assumptions, created_by, note)
       VALUES ($1,$2,$3,$4::jsonb,$5,$6)`,
      [
        userId,
        scenario,
        nextVersion,
        JSON.stringify(validated),
        actor,
        input.note?.trim() || 'Financial assumptions updated',
      ]
    );
  });
  await recordAudit(db, {
    userId,
    action: 'financial_model.update',
    entityType: 'financial_model',
    entityId: scenario,
    metadata: { version: nextVersion, assumptionCount: Object.keys(validated).length },
  });
  return buildModelForUser(db, userId, scenario);
}

export async function resetFinancialScenario(input: {
  db: Database;
  userId: string;
  scenario: UkFinancialScenario;
  actor: string;
}): Promise<{ model: UkThreeYearModel; issues: string[]; overrides: UkFinancialOverrides }> {
  return saveFinancialScenario({
    ...input,
    assumptions: {},
    note: 'Reset scenario to preserved model defaults',
  });
}
