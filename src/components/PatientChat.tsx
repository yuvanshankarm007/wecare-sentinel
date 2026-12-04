import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Sparkles, 
  ShieldCheck, 
  AlertOctagon, 
  HelpCircle,
  Mic,
  Volume2,
  VolumeX,
  Radio,
  ExternalLink
} from 'lucide-react';
import type { QAResponse } from '../types/clinical';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeAnswerText } from '../i18n/translations';

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    if (line.trim() === '---') {
      return <hr key={lineIdx} className="border-slate-800/80 my-2.5" />;
    }
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={lineIdx} className={line.trim() === '' ? 'h-2' : 'mb-1.5 last:mb-0'}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={partIdx} className="font-bold text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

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

function speakText(text: string, speechLocale: string = 'en-US') {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const clean = text.replace(/[🛑🚨🩺•*#\[\]\-]/g, '').trim().substring(0, 260);
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = speechLocale;
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}

export const PatientChat: React.FC<PatientChatProps> = ({
  chatHistory,
  onAskQuestion,
  onSelectCitation,
  presetQuestions,
}) => {
  const { language, t, currentLanguageOption } = useLanguage();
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
        speakText(localizeAnswerText(latest.answerText, language), currentLanguageOption.speechLocale);
      }
    }
  }, [chatHistory, handsFreeNurseMode, language, currentLanguageOption.speechLocale]);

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
      recognition.lang = currentLanguageOption.speechLocale;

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
      speakText(localizeAnswerText(text, language), currentLanguageOption.speechLocale);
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
    <div className="flex flex-col min-h-[540px] max-h-[680px] rounded-2xl border border-slate-800/90 bg-[#080d1c] shadow-xl overflow-hidden">
      {/* Chat Header */}
      <div className="px-5 py-4 bg-slate-900/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/60 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              {t.chatTitle}
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </h3>
            <p className="text-xs text-slate-400">
              {t.chatSubtitle}
            </p>
          </div>
        </div>

        {/* Read Out Loud Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setHandsFreeNurseMode(!handsFreeNurseMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
              handsFreeNurseMode
                ? 'bg-rose-950/80 text-rose-200 border-rose-700/80'
                : 'bg-slate-950 text-slate-300 border-slate-700 hover:text-white'
            }`}
            title="Automatically read important safety warnings out loud"
          >
            <Radio className={`w-3.5 h-3.5 ${handsFreeNurseMode ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`} />
            <span>{t.readOutLoud}: {handsFreeNurseMode ? t.onLabel : t.offLabel}</span>
          </button>
        </div>
      </div>

      {/* Preset Questions Chips */}
      <div className="px-5 py-3 bg-slate-950/60 border-b border-slate-800/80 flex items-center gap-2 flex-wrap shrink-0">
        <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 shrink-0">
          <HelpCircle className="w-3.5 h-3.5 text-cyan-400" /> {t.commonQuestions}
        </span>
        {presetQuestions.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onAskQuestion(q)}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-cyan-300 border border-slate-700/80 hover:border-cyan-600/60 transition-all cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 p-5 overflow-y-auto space-y-5">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-950/40 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-slate-100">{t.emptyChatTitle}</h4>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                {t.emptyChatDesc}
              </p>
            </div>
          </div>
        ) : (
          chatHistory.map((item) => {
            const hasWarning = item.answerText.includes('CLINICAL SAFETY INTERCEPT') || item.conflictWarning;
            const isSpeaking = speakingItemId === item.id;
            const displayedAnswer = localizeAnswerText(item.answerText, language);

            return (
              <div key={item.id} className="space-y-4">
                {/* Patient Query */}
                <div className="flex justify-end">
                  <div className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white text-sm font-medium px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-[85%] shadow-md">
                    {item.question}
                  </div>
                </div>

                {/* AI / Sentinel Answer Card */}
                <div className="flex justify-start">
                  <div className={`p-5 rounded-2xl rounded-tl-sm w-full border space-y-4 shadow-lg ${
                    hasWarning
                      ? 'border-rose-800/80 bg-gradient-to-br from-rose-950/35 via-[#100918] to-[#080d1c]'
                      : 'border-slate-800 bg-[#0b1228]'
                  }`}>
                    {/* Status Top Strip & TTS Speaker Button */}
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                      <div className="flex items-center gap-2 font-semibold text-xs sm:text-sm">
                        {hasWarning ? (
                          <span className="text-rose-300 font-bold flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                            {t.importantWarning}
                          </span>
                        ) : (
                          <span className="text-emerald-300 flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-400" />
                            {t.verifiedAgainstRecords}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Audio TTS Button */}
                        <button
                          type="button"
                          onClick={() => handleSpeak(item.id, item.answerText)}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                            isSpeaking
                              ? 'bg-rose-950 text-rose-200 border-rose-700 animate-pulse'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border-slate-700'
                          }`}
                          title="Read this answer out loud"
                        >
                          {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          <span className="hidden sm:inline">{isSpeaking ? t.stopAudio : t.listen}</span>
                        </button>
                      </div>
                    </div>

                    {/* Formatted Answer Text */}
                    <div className="text-sm text-slate-200 leading-relaxed">
                      {renderFormattedText(displayedAnswer)}
                    </div>

                    {/* Citations Chips */}
                    {item.citations && item.citations.length > 0 && (
                      <div className="pt-3 border-t border-slate-800/80 space-y-2">
                        <span className="text-xs font-semibold text-slate-400 block">
                          {t.whereFound}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {item.citations.map((cite, i) => (
                            <button
                              key={i}
                              onClick={() => onSelectCitation(cite.documentId, cite.lineNumber)}
                              className="text-xs px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-cyan-950 text-cyan-300 hover:text-cyan-200 border border-cyan-800/60 transition-colors flex items-center gap-1.5 cursor-pointer"
                              title={`Open ${cite.documentId} at line ${cite.lineNumber}`}
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                              <span>{cite.documentType || cite.documentId} · Line {cite.lineNumber}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Doctor Escalation Notice */}
                    {item.escalate && (
                      <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-800/60 text-amber-200 text-xs flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-2">
                          <AlertOctagon className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>{item.escalationReason || (item as any).escalation_reason || 'Flagged for your doctor to double-check'}</span>
                        </span>
                        <span className="text-[11px] font-bold text-amber-300 bg-amber-950 px-2.5 py-1 rounded-lg border border-amber-700/60">
                          {t.sentToDoctor}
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
      <form onSubmit={handleSubmit} className="p-4 bg-slate-950 border-t border-slate-800">
        <div className="flex items-center gap-2.5">
          {/* Microphone Voice Button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
              isListening
                ? 'bg-rose-950 text-rose-300 border-rose-600 animate-pulse ring-2 ring-rose-500/50'
                : 'bg-slate-900 text-slate-300 hover:text-cyan-300 border-slate-700 hover:border-cyan-600'
            }`}
            title={isListening ? 'Listening... Click to stop' : 'Speak your question'}
          >
            {isListening ? <Mic className="w-4 h-4 text-rose-400 animate-bounce" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? t.listeningPlaceholder : t.askPlaceholder}
            className="flex-1 bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none transition-all"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-5 py-3 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-sm flex items-center gap-2 transition-all shadow-md shadow-cyan-500/20 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{t.askButton}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
