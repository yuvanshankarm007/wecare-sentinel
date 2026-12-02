import React from 'react';
import { GitCompare, PlusCircle, MinusCircle, TrendingUp, TrendingDown } from 'lucide-react';
import type { MedicationDiff } from '../types/clinical';

interface MedicationDiffViewProps {
  diffs: MedicationDiff[];
}

export const MedicationDiffView: React.FC<MedicationDiffViewProps> = ({ diffs }) => {
  if (diffs.length === 0) {
    return (
      <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/40 text-center text-xs text-slate-400">
        No dosage changes or prescription changes detected between visits.
      </div>
    );
  }

  const getStatusBadge = (status: MedicationDiff['status']) => {
    switch (status) {
      case 'newly_added':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
            <PlusCircle className="w-3 h-3 text-emerald-400" /> Newly Prescribed
          </span>
        );
      case 'discontinued':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800 flex items-center gap-1">
            <MinusCircle className="w-3 h-3 text-rose-400" /> Discontinued / Omitted
          </span>
        );
      case 'increased':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-amber-400" /> Dose Increased
          </span>
        );
      case 'decreased':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-800 flex items-center gap-1">
            <TrendingDown className="w-3 h-3 text-blue-400" /> Dose Reduced
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <GitCompare className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Cross-Visit Medication Reconciliation Diff ({diffs.length})
          </h2>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">
          Automated EHR Change Tracking
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#070b16]">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Medication</th>
              <th className="py-3 px-4">Previous Visit Regimen</th>
              <th className="py-3 px-4">Current Visit Regimen</th>
              <th className="py-3 px-4">Audit Status</th>
              <th className="py-3 px-4">Records Referenced</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {diffs.map((diff: any, idx: number) => {
              const prevDose = diff.previousDose ?? diff.previous_dose ?? '-';
              const currDose = diff.currentDose ?? diff.current_dose ?? '-';
              const sourceDocs: string[] = diff.sourceDocs ?? diff.source_docs ?? [];
              return (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-bold text-white font-mono">
                    {diff.drug}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono">
                    {prevDose}
                  </td>
                  <td className="py-3 px-4 font-bold text-cyan-300 font-mono">
                    {currDose}
                  </td>
                  <td className="py-3 px-4">
                    {getStatusBadge(diff.status)}
                  </td>
                  <td className="py-3 px-4 text-[11px] text-slate-500 font-mono">
                    {sourceDocs.length > 0 ? sourceDocs.join(' ↔ ') : 'Verified Encounter'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
