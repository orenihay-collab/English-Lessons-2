import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Keyboard, Loader2, Mic, MicOff, Snail, Sparkles, Volume2 } from 'lucide-react';
import { voiceEngine } from '../engines/voiceEngine';
import { soundEngine } from '../engines/soundEngine';
import { AiPronunciationCoaching, requestAiPronunciationCoach } from '../engines/aiService';

interface RepeatCheckWidgetProps {
  targetText: string;
  hebrewHint?: string;
  modeLabel?: string;
  compact?: boolean;
  darkSurface?: boolean;
  childName?: string;
  onVerified?: (score: number, spoken: string) => void;
}

/**
 * Reusable Bilingual Listen + Full-Text Word Highlighter + Repeat-After-Me Microphone Verifier.
 * Lets children hear the COMPLETE word or full sentence (normal or slow), repeat out loud,
 * and get an instant accuracy percentage with Hebrew-accent-aware coaching (plus optional Gemini AI coach & typing fallback).
 */
export const RepeatCheckWidget: React.FC<RepeatCheckWidgetProps> = ({
  targetText,
  hebrewHint,
  modeLabel = 'הקשיבו וחזרו בקול לבדיקה',
  compact = false,
  darkSurface = false,
  childName = 'Alon',
  onVerified,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);
  const [isListening, setIsListening] = useState(false);
  const [result, setResult] = useState<{ matched: boolean; score: number; transcript: string } | null>(null);
  const [aiCoach, setAiCoach] = useState<AiPronunciationCoaching | null>(null);
  const [aiCoachLoading, setAiCoachLoading] = useState(false);
  const [micNote, setMicNote] = useState<string>('');
  const [showTyping, setShowTyping] = useState(false);
  const [typedText, setTypedText] = useState('');
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setResult(null);
    setAiCoach(null);
    setAiCoachLoading(false);
    setMicNote('');
    setTypedText('');
    setActiveWordIdx(-1);
    setIsSpeaking(false);
    setIsListening(false);
    return () => {
      stopRef.current?.();
    };
  }, [targetText]);

  const askAiCoach = async () => {
    if (!result?.transcript || aiCoachLoading) return;
    setAiCoachLoading(true);
    const res = await requestAiPronunciationCoach({
      targetSentence: targetText,
      spokenTranscript: result.transcript,
      childName,
    });
    setAiCoachLoading(false);
    if (res.ok) setAiCoach(res.coaching);
  };

  const words = targetText.trim().split(/\s+/);

  const playAudio = (slow: boolean) => {
    soundEngine.play('ui_click');
    setActiveWordIdx(0);
    voiceEngine.speak(targetText, 'en', {
      slow,
      onStart: () => setIsSpeaking(true),
      onWordIndex: (idx) => setActiveWordIdx(idx),
      onEnd: () => {
        setIsSpeaking(false);
        setActiveWordIdx(-1);
      },
    });
  };

  const toggleMic = () => {
    if (isListening) {
      stopRef.current?.();
      setIsListening(false);
      return;
    }
    setMicNote('');
    setIsListening(true);
    soundEngine.play('ui_open');

    stopRef.current = voiceEngine.startListening(
      (transcript, alts) => {
        setIsListening(false);
        // Evaluate best score across all recognition alternatives
        let best = voiceEngine.evaluateSpokenMatch(transcript, targetText);
        for (const alt of alts) {
          const candidate = voiceEngine.evaluateSpokenMatch(alt, targetText);
          if (candidate.score > best.score) best = candidate;
        }
        setResult({ matched: best.matched, score: best.score, transcript });
        if (best.matched) {
          soundEngine.play('answer_correct', best.score >= 90 ? 'great' : 'small');
          onVerified?.(best.score, transcript);
        } else {
          soundEngine.play('answer_wrong');
        }
      },
      (reason) => {
        setIsListening(false);
        if (reason === 'not-allowed') {
          setMicNote('יש לאשר גישה למיקרופון בדפדפן, או להשתמש בבדיקת הקלדה למטה.');
          setShowTyping(true);
        } else if (reason === 'no-speech') {
          setMicNote('לא נשמע קול — נסו להתקרב למיקרופון ולדבר בקול ברור.');
        } else if (reason === 'unsupported') {
          setMicNote('הדפדפן אינו תומך בזיהוי דיבור — אפשר לתרגל בהקלדה למטה!');
          setShowTyping(true);
        } else {
          setMicNote('המיקרופון לא זמין כרגע — אפשר לנסות שוב או להקליד למטה.');
          setShowTyping(true);
        }
      },
      () => setIsListening(false)
    );
  };

  const handleTypeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedText.trim()) return;
    const evalRes = voiceEngine.evaluateSpokenMatch(typedText, targetText);
    setResult({ matched: evalRes.matched, score: evalRes.score, transcript: typedText.trim() });
    if (evalRes.matched) {
      soundEngine.play('answer_correct', 'small');
      playAudio(false);
      onVerified?.(evalRes.score, typedText.trim());
    } else {
      soundEngine.play('answer_wrong');
    }
  };

  const containerCls = darkSurface
    ? 'rounded-2xl bg-[#0A1026]/80 border border-white/12 p-4 space-y-3'
    : 'rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-sm';

  return (
    <div className={containerCls}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`text-xs font-bold ${darkSurface ? 'text-sky-300' : 'text-indigo-700'}`}>
          {modeLabel}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => playAudio(false)}
            className={`ea-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              isSpeaking
                ? 'bg-blue-600 text-white'
                : darkSurface
                ? 'bg-[#2563EB]/30 hover:bg-[#2563EB]/45 text-sky-100'
                : 'bg-blue-50 hover:bg-blue-100 text-blue-700'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{words.length > 1 ? 'הקרא משפט מלא' : 'הקרא מילה'}</span>
          </button>

          <button
            type="button"
            onClick={() => playAudio(true)}
            className={`ea-tactile inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              darkSurface
                ? 'bg-white/10 hover:bg-white/15 text-slate-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Snail className="w-3.5 h-3.5" />
            <span>לאט</span>
          </button>

          <button
            type="button"
            onClick={toggleMic}
            className={`ea-tactile relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              isListening
                ? 'bg-rose-600 text-white'
                : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
            }`}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isListening ? 'מקשיב לך...' : 'חזור בקול ובדוק'}</span>
          </button>

          {!compact && (
            <button
              type="button"
              onClick={() => setShowTyping((v) => !v)}
              title="בדיקה בהקלדה"
              className={`p-1.5 rounded-xl cursor-pointer ${
                darkSurface ? 'bg-white/8 text-slate-300 hover:text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Word-by-Word Highlighted Sentence / Word */}
      {!compact && (
        <div dir="ltr" className="text-left leading-relaxed">
          <p className={`font-en font-bold ${words.length > 1 ? 'text-lg' : 'text-xl'} ${darkSurface ? 'text-white' : 'text-[#1B1F4B]'}`}>
            {words.map((token, idx) => (
              <span
                key={`${token}_${idx}`}
                className={`inline-block rounded-md px-1 transition-colors ${
                  isSpeaking && activeWordIdx === idx
                    ? 'bg-amber-300 text-[#0F172A]'
                    : ''
                }`}
              >
                {token}{' '}
              </span>
            ))}
          </p>
          {hebrewHint && (
            <p dir="rtl" className={`font-he text-sm mt-1 ${darkSurface ? 'text-slate-300' : 'text-slate-600'}`}>
              {hebrewHint}
            </p>
          )}
        </div>
      )}

      {/* Animated Listening Waveform */}
      {isListening && (
        <div className="flex items-center justify-center gap-2 py-1">
          <div className="flex items-center gap-1 h-5">
            {[0.4, 0.85, 1, 0.65, 0.9, 0.5].map((h, i) => (
              <span
                key={i}
                style={{ height: `${Math.round(h * 18)}px`, animationDelay: `${i * 0.08}s` }}
                className="w-1.5 rounded-full bg-rose-500 animate-ea-wave"
              />
            ))}
          </div>
          <span className={`text-xs font-semibold ${darkSurface ? 'text-rose-300' : 'text-rose-700'}`}>
            דבר עכשיו באנגלית: <span className="font-en">{targetText}</span>
          </span>
        </div>
      )}

      {/* Verification Result Banner */}
      {result && (
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs space-y-1.5 ${
            result.matched
              ? 'bg-emerald-50 border border-emerald-300 text-emerald-900'
              : 'bg-amber-50 border border-amber-300 text-amber-900'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {result.matched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              <span>
                {result.matched
                  ? `כל הכבוד! הגייה נהדרת — שמעתי "${result.transcript}"`
                  : `שמעתי "${result.transcript}" — קרוב מאוד! נסו שוב לאט וברור.`}
              </span>
            </div>
            <span className="font-metric font-bold shrink-0">{result.score}%</span>
          </div>
          {!result.matched && (
            <p className="text-[11px] text-amber-800 border-t border-amber-200/80 pt-1">
              {voiceEngine.getHebrewPronunciationTip(targetText)}
            </p>
          )}
          <div className="pt-1 border-t border-black/10 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={aiCoachLoading}
              onClick={askAiCoach}
              className="ea-tactile inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
            >
              {aiCoachLoading ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              <span>{aiCoach ? 'רענן טיפ AI למבטא עברי' : 'בקש טיפ AI למבטא עברי'}</span>
            </button>
          </div>

          {aiCoach && (
            <div className="rounded-xl bg-white/95 border border-indigo-200 p-3 text-slate-900 space-y-1.5">
              <p className="font-bold text-indigo-900">{aiCoach.praise_he}</p>
              <p className="text-slate-700">{aiCoach.tip_he}</p>
              {aiCoach.phonetic_breakdown_he && (
                <p className="text-[11px] font-semibold text-teal-800 bg-teal-50 rounded-lg px-2.5 py-1">
                  איך הוגים בעברית: {aiCoach.phonetic_breakdown_he}
                </p>
              )}
              {aiCoach.follow_up_sentence_en && (
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                  <span dir="ltr" className="font-en font-semibold text-slate-800 text-left">
                    {aiCoach.follow_up_sentence_en}
                  </span>
                  <button
                    type="button"
                    onClick={() => voiceEngine.speak(aiCoach.follow_up_sentence_en, 'en')}
                    className="ea-tactile shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold text-[11px] cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>הקרא</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {micNote && (
        <p className={`text-xs ${darkSurface ? 'text-amber-300' : 'text-amber-800'}`}>{micNote}</p>
      )}

      {/* Optional Typing Fallback Check */}
      {showTyping && (
        <form onSubmit={handleTypeCheck} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            dir="ltr"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            placeholder={`Type "${targetText}"...`}
            className={`flex-1 px-3 py-2 rounded-xl border text-sm font-en ${
              darkSurface
                ? 'bg-[#131B3A] border-white/20 text-white'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
          />
          <button
            type="submit"
            className="ea-tactile px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
          >
            בדוק
          </button>
        </form>
      )}
    </div>
  );
};
