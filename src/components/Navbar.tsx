import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquareHeart, 
  FileText, 
  UserCheck, 
  Sparkles, 
  Upload, 
  Award, 
  ChevronDown, 
  Stethoscope, 
  Cpu, 
  RotateCw,
  Zap,
  Flame,
  FileCode2,
  Gamepad2,
  GitBranch,
  SlidersHorizontal,
  ArrowLeftRight,
  Globe
} from 'lucide-react';
import type { PatientScenario } from '../services/patientScenarios';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';

export type WorkspaceView =
  | 'patient'
  | 'radar'
  | 'simulator'
  | 'records'
  | 'clinician'
  | 'qnx'
  | 'loop'
  | 'cognitive'
  | 'diff';

interface NavbarProps {
  currentScenario: PatientScenario;
  allScenarios: PatientScenario[];
  onSelectScenario: (scenario: PatientScenario) => void;
  activeView: WorkspaceView;
  setActiveView: (view: WorkspaceView) => void;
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
  const [labOpen, setLabOpen] = useState(false);
  const labRef = useRef<HTMLDivElement>(null);
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (labRef.current && !labRef.current.contains(e.target as Node)) {
        setLabOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isLabView = activeView === 'qnx' || activeView === 'loop' || activeView === 'cognitive';
  const alertTotal = Math.max(criticalConflictCount, pendingEscalationsCount);

  return (
    <header className="sticky top-0 z-40 bg-[#070c1a]/95 backdrop-blur-xl border-b border-slate-800/80 shadow-lg shadow-black/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Row: Clean Brand + Patient Picker + 3 Calm Actions */}
        <div className="py-3.5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/50">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center shadow-md shadow-cyan-500/20">
              <Stethoscope className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg tracking-tight text-white leading-tight">
                WeCare <span className="text-cyan-400">Sentinel</span>
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                {t.brandSubtitle}
              </p>
            </div>
          </div>

          {/* Right Controls: Language Picker + Patient Switcher + Upload + Tour + Tech Lab */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Language Switcher */}
            <div
              className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-700/80 rounded-xl px-2.5 py-2"
              title="Switch display and voice language"
            >
              <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
              <div className="relative">
                <select
                  aria-label="Language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                  className="bg-transparent text-white text-xs sm:text-sm font-semibold pr-5 focus:outline-none cursor-pointer appearance-none"
                >
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code} className="bg-slate-950 text-slate-100">
                      {lang.nativeLabel}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Patient Dropdown */}
            <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2">
              <span className="text-xs text-slate-400 font-medium hidden md:inline">{t.patientLabel}</span>
              <div className="relative">
                <select
                  value={currentScenario.id}
                  onChange={(e) => {
                    const found = allScenarios.find(s => s.id === e.target.value);
                    if (found) onSelectScenario(found);
                  }}
                  className="bg-transparent text-white text-xs sm:text-sm font-semibold pr-6 focus:outline-none cursor-pointer appearance-none"
                >
                  {allScenarios.map(s => (
                    <option key={s.id} value={s.id} className="bg-slate-950 text-slate-100">
                      {s.name} ({s.age}y, {s.gender})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Primary CTA: Upload Records */}
            <button
              onClick={onOpenUpload}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Upload className="w-4 h-4" />
              <span>{t.uploadRecords}</span>
            </button>

            {/* Quick Tour */}
            <button
              onClick={onStartJudgeTour}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Take a quick guided tour"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">{t.guide}</span>
            </button>

            {/* Tech & Judge Lab Dropdown */}
            <div className="relative" ref={labRef}>
              <button
                onClick={() => setLabOpen(prev => !prev)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                  isLabView || labOpen
                    ? 'bg-indigo-950/90 border-indigo-500/70 text-indigo-200'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
                <span className="hidden md:inline">{t.advancedLab}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${labOpen ? 'rotate-180' : ''}`} />
              </button>

              {labOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#0a1024] border border-slate-700/90 shadow-2xl p-2 z-50 space-y-1">
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    AI &amp; Safety Engineering
                  </div>

                  <button
                    onClick={() => { setActiveView('cognitive'); setLabOpen(false); }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeView === 'cognitive' ? 'bg-cyan-950/80 text-cyan-200' : 'text-slate-200 hover:bg-slate-800/80'
                    }`}
                  >
                    <GitBranch className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div>
                      <div className="font-semibold">AI Reasoning Studio</div>
                      <div className="text-[11px] text-slate-400">GoT, MCTS, ToT, ReAct &amp; CoT</div>
                    </div>
                  </button>

                  <button
                    onClick={() => { setActiveView('loop'); setLabOpen(false); }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeView === 'loop' ? 'bg-cyan-950/80 text-cyan-200' : 'text-slate-200 hover:bg-slate-800/80'
                    }`}
                  >
                    <RotateCw className="w-4 h-4 text-teal-400 shrink-0" />
                    <div>
                      <div className="font-semibold">4-Cycle Self-Check Loop</div>
                      <div className="text-[11px] text-slate-400">Zero-hallucination reflexion audit</div>
                    </div>
                  </button>

                  <button
                    onClick={() => { setActiveView('qnx'); setLabOpen(false); }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center gap-3 transition-colors cursor-pointer ${
                      activeView === 'qnx' ? 'bg-cyan-950/80 text-cyan-200' : 'text-slate-200 hover:bg-slate-800/80'
                    }`}
                  >
                    <Cpu className="w-4 h-4 text-blue-400 shrink-0" />
                    <div>
                      <div className="font-semibold">Bedside Pump Auto-Stop</div>
                      <div className="text-[11px] text-slate-400">QNX 8.0 hardware safety interlock</div>
                    </div>
                  </button>

                  <div className="border-t border-slate-800 my-1.5" />
                  <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Verification &amp; Interactive Tools
                  </div>

                  <button
                    onClick={() => { onOpenGauntlet(); setLabOpen(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <Gamepad2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <div className="font-semibold">30s Safety Challenge</div>
                      <div className="text-[11px] text-slate-400">Interactive bedside triage game</div>
                    </div>
                  </button>

                  <button
                    onClick={() => { onOpenRedTeam(); setLabOpen(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <Flame className="w-4 h-4 text-rose-400 shrink-0" />
                    <div>
                      <div className="font-semibold">Security &amp; Jailbreak Test</div>
                      <div className="text-[11px] text-slate-400">Red-team safety probe</div>
                    </div>
                  </button>

                  <button
                    onClick={() => { onOpenFHIR(); setLabOpen(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <FileCode2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div>
                      <div className="font-semibold">Hospital Export (FHIR R4)</div>
                      <div className="text-[11px] text-slate-400">Download standard EHR JSON</div>
                    </div>
                  </button>

                  <button
                    onClick={() => { onOpenCertificate(); setLabOpen(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-teal-400 shrink-0" />
                    <div>
                      <div className="font-semibold">Tamper-Proof Audit Seal</div>
                      <div className="text-[11px] text-slate-400">SHA-256 verification certificate</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Row: Clean, Airy 5 Plain-English Navigation Tabs */}
        <nav className="py-2.5 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveView('patient')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeView === 'patient'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70 border border-transparent'
            }`}
          >
            <MessageSquareHeart className="w-4 h-4" />
            <span>{t.tabAsk}</span>
          </button>

          <button
            onClick={() => setActiveView('radar')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeView === 'radar'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70 border border-transparent'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>{t.tabMap}</span>
          </button>

          <button
            onClick={() => setActiveView('simulator')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeView === 'simulator'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70 border border-transparent'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>{t.tabSwaps}</span>
          </button>

          <button
            onClick={() => setActiveView('records')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeView === 'records' || activeView === 'diff'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70 border border-transparent'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{t.tabRecords}</span>
          </button>

          <button
            onClick={() => setActiveView('clinician')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeView === 'clinician'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70 border border-transparent'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>{t.tabDoctor}</span>
            {alertTotal > 0 && (
              <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-rose-500 text-white leading-none">
                {alertTotal}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};
