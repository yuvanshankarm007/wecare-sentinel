import React from 'react';
import { 
  ShieldCheck, 
  FileText, 
  UserCheck, 
  Sparkles, 
  Upload, 
  Award,
  ChevronDown,
  Stethoscope
} from 'lucide-react';
import type { PatientScenario } from '../services/patientScenarios';

interface NavbarProps {
  currentScenario: PatientScenario;
  allScenarios: PatientScenario[];
  onSelectScenario: (scenario: PatientScenario) => void;
  activeView: 'patient' | 'clinician' | 'diff';
  setActiveView: (view: 'patient' | 'clinician' | 'diff') => void;
  onOpenUpload: () => void;
  onOpenCertificate: () => void;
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
  onStartJudgeTour,
  criticalConflictCount,
  pendingEscalationsCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#090d1a]/95 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Logo and Status */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 via-teal-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/30">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
                WeCare <span className="text-cyan-400">Sentinel</span>
              </span>
              <span className="px-2 py-0.5 text-[11px] font-semibold bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-cyan-400" /> AI Safety Agent
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Multi-Document Clinical Contradiction Audit & Grounded Patient Q&A
            </p>
          </div>
        </div>

        {/* Patient Case Switcher */}
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-lg p-1">
          <span className="text-xs text-slate-400 font-medium px-2 hidden sm:inline">Patient:</span>
          <div className="relative">
            <select
              value={currentScenario.id}
              onChange={(e) => {
                const found = allScenarios.find(s => s.id === e.target.value);
                if (found) onSelectScenario(found);
              }}
              className="bg-slate-950 text-slate-200 text-xs font-medium py-1.5 pl-3 pr-8 rounded-md border border-slate-700/70 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer appearance-none"
            >
              {allScenarios.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.age}y, {s.gender}) — {s.diagnosisSummary.substring(0, 32)}...
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* View Switcher & Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {/* View Tabs */}
          <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-0.5">
            <button
              onClick={() => setActiveView('patient')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeView === 'patient'
                  ? 'bg-cyan-500 text-white shadow-sm shadow-cyan-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Patient Q&A
            </button>

            <button
              onClick={() => setActiveView('clinician')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 relative ${
                activeView === 'clinician'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Doctor Audit HUD
              {(criticalConflictCount > 0 || pendingEscalationsCount > 0) && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse ml-0.5" />
              )}
            </button>
          </div>

          {/* 60s Tour Button */}
          <button
            onClick={onStartJudgeTour}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110 shadow-sm shadow-amber-500/20 transition-all flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5 fill-current" />
            60s Judge Tour
          </button>

          {/* Upload Document */}
          <button
            onClick={onOpenUpload}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-700/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all flex items-center gap-1.5"
            title="Upload New Medical Record"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Add Record</span>
          </button>

          {/* Verify Certificate */}
          <button
            onClick={onOpenCertificate}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-700/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all flex items-center gap-1.5"
            title="View Cryptographic Audit Certificate"
          >
            <Award className="w-3.5 h-3.5 text-teal-400" />
            <span className="hidden sm:inline">Audit Cert</span>
          </button>
        </div>
      </div>
    </header>
  );
};
