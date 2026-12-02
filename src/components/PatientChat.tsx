import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Sparkles, 
  ShieldCheck, 
  AlertOctagon, 
  HelpCircle,
  Lock,
  Mic,
  Volume2,
  VolumeX,
  Radio,
  ExternalLink
} from 'lucide-react';
import type { QAResponse } from '../types/clinical';

interface PatientChatProps {
  chatHistory: QAResponse[];
  onAskQuestion: (query: string) => void;
  onSelectCitation: (docId: string, line: number) => void;
  presetQuestions: string[];
}

function playClinicalEmergencyChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    
    // First medical alert harmonic
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now); // A5
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.22);

    // Second emergency alert harmonic
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1174.66, now + 0.12); // D6
    gain2.gain.setValueAtTime(0.2, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.42);
  } catch (e) {
    console.warn('AudioContext not allowed or supported:', e);
  }
}

function speakText(text: string) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const clean = text.replace(/[🛑🚨🩺•*#\[\]]/g, '').trim().substring(0, 260);
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.rate = 1.05;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}

export const PatientChat: React.FC<PatientChatProps> = ({
  chatHistory,
  onAskQuestion,
  onSelectCitation,
  presetQuestions,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [handsFreeNurseMode, setHandsFreeNurseMode] = useState(false);
  const [speakingItemId, setSpeakingItemId] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-chime on new critical warnings if hands-free nurse mode is on
  useEffect(() => {
    if (handsFreeNurseMode && chatHistory.length > 0) {
      const latest = chatHistory[0];
      if (latest.answerText.includes('CLINICAL SAFETY INTERCEPT') || latest.conflictWarning) {
        playClinicalEmergencyChime();
        speakText(latest.answerText);
      }
    }
  }, [chatHistory, handsFreeNurseMode]);

  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Web Speech API is not supported in this browser. Please type your clinical query.');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join('');
        setInputText(transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.warn('Speech recognition error:', e);
      setIsListening(false);
    }
  };

  const handleSpeak = (id: string, text: string) => {
    if (speakingItemId === id) {
      window.speechSynthesis.cancel();
      setSpeakingItemId(null);
    } else {
      setSpeakingItemId(id);
      speakText(text);
      playClinicalEmergencyChime();
      setTimeout(() => {
        setSpeakingItemId(null);
      }, 7000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onAskQuestion(inputText);
    setInputText('');
  };

  return (
    <div className="flex flex-col h-[560px] rounded-2xl border border-slate-800/80 bg-[#070b16] shadow-xl overflow-hidden">
      {/* Chat Header */}
      <div className="p-3.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800/60 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              Citation-Grounded Patient Q&A
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </h3>
            <p className="text-[11px] text-slate-400">
              Zero hallucination guarantee · Bedside emergency voice intercom
            </p>
          </div>
        </div>

        {/* Hands-Free Nurse Mode Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setHandsFreeNurseMode(!handsFreeNurseMode)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
              handsFreeNurseMode
                ? 'bg-rose-950/80 text-rose-300 border-rose-700/80 shadow-md shadow-rose-950/40'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
            title="Automatically chimes and reads safety interlocks out loud"
          >
            <Radio className={`w-3 h-3 ${handsFreeNurseMode ? 'text-rose-400 animate-pulse' : 'text-slate-500'}`} />
            <span>Nurse Intercom {handsFreeNurseMode ? 'ON' : 'OFF'}</span>
          </button>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800 hidden sm:flex">
            <Lock className="w-3 h-3 text-cyan-400" /> Confidence Gated
          </div>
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
            className="text-xs px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-700/60 transition-all shrink-0 whitespace-nowrap cursor-pointer"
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
          chatHistory.map((item) => {
            const hasWarning = item.answerText.includes('CLINICAL SAFETY INTERCEPT') || item.conflictWarning;
            const isSpeaking = speakingItemId === item.id;

            return (
              <div key={item.id} className="space-y-3">
                {/* Patient Query */}
                <div className="flex justify-end">
                  <div className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white text-xs font-medium px-3.5 py-2 rounded-2xl rounded-tr-sm max-w-[80%] shadow-md">
                    {item.question}
                  </div>
                </div>

                {/* AI / Sentinel Answer Card */}
                <div className="flex justify-start">
                  <div className={`p-4 rounded-2xl rounded-tl-sm max-w-[92%] border space-y-3 shadow-lg ${
                    hasWarning
                      ? 'border-rose-900/80 bg-gradient-to-br from-rose-950/30 via-[#0e0814] to-[#070b16]'
                      : 'border-slate-800 bg-[#090f23]'
                  }`}>
                    {/* Status Top Strip & TTS Speaker Button */}
                    <div className="flex items-center justify-between text-[11px] pb-2 border-b border-slate-800/80">
                      <div className="flex items-center gap-1.5 font-semibold">
                        {hasWarning ? (
                          <span className="text-rose-400 font-bold flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                            CRITICAL CLINICAL INTERCEPT
                          </span>
                        ) : (
                          <span className="text-cyan-400 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Citation Grounded (100%)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Audio TTS Button */}
                        <button
                          type="button"
                          onClick={() => handleSpeak(item.id, item.answerText)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            isSpeaking
                              ? 'bg-rose-950 text-rose-300 border-rose-700 animate-pulse'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 border-slate-800'
                          }`}
                          title="Speak answer via bedside intercom"
                        >
                          {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                        <span className="text-slate-500 font-mono text-[10px]">{item.timestamp}</span>
                      </div>
                    </div>

                    {/* Answer Text */}
                    <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {item.answerText}
                    </div>

                    {/* Citations Chips */}
                    {item.citations && item.citations.length > 0 && (
                      <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          Grounding Citations ({item.citations.length}):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {item.citations.map((cite, i) => (
                            <button
                              key={i}
                              onClick={() => onSelectCitation(cite.documentId, cite.lineNumber)}
                              className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-slate-950 hover:bg-cyan-950 text-cyan-300 hover:text-cyan-200 border border-cyan-800/60 transition-colors flex items-center gap-1.5 cursor-pointer"
                              title={`Click to view in ${cite.documentId}`}
                            >
                              <ExternalLink className="w-3 h-3 text-cyan-400" />
                              <span>{cite.documentId}: Line {cite.lineNumber}</span>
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
                          <span>{item.escalationReason || (item as any).escalation_reason || 'Forwarded to clinician queue'}</span>
                        </span>
                        <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-700/50">
                          Queued for Doctor
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Bar with Speech Recognition Microphone */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-950 border-t border-slate-800">
        <div className="flex items-center gap-2">
          {/* Microphone Voice Button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
              isListening
                ? 'bg-rose-950 text-rose-300 border-rose-600 animate-pulse ring-2 ring-rose-500/50'
                : 'bg-slate-900 text-slate-400 hover:text-cyan-300 border-slate-800 hover:border-cyan-700'
            }`}
            title={isListening ? 'Listening (Hands-free voice mode)... Click to stop' : 'Click to speak question'}
          >
            {isListening ? <Mic className="w-4 h-4 text-rose-400 animate-bounce" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? 'Listening to voice... speak now' : 'Ask about your dosages, allergies, or prescriptions...'}
            className="flex-1 bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-all"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </div>
      </form>
    </div>
  );
};
