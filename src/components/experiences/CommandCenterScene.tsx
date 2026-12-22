import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Play } from 'lucide-react';
import { SpatialHQ, type HqDestination } from '../hq/SpatialHQ';
import { BusinessOSWorkspace } from '../os/BusinessOSWorkspace';
import {
  INITIATIVE_RECORDS,
  buildBusinessOsSnapshot,
  BUSINESS_OS_AS_OF,
  BUSINESS_OS_VERSION,
  type InitiativeRecord,
} from '../../data/businessOS';
import {
  answerExecutiveQuestion,
  buildExecutiveBrief,
  type ExecutiveBrief,
} from '../../utils/executiveIntelligence';
import { DataCell, SourceNote } from './SceneKit';

interface CommandCenterSceneProps {
  onExplore: () => void;
  onOpenScene: (sceneId: string) => void;
  onOpenResearch: (chapter: number) => void;
  onPresent: () => void;
}

interface StoredInitiative extends InitiativeRecord {
  completed: boolean;
}

const STORAGE_KEY = 'aigameria.business-os.initiatives.v1';

function loadInitiatives(): StoredInitiative[] {
  const source: StoredInitiative[] = INITIATIVE_RECORDS.map((item) => ({ ...item }));
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return source;
    const saved = JSON.parse(raw) as { id: string; completed: boolean }[];
    if (!Array.isArray(saved)) return source;
    const state = new Map(saved.map((item) => [item.id, Boolean(item.completed)]));
    return source.map((item) => ({
      ...item,
      completed: state.has(item.id) ? Boolean(state.get(item.id)) : item.completed,
    }));
  } catch {
    return source;
  }
}

const statusTone = (status: string) => {
  if (status === 'Forecast') return 'projected';
  if (status === 'Not Connected' || status === 'Pending Validation') return 'concept';
  if (status === 'Planned' || status === 'Not Started') return 'planned';
  return 'neutral';
};

const CommandKpi: React.FC<{
  label: string;
  value: string | null;
  status: string;
  detail: string;
  evidence: string;
  confidence: string;
}> = ({ label, value, status, detail, evidence, confidence }) => (
  <div className="command-kpi">
    <div className="command-kpi-top">
      <span className="data-label">{label}</span>
      <span className={`command-kpi-status tone-${statusTone(status)}`}>{status}</span>
    </div>
    <strong className={value === null ? 'is-unavailable' : undefined}>
      {value ?? 'Not Connected'}
    </strong>
    <p>{detail}</p>
    <div className="command-kpi-meta">
      <span>{evidence}</span>
      <span>{confidence} confidence</span>
    </div>
  </div>
);

const BriefCard: React.FC<{ brief: ExecutiveBrief }> = ({ brief }) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<ReturnType<typeof answerExecutiveQuestion> | null>(null);

  return (
    <section id="executive-briefing" className="glass-panel command-brief" aria-labelledby="brief-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Executive intelligence · evidence-aware</p>
          <h2 id="brief-heading">What needs executive attention now</h2>
        </div>
        <span className="mono-note">Local deterministic assistant · no external call</span>
      </div>

      <p className="command-brief-headline">{brief.headline}</p>
      <p className="command-brief-summary">{brief.summary}</p>

      <div className="command-brief-findings">
        {brief.findings.map((finding) => (
          <article key={finding.id} className="command-finding">
            <div className="command-finding-top">
              <span>{finding.id}</span>
              <span className="command-badge">{finding.evidenceClassification}</span>
              <span className="command-badge command-badge-quiet">{finding.confidence} confidence</span>
            </div>
            <h3>{finding.title}</h3>
            <p>{finding.reasoning}</p>
            <ul>
              {finding.supportingData.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="command-limitation">{finding.limitation}</p>
          </article>
        ))}
      </div>

      <div className="command-brief-columns">
        <div className="command-brief-column">
          <h3>Recommended priorities</h3>
          <ol>
            {brief.priorities.slice(0, 4).map((priority) => (
              <li key={priority.initiativeId}>
                <strong>{priority.title}</strong>
                <span>{priority.why}</span>
                <small>{priority.initiativeId} · {priority.owner}</small>
              </li>
            ))}
          </ol>
        </div>
        <div className="command-brief-column">
          <h3>Largest risks</h3>
          <ul className="command-risk-list">
            {brief.risks.slice(0, 3).map((risk) => (
              <li key={risk.id}>
                <strong>{risk.id} · {risk.severity}</strong>
                <span>{risk.title}</span>
                <small>Mitigation: {risk.mitigation}</small>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <details className="command-inconsistencies">
        <summary>Inconsistencies and claim controls ({brief.inconsistencies.length})</summary>
        <ul>
          {brief.inconsistencies.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>

      <div className="command-investor-readiness">
        <span className="data-label">Investor readiness</span>
        <strong>{brief.investorReadiness.status}</strong>
        <p>{brief.investorReadiness.evidence}</p>
        <ul>
          {brief.investorReadiness.gaps.map((gap) => (
            <li key={gap}>{gap}</li>
          ))}
        </ul>
      </div>

      <form
        className="command-assistant"
        onSubmit={(event) => {
          event.preventDefault();
          setAnswer(answerExecutiveQuestion(question, brief));
        }}
      >
        <label htmlFor="executive-question">Ask the executive intelligence desk</label>
        <div className="command-assistant-row">
          <input
            id="executive-question"
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="e.g. What is the cash risk, product readiness or next priority?"
          />
          <button type="submit" className="button button-warm">
            Explain
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </form>
      {answer ? (
        <div className="command-answer" role="status" aria-live="polite">
          <span className="command-badge">{answer.confidence} confidence</span>
          <p>{answer.answer}</p>
          <p><strong>Evidence:</strong> {answer.evidence}</p>
          <p><strong>Limitation:</strong> {answer.limitation}</p>
        </div>
      ) : null}
      <p className="fine-print">{brief.confidenceLimitations}</p>
    </section>
  );
};

export const CommandCenterScene: React.FC<CommandCenterSceneProps> = ({
  onExplore,
  onOpenScene,
  onOpenResearch,
  onPresent,
}) => {
  const snapshot = useMemo(() => buildBusinessOsSnapshot(), []);
  const brief = useMemo(() => buildExecutiveBrief(snapshot), [snapshot]);
  const [initiatives, setInitiatives] = useState<StoredInitiative[]>(() => loadInitiatives());

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(initiatives.map((item) => ({ id: item.id, completed: item.completed })))
      );
    } catch {
      // Local persistence is optional; the execution board still works in-memory.
    }
  }, [initiatives]);

  const completedCount = initiatives.filter((item) => item.completed).length;
  const progressPct = initiatives.length > 0 ? (completedCount / initiatives.length) * 100 : 0;

  const toggleInitiative = (id: string) => {
    setInitiatives((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              completed: !item.completed,
              lastUpdated: BUSINESS_OS_AS_OF,
            }
          : item
      )
    );
  };

  const handleDestination = (destination: HqDestination) => {
    const { action } = destination;
    if (action.kind === 'scene' && action.sceneId) {
      onOpenScene(action.sceneId);
      return;
    }
    if (action.kind === 'research' && action.chapter) {
      onOpenResearch(action.chapter);
      return;
    }
    if (action.kind === 'presentation') {
      onPresent();
      return;
    }
    if (action.targetId) {
      const scrollToTarget = () =>
        document.getElementById(action.targetId!)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      scrollToTarget();
      // The persistent workspace expands after its IndexedDB bootstrap completes.
      // Re-align after that layout shift so the selected section is visible.
      window.setTimeout(scrollToTarget, 250);
      window.setTimeout(scrollToTarget, 900);
    }
  };

  return (
    <section className="command-center scene" aria-labelledby="command-center-title">
      <header className="command-hero">
        <div className="command-hero-copy">
          <p className="eyebrow">
            AIGAMERIA Business OS v{BUSINESS_OS_VERSION} <span aria-hidden="true">·</span> Executive Command Center
          </p>
          <h1 id="command-center-title">AIGAMERIA</h1>
          <p className="command-tagline">THE INTELLIGENCE LAYER OF GAMING.</p>
          <p className="command-lede">
            One living business environment for strategy, finance, market intelligence, product
            readiness, legal risk and execution. Forecasts are labeled. Missing actuals stay
            Not Connected. Every important record carries its source and confidence.
          </p>
          <div className="command-hero-actions">
            <button type="button" className="button button-warm" onClick={onExplore}>
              <BookOpen aria-hidden="true" />
              Explore Business Plan
            </button>
            <button type="button" className="button button-glass" onClick={onPresent}>
              <Play aria-hidden="true" />
              Investor Presentation
            </button>
            <button
              type="button"
              className="text-link"
              onClick={() => onOpenResearch(2)}
            >
              Read the Executive Summary
            </button>
          </div>
          <div className="command-hero-meta">
            <span>As of {snapshot.asOf}</span>
            <span>{snapshot.roadmapPhases} roadmap phases</span>
            <span>{snapshot.evidenceRecords} evidence records</span>
            <span>0 signed partners · 0 signed investors</span>
          </div>
        </div>
        <div className="command-hero-status">
          <span className="command-status-dot" aria-hidden="true" />
          <div>
            <strong>Pre-launch</strong>
            <span>All product pillars: PLANNED or CONCEPT · 0 live-verified</span>
          </div>
        </div>
      </header>

      <SpatialHQ onSelect={handleDestination} />

      <BusinessOSWorkspace />

      <section className="command-section" aria-labelledby="company-state-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Company state · evidence first</p>
            <h2 id="company-state-heading">What is true, what is forecast and what is missing</h2>
          </div>
          <span className="mono-note">Select any spatial destination above</span>
        </div>
        <div className="command-kpis">
          {snapshot.kpis.map((kpi) => (
            <CommandKpi
              key={kpi.id}
              label={kpi.label}
              value={kpi.value}
              status={kpi.status}
              detail={kpi.detail}
              evidence={kpi.evidenceClassification}
              confidence={kpi.confidence}
            />
          ))}
        </div>
      </section>

      <BriefCard brief={brief} />

      <section id="operations-panel" className="glass-panel command-operations" aria-labelledby="operations-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Business execution system</p>
            <h2 id="operations-heading">Initiatives, owners, dependencies and approvals</h2>
          </div>
          <span className="mono-note">
            {completedCount} / {initiatives.length} complete · saved locally
          </span>
        </div>
        <div className="operation-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progressPct)} aria-label="Execution progress">
          <span style={{ width: `${progressPct}%` }} />
        </div>
        <div className="operation-list">
          {initiatives.map((initiative) => (
            <article key={initiative.id} className={`operation-row ${initiative.completed ? 'is-complete' : ''}`}>
              <label className="operation-check">
                <input
                  type="checkbox"
                  checked={initiative.completed}
                  onChange={() => toggleInitiative(initiative.id)}
                />
                <span className="operation-checkmark" aria-hidden="true" />
                <span className="sr-only">Mark {initiative.title} complete</span>
              </label>
              <div className="operation-body">
                <div className="operation-top">
                  <span className="operation-id">{initiative.id}</span>
                  <span className={`operation-state ${initiative.completed ? 'is-done' : ''}`}>
                    {initiative.completed ? 'Completed' : 'Not Started'}
                  </span>
                  {initiative.approvalRequired ? (
                    <span className="operation-approval">Approval required</span>
                  ) : null}
                </div>
                <h3>{initiative.title}</h3>
                <p>{initiative.description}</p>
                <dl>
                  <div><dt>Owner</dt><dd>{initiative.owner}</dd></div>
                  <div><dt>Due horizon</dt><dd>{initiative.dueHorizon}</dd></div>
                  <div><dt>Dependencies</dt><dd>{initiative.dependencies}</dd></div>
                  <div><dt>Budget envelope</dt><dd>{initiative.budgetEnvelope}</dd></div>
                </dl>
                {initiative.riskAlert ? <p className="operation-alert">{initiative.riskAlert}</p> : null}
              </div>
            </article>
          ))}
        </div>
        <p className="fine-print">
          Execution state is stored in this browser only. It is a planning board, not a claim
          that the company has completed these initiatives. Approval workflows are marked where
          founder, counsel or board sign-off is required.
        </p>
      </section>

      <section className="command-section command-data-spine" aria-labelledby="data-spine-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Unified business data architecture</p>
            <h2 id="data-spine-heading">One source. Every surface.</h2>
          </div>
          <span className="mono-note">Business OS v{BUSINESS_OS_VERSION}</span>
        </div>
        <div className="command-spine-grid">
          <DataCell label="Products" value={`${snapshot.productStatus.totalPillars} pillars`} detail={`${snapshot.productStatus.planned} planned · ${snapshot.productStatus.concept} concept · ${snapshot.productStatus.liveVerified} live-verified`} accent="violet" />
          <DataCell label="Revenue streams" value="5 modeled buckets" detail="12 candidate engines mapped without double-counting" accent="orange" />
          <DataCell label="Market sources" value="12 verified references" detail={`Retrieved ${BUSINESS_OS_AS_OF} from audited source register`} accent="blue" />
          <DataCell label="Compliance & licensing" value={`${snapshot.complianceRows} matrix rows`} detail={`${snapshot.licensingDependencies} licensing dependencies · ${snapshot.highRisks} high/critical risks`} accent="neutral" />
        </div>
        <p className="fine-print">
          Shared entities include BusinessUnit, Product, RevenueStream, FinancialAssumption,
          FinancialProjection, MarketEvidence, Competitor, Partnership, Risk, Milestone,
          Initiative, FundingRound, KPI and EvidenceRecord. The same snapshot feeds the
          command center, financial model, research documents and presentation.
        </p>
      </section>

      <SourceNote>
        Business OS {BUSINESS_OS_VERSION}, as of {BUSINESS_OS_AS_OF}; financialModel.ts,
        registers.ts, revenueArchitecture.ts, marketIntelligence.ts, productReadiness.ts and
        legalRisk.ts. Product readiness, partnerships, pipeline and users remain explicitly
        Not Connected or Planned where the source audit provides no actual evidence.
      </SourceNote>
    </section>
  );
};
