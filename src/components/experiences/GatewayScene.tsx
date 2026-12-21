import React from 'react';
import { ArrowDown, ArrowRight, FileText, Play } from 'lucide-react';

interface GatewaySceneProps {
  onExplore: () => void;
  onPresent: () => void;
  onExecutiveSummary: () => void;
}

const tickMarks = Array.from({ length: 48 }, (_, index) => {
  const angle = (index / 48) * Math.PI * 2;
  const inner = index % 4 === 0 ? 252 : 262;
  const outer = 276;
  return {
    x1: 300 + Math.cos(angle) * inner,
    y1: 300 + Math.sin(angle) * inner,
    x2: 300 + Math.cos(angle) * outer,
    y2: 300 + Math.sin(angle) * outer,
    major: index % 4 === 0,
  };
});

export const GatewayScene: React.FC<GatewaySceneProps> = ({
  onExplore,
  onPresent,
  onExecutiveSummary,
}) => {
  return (
    <section className="gateway" aria-labelledby="gateway-title">
      <div className="gateway-copy">
        <p className="eyebrow">
          Global Business Plan 2027–2037 <span aria-hidden="true">·</span> Version 2.0
        </p>
        <h1 id="gateway-title" className="gateway-wordmark">
          AIGAMERIA
        </h1>
        <p className="gateway-tagline">THE INTELLIGENCE LAYER OF GAMING.</p>
        <p className="gateway-message">
          Building the intelligence infrastructure connecting players, games, AI agents, creators,
          communities and digital economies.
        </p>

        <div className="gateway-actions">
          <button type="button" className="button button-warm button-large" onClick={onExplore}>
            Explore Business Plan
            <ArrowRight aria-hidden="true" />
          </button>
          <button type="button" className="button button-glass button-large" onClick={onPresent}>
            <Play aria-hidden="true" />
            Investor Presentation
          </button>
          <button type="button" className="text-link gateway-text-link" onClick={onExecutiveSummary}>
            <FileText aria-hidden="true" />
            Read the Executive Summary
          </button>
        </div>

        <div className="gateway-principles" aria-label="Plan foundations">
          <div>
            <span>Positioning</span>
            <strong>Global Gaming Intelligence Company</strong>
          </div>
          <div>
            <span>Economic philosophy</span>
            <strong>Free-to-User core, permanently</strong>
          </div>
          <div>
            <span>Long-term ambition</span>
            <strong>Build the intelligence layer of gaming</strong>
          </div>
        </div>

        <p className="gateway-scroll-hint">
          <ArrowDown aria-hidden="true" />
          Scroll, tap or use <kbd>←</kbd> <kbd>→</kbd> to move through 11 environments
        </p>
      </div>

      <div className="gateway-visual" aria-hidden="true">
        <div className="intelligence-core">
          <svg viewBox="0 0 600 600" className="gateway-ring">
            <defs>
              <linearGradient id="gateway-ring-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff8a2a" stopOpacity="0.9" />
                <stop offset="48%" stopColor="#ffbe73" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#62c7ff" stopOpacity="0.75" />
              </linearGradient>
              <radialGradient id="gateway-core-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff8a2a" stopOpacity="0.28" />
                <stop offset="45%" stopColor="#297dff" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="300" cy="300" r="290" fill="url(#gateway-core-glow)" />
            <circle cx="300" cy="300" r="222" className="core-circle core-circle-outer" />
            <circle cx="300" cy="300" r="176" className="core-circle core-circle-mid" />
            <circle cx="300" cy="300" r="112" className="core-circle core-circle-inner" />
            <path
              d="M300 78 A222 222 0 0 1 492 189"
              className="core-arc core-arc-warm"
            />
            <path
              d="M300 522 A222 222 0 0 1 108 411"
              className="core-arc core-arc-cool"
            />
            <path
              d="M300 124 A176 176 0 0 1 452 212"
              className="core-arc core-arc-thin"
            />
            {tickMarks.map((tick, index) => (
              <line
                key={index}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.major ? 'url(#gateway-ring-gradient)' : '#33425e'}
                strokeWidth={tick.major ? 1.8 : 0.9}
                opacity={tick.major ? 0.9 : 0.55}
              />
            ))}
            <circle cx="300" cy="300" r="66" className="core-center" />
            <text x="300" y="292" textAnchor="middle" className="core-label">
              AIGAMERIA
            </text>
            <text x="300" y="314" textAnchor="middle" className="core-sublabel">
              INTELLIGENCE LAYER
            </text>
          </svg>
          <span className="core-node core-node-one" />
          <span className="core-node core-node-two" />
          <span className="core-node core-node-three" />
          <span className="core-node core-node-four" />
          <span className="core-node core-node-five" />
          <span className="core-node core-node-six" />
          <div className="core-readout">
            <span className="core-readout-label">Plan horizon</span>
            <strong>2027 → 2037</strong>
          </div>
          <div className="core-readout core-readout-bottom">
            <span className="core-readout-label">Free-to-User</span>
            <strong>Identity · Discovery · Play</strong>
          </div>
        </div>
      </div>
    </section>
  );
};
