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
import { useLanguage } from '../i18n/LanguageContext';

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
  const { t } = useLanguage();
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
      <div className="rounded-2xl border border-teal-800/50 bg-teal-950/20 p-6 text-center space-y-2 shadow-sm">
        <CheckCircle2 className="w-7 h-7 text-teal-400 mx-auto" />
        <h3 className="text-sm font-bold text-teal-200">
          {t.noWarningsTitle}
        </h3>
        <p className="text-xs sm:text-sm text-teal-300/80 max-w-md mx-auto">
          {t.noWarningsDesc}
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
    <div className="rounded-2xl border border-slate-800/90 bg-[#080d1c] shadow-xl overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 py-4 bg-slate-900/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-rose-950/80 border border-rose-800/60 flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
              {t.warningsTitle}
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-950 text-slate-300 border border-slate-800">
                {safeConflicts.length}
              </span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {criticalCount > 0 && (
            <span className="text-xs font-bold text-rose-200 bg-rose-950/80 border border-rose-700/80 px-2.5 py-1 rounded-full flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
              {criticalCount} {t.urgentBadge}
            </span>
          )}

          <button
            onClick={() => setIsCompact(!isCompact)}
            className="text-xs font-semibold text-slate-300 hover:text-cyan-300 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isCompact ? t.showFullDetails : t.compactView}</span>
          </button>
        </div>
      </div>

      {/* Conflicts List */}
      <div className="p-4 space-y-3">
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
                className="p-4 flex items-start justify-between gap-3 cursor-pointer select-none group"
              >
                <div className="flex items-start gap-3">
                  {style.icon}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-white tracking-tight group-hover:text-cyan-300 transition-colors">
                        {conflict.title}
                      </h4>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${style.badgeBg}`}>
                        {conflict.severity === 'CRITICAL' ? t.urgentBadge.toUpperCase() : conflict.severity}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                      {conflict.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="p-1.5 rounded-lg text-slate-400 group-hover:text-cyan-400 transition-colors shrink-0"
                >
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {/* Expandable Proof & Plain Advice */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-3 space-y-3 border-t border-slate-800/60 bg-black/30">
                  {/* Cross-Record Citation Buttons */}
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-400 block">
                      {t.foundInNotes}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {lines.map((src: any, sIdx: number) => {
                        const docId = src.docId ?? src.doc_id ?? 'DOC-REF';
                        const docType = src.docType ?? src.doc_type ?? docId;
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
                            className="text-left p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/70 hover:bg-slate-800/80 transition-all group flex flex-col justify-between cursor-pointer"
                          >
                            <div>
                              <div className="flex items-center justify-between text-xs text-cyan-300 mb-1">
                                <span className="font-semibold truncate pr-2">{docType}</span>
                                <span className="text-slate-400 group-hover:text-cyan-400 flex items-center gap-1 shrink-0 font-mono">
                                  Line {line} <ExternalLink className="w-3 h-3" />
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 line-clamp-2 italic">
                                "{text}"
                              </p>
                            </div>
                            <span className="text-[11px] text-cyan-400 mt-2 flex items-center gap-1 group-hover:text-cyan-300 font-medium">
                              {t.viewHighlightedNote} <ArrowRight className="w-3 h-3" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Plain Risk & Action */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/80">
                      <span className="font-bold text-slate-200 block mb-1">
                        {t.whyMatters}
                      </span>
                      <p className="text-slate-300 leading-relaxed">
                        {conflict.clinicalRiskExplanation || (conflict as any).clinical_risk_explanation}
                      </p>
                    </div>

                    <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/80">
                      <span className="font-bold text-teal-300 block mb-1">
                        {t.recommendedStep}
                      </span>
                      <p className="text-slate-300 leading-relaxed">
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
