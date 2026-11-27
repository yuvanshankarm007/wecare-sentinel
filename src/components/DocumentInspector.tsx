import React, { useState } from 'react';
import { 
  FileText, 
  Calendar, 
  Building2, 
  User, 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle,
  Pill,
  ShieldAlert
} from 'lucide-react';
import type { ClinicalDocument } from '../types/clinical';

interface DocumentInspectorProps {
  documents: ClinicalDocument[];
  highlightTarget?: { docId: string; line: number } | null;
}

export const DocumentInspector: React.FC<DocumentInspectorProps> = ({
  documents,
  highlightTarget,
}) => {
  const [expandedDocs, setExpandedDocs] = useState<Record<string, boolean>>(() => {
    // Expand the first document by default
    const initial: Record<string, boolean> = {};
    if (documents[0]) initial[documents[0].documentId] = true;
    return initial;
  });

  const toggleExpand = (docId: string) => {
    setExpandedDocs(prev => ({ ...prev, [docId]: !prev[docId] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Patient Source Records ({documents.length})
          </h2>
        </div>
        <span className="text-[11px] text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full">
          Line-Level Grounding Enabled
        </span>
      </div>

      <div className="space-y-3">
        {documents.map((doc) => {
          const isExpanded = expandedDocs[doc.documentId] ?? false;
          const isTargeted = highlightTarget?.docId === doc.documentId;

          return (
            <div
              key={doc.documentId}
              id={`doc-${doc.documentId}`}
              className={`rounded-xl border transition-all duration-300 ${
                isTargeted
                  ? 'border-cyan-500/80 bg-slate-900/90 shadow-md shadow-cyan-500/10'
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
              }`}
            >
              {/* Document Header */}
              <button
                type="button"
                onClick={() => toggleExpand(doc.documentId)}
                className="w-full text-left p-3.5 flex items-start justify-between gap-3 cursor-pointer group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-cyan-300 font-mono">
                      {doc.documentId}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md">
                      {doc.documentType}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" /> {doc.visitDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-500" /> {doc.facility}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-500" /> {doc.clinician}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
                    {doc.rawLines.length} lines
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-cyan-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-cyan-400" />
                  )}
                </div>
              </button>

              {/* Collapsible Content */}
              {isExpanded && (
                <div className="border-t border-slate-800/80 p-3.5 space-y-4">
                  {/* Extracted Clinical Tags */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    {doc.medications.map((m, mIdx) => (
                      <span
                        key={mIdx}
                        className="px-2 py-1 rounded-md bg-teal-950/60 border border-teal-800/50 text-teal-300 flex items-center gap-1"
                      >
                        <Pill className="w-3 h-3 text-teal-400" />
                        {m.name} ({m.dose})
                      </span>
                    ))}

                    {doc.allergies.map((a, aIdx) => (
                      <span
                        key={aIdx}
                        className="px-2 py-1 rounded-md bg-rose-950/70 border border-rose-800/60 text-rose-300 flex items-center gap-1 font-semibold"
                      >
                        <ShieldAlert className="w-3 h-3 text-rose-400" />
                        Allergy: {a.substance}
                      </span>
                    ))}

                    {doc.vitals?.inrTarget && (
                      <span className="px-2 py-1 rounded-md bg-amber-950/60 border border-amber-800/50 text-amber-300">
                        Target INR: {doc.vitals.inrTarget}
                      </span>
                    )}
                  </div>

                  {/* Verbatim Record Line-by-Line Viewer */}
                  <div className="bg-[#060a14] rounded-lg border border-slate-800/90 font-mono text-xs overflow-x-auto max-h-72 overflow-y-auto p-2 space-y-0.5">
                    {doc.rawLines.map((line, lineIdx) => {
                      const lineNum = lineIdx + 1;
                      const isLineHighlighted =
                        highlightTarget?.docId === doc.documentId &&
                        highlightTarget?.line === lineNum;
                      const isUnclear = doc.unclearLines.includes(lineNum);

                      return (
                        <div
                          key={lineNum}
                          id={`line-${doc.documentId}-${lineNum}`}
                          className={`flex items-start gap-2.5 px-2 py-1 rounded transition-colors ${
                            isLineHighlighted
                              ? 'bg-cyan-500/30 text-cyan-100 font-semibold ring-1 ring-cyan-400'
                              : isUnclear
                              ? 'bg-amber-950/30 text-amber-200 border-l-2 border-amber-500'
                              : 'text-slate-300 hover:bg-slate-800/40'
                          }`}
                        >
                          <span className="text-slate-500 select-none w-6 text-right shrink-0">
                            {String(lineNum).padStart(2, '0')}
                          </span>
                          <span className="break-all whitespace-pre-wrap leading-relaxed">
                            {line}
                            {isUnclear && (
                              <span className="ml-2 text-[10px] text-amber-400 uppercase font-sans font-bold bg-amber-950 px-1.5 py-0.2 rounded border border-amber-700/50 inline-flex items-center gap-0.5">
                                <AlertTriangle className="w-2.5 h-2.5" /> Ambiguous Line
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
        })}
      </div>
    </div>
  );
};
