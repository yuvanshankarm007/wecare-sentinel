import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Calendar, 
  Building2, 
  User, 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle,
  Pill,
  ShieldAlert,
  Search
} from 'lucide-react';
import type { ClinicalDocument } from '../types/clinical';
import { useLanguage } from '../i18n/LanguageContext';

interface DocumentInspectorProps {
  documents: ClinicalDocument[];
  highlightTarget?: { docId: string; line: number } | null;
}

export const DocumentInspector: React.FC<DocumentInspectorProps> = ({
  documents = [],
  highlightTarget,
}) => {
  const { t } = useLanguage();
  const safeDocs = Array.isArray(documents) ? documents : [];
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedDocs, setExpandedDocs] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (safeDocs[0]) initial[safeDocs[0].documentId] = true;
    return initial;
  });

  useEffect(() => {
    if (highlightTarget?.docId) {
      setExpandedDocs(prev => ({ ...prev, [highlightTarget.docId]: true }));
    }
  }, [highlightTarget]);

  const toggleExpand = (docId: string) => {
    setExpandedDocs(prev => ({ ...prev, [docId]: !prev[docId] }));
  };

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-[#080d1c] shadow-xl overflow-hidden flex flex-col max-h-[700px]">
      {/* Inspector Header */}
      <div className="px-5 py-4 bg-slate-900/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-cyan-950/80 border border-cyan-800/60 flex items-center justify-center">
            <FileText className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
              {t.recordsTitle}
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-950 text-cyan-300 border border-slate-800">
                {safeDocs.length} {safeDocs.length === 1 ? 'Visit' : 'Visits'}
              </span>
            </h3>
          </div>
        </div>

        {/* Quick Search in lines */}
        <div className="relative w-44 sm:w-52">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchNotesPlaceholder}
            className="w-full bg-slate-950 border border-slate-700 focus:border-cyan-500 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none font-sans"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Documents List */}
      <div className="flex-1 p-3 space-y-3 overflow-y-auto">
        {safeDocs.length === 0 ? (
          <div className="p-6 text-center text-slate-500 text-xs">
            No source documents loaded for this patient.
          </div>
        ) : (
          safeDocs.map((doc) => {
          const isExpanded = expandedDocs[doc.documentId] ?? false;
          const isTargeted = highlightTarget?.docId === doc.documentId;

          return (
            <div
              key={doc.documentId}
              id={`doc-${doc.documentId}`}
              className={`rounded-xl border transition-all duration-300 overflow-hidden ${
                isTargeted
                  ? 'border-cyan-500/90 bg-cyan-950/10 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/40'
                  : 'border-slate-800/80 bg-[#090e21] hover:border-slate-700'
              }`}
            >
              {/* Document Summary Card Header */}
              <button
                type="button"
                onClick={() => toggleExpand(doc.documentId)}
                className="w-full text-left p-3 flex items-start justify-between gap-3 cursor-pointer group select-none"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-cyan-300 font-mono">
                      {doc.documentId}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-200 bg-slate-800/80 px-2 py-0.2 rounded">
                      {doc.documentType}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                      <Calendar className="w-2.5 h-2.5 text-slate-500" /> {doc.visitDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-2.5 h-2.5 text-slate-500" /> {doc.facility}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-2.5 h-2.5 text-slate-500" /> {doc.clinician}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    {doc.rawLines.length} lines
                  </span>
                  <div className="p-1 rounded text-slate-400 group-hover:text-cyan-400">
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </div>
                </div>
              </button>

              {/* Collapsible Content */}
              {isExpanded && (
                <div className="border-t border-slate-800/80 p-3 space-y-3 bg-[#060a16]">
                  {/* Extracted Clinical Tags */}
                  <div className="flex flex-wrap gap-1.5 text-[10px]">
                    {doc.medications.map((m, mIdx) => (
                      <span
                        key={mIdx}
                        className="px-2 py-0.5 rounded-md bg-teal-950/70 border border-teal-800/60 text-teal-300 flex items-center gap-1"
                      >
                        <Pill className="w-2.5 h-2.5 text-teal-400" />
                        {m.name} ({m.dose})
                      </span>
                    ))}

                    {doc.allergies.map((a, aIdx) => (
                      <span
                        key={aIdx}
                        className="px-2 py-0.5 rounded-md bg-rose-950/80 border border-rose-800 text-rose-300 flex items-center gap-1 font-semibold"
                      >
                        <ShieldAlert className="w-2.5 h-2.5 text-rose-400" />
                        Allergy: {a.substance}
                      </span>
                    ))}

                    {doc.vitals?.inrTarget && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-950/80 border border-amber-800 text-amber-300 font-mono">
                        Target INR: {doc.vitals.inrTarget}
                      </span>
                    )}
                  </div>

                  {/* Verbatim Record Line-by-Line Viewer */}
                  <div className="bg-[#04060d] rounded-xl border border-slate-800/90 font-mono text-xs overflow-x-auto max-h-80 overflow-y-auto p-2 space-y-0.5 shadow-inner">
                    {doc.rawLines.map((line, lineIdx) => {
                      const lineNum = lineIdx + 1;
                      const isLineHighlighted =
                        highlightTarget?.docId === doc.documentId &&
                        highlightTarget?.line === lineNum;
                      const isUnclear = doc.unclearLines.includes(lineNum);
                      const matchesSearch = searchTerm && line.toLowerCase().includes(searchTerm.toLowerCase());

                      return (
                        <div
                          key={lineNum}
                          id={`line-${doc.documentId}-${lineNum}`}
                          className={`flex items-start gap-2.5 px-2 py-0.5 rounded transition-all ${
                            isLineHighlighted
                              ? 'bg-cyan-500/30 text-cyan-100 font-bold ring-1 ring-cyan-400 shadow-sm'
                              : matchesSearch
                              ? 'bg-amber-500/20 text-amber-200 font-semibold'
                              : isUnclear
                              ? 'bg-amber-950/40 text-amber-200 border-l-2 border-amber-500'
                              : 'text-slate-300 hover:bg-slate-800/50'
                          }`}
                        >
                          <span className="text-slate-500 select-none w-5 text-right shrink-0 text-[11px]">
                            {String(lineNum).padStart(2, '0')}
                          </span>
                          <span className="break-all whitespace-pre-wrap leading-relaxed text-[11px]">
                            {line}
                            {isUnclear && (
                              <span className="ml-2 text-[9px] text-amber-400 uppercase font-sans font-bold bg-amber-950 px-1.5 py-0.2 rounded border border-amber-700/50 inline-flex items-center gap-0.5">
                                <AlertTriangle className="w-2.5 h-2.5" /> Ambiguous
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        }))}
      </div>
    </div>
  );
};
