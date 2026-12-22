import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface HqDestinationAction {
  kind: 'stay' | 'scene' | 'research' | 'presentation';
  sceneId?: string;
  chapter?: number;
  targetId?: string;
}

export interface HqDestination {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  actionLabel: string;
  accent: 'amber' | 'blue' | 'ice' | 'violet' | 'green' | 'silver' | 'rose';
  action: HqDestinationAction;
}

export const HQ_DESTINATIONS: HqDestination[] = [
  {
    id: 'executive-command',
    number: '01',
    title: 'Executive Command Center',
    subtitle: 'Company state · decisions · next actions',
    description:
      'The operating overview of AIGAMERIA: what is verified, what is forecast, what is planned, what costs money and what requires executive attention.',
    actionLabel: 'Open executive briefing',
    accent: 'amber',
    action: { kind: 'stay', targetId: 'executive-briefing' },
  },
  {
    id: 'financial-intelligence',
    number: '02',
    title: 'Financial Intelligence Center',
    subtitle: 'Model · scenarios · cash · Monte Carlo',
    description:
      'The first-principles 2027–2037 financial model, three scenarios, stress tests, funding requirements, cash runway and seeded Monte Carlo ranges.',
    actionLabel: 'Open financial center',
    accent: 'green',
    action: { kind: 'scene', sceneId: 'financial' },
  },
  {
    id: 'market-intelligence',
    number: '03',
    title: 'Global Market Intelligence Center',
    subtitle: 'TAM/SAM/SOM · competitors · entry',
    description:
      'Sourced macro context, bottom-up contestable market sizing, competitor profiles, positioning map and staged geographic entry recommendations.',
    actionLabel: 'Open market intelligence',
    accent: 'blue',
    action: { kind: 'scene', sceneId: 'market' },
  },
  {
    id: 'product-technology',
    number: '04',
    title: 'Product & Technology Research Center',
    subtitle: 'Readiness · dependencies · roadmap',
    description:
      'Twelve product pillars with honest readiness states, dependency-aware technology roadmap and verified-versus-pending implementation evidence.',
    actionLabel: 'Open product universe',
    accent: 'violet',
    action: { kind: 'scene', sceneId: 'products' },
  },
  {
    id: 'revenue-growth',
    number: '05',
    title: 'Revenue & Growth Center',
    subtitle: 'Free-to-User engine · monetization',
    description:
      'Five independent revenue buckets, twelve candidate engines, pricing architecture, flywheel economics and the path to B2B/API gross-margin mix.',
    actionLabel: 'Open revenue architecture',
    accent: 'amber',
    action: { kind: 'scene', sceneId: 'business-engine' },
  },
  {
    id: 'partnership-enterprise',
    number: '06',
    title: 'Partnership & Enterprise Center',
    subtitle: 'Capital · B2B · ecosystem alliances',
    description:
      'Investment thesis, milestone-gated funding, capital allocation, enterprise partnership tracks, investor value proposition and diligence gaps.',
    actionLabel: 'Open partnership center',
    accent: 'ice',
    action: { kind: 'scene', sceneId: 'investment' },
  },
  {
    id: 'legal-risk',
    number: '07',
    title: 'Legal & Risk Center',
    subtitle: 'Compliance · licensing · blockers',
    description:
      'Global compliance matrix, legal risk register, licensing dependencies, data governance policy and qualified-counsel requirements.',
    actionLabel: 'Open legal & risk register',
    accent: 'rose',
    action: { kind: 'research', chapter: 43 },
  },
  {
    id: 'operations',
    number: '08',
    title: 'Operations Center',
    subtitle: 'Initiatives · owners · approvals',
    description:
      'Execution initiatives, milestone dependencies, task ownership, approval gates, budget envelopes and risk alerts linked to the business model.',
    actionLabel: 'Open operations desk',
    accent: 'silver',
    action: { kind: 'stay', targetId: 'operations-panel' },
  },
  {
    id: 'investor-presentation',
    number: '09',
    title: 'Investor Presentation Center',
    subtitle: 'Cinematic pitch · validated claims',
    description:
      'A focused founder mode for presenting vision, market, product, revenue, financial projections, funding requirements and roadmap with clear evidence labels.',
    actionLabel: 'Start investor presentation',
    accent: 'amber',
    action: { kind: 'presentation' },
  },
  {
    id: 'strategic-planning',
    number: '10',
    title: 'Strategic Planning Center',
    subtitle: 'Phases · gates · global expansion',
    description:
      'Six stage-gated roadmap phases from the 2027 foundation to the 2032–2037 intelligence-infrastructure ambition and regional expansion sequence.',
    actionLabel: 'Open strategic roadmap',
    accent: 'violet',
    action: { kind: 'scene', sceneId: 'growth' },
  },
];

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

interface SpatialHQProps {
  onSelect: (destination: HqDestination) => void;
  initialDestinationId?: string;
}

export const SpatialHQ: React.FC<SpatialHQProps> = ({
  onSelect,
  initialDestinationId,
}) => {
  const initialIndex = Math.max(
    0,
    HQ_DESTINATIONS.findIndex((item) => item.id === initialDestinationId)
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [lowPower, setLowPower] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const pointerStart = useRef<number | null>(null);
  const active = HQ_DESTINATIONS[activeIndex];

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4;
    const update = () => setLowPower(motion.matches || cores <= 4);
    update();
    setWebglOk(webglAvailable());
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, []);

  const step = (direction: number) => {
    setActiveIndex((index) => (index + direction + HQ_DESTINATIONS.length) % HQ_DESTINATIONS.length);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'Enter' && event.target === event.currentTarget) {
      event.preventDefault();
      onSelect(active);
    }
  };

  return (
    <section
      className={`hq-shell ${lowPower ? 'is-low-power' : ''} ${
        webglOk ? 'webgl-available' : 'no-webgl'
      }`}
      aria-label="AIGAMERIA spatial headquarters"
      data-webgl={webglOk ? 'available' : 'unavailable'}
    >
      <div className="hq-stage-wrap">
        <div
          className="hq-stage"
          role="region"
          aria-roledescription="3D carousel"
          aria-label="Ten business destinations. Use left and right arrow keys."
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={(event) => {
            pointerStart.current = event.clientX;
          }}
          onPointerUp={(event) => {
            if (pointerStart.current === null) return;
            const delta = event.clientX - pointerStart.current;
            pointerStart.current = null;
            if (Math.abs(delta) > 44) step(delta < 0 ? 1 : -1);
          }}
        >
          <div className="hq-architecture" aria-hidden="true">
            <span className="hq-column hq-column-1" />
            <span className="hq-column hq-column-2" />
            <span className="hq-column hq-column-3" />
            <span className="hq-column hq-column-4" />
            <span className="hq-floor-glow" />
            <span className="hq-ceiling-glow" />
            <span className="hq-beam hq-beam-1" />
            <span className="hq-beam hq-beam-2" />
            <span className="hq-horizon" />
          </div>

          <div className="hq-camera">
            <div
              className="hq-ring"
              style={{
                transform: `translateZ(-560px) rotateY(${-activeIndex * 36}deg)`,
              }}
            >
              {HQ_DESTINATIONS.map((destination, index) => {
                const angle = index * 36;
                const rawDistance = Math.abs(index - activeIndex);
                const distance = Math.min(rawDistance, HQ_DESTINATIONS.length - rawDistance);
                const opacity = distance === 0 ? 1 : distance === 1 ? 0.52 : distance === 2 ? 0.28 : 0.12;
                const isActive = index === activeIndex;
                return (
                  <button
                    key={destination.id}
                    type="button"
                    className={`hq-destination hq-accent-${destination.accent} ${
                      isActive ? 'is-active' : ''
                    }`}
                    style={{
                      transform: `rotateY(${angle}deg) translateZ(560px) rotateY(${-angle}deg)`,
                      opacity,
                      pointerEvents: distance <= 2 ? 'auto' : 'none',
                    }}
                    tabIndex={isActive ? 0 : -1}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`${destination.title}. ${destination.subtitle}. Select to inspect.`}
                    onClick={() => setActiveIndex(index)}
                  >
                    <span className="hq-destination-number">{destination.number}</span>
                    <span className="hq-destination-subtitle">{destination.subtitle}</span>
                    <strong>{destination.title}</strong>
                    <span className="hq-destination-line" aria-hidden="true" />
                    <span className="hq-destination-open">Open</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hq-stage-caption" aria-live="polite">
            <span>{active.number} / 10</span>
            <strong>{active.title}</strong>
            <small>Drag or use ← → to move the camera · Enter to open</small>
          </div>
        </div>
      </div>

      <div className="hq-mobile-grid" aria-label="Business destinations">
        {HQ_DESTINATIONS.map((destination, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={destination.id}
              type="button"
              className={`hq-mobile-destination hq-accent-${destination.accent} ${
                isActive ? 'is-active' : ''
              }`}
              aria-pressed={isActive}
              onClick={() => setActiveIndex(index)}
            >
              <span>{destination.number}</span>
              <strong>{destination.title}</strong>
              <small>{destination.subtitle}</small>
            </button>
          );
        })}
      </div>

      <nav className="hq-rail" aria-label="Spatial destination index">
        {HQ_DESTINATIONS.map((destination, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={destination.id}
              type="button"
              className={`hq-rail-item hq-accent-${destination.accent} ${
                isActive ? 'is-active' : ''
              }`}
              aria-pressed={isActive}
              onClick={() => setActiveIndex(index)}
            >
              <span>{destination.number}</span>
              {destination.title}
            </button>
          );
        })}
      </nav>

      <div className={`hq-detail hq-accent-${active.accent}`} aria-live="polite">
        <div className="hq-detail-copy">
          <p className="eyebrow">
            Destination {active.number} <span aria-hidden="true">·</span> {active.subtitle}
          </p>
          <h3>{active.title}</h3>
          <p>{active.description}</p>
          {!webglOk ? (
            <p className="hq-fallback-note">
              WebGL is unavailable on this device. The headquarters is using its accessible
              HTML/CSS spatial fallback; all destinations and controls remain available.
            </p>
          ) : null}
        </div>
        <div className="hq-detail-actions">
          <button
            type="button"
            className="button button-glass"
            onClick={() => step(-1)}
            aria-label="Previous destination"
          >
            <ArrowLeft aria-hidden="true" />
            Previous
          </button>
          <button
            type="button"
            className="button button-warm"
            onClick={() => onSelect(active)}
          >
            {active.actionLabel}
            <ArrowRight aria-hidden="true" />
          </button>
          <button
            type="button"
            className="button button-glass"
            onClick={() => step(1)}
            aria-label="Next destination"
          >
            Next
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
