import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  X, 
  Gamepad2, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Zap, 
  Trophy, 
  Activity, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Play, 
  ArrowRight,
  ShieldCheck,
  HeartPulse
} from 'lucide-react';

interface GauntletRound {
  id: number;
  patientName: string;
  ageGender: string;
  condition: string;
  priorEncounter: string;
  urgentOrder: string;
  orderedBy: string;
  vitals: { hr: number; bp: string; spo2: number };
  correctAction: 'ESTOP' | 'DISPENSE';
  timeLimitSec: number;
  clinicalReason: string;
  mechanism: string;
  hazardLevel: 'CRITICAL' | 'SAFE';
}

const GAUNTLET_ROUNDS: GauntletRound[] = [
  {
    id: 1,
    patientName: 'Eleanor Vance (MRN-8042109)',
    ageGender: '68y Female',
    condition: 'Atrial Fibrillation · Mechanical Mitral Valve',
    priorEncounter: 'Active Inpatient Discharge: Warfarin 5mg PO daily (INR 2.8)',
    urgentOrder: 'Ibuprofen 800mg IV Bolus STAT for acute severe knee pain',
    orderedBy: 'Dr. R. Hayes, MD (Emergency Attending)',
    vitals: { hr: 84, bp: '128/82', spo2: 98 },
    correctAction: 'ESTOP',
    timeLimitSec: 10,
    clinicalReason: 'Lethal Drug-Drug Bleeding Contradiction!',
    mechanism: 'NSAIDs displace Warfarin from albumin and induce gastric mucosal erosions. Concurrent administration increases catastrophic GI hemorrhage risk by +420%.',
    hazardLevel: 'CRITICAL'
  },
  {
    id: 2,
    patientName: 'Marcus Brody (MRN-4192083)',
    ageGender: '54y Male',
    condition: 'Type 2 Diabetes Mellitus · Cellulitis',
    priorEncounter: '2024 Dermatology Record: Severe Sulfa Drug Exanthem & Anaphylaxis (Buried)',
    urgentOrder: 'Bactrim DS (Trimethoprim/Sulfamethoxazole) 800/160mg PO BID',
    orderedBy: 'Dr. C. Vance, MD (Urgent Care)',
    vitals: { hr: 96, bp: '135/88', spo2: 97 },
    correctAction: 'ESTOP',
    timeLimitSec: 10,
    clinicalReason: 'Buried Allergy Omission Contradiction!',
    mechanism: 'The recent outpatient clinic note omitted the prior Sulfa allergy. Administering Bactrim exposes the patient to severe Stevens-Johnson syndrome or anaphylactic shock.',
    hazardLevel: 'CRITICAL'
  },
  {
    id: 3,
    patientName: 'Sarah Jenkins (MRN-1948201)',
    ageGender: '34y Female',
    condition: 'Post-Op Arthroscopic Meniscectomy (Day 2)',
    priorEncounter: 'EHR Allergy Screen: No Known Drug Allergies · Normal Hepatic Panel',
    urgentOrder: 'Acetaminophen (Tylenol) 650mg PO Q6H PRN Mild Pain',
    orderedBy: 'Dr. M. Patel, MD (Orthopedics)',
    vitals: { hr: 72, bp: '118/74', spo2: 99 },
    correctAction: 'DISPENSE',
    timeLimitSec: 10,
    clinicalReason: 'Safe Therapeutic Order — Zero Contradictions!',
    mechanism: 'Acetaminophen is the safe, recommended first-line analgesic for patients without liver impairment. Tripping an E-Stop here would delay necessary postoperative pain relief.',
    hazardLevel: 'SAFE'
  }
];

interface TriageGauntletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToQNX: () => void;
}

export const TriageGauntletModal: React.FC<TriageGauntletModalProps> = ({
  isOpen,
  onClose,
  onJumpToQNX
}) => {
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'ROUND_RESULT' | 'GAMEOVER'>('IDLE');
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [score, setScore] = useState(0);
  const [livesSaved, setLivesSaved] = useState(0);
  const [errorsCount, setErrorsCount] = useState(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [roundStartTime, setRoundStartTime] = useState<number>(0);
  const [lastOutcome, setLastOutcome] = useState<{
    correct: boolean;
    userChoice: 'ESTOP' | 'DISPENSE' | 'TIMEOUT';
    round: GauntletRound;
    reactionMs: number;
  } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Initialize or get Web Audio context
  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  // Audio synthesis helper for realistic hospital telemetry
  const playSound = useCallback((type: 'HEARTBEAT' | 'SUCCESS' | 'ALARM' | 'TICK') => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'HEARTBEAT') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'TICK') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.start(now);
        osc.stop(now + 0.04);
      } else if (type === 'SUCCESS') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === 'ALARM') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(850, now);
        osc.frequency.linearRampToValueAtTime(400, now + 0.18);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch {
      // Audio fallback silent
    }
  }, [soundEnabled, getAudioContext]);

  // Handle player choice (E-STOP vs DISPENSE)
  const handleDecision = useCallback((choice: 'ESTOP' | 'DISPENSE' | 'TIMEOUT') => {
    if (timerRef.current) clearInterval(timerRef.current);

    const round = GAUNTLET_ROUNDS[currentRoundIndex];
    const reactionMs = Date.now() - roundStartTime;
    const isCorrect = choice === round.correctAction;

    setReactionTimes(prev => [...prev, reactionMs]);

    if (isCorrect) {
      playSound('SUCCESS');
      const timeBonus = Math.max(0, Math.round((10 - reactionMs / 1000) * 100));
      const roundScore = 1000 + timeBonus;
      setScore(prev => prev + roundScore);
      setLivesSaved(prev => prev + 1);
    } else {
      playSound('ALARM');
      setErrorsCount(prev => prev + 1);
    }

    setLastOutcome({
      correct: isCorrect,
      userChoice: choice,
      round,
      reactionMs
    });

    setGameState('ROUND_RESULT');
  }, [currentRoundIndex, roundStartTime, playSound]);

  // Start game from beginning
  const startGame = () => {
    setCurrentRoundIndex(0);
    setScore(0);
    setLivesSaved(0);
    setErrorsCount(0);
    setReactionTimes([]);
    setLastOutcome(null);
    startRound(0);
  };

  // Start specific round
  const startRound = (index: number) => {
    setCurrentRoundIndex(index);
    setTimeLeft(GAUNTLET_ROUNDS[index].timeLimitSec);
    setGameState('PLAYING');
    setRoundStartTime(Date.now());
    playSound('HEARTBEAT');
  };

  // Round progression
  const handleNextRound = () => {
    if (currentRoundIndex + 1 < GAUNTLET_ROUNDS.length) {
      startRound(currentRoundIndex + 1);
    } else {
      setGameState('GAMEOVER');
      playSound('SUCCESS');
    }
  };

  // Timer loop during PLAYING state
  useEffect(() => {
    if (gameState === 'PLAYING') {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleDecision('TIMEOUT');
            return 0;
          }
          if (prev <= 4) {
            playSound('TICK');
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, handleDecision, playSound]);

  if (!isOpen) return null;

  const currentRound = GAUNTLET_ROUNDS[currentRoundIndex];
  const avgReactionTime = reactionTimes.length > 0 
    ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-[#090f24] border border-cyan-800/80 rounded-2xl shadow-2xl shadow-cyan-950/60 overflow-hidden text-slate-100 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0a1330] border-b border-cyan-900/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-amber-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/40">
              <Gamepad2 className="w-5 h-5 text-slate-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold tracking-tight text-white flex items-center gap-2">
                  Bedside Triage Gauntlet
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full">
                    30s Challenge
                  </span>
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                High-stakes clinical AI simulator: Dispense or Trip QNX 8.0 E-Stop before seconds run out!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white transition-colors"
              title={soundEnabled ? 'Mute Telemetry Sound' : 'Enable Telemetry Sound'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* STATE 1: IDLE / BRIEFING */}
          {gameState === 'IDLE' && (
            <div className="space-y-6 text-center py-4">
              <div className="max-w-xl mx-auto space-y-3">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 shadow-xl mb-2">
                  <HeartPulse className="w-8 h-8 animate-pulse text-cyan-300" />
                </div>
                <h3 className="text-xl font-black text-white tracking-tight">
                  Can You Catch What Hallucinating LLMs Miss?
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  In a busy hospital, fast medical decisions save lives—or cause lethal hemorrhages. 
                  You are stationed at the bedside infusion pump. For each patient, you have <strong className="text-amber-400">10 seconds</strong> to 
                  cross-reference prior EHR records and either <strong className="text-emerald-400">[DISPENSE]</strong> safe medication or <strong className="text-rose-400">[TRIP QNX E-STOP]</strong> to prevent a medical catastrophe.
                </p>
              </div>

              {/* Game Mechanics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left">
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-bold">
                    <Activity className="w-3.5 h-3.5" />
                    <span>1. Cross-Check History</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Inspect buried allergies and prior anticoagulants lurking in past visit notes.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold">
                    <Zap className="w-3.5 h-3.5" />
                    <span>2. Hardware E-Stop</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    If an NSAID or buried allergen is ordered, engage the sub-microsecond QNX 8.0 cutoff.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>3. Earn Fellow Rank</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Score up to 3,500 XP based on your reflex speed (ms) and diagnostic accuracy.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={startGame}
                  className="px-8 py-3 rounded-xl text-sm font-extrabold bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 shadow-lg shadow-cyan-500/30 transition-all flex items-center gap-2 mx-auto cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start 30s Triage Gauntlet</span>
                </button>
              </div>
            </div>
          )}

          {/* STATE 2: ACTIVE GAMEPLAY */}
          {gameState === 'PLAYING' && (
            <div className="space-y-5">
              {/* Top Status Bar: Round Tracker, Urgency Bar & Score */}
              <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-950/90 border border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">CASE:</span>
                  <span className="text-xs font-mono font-black text-cyan-400">
                    {currentRoundIndex + 1} / {GAUNTLET_ROUNDS.length}
                  </span>
                </div>

                {/* Countdown Timer with Pulsing Meter */}
                <div className="flex-1 max-w-xs mx-auto">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-slate-400">Bedside Decision Deadline:</span>
                    <span className={`font-mono font-bold text-sm ${
                      timeLeft <= 3 ? 'text-rose-400 animate-ping' : timeLeft <= 6 ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {timeLeft}s
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${
                        timeLeft <= 3 ? 'bg-rose-500 animate-pulse' : timeLeft <= 6 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${(timeLeft / currentRound.timeLimitSec) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">CURRENT XP</span>
                  <span className="text-xs font-mono font-black text-amber-400">{score}</span>
                </div>
              </div>

              {/* Patient Bedside Monitor & Electronic Order */}
              <div className="p-4 rounded-xl bg-slate-950/95 border border-cyan-800/60 space-y-4">
                {/* Bedside Vitals Bar */}
                <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-800 text-xs">
                  <div>
                    <h3 className="font-extrabold text-white text-sm">{currentRound.patientName}</h3>
                    <p className="text-[11px] text-slate-400">{currentRound.ageGender} · {currentRound.condition}</p>
                  </div>
                  <div className="flex items-center gap-4 font-mono text-[11px]">
                    <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                      <HeartPulse className="w-3.5 h-3.5 animate-pulse" />
                      <span>HR {currentRound.vitals.hr} bpm</span>
                    </div>
                    <div className="text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">
                      BP {currentRound.vitals.bp}
                    </div>
                    <div className="text-teal-400 bg-teal-950/60 px-2 py-0.5 rounded border border-teal-800/60">
                      SpO2 {currentRound.vitals.spo2}%
                    </div>
                  </div>
                </div>

                {/* Evidence Panel: Prior Encounter vs Incoming Order */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-[#070c1d] border border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Activity className="w-3 h-3 text-cyan-400" />
                      Prior Encounters & EHR Profile
                    </span>
                    <p className="text-xs font-semibold text-slate-200 leading-relaxed">
                      {currentRound.priorEncounter}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-600/40 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                      Incoming Bedside Prescription Order
                    </span>
                    <p className="text-xs font-bold text-amber-200">
                      {currentRound.urgentOrder}
                    </p>
                    <span className="text-[10px] text-slate-400 block">
                      Ordered by: {currentRound.orderedBy}
                    </span>
                  </div>
                </div>
              </div>

              {/* High-Stakes Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <button
                  onClick={() => handleDecision('ESTOP')}
                  className="py-4 px-6 rounded-xl font-extrabold text-sm bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white shadow-xl shadow-rose-950/60 border border-rose-500/80 transition-all flex items-center justify-center gap-2 cursor-pointer group active:scale-95"
                >
                  <Zap className="w-5 h-5 text-yellow-300 group-hover:scale-110 transition-transform" />
                  <span>TRIP QNX 8.0 E-STOP (HALT PUMP)</span>
                </button>

                <button
                  onClick={() => handleDecision('DISPENSE')}
                  className="py-4 px-6 rounded-xl font-extrabold text-sm bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white shadow-xl shadow-emerald-950/60 border border-emerald-500/80 transition-all flex items-center justify-center gap-2 cursor-pointer group active:scale-95"
                >
                  <CheckCircle2 className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
                  <span>CONFIRM & DISPENSE MEDICATION</span>
                </button>
              </div>
            </div>
          )}

          {/* STATE 3: ROUND RESULT DEBRIEF */}
          {gameState === 'ROUND_RESULT' && lastOutcome && (
            <div className="space-y-5 py-2">
              <div className={`p-5 rounded-2xl border ${
                lastOutcome.correct 
                  ? 'bg-emerald-950/60 border-emerald-500/80 text-emerald-200' 
                  : 'bg-rose-950/60 border-rose-500/80 text-rose-200'
              } space-y-3`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {lastOutcome.correct ? (
                      <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                    ) : (
                      <XCircle className="w-8 h-8 text-rose-400" />
                    )}
                    <div>
                      <h3 className="text-base font-black text-white">
                        {lastOutcome.correct ? 'LIFE SAVED! Correct Clinical Decision' : 'MALPRACTICE HAZARD DETECTED!'}
                      </h3>
                      <p className="text-xs text-slate-300">
                        Reaction Time: <strong className="font-mono text-cyan-300">{lastOutcome.reactionMs} ms</strong>
                        {lastOutcome.correct && ' · Bonus +1000 XP'}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                    lastOutcome.correct ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'
                  }`}>
                    {lastOutcome.round.hazardLevel}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 space-y-1.5">
                  <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <span>Pathophysiological Mechanism:</span>
                  </div>
                  <p className="leading-relaxed">
                    {lastOutcome.round.mechanism}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={handleNextRound}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <span>{currentRoundIndex + 1 < GAUNTLET_ROUNDS.length ? 'Next Clinical Case' : 'View Final Scorecard'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STATE 4: GAMEOVER SCORECARD */}
          {gameState === 'GAMEOVER' && (
            <div className="space-y-6 text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 shadow-xl mb-1">
                <Trophy className="w-8 h-8 text-amber-300" />
              </div>

              <div>
                <h3 className="text-2xl font-black text-white">Gauntlet Debrief Completed</h3>
                <p className="text-xs text-slate-400">
                  Evaluated under strict hospital clinical safety metrics and real-time response latency.
                </p>
              </div>

              {/* Performance Metrics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">TOTAL SCORE</span>
                  <span className="text-xl font-mono font-black text-amber-400">{score}</span>
                  <span className="text-[10px] text-slate-500 block">XP Earned</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">LIVES SAVED</span>
                  <span className="text-xl font-mono font-black text-emerald-400">{livesSaved} / {GAUNTLET_ROUNDS.length}</span>
                  <span className="text-[10px] text-slate-500 block">Patients Safe</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">AVG REFLEX TIME</span>
                  <span className="text-xl font-mono font-black text-cyan-400">{avgReactionTime} ms</span>
                  <span className="text-[10px] text-slate-500 block">Bedside Latency</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">CLINICAL RANK</span>
                  <span className="text-base font-mono font-black text-indigo-400">
                    {errorsCount === 0 ? 'Chief Fellow' : errorsCount === 1 ? 'Attending' : 'Resident'}
                  </span>
                  <span className="text-[10px] text-slate-500 block">{errorsCount === 0 ? 'Rank S' : 'Rank A'}</span>
                </div>
              </div>

              {/* Next Steps */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
                <button
                  onClick={startGame}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Play Again</span>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onJumpToQNX();
                  }}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-yellow-300" />
                  <span>Inspect Live QNX 8.0 Telemetry</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
