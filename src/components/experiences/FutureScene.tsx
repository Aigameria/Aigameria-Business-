import React from 'react';
import { ArrowLeft, BookOpen, Play } from 'lucide-react';

interface FutureSceneProps {
  onRestart: () => void;
  onResearch: () => void;
  onPresent: () => void;
}

const HORIZONS = [
  {
    years: '2027–2028',
    phase: 'Build the foundation',
    body:
      'Gamer Intelligence Identity, Personal AI discovery and guides, post-match AI Coach, an HTML5 pilot and the first B2B studio pilots—behind explicit retention, AI-cost and privacy gates.',
    status: 'Phase 1–2A · planned',
  },
  {
    years: '2029–2031',
    phase: 'Earn operating leverage',
    body:
      'Connected Network, Creator Economy, Economy OS, verified Branded Arena circuits and enterprise API scale, with the Base Case targeting EBITDA breakeven in 2031 and positive operating cash flow.',
    status: 'Phase 2B–3 · planned / projected',
  },
  {
    years: '2032–2037',
    phase: 'Become intelligence infrastructure',
    body:
      'Federated agent protocols, a cross-ecosystem identity and capability fabric, global studio integrations and hardware OEM SDKs—operated from self-funded cash flow rather than perpetual equity dependence.',
    status: 'Phase 4 · long-term strategic ambition',
  },
];

export const FutureScene: React.FC<FutureSceneProps> = ({
  onRestart,
  onResearch,
  onPresent,
}) => {
  return (
    <section className="future-scene" aria-labelledby="future-title">
      <div className="future-horizon" aria-hidden="true" />
      <div className="future-copy">
        <p className="eyebrow">Environment 11 · The future</p>
        <p className="future-kicker">Long-term strategic ambition</p>
        <h2 id="future-title">
          THE INTELLIGENCE <br />
          LAYER OF GAMING.
        </h2>
        <p className="future-lede">
          Not another storefront. Not another chat app. Not a generic AI wrapper. AIGAMERIA is
          being designed to become the neutral intelligence infrastructure connecting players,
          games, AI agents, creators, communities and digital economies.
        </p>
        <p className="future-caveat">
          This is the plan’s ambition, not a claim of present global reach. The source plan
          reports no historical actuals or signed partnerships; the path is stage-gated from 2027.
        </p>

        <div className="future-actions">
          <button type="button" className="button button-warm button-large" onClick={onResearch}>
            <BookOpen aria-hidden="true" />
            Read the full plan
          </button>
          <button type="button" className="button button-glass button-large" onClick={onPresent}>
            <Play aria-hidden="true" />
            Investor Presentation
          </button>
          <button type="button" className="text-link future-restart" onClick={onRestart}>
            <ArrowLeft aria-hidden="true" />
            Return to Gateway
          </button>
        </div>
      </div>

      <div className="future-horizons">
        {HORIZONS.map((horizon, index) => (
          <article key={horizon.years} className="future-horizon-card">
            <div className="future-horizon-rail" aria-hidden="true">
              <span>{String(index + 1).padStart(2, '0')}</span>
            </div>
            <div>
              <span className="future-years">{horizon.years}</span>
              <h3>{horizon.phase}</h3>
              <p>{horizon.body}</p>
              <span className="future-status">{horizon.status}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="future-coda">
        <span>Free to the player.</span>
        <span>Valuable to the ecosystem.</span>
        <span>Durable for the company.</span>
      </div>
    </section>
  );
};
