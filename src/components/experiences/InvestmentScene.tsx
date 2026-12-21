import React, { useMemo, useState } from 'react';
import {
  CAPITAL_ALLOCATION,
  FUNDING_TRANCHES,
  INVESTMENT_THESIS,
  PARTNER_TRACKS,
  RUNWAY_TIERS,
} from '../../data/cinematicContent';
import { RISK_REGISTER } from '../../data/registers';
import { DataCell, SceneHeader, SourceNote } from './SceneKit';
import { fmtUsd } from '../../data/chapters/types';
import { runAllScenarios } from '../../model/financialModel';

const PROCEEDS = [
  { label: 'R&D and AI systems', value: 46, color: '#ff8a2a' },
  { label: 'PLG, SEO, creator seeding and B2B sales', value: 25, color: '#6bb7ff' },
  { label: 'Product, community and customer success', value: 17, color: '#937eff' },
  { label: 'G&A, legal, privacy and security', value: 12, color: '#5fe0a0' },
];

export const InvestmentScene: React.FC = () => {
  const [riskIndex, setRiskIndex] = useState(0);
  const { base } = useMemo(() => runAllScenarios(), []);
  const risk = RISK_REGISTER[riskIndex] ?? RISK_REGISTER[0];
  const y5 = base.annual[4];
  const y11 = base.annual[10];
  const trancheTotal = FUNDING_TRANCHES.reduce(
    (sum, tranche) => sum + Number(tranche.amount.replace(/[^0-9]/g, '')),
    0
  );

  return (
    <section className="scene scene-investment" aria-labelledby="investment-title">
      <SceneHeader
        code="10"
        kicker="Investment & strategic partnerships"
        title="Capital follows milestones—not a promised valuation."
        lede="AIGAMERIA has no signed investor commitments, term sheets or pre-agreed valuation in the source plan. Capital requirements are modeled from the cash-burn schedule and released against product, retention and governance gates. The investor case is a path to self-funding intelligence infrastructure."
      >
        <div className="scene-meta-row">
          <span className="tag tag-planned">PLANNED CAPITAL STRATEGY</span>
          <span className="tag tag-outline">Zero signed commitments · zero guaranteed returns</span>
        </div>
      </SceneHeader>

      <div className="audit-notice">
        <strong>Diligence disclosure.</strong> The plan records zero historical actuals, signed
        partners, investor commitments or completed incorporation verification. Before external
        capital deployment, leadership must close the nine Missing Information Register items,
        including incorporation/IP chain documents, codebase repositories, historical ledger
        baselines and initial retention and AI-cost telemetry.
      </div>

      <section className="glass-panel thesis-panel" aria-labelledby="thesis-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Investment thesis</p>
            <h3 id="thesis-heading">Four reasons the intelligence layer can compound</h3>
          </div>
          <span className="mono-note">Chapter 2 · strategic pillars</span>
        </div>
        <div className="thesis-grid">
          {INVESTMENT_THESIS.map((pillar) => (
            <article key={pillar.index} className="thesis-item">
              <span className="thesis-index">{pillar.index}</span>
              <h4>{pillar.title}</h4>
              <p>{pillar.text}</p>
              <span className="source-chip">{pillar.evidence}</span>
            </article>
          ))}
        </div>
      </section>

      <div className="investment-grid">
        <section className="glass-panel tranche-panel" aria-labelledby="tranche-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Milestone-based capital</p>
              <h3 id="tranche-heading">Three illustrative tranches</h3>
            </div>
            <span className="mono-note">{fmtUsd(trancheTotal)} total · uncommitted</span>
          </div>
          <div className="tranche-list">
            {FUNDING_TRANCHES.map((tranche) => (
              <article key={tranche.name} className="tranche-item">
                <div className="tranche-head">
                  <div>
                    <h4>{tranche.name}</h4>
                    <span>{tranche.timing}</span>
                  </div>
                  <strong>{tranche.amount}</strong>
                </div>
                <p>{tranche.unlocks}</p>
                <span className="tranche-evidence">Evidence required: {tranche.evidence}</span>
              </article>
            ))}
          </div>
          <div className="tranche-foot">
            <DataCell
              label="Base peak cumulative negative FCF"
              value={fmtUsd(base.peakCumulativeNegativeFcf)}
              detail="Modeled pre-financing cash need"
              accent="orange"
            />
            <DataCell
              label="Base 2031 revenue"
              value={fmtUsd(y5.recognizedRevenue)}
              detail="PROJECTED · not a committed result"
              accent="blue"
            />
            <DataCell
              label="Base 2037 EBITDA margin"
              value={`${y11.ebitdaMarginPct.toFixed(1)}%`}
              detail={`${fmtUsd(y11.ebitda)} EBITDA · ${fmtUsd(y11.recognizedRevenue)} revenue`}
              accent="green"
            />
          </div>
          <p className="fine-print">
            The tranche schedule is a planning envelope, not a financing offer. It does not state a
            valuation, dilution, liquidation preference, dividend, return multiple or guaranteed
            outcome. Any future financing would be subject to diligence, definitive documents and
            investor approval.
          </p>
        </section>

        <section className="glass-panel allocation-panel" aria-labelledby="allocation-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Capital allocation discipline</p>
              <h3 id="allocation-heading">Defensibility before brand spend</h3>
            </div>
            <span className="mono-note">Chapters 40 &amp; 42</span>
          </div>

          <div className="proceeds-bar" role="img" aria-label="Pre-breakeven operating outlay shares: 46 percent R&D, 25 percent growth, 17 percent product and community, 12 percent G&A">
            {PROCEEDS.map((item) => (
              <span
                key={item.label}
                className="proceeds-segment"
                style={{ width: `${item.value}%`, background: item.color }}
              />
            ))}
          </div>
          <div className="proceeds-legend">
            {PROCEEDS.map((item) => (
              <div key={item.label}>
                <span className="mix-dot" style={{ background: item.color }} />
                <span>{item.label}</span>
                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>

          <div className="bp-table-wrap">
            <table className="bp-table allocation-table">
              <thead>
                <tr>
                  <th scope="col">Allocation category</th>
                  <th scope="col">Seed share</th>
                  <th scope="col">Series A share</th>
                  <th scope="col">Governance guardrail</th>
                </tr>
              </thead>
              <tbody>
                {CAPITAL_ALLOCATION.map((row) => (
                  <tr key={row.category}>
                    <th scope="row">{row.category}</th>
                    <td>{row.seedShare}</td>
                    <td>{row.seriesAShare}</td>
                    <td>{row.guardrail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fine-print">
            Pre-breakeven allocation is approximately 46% R&amp;D/AI systems, 25% GTM, 17% product
            and community, and 12% G&amp;A. Seed and Series A shares above are the documented
            planning envelopes; they are not committed use-of-proceeds.
          </p>
        </section>
      </div>

      <div className="investment-grid">
        <section className="glass-panel runway-panel" aria-labelledby="runway-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Runway governance</p>
              <h3 id="runway-heading">Cash discipline is written into the plan</h3>
            </div>
            <span className="mono-note">Chapter 40.1</span>
          </div>
          <div className="runway-list">
            {RUNWAY_TIERS.map((tier) => (
              <article key={tier.tier} className="runway-row">
                <div className="runway-head">
                  <h4>{tier.tier}</h4>
                  <strong>{tier.threshold}</strong>
                </div>
                <p>{tier.action}</p>
                <span>{tier.lever}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="glass-panel partnership-invest-panel" aria-labelledby="partnership-invest-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Strategic partnership categories</p>
              <h3 id="partnership-invest-heading">Four tracks—zero signed deals claimed</h3>
            </div>
            <span className="mono-note">Chapter 31</span>
          </div>
          <div className="partner-invest-list">
            {PARTNER_TRACKS.map((track) => (
              <article key={track.track} className="partner-invest-row">
                <h4>{track.track}</h4>
                <p><span>Offer</span>{track.offer}</p>
                <p><span>Reciprocal</span>{track.reciprocal}</p>
                <strong>{track.phase}</strong>
              </article>
            ))}
          </div>
          <p className="fine-print">
            Partnership tracks are target business-development categories. The source plan asserts
            zero existing signed commercial partnerships.
          </p>
        </section>
      </div>

      <section className="glass-panel risk-panel" aria-labelledby="risk-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Risks &amp; mitigation</p>
            <h3 id="risk-heading">The plan names what could break it</h3>
          </div>
          <span className="mono-note">{RISK_REGISTER.length} risks · select one</span>
        </div>
        <div className="risk-layout">
          <div className="risk-list" role="tablist" aria-label="Enterprise risk register">
            {RISK_REGISTER.map((item, index) => {
              const active = index === riskIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`risk-row ${active ? 'is-active' : ''}`}
                  onClick={() => setRiskIndex(index)}
                >
                  <span className="risk-id">{item.id}</span>
                  <span className="risk-title">{item.riskTitle}</span>
                  <span className="risk-score">{item.probability} / {item.impact}</span>
                </button>
              );
            })}
          </div>
          <div className="risk-detail" role="tabpanel">
            <div className="risk-detail-head">
              <div>
                <p className="eyebrow">{risk.id} · {risk.category}</p>
                <h4>{risk.riskTitle}</h4>
              </div>
              <span className="risk-score risk-score-large">{risk.probability} · {risk.impact}</span>
            </div>
            <dl>
              <div>
                <dt>Early-warning indicator</dt>
                <dd>{risk.earlyWarningIndicators}</dd>
              </div>
              <div>
                <dt>Mitigation</dt>
                <dd>{risk.mitigation}</dd>
              </div>
              <div>
                <dt>Contingency</dt>
                <dd>{risk.contingency}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <SourceNote>
        Chapters 2, 31, 36–40, 42–44; Risk Register. Capital tranches, revenue, EBITDA and
        allocation are PLANNED or PROJECTED. The plan contains no invented investor offer,
        valuation, term sheet or guaranteed return.
      </SourceNote>
    </section>
  );
};
