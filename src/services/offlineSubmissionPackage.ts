import {
  buildSubmissionChapters,
  SUBMISSION_CHAPTER_COUNT,
  VISA_PROFILE_COUNT,
} from '../data/submissionDossier';
import {
  STARTUP_VISA_PROFILES,
  VISA_VERIFICATION_DATE,
  type StartupVisaProfile,
} from '../data/startupVisaProfiles';
import {
  ECONOMIC_EVIDENCE_AS_OF,
  ECONOMIC_EVIDENCE_TYPES,
  ECONOMIC_IMPACT_CATEGORIES,
  ECONOMIC_IMPACT_EVIDENCE,
  formatCompactEconomicMoney,
  formatEconomicMoney,
  getEconomicImpactSummary,
  type EconomicImpactEvidenceItem,
} from '../data/economicImpactEvidence';
import {
  EVIDENCE_REGISTER,
  MISSING_INFORMATION_REGISTER,
  REFERENCES,
} from '../data/registers';
import type { ChapterBlock } from '../data/chapters/types';
import { runAllScenarios } from '../model/financialModel';
import {
  generateSubmissionPdf,
  type SubmissionPdfKind,
  type SubmissionPdfResult,
} from './submissionPdf';

export const OFFLINE_PACKAGE_VERSION = '1.0.0';
export const OFFLINE_PACKAGE_READY_DATE = '2026-12-22';

export interface SubmissionPackageFile {
  path: string;
  mediaType: string;
  description: string;
  bytes: Uint8Array;
  size: number;
  sha256: string;
}

export interface SubmissionPackageManifestFile {
  path: string;
  mediaType: string;
  description: string;
  size: number;
  sha256: string;
}

export interface SubmissionPackageManifest {
  packageName: string;
  packageVersion: string;
  generatedAt: string;
  asOf: string;
  documentTitle: string;
  documentLanguage: string;
  documentDirection: 'ltr';
  evidencePolicy: string;
  chapters: number;
  visaProfiles: number;
  economicEvidence: number;
  economicCategories: number;
  references: number;
  evidenceRegister: number;
  missingInformation: number;
  pdfCount: number;
  offlineHtmlFile: string;
  files: SubmissionPackageManifestFile[];
  verification: {
    checksumFile: string;
    verifyCommandUnix: string;
    verifyCommandMac: string;
    offlineOpen: string;
    note: string;
  };
}

export interface OfflineSubmissionPackage {
  generatedAt: string;
  stamp: string;
  htmlFileName: string;
  html: string;
  packageFileName: string;
  manifest: SubmissionPackageManifest;
  manifestJson: string;
  readme: string;
  sha256Sums: string;
  files: SubmissionPackageFile[];
  zip: Uint8Array;
  blob: Blob;
}

const encoder = new TextEncoder();

const stampFor = (generatedAt: string): string => {
  const date = new Date(generatedAt);
  return Number.isNaN(date.getTime()) ? generatedAt : date.toISOString().slice(0, 10);
};

const escapeHtml = (value: string | number): string =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const list = (items: string[]): string =>
  `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;

const table = (
  caption: string,
  headers: string[],
  rows: (string | number)[][],
  numericColumns: number[] = [],
  className = ''
): string => `
  <figure class="table-figure ${className}">
    <figcaption>${escapeHtml(caption)}</figcaption>
    <div class="table-scroll">
      <table>
        <thead><tr>${headers
          .map(
            (header, index) =>
              `<th${numericColumns.includes(index) ? ' class="numeric"' : ''}>${escapeHtml(header)}</th>`
          )
          .join('')}</tr></thead>
        <tbody>${rows
          .map(
            (row) =>
              `<tr>${row
                .map(
                  (cell, index) =>
                    `<td${numericColumns.includes(index) ? ' class="numeric"' : ''}>${escapeHtml(cell)}</td>`
                )
                .join('')}</tr>`
          )
          .join('')}</tbody>
      </table>
    </div>
  </figure>`;

const usdExact = (value: number): string =>
  `USD ${Math.round(value).toLocaleString('en-US')}`;

const statusTone = (status: string): string => {
  const normalized = status.toLowerCase();
  if (normalized.includes('verified')) return 'verified';
  if (normalized.includes('actual')) return 'actual';
  if (normalized.includes('projected') || normalized.includes('forecast')) return 'projected';
  if (normalized.includes('concept')) return 'concept';
  if (normalized.includes('missing')) return 'missing';
  return 'planned';
};

const economicTone = (item: EconomicImpactEvidenceItem): string => {
  switch (item.evidenceType) {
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

const badge = (label: string, tone: string): string =>
  `<span class="badge badge-${tone}">${escapeHtml(label)}</span>`;

const diagramSvg = (id: string, caption: string): string => {
  const boxes: Record<string, string[]> = {
    ecosystem_architecture: ['Identity & consent', 'AI intelligence', 'Participant products', 'Infrastructure'],
    tam_sam_som: ['TAM — macro context', 'SAM — contestable', 'SOM — Base Case capture'],
    ai_multi_model_routing: ['Query', 'Router', 'SLM / flash', 'Frontier model', 'RAG index', 'Response'],
    revenue_flywheel: ['Consumer Pro', 'B2B SaaS', 'API infrastructure', 'Creator marketplace', 'Ads & affiliate'],
    financial_trajectory: ['FY2027', 'EBITDA breakeven', 'FY2031', 'FY2037 scale'],
  };
  const items = boxes[id] ?? boxes.ecosystem_architecture;
  const boxWidth = Math.min(180, 720 / items.length - 12);
  const shapes = items
    .map((label, index) => {
      const x = 30 + index * (boxWidth + 12);
      return `<g><rect x="${x}" y="78" width="${boxWidth}" height="82" rx="12" class="diagram-box"/><text x="${x + boxWidth / 2}" y="124" text-anchor="middle" class="diagram-text">${escapeHtml(label)}</text></g>${
        index < items.length - 1
          ? `<path d="M${x + boxWidth + 2} 119 H${x + boxWidth + 10}" class="diagram-arrow"/>`
          : ''
      }`;
    })
    .join('');
  return `<figure class="diagram-figure"><svg viewBox="0 0 800 240" role="img" aria-label="${escapeHtml(caption)}"><title>${escapeHtml(caption)}</title>${shapes}</svg><figcaption>${escapeHtml(caption)} — conceptual inline diagram; evidence status remains labeled in the surrounding chapter.</figcaption></figure>`;
};

const renderBlocks = (blocks: ChapterBlock[]): string =>
  blocks
    .map((block) => {
      switch (block.type) {
        case 'paragraph':
          return `<p>${escapeHtml(block.text)}</p>`;
        case 'subheading':
          return `<h3>${escapeHtml(block.title)}</h3>`;
        case 'bullets':
          return list(block.items);
        case 'callout':
          return `<aside class="callout"><strong>${escapeHtml(block.title)}</strong><p>${escapeHtml(block.text)}</p></aside>`;
        case 'table':
          return table(
            block.caption,
            block.headers,
            block.rows.map((row) => row.map((cell) => String(cell))),
            block.numericColumns ?? []
          );
        case 'diagram':
          return diagramSvg(block.id, block.caption);
      }
    })
    .join('\n');

const financialChartSvg = (): string => {
  const base = runAllScenarios().base;
  const annual = base.annual;
  const series = [
    {
      label: 'Recognized revenue',
      color: '#ff9b52',
      values: annual.map((row) => row.recognizedRevenue),
    },
    {
      label: 'EBITDA',
      color: '#6fc7ff',
      values: annual.map((row) => row.ebitda),
    },
    {
      label: 'Ending cash',
      color: '#79e0d0',
      values: annual.map((row) => row.endingCash),
    },
  ];
  const width = 900;
  const height = 360;
  const left = 64;
  const right = 28;
  const top = 34;
  const bottom = 58;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const allValues = series.flatMap((item) => item.values);
  const maxAbs = Math.max(...allValues.map((value) => Math.abs(value)), 1);
  const xFor = (index: number) => left + (index / (annual.length - 1)) * plotWidth;
  const yFor = (value: number) => top + (1 - (value + maxAbs) / (maxAbs * 2)) * plotHeight;
  const zeroY = yFor(0);
  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((fraction) => {
      const y = top + fraction * plotHeight;
      return `<line x1="${left}" y1="${y}" x2="${width - right}" y2="${y}" class="chart-grid"/>`;
    })
    .join('');
  const yearLabels = annual
    .map((row, index) =>
      index % 2 === 0
        ? `<text x="${xFor(index)}" y="${height - 24}" text-anchor="middle" class="chart-label">${row.year}</text>`
        : ''
    )
    .join('');
  const lines = series
    .map(
      (item) =>
        `<polyline fill="none" stroke="${item.color}" stroke-width="3" points="${item.values
          .map((value, index) => `${xFor(index)},${yFor(value)}`)
          .join(' ')}"/>`
    )
    .join('');
  const legend = series
    .map(
      (item) =>
        `<span class="chart-legend-item"><span class="chart-swatch" style="background:${item.color}"></span>${escapeHtml(item.label)} — ${escapeHtml(formatCompactEconomicMoney({ amount: item.values[item.values.length - 1], currency: 'USD', basis: 'Projected' }))} by FY2037</span>`
    )
    .join('');
  return `<figure class="chart-figure" data-chart="financial-trajectory"><div class="chart-legend">${legend}</div><div class="table-scroll"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Base Case recognized revenue, EBITDA and ending cash, 2027 to 2037, projected in USD"><title>Base Case financial trajectory, 2027 to 2037</title><desc>Projected recognized revenue, EBITDA and ending cash in USD. These are model projections, not achieved results.</desc>${gridLines}<line x1="${left}" y1="${zeroY}" x2="${width - right}" y2="${zeroY}" class="chart-zero"/>${yearLabels}${lines}<text x="${left}" y="20" class="chart-label">USD · Base Case projection</text></svg></div><figcaption>Base Case financial trajectory, 2027–2037, in USD. Projected only — not actual results. Recognized revenue, EBITDA and ending cash stay separate from Exit ARR, bookings and cash receipts.</figcaption></figure>`;
};

const renderFinancialSection = (): string => {
  const scenarios = runAllScenarios();
  const base = scenarios.base;
  const annualRows = base.annual.map((row) => [
    String(row.year),
    row.endingMau.toLocaleString('en-US'),
    usdExact(row.revConsumerPro),
    usdExact(row.revB2bSaas),
    usdExact(row.revApiInfra),
    usdExact(row.revCreatorMarketplace),
    usdExact(row.revAdsSponsorsAffiliate),
    usdExact(row.recognizedRevenue),
    usdExact(row.exitArr),
    usdExact(row.ebitda),
    usdExact(row.endingCash),
  ]);
  const scenarioRows = (['conservative', 'base', 'aggressive'] as const).map((key) => {
    const out = scenarios[key];
    return [
      out.assumptions.label,
      usdExact(out.annual[4].recognizedRevenue),
      usdExact(out.annual[4].exitArr),
      usdExact(out.annual[10].recognizedRevenue),
      out.ebitdaBreakevenYear ? `FY ${out.ebitdaBreakevenYear}` : 'Not in horizon',
      usdExact(out.peakCumulativeNegativeFcf),
    ];
  });
  return `
  <section id="financial-model" class="doc-section" aria-labelledby="financial-model-heading">
    <div class="section-head">
      <div><p class="eyebrow">Financial model and projections</p><h2 id="financial-model-heading">Projected financial trajectory and reconciliation</h2></div>
      <span class="meta-note">USD · Base Case preserved · projections only</span>
    </div>
    <p class="notice">These financial figures come from the single financial model and remain projections. No actual revenue, users, funding or cash balance is claimed. USD is retained; the £250,000 proposition is kept separately in GBP.</p>
    ${financialChartSvg()}
    ${table(
      'Table F.1 — Scenario comparison: 2031 and 2037 projections',
      ['Scenario', '2031 recognized revenue', '2031 Exit ARR', '2037 recognized revenue', 'EBITDA breakeven', 'Peak cumulative negative FCF'],
      scenarioRows,
      [1, 2, 3, 5]
    )}
    ${table(
      'Table F.2 — Base Case annual projection, 2027–2037',
      ['Year', 'Ending MAU', 'Consumer Pro', 'B2B SaaS', 'API infra', 'Creator marketplace', 'Ads/sponsors/affiliate', 'Recognized revenue', 'Exit ARR', 'EBITDA', 'Ending cash'],
      annualRows,
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    )}
    <p class="fine-print">Model outputs are linked to the Financial Model source and the evidence register; no new financial assumptions are introduced by this export.</p>
  </section>`;
};

const renderEconomicRegister = (): string => {
  const summary = getEconomicImpactSummary();
  const rows = ECONOMIC_IMPACT_EVIDENCE.map(
    (item) => `
      <tr class="economic-register-item" data-economic-evidence="${escapeHtml(item.id)}" data-economic-category="${escapeHtml(item.category)}" data-economic-type="${escapeHtml(item.evidenceType)}">
        <td><strong>${escapeHtml(item.id)}</strong></td>
        <td>${escapeHtml(item.category)}</td>
        <td>${escapeHtml(item.claim)}</td>
        <td>${badge(item.evidenceType, economicTone(item))}<span class="mono-note">${escapeHtml(item.verificationStatus)}</span></td>
        <td>${escapeHtml(item.confidence)}</td>
        <td>${escapeHtml(item.evidenceDate)}<br /><span class="mono-note">${escapeHtml(item.reportingPeriod)}</span></td>
        <td>${item.financialValue ? `<strong>${escapeHtml(formatEconomicMoney(item.financialValue))}</strong><br /><span class="mono-note">${escapeHtml(item.financialValue.basis)}</span><br /><span class="mono-note">${escapeHtml(formatCompactEconomicMoney(item.financialValue))}</span>` : '<span class="mono-note">Not applicable</span>'}</td>
        <td><a href="${escapeHtml(item.sourceUrl)}" rel="noreferrer">${escapeHtml(item.source)}</a><br /><span class="mono-note">Trace: ${escapeHtml(item.traceIds.join(' · '))}</span><br /><span class="mono-note">${escapeHtml(item.supportingDocumentReference)}</span></td>
        <td>${escapeHtml(item.dossierReferences.join(' · '))}</td>
        <td>${list(item.missingEvidence)}</td>
        <td>${escapeHtml(item.reviewerNotes)}</td>
      </tr>`
  ).join('');
  const categories = summary.categorySummaries
    .map(
      (category) => `
      <article class="economic-category-card" data-economic-category="${escapeHtml(category.category)}">
        <div class="economic-category-head"><strong>${escapeHtml(category.category)}</strong><span>${category.completenessPct}% complete</span></div>
        <div class="economic-completeness-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${category.completenessPct}" aria-label="${escapeHtml(category.category)} evidence completeness"><span style="width:${category.completenessPct}%"></span></div>
        <dl class="economic-category-counts"><div><dt>Items</dt><dd>${category.itemCount}</dd></div><div><dt>Verified</dt><dd>${category.verifiedFacts}</dd></div><div><dt>Documentary</dt><dd>${category.documentaryEvidence}</dd></div><div><dt>Forecast</dt><dd>${category.forecasts}</dd></div><div><dt>Unverified</dt><dd>${category.unverifiedClaims}</dd></div><div><dt>Missing</dt><dd>${category.missingEvidenceItems}</dd></div></dl>
        <p class="fine-print">${escapeHtml(category.warnings[0] ?? '')}</p>
      </article>`
    )
    .join('');
  const warnings = summary.warnings
    .map(
      (warning) =>
        `<li class="economic-missing-warning"><strong>${escapeHtml(warning.id)} · ${escapeHtml(warning.category)}</strong><span>${escapeHtml(warning.missingEvidence.join(' · '))}</span></li>`
    )
    .join('');
  return `
  <section id="economic-impact-register" class="doc-section" aria-labelledby="economic-impact-heading">
    <div class="section-head">
      <div><p class="eyebrow">Economic impact evidence register</p><h2 id="economic-impact-heading">Every economic claim, classified and traced</h2></div>
      <span class="meta-note">As of ${ECONOMIC_EVIDENCE_AS_OF}</span>
    </div>
    <p class="notice">Verified facts, documentary evidence, founder declarations, forecasts and assumptions, unverified claims and missing evidence are separated. Actual verified AIGAMERIA contribution is currently zero; no projection is presented as achieved.</p>
    <div class="overview-grid" aria-label="Economic impact evidence overview">
      <div><span>Evidence items</span><strong>${summary.totalItems}</strong><small>${summary.coveredCategories}/${summary.categoryCount} categories covered</small></div>
      <div><span>Actual verified contribution</span><strong>${summary.actualVerifiedContributionCount}</strong><small>No actual revenue, wages, tax, partnership or investment verified</small></div>
      <div><span>Financial claims traced</span><strong>${summary.financialValueCount}</strong><small>Actual ${summary.financialValuesByBasis.Actual} · Projected ${summary.financialValuesByBasis.Projected} · Estimated ${summary.financialValuesByBasis.Estimated}</small></div>
      <div><span>Missing evidence</span><strong>${summary.missingEvidenceItemCount}</strong><small>${summary.missingRequirementCount} missing-document requirements listed</small></div>
      <div><span>Completeness</span><strong>${summary.completenessPct}%</strong><small>Non-missing evidence items ÷ total items</small></div>
      <div><span>Validation</span><strong>${summary.validationIssues.length === 0 ? '0 issues' : `${summary.validationIssues.length} issues`}</strong><small>Source URL, date, period, currency, classification and dossier-reference checks</small></div>
    </div>
    <section class="sub-panel" aria-labelledby="economic-warning-heading">
      <div class="section-head"><div><p class="eyebrow">Missing-document warnings</p><h3 id="economic-warning-heading">What is still missing before a claim becomes actual</h3></div><span class="meta-note">${summary.missingEvidenceItemCount} missing-evidence items</span></div>
      <ul class="warning-list">${warnings}</ul>
    </section>
    <section class="sub-panel" aria-labelledby="economic-category-heading">
      <div class="section-head"><div><p class="eyebrow">Category-level summaries</p><h3 id="economic-category-heading">Evidence mix and completeness by economic category</h3></div><span class="meta-note">12 categories</span></div>
      <div class="category-grid">${categories}</div>
    </section>
    <section class="sub-panel" aria-labelledby="economic-register-heading">
      <div class="section-head"><div><p class="eyebrow">Evidence register view</p><h3 id="economic-register-heading">Evidence items, financial values and cross-references</h3></div><span class="meta-note">${ECONOMIC_IMPACT_EVIDENCE.length} of ${summary.totalItems} items</span></div>
      <div class="table-scroll economic-register-table-wrap">
        <table class="economic-register-table">
          <thead><tr><th>ID</th><th>Category</th><th>Claim</th><th>Classification</th><th>Confidence</th><th>Date &amp; period</th><th>Financial value</th><th>Source &amp; trace</th><th>Dossier references</th><th>Missing evidence</th><th>Reviewer notes</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="fine-print">Currency normalization: model-derived values are USD; the £250,000 proposition remains GBP because no exchange rate is assumed. Actual, Projected and Estimated figures are never merged.</p>
    </section>
  </section>`;
};

const renderVisaProfile = (profile: StartupVisaProfile): string => `
  <details class="visa-profile" id="visa-${escapeHtml(profile.id)}" data-visa-profile="${escapeHtml(profile.id)}" open>
    <summary><span class="visa-country">${escapeHtml(profile.country)}</span><strong>${escapeHtml(profile.programName)}</strong><span class="badge badge-${profile.readinessStatus === 'Program paused' ? 'missing' : 'projected'}">${escapeHtml(profile.readinessStatus)}</span></summary>
    <div class="visa-profile-body">
      <p><strong>Authority:</strong> ${escapeHtml(profile.authority)}</p>
      <p><strong>Route type:</strong> ${escapeHtml(profile.routeType)} · <strong>Availability:</strong> ${escapeHtml(profile.availability)} · <strong>Last verified:</strong> ${escapeHtml(profile.lastVerified)}</p>
      <p><strong>Application availability:</strong> ${escapeHtml(profile.applicationAvailability)}</p>
      <p><strong>Program status:</strong> ${escapeHtml(profile.programStatus)}</p>
      ${profile.sourceUpdated ? `<p><strong>Official page last updated:</strong> ${escapeHtml(profile.sourceUpdated)}</p>` : ''}
      <p><strong>Official sources:</strong> ${profile.officialUrls.map((url) => `<a href="${escapeHtml(url)}" rel="noreferrer">${escapeHtml(url)}</a>`).join(' · ')}</p>
      <div class="grid-2">
        <div><span class="label">Official requirements</span>${list(profile.officialRequirements)}</div>
        <div><span class="label">Program-specific requirements</span>${list(profile.programSpecificRequirements)}</div>
        <div><span class="label">AIGAMERIA evidence</span>${list(profile.aigameriaEvidence)}</div>
        <div><span class="label">Missing requirements</span>${list(profile.missingRequirements)}</div>
        <div><span class="label">Government fees</span>${list(profile.governmentFees)}</div>
        <div><span class="label">Processing times</span>${list(profile.processingTimes)}</div>
        <div><span class="label">Required evidence</span>${list(profile.requiredEvidence)}</div>
        <div><span class="label">Alternative routes</span>${list(profile.alternativeRoutes)}</div>
        <div><span class="label">Financial requirements</span>${list(profile.financialRequirements)}</div>
        <div><span class="label">Innovation criteria</span>${list(profile.innovationCriteria)}</div>
        <div><span class="label">Incorporation requirements</span>${list(profile.incorporationRequirements)}</div>
        <div><span class="label">Economic contribution</span>${list(profile.economicContribution)}</div>
        <div><span class="label">Application documents</span>${list(profile.applicationDocuments)}</div>
        <div><span class="label">Business plan</span>${list(profile.businessPlanComponents)}</div>
      </div>
      <p><strong>Assessment:</strong> ${escapeHtml(profile.assessment)}</p>
      <p class="fine-print">${escapeHtml(profile.disclaimer)}</p>
    </div>
  </details>`;

const renderVisaProfiles = (): string => `
  <section id="visa-profiles" class="doc-section" aria-labelledby="visa-profiles-heading">
    <div class="section-head">
      <div><p class="eyebrow">Startup visa and immigration intelligence</p><h2 id="visa-profiles-heading">Six official-source country profiles</h2></div>
      <span class="meta-note">Last verified ${VISA_VERIFICATION_DATE} · ${VISA_PROFILE_COUNT} profiles</span>
    </div>
    <p class="notice">These profiles are planning and readiness research, not legal or immigration advice. Program status, fees, funds thresholds and processing times change; verify every official source before acting. No eligibility or approval outcome is claimed.</p>
    <div class="visa-list">${STARTUP_VISA_PROFILES.map(renderVisaProfile).join('\n')}</div>
  </section>`;

const renderReferences = (): string => `
  <section id="references" class="doc-section" aria-labelledby="references-heading">
    <div class="section-head">
      <div><p class="eyebrow">Evidence and references index</p><h2 id="references-heading">Sources, citations, missing information and data custody</h2></div>
      <span class="meta-note">${REFERENCES.length} references · ${EVIDENCE_REGISTER.length} evidence entries · ${MISSING_INFORMATION_REGISTER.length} missing items</span>
    </div>
    <p class="notice">This index separates third-party market evidence, official immigration sources, financial-model evidence and missing information. It does not create evidence, legal approval or partnerships that do not exist.</p>
    <h3>Market, industry and regulatory references</h3>
    ${table(
      'Table R.1 — Market, industry and regulatory references',
      ['ID', 'Title', 'Publisher', 'Date', 'Type', 'URL', 'Key metric'],
      REFERENCES.map((reference) => [
        reference.id,
        reference.title,
        reference.publisher,
        reference.date,
        reference.dataType,
        reference.url,
        reference.keyMetricCited,
      ])
    )}
    <h3>Evidence and assumptions register</h3>
    ${table(
      'Table R.2 — Evidence and assumptions register',
      ['ID', 'Domain', 'Status', 'Claim', 'Source', 'Date', 'Plan section'],
      EVIDENCE_REGISTER.map((evidence) => [
        evidence.id,
        evidence.domain,
        evidence.status,
        evidence.claim,
        evidence.source,
        evidence.publicationDate,
        evidence.planSection,
      ])
    )}
    <h3>Missing information register</h3>
    ${table(
      'Table R.3 — Missing information and requested artifacts',
      ['ID', 'Category', 'Requested artifact', 'Audit observation', 'Business impact', 'Priority', 'Owner'],
      MISSING_INFORMATION_REGISTER.map((item) => [
        item.id,
        item.category,
        item.requestedArtifact,
        item.auditObservation,
        item.businessImpact,
        item.priority,
        item.ownerToResolve,
      ])
    )}
  </section>`;

const standaloneCss = `
:root{color-scheme:dark;--bg:#050914;--panel:rgba(11,19,38,.88);--panel-2:rgba(6,13,27,.72);--text:#f0f5ff;--muted:#9aa9c4;--line:rgba(148,180,255,.18);--orange:#ffb15c;--blue:#6fc7ff;--green:#5fe0a0;--red:#ff9d9d;--font:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:radial-gradient(circle at 18% 0%,rgba(255,138,42,.12),transparent 38%),radial-gradient(circle at 82% 12%,rgba(111,199,255,.10),transparent 36%),var(--bg);color:var(--text);font-family:var(--font);line-height:1.55;overflow-wrap:anywhere}
a{color:var(--blue);text-decoration:underline;text-underline-offset:2px}
.doc-shell{display:grid;grid-template-columns:260px minmax(0,1fr);gap:26px;max-width:1440px;margin:0 auto;padding:24px}
.toc{position:sticky;top:16px;align-self:start;max-height:calc(100vh - 32px);overflow:auto;padding:14px;border:1px solid var(--line);border-radius:18px;background:var(--panel);backdrop-filter:blur(16px)}
.toc h2{margin:0 0 8px;font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;color:var(--orange)}
.toc ol{margin:0;padding:0;list-style:none;display:grid;gap:3px}
.toc a{display:block;padding:6px 8px;border-radius:8px;color:var(--muted);text-decoration:none;font-size:.74rem}
.toc a:hover,.toc a:focus{background:rgba(111,199,255,.10);color:var(--text)}
.toc .toc-extra{margin-top:10px;border-top:1px solid var(--line);padding-top:10px}
.doc-main{min-width:0}
.cover{padding:34px;border:1px solid var(--line);border-radius:26px;background:linear-gradient(145deg,rgba(11,19,38,.92),rgba(5,10,20,.84));box-shadow:0 24px 80px rgba(0,0,0,.35)}
.eyebrow{font-family:var(--mono);font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:var(--orange);margin:0 0 6px}
.cover h1{margin:0;font-size:clamp(2rem,5vw,3.6rem);line-height:1.03;letter-spacing:-.04em}
.cover .lede{max-width:780px;color:var(--muted);font-size:1rem;margin:16px 0 0}
.meta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:20px}
.meta-grid>div,.overview-grid>div,.economic-category-card{padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--panel-2)}
.meta-grid span,.overview-grid span,.economic-category-counts dt,.label{display:block;font-family:var(--mono);font-size:.55rem;letter-spacing:.08em;text-transform:uppercase;color:var(--orange)}
.meta-grid strong,.overview-grid strong{display:block;margin-top:4px;font-size:1rem}
.meta-grid small,.overview-grid small{display:block;margin-top:3px;color:var(--muted);font-size:.7rem}
.doc-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.button{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:9px 14px;border:1px solid var(--line);border-radius:999px;background:rgba(111,199,255,.08);color:var(--text);font:inherit;font-size:.78rem;font-weight:650;cursor:pointer}
.button-warm{background:linear-gradient(135deg,#ffb15c,#ff8a2a);color:#170b02;border-color:transparent}
.doc-section,.chapter,.visa-profile{margin-top:22px;padding:24px;border:1px solid var(--line);border-radius:22px;background:var(--panel)}
.section-head{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px}
.section-head h2,.section-head h3{margin:0;line-height:1.15}
.meta-note{font-family:var(--mono);font-size:.62rem;color:var(--orange);white-space:normal}
.notice{padding:12px 14px;border:1px solid rgba(255,177,92,.28);border-radius:12px;background:rgba(255,177,92,.06);color:var(--text);font-size:.82rem}
.fine-print{color:var(--muted);font-size:.72rem}
.chapter-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px}
.chapter-number{font-family:var(--mono);font-size:.62rem;color:var(--orange);text-transform:uppercase;letter-spacing:.08em}
.chapter-part{font-family:var(--mono);font-size:.58rem;color:var(--muted);text-transform:uppercase;letter-spacing:.06em}
.badge{display:inline-flex;align-items:center;padding:4px 9px;border:1px solid var(--line);border-radius:999px;font-family:var(--mono);font-size:.55rem;font-weight:650;letter-spacing:.07em;text-transform:uppercase;white-space:normal}
.badge-verified{color:var(--green);border-color:rgba(95,224,160,.35);background:rgba(95,224,160,.07)}
.badge-projected{color:var(--orange);border-color:rgba(255,177,92,.35);background:rgba(255,177,92,.07)}
.badge-planned{color:var(--blue);border-color:rgba(111,199,255,.35);background:rgba(111,199,255,.07)}
.badge-concept{color:#c9bcff;border-color:rgba(160,140,255,.35);background:rgba(160,140,255,.07)}
.badge-actual{color:#f2c36b;border-color:rgba(242,195,107,.35);background:rgba(242,195,107,.07)}
.badge-unverified{color:#ffb3a7;border-color:rgba(255,140,120,.35);background:rgba(255,140,120,.07)}
.badge-missing{color:var(--red);border-color:rgba(255,120,120,.38);background:rgba(255,120,120,.07)}
.callout{padding:13px 14px;border:1px solid var(--line);border-radius:13px;background:rgba(111,199,255,.05)}
.callout strong{display:block;margin-bottom:4px}
.table-figure{margin:16px 0}
.table-figure figcaption{font-family:var(--mono);font-size:.62rem;letter-spacing:.06em;text-transform:uppercase;color:var(--orange);margin-bottom:6px}
.table-scroll{width:100%;overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:rgba(5,10,20,.4)}
table{width:100%;border-collapse:collapse;font-size:.72rem}
th,td{padding:9px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{font-family:var(--mono);font-size:.55rem;letter-spacing:.08em;text-transform:uppercase;color:var(--orange);white-space:nowrap}
td.numeric,th.numeric{text-align:right;white-space:nowrap}
tr{break-inside:avoid}
.economic-register-table{min-width:1500px}
.economic-register-table ul{margin:0;padding-left:16px;display:grid;gap:4px}
.mono-note{display:block;margin-top:4px;font-family:var(--mono);font-size:.58rem;color:var(--muted);white-space:normal}
.overview-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
.sub-panel{margin-top:18px}
.warning-list{display:grid;gap:8px;margin:12px 0 0;padding:0;list-style:none}
.economic-missing-warning{display:grid;gap:4px;padding:10px 12px;border:1px solid rgba(255,120,120,.28);border-radius:11px;background:rgba(255,120,120,.045)}
.economic-missing-warning strong{font-size:.72rem;color:#ffb3a7}
.economic-missing-warning span{font-size:.7rem;color:var(--muted)}
.category-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
.economic-category-head{display:flex;justify-content:space-between;gap:8px}
.economic-category-head span{font-family:var(--mono);font-size:.56rem;color:var(--orange);white-space:nowrap}
.economic-completeness-bar{height:6px;overflow:hidden;border:1px solid var(--line);border-radius:999px;background:rgba(255,255,255,.04);margin-top:8px}
.economic-completeness-bar span{display:block;height:100%;background:linear-gradient(90deg,rgba(255,138,42,.78),rgba(111,199,255,.75))}
.economic-category-counts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0 0}
.economic-category-counts>div{padding:6px;border:1px solid var(--line);border-radius:8px;background:rgba(5,10,20,.42)}
.economic-category-counts dd{margin:3px 0 0;font-size:.74rem}
.chart-figure{margin:16px 0}
.chart-legend{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:8px;font-size:.7rem;color:var(--muted)}
.chart-legend-item{display:inline-flex;align-items:center;gap:6px}
.chart-swatch{width:10px;height:10px;border-radius:3px;display:inline-block}
.chart-grid{stroke:rgba(148,180,255,.14);stroke-width:1}
.chart-zero{stroke:rgba(148,180,255,.35);stroke-width:1}
.chart-label{fill:#9aa9c4;font-family:var(--mono);font-size:12px}
.diagram-figure{margin:16px 0}
.diagram-figure svg{width:100%;height:auto;border:1px solid var(--line);border-radius:12px;background:rgba(5,10,20,.4)}
.diagram-box{fill:rgba(111,199,255,.08);stroke:rgba(111,199,255,.35)}
.diagram-text{fill:#f0f5ff;font-family:var(--font);font-size:15px}
.diagram-arrow{stroke:#ffb15c;stroke-width:3}
.diagram-figure figcaption{font-size:.72rem;color:var(--muted);margin-top:6px}
.visa-list{display:grid;gap:12px;margin-top:12px}
.visa-profile summary{display:flex;flex-wrap:wrap;align-items:center;gap:10px;cursor:pointer;font-weight:650}
.visa-country{font-family:var(--mono);font-size:.62rem;color:var(--orange);text-transform:uppercase;letter-spacing:.08em}
.visa-profile-body{margin-top:10px}
.visa-profile-body>p{margin:9px 0 0;font-size:.76rem;color:var(--muted)}
.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
.grid-2>div{padding:11px;border:1px solid var(--line);border-radius:11px;background:rgba(6,13,27,.42)}
.grid-2 ul{margin:7px 0 0;padding-left:16px;font-size:.7rem;color:var(--muted);display:grid;gap:4px}
.doc-footer{margin:26px 0 0;padding:24px;border:1px solid var(--line);border-radius:22px;background:var(--panel)}
[dir="rtl"] body{text-align:right}
[dir="rtl"] th,[dir="rtl"] td{text-align:right}
[dir="rtl"] td.numeric,[dir="rtl"] th.numeric{text-align:left}
[dir="rtl"] .toc{border-right:0}
@media(max-width:960px){.doc-shell{display:block;padding:14px}.toc{position:static;max-height:none;margin-bottom:16px}.overview-grid,.category-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:680px){.overview-grid,.category-grid,.grid-2{grid-template-columns:minmax(0,1fr)}.cover,.doc-section,.chapter,.visa-profile{padding:16px;border-radius:16px}.doc-actions .button{width:100%;justify-content:center}}
@page{size:A4;margin:16mm 14mm}
@media print{html,body{background:#fff;color:#111}body{font-size:10pt;line-height:1.45}.doc-shell{display:block;max-width:none;padding:0}.toc,.doc-actions{display:none!important}.cover,.doc-section,.chapter,.visa-profile,.doc-footer{margin:0;padding:0;border:0;border-radius:0;background:#fff;box-shadow:none}.cover{min-height:240mm;display:flex;flex-direction:column;justify-content:center;break-after:page}.doc-section,.chapter{break-before:page}.doc-section h2,.chapter h2,.visa-profile summary{break-after:avoid}.table-scroll{overflow:visible;border:1px solid #bbb;background:#fff}.economic-register-table{min-width:0;font-size:7pt}table{font-size:8pt}th,td{border-bottom:1px solid #ccc;color:#111}th{color:#7a3d05}.badge{border:1px solid #999;color:#111;background:#fff}.notice,.callout,.economic-missing-warning,.economic-category-card,.overview-grid>div,.meta-grid>div,.grid-2>div{background:#fff;border-color:#bbb;color:#111}.mono-note,.fine-print,.visa-profile-body>p,td{color:#333}.chart-figure svg,.diagram-figure svg{background:#fff;border-color:#bbb}.chart-label{fill:#333}.diagram-text{fill:#111}.diagram-box{fill:#fff;stroke:#555}.chart-grid{stroke:#ddd}.chart-zero{stroke:#999}a{color:#0b4f8a}.visa-profile summary{display:block}.visa-profile-body{display:block!important}}
`;

const inlineScript = `
(function(){
  var button=document.getElementById('print-dossier');
  if(button){button.addEventListener('click',function(){window.print();});}
  var links=Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  var sections=links.map(function(link){return document.getElementById(link.getAttribute('href').slice(1));}).filter(Boolean);
  if('IntersectionObserver' in window && sections.length){
    var observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          links.forEach(function(link){link.classList.toggle('is-active',link.getAttribute('href')==='#'+entry.target.id);});
        }
      });
    },{rootMargin:'-20% 0px -70% 0px',threshold:0.1});
    sections.forEach(function(section){observer.observe(section);});
  }
})();
`;

const renderToc = (): string => {
  const chapters = buildSubmissionChapters();
  return `<nav class="toc" aria-label="Table of contents">
    <h2>Document contents</h2>
    <ol>
      <li><a href="#cover">Cover and document control</a></li>
      <li><a href="#economic-impact-register">Economic impact evidence register</a></li>
      <li><a href="#financial-model">Financial model and projections</a></li>
      ${chapters
        .map(
          (chapter) =>
            `<li><a href="#chapter-${chapter.number}">${chapter.number}. ${escapeHtml(chapter.title)}</a></li>`
        )
        .join('')}
      <li><a href="#visa-profiles">Startup visa profiles (6 countries)</a></li>
      <li><a href="#references">References and evidence index</a></li>
    </ol>
    <div class="toc-extra">
      <h2>Document control</h2>
      <p class="fine-print">${SUBMISSION_CHAPTER_COUNT} chapters · ${VISA_PROFILE_COUNT} visa profiles · ${ECONOMIC_IMPACT_EVIDENCE.length} economic evidence items · ${ECONOMIC_IMPACT_CATEGORIES.length} evidence categories.</p>
    </div>
  </nav>`;
};

export function buildStandaloneSubmissionHtml(
  generatedAt = new Date().toISOString()
): string {
  const chapters = buildSubmissionChapters();
  const summary = getEconomicImpactSummary();
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="generator" content="AIGAMERIA Offline Submission Exporter ${OFFLINE_PACKAGE_VERSION}">
  <meta name="description" content="AIGAMERIA Global Business Plan — self-contained 22-chapter submission dossier with visa profiles, economic impact evidence register, financial projections and references.">
  <meta name="author" content="AIGAMERIA">
  <meta name="dcterms.created" content="${escapeHtml(generatedAt)}">
  <title>AIGAMERIA Global Business Plan — Offline Submission Dossier</title>
  <style>${standaloneCss}</style>
</head>
<body>
  <div class="doc-shell">
    ${renderToc()}
    <main class="doc-main">
      <header id="cover" class="cover">
        <p class="eyebrow">AIGAMERIA · Global Business Plan 2027–2037</p>
        <h1>Offline Submission Dossier</h1>
        <p class="lede">A self-contained 22-chapter business and immigration submission package for incubators, accelerators, venture funds, angel investors, startup-visa programmes and government innovation institutions. No network access is required to read this document.</p>
        <div class="meta-grid">
          <div><span>Chapters</span><strong>${chapters.length}</strong><small>All 22 chapters included</small></div>
          <div><span>Visa profiles</span><strong>${STARTUP_VISA_PROFILES.length}</strong><small>Official sources · last verified ${VISA_VERIFICATION_DATE}</small></div>
          <div><span>Economic evidence</span><strong>${ECONOMIC_IMPACT_EVIDENCE.length}</strong><small>${summary.coveredCategories}/${summary.categoryCount} categories · actual verified contribution ${summary.actualVerifiedContributionCount}</small></div>
          <div><span>Missing evidence</span><strong>${summary.missingEvidenceItemCount}</strong><small>${summary.missingRequirementCount} missing-document requirements</small></div>
          <div><span>Financial values</span><strong>${summary.financialValueCount}</strong><small>USD ${summary.financialValuesByBasis.Projected + summary.financialValuesByBasis.Estimated} separated · GBP retained separately</small></div>
          <div><span>Generated</span><strong>${escapeHtml(generatedAt)}</strong><small>Economic evidence as of ${ECONOMIC_EVIDENCE_AS_OF} · Package ${OFFLINE_PACKAGE_VERSION}</small></div>
        </div>
        <div class="doc-actions">
          <button type="button" class="button button-warm" id="print-dossier">Print / Save as PDF</button>
          <a class="button" href="#economic-impact-register">Economic evidence register</a>
          <a class="button" href="#visa-profiles">Visa profiles</a>
          <a class="button" href="#references">References</a>
        </div>
        <p class="notice">Evidence discipline: VERIFIED, DOCUMENTARY, FOUNDER-DECLARED, FORECAST, UNVERIFIED and MISSING are distinct classifications. No actual revenue, users, funding, employees, tax payments, partners or legal approvals are claimed unless verified. All forward figures are projections.</p>
      </header>

      ${renderEconomicRegister()}
      ${renderFinancialSection()}

      ${chapters
        .map(
          (chapter) => `
        <article class="chapter" id="chapter-${chapter.number}" data-chapter="${chapter.number}">
          <div class="chapter-meta"><span class="chapter-number">Chapter ${chapter.number}</span><span class="chapter-part">${escapeHtml(chapter.part)}</span>${badge(chapter.evidenceClassification, statusTone(chapter.evidenceClassification))}</div>
          <h2>${escapeHtml(chapter.title)}</h2>
          <p class="lede">${escapeHtml(chapter.summary)}</p>
          ${chapter.sourceChapters.length ? `<p class="fine-print">Source chapters: ${escapeHtml(chapter.sourceChapters.join(', '))}</p>` : ''}
          ${renderBlocks(chapter.blocks)}
        </article>`
        )
        .join('\n')}

      ${renderVisaProfiles()}
      ${renderReferences()}

      <footer class="doc-footer">
        <p class="eyebrow">Submission dossier end</p>
        <h2>AIGAMERIA Global Business Plan 2027–2037</h2>
        <p>22 chapters · 48 source chapters · 6 country visa profiles · 30 economic evidence items across 12 categories · £250,000 milestone-gated ask. Evidence labels remain attached throughout; no legal, immigration or investment approval is claimed.</p>
        <p class="fine-print">Self-contained export generated ${escapeHtml(generatedAt)}. No external scripts, stylesheets, fonts or network access are required to read this package.</p>
      </footer>
    </main>
  </div>
  <script>${inlineScript}</script>
</body>
</html>`;
}

const sha256Hex = async (data: Uint8Array): Promise<string> => {
  const buffer = data.buffer.slice(
    data.byteOffset,
    data.byteOffset + data.byteLength
  ) as ArrayBuffer;
  const digest = await globalThis.crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (bytes: Uint8Array): number => {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const zipStoreFiles = (
  files: { path: string; bytes: Uint8Array }[]
): Uint8Array => {
  const localChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  const dosTime = 0;
  const dosDate = 0x21;
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.path);
    const data = file.bytes;
    const crc = crc32(data);
    const size = data.byteLength;

    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, 0, true);
    local.set(name, 30);
    localChunks.push(local, data);

    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, name.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(name, 46);
    centralChunks.push(central);

    offset += local.byteLength + size;
  }
  const centralOffset = offset;
  const centralSize = centralChunks.reduce(
    (sum, chunk) => sum + chunk.byteLength,
    0
  );
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, centralOffset, true);
  ev.setUint16(20, 0, true);

  const output = new Uint8Array(centralOffset + centralSize + end.byteLength);
  let cursor = 0;
  for (const chunk of localChunks) {
    output.set(chunk, cursor);
    cursor += chunk.byteLength;
  }
  for (const chunk of centralChunks) {
    output.set(chunk, cursor);
    cursor += chunk.byteLength;
  }
  output.set(end, cursor);
  return output;
};

const buildEvidenceIndexJson = (generatedAt: string): string => {
  const summary = getEconomicImpactSummary();
  return JSON.stringify(
    {
      generatedAt,
      economicEvidenceAsOf: ECONOMIC_EVIDENCE_AS_OF,
      visaVerificationDate: VISA_VERIFICATION_DATE,
      summary: {
        chapters: SUBMISSION_CHAPTER_COUNT,
        visaProfiles: VISA_PROFILE_COUNT,
        economicEvidenceItems: ECONOMIC_IMPACT_EVIDENCE.length,
        economicCategories: ECONOMIC_IMPACT_CATEGORIES.length,
        economicEvidenceTypes: ECONOMIC_EVIDENCE_TYPES,
        actualVerifiedContribution: summary.actualVerifiedContributionCount,
        missingEvidenceItems: summary.missingEvidenceItemCount,
        missingRequirementCount: summary.missingRequirementCount,
        financialValueCount: summary.financialValueCount,
        financialValuesByBasis: summary.financialValuesByBasis,
        completenessPct: summary.completenessPct,
        validationIssues: summary.validationIssues,
      },
      references: REFERENCES,
      evidenceRegister: EVIDENCE_REGISTER,
      missingInformation: MISSING_INFORMATION_REGISTER,
      economicRegister: ECONOMIC_IMPACT_EVIDENCE,
      visaProfiles: STARTUP_VISA_PROFILES.map((profile) => ({
        id: profile.id,
        country: profile.country,
        programName: profile.programName,
        availability: profile.availability,
        programStatus: profile.programStatus,
        applicationAvailability: profile.applicationAvailability,
        officialUrls: profile.officialUrls,
        lastVerified: profile.lastVerified,
        sourceUpdated: profile.sourceUpdated ?? null,
      })),
    },
    null,
    2
  );
};

const readmeFor = (
  generatedAt: string,
  stamp: string,
  htmlFileName: string,
  pdfs: SubmissionPdfResult[]
): string => `# AIGAMERIA Offline Submission Package

Generated: ${generatedAt}  
Package version: ${OFFLINE_PACKAGE_VERSION}  
Evidence verification date: ${VISA_VERIFICATION_DATE}  
Economic evidence as of: ${ECONOMIC_EVIDENCE_AS_OF}

## Open offline

1. Extract the package to a local folder.
2. Open \`${htmlFileName}\` in any modern browser. No network connection is required.
3. Use the table of contents, chapter links and print button in the document.

## Package contents

- \`${htmlFileName}\` — self-contained 22-chapter HTML dossier with inline CSS, inline JavaScript, inline SVG charts and diagrams, all six visa profiles, the 30-item Economic Impact Evidence Register, financial tables, references and evidence indexes.
- \`pdfs/\` — ${pdfs.length} PDFs generated from the same source data:
${pdfs.map((pdf) => `  - \`pdfs/${pdf.filename}\` — ${pdf.title}`).join('\n')}
- \`evidence/evidence_index.json\` — structured evidence, references, missing-information and visa-profile index.
- \`manifest.json\` — package metadata and SHA-256 hashes for every file except the manifest and checksum file.
- \`SHA256SUMS.txt\` — SHA-256 checksums for the manifest and all content files.

## Verify integrity

On Linux:

\`\`\`sh
sha256sum -c SHA256SUMS.txt
\`\`\`

On macOS:

\`\`\`sh
shasum -a 256 -c SHA256SUMS.txt
\`\`\`

Expected package stamp: ${stamp}. The manifest records the chapter, visa-profile, economic-evidence and PDF counts, plus the SHA-256 hash and byte size of every verified file. Hashes match the exact bytes in this package.

## Offline and evidence note

The standalone HTML opens without a server, CDN, external font, external script or network request. External source URLs remain clickable citations but are not required to read the dossier. Financial figures are projections from the preserved financial model; no projection is reclassified as an actual result. USD and GBP are kept separate, and missing evidence remains explicitly listed. This package does not claim legal review, immigration approval, investment approval or real-world traction.
`;

export async function buildOfflineSubmissionPackage(
  generatedAt = new Date().toISOString()
): Promise<OfflineSubmissionPackage> {
  const stamp = stampFor(generatedAt);
  const htmlFileName = `AIGAMERIA_Offline_Submission_Dossier_${stamp}.html`;
  const packageFileName = `AIGAMERIA_Offline_Submission_Package_${stamp}.zip`;
  const html = buildStandaloneSubmissionHtml(generatedAt);

  const pdfRequests: { kind: SubmissionPdfKind; countryId?: string }[] = [
    { kind: 'full' },
    { kind: 'executive' },
    ...STARTUP_VISA_PROFILES.map((profile) => ({
      kind: 'visa-annex' as const,
      countryId: profile.id,
    })),
    { kind: 'evidence-index' },
    { kind: 'economic-impact' },
  ];
  const pdfs = await Promise.all(
    pdfRequests.map((request) =>
      generateSubmissionPdf(request.kind, request.countryId, generatedAt)
    )
  );

  const evidenceIndexJson = buildEvidenceIndexJson(generatedAt);
  const readme = readmeFor(generatedAt, stamp, htmlFileName, pdfs);

  const contentInputs: {
    path: string;
    mediaType: string;
    description: string;
    bytes: Uint8Array;
  }[] = [
    {
      path: htmlFileName,
      mediaType: 'text/html; charset=utf-8',
      description: 'Self-contained offline 22-chapter HTML dossier',
      bytes: encoder.encode(html),
    },
    ...pdfs.map((pdf) => ({
      path: `pdfs/${pdf.filename}`,
      mediaType: 'application/pdf',
      description: `PDF export — ${pdf.title}`,
      bytes: new Uint8Array(pdf.blob.size), // populated below
    })),
    {
      path: 'evidence/evidence_index.json',
      mediaType: 'application/json; charset=utf-8',
      description: 'Structured evidence, references and missing-information index',
      bytes: encoder.encode(evidenceIndexJson),
    },
    {
      path: 'README.md',
      mediaType: 'text/markdown; charset=utf-8',
      description: 'Offline opening, verification and evidence instructions',
      bytes: encoder.encode(readme),
    },
  ];

  // Replace PDF placeholders with actual bytes.
  for (let index = 0; index < pdfs.length; index += 1) {
    contentInputs[index + 1].bytes = new Uint8Array(
      await pdfs[index].blob.arrayBuffer()
    );
  }

  const contentFiles: SubmissionPackageFile[] = [];
  for (const input of contentInputs) {
    contentFiles.push({
      ...input,
      size: input.bytes.byteLength,
      sha256: await sha256Hex(input.bytes),
    });
  }

  const manifest: SubmissionPackageManifest = {
    packageName: 'AIGAMERIA Offline Submission Package',
    packageVersion: OFFLINE_PACKAGE_VERSION,
    generatedAt,
    asOf: ECONOMIC_EVIDENCE_AS_OF,
    documentTitle: 'AIGAMERIA Global Business Plan — Offline Submission Dossier',
    documentLanguage: 'en',
    documentDirection: 'ltr',
    evidencePolicy:
      'Verified facts, documentary evidence, founder declarations, forecasts and assumptions, unverified claims and missing evidence are separated; no projection is presented as achieved.',
    chapters: SUBMISSION_CHAPTER_COUNT,
    visaProfiles: VISA_PROFILE_COUNT,
    economicEvidence: ECONOMIC_IMPACT_EVIDENCE.length,
    economicCategories: ECONOMIC_IMPACT_CATEGORIES.length,
    references: REFERENCES.length,
    evidenceRegister: EVIDENCE_REGISTER.length,
    missingInformation: MISSING_INFORMATION_REGISTER.length,
    pdfCount: pdfs.length,
    offlineHtmlFile: htmlFileName,
    files: contentFiles.map((file) => ({
      path: file.path,
      mediaType: file.mediaType,
      description: file.description,
      size: file.size,
      sha256: file.sha256,
    })),
    verification: {
      checksumFile: 'SHA256SUMS.txt',
      verifyCommandUnix: 'sha256sum -c SHA256SUMS.txt',
      verifyCommandMac: 'shasum -a 256 -c SHA256SUMS.txt',
      offlineOpen: `Open ${htmlFileName} in a modern browser; no network is required.`,
      note: 'The manifest covers every file except manifest.json and SHA256SUMS.txt. SHA256SUMS.txt covers the manifest and every content file.',
    },
  };

  const manifestJson = JSON.stringify(manifest, null, 2);
  const manifestBytes = encoder.encode(manifestJson);
  const manifestFile: SubmissionPackageFile = {
    path: 'manifest.json',
    mediaType: 'application/json; charset=utf-8',
    description: 'Package metadata and SHA-256 file hashes',
    bytes: manifestBytes,
    size: manifestBytes.byteLength,
    sha256: await sha256Hex(manifestBytes),
  };

  const sha256Sums = `${[
    ...contentFiles.map((file) => `${file.sha256}  ${file.path}`),
    `${manifestFile.sha256}  manifest.json`,
  ].join('\n')}\n`;
  const sumsBytes = encoder.encode(sha256Sums);
  const sumsFile: SubmissionPackageFile = {
    path: 'SHA256SUMS.txt',
    mediaType: 'text/plain; charset=utf-8',
    description: 'SHA-256 checksums for the manifest and content files',
    bytes: sumsBytes,
    size: sumsBytes.byteLength,
    sha256: await sha256Hex(sumsBytes),
  };

  const files = [...contentFiles, manifestFile, sumsFile];
  const zip = zipStoreFiles(
    files.map((file) => ({ path: file.path, bytes: file.bytes }))
  );
  const blob = new Blob([zip as unknown as BlobPart], {
    type: 'application/zip',
  });

  return {
    generatedAt,
    stamp,
    htmlFileName,
    html,
    packageFileName,
    manifest,
    manifestJson,
    readme,
    sha256Sums,
    files,
    zip,
    blob,
  };
}

const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
};

export function downloadStandaloneSubmissionHtml(
  generatedAt = new Date().toISOString()
): void {
  const stamp = stampFor(generatedAt);
  const html = buildStandaloneSubmissionHtml(generatedAt);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  downloadBlob(blob, `AIGAMERIA_Offline_Submission_Dossier_${stamp}.html`);
}

export function downloadOfflineSubmissionPackage(
  result: OfflineSubmissionPackage
): void {
  downloadBlob(result.blob, result.packageFileName);
}
