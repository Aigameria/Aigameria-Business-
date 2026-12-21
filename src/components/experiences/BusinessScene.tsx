import React, { useMemo, useState } from 'react';
import {
  BUSINESS_FLYWHEEL,
  FREE_TIER_ECONOMICS,
  PARTNER_TRACKS,
  PRICING_TIERS,
  REVENUE_ENGINES,
  type RevenueEngine,
} from '../../data/cinematicContent';
import { DataCell, SceneHeader, SourceNote } from './SceneKit';
import { fmtUsd } from '../../data/chapters/types';
import { runAllScenarios } from '../../model/financialModel';

export const BusinessScene: React.FC = () => {
  const [flywheelIndex, setFlywheelIndex] = useState(0);
  const [yearIndex, setYearIndex] = useState(4);
  const [engineRank, setEngineRank] = useState('01');

  const { base } = useMemo(() => runAllScenarios(), []);
  const y5 = base.annual[4];
  const y5B2bApiShare =
    y5.recognizedRevenue > 0
      ? ((y5.revB2bSaas + y5.revApiInfra) / y5.recognizedRevenue) * 100
      : 0;
  const selectedFlywheel = BUSINESS_FLYWHEEL[flywheelIndex];
  const selectedEngine: RevenueEngine =
    REVENUE_ENGINES.find((engine) => engine.rank === engineRank) ?? REVENUE_ENGINES[0];
  const selectedYear = FREE_TIER_ECONOMICS[yearIndex];
  const freeBarMax = 1.45;

  return (
    <section className="scene scene-business" aria-labelledby="business-title">
      <SceneHeader
        code="05"
        kicker="The business engine"
        title="Free to the player. Durable by design."
        lede="AIGAMERIA’s economic model is not a temporary free trial. The core identity and basic intelligence stay permanently Free-to-User, while optional Pro depth, B2B studio intelligence, metered APIs and transparent ecosystem services fund the system."
      >
        <div className="scene-meta-row">
          <span className="tag tag-projected">PROJECTED ECONOMICS</span>
          <span className="tag tag-outline">Business model · Chapters 26–31</span>
        </div>
      </SceneHeader>

      <div className="doctrine-panel">
        <div className="doctrine-copy">
          <p className="eyebrow">The Free-to-User doctrine</p>
          <blockquote>
            “Basic access to Gamer Intelligence Identity, Personal AI guidance, cross-platform
            discovery, squad matching and instant browser play remains permanently free.”
          </blockquote>
          <p>
            The plan rejects paywalling the core network effect. With Discord, Tracker.gg and
            browser portals already setting free expectations, charging for basic identity or
            discovery would slow the very adoption that makes the intelligence layer valuable.
          </p>
        </div>
        <div className="doctrine-rules">
          <div>
            <span className="rule-number">01</span>
            <div>
              <strong>No paywall on core identity.</strong>
              <p>Export, deletion and consent controls stay user-owned.</p>
            </div>
          </div>
          <div>
            <span className="rule-number">02</span>
            <div>
              <strong>Ads are labelled and separated.</strong>
              <p>Paid placement never masquerades as an organic AI recommendation.</p>
            </div>
          </div>
          <div>
            <span className="rule-number">03</span>
            <div>
              <strong>No crypto prerequisite.</strong>
              <p>Fiat rails and genuine software utility govern the commercial model.</p>
            </div>
          </div>
          <div>
            <span className="rule-number">04</span>
            <div>
              <strong>Free tier must become self-funding.</strong>
              <p>Direct free-user cost is designed to fall below ethical ad/affiliate yield.</p>
            </div>
          </div>
        </div>
      </div>

      <section className="glass-panel flywheel-panel" aria-labelledby="flywheel-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">The economic flywheel</p>
            <h3 id="flywheel-heading">Free utility creates the context that funds better free utility.</h3>
          </div>
          <span className="mono-note">Select a stage</span>
        </div>

        <div className="flywheel-flow" role="tablist" aria-label="Business flywheel stages">
          {BUSINESS_FLYWHEEL.map((step, index) => (
            <React.Fragment key={step.step}>
              <button
                type="button"
                role="tab"
                aria-selected={flywheelIndex === index}
                className={`flywheel-node ${flywheelIndex === index ? 'is-active' : ''}`}
                onClick={() => setFlywheelIndex(index)}
              >
                <span>{step.step}</span>
                <strong>{step.title}</strong>
              </button>
              {index < BUSINESS_FLYWHEEL.length - 1 ? (
                <span className="flywheel-arrow" aria-hidden="true">→</span>
              ) : null}
            </React.Fragment>
          ))}
        </div>
        <div className="flywheel-return" aria-hidden="true">
          <span>Continuous loop</span>
          <span className="flywheel-return-line" />
          <span>Commercial cash flow funds free AI quality and lower marginal cost</span>
        </div>

        <div className="flywheel-detail" role="tabpanel">
          <div>
            <p className="eyebrow">Stage {selectedFlywheel.step}</p>
            <h4>{selectedFlywheel.headline}</h4>
            <p>{selectedFlywheel.body}</p>
          </div>
          <div className="flywheel-metric">
            <span className="data-label">Plan target</span>
            <strong>{selectedFlywheel.metric}</strong>
          </div>
        </div>
      </section>

      <div className="business-grid">
        <section className="glass-panel free-tier-panel" aria-labelledby="free-tier-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Free cohort self-sustainability</p>
              <h3 id="free-tier-heading">Cost per free MAU vs. ethical yield</h3>
            </div>
            <span className="mono-note">Base Case · per year</span>
          </div>

          <div className="year-tabs" role="tablist" aria-label="Select free-tier economics year">
            {FREE_TIER_ECONOMICS.map((item, index) => (
              <button
                key={item.year}
                type="button"
                role="tab"
                aria-selected={yearIndex === index}
                className={`year-tab ${yearIndex === index ? 'is-active' : ''}`}
                onClick={() => setYearIndex(index)}
              >
                {item.year}
              </button>
            ))}
          </div>

          <div className="free-tier-visual" role="img" aria-label={`${selectedYear.year} free-tier cost ${selectedYear.totalCost.toFixed(2)} dollars versus yield ${selectedYear.yield.toFixed(2)} dollars per free MAU per year`}>
            <div className="free-bar-row">
              <span className="free-bar-label">Direct cost / free MAU / year</span>
              <div className="free-bar-track">
                <span
                  className="free-bar free-bar-cost"
                  style={{ width: `${(selectedYear.totalCost / freeBarMax) * 100}%` }}
                />
              </div>
              <strong>${selectedYear.totalCost.toFixed(2)}</strong>
            </div>
            <div className="free-bar-row">
              <span className="free-bar-label">Ethical ads / Quests / affiliate yield</span>
              <div className="free-bar-track">
                <span
                  className="free-bar free-bar-yield"
                  style={{ width: `${(selectedYear.yield / freeBarMax) * 100}%` }}
                />
              </div>
              <strong>${selectedYear.yield.toFixed(2)}</strong>
            </div>
          </div>

          <div className={`net-contribution ${selectedYear.net >= 0 ? 'is-positive' : 'is-negative'}`}>
            <span>Net free-tier contribution before Pro and B2B</span>
            <strong>
              {selectedYear.net >= 0 ? '+' : '−'}${Math.abs(selectedYear.net).toFixed(2)} / free MAU / year
            </strong>
          </div>

          <div className="free-tier-breakdown">
            <div>
              <span className="data-label">AI inference / year</span>
              <strong>${selectedYear.aiCost.toFixed(2)}</strong>
            </div>
            <div>
              <span className="data-label">Cloud &amp; vector infra / year</span>
              <strong>${selectedYear.cloudCost.toFixed(2)}</strong>
            </div>
            <div>
              <span className="data-label">Total direct cost</span>
              <strong>${selectedYear.totalCost.toFixed(2)}</strong>
            </div>
          </div>
          <p className="fine-print">
            The free cohort is modeled to turn self-funding in 2029, before counting optional Pro
            or B2B contribution. 2027 yield is $0.00 because the ad layer begins in 2028.
          </p>
        </section>

        <section className="glass-panel engine-panel" aria-labelledby="engine-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Revenue architecture</p>
              <h3 id="engine-heading">12 candidate engines, ranked by feasibility</h3>
            </div>
            <span className="mono-note">Select an engine</span>
          </div>
          <div className="engine-layout">
            <div className="engine-list" role="tablist" aria-label="Revenue engines">
              {REVENUE_ENGINES.map((engine) => (
                <button
                  key={engine.rank}
                  type="button"
                  role="tab"
                  aria-selected={engine.rank === selectedEngine.rank}
                  className={`engine-item engine-item-${engine.verdictKind} ${
                    engine.rank === selectedEngine.rank ? 'is-active' : ''
                  }`}
                  onClick={() => setEngineRank(engine.rank)}
                >
                  <span className="engine-rank">{engine.rank}</span>
                  <span className="engine-name">{engine.name}</span>
                </button>
              ))}
            </div>
            <div className="engine-detail" role="tabpanel">
              <span className={`engine-verdict engine-verdict-${selectedEngine.verdictKind}`}>
                {selectedEngine.verdict}
              </span>
              <h4>{selectedEngine.name}</h4>
              <dl>
                <div>
                  <dt>Who pays and for what</dt>
                  <dd>{selectedEngine.payer}</dd>
                </div>
                <div>
                  <dt>Margin and cost profile</dt>
                  <dd>{selectedEngine.margin}</dd>
                </div>
                <div>
                  <dt>Launch gate and legal scope</dt>
                  <dd>{selectedEngine.gate}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </div>

      <div className="business-grid business-grid-wide">
        <section className="glass-panel pricing-panel" aria-labelledby="pricing-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Pricing architecture</p>
              <h3 id="pricing-heading">Free core, paid depth, enterprise infrastructure</h3>
            </div>
            <span className="mono-note">Base Case · Chapter 28</span>
          </div>
          <div className="tier-list">
            {PRICING_TIERS.map((tier) => (
              <article key={tier.tier} className="tier-row">
                <div className="tier-head">
                  <div>
                    <h4>{tier.tier}</h4>
                    <span>{tier.customer}</span>
                  </div>
                  <strong>{tier.price}</strong>
                </div>
                <p>{tier.included}</p>
                <span className="tier-guardrail">{tier.guardrail}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="glass-panel partner-panel" aria-labelledby="partner-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Partnership tracks</p>
              <h3 id="partner-heading">Mutual-value alliances, zero claimed signed deals</h3>
            </div>
            <span className="mono-note">Chapter 31</span>
          </div>
          <div className="partner-list">
            {PARTNER_TRACKS.map((track) => (
              <article key={track.track} className="partner-row">
                <h4>{track.track}</h4>
                <div className="partner-exchange">
                  <div>
                    <span className="data-label">AIGAMERIA offers</span>
                    <p>{track.offer}</p>
                  </div>
                  <div>
                    <span className="data-label">Reciprocal value</span>
                    <p>{track.reciprocal}</p>
                  </div>
                </div>
                <span className="partner-phase">{track.phase}</span>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="business-outcomes">
        <DataCell
          label="Free-tier direct cost · 2031 Base"
          value="$0.34 / year"
          detail="AI inference + cloud/vector infrastructure per free MAU"
          accent="orange"
        />
        <DataCell
          label="Free-tier ethical yield · 2031 Base"
          value="$1.24 / year"
          detail="Ads, Quests and affiliate yield before Pro/B2B contribution"
          accent="green"
        />
        <DataCell
          label="B2B SaaS + API share of 2031 revenue"
          value={`${y5B2bApiShare.toFixed(1)}%`}
          detail={`${fmtUsd(y5.revB2bSaas + y5.revApiInfra)} of ${fmtUsd(y5.recognizedRevenue)} Base recognized revenue`}
          accent="blue"
        />
        <DataCell
          label="B2B & API focus"
          value="Highest-margin engine"
          detail="84%+ gross margin target; enterprise SLAs and annual prepay mix"
          accent="blue"
        />
      </div>

      <SourceNote>
        Chapters 26–31; Base Case financial model. Free-tier cost/yield values are the documented
        table in Chapter 26; B2B/API share is computed from the live Base Case revenue breakdown.
        All are PROJECTED. No revenue, user or partnership is presented as achieved.
      </SourceNote>
    </section>
  );
};
