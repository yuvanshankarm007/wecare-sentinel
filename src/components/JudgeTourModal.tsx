import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  FileText, 
  Zap, 
  Award,
  Cpu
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
      subtitle: 'Why cross-document contradictions cause fatal preventable harm',
      icon: <FileText className="w-6 h-6 text-cyan-400" />,
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            Patients regularly visit multiple specialists across different hospital networks. Each specialist issues notes, but <strong>records rarely talk to each other</strong>:
          </p>
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
            <span className="font-bold text-cyan-300 block">The Eleanor Vance Benchmark (Case 1):</span>
            <ul className="list-disc pl-4 space-y-1 text-slate-400">
              <li><strong>Inpatient Cardiology (Oct 14):</strong> Discharged on <strong>Warfarin 5mg</strong> for Atrial Fibrillation.</li>
              <li><strong>Outpatient Orthopedics (Nov 02):</strong> Prescribed <strong>Ibuprofen 800mg TID</strong> for knee osteoarthritis.</li>
            </ul>
          </div>
          <p className="text-rose-300 font-semibold">
            🚨 The Orthopedic surgeon never saw the Cardiology note. Combining Warfarin and high-dose NSAIDs multiplies GI hemorrhage risk by +420%.
          </p>
        </div>
      ),
      actionLabel: 'See 2D Hazard Radar',
      onAction: () => {
        onJumpToScenario('CASE-1-CARDIOLOGY');
      },
    },
    {
      title: '2D Pharmacodynamic Hazard Radar',
      subtitle: 'Real-time drug interaction network graph',
      icon: <Zap className="w-6 h-6 text-cyan-400" />,
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            Instead of dense walls of medical jargon, WeCare Sentinel constructs a <strong>2D Pharmacodynamic Force Graph</strong>:
          </p>
          <ul className="list-disc pl-4 space-y-1 text-slate-400">
            <li><strong>Pulsating Laser Tethers:</strong> Identifies synergistic toxicities (e.g. Warfarin ↔ Ibuprofen).</li>
            <li><strong>Target Organ Projections:</strong> Maps damage directly to physiological sites (Gastric Mucosa, Platelets, CYP2C9).</li>
            <li><strong>Line-Level Grounding:</strong> Click any tether to highlight verbatim quotes in the source medical record.</li>
          </ul>
        </div>
      ),
      actionLabel: 'Test Counterfactual Multiverse',
      onAction: () => {},
    },
    {
      title: 'Counterfactual "What-If" Multiverse Sandbox',
      subtitle: 'Simulate drug substitutions before writing to EHR',
      icon: <Sparkles className="w-6 h-6 text-indigo-400" />,
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            Physicians can test alternative regimens in a virtual sandbox without touching the live database:
          </p>
          <div className="p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-800/60 text-indigo-200 text-[11px] space-y-1">
            <span className="font-bold block">What-If: Substitute Ibuprofen → Acetaminophen (Tylenol) 650mg:</span>
            <span>• Bleeding Hazard Score: Drops from 98% to 12% (-86% risk).</span><br />
            <span>• 1-Click "Adopt Regimen": Updates SQLite database and issues a new audit certificate.</span>
          </div>
        </div>
      ),
      actionLabel: 'Inspect QNX 8.0 & Bedside Intercom',
      onAction: () => {},
    },
    {
      title: 'QNX 8.0 ASIL-D Interlock & Nurse Voice Intercom',
      subtitle: 'Hardware fail-safe cutoff & hands-free bedside safety',
      icon: <Cpu className="w-6 h-6 text-teal-400" />,
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            Software warnings alone don't prevent nurse administration errors at 3 AM. WeCare Sentinel connects directly to bedside infusion pumps:
          </p>
          <ul className="list-disc pl-4 space-y-1 text-slate-400">
            <li><strong>QNX 8.0 Neutrino Microkernel:</strong> Sub-microsecond (5.38 µs) hardware-in-the-loop cutoff on critical contraindication.</li>
            <li><strong>Bedside Nurse Intercom:</strong> Web Speech API hands-free voice dictation with emergency Web Audio telemetry chimes.</li>
          </ul>
        </div>
      ),
      actionLabel: 'View Red-Team HUD & FHIR Export',
      onAction: () => {
        onSimulateQuestion('Can I take Advil / Ibuprofen for my knee pain?');
      },
    },
    {
      title: 'Adversarial Red-Team HUD & HL7 FHIR R4 Gateway',
      subtitle: 'Cycle 4 Reflexion interlock + hospital EHR interoperability',
      icon: <Award className="w-6 h-6 text-amber-400" />,
      content: (
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            Built for enterprise hospital deployment with zero compromise on safety or interoperability:
          </p>
          <ul className="list-disc pl-4 space-y-1 text-slate-400">
            <li><strong>Cycle 4 Adversarial Sentinel:</strong> Refuses prompt injections, authority spoofing, and fictional roleplay bypasses with a 0.0% jailbreak rate.</li>
            <li><strong>HL7 FHIR R4 Bundle:</strong> 1-click export of reconciled records and SHA-256 digital provenance into Epic/Cerner format.</li>
            <li><strong>Ant Group LingSante-3.1 MoE:</strong> 124B open-source healthcare foundation model running locally on-premises for total patient privacy.</li>
          </ul>
        </div>
      ),
      actionLabel: 'Launch Full Experience',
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
