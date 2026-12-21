import React, { useState } from 'react';
import {
  AI_ROUTING_TIERS,
  ARCHITECTURE_EVOLUTION,
  DATA_TRUST_TIERS,
  GOVERNANCE_MILESTONES,
  TECH_LAYERS,
} from '../../data/cinematicContent';
import { SceneHeader, SourceNote } from './SceneKit';

export const TechnologyScene: React.FC = () => {
  const [layerIndex, setLayerIndex] = useState(2);
  const [tierIndex, setTierIndex] = useState(1);
  const selectedLayer = TECH_LAYERS[layerIndex];
  const selectedTier = AI_ROUTING_TIERS[tierIndex];
  const totalShare = AI_ROUTING_TIERS.reduce(
    (sum, tier) => sum + Number(tier.share.replace(/[^0-9.]/g, '')),
    0
  );

  return (
    <section className="scene scene-technology" aria-labelledby="technology-title">
      <SceneHeader
        code="07"
        kicker="Technology & architecture"
        title="A context engine, not a foundation-model arms race."
        lede="The plan does not depend on training frontier models from scratch. Its defensibility is designed to come from a consented identity graph, versioned gaming knowledge, deterministic multi-model routing, continuous evaluation and privacy-preserving B2B aggregation."
      >
        <div className="scene-meta-row">
          <span className="tag tag-concept">CONCEPT ARCHITECTURE</span>
          <span className="tag tag-outline">Target design · Chapters 8, 20–21 &amp; 35</span>
        </div>
      </SceneHeader>

      <div className="audit-notice">
        <strong>Source-audit disclosure.</strong> The plan records no verified production
        repository, live telemetry or completed security certification. The architecture below is
        the documented Phase 1–4 target design and must be read as PLANNED or CONCEPT—not as
        evidence that the system is already built.
      </div>

      <div className="technology-grid">
        <section className="glass-panel layer-panel" aria-labelledby="layer-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Four-layer connected architecture</p>
              <h3 id="layer-heading">From player-owned identity to federated intelligence</h3>
            </div>
            <span className="mono-note">Select a layer</span>
          </div>
          <div className="layer-stack">
            {TECH_LAYERS.map((layer, index) => {
              const active = layerIndex === index;
              return (
                <button
                  key={layer.layer}
                  type="button"
                  className={`layer-bar layer-bar-${layer.accent} ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setLayerIndex(index)}
                >
                  <span className="layer-bar-number">{layer.layer}</span>
                  <span className="layer-bar-body">
                    <strong>{layer.title}</strong>
                    <span>{layer.components}</span>
                  </span>
                  <span className="layer-bar-pillars">{layer.pillars}</span>
                </button>
              );
            })}
          </div>
          <div className="layer-detail">
            <p className="eyebrow">{selectedLayer.layer} · {selectedLayer.pillars}</p>
            <h4>{selectedLayer.title}</h4>
            <p>{selectedLayer.detail}</p>
          </div>
        </section>

        <section className="glass-panel routing-panel" aria-labelledby="routing-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Multi-model AI orchestration</p>
              <h3 id="routing-heading">Route by intent, not by habit</h3>
            </div>
            <span className="mono-note">Target Y1 hypothesis</span>
          </div>
          <div className="routing-bar" role="img" aria-label="Query routing shares: 35 percent semantic cache, 50 percent small domain models, 15 percent frontier reasoning">
            {AI_ROUTING_TIERS.map((tier, index) => {
              const share = Number(tier.share.replace(/[^0-9.]/g, ''));
              return (
                <span
                  key={tier.tier}
                  className={`routing-segment routing-segment-${index}`}
                  style={{ width: `${(share / totalShare) * 100}%` }}
                >
                  {tier.share}
                </span>
              );
            })}
          </div>
          <div className="routing-list" role="tablist" aria-label="AI routing tiers">
            {AI_ROUTING_TIERS.map((tier, index) => (
              <button
                key={tier.tier}
                type="button"
                role="tab"
                aria-selected={tierIndex === index}
                className={`routing-row ${tierIndex === index ? 'is-active' : ''}`}
                onClick={() => setTierIndex(index)}
              >
                <span className="routing-tier">{tier.tier}</span>
                <span className="routing-engine">{tier.engine}</span>
                <span className="routing-meta">
                  <strong>{tier.share}</strong>
                  <small>{tier.latency} · {tier.cost}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="routing-detail" role="tabpanel">
            <h4>{selectedTier.tier} · {selectedTier.engine}</h4>
            <p>{selectedTier.detail}</p>
            <div className="routing-detail-meta">
              <span><strong>{selectedTier.share}</strong> of queries</span>
              <span><strong>{selectedTier.latency}</strong> latency SLO</span>
              <span><strong>{selectedTier.cost}</strong> blended cost</span>
            </div>
          </div>
          <p className="fine-print">
            The routing mix and unit-cost budgets are planning hypotheses, not measured production
            results. The plan requires graceful fallback to cached RAG answers, a secondary model
            provider or deterministic catalogue search during provider latency spikes.
          </p>
        </section>
      </div>

      <section className="glass-panel evolution-panel" aria-labelledby="evolution-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Architecture evolution</p>
            <h3 id="evolution-heading">What exists today, what Phase 1–2 builds, what remains ambition</h3>
          </div>
          <span className="mono-note">Chapter 20 · source-audit labels</span>
        </div>
        <div className="bp-table-wrap">
          <table className="bp-table evolution-table">
            <thead>
              <tr>
                <th scope="col">Layer</th>
                <th scope="col">Current verified state</th>
                <th scope="col">Phase 1–2 target · 2027–2028</th>
                <th scope="col">Phase 3–4 ambition · 2030–2037</th>
              </tr>
            </thead>
            <tbody>
              {ARCHITECTURE_EVOLUTION.map((row) => (
                <tr key={row.layer}>
                  <th scope="row">{row.layer}</th>
                  <td>{row.current}</td>
                  <td>{row.phase12}</td>
                  <td>{row.ambition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="technology-grid technology-grid-bottom">
        <section className="glass-panel trust-panel" aria-labelledby="trust-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Data trust architecture</p>
              <h3 id="trust-heading">Consent first, raw personal data never resold</h3>
            </div>
            <span className="mono-note">Chapter 21</span>
          </div>
          <div className="trust-list">
            {DATA_TRUST_TIERS.map((tier, index) => (
              <article key={tier.tier} className="trust-row">
                <span className="trust-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="trust-body">
                  <h4>{tier.tier}</h4>
                  <p><span>Examples</span>{tier.examples}</p>
                  <p><span>Control</span>{tier.control}</p>
                  <p><span>Retention</span>{tier.retention}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="fine-print">
            The data principles are explicit granular consent, zero raw personal data resale,
            regional residency partitioning and one-click portability and cryptographic erasure.
          </p>
        </section>

        <section className="glass-panel governance-panel" aria-labelledby="governance-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Security &amp; governance calendar</p>
              <h3 id="governance-heading">Trust milestones are budgeted, not asserted</h3>
            </div>
            <span className="mono-note">Chapter 35</span>
          </div>
          <div className="governance-list">
            {GOVERNANCE_MILESTONES.map((item) => (
              <article key={item.milestone} className="governance-row">
                <div className="governance-head">
                  <h4>{item.milestone}</h4>
                  <span>{item.window}</span>
                </div>
                <p>{item.scope}</p>
                <strong>{item.budget}</strong>
              </article>
            ))}
          </div>
          <p className="fine-print">
            The plan claims no pre-existing SOC 2, ISO 27001 or EU AI Act certification. These are
            target windows and budget provisions. A documented 72-hour GDPR breach-notification
            workflow and quarterly dependency scans are required before Series A.
          </p>
        </section>
      </div>

      <SourceNote>
        Chapters 8, 20, 21 and 35; Evidence Register. All technical capabilities are PLANNED or
        CONCEPT in the source audit. No production repository or live telemetry was available to
        verify implementation (MIR-002).
      </SourceNote>
    </section>
  );
};
