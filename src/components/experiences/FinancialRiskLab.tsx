import React, { useMemo, useState } from 'react';
import { runMonteCarlo, type MonteCarloSummary } from '../../model/monteCarlo';
import { runStressTests } from '../../model/stressTests';
import { fmtUsd } from '../../data/chapters/types';

const fmtRange = (range: { p5: number; p50: number; p95: number }) =>
  `${fmtUsd(range.p5)} / ${fmtUsd(range.p50)} / ${fmtUsd(range.p95)}`;

export const FinancialRiskLab: React.FC = () => {
  const [iterations, setIterations] = useState(250);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<MonteCarloSummary | null>(null);
  const stress = useMemo(() => runStressTests(), []);

  const run = () => {
    setRunning(true);
    setResult(null);
    window.setTimeout(() => {
      setResult(runMonteCarlo({ iterations, seed: 20261221 }));
      setRunning(false);
    }, 30);
  };

  return (
    <div className="risk-lab">
      <section className="glass-panel monte-carlo-panel" aria-labelledby="monte-carlo-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Probability &amp; confidence ranges</p>
            <h3 id="monte-carlo-heading">Monte Carlo planning simulation</h3>
          </div>
          <span className="mono-note">Seed 20261221 · documented distributions</span>
        </div>
        <p className="panel-intro">
          Samples seven operating drivers from triangular distributions bounded by the
          Conservative and Aggressive scenarios, with the Base Case as the mode. Years 6–11
          growth is held at Base Case. This is a sensitivity range, not a statistically
          validated prediction.
        </p>
        <div className="monte-controls">
          <label>
            <span className="data-label">Simulation runs</span>
            <select
              value={iterations}
              onChange={(event) => setIterations(Number(event.target.value))}
              aria-label="Monte Carlo simulation runs"
            >
              {[100, 250, 500].map((count) => (
                <option key={count} value={count}>
                  {count} runs
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="button button-warm"
            onClick={run}
            disabled={running}
          >
            {running ? 'Running simulation…' : 'Run Monte Carlo'}
          </button>
        </div>

        {result ? (
          <div className="monte-results" aria-live="polite">
            <div className="monte-result-grid">
              <div>
                <span className="data-label">Year 5 revenue · P5 / P50 / P95</span>
                <strong>{fmtRange(result.y5Revenue)}</strong>
              </div>
              <div>
                <span className="data-label">Year 5 EBITDA · P5 / P50 / P95</span>
                <strong>{fmtRange(result.y5Ebitda)}</strong>
              </div>
              <div>
                <span className="data-label">Year 5 Exit ARR · P5 / P50 / P95</span>
                <strong>{fmtRange(result.y5ExitArr)}</strong>
              </div>
              <div>
                <span className="data-label">Peak funding need · P5 / P50 / P95</span>
                <strong>{fmtRange(result.peakFundingNeed)}</strong>
              </div>
              <div>
                <span className="data-label">P(EBITDA breakeven by 2031)</span>
                <strong>{(result.probabilityEbitdaBreakevenBy2031 * 100).toFixed(1)}%</strong>
              </div>
              <div>
                <span className="data-label">P(tranches insufficient)</span>
                <strong>{(result.probabilityFundingGap * 100).toFixed(1)}%</strong>
              </div>
            </div>
            <p className="fine-print">
              {result.iterations} seeded runs. {result.methodology} {result.limitation}
            </p>
            <p className="fine-print">
              Sampled drivers: {result.sampledDrivers.join(' · ')}.
            </p>
          </div>
        ) : (
          <p className="fine-print">
            Run the simulation to calculate P5/P50/P95 confidence ranges and the probability
            that the Base Case funding envelope is insufficient.
          </p>
        )}
      </section>

      <section className="glass-panel stress-panel" aria-labelledby="stress-heading">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Extreme scenario validation</p>
            <h3 id="stress-heading">Stress tests remain numerically valid</h3>
          </div>
          <span className="mono-note">{stress.length} scenarios · finite checks</span>
        </div>
        <div className="bp-table-wrap">
          <table className="bp-table stress-table">
            <thead>
              <tr>
                <th scope="col">Stress scenario</th>
                <th scope="col" className="is-numeric">Y5 revenue</th>
                <th scope="col" className="is-numeric">Y5 EBITDA</th>
                <th scope="col" className="is-numeric">Min cash</th>
                <th scope="col" className="is-numeric">Peak need</th>
                <th scope="col" className="is-numeric">Breakeven</th>
                <th scope="col">Numeric check</th>
              </tr>
            </thead>
            <tbody>
              {stress.map((item) => (
                <tr key={item.id}>
                  <th scope="row">
                    {item.name}
                    <small>{item.id} · {item.category}</small>
                  </th>
                  <td className="is-numeric">{fmtUsd(item.y5RecognizedRevenue)}</td>
                  <td className="is-numeric">{fmtUsd(item.y5Ebitda)}</td>
                  <td className="is-numeric">{fmtUsd(item.minCashBalance)}</td>
                  <td className="is-numeric">{fmtUsd(item.peakFundingNeed)}</td>
                  <td className="is-numeric">{item.ebitdaBreakevenYear ?? 'Not in horizon'}</td>
                  <td>{item.finite ? 'Finite / valid' : 'Failed'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine-print">
          Zero users, negative growth, high churn, no funding, delayed funding, high AI cost,
          low ad yield, B2B acquisition failure, high OpEx and a negative cash trough are
          tested. Stress outcomes are planning scenarios, not predictions or actual results.
        </p>
      </section>
    </div>
  );
};
