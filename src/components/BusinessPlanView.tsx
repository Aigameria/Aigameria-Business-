import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { getAllBusinessPlanChapters } from '../data/businessPlanChapters';
import { renderDiagramSvg } from '../utils/strategicDiagrams';

interface BusinessPlanViewProps {
  selectedChapter: number;
  onSelectChapter: (num: number) => void;
}

export const BusinessPlanView: React.FC<BusinessPlanViewProps> = ({
  selectedChapter,
  onSelectChapter,
}) => {
  const chapters = useMemo(() => getAllBusinessPlanChapters(), []);
  const [query, setQuery] = useState('');

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        String(c.number) === q
    );
  }, [chapters, query]);

  const active = chapters.find((c) => c.number === selectedChapter) ?? chapters[0];
  const prev = chapters.find((c) => c.number === active.number - 1);
  const next = chapters.find((c) => c.number === active.number + 1);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Chapter Index Sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <div className="border border-[#E7E5E4] bg-white p-4 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
              48-Chapter Index
            </span>
            <span className="font-mono text-xs text-[#57534E]">{chapters.length} Chapters</span>
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#57534E]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter chapters..."
              aria-label="Filter chapters"
              className="w-full border border-[#E7E5E4] bg-[#FAF8F4] py-1.5 pl-8 pr-3 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <nav className="mt-3 max-h-[60vh] space-y-1 overflow-y-auto pr-1">
            {filteredChapters.map((ch) => {
              const isSelected = ch.number === active.number;
              return (
                <button
                  key={ch.number}
                  type="button"
                  onClick={() => onSelectChapter(ch.number)}
                  className={`flex w-full items-start gap-2.5 px-2.5 py-2 text-left text-xs focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                    isSelected
                      ? 'bg-[#1E3A8A] font-medium text-white'
                      : 'text-[#44403C] hover:bg-[#F5F2EB]'
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected ? 'text-blue-200' : 'text-[#1E3A8A]'
                    }`}
                  >
                    {String(ch.number).padStart(2, '0')}
                  </span>
                  <span className="flex-1 leading-snug">{ch.title}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Editorial Reading Canvas */}
      <article className="border border-[#E7E5E4] bg-white p-6 sm:p-10 lg:col-span-8 xl:col-span-9">
        <div className="border-b border-[#E7E5E4] pb-6">
          <div className="font-mono text-xs uppercase tracking-wider text-[#57534E]">
            {active.part} · <span className="font-semibold text-[#1E3A8A]">{active.evidenceClassification}</span>
          </div>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
            Chapter {active.number}: {active.title}
          </h2>
          <p className="mt-3 text-base text-[#57534E]">{active.summary}</p>
        </div>

        <div className="mt-7 space-y-6">
          {active.blocks.map((block, idx) => {
            if (block.type === 'paragraph') {
              return (
                <p key={idx} className="max-w-3xl text-[15.5px] leading-[1.7] text-[#1C1917]">
                  {block.text}
                </p>
              );
            }
            if (block.type === 'subheading') {
              return (
                <h3 key={idx} className="pt-3 font-sans text-lg font-semibold text-[#1E3A8A]">
                  {block.title}
                </h3>
              );
            }
            if (block.type === 'bullets') {
              return (
                <ul key={idx} className="max-w-3xl list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#1C1917]">
                  {block.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              );
            }
            if (block.type === 'callout') {
              return (
                <div key={idx} className="border border-[#CBD5E1] bg-[#F8FAFC] p-5">
                  <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                    {block.title}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#1E293B]">{block.text}</p>
                </div>
              );
            }
            if (block.type === 'diagram') {
              return (
                <figure key={idx} className="border border-[#E7E5E4] bg-[#FAF8F4] p-4">
                  <div dangerouslySetInnerHTML={{ __html: renderDiagramSvg(block.id) }} />
                  <figcaption className="mt-2 font-mono text-xs font-medium text-[#57534E]">
                    {block.caption}
                  </figcaption>
                </figure>
              );
            }
            if (block.type === 'table') {
              const numCols = new Set(block.numericColumns ?? []);
              return (
                <figure key={idx} className="space-y-2">
                  <figcaption className="font-mono text-xs font-semibold text-[#44403C]">
                    {block.caption}
                  </figcaption>
                  <div className="overflow-x-auto border border-[#E7E5E4]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#1E3A8A] bg-[#1E3A8A] font-mono text-[11px] text-white">
                        <tr>
                          {block.headers.map((h, hi) => (
                            <th
                              key={hi}
                              className={`px-3 py-2.5 font-semibold ${numCols.has(hi) ? 'text-right' : 'text-left'}`}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E7E5E4]">
                        {block.rows.map((row, ri) => (
                          <tr key={ri} className={ri % 2 === 1 ? 'bg-[#FAF8F4]' : 'bg-white'}>
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`px-3 py-2.5 align-top leading-relaxed text-[#1C1917] ${
                                  numCols.has(ci) ? 'text-right font-mono tabular-nums' : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </figure>
              );
            }
            return null;
          })}
        </div>

        {/* Previous / Next Chapter Navigation */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E7E5E4] pt-6">
          {prev ? (
            <button
              type="button"
              onClick={() => onSelectChapter(prev.number)}
              className="inline-flex items-center gap-2 border border-[#E7E5E4] bg-[#FAF8F4] px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:border-[#1E3A8A]"
            >
              <ChevronLeft className="h-4 w-4" />
              Ch {prev.number}: {prev.title}
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button
              type="button"
              onClick={() => onSelectChapter(next.number)}
              className="inline-flex items-center gap-2 border border-[#E7E5E4] bg-[#FAF8F4] px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:border-[#1E3A8A]"
            >
              Ch {next.number}: {next.title}
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <span />
          )}
        </div>
      </article>
    </div>
  );
};
