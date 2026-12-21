import React, { useMemo, useState } from 'react';
import {
  buildBaseSensitivityMatrix,
  runAllScenarios,
  type ScenarioKey,
} from '../model/financialModel';
import { fmtExactUsd, fmtNum, fmtUsd } from '../data/chapters/types';
import { renderDiagramSvg } from '../utils/strategicDiagrams';

export const FinancialModelView: React.FC = () => {
  const [scenario, setScenario] = useState<ScenarioKey>('base');
  const all = useMemo(() => runAllScenarios(), []);
  const sensitivity = useMemo(() => buildBaseSensitivityMatrix(), []);
  const active = all[scenario];
  const ue = active.unitEconomics;

  const quarterlyRows = useMemo(() => {
    const indices = [2, 5, 8, 11, 14, 17, 20, 23];
    return indices.map((mEndIdx) => {
      const slice = active.monthly.slice(mEndIdx - 2, mEndIdx + 1);
      const last = active.monthly[mEndIdx];
      const qRev = slice.reduce((a, r) => a + r.recognizedRevenue, 0);
      const qFcf = slice.reduce((a, r) => a + (r.operatingCashFlow - r.capex), 0);
      const qFin = slice.reduce((a, r) => a + r.financingCashFlow, 0);
      return {
        label: `${last.year} Q${Math.ceil(last.monthInYear / 3)}`,
        mau: last.mau,
        qRev,
        qFcf,
        qFin,
        endingCash: last.endingCash,
        runway: last.cashRunwayMonths,
      };
    });
  }, [active]);

  return (
    <div className="space-y-10">
      {/* Header + Interactive Scenario Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E7E5E4] pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#1E3A8A]">
            First-Principles Financial Engine · PROJECTED (2027–2037)
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
            {active.assumptions.label} Case Model &amp; Sensitivity
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">{active.assumptions.description}</p>
        </div>

        <div className="inline-flex border border-[#D6D3CD] bg-white p-1" role="group" aria-label="Select Scenario">
          {(['conservative', 'base', 'aggressive'] as ScenarioKey[]).map((key) => {
            const isActive = scenario === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setScenario(key)}
                className={`px-4 py-1.5 font-mono text-xs font-medium capitalize transition ${
                  isActive ? 'bg-[#1E3A8A] text-white' : 'text-[#44403C] hover:bg-[#F5F2EB]'
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>

      {/* Unit Economics Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-[#E7E5E4] bg-white p-4">
          <div className="font-mono text-[11px] uppercase text-[#57534E]">Consumer Pro LTV : CAC</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1C1917]">
            {ue.consumerProLtvCac.toFixed(1)}x
          </div>
          <div className="mt-1 font-mono text-xs text-[#57534E]">
            ARPU ${ue.consumerProArpu.toFixed(2)} · GM {ue.consumerProGrossMarginPct.toFixed(1)}% · Payback{' '}
            {ue.consumerProPaybackMonths.toFixed(1)} mo
          </div>
        </div>
        <div className="border border-[#E7E5E4] bg-white p-4">
          <div className="font-mono text-[11px] uppercase text-[#57534E]">B2B Studio LTV : CAC</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1E3A8A]">
            {ue.b2bLtvCac.toFixed(1)}x
          </div>
          <div className="mt-1 font-mono text-xs text-[#57534E]">
            Y3 ARPA {fmtExactUsd(ue.b2bArpaMonthlyY3)}/mo · CAC {fmtExactUsd(ue.b2bCac)}
          </div>
        </div>
        <div className="border border-[#E7E5E4] bg-white p-4">
          <div className="font-mono text-[11px] uppercase text-[#57534E]">Free User Cost vs Yield (Y5)</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#14532D]">
            ${ue.freeUserAnnualAiInfraCost.toFixed(2)} vs ${ue.freeUserAnnualAdAffiliateYieldY5.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-[#57534E]">Annual AI+Infra cost vs Ethical Ad/Affiliate yield</div>
        </div>
        <div className="border border-[#E7E5E4] bg-white p-4">
          <div className="font-mono text-[11px] uppercase text-[#57534E]">EBITDA Breakeven &amp; Peak Burn</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1C1917]">
            FY {active.ebitdaBreakevenYear}
          </div>
          <div className="mt-1 font-mono text-xs text-[#57534E]">
            Peak Neg FCF: {fmtUsd(active.peakCumulativeNegativeFcf)}
          </div>
        </div>
      </section>

      {/* 11-Year Annual Financial Schedule */}
      <section>
        <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
          11-Year Financial Trajectory ({active.assumptions.label} Case, 2027–2037)
        </h3>
        <p className="mt-1 text-xs text-[#57534E]">
          Recognized Revenue (GAAP Accrual) is strictly separated from Ending MRR, Exit ARR (Dec MRR × 12), Annual Bookings, and Cash Receipts.
        </p>
        <div className="mt-3 overflow-x-auto border border-[#E7E5E4] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#1E3A8A] bg-[#1E3A8A] font-mono text-[11px] text-white">
              <tr>
                <th className="sticky left-0 bg-[#1E3A8A] px-3 py-2.5">Metric</th>
                {active.annual.map((a) => (
                  <th key={a.year} className="px-3 py-2.5 text-right whitespace-nowrap">
                    {a.year} (Y{a.yearIndex})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E4] font-mono tabular-nums">
              <tr>
                <td className="sticky left-0 bg-white px-3 py-2 font-sans font-medium text-[#1C1917]">Ending MAU</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{fmtNum(a.endingMau)}</td>
                ))}
              </tr>
              <tr className="bg-[#FAF8F4]">
                <td className="sticky left-0 bg-[#FAF8F4] px-3 py-2 font-sans font-medium text-[#1C1917]">Ending Pro Subscribers</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{fmtNum(a.endingProSubscribers)}</td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 bg-white px-3 py-2 font-sans font-medium text-[#1C1917]">B2B Studios / API Accts</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{a.endingB2bCustomers}/{a.endingApiCustomers}</td>
                ))}
              </tr>
              <tr className="bg-[#EFF6FF] font-semibold">
                <td className="sticky left-0 bg-[#EFF6FF] px-3 py-2 font-sans text-[#1E3A8A]">Total Recognized Revenue</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right text-[#1E3A8A]">{fmtUsd(a.recognizedRevenue)}</td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 bg-white px-3 py-2 font-sans text-[#44403C]">Exit ARR (Dec MRR × 12)</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{fmtUsd(a.exitArr)}</td>
                ))}
              </tr>
              <tr className="bg-[#FAF8F4]">
                <td className="sticky left-0 bg-[#FAF8F4] px-3 py-2 font-sans text-[#44403C]">Annual Bookings</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{fmtUsd(a.annualBookings)}</td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 bg-white px-3 py-2 font-sans text-[#44403C]">Annual Cash Receipts</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{fmtUsd(a.annualCashReceipts)}</td>
                ))}
              </tr>
              <tr className="bg-[#FAF8F4]">
                <td className="sticky left-0 bg-[#FAF8F4] px-3 py-2 font-sans font-medium text-[#1C1917]">Gross Profit (Margin %)</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">
                    {fmtUsd(a.grossProfit)} ({a.grossMarginPct.toFixed(0)}%)
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 bg-white px-3 py-2 font-sans text-[#44403C]">Total OpEx</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{fmtUsd(a.totalOpex)}</td>
                ))}
              </tr>
              <tr className="bg-[#ECFDF5] font-semibold">
                <td className="sticky left-0 bg-[#ECFDF5] px-3 py-2 font-sans text-[#14532D]">EBITDA</td>
                {active.annual.map((a) => (
                  <td key={a.year} className={`px-3 py-2 text-right ${a.ebitda >= 0 ? 'text-[#14532D]' : 'text-[#9A3412]'}`}>
                    {fmtUsd(a.ebitda)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 bg-white px-3 py-2 font-sans text-[#44403C]">Pre-Fin Free Cash Flow</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{fmtUsd(a.operatingCashFlow - a.capex)}</td>
                ))}
              </tr>
              <tr className="bg-[#FAF8F4]">
                <td className="sticky left-0 bg-[#FAF8F4] px-3 py-2 font-sans text-[#44403C]">Uncommitted Financing</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{fmtUsd(a.financingCashFlow)}</td>
                ))}
              </tr>
              <tr className="font-semibold">
                <td className="sticky left-0 bg-white px-3 py-2 font-sans text-[#1C1917]">Ending Cash Balance</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">{fmtUsd(a.endingCash)}</td>
                ))}
              </tr>
              <tr className="bg-[#FAF8F4]">
                <td className="sticky left-0 bg-[#FAF8F4] px-3 py-2 font-sans text-[#57534E]">Year-End Runway</td>
                {active.annual.map((a) => (
                  <td key={a.year} className="px-3 py-2 text-right">
                    {a.runwayMonthsAtYearEnd === null ? 'CF Positive' : `${a.runwayMonthsAtYearEnd.toFixed(1)} mo`}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Revenue Trajectory Diagram + Quarterly Burn & Sensitivity */}
      <section className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        <div className="border border-[#E7E5E4] bg-white p-5">
          <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
            Year 1–2 Quarterly Burn &amp; Runway ({active.assumptions.label})
          </h3>
          <div className="mt-3 overflow-x-auto border border-[#E7E5E4]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E7E5E4] bg-[#F5F2EB] font-mono text-[11px] uppercase text-[#57534E]">
                <tr>
                  <th className="px-3 py-2">Quarter</th>
                  <th className="px-3 py-2 text-right">MAU</th>
                  <th className="px-3 py-2 text-right">Qtr Rev</th>
                  <th className="px-3 py-2 text-right">Qtr FCF</th>
                  <th className="px-3 py-2 text-right">Cash</th>
                  <th className="px-3 py-2 text-right">Runway</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E4] font-mono tabular-nums">
                {quarterlyRows.map((r) => (
                  <tr key={r.label}>
                    <td className="px-3 py-2 font-sans font-medium text-[#1C1917]">{r.label}</td>
                    <td className="px-3 py-2 text-right">{fmtNum(r.mau)}</td>
                    <td className="px-3 py-2 text-right">{fmtExactUsd(r.qRev)}</td>
                    <td className="px-3 py-2 text-right text-[#9A3412]">{fmtExactUsd(r.qFcf)}</td>
                    <td className="px-3 py-2 text-right font-semibold">{fmtExactUsd(r.endingCash)}</td>
                    <td className="px-3 py-2 text-right">
                      {r.runway === null ? 'CF Positive' : `${r.runway.toFixed(1)} mo`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-[#E7E5E4] bg-white p-5">
          <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
            Base Case Single-Variable Stress Test (Year 5 Impact)
          </h3>
          <div className="mt-3 overflow-x-auto border border-[#E7E5E4]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E7E5E4] bg-[#F5F2EB] font-mono text-[11px] uppercase text-[#57534E]">
                <tr>
                  <th className="px-3 py-2">Parameter</th>
                  <th className="px-3 py-2">Shock</th>
                  <th className="px-3 py-2 text-right">Y5 Rev</th>
                  <th className="px-3 py-2 text-right">Y5 EBITDA</th>
                  <th className="px-3 py-2 text-right">Peak Neg FCF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E4] font-mono tabular-nums">
                {sensitivity.map((s, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2 font-sans text-[#1C1917]">{s.parameter}</td>
                    <td className="px-3 py-2 font-sans text-[#57534E]">{s.variationLabel}</td>
                    <td className="px-3 py-2 text-right">{fmtUsd(s.y5RecognizedRevenue)}</td>
                    <td className={`px-3 py-2 text-right ${s.y5Ebitda >= 0 ? 'text-[#14532D]' : 'text-[#9A3412]'}`}>
                      {fmtUsd(s.y5Ebitda)}
                    </td>
                    <td className="px-3 py-2 text-right">{fmtUsd(s.peakFundingNeed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border border-[#E7E5E4] bg-white p-5">
        <div dangerouslySetInnerHTML={{ __html: renderDiagramSvg('financial_trajectory') }} />
      </section>
    </div>
  );
};
