import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  ECONOMIC_EVIDENCE_TYPES,
  ECONOMIC_IMPACT_CATEGORIES,
  ECONOMIC_IMPACT_EVIDENCE,
  formatCompactEconomicMoney,
  formatEconomicMoney,
  getEconomicImpactSummary,
  type EconomicEvidenceType,
  type EconomicImpactCategory,
} from '../../data/economicImpactEvidence';

interface EconomicImpactRegisterProps {
  busy: string | null;
  onDownload: () => void;
}

const typeTone = (type: EconomicEvidenceType): string => {
  switch (type) {
    case 'Verified fact':
      return 'verified';
    case 'Documentary evidence':
      return 'actual';
    case 'Founder declaration':
      return 'concept';
    case 'Forecast / assumption':
      return 'projected';
    case 'Unverified claim':
      return 'unverified';
    case 'Missing evidence':
      return 'missing';
  }
};

export const EconomicImpactRegister: React.FC<EconomicImpactRegisterProps> = ({
  busy,
  onDownload,
}) => {
  const summary = useMemo(() => getEconomicImpactSummary(), []);
  const [categoryFilter, setCategoryFilter] = useState<'All' | EconomicImpactCategory>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | EconomicEvidenceType>('All');
  const filteredItems = ECONOMIC_IMPACT_EVIDENCE.filter(
    (item) =>
      (categoryFilter === 'All' || item.category === categoryFilter) &&
      (typeFilter === 'All' || item.evidenceType === typeFilter)
  );

  return (
    <section
      id="economic-impact-register"
      className="glass-panel economic-register-panel"
      aria-labelledby="economic-impact-heading"
    >
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Economic impact evidence register</p>
          <h2 id="economic-impact-heading">Every economic claim, classified and traced.</h2>
        </div>
        <button
          type="button"
          className="button button-warm"
          disabled={busy !== null}
          onClick={onDownload}
        >
          <Download aria-hidden="true" />
          {busy === 'economic-impact'
            ? 'Generating evidence register…'
            : 'Economic Impact Evidence PDF'}
        </button>
      </div>
      <p className="fine-print">
        This register separates verified facts, documentary evidence, founder declarations,
        forecasts and assumptions, unverified claims and missing evidence. Actual verified
        AIGAMERIA economic contribution is currently zero; no projection is presented as achieved.
        Every financial value has a currency, reporting period, basis, source URL, trace reference
        and dossier cross-reference.
      </p>

      <div className="economic-overview-grid" aria-label="Economic impact evidence overview">
        <div>
          <span>Evidence items</span>
          <strong>{summary.totalItems}</strong>
          <small>{summary.coveredCategories}/{summary.categoryCount} categories covered</small>
        </div>
        <div>
          <span>Actual verified contribution</span>
          <strong>{summary.actualVerifiedContributionCount}</strong>
          <small>No actual revenue, wages, tax, partnership or investment verified</small>
        </div>
        <div>
          <span>Financial claims traced</span>
          <strong>{summary.financialValueCount}</strong>
          <small>
            Actual {summary.financialValuesByBasis.Actual} · Projected{' '}
            {summary.financialValuesByBasis.Projected} · Estimated{' '}
            {summary.financialValuesByBasis.Estimated}
          </small>
        </div>
        <div>
          <span>Missing evidence</span>
          <strong>{summary.missingEvidenceItemCount}</strong>
          <small>{summary.missingRequirementCount} missing-document requirements listed</small>
        </div>
        <div>
          <span>Completeness</span>
          <strong>{summary.completenessPct}%</strong>
          <small>Non-missing evidence items ÷ total items</small>
        </div>
        <div>
          <span>Validation</span>
          <strong>{summary.validationIssues.length === 0 ? '0 issues' : `${summary.validationIssues.length} issues`}</strong>
          <small>Source URL, date, period, currency, classification and dossier-reference checks</small>
        </div>
      </div>

      <section
        className="economic-warning-panel"
        aria-labelledby="economic-warning-heading"
      >
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Missing-document warnings</p>
            <h3 id="economic-warning-heading">What is still missing before a claim becomes actual</h3>
          </div>
          <span className="mono-note">{summary.missingEvidenceItemCount} missing-evidence items</span>
        </div>
        <ul className="economic-warning-list">
          {summary.warnings.map((warning) => (
            <li key={warning.id} className="economic-missing-warning">
              <strong>{warning.id} · {warning.category}</strong>
              <span>{warning.missingEvidence.join(' · ')}</span>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="economic-category-section"
        aria-labelledby="economic-category-heading"
      >
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Category-level summaries</p>
            <h3 id="economic-category-heading">Evidence mix and completeness by economic category</h3>
          </div>
          <span className="mono-note">12 categories · local-only persistence not required</span>
        </div>
        <div className="economic-category-grid">
          {summary.categorySummaries.map((category) => (
            <article
              key={category.category}
              className="economic-category-card"
              data-economic-category={category.category}
            >
              <div className="economic-category-head">
                <strong>{category.category}</strong>
                <span>{category.completenessPct}% complete</span>
              </div>
              <div
                className="economic-completeness-bar"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={category.completenessPct}
                aria-label={`${category.category} evidence completeness`}
              >
                <span style={{ width: `${category.completenessPct}%` }} />
              </div>
              <dl className="economic-category-counts">
                <div><dt>Items</dt><dd>{category.itemCount}</dd></div>
                <div><dt>Verified</dt><dd>{category.verifiedFacts}</dd></div>
                <div><dt>Documentary</dt><dd>{category.documentaryEvidence}</dd></div>
                <div><dt>Forecast</dt><dd>{category.forecasts}</dd></div>
                <div><dt>Unverified</dt><dd>{category.unverifiedClaims}</dd></div>
                <div><dt>Missing</dt><dd>{category.missingEvidenceItems}</dd></div>
              </dl>
              <p className="fine-print">{category.warnings[0]}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        className="economic-register-section"
        aria-labelledby="economic-register-heading"
      >
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Evidence register view</p>
            <h3 id="economic-register-heading">Evidence items, financial values and cross-references</h3>
          </div>
          <span className="mono-note">
            Showing {filteredItems.length} of {summary.totalItems} items
          </span>
        </div>

        <div className="economic-register-filters">
          <label>
            <span>Category</span>
            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value as 'All' | EconomicImpactCategory)
              }
              aria-label="Filter evidence by category"
            >
              <option value="All">All 12 categories</option>
              {ECONOMIC_IMPACT_CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Evidence classification</span>
            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as 'All' | EconomicEvidenceType)
              }
              aria-label="Filter evidence by classification"
            >
              <option value="All">All six classifications</option>
              {ECONOMIC_EVIDENCE_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>
        </div>

        {summary.validationIssues.length > 0 ? (
          <div className="os-error economic-validation-error" role="alert">
            <strong>Evidence register validation issues</strong>
            <ul>
              {summary.validationIssues.map((issue) => <li key={issue}>{issue}</li>)}
            </ul>
          </div>
        ) : (
          <p className="os-status economic-validation-status" role="status">
            Validation: 0 issues · source URLs, trace IDs, dates, reporting periods, currencies,
            classifications and dossier references verified.
          </p>
        )}

        <div className="bp-table-wrap economic-register-table-wrap">
          <table className="economic-register-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Category</th>
                <th>Claim</th>
                <th>Classification</th>
                <th>Confidence</th>
                <th>Date &amp; period</th>
                <th>Financial value</th>
                <th>Source &amp; trace</th>
                <th>Dossier references</th>
                <th>Missing evidence</th>
                <th>Reviewer notes</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr
                  key={item.id}
                  className="economic-register-item"
                  data-economic-evidence={item.id}
                  data-economic-category={item.category}
                  data-economic-type={item.evidenceType}
                >
                  <td><strong>{item.id}</strong></td>
                  <td>{item.category}</td>
                  <td>{item.claim}</td>
                  <td>
                    <span className="evidence-badge" data-level={typeTone(item.evidenceType)}>
                      {item.evidenceType}
                    </span>
                    <span className="mono-note">{item.verificationStatus}</span>
                  </td>
                  <td>{item.confidence}</td>
                  <td>
                    {item.evidenceDate}
                    <br />
                    <span className="mono-note">{item.reportingPeriod}</span>
                  </td>
                  <td>
                    {item.financialValue ? (
                      <>
                        <strong>{formatEconomicMoney(item.financialValue)}</strong>
                        <br />
                        <span className="mono-note">{item.financialValue.basis}</span>
                        <br />
                        <span className="mono-note">
                          {formatCompactEconomicMoney(item.financialValue)}
                        </span>
                      </>
                    ) : (
                      <span className="mono-note">Not applicable</span>
                    )}
                  </td>
                  <td>
                    <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                      {item.source}
                    </a>
                    <br />
                    <span className="mono-note">Trace: {item.traceIds.join(' · ')}</span>
                    <br />
                    <span className="mono-note">{item.supportingDocumentReference}</span>
                  </td>
                  <td>
                    {item.dossierReferences.map((reference) => (
                      <button
                        key={reference}
                        type="button"
                        className="text-link economic-dossier-link"
                        onClick={() =>
                          document
                            .getElementById(`submission-chapter-${reference.split(' ')[1]}`)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }
                      >
                        {reference}
                      </button>
                    ))}
                  </td>
                  <td>
                    <ul>
                      {item.missingEvidence.map((entry) => (
                        <li key={entry}>{entry}</li>
                      ))}
                    </ul>
                  </td>
                  <td>{item.reviewerNotes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="fine-print">
          Currency normalization: model-derived values are USD; the £250,000 proposition remains
          GBP because no exchange rate is assumed. Actual, Projected and Estimated figures are
          never merged, and every financial claim traces to a source URL, register ID and dossier
          chapter.
        </p>
      </section>
    </section>
  );
};
