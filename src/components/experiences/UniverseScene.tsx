import React, { useMemo, useState } from 'react';
import { ECOSYSTEM_NODES, type EcosystemNode } from '../../data/cinematicContent';
import { SceneHeader, SourceNote } from './SceneKit';

const CX = 400;
const CY = 310;
const RX = 304;
const RY = 229;

interface NodePosition {
  node: EcosystemNode;
  x: number;
  y: number;
  leftPct: number;
  topPct: number;
  angle: number;
}

export const UniverseScene: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('players');

  const positions = useMemo<NodePosition[]>(
    () =>
      ECOSYSTEM_NODES.map((node, index) => {
        const angle = ((-90 + index * 36) * Math.PI) / 180;
        const x = CX + RX * Math.cos(angle);
        const y = CY + RY * Math.sin(angle);
        return {
          node,
          x,
          y,
          leftPct: (x / 800) * 100,
          topPct: (y / 620) * 100,
          angle,
        };
      }),
    []
  );

  const selected = ECOSYSTEM_NODES.find((node) => node.id === selectedId) ?? ECOSYSTEM_NODES[0];

  return (
    <section className="scene scene-universe" aria-labelledby="universe-title">
      <SceneHeader
        code="03"
        kicker="The AIGAMERIA universe"
        title="One intelligence layer. Ten connected participants."
        lede="AIGAMERIA sits in the centre as a neutral intelligence layer. Players, games, AI agents, communities, creators, developers, platforms, digital economies and external services connect through it—without any one storefront, hardware vendor or chat app owning the player’s context."
      >
        <div className="scene-meta-row">
          <span className="tag tag-planned">PLANNED ECOSYSTEM</span>
          <span className="tag tag-outline">Interactive ecosystem map · select any participant</span>
        </div>
      </SceneHeader>

      <div className="universe-layout">
        <div className="glass-panel universe-map-panel">
          <div className="universe-map-head">
            <div>
              <p className="eyebrow">Ecosystem topology</p>
              <h3>The AIGAMERIA intelligence core</h3>
            </div>
            <span className="map-key">
              <span className="key-dot" /> Consented signal
              <span className="key-line" /> Intelligence relationship
            </span>
          </div>

          <div className="orbit-map" aria-label="Interactive ecosystem map">
            <svg viewBox="0 0 800 620" className="orbit-svg" aria-hidden="true">
              <defs>
                <radialGradient id="universe-halo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff7a1a" stopOpacity="0.24" />
                  <stop offset="52%" stopColor="#2a7fff" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="400" cy="310" rx="350" ry="273" fill="url(#universe-halo)" />
              <ellipse cx="400" cy="310" rx={RX} ry={RY} className="orbit-ring orbit-ring-outer" />
              <ellipse cx="400" cy="310" rx="212" ry="160" className="orbit-ring orbit-ring-mid" />
              <ellipse cx="400" cy="310" rx="118" ry="90" className="orbit-ring orbit-ring-inner" />
              {positions.map(({ node, x, y, angle }) => {
                const active = node.id === selected.id;
                return (
                  <line
                    key={node.id}
                    x1={CX}
                    y1={CY}
                    x2={x}
                    y2={y}
                    className={`orbit-link orbit-link-${node.accent} ${active ? 'is-active' : ''}`}
                  />
                );
              })}
              {positions.map(({ node, x, y }) => {
                const active = node.id === selected.id;
                if (!active) return null;
                return (
                  <circle
                    key={`pulse-${node.id}`}
                    cx={x}
                    cy={y}
                    r="42"
                    className={`orbit-pulse orbit-pulse-${node.accent}`}
                  />
                );
              })}
              <circle cx={CX} cy={CY} r="88" className="orbit-core-halo" />
              <circle cx={CX} cy={CY} r="66" className="orbit-core" />
              <text x={CX} y={CY - 4} textAnchor="middle" className="orbit-core-label">
                AIGAMERIA
              </text>
              <text x={CX} y={CY + 14} textAnchor="middle" className="orbit-core-sublabel">
                INTELLIGENCE LAYER
              </text>
              <text x={CX} y={CY + 34} textAnchor="middle" className="orbit-core-micro">
                CONNECT · REASON · RETURN VALUE
              </text>
            </svg>

            {positions.map(({ node, leftPct, topPct }) => {
              const active = node.id === selected.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  className={`orbit-node orbit-node-${node.accent} ${active ? 'is-active' : ''}`}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  aria-pressed={active}
                  onClick={() => setSelectedId(node.id)}
                >
                  <span className="orbit-node-kind">{node.kind}</span>
                  <span className="orbit-node-name">{node.name}</span>
                </button>
              );
            })}
          </div>

          <div className="universe-mobile-core">
            <span className="eyebrow">Central intelligence layer</span>
            <strong>AIGAMERIA</strong>
            <small>Connecting ten participants through consented context.</small>
          </div>
          <div className="ecosystem-grid" aria-label="Ecosystem participants">
            {ECOSYSTEM_NODES.map((node) => {
              const active = node.id === selected.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  className={`ecosystem-card ecosystem-card-${node.accent} ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setSelectedId(node.id)}
                >
                  <span>{node.kind}</span>
                  <strong>{node.name}</strong>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="glass-panel universe-detail" aria-live="polite">
          <div className="detail-kicker">
            <span className={`detail-dot detail-dot-${selected.accent}`} />
            Participant view
          </div>
          <p className="eyebrow">{selected.kind}</p>
          <h3>{selected.name}</h3>
          <p className="detail-role">{selected.role}</p>

          <dl className="detail-list">
            <div>
              <dt>What it does</dt>
              <dd>{selected.functionality}</dd>
            </div>
            <div>
              <dt>Value in the ecosystem</dt>
              <dd>{selected.value}</dd>
            </div>
            <div>
              <dt>Relationship to AIGAMERIA</dt>
              <dd>{selected.relationship}</dd>
            </div>
            <div>
              <dt>Roadmap phase</dt>
              <dd>{selected.phase}</dd>
            </div>
          </dl>

          <div className="detail-note">
            <strong>Central role.</strong> AIGAMERIA is not another storefront, chat network or
            standalone AI wrapper. It is the intelligence layer that connects these participants
            while keeping the player’s identity Free-to-User and user-owned.
          </div>
        </aside>
      </div>

      <SourceNote>
        Chapter 8 (Ecosystem Architecture), Product Portfolio Register and Roadmap. Phase labels
        describe planned sequencing, not completed launches. External services are infrastructure
        dependencies; the source plan asserts zero signed commercial partnerships.
      </SourceNote>
    </section>
  );
};
