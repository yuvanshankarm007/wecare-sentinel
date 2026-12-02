import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  TrendingDown, 
  Database,
  RotateCw,
  Sliders,
  Pill,
  Cpu
} from 'lucide-react';
import { 
  simulateCounterfactual, 
  adoptCounterfactual, 
  fetchCounterfactualPresets,
  type CounterfactualSimulation,
  type CounterfactualPreset
} from '../services/apiClient';
import type { PatientScenario } from '../services/patientScenarios';

interface CounterfactualSimulatorProps {
  currentScenario: PatientScenario;
  onRegimenAdopted: () => void;
  showNotification: (msg: string) => void;
}

export const CounterfactualSimulator: React.FC<CounterfactualSimulatorProps> = ({
  currentScenario,
  onRegimenAdopted,
  showNotification,
}) => {
  const [presets, setPresets] = useState<CounterfactualPreset[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('SUB-IBU-ACET');
  const [originalDrug, setOriginalDrug] = useState<string>('ibuprofen');
  const [replacementDrug, setReplacementDrug] = useState<string>('acetaminophen');
  const [replacementDose, setReplacementDose] = useState<string>('650mg PO q6h PRN');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [isAdopting, setIsAdopting] = useState<boolean>(false);
  const [simulationResult, setSimulationResult] = useState<CounterfactualSimulation | null>(null);

  useEffect(() => {
    fetchCounterfactualPresets().then(data => {
      setPresets(data);
      if (data.length > 0) {
        const first = data[0];
        setSelectedPresetId(first.id);
        setOriginalDrug(first.original_drug);
        setReplacementDrug(first.replacement_drug);
        setReplacementDose(first.replacement_dose);
      }
    });
  }, []);

  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const p = presets.find(item => item.id === presetId);
    if (p) {
      setOriginalDrug(p.original_drug);
      setReplacementDrug(p.replacement_drug);
      setReplacementDose(p.replacement_dose);
      setSimulationResult(null);
    }
  };

  const handleRunSimulation = async () => {
    setIsSimulating(true);
    try {
      const res = await simulateCounterfactual(
        currentScenario.id,
        originalDrug,
        replacementDrug,
        replacementDose
      );
      setSimulationResult(res);
      showNotification(`Multiverse simulation complete: Hazard reduced by ${res.delta.hazard_reduction_pct}%.`);
    } catch {
      showNotification('Simulation error occurred.');
    } finally {
      setIsSimulating(false);
    }
  };

  const handleAdoptRegimen = async () => {
    if (!simulationResult) return;
    setIsAdopting(true);
    try {
      await adoptCounterfactual(
        currentScenario.id,
        originalDrug,
        replacementDrug,
        replacementDose,
        'Clinician approved counterfactual safety substitution'
      );
      showNotification(`Reconciled regimen adopted into SQLite for ${currentScenario.name}.`);
      onRegimenAdopted();
    } catch {
      showNotification('Failed to adopt regimen into database.');
    } finally {
      setIsAdopting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-indigo-800/60 bg-gradient-to-r from-[#0a0f29] via-[#091230] to-[#0a1835] p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-950 border border-indigo-700/80 flex items-center justify-center text-indigo-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Counterfactual "What-If" Clinical Simulator
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                Multiverse Sandbox
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              Model hypothetical drug substitutions in a sandboxed clinical replica. Re-run Loop Reflexion cycles and compute 
              real-time hazard deltas before modifying patient EHR records in SQLite.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunSimulation}
              disabled={isSimulating}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-500 via-cyan-500 to-teal-400 text-slate-950 shadow-lg shadow-cyan-500/20 hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSimulating ? (
                <>
                  <RotateCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Simulating Cycles...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                  <span>Run What-If Simulation</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Control Panel & Preset Selectors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Preset Scenarios (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800/80 bg-[#070b17] p-4 space-y-3 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              Evidence-Based Substitution Presets
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Curated Guidelines</span>
          </div>

          <div className="space-y-2">
            {presets.map(p => {
              const isSelected = selectedPresetId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelectPreset(p.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-cyan-500/80 bg-cyan-950/30 ring-1 ring-cyan-500/40'
                      : 'border-slate-800/60 bg-slate-900/40 hover:bg-slate-900 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">
                      {p.original_drug.toUpperCase()} → {p.replacement_drug.toUpperCase()}
                    </span>
                    <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                      {p.replacement_dose}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {p.rationale}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Custom Drug Input Fields */}
          <div className="pt-2 border-t border-slate-800/60 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Custom Multiverse Parameters
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Target Drug to Remove</label>
                <input
                  type="text"
                  value={originalDrug}
                  onChange={e => setOriginalDrug(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Substitute Drug</label>
                <input
                  type="text"
                  value={replacementDrug}
                  onChange={e => setReplacementDrug(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Dosing & Route</label>
              <input
                type="text"
                value={replacementDose}
                onChange={e => setReplacementDose(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right: Simulation Delta HUD (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {simulationResult ? (
            <div className="rounded-2xl border border-slate-800/80 bg-[#070b17] p-5 space-y-5 shadow-2xl">
              {/* Top Delta Summary Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl border border-rose-900/60 bg-rose-950/20 text-center space-y-1">
                  <span className="text-[10px] uppercase font-bold text-rose-400">Baseline Hazard</span>
                  <div className="text-2xl font-black text-rose-300 font-mono">
                    {simulationResult.baseline.hazard_score_pct}%
                  </div>
                  <span className="text-[10px] text-rose-400/80">
                    {simulationResult.baseline.critical_flags} Critical Flags
                  </span>
                </div>

                <div className="p-3.5 rounded-xl border border-teal-900/60 bg-teal-950/20 text-center space-y-1">
                  <span className="text-[10px] uppercase font-bold text-teal-400">What-If Hazard</span>
                  <div className="text-2xl font-black text-teal-300 font-mono">
                    {simulationResult.counterfactual.hazard_score_pct}%
                  </div>
                  <span className="text-[10px] text-teal-400/80">
                    {simulationResult.counterfactual.critical_flags} Critical Flags
                  </span>
                </div>

                <div className="p-3.5 rounded-xl border border-cyan-800 bg-cyan-950/30 text-center space-y-1">
                  <span className="text-[10px] uppercase font-bold text-cyan-400">Risk Reduction</span>
                  <div className="text-2xl font-black text-cyan-300 font-mono flex items-center justify-center gap-1">
                    <TrendingDown className="w-5 h-5 text-cyan-400" />
                    <span>-{simulationResult.delta.hazard_reduction_pct}%</span>
                  </div>
                  <span className="text-[10px] text-cyan-400/80">
                    {simulationResult.delta.critical_flags_eliminated} Flags Resolved
                  </span>
                </div>
              </div>

              {/* Resolved Conflicts Card */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Contradictions Neutralized in Multiverse Sandbox
                </h4>
                {simulationResult.delta.resolved_conflicts.length > 0 ? (
                  <div className="space-y-2">
                    {simulationResult.delta.resolved_conflicts.map((c, i) => (
                      <div key={i} className="p-3 rounded-xl border border-emerald-800/60 bg-emerald-950/30 flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-white">{c.title}</div>
                          <p className="text-[11px] text-emerald-200/80 mt-0.5 leading-relaxed">
                            {c.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/40 text-xs text-slate-400">
                    No preexisting contradictions were eliminated by this specific substitution.
                  </div>
                )}
              </div>

              {/* Pharmacodynamic Mechanism Explanation */}
              <div className="p-4 rounded-xl border border-indigo-900/60 bg-indigo-950/20 space-y-2">
                <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-indigo-400" />
                  Pharmacodynamic Mechanism Analysis
                </h4>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {simulationResult.pharmacodynamic_mechanism}
                </p>
                <div className="pt-2 border-t border-indigo-900/40 text-[11px] text-slate-400 flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Bedside Interlock Status: </span>
                  <strong className={simulationResult.qnx_interlock_safe ? 'text-emerald-400' : 'text-rose-400'}>
                    {simulationResult.qnx_interlock_safe ? 'ARMED & SAFE (0 DRUG CONFLICTS)' : 'LOCKED'}
                  </strong>
                </div>
              </div>

              {/* 1-Click Adopt Button */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
                <span className="text-xs text-slate-400">
                  Ready to apply this counterfactual regimen to EHR database?
                </span>
                <button
                  onClick={handleAdoptRegimen}
                  disabled={isAdopting}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>{isAdopting ? 'Updating SQLite...' : 'Adopt Regimen into EHR'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-950/60 border border-indigo-800/60 flex items-center justify-center mx-auto text-indigo-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  No Active Multiverse Simulation
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Select a preset on the left and click "Run What-If Simulation" to preview how drug substitutions change hazard scores and eliminate lethal contraindications.
                </p>
              </div>
              <button
                onClick={handleRunSimulation}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>Simulate Warfarin + Acetaminophen</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
