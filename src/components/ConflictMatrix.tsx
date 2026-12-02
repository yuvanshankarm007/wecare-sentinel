import React, { useState } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Info, 
  ExternalLink, 
  CheckCircle2, 
  ArrowRight,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal
} from 'lucide-react';
import type { Conflict, ConflictSeverity } from '../types/clinical';

interface ConflictMatrixProps {
  conflicts: Conflict[];
  onSelectLine: (docId: string, line: number) => void;
  defaultCompact?: boolean;
}

export const ConflictMatrix: React.FC<ConflictMatrixProps> = ({
  conflicts = [],
  onSelectLine,
  defaultCompact = true,
}) => {
  const safeConflicts = Array.isArray(conflicts) ? conflicts : [];
  const [isCompact, setIsCompact] = useState<boolean>(defaultCompact);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (safeConflicts[0]) initial[safeConflicts[0].id] = true;
    return initial;
  });

  const toggleExpand = (id: string) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (safeConflicts.length === 0) {
    return (
      <div className="rounded-2xl border border-teal-800/50 bg-teal-950/20 p-5 text-center space-y-1.5 shadow-sm">
        <CheckCircle2 className="w-6 h-6 text-teal-400 mx-auto" />
        <h3 className="text-xs font-bold text-teal-200 uppercase tracking-wider">
          Zero Clinical Contradictions Detected
        </h3>
        <p className="text-[11px] text-teal-300/80 max-w-md mx-auto">
          All dosages, allergy records, and therapeutic regimens match across cross-visit documentation.
        </p>
      </div>
    );
  }

  const getSeverityStyle = (severity: ConflictSeverity) => {
    switch (severity) {
      case 'CRITICAL':
        return {
          badgeBg: 'bg-rose-950 text-rose-300 border-rose-800',
          border: 'border-rose-900/60 bg-gradient-to-br from-rose-950/25 via-[#0c0812] to-slate-900/90',
          icon: <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />,
        };
      case 'HIGH':
        return {
          badgeBg: 'bg-orange-950 text-orange-300 border-orange-800',
          border: 'border-orange-900/60 bg-gradient-to-br from-orange-950/25 via-[#0e0a12] to-slate-900/90',
          icon: <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0" />,
        };
      default:
        return {
          badgeBg: 'bg-amber-950 text-amber-300 border-amber-800',
          border: 'border-amber-900/60 bg-gradient-to-br from-amber-950/25 via-[#0d0c14] to-slate-900/90',
          icon: <Info className="w-4 h-4 text-amber-400 shrink-0" />,
        };
    }
  };

  const criticalCount = safeConflicts.filter(c => c.severity === 'CRITICAL').length;

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-[#070b17] shadow-xl overflow-hidden">
      {/* Header Bar */}
      <div className="p-3.5 bg-slate-900/80 border-b border-slate-800/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-rose-950/80 border border-rose-800/60 flex items-center justify-center">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
              Clinical Contradiction Audit
              <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-slate-950 text-slate-300 border border-slate-800">
                {safeConflicts.length} Total
              </span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {criticalCount > 0 && (
            <span className="text-[10px] font-mono font-bold text-rose-300 bg-rose-950/80 border border-rose-800 px-2 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
              {criticalCount} Critical
            </span>
          )}

          <button
            onClick={() => setIsCompact(!isCompact)}
            className="text-[11px] font-semibold text-slate-400 hover:text-cyan-300 bg-slate-950 px-2 py-1 rounded-md border border-slate-800 flex items-center gap-1 transition-colors cursor-pointer"
            title="Toggle compact view to save space"
          >
            <SlidersHorizontal className="w-3 h-3 text-cyan-400" />
            <span>{isCompact ? 'Expand Details' : 'Compact View'}</span>
          </button>
        </div>
      </div>

      {/* Conflicts List */}
      <div className="p-3 space-y-2.5 max-h-[360px] overflow-y-auto">
        {safeConflicts.map((conflict) => {
          const style = getSeverityStyle(conflict.severity);
          const isExpanded = !isCompact || expandedCards[conflict.id];
          const lines = conflict.sourceLines || (conflict as any).source_lines || [];

          return (
            <div
              key={conflict.id}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${style.border}`}
            >
              {/* Card Summary Header (Click to toggle) */}
              <div 
                onClick={() => toggleExpand(conflict.id)}
                className="p-3 flex items-start justify-between gap-3 cursor-pointer select-none group"
              >
                <div className="flex items-start gap-2.5">
                  {style.icon}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs font-bold text-white tracking-tight group-hover:text-cyan-300 transition-colors">
                        {conflict.title}
                      </h4>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${style.badgeBg}`}>
                        {conflict.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                      {conflict.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="p-1 rounded-md text-slate-400 group-hover:text-cyan-400 transition-colors"
                >
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Expandable Cross-Citation Evidence & Pharmacology Details */}
              {isExpanded && (
                <div className="px-3 pb-3 pt-1 space-y-2 border-t border-slate-800/60 bg-black/40">
                  {/* Cross-Record Citation Buttons */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                      Cross-Record Citation Evidence:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {lines.map((src: any, sIdx: number) => {
                        const docId = src.docId ?? src.doc_id ?? 'DOC-REF';
                        const line = src.line ?? src.source_line ?? 1;
                        const text = src.text ?? src.verbatim_quote ?? '';

                        return (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectLine(docId, line);
                            }}
                            className="text-left p-2 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-cyan-500/70 hover:bg-slate-800/80 transition-all group flex flex-col justify-between cursor-pointer"
                          >
                            <div>
                              <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300 mb-0.5">
                                <span className="font-bold">{docId}</span>
                                <span className="text-slate-500 group-hover:text-cyan-400 flex items-center gap-0.5">
                                  Line {line} <ExternalLink className="w-2.5 h-2.5" />
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-300 font-mono line-clamp-1 italic">
                                "{text}"
                              </p>
                            </div>
                            <span className="text-[9px] text-cyan-400/80 mt-1 flex items-center gap-1 group-hover:text-cyan-300">
                              Scroll to line in document <ArrowRight className="w-2.5 h-2.5" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pathophysiology & Recommended Action */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                    <div className="bg-slate-950/80 rounded-lg p-2 border border-slate-800/80">
                      <span className="font-bold text-slate-300 text-[10px] block mb-0.5">
                        Clinical Pathophysiological Risk:
                      </span>
                      <p className="text-slate-400 text-[10px] leading-relaxed">
                        {conflict.clinicalRiskExplanation || (conflict as any).clinical_risk_explanation}
                      </p>
                    </div>

                    <div className="bg-slate-950/80 rounded-lg p-2 border border-slate-800/80">
                      <span className="font-bold text-teal-300 text-[10px] block mb-0.5">
                        Recommended Reconciliation Action:
                      </span>
                      <p className="text-slate-400 text-[10px] leading-relaxed">
                        {conflict.recommendedAction || (conflict as any).recommended_action}
                      </p>
                    </div>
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
