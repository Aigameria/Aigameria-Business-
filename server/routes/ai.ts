import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { asyncHandler, HttpError } from '../http/errors';
import { requireAuth, requireCsrf } from '../middleware/auth';
import { AiProviderService, extractJsonObject, hashAiInput } from '../services/aiProvider';
import {
  buildApplicationReadinessPrompt,
  buildBusinessIdeaPrompt,
  buildDraftEmailPrompt,
  buildEndorserComparisonPrompt,
  buildEvidenceGapPrompt,
  buildFounderProfilePrompt,
  buildProjectionNarrativePrompt,
  buildTaskRecommendationsPrompt,
  buildUkPathwayResearchPrompt,
  buildFinancialAssumptionsPrompt,
} from '../services/aiPrompts';
import { getWorkspace } from '../services/workspaceService';
import { loadFounderFacts } from '../services/documentService';
import { loadPlanSections } from '../services/businessPlanService';
import { buildModelForUser } from '../services/financialService';
import { getWorkflowDetail, loadReadinessFacts, applicationReadinessScore } from '../services/workflowService';
import { computeFounderFactProgress } from '../../src/data/founderFactPack';
import { compareEndorsingBodies } from '../../src/data/ukEndorsingBodyComparison';
import {
  UK_VERIFICATION_DATE,
  UK_OPPORTUNITIES,
  assessUkOpportunity,
  buildUkOutreachDraft,
  getUkOpportunitySummary,
} from '../../src/data/ukOpportunities';
import { validateUkFinancialModel } from '../../src/data/ukFinancialModel';

const analyzeSchema = z.object({
  task: z.enum([
    'founder_profile',
    'business_idea',
    'uk_pathways',
    'evidence_gaps',
    'endorser_comparison',
    'draft_email',
    'application_readiness',
    'founder_tasks',
    'projection_narrative',
    'financial_assumptions',
  ]),
  opportunityId: z.string().max(120).optional(),
  instruction: z.string().max(2000).optional(),
  workflowId: z.string().max(160).optional(),
});

const streamSchema = z.object({
  task: z.enum(['business_plan_section', 'founder_profile']),
  sectionNumber: z.number().int().min(1).max(23).optional(),
  instruction: z.string().max(2000).optional(),
});

const recordRun = async (
  db: Database,
  input: {
    userId: string;
    kind: string;
    provider: string | null;
    model: string | null;
    status: string;
    promptVersion: string;
    system: string;
    user: string;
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

export function buildPromptForTask(
  task: string,
  context: {
    facts: Awaited<ReturnType<typeof loadFounderFacts>>;
    plan: Awaited<ReturnType<typeof loadPlanSections>>;
    workspace?: Awaited<ReturnType<typeof getWorkspace>>;
    baseModel?: Awaited<ReturnType<typeof buildModelForUser>>;
    opportunityId?: string;
    workflowId?: string;
    instruction?: string;
    readinessSummary?: Record<string, unknown>;
  }
) {
  const facts = context.facts;
  const plan = context.plan;
  switch (task) {
    case 'founder_profile':
      return buildFounderProfilePrompt(facts);
    case 'business_idea':
      return buildBusinessIdeaPrompt(facts, plan);
    case 'uk_pathways':
      return buildUkPathwayResearchPrompt();
    case 'evidence_gaps':
      return buildEvidenceGapPrompt(
        facts,
        (context.workspace?.documents ?? []).map((doc) => ({
          fileName: doc.fileName,
          extractionStatus: doc.extractionStatus,
          factId: doc.factId,
        })),
        plan
      );
    case 'endorser_comparison':
      return buildEndorserComparisonPrompt(compareEndorsingBodies());
    case 'draft_email': {
      const opportunity = UK_OPPORTUNITIES.find((item) => item.id === context.opportunityId);
      if (!opportunity) throw new HttpError(404, 'UK opportunity not found.', 'NOT_FOUND');
      if (opportunity.category === 'Closed pathway') {
        throw new HttpError(400, 'Closed pathways have no outreach draft.', 'CLOSED_PATHWAY');
      }
      const existing = buildUkOutreachDraft(opportunity);
      return buildDraftEmailPrompt(
        opportunity,
        existing.subject,
        existing.body,
        context.instruction ?? ''
      );
    }
    case 'application_readiness':
      return buildApplicationReadinessPrompt(
        context.readinessSummary ?? {
          note: 'No workflow selected; computed readiness unavailable.',
        }
      );
    case 'founder_tasks': {
      const progress = computeFounderFactProgress({
        version: 1,
        updatedAt: new Date().toISOString(),
        facts,
        documents: [],
      });
      return buildTaskRecommendationsPrompt({
        founderFacts: progress,
        documents: context.workspace?.documents.length ?? 0,
        planSections: plan.length,
        missingPlanEvidence: plan.reduce((sum, section) => sum + section.missingEvidence.length, 0),
        workflows: context.workspace?.workflows.map((workflow) => ({
          opportunityId: workflow.opportunityId,
          status: workflow.status,
        })) ?? [],
        pendingTasks: context.workspace?.tasks.filter((task) => task.status === 'OPEN').length ?? 0,
      });
    }
    case 'projection_narrative': {
      if (!context.baseModel) throw new HttpError(400, 'Financial model is unavailable.', 'MODEL_UNAVAILABLE');
      return buildProjectionNarrativePrompt(context.baseModel.model);
    }
    case 'financial_assumptions': {
      if (!context.baseModel) throw new HttpError(400, 'Financial model is unavailable.', 'MODEL_UNAVAILABLE');
      return buildFinancialAssumptionsPrompt(
        context.baseModel.model,
        validateUkFinancialModel(context.baseModel.model)
      );
    }
    default:
      throw new HttpError(400, 'Unsupported AI task.', 'UNSUPPORTED_TASK');
  }
}

export function createAiRouter(
  db: Database,
  config: ServerConfig,
  ai: AiProviderService
): Router {
  const router = Router();
  const auth = requireAuth(db, config);
  const csrf = requireCsrf(db, config);

  router.get(
    '/pathways',
    auth,
    asyncHandler(async (_req, res) => {
      const verifiedAt = new Date(`${UK_VERIFICATION_DATE}T00:00:00.000Z`);
      const ageDays = Math.floor((Date.now() - verifiedAt.getTime()) / (24 * 3600 * 1000));
      const stale = ageDays > 180;
      const summary = getUkOpportunitySummary();
      res.json({
        verificationDate: UK_VERIFICATION_DATE,
        ageDays,
        freshnessWarning: stale
          ? `Official-source records are ${ageDays} days old and require revalidation before relying on fees, eligibility or availability.`
          : `Official-source records were verified ${UK_VERIFICATION_DATE} (${ageDays} days ago). Revalidate before paying fees or applying.`,
        summary: {
          totalDiscovered: summary.totalDiscovered,
          activeOpportunities: summary.activeOpportunities,
          closedRoutes: summary.closedRoutes,
          activeEndorsingBodies: summary.activeEndorsingBodies,
          qualified: summary.qualified,
          insufficientInformation: summary.insufficientInformation,
          notEligible: summary.notEligible,
        },
        opportunities: UK_OPPORTUNITIES.map((opportunity) => ({
          id: opportunity.id,
          organizationName: opportunity.organizationName,
          programName: opportunity.programName,
          category: opportunity.category,
          officialWebsite: opportunity.officialWebsite,
          applicationPortal: opportunity.applicationPortal,
          officialContactEmail: opportunity.officialContactEmail,
          currentApplicationStatus: opportunity.currentApplicationStatus,
          applicationFees: opportunity.applicationFees,
          expectedResponseTimes: opportunity.expectedResponseTimes,
          officialSourceUrls: opportunity.officialSourceUrls,
          lastVerificationDate: opportunity.lastVerificationDate,
          missingFields: opportunity.missingFields,
          eligibilityAssessment: assessUkOpportunity(opportunity),
          priority: opportunity.priority,
        })),
        provenance: {
          official: 'Official government and endorsing-body pages recorded per opportunity with URLs and last-verification dates.',
          thirdParty: 'Third-party market references are kept separate in the business plan.',
          aiAnalysis: 'AI analysis is clearly labelled and never presented as verified official information.',
          unverified: 'Missing fields are explicitly listed; availability is not assumed from historical pages.',
        },
        disclaimer:
          'Not legal or immigration advice. No eligibility, endorsement or visa outcome is guaranteed. Re-check official GOV.UK and endorsing-body pages before acting.',
      });
    })
  );

  router.post(
    '/ai/analyze',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = analyzeSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'Unsupported or invalid AI task.', 'VALIDATION_FAILED');
      const { task, opportunityId, instruction, workflowId } = parsed.data;
      const userId = req.auth!.userId;
      const [facts, plan, workspace] = await Promise.all([
        loadFounderFacts(db, userId),
        loadPlanSections(db, userId),
        getWorkspace(db, userId),
      ]);
      const baseModel =
        task === 'projection_narrative' || task === 'financial_assumptions'
          ? await buildModelForUser(db, userId, 'base')
          : undefined;
      let readinessSummary: Record<string, unknown> | undefined;
      if (task === 'application_readiness') {
        if (workflowId) {
          const detail = await getWorkflowDetail(db, userId, workflowId);
          readinessSummary = {
            workflowId,
            status: detail.record.status,
            blockers: detail.blockers,
            completion: detail.completion,
            readinessScore: detail.readinessScore,
            readinessLevel: detail.readinessLevel,
          };
        } else {
          const readinessFacts = await loadReadinessFacts(db, userId);
          const progress = computeFounderFactProgress(readinessFacts.factsPack);
          const score = applicationReadinessScore({
            factProgress: progress,
            businessPlanSections: new Array(readinessFacts.planSectionCount).fill(null).map((_, index) => ({
              number: index + 1,
              title: '',
              evidenceLabel: 'PLANNED',
              summary: '',
              paragraphs: [],
              bullets: [],
              evidenceRefs: [],
              missingEvidence: [],
            })),
            financialModelValid: readinessFacts.financialValid,
            endorsementPackReady: readinessFacts.planValid && readinessFacts.financialValid,
            founderReviewApproved: false,
            submissionApproved: false,
            officialPortalConfirmation: null,
            endorsementReceived: false,
          });
          readinessSummary = {
            factProgress: progress,
            planSectionCount: readinessFacts.planSectionCount,
            financialValid: readinessFacts.financialValid,
            readinessScore: score.score,
            readinessLevel: score.level,
            note: 'No workflow selected; founder review and submission approvals are not recorded.',
          };
        }
      }
      const prompt = buildPromptForTask(task, {
        facts,
        plan,
        workspace,
        baseModel,
        opportunityId,
        instruction,
        readinessSummary,
      });
      const deterministic = (() => {
        if (task === 'founder_profile') {
          return {
            missingFacts: facts.filter((fact) => fact.status === 'UNKNOWN').map((fact) => fact.id),
            approvedFacts: facts.filter((fact) => fact.status === 'APPROVED').length,
            totalFacts: facts.length,
          };
        }
        if (task === 'evidence_gaps') {
          return {
            unknownFacts: facts.filter((fact) => fact.status === 'UNKNOWN').length,
            missingPlanEvidence: plan.reduce((sum, section) => sum + section.missingEvidence.length, 0),
            documents: workspace.documents.length,
          };
        }
        if (task === 'uk_pathways') {
          return {
            verificationDate: UK_VERIFICATION_DATE,
            activeOpportunities: UK_OPPORTUNITIES.filter((item) => item.category !== 'Closed pathway').length,
          };
        }
        if (task === 'endorser_comparison') {
          return { recommendedBodyId: compareEndorsingBodies().recommendedBodyId };
        }
        if (task === 'projection_narrative' && baseModel) {
          return {
            scenario: baseModel.model.scenario,
            years: baseModel.model.years.map((year) => ({
              year: year.year,
              revenue: year.recognizedRevenue,
              ebitda: year.ebitda,
              endingCash: year.endingCash,
            })),
          };
        }
        if (task === 'application_readiness' && readinessSummary) {
          return readinessSummary;
        }
        if (task === 'draft_email' && opportunityId) {
          const opportunity = UK_OPPORTUNITIES.find((item) => item.id === opportunityId);
          if (opportunity) {
            const draft = buildUkOutreachDraft(opportunity);
            return { subject: draft.subject, body: draft.body, sent: false, preparedOnly: true };
          }
        }
        return null;
      })();

      if (!ai.configured) {
        await recordRun(db, {
          userId,
          kind: task,
          provider: null,
          model: null,
          status: 'BLOCKED',
          promptVersion: prompt.promptVersion,
          system: prompt.system,
          user: prompt.user,
          latencyMs: 0,
          error: 'AI provider not configured',
        });
        res.json({
          status: 'AI_BLOCKED_LOCAL_FALLBACK',
          task,
          saved: false,
          provider: null,
          model: null,
          promptVersion: prompt.promptVersion,
          message:
            'Live AI provider is not configured on the server. Only deterministic local calculations and the existing evidence dataset are shown; no AI output was fabricated.',
          deterministic,
        });
        return;
      }
      const startedAt = Date.now();
      const result = await ai.complete({
        system: prompt.system,
        user: prompt.user,
        expectsJson: true,
        maxOutputTokens: 2200,
      });
      await recordRun(db, {
        userId,
        kind: task,
        provider: result.provider,
        model: result.model,
        status: result.ok ? 'OK' : 'PROVIDER_ERROR',
        promptVersion: prompt.promptVersion,
        system: prompt.system,
        user: prompt.user,
        latencyMs: Date.now() - startedAt,
        inputTokens: result.usage.inputTokens,
        outputTokens: result.usage.outputTokens,
        error: result.error,
      });
      if (!result.ok) {
        res.json({
          status: 'AI_BLOCKED_LOCAL_FALLBACK',
          task,
          saved: false,
          provider: result.provider,
          model: result.model,
          promptVersion: prompt.promptVersion,
          message: `AI provider failed: ${result.error ?? 'unknown error'}. No AI result is claimed.`,
          deterministic,
        });
        return;
      }
      try {
        const analysis = extractJsonObject<Record<string, unknown>>(result.text);
        res.json({
          status: 'AI_ENDPOINT_ANALYZED',
          task,
          saved: false,
          provider: result.provider,
          model: result.model,
          promptVersion: prompt.promptVersion,
          analysis,
          deterministic,
          warnings: [
            'AI output is analysis or a draft only. It does not verify facts, approve submissions, send emails or guarantee eligibility.',
          ],
        });
      } catch {
        res.json({
          status: 'AI_DRAFT_REJECTED_BY_VALIDATION',
          task,
          saved: false,
          provider: result.provider,
          model: result.model,
          promptVersion: prompt.promptVersion,
          message: 'AI response was not valid JSON; no result was accepted.',
          deterministic,
        });
      }
    })
  );

  router.post(
    '/ai/stream',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = streamSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'Unsupported stream task.', 'VALIDATION_FAILED');
      if (!ai.configured) {
        throw new HttpError(
          503,
          'Live AI provider is not configured; streaming is unavailable and local deterministic fallback is used instead.',
          'AI_PROVIDER_NOT_CONFIGURED'
        );
      }
      const facts = await loadFounderFacts(db, req.auth!.userId);
      let prompt: { system: string; user: string; promptVersion: string; kind: string };
      if (parsed.data.task === 'founder_profile') {
        prompt = buildFounderProfilePrompt(facts);
      } else {
        const sections = await loadPlanSections(db, req.auth!.userId);
        const sectionNumber = parsed.data.sectionNumber ?? 1;
        const section = sections.find((item) => item.number === sectionNumber);
        if (!section) throw new HttpError(404, 'Business plan section not found.', 'NOT_FOUND');
        const {
          buildBusinessPlanSectionPrompt,
        } = await import('../services/aiPrompts');
        prompt = buildBusinessPlanSectionPrompt(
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
      }
      res.status(200);
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('X-Accel-Buffering', 'no');
      res.write(`event: meta\ndata: ${JSON.stringify({ task: parsed.data.task, promptVersion: prompt.promptVersion, saved: false })}\n\n`);
      try {
        for await (const chunk of ai.stream({ system: prompt.system, user: prompt.user })) {
          res.write(`event: chunk\ndata: ${JSON.stringify({ text: chunk })}\n\n`);
        }
        res.write('event: done\ndata: {"saved":false}\n\n');
      } catch (cause) {
        res.write(
          `event: error\ndata: ${JSON.stringify({
            message: cause instanceof Error ? cause.message : 'Stream failed',
          })}\n\n`
        );
      } finally {
        res.end();
      }
    })
  );

  return router;
}
