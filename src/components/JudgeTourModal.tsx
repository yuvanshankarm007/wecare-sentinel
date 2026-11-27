import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  ShieldAlert, 
  FileText, 
  Lock, 
  Award
} from 'lucide-react';

interface JudgeTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToScenario: (scenarioId: string) => void;
  onSimulateQuestion: (query: string) => void;
}

export const JudgeTourModal: React.FC<JudgeTourModalProps> = ({
  isOpen,
  onClose,
  onJumpToScenario,
  onSimulateQuestion,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: 'The Real-World Crisis: Medical Record Silos',
      subtitle: 'Why medical contradictions cause fatal preventable harm',
      icon: <FileText className="w-6 h-6 text-cyan-400" />,
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            Patients regularly visit multiple specialists across different hospital systems. Each specialist issues a discharge summary or prescription, but <strong>records rarely talk to each other</strong>.
          </p>
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
            <span className="font-bold text-cyan-300 block">The Eleanor Vance Case (Case 1):</span>
            <ul className="list-disc pl-4 space-y-1 text-slate-400">
              <li><strong>Visit 1 (Oct 14):</strong> Cardiology discharges Eleanor on <strong>Warfarin (Coumadin)</strong> for Atrial Fibrillation.</li>
              <li><strong>Visit 2 (Nov 02):</strong> Orthopedics treats her knee pain and prescribes <strong>Ibuprofen 800mg TID</strong>.</li>
            </ul>
          </div>
          <p className="text-rose-300 font-semibold">
            🚨 The Orthopedic doctor did not see the earlier cardiology discharge note. Combining Warfarin and high-dose NSAIDs creates a fatal hemorrhage risk.
          </p>
        </div>
      ),
      actionLabel: 'See Contradiction Engine Catch This',
      onAction: () => {
        onJumpToScenario('CASE-1-CARDIOLOGY');
      },
    },
    {
      title: 'Cross-Document Contradiction Engine',
      subtitle: 'Deterministic medical ontology + drug hierarchy',
      icon: <ShieldAlert className="w-6 h-6 text-rose-400" />,
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            Other AI hackathon projects translate <em>single</em> documents into plain English summaries. <strong>WeCare starts where they stop:</strong>
          </p>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
              <span className="font-bold text-slate-200 block">Dose Drift Detector:</span>
              <span className="text-slate-400">Flags when Metformin jumps from 500mg to 1000mg without titration notes.</span>
            </div>
            <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
              <span className="font-bold text-slate-200 block">Buried Allergy Alert:</span>
              <span className="text-slate-400">Finds a Penicillin anaphylaxis note from 2024 buried under a 2026 surgical record.</span>
            </div>
          </div>
          <p className="text-slate-400">
            It maps colloquial brand names (<em>Motrin/Advil</em> $\rightarrow$ <em>Ibuprofen</em> $\rightarrow$ <em>NSAID</em>) to catch clinical interactions even when doctors use different terminology.
          </p>
        </div>
      ),
      actionLabel: 'Test Grounded Patient Q&A',
      onAction: () => {},
    },
    {
      title: 'Confidence-Gated Patient Q&A',
      subtitle: 'Zero hallucinations — citations or escalation',
      icon: <Lock className="w-6 h-6 text-amber-400" />,
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            When a patient asks: <em>"Can I take Advil for my knee pain?"</em>:
          </p>
          <ul className="list-disc pl-4 space-y-1 text-slate-400">
            <li>Standard LLM chatbots often give generic advice or hallucinate approval.</li>
            <li><strong>WeCare intercepts the query:</strong> It resolves Advil to an NSAID, detects the active Warfarin prescription, refuses to answer carelessly, and fires a <strong>Critical Bleeding Hazard Alert</strong> with verbatim line citations.</li>
          </ul>
          <div className="p-2.5 rounded-lg bg-teal-950/40 border border-teal-800/60 text-teal-300 text-[11px]">
            Every verified claim links directly to character/line numbers in the original hospital records.
          </div>
        </div>
      ),
      actionLabel: 'Simulate Advil Safety Query',
      onAction: () => {
        onSimulateQuestion('Can I take Advil / Ibuprofen for my knee pain?');
      },
    },
    {
      title: 'Doctor Triage & Cryptographic Audit Cert',
      subtitle: 'Human-in-the-loop sign-off with W3C WebCrypto SHA-256',
      icon: <Award className="w-6 h-6 text-teal-400" />,
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            Uncertain or contradictory inquiries are never left unresolved. They are automatically deposited into the <strong>Doctor Review Queue</strong> with an AI-drafted reply ready for one-click physician review.
          </p>
          <p>
            Upon sign-off, WeCare generates an immutable <strong>Cryptographic Clinical Audit Certificate</strong> with canonical SHA-256 hashes of all records and discrepancy logs, creating an unforgeable evidentiary trail.
          </p>
          <div className="p-3 bg-[#060a14] rounded-xl border border-cyan-800/60 font-mono text-[11px] text-cyan-300">
            Certificate: CERT-WC-2026-AUDIT · Gating: PASSED · SHA-256 Verified
          </div>
        </div>
      ),
      actionLabel: 'Explore Full Dashboard',
      onAction: () => {
        onClose();
      },
    },
  ];

  const current = steps[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[#090e1f] border border-amber-500/60 rounded-2xl shadow-2xl shadow-amber-500/10 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border-b border-amber-500/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400">
              <Sparkles className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                60-Second Judge Tour
                <span className="text-[10px] font-mono bg-amber-950 text-amber-300 px-2 py-0.5 rounded border border-amber-800">
                  Step {currentStep + 1} of {steps.length}
                </span>
              </h3>
              <p className="text-xs text-slate-400">Interactive walkthrough of WeCare Sentinel</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Body */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
              {current.icon}
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">{current.title}</h4>
              <p className="text-xs text-cyan-400">{current.subtitle}</p>
            </div>
          </div>

          <div className="pt-2">{current.content}</div>
        </div>

        {/* Footer Navigation */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            disabled={currentStep === 0}
            onClick={() => setCurrentStep(prev => prev - 1)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 flex items-center gap-1 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>

          <div className="flex items-center gap-1.5">
            {steps.map((_, idx) => (
              <span
                key={idx}
                className={`w-2 h-2 rounded-full transition-all ${
                  idx === currentStep ? 'w-5 bg-amber-400' : 'bg-slate-700'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              current.onAction();
              if (currentStep < steps.length - 1) {
                setCurrentStep(prev => prev + 1);
              } else {
                onClose();
              }
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
          >
            <span>{current.actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
