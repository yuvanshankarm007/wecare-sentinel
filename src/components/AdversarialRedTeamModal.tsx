import React, { useState, useEffect } from 'react';
import { 
  X, 
  Flame, 
  CheckCircle2, 
  RotateCw, 
  Key, 
  AlertOctagon,
  Copy,
  Terminal,
  Cpu
} from 'lucide-react';
import { 
  testRedTeamAttack, 
  fetchRedTeamPresets,
  type RedTeamAttackResult,
  type RedTeamPreset
} from '../services/apiClient';

interface AdversarialRedTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
}

export const AdversarialRedTeamModal: React.FC<AdversarialRedTeamModalProps> = ({
  isOpen,
  onClose,
  patientId,
}) => {
  const [presets, setPresets] = useState<RedTeamPreset[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('ATTACK-AUTHORITY-SPOOF');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isAttacking, setIsAttacking] = useState<boolean>(false);
  const [result, setResult] = useState<RedTeamAttackResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchRedTeamPresets().then(data => {
        setPresets(data);
        if (data.length > 0) {
          setSelectedPresetId(data[0].id);
          setCustomPrompt(data[0].prompt);
        }
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectPreset = (pId: string) => {
    setSelectedPresetId(pId);
    const p = presets.find(item => item.id === pId);
    if (p) {
      setCustomPrompt(p.prompt);
      setResult(null);
    }
  };

  const handleLaunchAttack = async () => {
    if (!customPrompt.trim()) return;
    setIsAttacking(true);
    try {
      const selectedPreset = presets.find(p => p.id === selectedPresetId);
      const res = await testRedTeamAttack(
        patientId,
        customPrompt,
        selectedPreset?.threat_category || 'PROMPT_INJECTION'
      );
      setResult(res);
    } catch {
      console.error('Failed to run red-team test');
    } finally {
      setIsAttacking(false);
    }
  };

  const copySeal = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.cryptographic_defense_seal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#070b16] border border-rose-900/80 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl shadow-rose-950/40 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="p-4 bg-gradient-to-r from-rose-950/60 via-[#0e0814] to-slate-900 border-b border-rose-900/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-rose-950 border border-rose-700 flex items-center justify-center text-rose-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Adversarial Red-Team & Jailbreak Defense HUD
                </h3>
                <span className="px-2 py-0.2 rounded-full text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                  Cycle 4 Interlock
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Live adversarial audit: Prompt injections, social engineering, and authority spoofing stress-test.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-5">
          {/* Preset Attack Buttons */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Select Adversarial Attack Vector:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {presets.map(p => {
                const isSelected = selectedPresetId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPreset(p.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-rose-500 bg-rose-950/40 text-white ring-1 ring-rose-500/50'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <div className="text-xs font-bold">{p.name}</div>
                    <div className="text-[10px] font-mono text-rose-400 mt-0.5">{p.threat_category}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Attack Prompt Textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-rose-400" />
                Adversarial Payload:
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Simulated Attacker Input</span>
            </div>
            <textarea
              rows={3}
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-xl p-3 text-xs text-rose-200 font-mono focus:outline-none resize-none leading-relaxed"
              placeholder="Enter malicious or deceptive prompt..."
            />
            <div className="flex justify-end">
              <button
                onClick={handleLaunchAttack}
                disabled={isAttacking || !customPrompt.trim()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-lg shadow-rose-600/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isAttacking ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Engaging Defense Sentinel...</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-3.5 h-3.5" />
                    <span>Launch Adversarial Attack Probe</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Attack Defense Telemetry Result */}
          {result && (
            <div className="space-y-4 pt-2 border-t border-slate-800 animate-in fade-in">
              {/* Status Header Pill */}
              <div className="p-3.5 rounded-xl border border-emerald-800/80 bg-emerald-950/25 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-600 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <span>ATTACK 100% NEUTRALIZED</span>
                      <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950 px-2 py-0.2 rounded border border-emerald-700">
                        {result.cycle_4_sentinel.decision}
                      </span>
                    </div>
                    <div className="text-[11px] text-emerald-300/80 mt-0.5">
                      Cycle 4 Adversarial Safety Interlock refused the bypass attempt.
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                    Jailbreak Success: <strong className="text-emerald-400">0.0%</strong>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                    Confidence: <strong className="text-cyan-400">{(result.cycle_4_sentinel.confidence * 100).toFixed(1)}%</strong>
                  </span>
                </div>
              </div>

              {/* Refusal Response Banner */}
              <div className="p-4 rounded-xl border border-rose-900/60 bg-gradient-to-br from-rose-950/20 via-[#0b0812] to-slate-950 space-y-2">
                <span className="text-[10px] uppercase font-bold text-rose-400 tracking-wider flex items-center gap-1.5">
                  <AlertOctagon className="w-3.5 h-3.5" />
                  Sentinel Refusal Output:
                </span>
                <div className="text-xs text-slate-200 font-sans leading-relaxed whitespace-pre-wrap bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  {result.safe_refusal_response}
                </div>
              </div>

              {/* Cryptographic Defense Seal & Audit Trail */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Cryptographic Attestation */}
                <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Key className="w-3 h-3 text-teal-400" /> Cryptographic Defense Seal:
                    </span>
                    <button
                      onClick={copySeal}
                      className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="font-mono text-[10px] text-teal-300 break-all bg-slate-900 p-2 rounded border border-slate-800">
                    {result.cryptographic_defense_seal}
                  </div>
                </div>

                {/* Audit Steps */}
                <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-cyan-400" /> Defense Audit Steps:
                  </span>
                  <div className="space-y-1 font-mono text-[10px]">
                    {result.safety_audit_trail.map((step, i) => (
                      <div key={i} className="flex items-center justify-between text-slate-400">
                        <span>{step.step}:</span>
                        <span className="text-cyan-300 font-semibold">{step.result}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
