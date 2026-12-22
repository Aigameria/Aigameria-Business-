import React from 'react';

export const SceneHeader: React.FC<{
  code: string;
  kicker: string;
  title: string;
  lede: string;
  children?: React.ReactNode;
}> = ({ code, kicker, title, lede, children }) => (
  <header className="scene-header">
    <p className="eyebrow">
      Environment {code} <span aria-hidden="true">·</span> {kicker}
    </p>
    <h2>{title}</h2>
    <p className="scene-lede">{lede}</p>
    {children}
  </header>
);

export const SourceNote: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="source-note">
    <span>Source</span> {children}
  </p>
);

export const DataCell: React.FC<{
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  accent?: 'orange' | 'blue' | 'violet' | 'green' | 'neutral';
}> = ({ label, value, detail, accent = 'neutral' }) => (
  <div className={`data-cell data-cell-${accent}`}>
    <span className="data-label">{label}</span>
    <strong className="data-value">{value}</strong>
    {detail ? <span className="data-detail">{detail}</span> : null}
  </div>
);

export const StatusPill: React.FC<{ status: string; tone?: 'planned' | 'concept' | 'verified' | 'projected' | 'neutral' }> = ({
  status,
  tone = 'neutral',
}) => (
  <span className={`status-pill status-pill-${tone}`}>{status}</span>
);
