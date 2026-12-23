import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Download,
  FileText,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { getAllBusinessPlanChapters } from '../../data/businessPlanChapters';
import { DELIVERABLES } from '../../data/cinematicContent';
import { ChapterBlocks } from './ChapterBlocks';
import { SubmissionDossierView } from '../submission/SubmissionDossierView';
import { UkOpportunityTrackView } from '../submission/UkOpportunityTrackView';

interface ResearchViewProps {
  targetChapter: number | null;
  onExit: () => void;
  onPrint: () => void;
}

const classificationClass = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const ResearchView: React.FC<ResearchViewProps> = ({
  targetChapter,
  onExit,
  onPrint,
}) => {
  const chapters = useMemo(() => getAllBusinessPlanChapters(), []);
  const [query, setQuery] = useState('');
  const [showSubmission, setShowSubmission] = useState(false);
  const [showUkTrack, setShowUkTrack] = useState(false);
  const [activeChapter, setActiveChapter] = useState<number>(targetChapter ?? chapters[0].number);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const corpus = useMemo(() => {
    const map = new Map<number, string>();
    for (const chapter of chapters) {
      map.set(
        chapter.number,
        `${chapter.number} ${chapter.title} ${chapter.part} ${chapter.summary} ${JSON.stringify(chapter.blocks)}`.toLowerCase()
      );
    }
    return map;
  }, [chapters]);

  const filteredChapters = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return chapters;
    return chapters.filter((chapter) => corpus.get(chapter.number)?.includes(trimmed));
  }, [chapters, corpus, query]);

  const jumpToChapter = (chapterNumber: number) => {
    const element = document.getElementById(`chapter-${chapterNumber}`);
    if (!element) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setActiveChapter(chapterNumber);
  };

  useEffect(() => {
    if (targetChapter == null) return;
    const timer = window.setTimeout(() => {
      jumpToChapter(targetChapter);
    }, 90);
    return () => window.clearTimeout(timer);
  }, [targetChapter]);

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('[data-research-chapter]')
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const value = Number(visible.target.getAttribute('data-research-chapter'));
        if (Number.isFinite(value)) setActiveChapter(value);
      },
      { rootMargin: '-16% 0px -72% 0px', threshold: [0, 0.05, 0.2] }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [filteredChapters]);

  const activeSelectValue = filteredChapters.some(
    (chapter) => chapter.number === activeChapter
  )
    ? String(activeChapter)
    : '';

  const handlePrint = () => {
    if (query.trim()) {
      setQuery('');
      window.setTimeout(onPrint, 90);
      return;
    }
    onPrint();
  };

  let lastPart = '';

  if (showSubmission) {
    return (
      <SubmissionDossierView
        onBack={() => {
          setShowSubmission(false);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onPrint={onPrint}
      />
    );
  }

  if (showUkTrack) {
    return (
      <UkOpportunityTrackView
        onBack={() => {
          setShowUkTrack(false);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />
    );
  }

  return (
    <div className="research-shell">
      <div className="print-cover" aria-hidden="true">
        <div className="print-cover-mark">AIGAMERIA</div>
        <div className="print-cover-title">Global Business Plan 2027–2037</div>
        <div className="print-cover-subtitle">The Intelligence Layer of Gaming</div>
        <div className="print-cover-meta">
          Version 2.0 — First-Principles Institutional Rebuild · Prepared December 21, 2026
        </div>
        <div className="print-cover-note">
          Complete 48-chapter plan. Forward-looking figures are projections derived from explicit
          assumptions, not historical actuals. Evidence classifications are preserved in the text.
        </div>
      </div>

      <header className="research-hero app-chrome">
        <div className="research-hero-main">
          <button type="button" className="text-link back-link" onClick={onExit}>
            <ArrowLeft aria-hidden="true" />
            Cinematic exploration
          </button>
          <p className="eyebrow">Deep Research · Complete business plan</p>
          <h1>The full AIGAMERIA plan, without the theatre.</h1>
          <p className="research-lede">
            Every chapter, table, diagram, evidence label and audit disclosure from the
            AIGAMERIA Global Business Plan 2027–2037, Version 2.0. The same source that drives
            the cinematic environments drives this reading desk.
          </p>
          <div className="research-meta">
            <span><strong>48</strong> chapters</span>
            <span><strong>5</strong> parts</span>
            <span><strong>60-month</strong> granular financial model</span>
            <span><strong>Dec 21, 2026</strong> preparation date</span>
          </div>
        </div>
        <div className="research-hero-actions">
          <button type="button" className="button button-warm" onClick={() => setShowSubmission(true)}>
            <BookOpen aria-hidden="true" />
            Submission Dossier (22)
          </button>
          <button type="button" className="button button-glass" onClick={() => setShowUkTrack(true)}>
            <Search aria-hidden="true" />
            UK Opportunity Track
          </button>
          <button type="button" className="button button-glass" onClick={() => jumpToChapter(2)}>
            <FileText aria-hidden="true" />
            Executive Summary
          </button>
          <button type="button" className="button button-warm" onClick={handlePrint}>
            <Printer aria-hidden="true" />
            Print / PDF
          </button>
        </div>
      </header>

      <section id="source-vault" className="source-vault app-chrome" aria-labelledby="vault-heading">
        <div className="source-vault-head">
          <div>
            <p className="eyebrow">Source vault</p>
            <h2 id="vault-heading">Download the complete institutional deliverables</h2>
          </div>
          <span className="mono-note">PDF · DOCX · XLSX</span>
        </div>
        <div className="vault-grid">
          {DELIVERABLES.map((item) => (
            <a
              key={item.file}
              className="vault-item"
              href={item.file}
              download
            >
              <span className="vault-format">{item.format}</span>
              <span className="vault-title">{item.title}</span>
              <span className="vault-note">{item.note}</span>
              <Download aria-hidden="true" className="vault-icon" />
            </a>
          ))}
        </div>
      </section>

      <div className="research-layout">
        <aside className="research-toc app-chrome" aria-label="Business plan chapter index">
          <div className="research-toc-head">
            <span className="eyebrow">Chapter index</span>
            <span className="mono-note">{filteredChapters.length} / {chapters.length}</span>
          </div>
          <nav className="research-toc-list">
            {chapters.map((chapter) => {
              const showPart = chapter.part !== lastPart;
              lastPart = chapter.part;
              const isFilteredOut = !filteredChapters.some(
                (item) => item.number === chapter.number
              );
              return (
                <React.Fragment key={chapter.number}>
                  {showPart && <div className="toc-part">{chapter.part}</div>}
                  <button
                    type="button"
                    className={`toc-item ${chapter.number === activeChapter ? 'is-active' : ''}`}
                    onClick={() => jumpToChapter(chapter.number)}
                    disabled={isFilteredOut}
                  >
                    <span className="toc-number">{String(chapter.number).padStart(2, '0')}</span>
                    <span className="toc-title">{chapter.title}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
        </aside>

        <div className="research-main">
          <div className="research-toolbar app-chrome">
            <div className="search-field">
              <Search aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search all 48 chapters, tables and disclosures"
                aria-label="Search the full business plan"
              />
              {query && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => {
                    setQuery('');
                    searchRef.current?.focus();
                  }}
                  aria-label="Clear search"
                >
                  <X aria-hidden="true" />
                </button>
              )}
            </div>
            <label className="mobile-chapter-picker">
              <span className="sr-only">Jump to chapter</span>
              <select
                value={activeSelectValue}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (Number.isFinite(value) && value > 0) jumpToChapter(value);
                }}
              >
                <option value="">Jump to chapter…</option>
                {filteredChapters.map((chapter) => (
                  <option key={chapter.number} value={chapter.number}>
                    {chapter.number}. {chapter.title}
                  </option>
                ))}
              </select>
            </label>
            <span className="search-result-count" role="status" aria-live="polite">
              {query.trim()
                ? `${filteredChapters.length} chapter${filteredChapters.length === 1 ? '' : 's'} match`
                : 'Full plan · no content omitted'}
            </span>
          </div>

          {filteredChapters.length === 0 ? (
            <div className="research-empty">
              <BookOpen aria-hidden="true" />
              <h2>No chapters match “{query.trim()}”.</h2>
              <p>Try a chapter number, a product name, a market term or a financial metric.</p>
              <button type="button" className="button button-glass" onClick={() => setQuery('')}>
                Clear search
              </button>
            </div>
          ) : (
            <div className="research-document" role="document">
              <div className="research-document-note app-chrome">
                <strong>How to read this plan.</strong> Evidence tags are preserved exactly:
                VERIFIED, PLANNED, CONCEPT, PROJECTED and ACTUAL are different things. No
                historical operational actuals are claimed where the source audit says none exist.
                Financial outputs are projections from explicit first-principles formulas.
              </div>

              {filteredChapters.map((chapter) => (
                <article
                  key={chapter.number}
                  id={`chapter-${chapter.number}`}
                  className="research-chapter"
                  data-research-chapter={chapter.number}
                  aria-labelledby={`chapter-title-${chapter.number}`}
                >
                  <header className="research-chapter-head">
                    <div className="chapter-meta-row">
                      <span className="chapter-number">Chapter {chapter.number}</span>
                      <span className="chapter-part">{chapter.part}</span>
                      <span
                        className="evidence-badge"
                        data-level={classificationClass(chapter.evidenceClassification)}
                      >
                        {chapter.evidenceClassification}
                      </span>
                    </div>
                    <h2 id={`chapter-title-${chapter.number}`}>{chapter.title}</h2>
                    <p>{chapter.summary}</p>
                  </header>
                  <ChapterBlocks blocks={chapter.blocks} />
                </article>
              ))}
            </div>
          )}

          <footer className="research-footer app-chrome">
            <div>
              <p className="eyebrow">End of document</p>
              <h2>AIGAMERIA Global Business Plan 2027–2037</h2>
              <p>
                Version 2.0 · Prepared December 21, 2026 · The Intelligence Layer of Gaming.
                Forward-looking statements are projections, not guarantees.
              </p>
            </div>
            <button type="button" className="button button-warm" onClick={handlePrint}>
              <Printer aria-hidden="true" />
              Print / Save as PDF
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
};
