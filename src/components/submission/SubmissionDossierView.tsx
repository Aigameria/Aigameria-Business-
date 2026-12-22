import React, { useMemo, useState } from 'react';
import { ArrowLeft, Download, Package, Printer } from 'lucide-react';
import {
  buildSubmissionChapters,
  submissionFinancialSummary,
  SUBMISSION_CHAPTER_COUNT,
  VISA_PROFILE_COUNT,
} from '../../data/submissionDossier';
import { STARTUP_VISA_PROFILES, VISA_VERIFICATION_DATE } from '../../data/startupVisaProfiles';
import { runAllScenarios } from '../../model/financialModel';
import { FinancialLineChart, LineLegend, type LineSeries } from '../cinematic/Charts';
import { ChapterBlocks } from '../cinematic/ChapterBlocks';
import { EconomicImpactRegister } from './EconomicImpactRegister';
import {
  downloadSubmissionPdf,
  generateSubmissionPdf,
  type SubmissionPdfKind,
} from '../../services/submissionPdf';
import {
  buildOfflineSubmissionPackage,
  downloadOfflineSubmissionPackage,
  downloadStandaloneSubmissionHtml,
} from '../../services/offlineSubmissionPackage';

type SubmissionMetric = 'recognizedRevenue' | 'ebitda' | 'endingCash';

interface SubmissionDossierViewProps {
  onBack: () => void;
  onPrint: () => void;
}

const METRICS: { key: SubmissionMetric; label: string }[] = [
  { key: 'recognizedRevenue', label: 'Recognized revenue' },
  { key: 'ebitda', label: 'EBITDA' },
  { key: 'endingCash', label: 'Ending cash' },
];

const fmt = (value: number) =>
  `$${Math.round(value).toLocaleString('en-US')}`;

const SubmissionFinancialPanel: React.FC = () => {
  const all = useMemo(() => runAllScenarios(), []);
  const [scenario, setScenario] = useState<'conservative' | 'base' | 'aggressive'>('base');
  const [metric, setMetric] = useState<SubmissionMetric>('recognizedRevenue');
  const [activeIndex, setActiveIndex] = useState(4);
  const active = all[scenario];
  const metricLabel = METRICS.find((item) => item.key === metric)?.label ?? 'Recognized revenue';
  const labels = active.annual.map((item) => String(item.year));
  const series: LineSeries[] = [
    { label: 'Conservative', color: '#8ca3c7', dashed: true, values: all.conservative.annual.map((item) => item[metric]) },
    { label: 'Base', color: '#ff8a2a', values: all.base.annual.map((item) => item[metric]) },
    { label: 'Aggressive', color: '#6fc7ff', values: all.aggressive.annual.map((item) => item[metric]) },
  ];
  const y5 = active.annual[4];
  const y11 = active.annual[10];

  return (
    <section className="glass-panel submission-financial-panel app-chrome" aria-labelledby="submission-financial-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Interactive financial model</p>
          <h2 id="submission-financial-heading">5–7 year outlook and 2027–2037 reconciliation</h2>
        </div>
        <span className="mono-note">PROJECTED · Base Case preserved</span>
      </div>
      <div className="submission-financial-controls">
        <div className="segmented-tabs" role="group" aria-label="Financial scenario">
          {(['conservative', 'base', 'aggressive'] as const).map((key) => (
            <button key={key} type="button" className={`segment-tab ${scenario === key ? 'is-active' : ''}`} aria-pressed={scenario === key} onClick={() => setScenario(key)}>
              {all[key].assumptions.label}
            </button>
          ))}
        </div>
        <div className="segmented-tabs" role="group" aria-label="Financial metric">
          {METRICS.map((item) => (
            <button key={item.key} type="button" className={`segment-tab ${metric === item.key ? 'is-active' : ''}`} aria-pressed={metric === item.key} onClick={() => setMetric(item.key)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="submission-financial-kpis">
        <div><span>2031 recognized revenue</span><strong>{fmt(y5.recognizedRevenue)}</strong><small>Not Exit ARR</small></div>
        <div><span>2031 Exit ARR</span><strong>{fmt(y5.exitArr)}</strong><small>December MRR × 12</small></div>
        <div><span>2037 recognized revenue</span><strong>{fmt(y11.recognizedRevenue)}</strong><small>{y11.ebitdaMarginPct.toFixed(1)}% EBITDA margin</small></div>
        <div><span>EBITDA breakeven</span><strong>{active.ebitdaBreakevenYear ? `FY ${active.ebitdaBreakevenYear}` : 'Not in horizon'}</strong><small>Projected, not achieved</small></div>
      </div>
      <LineLegend series={series} />
      <FinancialLineChart
        labels={labels}
        series={series}
        activeIndex={activeIndex}
        onActiveIndex={setActiveIndex}
        formatValue={fmt}
        ariaLabel={`${metricLabel} by scenario, 2027 to 2037`}
      />
      <p className="fine-print">
        {metricLabel} · selected {active.annual[activeIndex]?.year}. Recognized accrual revenue,
        Exit ARR, bookings and cash receipts remain separate. The Base Case is unchanged;
        scenarios are projections, not actual history.
      </p>
    </section>
  );
};

const VisaProfiles: React.FC<{
  busy: string | null;
  onDownload: (kind: SubmissionPdfKind, countryId?: string) => void;
}> = ({ busy, onDownload }) => (
  <div className="submission-visa-cards">
    {STARTUP_VISA_PROFILES.map((profile) => (
      <details key={profile.id} className="visa-profile">
        <summary>
          <span className="visa-country">{profile.country}</span>
          <strong>{profile.programName}</strong>
          <span className={`visa-readiness ${profile.readinessStatus === 'Program paused' ? 'is-paused' : ''}`}>{profile.readinessStatus}</span>
        </summary>
        <div className="visa-profile-body">
          <p><strong>Authority:</strong> {profile.authority}</p>
          <p><strong>Route type:</strong> {profile.routeType} · <strong>Availability:</strong> {profile.availability} · <strong>Last verified:</strong> {profile.lastVerified}</p>
          <p><strong>Application availability:</strong> {profile.applicationAvailability}</p>
          <p><strong>Program status:</strong> {profile.programStatus}</p>
          {profile.sourceUpdated ? <p><strong>Official page last updated:</strong> {profile.sourceUpdated}</p> : null}
          <p><strong>Official sources:</strong>{' '}
            {profile.officialUrls.map((url, index) => (
              <React.Fragment key={url}>
                {index > 0 ? ' · ' : ''}
                <a href={url} target="_blank" rel="noreferrer">{url}</a>
              </React.Fragment>
            ))}
          </p>
          <div className="visa-profile-grid">
            <div><span>Official requirements</span><ul>{profile.officialRequirements.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div><span>AIGAMERIA evidence</span><ul>{profile.aigameriaEvidence.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div><span>Missing requirements</span><ul>{profile.missingRequirements.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div><span>Government fees</span><ul>{profile.governmentFees.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div><span>Processing times</span><ul>{profile.processingTimes.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div><span>Required evidence</span><ul>{profile.requiredEvidence.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div><span>Alternative routes</span><ul>{profile.alternativeRoutes.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div><span>Business plan</span><p>{profile.businessPlanComponents.join(' ')}</p></div>
          </div>
          <p><strong>Assessment:</strong> {profile.assessment}</p>
          <p className="fine-print">{profile.disclaimer}</p>
          <div className="submission-actions">
            <button type="button" className="button button-glass" disabled={busy !== null} onClick={() => onDownload('visa-annex', profile.id)}>
              <Download aria-hidden="true" />
              {busy === `visa-${profile.id}` ? 'Generating annex…' : `Download ${profile.country} visa annex PDF`}
            </button>
          </div>
        </div>
      </details>
    ))}
  </div>
);

export const SubmissionDossierView: React.FC<SubmissionDossierViewProps> = ({
  onBack,
  onPrint,
}) => {
  const chapters = useMemo(() => buildSubmissionChapters(), []);
  const summary = useMemo(() => submissionFinancialSummary(), []);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [activeChapter, setActiveChapter] = useState(1);

  const jump = (number: number) => {
    document.getElementById(`submission-chapter-${number}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveChapter(number);
  };

  const download = async (kind: SubmissionPdfKind, countryId?: string) => {
    setError(null);
    setStatus('');
    setBusy(kind === 'visa-annex' ? `visa-${countryId}` : kind);
    try {
      const result = await generateSubmissionPdf(kind, countryId);
      downloadSubmissionPdf(result);
      setStatus(`${result.title} generated (${Math.round(result.size / 1024)} KB).`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
    setBusy(null);
  };

  const exportOfflineHtml = () => {
    setError(null);
    setStatus('');
    setBusy('standalone-html');
    try {
      downloadStandaloneSubmissionHtml(new Date().toISOString());
      setStatus('Standalone offline HTML dossier generated.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
    setBusy(null);
  };

  const exportOfflinePackage = async () => {
    setError(null);
    setStatus('');
    setBusy('offline-package');
    try {
      const result = await buildOfflineSubmissionPackage(new Date().toISOString());
      downloadOfflineSubmissionPackage(result);
      setStatus(
        `Offline package generated: ${result.files.length} files (${Math.round(result.blob.size / 1024)} KB), manifest and SHA-256 checksums included.`
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
    setBusy(null);
  };

  return (
    <div className="research-shell submission-shell">
      <div className="print-cover" aria-hidden="true">
        <div className="print-cover-mark">AIGAMERIA</div>
        <div className="print-cover-title">Global Business Plan Submission Dossier</div>
        <div className="print-cover-subtitle">22 Chapters · Startup Visa Intelligence · £250,000 Investment Proposition</div>
        <div className="print-cover-meta">Version 1.0 · Evidence-labeled · Prepared for international submission</div>
        <div className="print-cover-note">No actual users, revenue, funding, partners or legal incorporation are claimed unless verified. Projections remain labeled.</div>
      </div>

      <header className="research-hero app-chrome">
        <div className="research-hero-main">
          <button type="button" className="text-link back-link" onClick={onBack}>
            <ArrowLeft aria-hidden="true" />
            Back to 48-chapter plan
          </button>
          <p className="eyebrow">International submission dossier · 22 chapters</p>
          <h1>A business plan built for evidence, not applause.</h1>
          <p className="research-lede">
            AIGAMERIA’s complete submission package for incubators, accelerators, venture funds,
            angel investors, startup-visa programmes and government innovation institutions.
            Product claims match the source audit; financial projections reconcile to the same model;
            country requirements cite official sources and list what AIGAMERIA still lacks.
          </p>
          <div className="research-meta">
            <span><strong>{SUBMISSION_CHAPTER_COUNT}</strong> submission chapters</span>
            <span><strong>{VISA_PROFILE_COUNT}</strong> country visa profiles</span>
            <span><strong>£250,000</strong> milestone-gated ask</span>
            <span><strong>{VISA_VERIFICATION_DATE}</strong> official-source verification</span>
          </div>
        </div>
        <div className="research-hero-actions">
          <button type="button" className="button button-warm" disabled={busy !== null} onClick={() => void download('full')}>
            <Download aria-hidden="true" />
            {busy === 'full' ? 'Generating full plan…' : 'Full Business Plan PDF'}
          </button>
          <button type="button" className="button button-glass" disabled={busy !== null} onClick={() => void download('executive')}>
            <Download aria-hidden="true" />
            {busy === 'executive' ? 'Generating summary…' : 'Executive Summary PDF'}
          </button>
          <button type="button" className="button button-glass" disabled={busy !== null} onClick={() => void download('evidence-index')}>
            <Download aria-hidden="true" />
            {busy === 'evidence-index' ? 'Generating index…' : 'Evidence & References PDF'}
          </button>
          <button type="button" className="button button-glass" disabled={busy !== null} onClick={exportOfflineHtml}>
            <Download aria-hidden="true" />
            {busy === 'standalone-html' ? 'Generating HTML…' : 'Standalone HTML'}
          </button>
          <button type="button" className="button button-glass" disabled={busy !== null} onClick={() => void exportOfflinePackage()}>
            <Package aria-hidden="true" />
            {busy === 'offline-package' ? 'Generating offline package…' : 'Offline Submission Package'}
          </button>
          <button type="button" className="button button-glass" onClick={onPrint}>
            <Printer aria-hidden="true" />
            Print 22 chapters
          </button>
        </div>
      </header>

      {error ? <p className="os-error" role="alert">{error}</p> : null}
      {status ? <p className="os-status" role="status">{status}</p> : null}

      <div className="submission-overview-grid app-chrome">
        <div><span>Product evidence</span><strong>7 planned · 5 concept · 0 live-verified</strong><small>No product is called production-ready without repository/test evidence.</small></div>
        <div><span>2029 Year-3 reconciliation</span><strong>{fmt(summary.y3Opex)} OpEx · {summary.y3Headcount} FTEs</strong><small>Single-source model resolves the legacy operating-expense conflict.</small></div>
        <div><span>2031 Base Case</span><strong>{fmt(summary.y5Revenue)} recognized revenue</strong><small>Exit ARR {fmt(summary.y5ExitArr)} · peak negative FCF {fmt(summary.peakFundingNeed)}</small></div>
        <div><span>Investment ask</span><strong>£250,000 milestone-gated</strong><small>Instrument, valuation and equity terms to be negotiated; no valuation promised.</small></div>
      </div>

      <SubmissionFinancialPanel />

      <EconomicImpactRegister
        busy={busy}
        onDownload={() => void download('economic-impact')}
      />

      <div className="submission-action-strip app-chrome">
        <button type="button" className="button button-glass" onClick={() => document.getElementById('submission-visa-profiles')?.scrollIntoView({ behavior: 'smooth' })}>Startup Visa Profiles</button>
        <button type="button" className="button button-glass" onClick={() => document.getElementById('economic-impact-register')?.scrollIntoView({ behavior: 'smooth' })}>Economic Impact Register</button>
        <button type="button" className="button button-glass" onClick={() => document.getElementById('submission-chapter-1')?.scrollIntoView({ behavior: 'smooth' })}>Start at Chapter 1</button>
        <button type="button" className="button button-glass" onClick={() => document.getElementById('submission-chapter-20')?.scrollIntoView({ behavior: 'smooth' })}>£250,000 Proposition</button>
      </div>

      <div className="research-layout">
        <aside className="research-toc app-chrome" aria-label="22-chapter submission index">
          <div className="research-toc-head"><span className="eyebrow">22-chapter index</span><span className="mono-note">{chapters.length} chapters</span></div>
          <label className="mobile-chapter-picker submission-mobile-picker">
            <span className="sr-only">Jump to submission chapter</span>
            <select value={activeChapter} onChange={(event) => jump(Number(event.target.value))}>
              {chapters.map((chapter) => <option key={chapter.number} value={chapter.number}>{chapter.number}. {chapter.title}</option>)}
            </select>
          </label>
          <nav className="research-toc-list">
            {chapters.map((chapter) => (
              <button key={chapter.number} type="button" className={`toc-item ${activeChapter === chapter.number ? 'is-active' : ''}`} onClick={() => jump(chapter.number)}>
                <span className="toc-number">{String(chapter.number).padStart(2, '0')}</span>
                <span className="toc-title">{chapter.title}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="research-main">
          <div className="research-document">
            {chapters.map((chapter) => (
              <article key={chapter.number} id={`submission-chapter-${chapter.number}`} className="research-chapter" data-submission-chapter={chapter.number}>
                <header className="research-chapter-head">
                  <div className="chapter-meta-row">
                    <span className="chapter-number">Chapter {chapter.number}</span>
                    <span className="chapter-part">{chapter.part}</span>
                    <span className="evidence-badge" data-level={chapter.evidenceClassification.toLowerCase()}>{chapter.evidenceClassification}</span>
                  </div>
                  <h2>{chapter.title}</h2>
                  <p>{chapter.summary}</p>
                </header>
                <ChapterBlocks blocks={chapter.blocks} />
                {chapter.number === 21 ? (
                  <div id="submission-visa-profiles" className="submission-visa-section">
                    <div className="section-heading-row">
                      <div><p className="eyebrow">Maintainable country profiles</p><h3>Official sources, AIGAMERIA evidence and missing requirements</h3></div>
                      <span className="mono-note">Last verified {VISA_VERIFICATION_DATE}</span>
                    </div>
                    <VisaProfiles busy={busy} onDownload={(kind, countryId) => void download(kind, countryId)} />
                  </div>
                ) : null}
              </article>
            ))}
          </div>

          <footer className="research-footer app-chrome">
            <div>
              <p className="eyebrow">Submission dossier end</p>
              <h2>AIGAMERIA Global Business Plan 2027–2037</h2>
              <p>22 chapters · 48 source chapters · 6 country profiles · £250,000 ask. Evidence labels remain attached throughout; no legal, immigration or investment approval is claimed.</p>
            </div>
            <button type="button" className="button button-warm" disabled={busy !== null} onClick={() => void download('full')}>
              <Download aria-hidden="true" />
              Full Business Plan PDF
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
};
