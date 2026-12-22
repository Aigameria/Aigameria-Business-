import React, { useMemo, useState } from 'react';
import {
  buildBaseSensitivityMatrix,
  runAllScenarios,
  type ScenarioKey,
} from '../../model/financialModel';
import { fmtNum, fmtUsd } from '../../data/chapters/types';
import { DataCell, SceneHeader, SourceNote } from './SceneKit';
import {
  FinancialLineChart,
  FundingStages,
  LineLegend,
  RevenueMixChart,
  SensitivityTornado,
  type LineSeries,
} from '../cinematic/Charts';
import { FinancialRiskLab } from './FinancialRiskLab';

type MetricKey = 'recognizedRevenue' | 'exitArr' | 'ebitda' | 'endingCash' | 'endingMau';

const METRIC_OPTIONS: {
  key: MetricKey;
  label: string;
  format: (value: number) => string;
}[] = [
  { key: 'recognizedRevenue', label: 'Recognized revenue', format: fmtUsd },
  { key: 'exitArr', label: 'Exit ARR', format: fmtUsd },
  { key: 'ebitda', label: 'EBITDA', format: fmtUsd },
  { key: 'endingCash', label: 'Ending cash', format: fmtUsd },
  { key: 'endingMau', label: 'Ending MAU', format: fmtNum },
];

const SCENARIO_ORDER: ScenarioKey[] = ['conservative', 'base', 'aggressive'];
const SCENARIO_COLORS: Record<ScenarioKey, string> = {
  conservative: '#8ca3c7',
  base: '#ff8a2a',
  aggressive: '#6fc7ff',
};

const REVENUE_COLORS = ['#ff8a2a', '#6bb7ff', '#937eff', '#5fe0a0', '#f2c36b'];

export const FinancialScene: React.FC = () => {
  const [scenario, setScenario] = useState<ScenarioKey>('base');
  const [metricKey, setMetricKey] = useState<MetricKey>('recognizedRevenue');
  const [activeIndex, setActiveIndex] = useState(4);
  const [mixIndex, setMixIndex] = useState(4);

  const all = useMemo(() => runAllScenarios(), []);
  const sensitivity = useMemo(() => buildBaseSensitivityMatrix(), []);
  const active = all[scenario];
  const ue = active.unitEconomics;
  const metric = METRIC_OPTIONS.find((item) => item.key === metricKey) ?? METRIC_OPTIONS[0];
  const labels = active.annual.map((item) => String(item.year));
  const activeAnnual = active.annual[activeIndex] ?? active.annual[0];
  const y5 = active.annual[4];
  const y11 = active.annual[10];

  const series: LineSeries[] = SCENARIO_ORDER.map((key) => ({
    label: all[key].assumptions.label,
    color: SCENARIO_COLORS[key],
    values: all[key].annual.map((item) => item[metricKey]),
    dashed: key === 'conservative',
  }));

  const mixAnnual = all.base.annual[mixIndex] ?? all.base.annual[4];
  const mixSegments = [
    { label: 'Consumer Pro', value: mixAnnual.revConsumerPro, color: REVENUE_COLORS[0] },
    { label: 'B2B Studio SaaS', value: mixAnnual.revB2bSaas, color: REVENUE_COLORS[1] },
    { label: 'API & data infrastructure', value: mixAnnual.revApiInfra, color: REVENUE_COLORS[2] },
    { label: 'Creator & marketplace take', value: mixAnnual.revCreatorMarketplace, color: REVENUE_COLORS[3] },
    { label: 'Ethical ads, sponsors & affiliate', value: mixAnnual.revAdsSponsorsAffiliate, color: REVENUE_COLORS[4] },
  ];

  const costRows = [
    { label: 'R&D / AI engineering', value: y5.opexRdEngineering },
    { label: 'Product, trust & ops', value: y5.opexProductOps },
    { label: 'Sales, growth & marketing', value: y5.opexSalesMarketing },
    { label: 'Legal, privacy & governance', value: y5.opexLegalGovernance },
    { label: 'General & administrative', value: y5.opexGaAdmin },
  ];
  const costTotal = y5.totalOpex > 0 ? y5.totalOpex : 1;

  return (
    <section className="scene scene-financial" aria-labelledby="financial-title">
      <SceneHeader
        code="09"
        kicker="Financial intelligence"
        title="A financial model that shows its assumptions."
        lede="Every figure here is computed live from the plan’s first-principles model. Recognized accrual revenue is kept separate from Exit ARR, Bookings and Cash Receipts. All outputs are PROJECTED; the plan reports no historical operational actuals."
      >
        <div className="scene-meta-row">
          <span className="tag tag-projected">PROJECTED · NOT HISTORICAL</span>
          <span className="tag tag-outline">11-year model · 60-month granular engine</span>
        </div>
      </SceneHeader>

      <div className="financial-controls">
        <div className="control-block">
          <span className="data-label">Scenario</span>
          <div className="segmented-tabs" role="tablist" aria-label="Select financial scenario">
            {SCENARIO_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={scenario === key}
                className={`segment-tab ${scenario === key ? 'is-active' : ''}`}
                onClick={() => setScenario(key)}
              >
                {all[key].assumptions.label}
              </button>
            ))}
          </div>
        </div>
        <p className="financial-description">{active.assumptions.description}</p>
      </div>

      <div className="financial-kpis">
        <DataCell
          label="2031 recognized revenue"
          value={fmtUsd(y5.recognizedRevenue)}
          detail="Accrual-basis revenue, not Exit ARR"
          accent="orange"
        />
        <DataCell
          label="2031 Exit ARR"
          value={fmtUsd(y5.exitArr)}
          detail="December 2031 MRR × 12 · separate metric"
          accent="blue"
        />
        <DataCell
          label="2037 recognized revenue"
          value={fmtUsd(y11.recognizedRevenue)}
          detail={`${y11.ebitdaMarginPct.toFixed(1)}% EBITDA margin · ${fmtNum(y11.endingMau)} MAU`}
          accent="orange"
        />
        <DataCell
          label="EBITDA breakeven"
          value={active.ebitdaBreakevenYear ? `FY ${active.ebitdaBreakevenYear}` : 'Not in horizon'}
          detail={`2031 EBITDA ${fmtUsd(y5.ebitda)}`}
          accent="green"
        />
        <DataCell
          label="Peak cumulative negative FCF"
          value={fmtUsd(active.peakCumulativeNegativeFcf)}
          detail="Modeled cash need before financing"
          accent="orange"
        />
        <DataCell
          label="Illustrative target capital"
          value={fmtUsd(active.totalTargetCapitalRaisedY1toY5)}
          detail="Staged, uncommitted planning envelope"
          accent="neutral"
        />
      </div>

      <section className="glass-panel financial-chart-panel" aria-labelledby="trajectory-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">11-year trajectory · 2027–2037</p>
            <h3 id="trajectory-heading">{metric.label} across three scenarios</h3>
          </div>
          <div className="chart-metric-tabs" role="tablist" aria-label="Select financial metric">
            {METRIC_OPTIONS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={metricKey === item.key}
                className={`metric-tab ${metricKey === item.key ? 'is-active' : ''}`}
                onClick={() => setMetricKey(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <LineLegend series={series} />
        <FinancialLineChart
          labels={labels}
          series={series}
          activeIndex={activeIndex}
          onActiveIndex={setActiveIndex}
          formatValue={metric.format}
          ariaLabel={`${metric.label} from 2027 to 2037 for Conservative, Base and Aggressive scenarios. Use the year buttons for exact values.`}
        />

        <div className="year-picker" role="group" aria-label="Select chart year">
          {labels.map((label, index) => (
            <button
              key={label}
              type="button"
              className={`year-tab ${index === activeIndex ? 'is-active' : ''}`}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="chart-readout" aria-live="polite">
          <div className="readout-year">
            <span className="data-label">Selected year</span>
            <strong>{activeAnnual.year}</strong>
          </div>
          {SCENARIO_ORDER.map((key) => (
            <div key={key} className={key === scenario ? 'is-active' : ''}>
              <span className="data-label">{all[key].assumptions.label}</span>
              <strong>{metric.format(all[key].annual[activeIndex]?.[metricKey] ?? 0)}</strong>
            </div>
          ))}
        </div>

        <p className="fine-print">
          Use the year buttons or move the pointer across the chart. The chart is drawn directly
          from the model’s annual projection array; no smoothing, interpolation or cosmetic
          adjustment is applied.
        </p>
      </section>

      <div className="financial-grid">
        <section className="glass-panel revenue-mix-panel" aria-labelledby="mix-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Revenue architecture</p>
              <h3 id="mix-heading">Base Case recognized revenue mix</h3>
            </div>
            <span className="mono-note">Select a year</span>
          </div>
          <div className="year-tabs" role="tablist" aria-label="Select revenue mix year">
            {[0, 2, 4, 10].map((index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={mixIndex === index}
                className={`year-tab ${mixIndex === index ? 'is-active' : ''}`}
                onClick={() => setMixIndex(index)}
              >
                {all.base.annual[index].year}
              </button>
            ))}
          </div>
          <div className="mix-total">
            <span className="data-label">Total recognized revenue · {mixAnnual.year}</span>
            <strong>{fmtUsd(mixAnnual.recognizedRevenue)}</strong>
          </div>
          <RevenueMixChart
            segments={mixSegments}
            total={mixAnnual.recognizedRevenue}
            ariaLabel={`Base Case recognized revenue mix for ${mixAnnual.year}`}
          />
          <p className="fine-print">
            Base Case only. The five segments sum to total recognized revenue; this is not Exit
            ARR. Exit ARR is ${fmtUsd(mixAnnual.exitArr)} in {mixAnnual.year}.
          </p>
        </section>

        <section className="glass-panel unit-economics-panel" aria-labelledby="unit-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Unit economics</p>
              <h3 id="unit-heading">{active.assumptions.label} Case · stabilized targets</h3>
            </div>
            <span className="mono-note">PROJECTED</span>
          </div>
          <div className="unit-grid">
            <div>
              <span className="data-label">Consumer Pro LTV : CAC</span>
              <strong>{ue.consumerProLtvCac.toFixed(1)}x</strong>
              <small>
                ARPU ${ue.consumerProArpu.toFixed(2)} · GM {ue.consumerProGrossMarginPct.toFixed(1)}% ·
                payback {ue.consumerProPaybackMonths.toFixed(1)} mo
              </small>
            </div>
            <div>
              <span className="data-label">B2B Studio LTV : CAC</span>
              <strong>{ue.b2bLtvCac.toFixed(1)}x</strong>
              <small>
                Y3 ARPA ${Math.round(ue.b2bArpaMonthlyY3).toLocaleString('en-US')}/mo · GM{' '}
                {ue.b2bGrossMarginPct.toFixed(0)}% · payback {ue.b2bPaybackMonths.toFixed(1)} mo
              </small>
            </div>
            <div>
              <span className="data-label">Free-user cost vs. yield · Y5</span>
              <strong>
                ${ue.freeUserAnnualAiInfraCost.toFixed(2)} → ${ue.freeUserAnnualAdAffiliateYieldY5.toFixed(2)}
              </strong>
              <small>
                Annual AI + cloud cost per free MAU versus ethical ad/affiliate yield
              </small>
            </div>
            <div>
              <span className="data-label">B2B ARPA · Y3</span>
              <strong>${Math.round(ue.b2bArpaMonthlyY3).toLocaleString('en-US')}/mo</strong>
              <small>
                CAC ${Math.round(ue.b2bCac).toLocaleString('en-US')} · LTV{' '}
                ${Math.round(ue.b2bLtv).toLocaleString('en-US')}
              </small>
            </div>
          </div>
          <p className="fine-print">
            Unit economics are modeled stabilised targets, not measured cohort actuals. Consumer Pro
            CAC is a blended organic/referral assumption; B2B payback is accelerated by annual
            prepayments.
          </p>
        </section>
      </div>

      <div className="financial-grid">
        <section className="glass-panel funding-panel" aria-labelledby="funding-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Funding-stage visualization</p>
              <h3 id="funding-heading">{active.assumptions.label} Case capital envelope</h3>
            </div>
            <span className="mono-note">Chapter 39</span>
          </div>
          <FundingStages
            stages={active.assumptions.fundingSchedule}
            peakNeed={active.peakCumulativeNegativeFcf}
          />
        </section>

        <section className="glass-panel cost-panel" aria-labelledby="cost-heading">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">Operating cost structure · 2031</p>
              <h3 id="cost-heading">{fmtUsd(y5.totalOpex)} total OpEx in the {active.assumptions.label} Case</h3>
            </div>
            <span className="mono-note">{y5.endingHeadcount} ending FTEs</span>
          </div>
          <div className="cost-list">
            {costRows.map((row) => (
              <div key={row.label} className="cost-row">
                <div className="cost-row-head">
                  <span>{row.label}</span>
                  <strong>{fmtUsd(row.value)}</strong>
                </div>
                <div className="cost-bar-track" aria-hidden="true">
                  <span
                    className="cost-bar"
                    style={{ width: `${(row.value / costTotal) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="fine-print">
            OpEx composition comes from the model’s 2031 annual projection. Payroll is reconciled to
            ending headcount; the plan ties hiring dollar-for-dollar to the payroll schedule.
          </p>
        </section>
      </div>

      <section className="glass-panel sensitivity-panel" aria-labelledby="sensitivity-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Sensitivity analysis</p>
            <h3 id="sensitivity-heading">What moves Year 5 EBITDA most?</h3>
          </div>
          <span className="mono-note">Base Case · single-variable stress tests</span>
        </div>
        <SensitivityTornado rows={sensitivity} />
        <p className="fine-print">
          Each bar is the change in Year 5 EBITDA versus the Base Case after one variable is
          shocked and all other assumptions are held constant. These are PROJECTED stress tests,
          not predictions. The full sensitivity table appears in Chapter 44.
        </p>
      </section>

      <section className="glass-panel scenario-table-panel" aria-labelledby="scenario-table-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Cross-scenario comparison</p>
            <h3 id="scenario-table-heading">Three futures, same definitions</h3>
          </div>
          <span className="mono-note">USD · 2027 / 2031 / 2037</span>
        </div>
        <div className="bp-table-wrap">
          <table className="bp-table scenario-table">
            <thead>
              <tr>
                <th scope="col">Scenario</th>
                <th scope="col" className="is-numeric">2027 revenue</th>
                <th scope="col" className="is-numeric">2031 revenue</th>
                <th scope="col" className="is-numeric">2031 Exit ARR</th>
                <th scope="col" className="is-numeric">2037 revenue</th>
                <th scope="col" className="is-numeric">2037 EBITDA</th>
                <th scope="col" className="is-numeric">Breakeven</th>
              </tr>
            </thead>
            <tbody>
              {SCENARIO_ORDER.map((key) => {
                const output = all[key];
                return (
                  <tr key={key} className={key === scenario ? 'is-current-scenario' : undefined}>
                    <th scope="row">{output.assumptions.label}</th>
                    <td className="is-numeric">{fmtUsd(output.annual[0].recognizedRevenue)}</td>
                    <td className="is-numeric">{fmtUsd(output.annual[4].recognizedRevenue)}</td>
                    <td className="is-numeric">{fmtUsd(output.annual[4].exitArr)}</td>
                    <td className="is-numeric">{fmtUsd(output.annual[10].recognizedRevenue)}</td>
                    <td className="is-numeric">{fmtUsd(output.annual[10].ebitda)}</td>
                    <td className="is-numeric">{output.ebitdaBreakevenYear ?? 'Not in horizon'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="definition-grid">
        <div>
          <span className="data-label">Recognized revenue</span>
          <p>Accrual-basis earned income in the period. This is the revenue line in the P&amp;L.</p>
        </div>
        <div>
          <span className="data-label">Exit ARR</span>
          <p>December MRR × 12. It is a run-rate, never treated as recognized annual revenue.</p>
        </div>
        <div>
          <span className="data-label">Bookings vs. cash receipts</span>
          <p>Bookings include multi-month B2B prepayments; cash receipts adjust for deferred revenue timing.</p>
        </div>
        <div>
          <span className="data-label">Runway</span>
          <p>Ending unrestricted cash divided by absolute monthly net burn during negative-FCF periods; “CF Positive” when free cash flow ≥ 0.</p>
        </div>
      </div>

      <FinancialRiskLab />

      <SourceNote>
        Chapters 36–38, 44 and 47; src/model/financialModel.ts. All financial outputs are
        PROJECTED from explicit first-principles formulas. Capital tranches are illustrative and
        uncommitted. No prior actuals, signed funding or valuation are claimed.
      </SourceNote>
    </section>
  );
};
