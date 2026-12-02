import React from 'react';
import { 
  ShieldCheck, 
  FileText, 
  UserCheck, 
  Sparkles, 
  Upload, 
  Award, 
  ChevronDown, 
  Stethoscope, 
  Cpu, 
  RotateCw,
  GitCompare,
  Zap,
  Flame,
  FileCode2,
  Gamepad2,
  GitBranch
} from 'lucide-react';
import type { PatientScenario } from '../services/patientScenarios';

interface NavbarProps {
  currentScenario: PatientScenario;
  allScenarios: PatientScenario[];
  onSelectScenario: (scenario: PatientScenario) => void;
  activeView: 'patient' | 'clinician' | 'diff' | 'qnx' | 'loop' | 'radar' | 'simulator' | 'cognitive';
  setActiveView: (view: 'patient' | 'clinician' | 'diff' | 'qnx' | 'loop' | 'radar' | 'simulator' | 'cognitive') => void;
  onOpenUpload: () => void;
  onOpenCertificate: () => void;
  onOpenFHIR: () => void;
  onOpenRedTeam: () => void;
  onOpenGauntlet: () => void;
  onStartJudgeTour: () => void;
  criticalConflictCount: number;
  pendingEscalationsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScenario,
  allScenarios,
  onSelectScenario,
  activeView,
  setActiveView,
  onOpenUpload,
  onOpenCertificate,
  onOpenFHIR,
  onOpenRedTeam,
  onOpenGauntlet,
  onStartJudgeTour,
  criticalConflictCount,
  pendingEscalationsCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#070b18]/95 backdrop-blur-xl border-b border-slate-800/80 shadow-lg shadow-black/40">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        {/* Top Tier: Brand, Patient Switcher, and Primary Actions */}
        <div className="py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/40">
          {/* Brand Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-blue-600 flex items-center justify-center shadow-md shadow-cyan-500/20 ring-1 ring-cyan-400/30">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5 font-sans">
                  WeCare <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">Sentinel</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-cyan-950/90 text-cyan-300 border border-cyan-800/60 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-cyan-400" /> AI Safety Agent
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Multi-Document Clinical Safety & Contradiction Audit · Ant Group LingSante MoE
              </p>
            </div>
          </div>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2">
            {/* 30s Triage Gauntlet Mini-Game Button */}
            <button
              onClick={onOpenGauntlet}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-slate-950 shadow-md shadow-cyan-500/25 transition-all flex items-center gap-1.5 cursor-pointer ring-1 ring-cyan-300/40"
              title="Play 30s Bedside Triage Gauntlet Simulator"
            >
              <Gamepad2 className="w-3.5 h-3.5 text-slate-950 fill-current" />
              <span>30s Challenge</span>
            </button>

            {/* 60s Tour Button */}
            <button
              onClick={onStartJudgeTour}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 fill-current" />
              <span className="hidden sm:inline">60s Judge Tour</span>
            </button>

            {/* Red-Team Probe Button */}
            <button
              onClick={onOpenRedTeam}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-950/80 border border-rose-800/80 hover:bg-rose-900 text-rose-200 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
              title="Adversarial Red-Team & Jailbreak Defense HUD"
            >
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Red-Team Probe</span>
            </button>

            {/* FHIR R4 Export Button */}
            <button
              onClick={onOpenFHIR}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/90 border border-slate-700/80 hover:bg-slate-800 hover:border-cyan-500/60 text-slate-200 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
              title="Export HL7 FHIR Release 4 JSON Document Bundle"
            >
              <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>FHIR R4</span>
            </button>

            {/* Ingest File Modal */}
            <button
              onClick={onOpenUpload}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/90 border border-slate-700/80 hover:bg-slate-800 hover:border-cyan-500/60 text-slate-200 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
              title="Upload New Medical Record (.zip, .pdf, .docx, .txt)"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Add Record</span>
            </button>

            {/* Audit Certificate */}
            <button
              onClick={onOpenCertificate}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/90 border border-slate-700/80 hover:bg-slate-800 hover:border-teal-500/60 text-slate-200 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
              title="View Cryptographic SHA-256 Audit Seal"
            >
              <Award className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">Audit Cert</span>
            </button>
          </div>
        </div>

        {/* Lower Tier: Patient Selector Pill + Sleek Workspace Tabs */}
        <div className="py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Patient Case Selector */}
          <div className="flex items-center gap-2 bg-[#090f22] border border-slate-800 rounded-xl px-2.5 py-1 shadow-inner">
            <span className="text-[11px] font-semibold text-slate-400">Patient:</span>
            <div className="relative">
              <select
                value={currentScenario.id}
                onChange={(e) => {
                  const found = allScenarios.find(s => s.id === e.target.value);
                  if (found) onSelectScenario(found);
                }}
                className="bg-transparent text-slate-100 text-xs font-bold py-0.5 pl-1 pr-6 focus:outline-none cursor-pointer appearance-none"
              >
                {allScenarios.map(s => (
                  <option key={s.id} value={s.id} className="bg-slate-950 text-slate-100">
                    {s.name} ({s.age}y, {s.gender}) — {s.diagnosisSummary.substring(0, 28)}...
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60 font-semibold">
              {currentScenario.mrn}
            </span>
          </div>

          {/* Segmented Workspace Navigation Tabs */}
          <nav className="flex items-center p-1 bg-slate-950/80 border border-slate-800/90 rounded-xl shadow-inner overflow-x-auto">
            <button
              onClick={() => setActiveView('patient')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                activeView === 'patient'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-bold shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Patient Q&A</span>
            </button>

            <button
              onClick={() => setActiveView('radar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                activeView === 'radar'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Hazard Radar</span>
            </button>

            <button
              onClick={() => setActiveView('simulator')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                activeView === 'simulator'
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold shadow-md shadow-indigo-500/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>What-If Sandbox</span>
            </button>

            <button
              onClick={() => setActiveView('clinician')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer relative shrink-0 ${
                activeView === 'clinician'
                  ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Doctor HUD</span>
              {(criticalConflictCount > 0 || pendingEscalationsCount > 0) && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse ml-0.5" />
              )}
            </button>

            <button
              onClick={() => setActiveView('qnx')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer relative shrink-0 ${
                activeView === 'qnx'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold shadow-md shadow-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>QNX 8.0</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping ml-0.5" />
            </button>

            <button
              onClick={() => setActiveView('loop')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer relative shrink-0 ${
                activeView === 'loop'
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold shadow-md shadow-teal-500/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Loop Engine</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 ml-0.5" />
            </button>

            <button
              onClick={() => setActiveView('cognitive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer relative shrink-0 ${
                activeView === 'cognitive'
                  ? 'bg-gradient-to-r from-cyan-500 via-teal-500 to-indigo-600 text-slate-950 font-bold shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
              title="Tree-of-Thoughts (ToT), ReAct Tool Execution & Chain-of-Thought (CoT)"
            >
              <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
              <span>ToT / ReAct</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse ml-0.5" />
            </button>

            <button
              onClick={() => setActiveView('diff')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                activeView === 'diff'
                  ? 'bg-slate-800 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Visit Diff</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
