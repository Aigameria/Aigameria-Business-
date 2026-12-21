import React, { useState } from 'react';
import { ROADMAP_MILESTONES } from '../../data/registers';
import { DataCell, SceneHeader, SourceNote } from './SceneKit';

const commitmentTone = (type: string) => {
  if (type === 'Near-Term Commitment') return 'commitment';
  if (type === 'Staged Validation Gate') return 'gate';
  return 'ambition';
};

export const GrowthScene: React.FC = () => {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const selected = ROADMAP_MILESTONES[phaseIndex] ?? ROADMAP_MILESTONES[0];

  return (
    <section className="scene scene-growth" aria-labelledby="growth-title">
      <SceneHeader
        code="08"
        kicker="Growth & global expansion"
        title="Ambition is sequenced. Capital follows proof."
        lede="The roadmap is not a calendar of automatic launches. It is six stage-gated phases: build the identity and AI foundation, validate the wedge, earn the right to scale the network, expand creator and API scale, then regional leverage and finally global intelligence infrastructure."
      >
        <div className="scene-meta-row">
          <span className="tag tag-planned">PLANNED ROADMAP</span>
          <span className="tag tag-outline">Select a phase to inspect its gate</span>
        </div>
      </SceneHeader>

      <div className="growth-counts">
        <DataCell
          label="Plan preparation date"
          value="Dec 21, 2026"
          detail="Version 2.0 · pre-launch"
          accent="neutral"
        />
        <DataCell
          label="Roadmap phases"
          value="6"
          detail="2027 Q1 → 2037"
          accent="blue"
        />
        <DataCell
          label="Phases marked achieved"
          value="0"
          detail="All phases begin in 2027 or later; no historical launch is claimed"
          accent="orange"
        />
        <DataCell
          label="First near-term gate"
          value="2027 Q1–Q2"
          detail="Phase 1A foundation · Seed capital close"
          accent="orange"
        />
      </div>

      <div className="audit-notice">
        <strong>Status clarity.</strong> At the plan date AIGAMERIA is pre-launch. No phase below
        is marked completed. “Near-Term Commitment” means the plan commits engineering attention to
        it; “Staged Validation Gate” means it proceeds only if retention, cost and legal gates are
        met; “Long-Term Strategic Ambition” is an ambition, not a commitment to build at any cost.
      </div>

      <section className="glass-panel roadmap-panel" aria-labelledby="roadmap-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Master stage-gated roadmap</p>
            <h3 id="roadmap-heading">Six phases from foundation to intelligence infrastructure</h3>
          </div>
          <span className="mono-note">2027–2037</span>
        </div>

        <div className="roadmap-track" role="tablist" aria-label="Roadmap phases">
          {ROADMAP_MILESTONES.map((milestone, index) => {
            const active = phaseIndex === index;
            return (
              <button
                key={milestone.phase}
                type="button"
                role="tab"
                aria-selected={active}
                className={`roadmap-node roadmap-node-${commitmentTone(milestone.commitmentType)} ${
                  active ? 'is-active' : ''
                }`}
                onClick={() => setPhaseIndex(index)}
              >
                <span className="roadmap-node-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="roadmap-node-horizon">{milestone.horizon}</span>
                <strong>{milestone.phase}</strong>
                <small>{milestone.commitmentType}</small>
              </button>
            );
          })}
        </div>

        <div className="roadmap-legend">
          <span className="legend-commitment">Near-Term Commitment</span>
          <span className="legend-gate">Staged Validation Gate</span>
          <span className="legend-ambition">Long-Term Strategic Ambition</span>
        </div>

        <div className="roadmap-detail" role="tabpanel">
          <div className="roadmap-detail-head">
            <div>
              <p className="eyebrow">{selected.horizon} · {selected.commitmentType}</p>
              <h4>{selected.phase}</h4>
            </div>
            <span className={`status-pill status-pill-${commitmentTone(selected.commitmentType)}`}>
              Forward-looking
            </span>
          </div>
          <p className="roadmap-deliverable">{selected.deliverable}</p>
          <dl className="roadmap-spec">
            <div>
              <dt>Owner &amp; dependencies</dt>
              <dd>{selected.responsibleFunction}</dd>
              <dd className="roadmap-subvalue">Depends on: {selected.dependencies}</dd>
            </div>
            <div>
              <dt>Success metric</dt>
              <dd>{selected.successMetric}</dd>
            </div>
            <div className="roadmap-gate">
              <dt>Acceptance gate</dt>
              <dd>{selected.acceptanceCriteria}</dd>
            </div>
            <div>
              <dt>Main risk</dt>
              <dd>{selected.mainRisk}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="glass-panel expansion-panel" aria-labelledby="expansion-heading">
        <div className="expansion-copy">
          <p className="eyebrow">Global expansion without premature sprawl</p>
          <h3 id="expansion-heading">Global by design. Local only where it is earned.</h3>
          <p>
            Digital infrastructure launches globally in English, with multi-language interface and
            Game Sub scaling from Year 2. Growth investment follows three sequence windows:
            North America and UK/Western Europe first, LATAM and Southeast Asia second, and East
            Asia/MENA enterprise partnerships in Phases 3–4. Physical foreign subsidiaries are
            prohibited as marketing gestures; local entities are created only after regional ARR
            exceeds roughly $1.5M/year or when local law requires them.
          </p>
        </div>
        <div className="expansion-steps">
          <div>
            <span>Phase 1–2</span>
            <strong>English-first core + EU5</strong>
            <p>Beachhead retention, creator seeding, B2B pilots and SOC 2 readiness.</p>
          </div>
          <div>
            <span>Phase 2–3</span>
            <strong>LATAM + SEA expansion</strong>
            <p>PPP pricing, Portuguese/Spanish guides, mobile HTML5 and Game Sub.</p>
          </div>
          <div>
            <span>Phase 3–4</span>
            <strong>APAC, MENA &amp; OEM</strong>
            <p>Arabic localisation, branded Arena circuits, regional hubs and hardware SDKs.</p>
          </div>
        </div>
      </section>

      <SourceNote>
        Chapters 29 and 41; Roadmap Register. Phase dates, commitments and gates are PLANNED
        forward-looking items. No launch, revenue, user or partner milestone is marked achieved.
      </SourceNote>
    </section>
  );
};
