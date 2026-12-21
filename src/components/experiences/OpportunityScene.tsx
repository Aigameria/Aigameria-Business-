import React, { useMemo, useState } from 'react';
import { DataCell, SceneHeader, SourceNote } from './SceneKit';
import { fmtNum, fmtUsd } from '../../data/chapters/types';
import { runAllScenarios } from '../../model/financialModel';

const SHIFTS = [
  {
    index: '01',
    title: 'PC and console convergence',
    body:
      'In 2026 PC games revenue (~$47.4B) is forecast to finish narrowly ahead of console (~$47.3B) for the first time since 2016. Players now carry libraries and subscriptions across devices—yet intelligence remains locked to one storefront or one operating system.',
    tag: 'VERIFIED MACRO · Newzoo 2026',
  },
  {
    index: '02',
    title: 'Instant web and HTML5 scale',
    body:
      'Poki reaches 90M–100M MAU and CrazyGames 45M–50M MAU. Frictionless browser play proves that zero-install access can create mass engagement, but these portals remain largely ad-supported catalogues without persistent cross-platform player intelligence.',
    tag: 'VERIFIED BENCHMARK · public disclosures 2026',
  },
  {
    index: '03',
    title: 'AI copilots are arriving—inside silos',
    body:
      'NVIDIA Project G-Assist, Razer Project Ava and Microsoft Gaming Copilot validate demand for live contextual assistance. Their structural constraint is vendor lock-in: each is tied to a GPU, peripheral or console/OS ecosystem and cannot serve as a neutral cross-platform layer.',
    tag: 'VERIFIED PUBLIC DISCLOSURES · 2025–2026',
  },
];

const STAKEHOLDERS = [
  {
    name: 'Cross-platform players',
    need: 'Portable library, taste profile and spoiler-free guidance.',
    failure: 'Steam, PSN and Xbox lock data inside silos; generic LLMs lack patch and profile context.',
    resolution: 'Gamer Intelligence Identity + RAG-grounded Personal AI.',
  },
  {
    name: 'Competitive learners',
    need: 'Actionable, affordable multi-genre skill coaching.',
    failure: 'Human coaches cost $25–$100/hr; desktop overlays bloat PCs and focus on narrow titles.',
    resolution: 'Cross-genre AI Coach post-match diagnostics and 15-minute drills.',
  },
  {
    name: 'Non-English and DHH gamers',
    need: 'Affordable real-time translation and visual audio captions.',
    failure: 'Indie titles lack $15k+/language budgets; generic translators break gaming slang.',
    resolution: 'Game Sub gaming-glossary neural translation and accessibility captions.',
  },
  {
    name: 'Emerging creators',
    need: 'Low-overhead clip workflows and fair brand sponsorship access.',
    failure: 'Manual editing consumes 70% of creator time; agencies ignore mid-tier channels.',
    resolution: 'Automated highlight/guide extraction and attribution-linked Quest network.',
  },
  {
    name: 'Indie and AA studios',
    need: 'Cross-game churn clarity and efficient player discovery.',
    failure: 'PlayFab and Unity see in-game events only; paid UA CPMs erode indie margins.',
    resolution: 'Privacy-preserving cross-ecosystem demand and churn intelligence SaaS.',
  },
];

export const OpportunityScene: React.FC = () => {
  const [stakeholderIndex, setStakeholderIndex] = useState(0);
  const base = useMemo(() => runAllScenarios().base, []);
  const som2031 = base.annual[4].recognizedRevenue;
  const stakeholder = STAKEHOLDERS[stakeholderIndex];

  return (
    <section className="scene scene-opportunity" aria-labelledby="opportunity-title">
      <SceneHeader
        code="02"
        kicker="The global opportunity"
        title="Gaming has scale. Intelligence is still fragmented."
        lede="The world already spends hundreds of billions on games and plays across 3.70 billion participants. The missing layer is not another storefront or chatbot: it is neutral, persistent, cross-platform intelligence that understands the player and the live game."
      >
        <div className="scene-meta-row">
          <span className="tag tag-verified">VERIFIED MACRO CONTEXT</span>
          <span className="tag tag-outline">Source: Global Business Plan Chapters 5 &amp; 7</span>
        </div>
      </SceneHeader>

      <div className="opportunity-macro">
        <DataCell
          label="Global games software · 2025"
          value="$201.6B"
          detail="+9.1% YoY · Newzoo 2025"
          accent="orange"
        />
        <DataCell
          label="Global games software · 2026E"
          value="$213.9B–$216.9B"
          detail="+7.6% YoY · Newzoo 2026"
          accent="orange"
        />
        <DataCell
          label="Active players worldwide"
          value="3.70B"
          detail="Roughly 62% of the global online population"
          accent="blue"
        />
        <DataCell
          label="AI in gaming · 2025 → 2033"
          value="$4.4B → $51.3B"
          detail="36.1% CAGR · Grand View Research 2026"
          accent="violet"
        />
        <DataCell
          label="Cloud gaming · 2025 → 2033"
          value="$3.4B → $62.9B"
          detail="43.7% CAGR · Grand View Research 2026"
          accent="violet"
        />
        <DataCell
          label="2026 platform split"
          value="Mobile ~$122.1B"
          detail="PC ~$47.4B narrowly ahead of Console ~$47.3B"
          accent="blue"
        />
      </div>

      <div className="opportunity-grid">
        <section className="glass-panel shifts-panel" aria-labelledby="shifts-heading">
          <p className="eyebrow">Why now</p>
          <h3 id="shifts-heading">Three structural shifts make the layer possible.</h3>
          <div className="shift-list">
            {SHIFTS.map((shift) => (
              <article key={shift.index} className="shift-item">
                <span className="shift-index">{shift.index}</span>
                <div>
                  <h4>{shift.title}</h4>
                  <p>{shift.body}</p>
                  <span className="source-chip">{shift.tag}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="glass-panel problem-panel" aria-labelledby="problem-heading">
          <p className="eyebrow">The fragmentation gap</p>
          <h3 id="problem-heading">Five stakeholders, five broken contexts.</h3>
          <div className="segmented-tabs" role="tablist" aria-label="Stakeholder pain points">
            {STAKEHOLDERS.map((item, index) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                id={`stakeholder-tab-${index}`}
                aria-selected={stakeholderIndex === index}
                aria-controls="stakeholder-panel"
                className={`segment-tab ${stakeholderIndex === index ? 'is-active' : ''}`}
                onClick={() => setStakeholderIndex(index)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div
            id="stakeholder-panel"
            role="tabpanel"
            aria-labelledby={`stakeholder-tab-${stakeholderIndex}`}
            className="stakeholder-detail"
          >
            <div>
              <span className="data-label">Core unmet need</span>
              <p>{stakeholder.need}</p>
            </div>
            <div>
              <span className="data-label">Failure of current alternatives</span>
              <p>{stakeholder.failure}</p>
            </div>
            <div className="stakeholder-resolution">
              <span className="data-label">AIGAMERIA resolution mechanism</span>
              <p>{stakeholder.resolution}</p>
            </div>
          </div>
        </section>
      </div>

      <section className="glass-panel opportunity-opening" aria-labelledby="opening-heading">
        <div className="opening-copy">
          <p className="eyebrow">The strategic opening</p>
          <h3 id="opening-heading">
            A smaller, contestable market—sized honestly—is still a large opportunity.
          </h3>
          <p>
            The plan does not treat the $216.9B consumer games market as AIGAMERIA’s revenue pool.
            Bottom-up sizing isolates five contestable intelligence pools: consumer AI gaming
            intelligence, B2B player analytics, localisation tooling, HTML5 discovery and creator
            economy tools.
          </p>
        </div>
        <div className="market-pipeline" aria-label="Bottom-up market sizing summary">
          <div className="pipeline-step is-macro">
            <span>Macro context — not addressable</span>
            <strong>$216.9B</strong>
            <small>2026E consumer games software</small>
          </div>
          <span className="pipeline-arrow" aria-hidden="true">→</span>
          <div className="pipeline-step">
            <span>TAM · 2027</span>
            <strong>$15.50B</strong>
            <small>Intelligence, tooling, localisation, HTML5 &amp; B2B analytics</small>
          </div>
          <span className="pipeline-arrow" aria-hidden="true">→</span>
          <div className="pipeline-step is-sam">
            <span>SAM · 2027 → 2031</span>
            <strong>$6.40B → $15.10B</strong>
            <small>Genuinely contestable segments</small>
          </div>
          <span className="pipeline-arrow" aria-hidden="true">→</span>
          <div className="pipeline-step is-som">
            <span>SOM · 2031 Base</span>
            <strong>{fmtUsd(som2031)}</strong>
            <small>
              {fmtNum(base.annual[4].endingMau)} MAU · 0.14% of 2031 SAM
            </small>
          </div>
        </div>
        <SourceNote>
          Chapters 5–6; Evidence Register. TAM/SAM/SOM are PROJECTED from explicit bottom-up
          hypotheses. SOM is the Base Case forecast, not a committed outcome. The $216.9B macro
          figure is shown only to separate total consumer game spend from AIGAMERIA’s addressable
          intelligence market.
        </SourceNote>
      </section>
    </section>
  );
};
