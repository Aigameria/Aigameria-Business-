import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { asyncHandler, HttpError } from '../http/errors';
import { requireAuth, requireCsrf } from '../middleware/auth';
import {
  getPlanSectionHistory,
  loadPlanSections,
  updatePlanSection,
} from '../services/businessPlanService';
import {
  buildModelForUser,
  isFinancialScenario,
  resetFinancialScenario,
  saveFinancialScenario,
} from '../services/financialService';
import {
  calculateUkFinancialSensitivity,
  compareUkFinancialScenarios,
  validateUkFinancialModel,
  type UkFinancialScenario,
} from '../../src/data/ukFinancialModel';
import {
  buildBusinessPlanDocx,
  buildBusinessPlanPdf,
  buildFinancialModelDocx,
  buildFinancialModelPdf,
} from '../services/documentExports';
import { loadFounderFacts } from '../services/documentService';
import { buildFinancialAssumptionsPrompt, buildProjectionNarrativePrompt, buildBusinessPlanSectionPrompt } from '../services/aiPrompts';
import { AiProviderService, extractJsonObject, hashAiInput } from '../services/aiProvider';
import { recordAudit } from '../services/authService';

const sectionSchema = z.object({
  summary: z.string(),
  paragraphs: z.array(z.string()),
  bullets: z.array(z.string()),
  evidenceLabel: z.enum(['VERIFIED', 'PLANNED', 'CONCEPT', 'PROJECTED', 'MISSING']),
  evidenceRefs: z.array(z.string()),
  missingEvidence: z.array(z.string()),
  note: z.string().max(1000).optional(),
});

const assumptionsSchema = z.object({
  assumptions: z.record(z.string(), z.union([z.number(), z.string()])),
});

const assistSchema = z.object({
  instruction: z.string().max(2000).optional(),
});

const aiLog = async (
  db: Database,
  input: {
    userId: string;
    kind: string;
    promptVersion: string;
    system: string;
    user: string;
    status: string;
    provider: string | null;
    model: string | null;
    latencyMs: number;
    inputTokens?: number;
    outputTokens?: number;
    error?: string | null;
  }
) => {
  await db.query(
    `INSERT INTO ai_runs
      (id, user_id, kind, provider, model, status, prompt_version, input_hash, latency_ms, tokens_in, tokens_out, error)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [
      `AIRUN-${randomUUID()}`,
      input.userId,
      input.kind,
      input.provider,
      input.model,
      input.status,
      input.promptVersion,
      hashAiInput(input.system, input.user),
      input.latencyMs,
      input.inputTokens ?? null,
      input.outputTokens ?? null,
      input.error ?? null,
    ]
  );
};

const sendDoc = (
  res: import('express').Response,
  format: 'pdf' | 'docx',
  baseName: string,
  buffer: Buffer,
  contentType: string
) => {
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', String(buffer.length));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Disposition', `attachment; filename="${baseName}.${format}"`);
  res.send(buffer);
};

export function createPlanningRouter(
  db: Database,
  config: ServerConfig,
  ai: AiProviderService
): Router {
  const router = Router();
  const auth = requireAuth(db, config);
  const csrf = requireCsrf(db, config);

  // Business plan
  router.get(
    '/business-plan',
    auth,
    asyncHandler(async (req, res) => {
      const sections = await loadPlanSections(db, req.auth!.userId);
      res.json({ sections });
    })
  );

  router.put(
    '/business-plan/:number',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const number = Number(req.params.number);
      const parsed = sectionSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'Invalid business plan section payload.', 'VALIDATION_FAILED');
      }
      const section = await updatePlanSection({
        db,
        userId: req.auth!.userId,
        sectionNumber: number,
        actor: req.auth!.displayName,
        data: parsed.data,
      });
      res.json({ section });
    })
  );

  router.get(
    '/business-plan/:number/history',
    auth,
    asyncHandler(async (req, res) => {
      const number = Number(req.params.number);
      if (!Number.isInteger(number) || number < 1 || number > 23) {
        throw new HttpError(404, 'Business plan section not found.', 'NOT_FOUND');
      }
      res.json({ history: await getPlanSectionHistory(db, req.auth!.userId, number) });
    })
  );

  router.post(
    '/business-plan/:number/assist',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const number = Number(req.params.number);
      if (!Number.isInteger(number) || number < 1 || number > 23) {
        throw new HttpError(404, 'Business plan section not found.', 'NOT_FOUND');
      }
      const parsed = assistSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'Invalid instruction.', 'VALIDATION_FAILED');
      const sections = await loadPlanSections(db, req.auth!.userId);
      const section = sections.find((item) => item.number === number);
      if (!section) throw new HttpError(404, 'Business plan section not found.', 'NOT_FOUND');
      const facts = await loadFounderFacts(db, req.auth!.userId);
      const prompt = buildBusinessPlanSectionPrompt(
        {
          number: section.number,
          title: section.title,
          evidenceLabel: section.evidenceLabel,
          summary: section.summary,
          paragraphs: section.paragraphs,
          bullets: section.bullets,
          evidenceRefs: section.evidenceRefs,
          missingEvidence: section.missingEvidence,
        },
        facts,
        parsed.data.instruction ?? ''
      );
      if (!ai.configured) {
        await aiLog(db, {
          userId: req.auth!.userId,
          kind: prompt.kind,
          promptVersion: prompt.promptVersion,
          system: prompt.system,
          user: prompt.user,
          status: 'BLOCKED',
          provider: null,
          model: null,
          latencyMs: 0,
          error: 'AI provider not configured',
        });
        res.json({
          status: 'AI_BLOCKED_LOCAL_FALLBACK',
          saved: false,
          provider: null,
          model: null,
          promptVersion: prompt.promptVersion,
          draft: null,
          message:
            'Live AI provider is not configured. The existing evidence-labelled section remains unchanged; no AI draft was invented.',
        });
        return;
      }
      const started = Date.now();
      const result = await ai.complete({
        system: prompt.system,
        user: prompt.user,
        expectsJson: true,
        maxOutputTokens: 2600,
      });
      await aiLog(db, {
        userId: req.auth!.userId,
        kind: prompt.kind,
        promptVersion: prompt.promptVersion,
        system: prompt.system,
        user: prompt.user,
        status: result.ok ? 'OK' : 'PROVIDER_ERROR',
        provider: result.provider,
        model: result.model,
        latencyMs: Date.now() - started,
        inputTokens: result.usage.inputTokens,
        outputTokens: result.usage.outputTokens,
        error: result.error,
      });
      if (!result.ok) {
        res.json({
          status: 'AI_BLOCKED_LOCAL_FALLBACK',
          saved: false,
          provider: result.provider,
          model: result.model,
          promptVersion: prompt.promptVersion,
          draft: null,
          message: `AI provider failed (${result.error ?? 'unknown error'}). Existing section unchanged.`,
        });
        return;
      }
      let draft: Record<string, unknown>;
      try {
        draft = extractJsonObject<Record<string, unknown>>(result.text);
      } catch {
        res.json({
          status: 'AI_DRAFT_REJECTED_BY_VALIDATION',
          saved: false,
          provider: result.provider,
          model: result.model,
          promptVersion: prompt.promptVersion,
          draft: null,
          message: 'AI response was not valid JSON; existing section unchanged.',
        });
        return;
      }
      const draftSection = {
        summary: typeof draft.summary === 'string' ? draft.summary : '',
        paragraphs: Array.isArray(draft.paragraphs)
          ? draft.paragraphs.filter((item): item is string => typeof item === 'string')
          : [],
        bullets: Array.isArray(draft.bullets)
          ? draft.bullets.filter((item): item is string => typeof item === 'string')
          : [],
        evidenceLabel: section.evidenceLabel,
        evidenceRefs: Array.isArray(draft.evidenceRefs)
          ? draft.evidenceRefs.filter((item): item is string => typeof item === 'string')
          : [],
        missingEvidence: Array.isArray(draft.missingEvidence)
          ? draft.missingEvidence.filter((item): item is string => typeof item === 'string')
          : [],
      };
      res.json({
        status: 'AI_ENDPOINT_ANALYZED',
        saved: false,
        provider: result.provider,
        model: result.model,
        promptVersion: prompt.promptVersion,
        draft: draftSection,
        warnings: [
          'Draft only: founder must review, edit and explicitly save. AI did not verify facts or approve the plan.',
          ...(Array.isArray(draft.warnings)
            ? draft.warnings.filter((item): item is string => typeof item === 'string')
            : []),
        ],
      });
    })
  );

  router.get(
    '/business-plan-export',
    auth,
    asyncHandler(async (req, res) => {
      const format = String(req.query.format ?? 'pdf').toLowerCase();
      if (format !== 'pdf' && format !== 'docx') {
        throw new HttpError(400, 'format must be pdf or docx.', 'INVALID_FORMAT');
      }
      const sections = await loadPlanSections(db, req.auth!.userId);
      const generatedAt = new Date().toISOString();
      if (format === 'pdf') {
        const buffer = await buildBusinessPlanPdf(sections, generatedAt);
        sendDoc(res, 'pdf', 'AIGAMERIA_UK_Business_Plan_2027_2029', buffer, 'application/pdf');
      } else {
        const buffer = await buildBusinessPlanDocx(sections, generatedAt);
        sendDoc(
          res,
          'docx',
          'AIGAMERIA_UK_Business_Plan_2027_2029',
          buffer,
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
      }
    })
  );

  // Financial model
  const resolveScenario = (value: unknown): UkFinancialScenario => {
    const scenario = String(value ?? 'base');
    if (!isFinancialScenario(scenario)) {
      throw new HttpError(400, 'scenario must be worst, base or best.', 'INVALID_SCENARIO');
    }
    return scenario;
  };

  router.get(
    '/financial-model',
    auth,
    asyncHandler(async (req, res) => {
      const scenario = resolveScenario(req.query.scenario);
      const result = await buildModelForUser(db, req.auth!.userId, scenario);
      res.json({
        ...result,
        sensitivity: calculateUkFinancialSensitivity(scenario, result.overrides),
        scenarioComparison: compareUkFinancialScenarios(result.overrides),
      });
    })
  );

  router.put(
    '/financial-model/:scenario',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const scenario = resolveScenario(req.params.scenario);
      const parsed = assumptionsSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'assumptions object is required.', 'VALIDATION_FAILED');
      const result = await saveFinancialScenario({
        db,
        userId: req.auth!.userId,
        scenario,
        assumptions: parsed.data.assumptions,
        actor: req.auth!.displayName,
      });
      res.json({
        ...result,
        sensitivity: calculateUkFinancialSensitivity(scenario, result.overrides),
        scenarioComparison: compareUkFinancialScenarios(result.overrides),
      });
    })
  );

  router.post(
    '/financial-model/:scenario/reset',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const scenario = resolveScenario(req.params.scenario);
      const result = await resetFinancialScenario({
        db,
        userId: req.auth!.userId,
        scenario,
        actor: req.auth!.displayName,
      });
      res.json(result);
    })
  );

  router.get(
    '/financial-model-export',
    auth,
    asyncHandler(async (req, res) => {
      const scenario = resolveScenario(req.query.scenario);
      const format = String(req.query.format ?? 'pdf').toLowerCase();
      if (format !== 'pdf' && format !== 'docx') {
        throw new HttpError(400, 'format must be pdf or docx.', 'INVALID_FORMAT');
      }
      const { model, issues } = await buildModelForUser(db, req.auth!.userId, scenario);
      if (issues.length > 0) {
        throw new HttpError(400, `Financial model has validation issues: ${issues.join(' ')}`, 'FINANCIAL_MODEL_INVALID');
      }
      const generatedAt = new Date().toISOString();
      if (format === 'pdf') {
        const buffer = await buildFinancialModelPdf(model, generatedAt);
        sendDoc(res, 'pdf', `AIGAMERIA_UK_Financial_Model_2027_2029_${scenario}`, buffer, 'application/pdf');
      } else {
        const buffer = await buildFinancialModelDocx(model, generatedAt);
        sendDoc(
          res,
          'docx',
          `AIGAMERIA_UK_Financial_Model_2027_2029_${scenario}`,
          buffer,
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
      }
    })
  );

  router.post(
    '/financial-model/:scenario/analyze',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const scenario = resolveScenario(req.params.scenario);
      const { model, issues } = await buildModelForUser(db, req.auth!.userId, scenario);
      const validationIssues = issues.length ? issues : validateUkFinancialModel(model);
      const prompt = buildFinancialAssumptionsPrompt(model, validationIssues);
      if (!ai.configured) {
        await aiLog(db, {
          userId: req.auth!.userId,
          kind: prompt.kind,
          promptVersion: prompt.promptVersion,
          system: prompt.system,
          user: prompt.user,
          status: 'BLOCKED',
          provider: null,
          model: null,
          latencyMs: 0,
          error: 'AI provider not configured',
        });
        res.json({
          status: 'AI_BLOCKED_LOCAL_FALLBACK',
          saved: false,
          provider: null,
          model: null,
          message: 'Live AI provider is not configured; deterministic financial calculations remain available.',
          deterministicSummary: {
            validationIssues,
            fundingNeed: model.funding.peakCumulativeNegativeFcf3y,
            endingCash2029: model.years[2]?.endingCash ?? 0,
            breakeven: model.breakEven.note,
          },
        });
        return;
      }
      const started = Date.now();
      const result = await ai.complete({
        system: prompt.system,
        user: prompt.user,
        expectsJson: true,
        maxOutputTokens: 1800,
      });
      await aiLog(db, {
        userId: req.auth!.userId,
        kind: prompt.kind,
        promptVersion: prompt.promptVersion,
        system: prompt.system,
        user: prompt.user,
        status: result.ok ? 'OK' : 'PROVIDER_ERROR',
        provider: result.provider,
        model: result.model,
        latencyMs: Date.now() - started,
        inputTokens: result.usage.inputTokens,
        outputTokens: result.usage.outputTokens,
        error: result.error,
      });
      if (!result.ok) {
        res.json({
          status: 'AI_BLOCKED_LOCAL_FALLBACK',
          saved: false,
          provider: result.provider,
          model: result.model,
          message: `AI provider failed: ${result.error ?? 'unknown error'}`,
          validationIssues,
        });
        return;
      }
      res.json({
        status: 'AI_ENDPOINT_ANALYZED',
        saved: false,
        provider: result.provider,
        model: result.model,
        analysis: extractJsonObject(result.text),
        warnings: ['AI analysis is commentary only; the model numbers are deterministic and unchanged.'],
        validationIssues,
      });
    })
  );

  return router;
}
