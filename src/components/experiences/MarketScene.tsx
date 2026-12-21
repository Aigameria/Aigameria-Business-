import React, { useMemo, useState } from 'react';
import {
  COMPETITIVE_CAPABILITIES,
  REGION_ENTRIES,
  SUB_MARKETS,
  type SubMarket,
} from '../../data/cinematicContent';
import { COMPETITIVE_MATRIX } from '../../data/registers';
import { DataCell, SceneHeader, SourceNote } from './SceneKit';
import { fmtUsd } from '../../data/chapters/types';
import { runAllScenarios } from '../../model/financialModel';

const threatTone = (threat: string) =>
  threat === 'High' ? 'high' : threat === 'Medium' ? 'medium' : 'low';

const somForSegment = (
  id: SubMarket['id'],
  base: ReturnType<typeof runAllScenarios>['base']
): number | null => {
  const y5 = base.annual[4];
  if (id === 'consumer') return y5.revConsumerPro;
  if (id === 'b2b') return y5.revB2bSaas + y5.revApiInfra;
  if (id === 'html5') return y5.revAdsSponsorsAffiliate;
  if (id === 'creator') return y5.revCreatorMarketplace;
  return null;
};

export const MarketScene: React.FC = () => {
  const [segmentId, setSegmentId] = useState<SubMarket['id']>('consumer');
  const [regionIndex, setRegionIndex] = useState(0);
  const [competitorIndex, setCompetitorIndex] = useState(0);

  const { base } = useMemo(() => runAllScenarios(), []);
  const y5 = base.annual[4];
  const selectedSegment = SUB_MARKETS.find((item) => item.id === segmentId) ?? SUB_MARKETS[0];
  const selectedRegion = REGION_ENTRIES[regionIndex];
  const selectedCompetitor = COMPETITIVE_MATRIX[competitorIndex] ?? COMPETITIVE_MATRIX[0];
  const selectedSom = somForSegment(selectedSegment.id, base);
  const maxSam2031 = Math.max(...SUB_MARKETS.map((item) => item.sam2031));

  return (
    <section className="scene scene-market" aria-labelledby="market-title">
      <SceneHeader
        code="06"
        kicker="Market & competitive intelligence"
        title="A contestable market, sized from the bottom up."
        lede="The plan separates macro consumer game spend from the intelligence market AIGAMERIA can genuinely contest. It then tests that opening against platform incumbents, AI copilots and coaching overlays, and sets a staged entry sequence rather than a simultaneous global office build-out."
      >
        <div className="scene-meta-row">
          <span className="tag tag-projected">PROJECTED MARKET SIZING</span>
          <span className="tag tag-verified">VERIFIED MACRO CONTEXT</span>
          <span className="tag tag-outline">Chapters 5, 6, 22–24 &amp; 29</span>
        </div>
      </SceneHeader>

      <div className="market-topline">
        <DataCell
          label="Macro context · not AIGAMERIA TAM"
          value="$216.9B"
          detail="2026E consumer games software · Newzoo 2026"
          accent="neutral"
        />
        <DataCell
          label="TAM · 2027"
          value="$15.50B"
          detail="Five contestable intelligence pools"
          accent="orange"
        />
        <DataCell
          label="SAM · 2027 → 2031"
          value="$6.40B → $15.10B"
          detail="Genuinely contestable segments"
          accent="blue"
        />
        <DataCell
          label="SAM · 2032E"
          value="~$18.9B"
          detail="Evidence Register long-range reference"
          accent="blue"
        />
        <DataCell
          label="Base SOM · 2031"
          value={fmtUsd(y5.recognizedRevenue)}
          detail="0.14% of 2031 SAM · PROJECTED"
          accent="green"
        />
      </div>

      <div className="market-grid">
        <section className="glass-panel segment-panel" aria-labelledby="segment-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Bottom-up segments</p>
              <h3 id="segment-heading">Five pools. No macro-market inflation.</h3>
            </div>
            <span className="mono-note">Select a segment</span>
          </div>
          <div className="segment-layout">
            <div className="segment-list" role="tablist" aria-label="Addressable sub-markets">
              {SUB_MARKETS.map((segment) => {
                const active = segment.id === selectedSegment.id;
                return (
                  <button
                    key={segment.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`segment-row ${active ? 'is-active' : ''}`}
                    onClick={() => setSegmentId(segment.id)}
                  >
                    <span className="segment-name">{segment.name}</span>
                    <span className="segment-numbers">
                      <strong>${segment.sam2027.toFixed(2)}B → ${segment.sam2031.toFixed(2)}B</strong>
                      <small>2027 → 2031 SAM</small>
                    </span>
                    <span className="segment-bar-track" aria-hidden="true">
                      <span
                        className="segment-bar"
                        style={{ width: `${(segment.sam2031 / maxSam2031) * 100}%` }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="segment-detail" role="tabpanel">
              <p className="eyebrow">Selected segment</p>
              <h4>{selectedSegment.name}</h4>
              <div className="segment-stats">
                <div>
                  <span className="data-label">2027 TAM</span>
                  <strong>${selectedSegment.tam2027.toFixed(2)}B</strong>
                </div>
                <div>
                  <span className="data-label">2027 SAM</span>
                  <strong>${selectedSegment.sam2027.toFixed(2)}B</strong>
                </div>
                <div>
                  <span className="data-label">2031 SAM</span>
                  <strong>${selectedSegment.sam2031.toFixed(2)}B</strong>
                </div>
                <div>
                  <span className="data-label">2031 Base SOM</span>
                  <strong>
                    {selectedSom === null
                      ? 'Bundled'
                      : `${fmtUsd(selectedSom)} (${((selectedSom / selectedSegment.sam2031) * 100).toFixed(2)}%)`}
                  </strong>
                </div>
              </div>
              <p className="segment-note">{selectedSegment.note}</p>
            </div>
          </div>
          <p className="fine-print">
            Segment sizing is a bottom-up hypothesis anchored on Newzoo, Grand View Research,
            Research and Markets and Allcorrect benchmarks. The 2031 Base SOM is a forecast, not a
            captured share.
          </p>
        </section>

        <section className="glass-panel competitor-panel" aria-labelledby="competitor-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Competitive landscape</p>
              <h3 id="competitor-heading">Well-capitalised incumbents—and their structural gaps</h3>
            </div>
            <span className="mono-note">{COMPETITIVE_MATRIX.length} categories</span>
          </div>
          <div className="competitor-grid" role="tablist" aria-label="Competitor groups">
            {COMPETITIVE_MATRIX.map((competitor, index) => {
              const active = index === competitorIndex;
              return (
                <button
                  key={competitor.name}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`competitor-chip ${active ? 'is-active' : ''}`}
                  onClick={() => setCompetitorIndex(index)}
                >
                  <span>{competitor.name}</span>
                  <small>{competitor.category}</small>
                  <em className={`threat-badge threat-${threatTone(competitor.strategicThreat)}`}>
                    {competitor.strategicThreat} threat
                  </em>
                </button>
              );
            })}
          </div>
          <div className="competitor-detail" role="tabpanel">
            <div className="competitor-detail-head">
              <div>
                <p className="eyebrow">{selectedCompetitor.category}</p>
                <h4>{selectedCompetitor.name}</h4>
              </div>
              <span className={`threat-badge threat-${threatTone(selectedCompetitor.strategicThreat)}`}>
                {selectedCompetitor.strategicThreat} threat
              </span>
            </div>
            <p className="competitor-positioning">{selectedCompetitor.positioning}</p>
            <dl>
              <div>
                <dt>Verified public scale</dt>
                <dd>{selectedCompetitor.publicMetrics}</dd>
              </div>
              <div>
                <dt>Key weakness / gap</dt>
                <dd>{selectedCompetitor.weaknesses}</dd>
              </div>
              <div>
                <dt>AIGAMERIA differentiation</dt>
                <dd>{selectedCompetitor.aigameriaDifferentiation}</dd>
              </div>
            </dl>
          </div>
        </section>
      </div>

      <section className="glass-panel capability-panel" aria-labelledby="capability-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Structural positioning</p>
            <h3 id="capability-heading">What incumbents cover—and what the intelligence layer adds</h3>
          </div>
          <span className="mono-note">Chapter 23 · target positioning</span>
        </div>
        <div className="bp-table-wrap">
          <table className="bp-table comparison-table">
            <thead>
              <tr>
                <th scope="col">Capability</th>
                <th scope="col">Discord</th>
                <th scope="col">Overwolf / Blitz</th>
                <th scope="col">NVIDIA G-Assist</th>
                <th scope="col">Tracker.gg</th>
                <th scope="col" className="is-target-column">AIGAMERIA target</th>
              </tr>
            </thead>
            <tbody>
              {COMPETITIVE_CAPABILITIES.map((row) => (
                <tr key={row.capability}>
                  <th scope="row">{row.capability}</th>
                  <td>{row.discord}</td>
                  <td>{row.overlays}</td>
                  <td>{row.copilot}</td>
                  <td>{row.tracker}</td>
                  <td className="is-target-column">{row.aigameria}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="moat-row">
          <div>
            <span className="data-label">Moat 01</span>
            <strong>Cross-ecosystem preference graph</strong>
            <p>A player who moves from Windows to PlayStation or mobile keeps their history inside AIGAMERIA.</p>
          </div>
          <div>
            <span className="data-label">Moat 02</span>
            <strong>Two-sided attribution flywheel</strong>
            <p>Creators and indie studios publish builds, HTML5 titles and glossaries that improve RAG precision.</p>
          </div>
          <div>
            <span className="data-label">Moat 03</span>
            <strong>Verified B2B demand loop</strong>
            <p>Studios pay for cross-game churn visibility that single-platform storefront tools structurally cannot share.</p>
          </div>
        </div>
      </section>

      <div className="market-grid market-grid-bottom">
        <section className="glass-panel region-panel" aria-labelledby="region-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Global-by-design entry</p>
              <h3 id="region-heading">Three sequenced beachheads—not forty offices</h3>
            </div>
            <span className="mono-note">Chapter 29</span>
          </div>
          <p className="panel-intro">
            Digital infrastructure launches globally in English. Active growth investment follows a
            staged sequence: North America and UK/Western Europe first; LATAM and Southeast Asia
            second; East Asia and MENA enterprise partnerships later. Physical entities are added
            only when regional ARR exceeds about $1.5M/year or local law requires them.
          </p>
          <div className="region-buttons" role="tablist" aria-label="Regional market entry">
            {REGION_ENTRIES.map((region, index) => (
              <button
                key={region.region}
                type="button"
                role="tab"
                aria-selected={regionIndex === index}
                className={`region-button ${regionIndex === index ? 'is-active' : ''}`}
                onClick={() => setRegionIndex(index)}
              >
                {region.region}
              </button>
            ))}
          </div>
          <div className="region-detail" role="tabpanel">
            <h4>{selectedRegion.region}</h4>
            <dl>
              <div>
                <dt>Market characteristics</dt>
                <dd>{selectedRegion.characteristics}</dd>
              </div>
              <div>
                <dt>Structural intelligence gap</dt>
                <dd>{selectedRegion.gap}</dd>
              </div>
              <div className="region-entry">
                <dt>AIGAMERIA entry posture</dt>
                <dd>{selectedRegion.entry}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="glass-panel entry-principles" aria-labelledby="entry-heading">
          <p className="eyebrow">Differentiation principles</p>
          <h3 id="entry-heading">Five structural choices that define the layer</h3>
          <ol className="principle-list">
            <li>
              <strong>Hardware and storefront neutrality.</strong>
              <span>PC, console, mobile and browser, without preferring one vendor.</span>
            </li>
            <li>
              <strong>Identity-first AI context.</strong>
              <span>Answers improve as the player’s library, skill history and schedule accumulate.</span>
            </li>
            <li>
              <strong>Multi-genre and accessibility breadth.</strong>
              <span>Coaching, Game Sub translation and HTML5 instant discovery in one system.</span>
            </li>
            <li>
              <strong>Non-intrusive UX.</strong>
              <span>Zero forced desktop adware overlays and no anti-cheat memory hooking.</span>
            </li>
            <li>
              <strong>Closed-loop B2B intelligence.</strong>
              <span>Consumer discovery and churn intent connect back to studio insight.</span>
            </li>
          </ol>
          <p className="fine-print">
            The sharpest threat is hardware or OS incumbents bundling AI at zero CAC. The plan’s
            answer is not to out-spend them on silicon, but to be the neutral cross-platform layer
            they are structurally constrained from becoming.
          </p>
        </section>
      </div>

      <SourceNote>
        Chapters 5, 6, 22–24 and 29; Competitive Matrix. Macro figures are VERIFIED third-party
        benchmarks; TAM/SAM/SOM and market share are PROJECTED. Competitor scale is from public
        disclosures and is not an AIGAMERIA achievement.
      </SourceNote>
    </section>
  );
};
