import React, { useMemo, useState } from 'react';
import {
  EVIDENCE_REGISTER,
  GLOSSARY_ITEMS,
  MISSING_INFORMATION_REGISTER,
  REFERENCES,
  RISK_REGISTER,
  type EvidenceStatus,
} from '../data/registers';

type RegisterSubTab = 'evidence' | 'missing' | 'risks' | 'references' | 'glossary';

const EVIDENCE_STATUSES: ('ALL' | EvidenceStatus)[] = [
  'ALL',
  'VERIFIED',
  'PLANNED',
  'CONCEPT',
  'PROJECTED',
];

export const RegistersView: React.FC = () => {
  const [subTab, setSubTab] = useState<RegisterSubTab>('evidence');
  const [evFilter, setEvFilter] = useState<'ALL' | EvidenceStatus>('ALL');

  const filteredEvidence = useMemo(() => {
    if (evFilter === 'ALL') return EVIDENCE_REGISTER;
    return EVIDENCE_REGISTER.filter((e) => e.status === evFilter);
  }, [evFilter]);

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E7E5E4] pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-[#1E3A8A]">
          Audit &amp; Source Governance Registers
        </p>
        <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
          Evidence, Missing Information, Risks &amp; References
        </h2>
        <p className="mt-1 text-sm text-[#57534E]">
          Full traceability separating third-party verified research from unverified internal company artifacts and forward projections.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'evidence', label: `Evidence Register (${EVIDENCE_REGISTER.length})` },
            { id: 'missing', label: `Missing Information (${MISSING_INFORMATION_REGISTER.length})` },
            { id: 'risks', label: `Risk Matrix (${RISK_REGISTER.length})` },
            { id: 'references', label: `References (${REFERENCES.length})` },
            { id: 'glossary', label: `Glossary (${GLOSSARY_ITEMS.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as RegisterSubTab)}
              className={`border px-3.5 py-2 font-mono text-xs font-medium transition ${
                subTab === t.id
                  ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                  : 'border-[#D6D3CD] bg-white text-[#44403C] hover:bg-[#F5F2EB]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'evidence' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-[#57534E]">Filter by Classification:</span>
            {EVIDENCE_STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setEvFilter(status)}
                className={`border px-2.5 py-1 font-mono text-[11px] ${
                  evFilter === status
                    ? 'border-[#1C1917] bg-[#1C1917] text-white'
                    : 'border-[#E7E5E4] bg-white text-[#57534E]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto border border-[#E7E5E4] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E7E5E4] bg-[#F5F2EB] font-mono text-[11px] uppercase text-[#57534E]">
                <tr>
                  <th className="px-3 py-2.5">ID</th>
                  <th className="px-3 py-2.5">Classification</th>
                  <th className="px-3 py-2.5">Domain</th>
                  <th className="px-3 py-2.5">Claim Summary</th>
                  <th className="px-3 py-2.5">Source &amp; Date</th>
                  <th className="px-3 py-2.5">Plan Section</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E4]">
                {filteredEvidence.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-3 font-mono font-semibold text-[#1E3A8A]">{item.id}</td>
                    <td className="px-3 py-3 font-mono text-[11px] font-semibold text-[#1C1917]">{item.status}</td>
                    <td className="px-3 py-3 text-[#44403C]">{item.domain}</td>
                    <td className="px-3 py-3 leading-relaxed text-[#1C1917]">{item.claim}</td>
                    <td className="px-3 py-3 text-[#57534E]">
                      {item.source} · {item.publicationDate}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#57534E]">{item.planSection}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'missing' && (
        <div className="overflow-x-auto border border-[#E7E5E4] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E7E5E4] bg-[#F5F2EB] font-mono text-[11px] uppercase text-[#57534E]">
              <tr>
                <th className="px-3 py-2.5">ID</th>
                <th className="px-3 py-2.5">Priority</th>
                <th className="px-3 py-2.5">Requested Artifact</th>
                <th className="px-3 py-2.5">Audit Observation</th>
                <th className="px-3 py-2.5">Interim Assumption</th>
                <th className="px-3 py-2.5">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E4]">
              {MISSING_INFORMATION_REGISTER.map((m) => (
                <tr key={m.id}>
                  <td className="px-3 py-3 font-mono font-semibold text-[#9A3412]">{m.id}</td>
                  <td className="px-3 py-3 font-mono text-[11px] font-semibold">{m.priority}</td>
                  <td className="px-3 py-3 font-medium text-[#1C1917]">{m.requestedArtifact}</td>
                  <td className="px-3 py-3 text-[#57534E]">{m.auditObservation}</td>
                  <td className="px-3 py-3 text-[#1C1917]">{m.interimAssumption}</td>
                  <td className="px-3 py-3 font-mono text-[11px] text-[#57534E]">{m.ownerToResolve}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'risks' && (
        <div className="overflow-x-auto border border-[#E7E5E4] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E7E5E4] bg-[#F5F2EB] font-mono text-[11px] uppercase text-[#57534E]">
              <tr>
                <th className="px-3 py-2.5">ID</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Risk</th>
                <th className="px-3 py-2.5">Prob / Impact</th>
                <th className="px-3 py-2.5">Mitigation &amp; Contingency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E4]">
              {RISK_REGISTER.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-3 font-mono font-semibold text-[#1E3A8A]">{r.id}</td>
                  <td className="px-3 py-3 text-[#44403C]">{r.category}</td>
                  <td className="px-3 py-3 font-medium text-[#1C1917]">{r.riskTitle}</td>
                  <td className="px-3 py-3 font-mono text-[11px]">{r.probability} / {r.impact}</td>
                  <td className="px-3 py-3 leading-relaxed text-[#57534E]">
                    {r.mitigation} · Contingency: {r.contingency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'references' && (
        <div className="overflow-x-auto border border-[#E7E5E4] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E7E5E4] bg-[#F5F2EB] font-mono text-[11px] uppercase text-[#57534E]">
              <tr>
                <th className="px-3 py-2.5">ID</th>
                <th className="px-3 py-2.5">Title &amp; Publisher</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Market Scope &amp; Key Metric Cited</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E4]">
              {REFERENCES.map((ref) => (
                <tr key={ref.id}>
                  <td className="px-3 py-3 font-mono font-semibold text-[#1E3A8A]">{ref.id}</td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-[#1C1917]">{ref.title}</div>
                    <div className="text-[#57534E]">{ref.publisher} · {ref.url}</div>
                  </td>
                  <td className="px-3 py-3 font-mono">{ref.date}</td>
                  <td className="px-3 py-3">{ref.dataType}</td>
                  <td className="px-3 py-3 text-[#44403C]">
                    {ref.marketScope}: {ref.keyMetricCited}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'glossary' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {GLOSSARY_ITEMS.map((g) => (
            <div key={g.term} className="border border-[#E7E5E4] bg-white p-4">
              <div className="font-serif text-base font-semibold text-[#1E3A8A]">{g.term}</div>
              <p className="mt-1 text-xs leading-relaxed text-[#44403C]">{g.definition}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
