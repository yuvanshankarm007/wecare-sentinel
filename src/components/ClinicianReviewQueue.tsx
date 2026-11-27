import React, { useState } from 'react';
import { 
  UserCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Edit3, 
  ShieldCheck, 
  FileCheck2,
  Clock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { QAResponse } from '../types/clinical';

interface ClinicianReviewQueueProps {
  queueItems: QAResponse[];
  onApproveDraft: (itemId: string, approvedText: string) => void;
  onOpenCertificate: () => void;
  patientName: string;
}

export const ClinicianReviewQueue: React.FC<ClinicianReviewQueueProps> = ({
  queueItems,
  onApproveDraft,
  onOpenCertificate,
  patientName,
}) => {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [customReplies, setCustomReplies] = useState<Record<string, string>>({});

  const handleApprove = (item: QAResponse) => {
    const textToApprove = customReplies[item.id] || item.aiDraftForClinician || item.answerText;
    onApproveDraft(item.id, textToApprove);
    setEditingItemId(null);

    // Trigger celebratory confetti
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
    });
  };

  const pendingItems = queueItems.filter(i => i.clinicianStatus === 'pending_review');
  const approvedItems = queueItems.filter(i => i.clinicianStatus === 'approved_by_doctor');

  return (
    <div className="space-y-5">
      {/* Clinician HUD Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-900/40 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center">
              <UserCheck className="w-4 h-4 text-indigo-400" />
            </div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Clinician Triage & Escalation Console
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Human-in-the-loop review for uncertain or contradictory patient safety queries ({patientName})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] font-bold text-slate-400 uppercase block">Pending Review</span>
            <span className="text-lg font-mono font-bold text-amber-400">{pendingItems.length} items</span>
          </div>

          <button
            onClick={onOpenCertificate}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/30"
          >
            <FileCheck2 className="w-4 h-4" />
            Audit Certificate
          </button>
        </div>
      </div>

      {/* Pending Reviews List */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          Active Escalations Requiring Attending Sign-Off ({pendingItems.length})
        </h3>

        {pendingItems.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <h4 className="text-sm font-bold text-slate-200">All Patient Inquiries Reconciled</h4>
            <p className="text-xs text-slate-400">
              No pending clinical safety contradictions or ungrounded questions await sign-off.
            </p>
          </div>
        ) : (
          pendingItems.map((item) => {
            const isEditing = editingItemId === item.id;
            const currentDraft = customReplies[item.id] !== undefined
              ? customReplies[item.id]
              : item.aiDraftForClinician || item.answerText;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800 bg-[#090e1d] p-4 space-y-3.5 shadow-md"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-2.5">
                  <div>
                    <span className="text-[11px] font-bold text-indigo-400 font-mono block">
                      {item.id}
                    </span>
                    <h4 className="text-xs font-semibold text-slate-200 mt-0.5">
                      Patient Question: <span className="text-cyan-300">"{item.question}"</span>
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-800/80">
                      Confidence: {Math.round(item.confidence * 100)}%
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" /> {item.timestamp}
                    </span>
                  </div>
                </div>

                {/* Escalation Context Reason */}
                <div className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-900/40 text-amber-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span><strong>Gating Reason:</strong> {item.escalationReason}</span>
                </div>

                {/* AI-Drafted Response For Clinician */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-cyan-400" />
                      AI-Drafted Clinical Reply (One-Click Sign-off)
                    </span>
                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItemId(item.id);
                          if (customReplies[item.id] === undefined) {
                            setCustomReplies(prev => ({
                              ...prev,
                              [item.id]: item.aiDraftForClinician || item.answerText,
                            }));
                          }
                        }}
                        className="text-[11px] text-slate-400 hover:text-cyan-400 flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> Edit Note
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        value={currentDraft}
                        onChange={(e) => setCustomReplies(prev => ({ ...prev, [item.id]: e.target.value }))}
                        rows={3}
                        className="w-full bg-slate-950 border border-cyan-500/70 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingItemId(null)}
                          className="px-2.5 py-1 text-xs text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#050811] p-3 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed font-sans">
                      {currentDraft}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleApprove(item)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve & Forward to Patient
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Resolved / Approved History */}
      {approvedItems.length > 0 && (
        <div className="space-y-2 pt-4 border-t border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Approved & Verified Clinical Audit Records ({approvedItems.length})
          </h4>
          <div className="space-y-2">
            {approvedItems.map(item => (
              <div
                key={item.id}
                className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-300">"{item.question}"</span>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{item.answerText}</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-md border border-emerald-800 shrink-0">
                  Signed & Sent
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
