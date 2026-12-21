import React, { useMemo, useState } from 'react';
import { PRODUCT_PORTFOLIO, type ProductSpecItem } from '../../data/registers';
import { DataCell, SceneHeader, SourceNote, StatusPill } from './SceneKit';

type ProductFilter = 'ALL' | 'PLANNED' | 'CONCEPT';

const statusTone = (status: string): 'planned' | 'concept' | 'verified' | 'projected' | 'neutral' => {
  if (status === 'PLANNED') return 'planned';
  if (status === 'CONCEPT') return 'concept';
  if (status === 'VERIFIED') return 'verified';
  if (status === 'PROJECTED') return 'projected';
  return 'neutral';
};

export const ProductScene: React.FC = () => {
  const [filter, setFilter] = useState<ProductFilter>('ALL');
  const [selectedCode, setSelectedCode] = useState<string>('A');

  const counts = useMemo(() => {
    const planned = PRODUCT_PORTFOLIO.filter((product) => product.status === 'PLANNED').length;
    const concept = PRODUCT_PORTFOLIO.filter((product) => product.status === 'CONCEPT').length;
    return { planned, concept, total: PRODUCT_PORTFOLIO.length };
  }, []);

  const visibleProducts = useMemo(() => {
    if (filter === 'ALL') return PRODUCT_PORTFOLIO;
    return PRODUCT_PORTFOLIO.filter((product) => product.status === filter);
  }, [filter]);

  const selected =
    PRODUCT_PORTFOLIO.find((product) => product.code === selectedCode) ?? PRODUCT_PORTFOLIO[0];

  const chooseFilter = (next: ProductFilter) => {
    setFilter(next);
    const nextProducts =
      next === 'ALL'
        ? PRODUCT_PORTFOLIO
        : PRODUCT_PORTFOLIO.filter((product) => product.status === next);
    if (!nextProducts.some((product) => product.code === selected.code) && nextProducts[0]) {
      setSelectedCode(nextProducts[0].code);
    }
  };

  const selectProduct = (product: ProductSpecItem) => {
    setSelectedCode(product.code);
  };

  return (
    <section className="scene scene-products" aria-labelledby="products-title">
      <SceneHeader
        code="04"
        kicker="The product universe"
        title="Twelve modular pillars. No fictional traction."
        lede="AIGAMERIA’s portfolio spans identity, personal AI, coaching, network, arena, console intelligence, HTML5 play, localisation, economy, creator tools and B2B infrastructure. In the audited source plan, none is presented as live production software: seven are PLANNED and five are CONCEPT."
      >
        <div className="scene-meta-row">
          <span className="tag tag-verified">SOURCE AUDIT: 0 PRODUCTION-VERIFIED</span>
          <span className="tag tag-outline">Select any pillar for its full specification</span>
        </div>
      </SceneHeader>

      <div className="product-counts">
        <DataCell
          label="PLANNED product pillars"
          value={String(counts.planned)}
          detail="Approved roadmap items, not launched products"
          accent="blue"
        />
        <DataCell
          label="CONCEPT product pillars"
          value={String(counts.concept)}
          detail="Architectural ideas requiring R&D or legal validation"
          accent="orange"
        />
        <DataCell
          label="Verified implemented"
          value="0"
          detail="No source repository or production telemetry was available for audit (MIR-002)"
          accent="neutral"
        />
        <DataCell
          label="Total portfolio pillars"
          value={String(counts.total)}
          detail="Pillars A–L · Chapters 10–21"
          accent="neutral"
        />
      </div>

      <div className="product-layout">
        <div className="glass-panel product-selector">
          <div className="product-selector-head">
            <div>
              <p className="eyebrow">Pillar explorer</p>
              <h3>Choose a product pillar</h3>
            </div>
            <div className="segmented-tabs" role="tablist" aria-label="Filter product pillars">
              {(['ALL', 'PLANNED', 'CONCEPT'] as ProductFilter[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={filter === item}
                  className={`segment-tab ${filter === item ? 'is-active' : ''}`}
                  onClick={() => chooseFilter(item)}
                >
                  {item === 'ALL' ? `All ${counts.total}` : `${item} ${item === 'PLANNED' ? counts.planned : counts.concept}`}
                </button>
              ))}
            </div>
          </div>

          <div className="product-grid">
            {visibleProducts.map((product) => {
              const active = product.code === selected.code;
              return (
                <button
                  key={product.code}
                  type="button"
                  className={`product-card ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => selectProduct(product)}
                >
                  <span className="product-card-code">Pillar {product.code}</span>
                  <strong>{product.name}</strong>
                  <span className="product-card-phase">{product.roadmapPhase}</span>
                  <StatusPill
                    status={product.status}
                    tone={statusTone(product.status)}
                  />
                </button>
              );
            })}
          </div>
          <p className="fine-print">
            Filter and selection change only the displayed pillar. All 12 product records remain
            in the Deep Research chapter set (Chapters 10–21).
          </p>
        </div>

        <aside className="glass-panel product-detail" aria-live="polite">
          <div className="product-detail-head">
            <div>
              <p className="eyebrow">Pillar {selected.code} · {selected.chapterRef}</p>
              <h3>{selected.name}</h3>
            </div>
            <StatusPill status={selected.status} tone={statusTone(selected.status)} />
          </div>

          <p className="product-value">{selected.valueProposition}</p>

          <div className="product-phase-row">
            <span className="data-label">Roadmap phase</span>
            <strong>{selected.roadmapPhase}</strong>
          </div>

          <dl className="product-spec-grid">
            <div>
              <dt>Problem addressed</dt>
              <dd>{selected.problem}</dd>
            </div>
            <div>
              <dt>Target users</dt>
              <dd>{selected.targetUsers}</dd>
            </div>
            <div>
              <dt>Key capabilities</dt>
              <dd>{selected.keyCapabilities}</dd>
            </div>
            <div>
              <dt>User journey</dt>
              <dd>{selected.userJourney}</dd>
            </div>
            <div>
              <dt>Technology dependencies</dt>
              <dd>{selected.techDependencies}</dd>
            </div>
            <div>
              <dt>Monetization</dt>
              <dd>{selected.monetization}</dd>
            </div>
            <div>
              <dt>Competitive differentiation</dt>
              <dd>{selected.differentiation}</dd>
            </div>
            <div>
              <dt>Key risks</dt>
              <dd>{selected.keyRisks}</dd>
            </div>
            <div className="product-spec-wide">
              <dt>Target success metrics</dt>
              <dd>{selected.successMetrics}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <SourceNote>
        Product Portfolio Register and Chapters 10–21. “Planned” and “concept” are the plan’s own
        audit classifications: they are not claims of completed development, live users, revenue
        or partnerships.
      </SourceNote>
    </section>
  );
};
