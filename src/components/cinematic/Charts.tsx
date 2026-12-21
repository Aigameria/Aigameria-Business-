import React from 'react';
import type { SensitivityRow } from '../../model/financialModel';
import { fmtUsd } from '../../data/chapters/types';

export interface LineSeries {
  label: string;
  color: string;
  values: number[];
  dashed?: boolean;
}

interface FinancialLineChartProps {
  labels: string[];
  series: LineSeries[];
  activeIndex: number;
  onActiveIndex: (index: number) => void;
  formatValue: (value: number) => string;
  ariaLabel: string;
}

const WIDTH = 760;
const HEIGHT = 330;
const PAD = { left: 78, right: 24, top: 28, bottom: 44 };

export const FinancialLineChart: React.FC<FinancialLineChartProps> = ({
  labels,
  series,
  activeIndex,
  onActiveIndex,
  formatValue,
  ariaLabel,
}) => {
  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const allValues = series.flatMap((item) => item.values);
  const rawMin = Math.min(0, ...allValues);
  const rawMax = Math.max(0, ...allValues);
  const span = rawMax - rawMin || 1;
  const minValue = rawMin < 0 ? rawMin - span * 0.08 : 0;
  const maxValue = rawMax > 0 ? rawMax + span * 0.08 : 1;
  const range = maxValue - minValue || 1;

  const xFor = (index: number) =>
    labels.length <= 1
      ? PAD.left + plotWidth / 2
      : PAD.left + (index / (labels.length - 1)) * plotWidth;
  const yFor = (value: number) =>
    PAD.top + plotHeight - ((value - minValue) / range) * plotHeight;

  const yTicks = Array.from({ length: 5 }, (_, index) => {
    const ratio = index / 4;
    return minValue + ratio * range;
  });
  const zeroY = yFor(0);
  const activeIndexSafe = Math.max(0, Math.min(labels.length - 1, activeIndex));

  const handlePointer = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (event.clientX - rect.left) / rect.width;
    const index = Math.round(Math.max(0, Math.min(1, ratio)) * (labels.length - 1));
    if (index !== activeIndex) onActiveIndex(index);
  };

  return (
    <div className="chart-scroll">
      <svg
        className="line-chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={ariaLabel}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
      >
        {yTicks.map((tick, index) => {
          const y = yFor(tick);
          return (
            <g key={index}>
              <line
                x1={PAD.left}
                y1={y}
                x2={WIDTH - PAD.right}
                y2={y}
                className={Math.abs(tick) < 0.0001 ? 'chart-zero-line' : 'chart-grid-line'}
              />
              <text x={PAD.left - 12} y={y + 4} textAnchor="end" className="chart-axis-text">
                {formatValue(tick)}
              </text>
            </g>
          );
        })}

        {labels.map((label, index) => {
          const x = xFor(index);
          return (
            <g key={label}>
              <line
                x1={x}
                y1={PAD.top}
                x2={x}
                y2={PAD.top + plotHeight}
                className="chart-grid-line chart-grid-vertical"
              />
              <text
                x={x}
                y={HEIGHT - 16}
                textAnchor="middle"
                className={`chart-axis-text ${index === activeIndexSafe ? 'is-active' : ''}`}
              >
                {label}
              </text>
            </g>
          );
        })}

        {series.map((item) => {
          const points = item.values
            .map((value, index) => `${xFor(index).toFixed(1)},${yFor(value).toFixed(1)}`)
            .join(' ');
          return (
            <g key={item.label}>
              <polyline
                points={points}
                fill="none"
                stroke={item.color}
                strokeWidth={item.dashed ? 2 : 2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={item.dashed ? '6 6' : undefined}
                opacity={item.dashed ? 0.8 : 1}
              />
              {item.values.map((value, index) => (
                <circle
                  key={index}
                  cx={xFor(index)}
                  cy={yFor(value)}
                  r={index === activeIndexSafe ? 5.5 : 3}
                  fill={index === activeIndexSafe ? item.color : '#08111f'}
                  stroke={item.color}
                  strokeWidth={index === activeIndexSafe ? 2.5 : 1.8}
                />
              ))}
            </g>
          );
        })}

        <line
          x1={xFor(activeIndexSafe)}
          y1={PAD.top}
          x2={xFor(activeIndexSafe)}
          y2={PAD.top + plotHeight}
          className="chart-active-line"
        />

        <line
          x1={PAD.left}
          y1={zeroY}
          x2={WIDTH - PAD.right}
          y2={zeroY}
          className="chart-zero-line"
        />

        <text x={PAD.left} y={16} className="chart-axis-caption">
          {labels[0]} — {labels[labels.length - 1]}
        </text>
      </svg>
    </div>
  );
};

export const LineLegend: React.FC<{ series: LineSeries[] }> = ({ series }) => (
  <div className="chart-legend" aria-label="Chart legend">
    {series.map((item) => (
      <span key={item.label} className="chart-legend-item">
        <span
          className="chart-legend-swatch"
          style={{
            background: item.dashed ? 'transparent' : item.color,
            borderColor: item.color,
            borderStyle: item.dashed ? 'dashed' : 'solid',
          }}
        />
        {item.label}
      </span>
    ))}
  </div>
);

export const RevenueMixChart: React.FC<{
  segments: { label: string; value: number; color: string }[];
  total: number;
  ariaLabel: string;
}> = ({ segments, total, ariaLabel }) => {
  const safeTotal = total > 0 ? total : 1;
  return (
    <div className="mix-chart">
      <div className="mix-bar" role="img" aria-label={ariaLabel}>
        {segments.map((segment) => {
          const width = (Math.max(0, segment.value) / safeTotal) * 100;
          if (width <= 0) return null;
          return (
            <span
              key={segment.label}
              className="mix-segment"
              style={{ width: `${width}%`, background: segment.color }}
              title={`${segment.label}: ${fmtUsd(segment.value)}`}
            />
          );
        })}
      </div>
      <div className="mix-legend">
        {segments.map((segment) => (
          <div key={segment.label} className="mix-legend-row">
            <span className="mix-dot" style={{ background: segment.color }} />
            <span className="mix-label">{segment.label}</span>
            <span className="mix-value">{fmtUsd(segment.value)}</span>
            <span className="mix-share">
              {((segment.value / safeTotal) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SensitivityTornado: React.FC<{ rows: SensitivityRow[] }> = ({ rows }) => {
  const baseline = rows[0];
  const variations = rows.slice(1);
  const maxAbs = Math.max(
    1,
    ...variations.map((row) => Math.abs(row.y5Ebitda - baseline.y5Ebitda))
  );

  return (
    <div className="tornado" role="img" aria-label="Year 5 EBITDA sensitivity versus the Base Case">
      {variations.map((row) => {
        const delta = row.y5Ebitda - baseline.y5Ebitda;
        const width = (Math.abs(delta) / maxAbs) * 50;
        const isPositive = delta >= 0;
        return (
          <div key={row.variationLabel} className="tornado-row">
            <div className="tornado-label">
              <span>{row.variationLabel}</span>
              <small>{row.parameter}</small>
            </div>
            <div className="tornado-track">
              <span className="tornado-center" />
              <span
                className={`tornado-bar ${isPositive ? 'is-positive' : 'is-negative'}`}
                style={
                  isPositive
                    ? { left: '50%', width: `${width}%` }
                    : { right: '50%', width: `${width}%` }
                }
              />
            </div>
            <div className="tornado-value">
              <strong>
                {delta >= 0 ? '+' : '−'}
                {fmtUsd(Math.abs(delta))}
              </strong>
              <small>Y5 EBITDA {fmtUsd(row.y5Ebitda)}</small>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const FundingStages: React.FC<{
  stages: { month: number; label: string; amount: number }[];
  peakNeed: number;
}> = ({ stages, peakNeed }) => {
  const total = stages.reduce((sum, stage) => sum + stage.amount, 0);
  const formatMonth = (month: number) => {
    const year = 2027 + Math.floor((month - 1) / 12);
    const monthInYear = ((month - 1) % 12) + 1;
    return `${year} · M${String(monthInYear).padStart(2, '0')}`;
  };

  return (
    <div className="funding-stages">
      <div className="funding-headline">
        <div>
          <span className="data-label">Illustrative, uncommitted tranches</span>
          <strong>{fmtUsd(total)}</strong>
        </div>
        <div>
          <span className="data-label">Peak cumulative negative FCF</span>
          <strong>{fmtUsd(peakNeed)}</strong>
        </div>
      </div>
      <div className="funding-list">
        {stages.map((stage) => (
          <div key={`${stage.month}-${stage.label}`} className="funding-row">
            <div className="funding-row-head">
              <span className="funding-name">{stage.label}</span>
              <span className="funding-timing">{formatMonth(stage.month)}</span>
              <strong className="funding-amount">{fmtUsd(stage.amount)}</strong>
            </div>
            <div className="funding-bar-track" aria-hidden="true">
              <span
                className="funding-bar"
                style={{ width: `${(stage.amount / total) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="fine-print">
        No term sheet, valuation or investor commitment is asserted. Tranches are planning
        envelopes derived from the first-principles cash model and remain subject to diligence and
        milestone gates.
      </p>
    </div>
  );
};
