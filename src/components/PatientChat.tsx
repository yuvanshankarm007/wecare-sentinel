import React, { useState } from 'react';
import { 
  Send, 
  Sparkles, 
  ShieldCheck, 
  AlertOctagon, 
  ArrowUpRight, 
  HelpCircle,
  Clock,
  CheckCircle2,
  Lock
} from 'lucide-react';
import type { QAResponse } from '../types/clinical';

interface PatientChatProps {
  chatHistory: QAResponse[];
  onAskQuestion: (query: string) => void;
  onSelectCitation: (docId: string, line: number) => void;
  presetQuestions: string[];
}

export const PatientChat: React.FC<PatientChatProps> = ({
  chatHistory,
  onAskQuestion,
  onSelectCitation,
  presetQuestions,
}) => {
  const [inputText, setInputText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onAskQuestion(inputText);
    setInputText('');
  };

  return (
    <div className="flex flex-col h-[650px] rounded-2xl border border-slate-800 bg-[#070b16] shadow-xl overflow-hidden">
      {/* Chat Header */}
      <div className="p-3.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800/60 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              Citation-Grounded Patient Q&A
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </h3>
            <p className="text-[11px] text-slate-400">
              Zero hallucination guarantee — every claim cited or escalated to doctor
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800">
          <Lock className="w-3 h-3 text-cyan-400" /> Confidence Gated
        </div>
      </div>

      {/* Preset Questions Chips */}
      <div className="p-2.5 bg-slate-950/70 border-b border-slate-800/80 overflow-x-auto flex items-center gap-1.5 shrink-0">
        <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 shrink-0">
          <HelpCircle className="w-3 h-3 text-cyan-400" /> Try:
        </span>
        {presetQuestions.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onAskQuestion(q)}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-700/60 transition-all shrink-0 whitespace-nowrap"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-950/40 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-200">Ask Your Medical Records Safely</h4>
              <p className="text-xs text-slate-400 max-w-sm">
                Try asking about medication doses, allergies, or whether a common painkiller is safe with your prescriptions.
              </p>
            </div>
          </div>
        ) : (
          chatHistory.map((item) => (
            <div key={item.id} className="space-y-3">
              {/* Patient Message */}
              <div className="flex justify-end">
                <div className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white text-xs font-medium px-3.5 py-2 rounded-2xl rounded-tr-sm max-w-[80%] shadow-md">
                  {item.question}
                </div>
              </div>

              {/* Agent Response */}
              <div className="flex justify-start">
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl rounded-tl-sm p-4 max-w-[92%] space-y-3 text-xs shadow-md">
                  {/* Status Banner / Header */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5 font-mono">
                      <Clock className="w-3 h-3 text-slate-500" /> {item.timestamp}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.confidence >= 0.8
                          ? 'bg-teal-950 text-teal-300 border border-teal-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}>
                        {Math.round(item.confidence * 100)}% Grounded
                      </span>

                      {item.clinicianStatus === 'approved_by_doctor' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Doctor Approved
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Red Flag Warning */}
                  {item.conflictWarning && (
                    <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-200 text-xs flex items-start gap-2.5">
                      <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block uppercase tracking-wider text-[10px] text-rose-300">
                          {item.conflictWarning.title}
                        </span>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-rose-200/90">
                          {item.conflictWarning.description}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Answer Text */}
                  <div className="text-slate-200 leading-relaxed whitespace-pre-line text-xs font-normal">
                    {item.answerText}
                  </div>

                  {/* Line Citations */}
                  {item.citations.length > 0 && (
                    <div className="pt-2 border-t border-slate-800 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Verified Record Citations ({item.citations.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.citations.map((c, cIdx) => (
                          <button
                            key={cIdx}
                            type="button"
                            onClick={() => onSelectCitation(c.documentId, c.lineNumber)}
                            className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 text-[11px] font-mono text-cyan-300 border border-slate-800 hover:border-cyan-600/60 transition-all flex items-center gap-1 group"
                          >
                            <span>{c.documentId}</span>
                            <span className="text-slate-500 group-hover:text-cyan-400">
                              L{c.lineNumber}
                            </span>
                            <ArrowUpRight className="w-2.5 h-2.5 text-slate-500 group-hover:text-cyan-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Doctor Escalation Notice */}
                  {item.escalate && (
                    <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-800/60 text-amber-200 text-[11px] flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <AlertOctagon className="w-3.5 h-3.5 text-amber-400" />
                        <span>{item.escalationReason || 'Forwarded to clinician queue'}</span>
                      </span>
                      <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-700/50">
                        Queued for Doctor
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-950 border-t border-slate-800">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask a question about your dosages, allergies, or prescriptions..."
            className="flex-1 bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-all"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-cyan-500/20"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </div>
      </form>
    </div>
  );
};
