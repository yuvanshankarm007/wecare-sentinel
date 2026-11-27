import React from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Info, 
  ExternalLink, 
  CheckCircle2, 
  ArrowRight
} from 'lucide-react';
import type { Conflict, ConflictSeverity } from '../types/clinical';

interface ConflictMatrixProps {
  conflicts: Conflict[];
  onSelectLine: (docId: string, line: number) => void;
}

export const ConflictMatrix: React.FC<ConflictMatrixProps> = ({
  conflicts,
  onSelectLine,
}) => {
  if (conflicts.length === 0) {
    return (
      <div className="rounded-xl border border-teal-800/60 bg-teal-950/30 p-6 text-center space-y-2">
        <CheckCircle2 className="w-8 h-8 text-teal-400 mx-auto" />
        <h3 className="text-sm font-bold text-teal-200">Zero Clinical Contradictions Detected</h3>
        <p className="text-xs text-teal-300/80 max-w-md mx-auto">
          All dosages, allergy records, and therapeutic regimens match across cross-visit documentation.
        </p>
      </div>
    );
  }

  const getSeverityStyle = (severity: ConflictSeverity) => {
    switch (severity) {
      case 'CRITICAL':
        return {
          badgeBg: 'bg-rose-950/80 text-rose-300 border-rose-800/80',
          border: 'border-rose-900/60 bg-gradient-to-br from-rose-950/20 to-slate-900/80',
          icon: <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />,
        };
      case 'HIGH':
        return {
          badgeBg: 'bg-orange-950/80 text-orange-300 border-orange-800/80',
          border: 'border-orange-900/60 bg-gradient-to-br from-orange-950/20 to-slate-900/80',
          icon: <AlertTriangle className="w-5 h-5 text-orange-400 shrink-0" />,
        };
      default:
        return {
          badgeBg: 'bg-amber-950/80 text-amber-300 border-amber-800/80',
          border: 'border-amber-900/60 bg-gradient-to-br from-amber-950/20 to-slate-900/80',
          icon: <Info className="w-5 h-5 text-amber-400 shrink-0" />,
        };
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Clinical Safety & Contradiction Audit ({conflicts.length})
          </h2>
        </div>
        <span className="text-[11px] text-rose-300 bg-rose-950/60 border border-rose-900/60 px-2 py-0.5 rounded-full font-semibold">
          {conflicts.filter(c => c.severity === 'CRITICAL').length} Critical Safety Flags
        </span>
      </div>

      <div className="space-y-3.5">
        {conflicts.map((conflict) => {
          const style = getSeverityStyle(conflict.severity);

          return (
            <div
              key={conflict.id}
              className={`rounded-xl border p-4 space-y-3 transition-all hover:shadow-lg ${style.border}`}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {style.icon}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-white tracking-tight">
                        {conflict.title}
                      </h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${style.badgeBg}`}>
                        {conflict.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {conflict.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Source Contradiction Comparison */}
              <div className="bg-[#060a14] rounded-lg p-3 border border-slate-800/90 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Cross-Record Citation Evidence
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {conflict.sourceLines.map((src, sIdx) => (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => onSelectLine(src.docId, src.line)}
                      className="text-left p-2.5 rounded-md bg-slate-900/90 border border-slate-800 hover:border-cyan-500/60 hover:bg-slate-800/60 transition-all group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300 mb-1">
                          <span className="font-semibold">{src.docId}</span>
                          <span className="text-slate-500 group-hover:text-cyan-400 flex items-center gap-0.5">
                            Line {src.line} <ExternalLink className="w-2.5 h-2.5" />
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 font-mono line-clamp-2">
                          "{src.text}"
                        </p>
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1.5 flex items-center gap-1 group-hover:text-cyan-400">
                        Jump to document line <ArrowRight className="w-2.5 h-2.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pathophysiology & Clinical Action */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
                <div className="bg-slate-900/60 rounded-lg p-2.5 border border-slate-800/60">
                  <span className="font-bold text-slate-300 text-[11px] block mb-1">
                    Clinical Pathophysiological Risk:
                  </span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    {conflict.clinicalRiskExplanation}
                  </p>
                </div>

                <div className="bg-slate-900/60 rounded-lg p-2.5 border border-slate-800/60">
                  <span className="font-bold text-teal-300 text-[11px] block mb-1">
                    Recommended Reconciliation Action:
                  </span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    {conflict.recommendedAction}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
