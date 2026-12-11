import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
  Snail,
  Wand2,
  AlertCircle,
  ArrowRight,
  Target,
} from 'lucide-react';
import { ALL_READING_PASSAGES, PLACEMENT_QUESTIONS } from '../data/curriculum';
import {
  AnswerLogEntry,
  ChildProfile,
  ReadingPassage,
  SkillScores,
  VocabularyItem,
  WordProgress,
} from '../types';
import {
  AiGeneratedQuiz,
  requestAiCustomQuiz,
  requestAiReadingPassage,
} from '../engines/aiService';
import { soundEngine } from '../engines/soundEngine';
import { voiceEngine } from '../engines/voiceEngine';
import { RepeatCheckWidget } from './RepeatCheckWidget';
import { CompanionNavi } from './CompanionNavi';

interface AssessmentStudioProps {
  profile: ChildProfile;
  vocabulary: VocabularyItem[];
  progressMap: Record<string, WordProgress>;
  answerLog: AnswerLogEntry[];
  customPassages: ReadingPassage[];
  reducedMotion?: boolean;
  onSavePlacement: (result: {
    scores: SkillScores;
    cefr: ChildProfile['cefr_reference'];
    level: number;
    xpBonus: number;
  }) => void;
  onCompletePassage: (passageId: string, correct: number, total: number) => void;
  onAddCustomPassage: (passage: ReadingPassage) => void;
  onCompleteCustomQuiz: (correct: number, total: number) => void;
  onLaunchMistakeFixer: (mistakeWordIds: string[]) => void;
}

type StudioTab = 'reading' | 'placement' | 'ai_quiz';

const QUICK_AI_TOPICS = [
  'דינוזאורים וחוקרים צעירים',
  'משחק כדורגל בגמר הגדול',
  'רובוט חמוד בתחנת החלל',
  'טיול משפחתי ללונדון',
  'גורים ובעלי חיים ביער',
  'אפיית עוגיות ופיצה במטבח',
];

export const AssessmentStudio: React.FC<AssessmentStudioProps> = ({
  profile,
  vocabulary,
  progressMap,
  answerLog,
  customPassages,
  reducedMotion = false,
  onSavePlacement,
  onCompletePassage,
  onAddCustomPassage,
  onCompleteCustomQuiz,
  onLaunchMistakeFixer,
}) => {
  const [studioTab, setStudioTab] = useState<StudioTab>(
    profile.placement_completed ? 'reading' : 'placement'
  );

  // Reading Passage State
  const [levelFilter, setLevelFilter] = useState<'all' | 'Pre-A1' | 'A1' | 'A2' | 'ai'>('all');
  const [activePassage, setActivePassage] = useState<ReadingPassage | null>(null);
  const [showTranslation, setShowTranslation] = useState(profile.language_mode !== 'english_only');
  const [passageAnswers, setPassageAnswers] = useState<Record<string, number>>({});
  const [passageChecked, setPassageChecked] = useState(false);

  // Gemini AI Reading Generator State
  const [aiTopic, setAiTopic] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Placement Diagnostic State
  const [plActive, setPlActive] = useState(false);
  const [plIdx, setPlIdx] = useState(0);
  const [plResults, setPlResults] = useState<Record<string, boolean>>({});
  const [plFeedback, setPlFeedback] = useState<{ ok: boolean; textHe: string } | null>(null);
  const [plSummary, setPlSummary] = useState<{
    scores: SkillScores;
    cefr: ChildProfile['cefr_reference'];
    level: number;
    totalCorrect: number;
  } | null>(null);

  // AI Custom Quiz State
  const [quizTopic, setQuizTopic] = useState('אנגלית יומיומית וטיולים');
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [activeQuiz, setActiveQuiz] = useState<AiGeneratedQuiz | null>(null);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);

  const allPassages = useMemo(
    () => [...customPassages, ...ALL_READING_PASSAGES],
    [customPassages]
  );

  const filteredPassages = useMemo(() => {
    return allPassages.filter((p) => {
      if (levelFilter === 'all') return true;
      if (levelFilter === 'ai') return Boolean(p.isAiGenerated);
      return p.cefr === levelFilter;
    });
  }, [allPassages, levelFilter]);

  // Weak / mistake words for Mistake-Fixer and AI Quiz targeting
  const mistakeWordIds = useMemo(() => {
    const ids = new Set<string>();
    answerLog
      .filter((l) => l.user_id === profile.user_id && !l.is_correct)
      .forEach((l) => ids.add(l.word_id));
    Object.values(progressMap)
      .filter((p) => p.mastery_state === 'NEEDS_REVIEW' || p.total_errors > 0)
      .forEach((p) => ids.add(p.word_id));
    return Array.from(ids);
  }, [answerLog, progressMap, profile.user_id]);

  const weakWordNames = useMemo(() => {
    return mistakeWordIds
      .slice(0, 8)
      .map((id) => vocabulary.find((v) => v.word_id === id)?.english)
      .filter((x): x is string => Boolean(x));
  }, [mistakeWordIds, vocabulary]);

  // Trigger Gemini AI Reading Passage
  const handleGenerateAiPassage = async (chosenTopic?: string) => {
    const topicToUse = (chosenTopic ?? aiTopic).trim() || 'space robot adventure';
    setAiLoading(true);
    setAiError('');
    soundEngine.play('ui_click');

    const res = await requestAiReadingPassage({
      topic: topicToUse,
      cefr: profile.cefr_reference,
      childName: profile.name,
      focusWords: weakWordNames.slice(0, 5),
    });

    setAiLoading(false);
    if (res.ok) {
      soundEngine.play('word_reveal');
      onAddCustomPassage(res.passage);
      setActivePassage(res.passage);
      setPassageAnswers({});
      setPassageChecked(false);
      setAiTopic('');
    } else {
      setAiError(res.messageHe);
    }
  };

  // Trigger Gemini AI Custom Quiz
  const handleGenerateAiQuiz = async () => {
    setQuizLoading(true);
    setQuizError('');
    soundEngine.play('ui_click');

    const res = await requestAiCustomQuiz({
      topic: quizTopic.trim() || 'Everyday English',
      cefr: profile.cefr_reference,
      childName: profile.name,
      weakWords: weakWordNames,
    });

    setQuizLoading(false);
    if (res.ok && res.quiz.questions?.length > 0) {
      soundEngine.play('ui_open');
      setActiveQuiz(res.quiz);
      setQuizIdx(0);
      setQuizCorrect(0);
      setQuizChoice(null);
      setQuizDone(false);
      voiceEngine.speak(res.quiz.questions[0].audio_en || res.quiz.questions[0].prompt_en, 'en');
    } else if (!res.ok) {
      setQuizError(res.messageHe);
    } else {
      setQuizError('לא התקבלו שאלות — נסו שוב.');
    }
  };

  // Placement Test Final Calculation
  const finishPlacement = (finalResults: Record<string, boolean>) => {
    const skillBuckets: Record<keyof SkillScores, { right: number; total: number }> = {
      reading: { right: 0, total: 0 },
      listening: { right: 0, total: 0 },
      vocabulary: { right: 0, total: 0 },
      grammar: { right: 0, total: 0 },
      speaking: { right: 0, total: 0 },
    };

    let totalCorrect = 0;
    PLACEMENT_QUESTIONS.forEach((q) => {
      const ok = Boolean(finalResults[q.id]);
      if (ok) totalCorrect += 1;
      skillBuckets[q.skill].total += 1;
      if (ok) skillBuckets[q.skill].right += 1;
    });

    const pct = (k: keyof SkillScores) =>
      skillBuckets[k].total ? Math.round((skillBuckets[k].right / skillBuckets[k].total) * 100) : 50;

    const scores: SkillScores = {
      reading: pct('reading'),
      listening: pct('listening'),
      vocabulary: pct('vocabulary'),
      grammar: pct('grammar'),
      speaking: pct('speaking'),
    };

    let cefr: ChildProfile['cefr_reference'] = 'Pre-A1';
    let level = 1;
    if (totalCorrect >= 9) {
      cefr = 'B1';
      level = 4;
    } else if (totalCorrect >= 7) {
      cefr = 'A2';
      level = 3;
    } else if (totalCorrect >= 4) {
      cefr = 'A1';
      level = 2;
    }

    soundEngine.play('lesson_complete', 'major');
    setPlSummary({ scores, cefr, level, totalCorrect });
    setPlActive(false);
    onSavePlacement({ scores, cefr, level, xpBonus: 60 + totalCorrect * 5 });
  };

  // ACTIVE READING PASSAGE VIEW
  if (activePassage) {
    const fullTextEn = activePassage.paragraphs_en.join(' ');
    const answeredAll = Object.keys(passageAnswers).length === activePassage.questions.length;
    const correctCount = activePassage.questions.reduce((acc, q) => {
      const pickedIdx = passageAnswers[q.id];
      return acc + (pickedIdx !== undefined && q.options[pickedIdx]?.correct ? 1 : 0);
    }, 0);

    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              voiceEngine.stop();
              setActivePassage(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה לספריית הקריאה</span>
          </button>
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <span className="font-en font-bold text-sky-300">{activePassage.cefr}</span>
            <span>·</span>
            <span>{activePassage.isAiGenerated ? 'נוצר במיוחד עם Gemini AI' : 'קטע קריאה מדורג'}</span>
          </div>
        </div>

        <div className="rounded-3xl bg-[#FAF9F6] text-[#0F172A] border border-slate-200 shadow-2xl overflow-hidden">
          {/* Header Banner */}
          <div className="bg-[#131B3A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-en text-xs font-semibold text-amber-300 uppercase tracking-wide">
                Reading Comprehension · {activePassage.cefr}
              </p>
              <h2 className="text-2xl font-extrabold mt-1">{activePassage.title_he}</h2>
              <p className="font-en text-sm text-sky-200 mt-0.5 text-left">{activePassage.title_en}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => voiceEngine.speak(fullTextEn, 'en')}
                className="ea-tactile inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>הקרא את כל הקטע</span>
              </button>
              <button
                type="button"
                onClick={() => voiceEngine.speak(fullTextEn, 'en', { slow: true })}
                className="ea-tactile inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
              >
                <Snail className="w-4 h-4" />
                <span>הקרא לאט</span>
              </button>
              <button
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                className="ea-tactile inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                {showTranslation ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{showTranslation ? 'הסתר עברית' : 'הצג עברית'}</span>
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Paragraphs with per-paragraph Read Aloud + Repeat After Me */}
            <div className="space-y-4">
              {activePassage.paragraphs_en.map((para, idx) => (
                <RepeatCheckWidget
                  key={idx}
                  targetText={para}
                  hebrewHint={showTranslation ? activePassage.paragraphs_he[idx] : undefined}
                  modeLabel={`פסקה ${idx + 1} — הקשיבו להקראה מלאה או קראו בקול לבדיקה`}
                  childName={profile.name}
                />
              ))}
            </div>

            {/* Interactive Key Words Glossary */}
            {activePassage.key_words.length > 0 && (
              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-4 space-y-2.5">
                <p className="text-xs font-bold text-indigo-900">
                  מילות מפתח בקטע (לחצו על כל מילה לשמיעה):
                </p>
                <div className="flex flex-wrap gap-2">
                  {activePassage.key_words.map((kw, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        soundEngine.play('word_reveal');
                        voiceEngine.speak(kw.en, 'en');
                      }}
                      className="ea-tactile inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-indigo-200 hover:border-indigo-400 text-xs cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
                      <span className="font-en font-bold text-[#1B1F4B]">{kw.en}</span>
                      <span className="text-slate-400">—</span>
                      <span className="font-he text-slate-700">{kw.he}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Comprehension Questions */}
            <div className="space-y-5 pt-2 border-t border-slate-200">
              <h3 className="text-lg font-extrabold text-[#1B1F4B]">שאלות הבנת הנקרא</h3>
              {activePassage.questions.map((q, qIdx) => {
                const picked = passageAnswers[q.id];
                const isRight = picked !== undefined && q.options[picked]?.correct;
                return (
                  <div key={q.id} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-he font-bold text-slate-900">
                          {qIdx + 1}. {q.question_he}
                        </p>
                        <p className="font-en text-sm font-semibold text-indigo-700 text-left mt-0.5">
                          {q.question_en}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => voiceEngine.speak(q.question_en, 'en')}
                        className="p-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer shrink-0"
                        aria-label="הקרא שאלה"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {q.options.map((opt, optIdx) => {
                        const selected = picked === optIdx;
                        let style = 'border-slate-200 bg-slate-50/70 hover:border-blue-400';
                        if (passageChecked) {
                          if (opt.correct) style = 'border-emerald-500 bg-emerald-50';
                          else if (selected) style = 'border-amber-400 bg-amber-50';
                        } else if (selected) {
                          style = 'border-blue-600 bg-blue-50';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={passageChecked}
                            onClick={() => {
                              soundEngine.play('ui_click');
                              voiceEngine.speak(opt.text_en, 'en');
                              setPassageAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                            }}
                            className={`ea-tactile rounded-xl border-2 p-3 text-right cursor-pointer ${style}`}
                          >
                            <p className="font-en font-bold text-sm text-slate-900 text-left">{opt.text_en}</p>
                            <p className="font-he text-xs text-slate-600 mt-0.5">{opt.text_he}</p>
                          </button>
                        );
                      })}
                    </div>

                    {passageChecked && (
                      <p className={`text-xs rounded-xl px-3.5 py-2 ${isRight ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}>
                        <strong>{isRight ? 'מדויק!' : 'הסבר:'}</strong> {q.explanation_he}
                      </p>
                    )}
                  </div>
                );
              })}

              {!passageChecked ? (
                <button
                  type="button"
                  disabled={!answeredAll}
                  onClick={() => {
                    setPassageChecked(true);
                    soundEngine.play(
                      correctCount === activePassage.questions.length ? 'lesson_complete' : 'answer_correct',
                      'great'
                    );
                    onCompletePassage(activePassage.passage_id, correctCount, activePassage.questions.length);
                  }}
                  className="ea-tactile w-full py-3.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white font-bold text-base shadow-[0_5px_0_0_#1E3A8A] cursor-pointer"
                >
                  {answeredAll ? 'בדוק את כל התשובות וקבל XP' : 'ענו על כל השאלות כדי לבדוק'}
                </button>
              ) : (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-bold text-emerald-950">
                        הצלחת {correctCount} מתוך {activePassage.questions.length} שאלות הבנת הנקרא!
                      </p>
                      <p className="text-xs text-emerald-800">
                        הציון נשמר ונצבר אוטומטית לעדכון רמת הקריאה של {profile.name_he}.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePassage(null)}
                    className="ea-tactile px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm cursor-pointer"
                  >
                    לקטע הקריאה הבא
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Studio Header + Segmented Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-300">
            Adaptive Level & Reading Studio · רמה נוכחית:{' '}
            <span className="font-en font-bold text-amber-300">{profile.cefr_reference}</span> (Level {profile.current_level})
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            סטודיו רמה, הבנת הנקרא ומבחני AI
          </h1>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#131B3A] border border-white/10 self-start">
          {([
            ['reading', `הבנת הנקרא (${allPassages.length})`, BookOpen],
            ['placement', 'מבדק רמה (5 מיומנויות)', ClipboardCheck],
            ['ai_quiz', 'מבחן AI ותיקון טעויות', Wand2],
          ] as [StudioTab, string, React.ElementType][]).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                soundEngine.play('ui_click');
                setStudioTab(key);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
                studioTab === key ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: GRADED READING COMPREHENSION + GEMINI AI PASSAGE GENERATOR */}
      {studioTab === 'reading' && (
        <div className="space-y-6">
          {/* Gemini AI On-Demand Passage Generator */}
          <div className="rounded-3xl bg-gradient-to-l from-[#172554] via-[#131B3A] to-[#1E1B4B] border border-sky-400/30 p-6 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>הרחבה אינסופית עם Gemini AI · מותאם לרמת {profile.cefr_reference} של {profile.name_he}</span>
                </p>
                <h2 className="text-lg sm:text-xl font-extrabold text-white mt-1">
                  על מה תרצה לקרוא היום באנגלית?
                </h2>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGenerateAiPassage();
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="כתבו כל נושא שאלון או איתן אוהבים (למשל: מיינקראפט, דינוזאורים, כדורגל, חלל)..."
                className="flex-1 px-4 py-3 rounded-xl bg-[#0A1026]/90 border border-white/20 text-sm text-white placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="ea-tactile inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                <span>{aiLoading ? 'יוצר קטע קריאה...' : 'צור קטע קריאה חדש עם AI'}</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">רעיונות מהירים:</span>
              {QUICK_AI_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => handleGenerateAiPassage(t)}
                  className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/16 border border-white/10 text-xs text-slate-200 cursor-pointer"
                >
                  {t}
                </button>
              ))}
            </div>

            {aiError && (
              <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-4 py-2.5 text-xs text-amber-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}
          </div>

          {/* Level Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {([
                ['all', `כל הרמות (${allPassages.length})`],
                ['Pre-A1', 'Pre-A1 מתחילים'],
                ['A1', 'A1 מתפתח'],
                ['A2', 'A2 מתקדם'],
                ['ai', `נוצר ב-AI (${customPassages.length})`],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setLevelFilter(key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer border ${
                    levelFilter === key
                      ? 'bg-white text-[#0A1026] border-white'
                      : 'bg-[#131B3A] text-slate-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-400">
              הושלמו: <strong className="font-metric text-emerald-300">{(profile.completed_passages || []).length}</strong> קטעים
            </span>
          </div>

          {/* Reading Passages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPassages.map((p) => {
              const done = (profile.completed_passages || []).includes(p.passage_id);
              return (
                <div
                  key={p.passage_id}
                  className="rounded-2xl bg-[#131B3A] border border-white/10 hover:border-sky-400/50 p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-en font-bold text-sky-300">
                        {p.cefr} {p.isAiGenerated ? '· Gemini AI' : ''}
                      </span>
                      <span className={done ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
                        {done ? 'הושלם' : `${p.questions.length} שאלות הבנה`}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">{p.title_he}</h3>
                    <p className="font-en text-xs font-semibold text-slate-300 text-left">{p.title_en}</p>
                    <p dir="ltr" className="font-en text-xs text-slate-400 line-clamp-2 text-left">
                      {p.paragraphs_en[0]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('ui_open');
                      setActivePassage(p);
                      setPassageAnswers({});
                      setPassageChecked(false);
                    }}
                    className="ea-tactile w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer"
                  >
                    {done ? 'קרא ותרגל שוב' : 'פתח קטע קריאה + הקראה'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: 10-QUESTION 5-SKILL PLACEMENT DIAGNOSTIC */}
      {studioTab === 'placement' && (
        <div className="max-w-3xl mx-auto space-y-6">
          {!plActive && !plSummary && (
            <div className="rounded-3xl bg-[#131B3A] border border-white/12 p-6 sm:p-8 space-y-6 shadow-2xl">
              <CompanionNavi
                mood="explaining"
                messageEn={`Hi ${profile.name}! Let us check your English superpowers in 10 quick, fun questions!`}
                messageHe={`שלום ${profile.name_he}! מבדק הרמה הקצר בודק 5 מיומנויות (האזנה, אוצר מילים, דקדוק, קריאה ודיבור קשוב למבטא עברי) ומכוון את הרמה והשיעורים אוטומטית.`}
                speakText={`Hi ${profile.name}! Ready for a quick English level check?`}
                reducedMotion={reducedMotion}
              />

              {profile.placement_completed && profile.placement_scores && (
                <div className="rounded-2xl bg-[#0A1026]/80 border border-emerald-400/30 p-5 space-y-3">
                  <p className="text-sm font-bold text-emerald-300">
                    תוצאות המבדק האחרון של {profile.name_he} — רמה: <span className="font-en">{profile.cefr_reference}</span>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                    {([
                      ['אוצר מילים', profile.placement_scores.vocabulary],
                      ['האזנה', profile.placement_scores.listening],
                      ['קריאה', profile.placement_scores.reading],
                      ['דקדוק', profile.placement_scores.grammar],
                      ['דיבור', profile.placement_scores.speaking],
                    ] as const).map(([label, score]) => (
                      <div key={label} className="rounded-xl bg-white/5 p-2.5">
                        <p className="text-[11px] text-slate-400">{label}</p>
                        <p className="font-metric text-lg font-extrabold text-white mt-0.5">{score}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  soundEngine.play('ui_open');
                  setPlActive(true);
                  setPlIdx(0);
                  setPlResults({});
                  setPlFeedback(null);
                  setPlSummary(null);
                  voiceEngine.speak(PLACEMENT_QUESTIONS[0].audio_en, 'en');
                }}
                className="ea-tactile w-full py-4 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-base shadow-[0_5px_0_0_#1E3A8A] cursor-pointer"
              >
                {profile.placement_completed ? 'בצע מבדק רמה חוזר ועדכן פרופיל' : 'התחל מבדק רמה עכשיו (3 דקות)'}
              </button>
            </div>
          )}

          {plActive && (() => {
            const q = PLACEMENT_QUESTIONS[plIdx];
            const isLast = plIdx + 1 >= PLACEMENT_QUESTIONS.length;
            const handleAnswerPlacement = (isRight: boolean) => {
              if (plFeedback) return;
              soundEngine.play(isRight ? 'answer_correct' : 'answer_wrong', isRight ? 'great' : 'small');
              const nextMap = { ...plResults, [q.id]: isRight };
              setPlResults(nextMap);
              setPlFeedback({
                ok: isRight,
                textHe: isRight ? `מעולה! ${q.explanation_he}` : `תשובה טובה לניסיון — ${q.explanation_he}`,
              });
            };

            const nextStep = () => {
              soundEngine.play('ui_click');
              if (isLast) {
                finishPlacement(plResults);
              } else {
                const nextQ = PLACEMENT_QUESTIONS[plIdx + 1];
                setPlIdx((i) => i + 1);
                setPlFeedback(null);
                voiceEngine.speak(nextQ.audio_en, 'en');
              }
            };

            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-[#FAF9F6] text-[#0F172A] border border-slate-200 p-6 sm:p-8 shadow-2xl space-y-6"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-3">
                  <span className="font-en font-bold uppercase text-indigo-700">
                    Skill: {q.skill} · Level {q.difficulty}
                  </span>
                  <span className="font-metric font-bold">
                    שאלה {plIdx + 1} / {PLACEMENT_QUESTIONS.length}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-extrabold text-[#1B1F4B]">{q.prompt_he}</h3>
                  <p className="font-en text-base font-bold text-indigo-800 text-left">{q.prompt_en}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => voiceEngine.speak(q.audio_en, 'en')}
                      className="ea-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>הקרא משפט מלא</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => voiceEngine.speak(q.audio_en, 'en', { slow: true })}
                      className="ea-tactile inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      <Snail className="w-4 h-4" />
                      <span>לאט</span>
                    </button>
                  </div>
                </div>

                {q.speaking_target ? (
                  <div className="space-y-3">
                    <RepeatCheckWidget
                      targetText={q.speaking_target}
                      modeLabel="בדיקת דיבור והגייה (קשוב למבטא עברי + אפשרות הקלדה)"
                      childName={profile.name}
                      onVerified={() => handleAnswerPlacement(true)}
                    />
                    {!plFeedback && (
                      <button
                        type="button"
                        onClick={() => handleAnswerPlacement(false)}
                        className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
                      >
                        דלג על שאלת דיבור זו (ייחשב כתרגול עתידי)
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {q.options?.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={Boolean(plFeedback)}
                        onClick={() => handleAnswerPlacement(opt.correct)}
                        className={`ea-tactile rounded-2xl border-2 p-4 text-right cursor-pointer ${
                          plFeedback
                            ? opt.correct
                              ? 'border-emerald-500 bg-emerald-50'
                              : 'border-slate-200 bg-white opacity-70'
                            : 'border-slate-200 bg-white hover:border-blue-500'
                        }`}
                      >
                        <p className="font-en font-bold text-base text-slate-900 text-left">{opt.text_en}</p>
                        <p className="font-he text-xs text-slate-600 mt-0.5">{opt.text_he}</p>
                      </button>
                    ))}
                  </div>
                )}

                {plFeedback && (
                  <div
                    className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                      plFeedback.ok ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-amber-50 border-amber-300 text-amber-950'
                    }`}
                  >
                    <p className="text-sm font-semibold">{plFeedback.textHe}</p>
                    <button
                      type="button"
                      onClick={nextStep}
                      className="ea-tactile px-6 py-2.5 rounded-xl bg-[#2563EB] text-white font-bold text-sm cursor-pointer"
                    >
                      {isLast ? 'סיום וחישוב רמה' : 'לשאלה הבאה'}
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })()}

          {plSummary && (
            <div className="rounded-3xl bg-[#131B3A] border-2 border-amber-400/50 p-6 sm:p-8 text-center space-y-6 shadow-2xl">
              <div className="mx-auto w-20 h-20 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center">
                <Award className="w-11 h-11" />
              </div>
              <div>
                <p className="font-en text-sm font-bold text-amber-300">
                  Adaptive Placement Complete · {plSummary.cefr} (Level {plSummary.level})
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  כל הכבוד {profile.name_he}! הרמה שלך כוונה אוטומטית
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  ענית נכון על {plSummary.totalCorrect} מתוך {PLACEMENT_QUESTIONS.length} שאלות · נוספו לך XP וכוכבים!
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {([
                  ['אוצר מילים', plSummary.scores.vocabulary],
                  ['האזנה', plSummary.scores.listening],
                  ['קריאה', plSummary.scores.reading],
                  ['דקדוק', plSummary.scores.grammar],
                  ['דיבור', plSummary.scores.speaking],
                ] as const).map(([label, score]) => (
                  <div key={label} className="rounded-2xl bg-[#0A1026]/80 border border-white/10 p-3">
                    <p className="text-xs text-slate-400">{label}</p>
                    <p className="font-metric text-xl font-extrabold text-emerald-300 mt-1">{score}%</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setPlSummary(null);
                  setStudioTab('reading');
                }}
                className="ea-tactile px-7 py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-bold cursor-pointer"
              >
                המשך לקטעי הקריאה המותאמים לרמה שלי
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GEMINI AI CUSTOM QUIZ + MISTAKE FIXER */}
      {studioTab === 'ai_quiz' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Mistake-Fixer & Past Weak Words Card */}
          <div className="rounded-3xl bg-[#131B3A] border border-amber-400/30 p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-amber-300">
                <Target className="w-5 h-5" />
                <span className="text-xs font-bold">תיקון טעויות עבר · Mistake Fixer</span>
              </div>
              <h2 className="text-xl font-extrabold text-white">חיזוק ממוקד לשאלות שטעית בהן</h2>
              <p className="text-sm text-slate-300">
                המערכת זוכרת כל מילה או שאלה שבה {profile.name_he} התלבט, ובונה ממנה אימון חיזוק קצר ומעודד.
              </p>

              {weakWordNames.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {weakWordNames.map((w) => (
                    <span
                      key={w}
                      className="font-en text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-400/15 text-amber-200 border border-amber-400/25"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-emerald-300 bg-emerald-500/10 rounded-xl p-3">
                  אין כרגע טעויות פתוחות — כל הכבוד! המשיכו לשאול ולהתנסות במבחני ה-AI.
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={mistakeWordIds.length === 0}
              onClick={() => {
                soundEngine.play('ui_open');
                onLaunchMistakeFixer(mistakeWordIds);
              }}
              className="ea-tactile w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-extrabold text-sm cursor-pointer"
            >
              התחל אימון תיקון טעויות ({mistakeWordIds.length} מילים)
            </button>
          </div>

          {/* Right 2 cols: Live Gemini AI Quiz Generator & Runner */}
          <div className="lg:col-span-2 rounded-3xl bg-[#131B3A] border border-sky-400/30 p-6 space-y-5">
            {!activeQuiz ? (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-sky-300">Gemini AI Custom Exam Generator</p>
                  <h2 className="text-xl font-extrabold text-white mt-1">
                    מחולל מבחנים חכם מותאם לרמת {profile.cefr_reference}
                  </h2>
                  <p className="text-sm text-slate-300 mt-1">
                    בנו מבחן חדש לגמרי של 5 שאלות מגוונות (שמיעה, דקדוק, אוצר מילים והבנה) המשלב גם מילים שדורשות חיזוק.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={quizTopic}
                    onChange={(e) => setQuizTopic(e.target.value)}
                    placeholder="נושא המבחן (למשל: חיות וטבע, שדה תעופה, מסעדה, בית ספר)..."
                    className="flex-1 px-4 py-3 rounded-xl bg-[#0A1026] border border-white/20 text-sm text-white"
                  />
                  <button
                    type="button"
                    disabled={quizLoading}
                    onClick={handleGenerateAiQuiz}
                    className="ea-tactile inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-bold text-sm cursor-pointer whitespace-nowrap"
                  >
                    {quizLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{quizLoading ? 'מכין מבחן...' : 'צור מבחן חדש עכשיו'}</span>
                  </button>
                </div>

                {quizError && (
                  <p className="text-xs text-amber-300 bg-amber-500/15 border border-amber-400/30 rounded-xl px-4 py-2.5">
                    {quizError}
                  </p>
                )}
              </div>
            ) : quizDone ? (
              <div className="text-center py-6 space-y-4">
                <Award className="w-14 h-14 text-amber-300 mx-auto" />
                <h3 className="text-2xl font-extrabold text-white">
                  סיימת את המבחן החכם! ({quizCorrect}/{activeQuiz.questions.length})
                </h3>
                <p className="text-sm text-slate-300">
                  התוצאה נשמרה ונצברה להתקדמות של {profile.name_he}.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveQuiz(null)}
                  className="ea-tactile inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] text-white font-bold text-sm cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>צור מבחן חדש בנושא אחר</span>
                </button>
              </div>
            ) : (() => {
              const q = activeQuiz.questions[quizIdx];
              const isLast = quizIdx + 1 >= activeQuiz.questions.length;
              return (
                <div className="rounded-2xl bg-[#FAF9F6] text-[#0F172A] p-6 space-y-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-2.5">
                    <span className="font-bold text-indigo-700">{activeQuiz.quiz_title_he}</span>
                    <span className="font-metric font-bold">
                      {quizIdx + 1} / {activeQuiz.questions.length}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-he font-bold text-lg text-slate-900">{q.prompt_he}</p>
                    <p className="font-en font-bold text-indigo-800 text-left">{q.prompt_en}</p>
                    <button
                      type="button"
                      onClick={() => voiceEngine.speak(q.audio_en || q.prompt_en, 'en')}
                      className="ea-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold cursor-pointer mt-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>הקרא שאלה מלאה</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {q.options.map((opt, idx) => {
                      const picked = quizChoice === idx;
                      let cls = 'border-slate-200 bg-white hover:border-blue-500';
                      if (quizChoice !== null) {
                        if (opt.correct) cls = 'border-emerald-500 bg-emerald-50';
                        else if (picked) cls = 'border-amber-400 bg-amber-50';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={quizChoice !== null}
                          onClick={() => {
                            setQuizChoice(idx);
                            if (opt.correct) {
                              setQuizCorrect((c) => c + 1);
                              soundEngine.play('answer_correct', 'great');
                            } else {
                              soundEngine.play('answer_wrong');
                            }
                          }}
                          className={`ea-tactile rounded-xl border-2 p-3.5 text-right cursor-pointer ${cls}`}
                        >
                          <p className="font-en font-bold text-slate-900 text-left">{opt.text_en}</p>
                          <p className="font-he text-xs text-slate-600">{opt.text_he}</p>
                        </button>
                      );
                    })}
                  </div>

                  {quizChoice !== null && (
                    <div className="rounded-xl bg-slate-100 p-3.5 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-800 font-medium">{q.explanation_he}</p>
                      <button
                        type="button"
                        onClick={() => {
                          if (isLast) {
                            soundEngine.play('lesson_complete', 'major');
                            setQuizDone(true);
                            onCompleteCustomQuiz(quizCorrect, activeQuiz.questions.length);
                          } else {
                            const nextQ = activeQuiz.questions[quizIdx + 1];
                            setQuizIdx((i) => i + 1);
                            setQuizChoice(null);
                            voiceEngine.speak(nextQ.audio_en || nextQ.prompt_en, 'en');
                          }
                        }}
                        className="ea-tactile px-5 py-2 rounded-xl bg-[#2563EB] text-white font-bold text-xs cursor-pointer"
                      >
                        {isLast ? 'סיום המבחן' : 'לשאלה הבאה'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
