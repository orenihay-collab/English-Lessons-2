import React, { useMemo, useState } from 'react';
import {
  Volume2,
  Snail,
  Search,
  Award,
  Lock,
  CheckCircle2,
  Sparkles,
  Mic,
  History,
  RotateCcw,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { ACHIEVEMENTS, CATEGORIES, WORLD_ZONES } from '../data/curriculum';
import {
  AnswerLogEntry,
  ChildProfile,
  UserAchievement,
  VocabularyItem,
  WordMasteryState,
  WordProgress,
} from '../types';
import { VocabIllustration } from './VocabIllustration';
import { RepeatCheckWidget } from './RepeatCheckWidget';
import { voiceEngine } from '../engines/voiceEngine';
import { soundEngine } from '../engines/soundEngine';

const STATE_LABELS_HE: Record<WordMasteryState, { label: string; color: string }> = {
  NEW: { label: 'חדשה', color: 'text-slate-400' },
  INTRODUCED: { label: 'היכרות', color: 'text-sky-300' },
  LEARNING: { label: 'בלמידה', color: 'text-blue-300' },
  FAMILIAR: { label: 'מוכרת', color: 'text-teal-300' },
  PRACTICING: { label: 'בתרגול', color: 'text-indigo-300' },
  MASTERED: { label: 'שליטה מלאה', color: 'text-emerald-300' },
  NEEDS_REVIEW: { label: 'צריכה רענון', color: 'text-amber-300' },
};

const ACTIVITY_LABELS_HE: Record<string, string> = {
  word_discovery: 'גילוי מילה',
  picture_match: 'התאמת איור',
  listen_choose: 'זירת האזנה',
  sentence_builder: 'בניית משפט',
  missing_letters: 'איות וכתיב',
  memory_pairs: 'קלפי זיכרון',
  speaking_practice: 'אימון דיבור',
  phonics_lab: 'פוניקה וקריאה',
  story: 'סיפור אינטראקטיבי',
  simulation: 'סימולציה אמיתית',
  reading: 'הבנת הנקרא',
  placement: 'מבדק רמה',
  arcade: 'ארקייד משחקים',
};

interface MyWordsViewProps {
  profile: ChildProfile;
  vocabulary: VocabularyItem[];
  progressMap: Record<string, WordProgress>;
  answerLog: AnswerLogEntry[];
  onLaunchMistakeFixer: (mistakeWordIds: string[]) => void;
}

export const MyWordsView: React.FC<MyWordsViewProps> = ({
  profile,
  vocabulary,
  progressMap,
  answerLog,
  onLaunchMistakeFixer,
}) => {
  const [viewMode, setViewMode] = useState<'vocab' | 'history'>('vocab');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<'all' | 'learned' | 'due'>('all');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'mistakes' | 'correct'>('all');
  const [expandedWordId, setExpandedWordId] = useState<string | null>(null);
  const [practiceWordId, setPracticeWordId] = useState<string | null>(null);

  const vocabById = useMemo(
    () => new Map(vocabulary.map((v) => [v.word_id, v])),
    [vocabulary]
  );

  const childLogs = useMemo(
    () =>
      answerLog
        .filter((l) => l.user_id === profile.user_id)
        .slice()
        .reverse(),
    [answerLog, profile.user_id]
  );

  const mistakeWordIds = useMemo(() => {
    const ids = new Set<string>();
    childLogs.forEach((l) => {
      if (!l.is_correct && l.word_id) ids.add(l.word_id);
    });
    Object.values(progressMap).forEach((p) => {
      if (p.total_errors > 0 || p.mastery_state === 'NEEDS_REVIEW') ids.add(p.word_id);
    });
    return Array.from(ids);
  }, [childLogs, progressMap]);

  const filteredLogs = useMemo(() => {
    return childLogs.filter((l) => {
      if (historyFilter === 'mistakes' && l.is_correct) return false;
      if (historyFilter === 'correct' && !l.is_correct) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const w = vocabById.get(l.word_id);
        const en = (l.word_english || w?.english || '').toLowerCase();
        const he = l.word_hebrew || w?.hebrew || '';
        const prompt = (l.question_prompt || '').toLowerCase();
        return en.includes(q) || he.includes(q) || prompt.includes(q);
      }
      return true;
    });
  }, [childLogs, historyFilter, query, vocabById]);

  const filtered = useMemo(() => {
    return vocabulary.filter((v) => {
      if (!v.active) return false;
      if (categoryFilter !== 'all' && v.category_id !== categoryFilter) return false;
      const prog = progressMap[v.word_id];
      if (stateFilter === 'learned' && (!prog || prog.mastery_state === 'NEW')) return false;
      if (stateFilter === 'due') {
        if (!prog || prog.mastery_state === 'NEW') return false;
        const isDue = prog.mastery_state === 'NEEDS_REVIEW' || new Date(prog.next_review).getTime() <= Date.now();
        if (!isDue) return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return v.english.toLowerCase().includes(q) || v.hebrew.includes(q);
      }
      return true;
    });
  }, [vocabulary, progressMap, categoryFilter, stateFilter, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-300">
            אוצר המילים ויומן השאלות של {profile.name_he} · {Object.keys(progressMap).length} מילים בתהליך זיכרון מתוך {vocabulary.length}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            {viewMode === 'vocab' ? 'אוצר המילים שלי' : 'שאלות קודמות וטעויות לחיזוק'}
          </h1>
        </div>

        {/* Mode Switcher: Vocabulary Bank vs Past Questions & Mistakes */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#131B3A] border border-white/10">
            <button
              type="button"
              onClick={() => {
                soundEngine.play('ui_click');
                setViewMode('vocab');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                viewMode === 'vocab' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>אוצר מילים ({vocabulary.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('ui_click');
                setViewMode('history');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                viewMode === 'history' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>שאלות עבר וטעויות ({childLogs.length})</span>
            </button>
          </div>

          {mistakeWordIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.play('ui_open');
                onLaunchMistakeFixer(mistakeWordIds);
              }}
              className="ea-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0A1026] text-xs font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>תקן טעויות עבר ({mistakeWordIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="חיפוש באנגלית או עברית..."
            className="pr-9 pl-4 py-2 rounded-xl bg-[#131B3A] border border-white/12 text-sm text-white placeholder:text-slate-400 w-60"
          />
        </div>

        {viewMode === 'vocab' ? (
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#131B3A] border border-white/10">
            {([
              ['all', 'הכל'],
              ['learned', 'נלמדו'],
              ['due', 'לחזרה'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStateFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  stateFilter === key ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : (
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#131B3A] border border-white/10">
            {([
              ['all', 'כל השאלות'],
              ['mistakes', 'טעויות לחיזוק'],
              ['correct', 'תשובות נכונות'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setHistoryFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  historyFilter === key ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* PAST QUESTIONS & MISTAKES LOG VIEW */}
      {viewMode === 'history' ? (
        <div className="space-y-4">
          {filteredLogs.length === 0 ? (
            <div className="rounded-3xl bg-[#131B3A] border border-white/10 p-10 text-center space-y-2">
              <p className="text-lg font-bold text-white">אין עדיין היסטוריית שאלות בסינון הזה</p>
              <p className="text-sm text-slate-400">השלימו משימות יומיות כדי לראות כאן את כל השאלות הקודמות והתשובות שלכם.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLogs.slice(0, 80).map((entry) => {
                const word = vocabById.get(entry.word_id);
                const english = entry.word_english || word?.english || entry.word_id;
                const hebrew = entry.word_hebrew || word?.hebrew || '';
                const world = WORLD_ZONES.find((z) => z.id === (entry.world_id || word?.world_id));
                const dateText = entry.timestamp ? entry.timestamp.slice(0, 10) : '';
                return (
                  <div
                    key={entry.event_id}
                    className={`rounded-2xl border p-4 space-y-3 ${
                      entry.is_correct
                        ? 'bg-[#131B3A] border-emerald-400/25'
                        : 'bg-[#1A1634] border-amber-400/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          {entry.is_correct ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
                          )}
                          <span className={entry.is_correct ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
                            {entry.is_correct ? 'תשובה נכונה' : 'צריך חיזוק'}
                          </span>
                          <span className="text-slate-500">·</span>
                          <span className="text-slate-300">{ACTIVITY_LABELS_HE[entry.activity_type] || entry.activity_type}</span>
                          {entry.day_number && (
                            <>
                              <span className="text-slate-500">·</span>
                              <span className="font-metric text-sky-300">יום {entry.day_number}</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-baseline gap-2 mt-1.5">
                          <span className="font-en text-xl font-extrabold text-white">{english}</span>
                          {hebrew && <span className="font-he text-sm text-slate-300">{hebrew}</span>}
                        </div>
                      </div>
                      <span className="font-metric text-[11px] text-slate-400 shrink-0">{dateText}</span>
                    </div>

                    {entry.question_prompt && (
                      <p dir="ltr" className="font-en text-xs text-slate-300 text-left bg-[#0A1026]/70 rounded-xl px-3 py-2">
                        {entry.question_prompt}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-400">
                      <span>
                        {world ? world.name_he : 'תרגול כללי'} · ניסיונות: <strong className="font-metric text-white">{entry.attempts}</strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => voiceEngine.speak(word?.example_sentence || english, 'en')}
                          className="ea-tactile inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2563EB]/25 hover:bg-[#2563EB]/40 text-sky-200 font-semibold cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>הקרא שוב</span>
                        </button>
                        {!entry.is_correct && word && (
                          <button
                            type="button"
                            onClick={() => onLaunchMistakeFixer([word.word_id])}
                            className="ea-tactile inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 font-semibold cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>תרגל מילה זו</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Category Filter Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                categoryFilter === 'all'
                  ? 'bg-white text-[#0A1026] border-white'
                  : 'bg-[#131B3A] text-slate-300 border-white/10 hover:border-white/25'
              }`}
            >
              כל הקטגוריות
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.category_id}
                type="button"
                onClick={() => setCategoryFilter(cat.category_id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                  categoryFilter === cat.category_id
                    ? 'bg-white text-[#0A1026] border-white'
                    : 'bg-[#131B3A] text-slate-300 border-white/10 hover:border-white/25'
                }`}
              >
                {cat.name_he}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-[#131B3A] border border-white/10 p-10 text-center space-y-2">
              <p className="text-lg font-bold text-white">לא נמצאו מילים תואמות לסינון הנוכחי</p>
              <p className="text-sm text-slate-400">נסו לבחור קטגוריה אחרת או לנקות את שדה החיפוש.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item) => {
                const prog = progressMap[item.word_id];
                const st: WordMasteryState = prog?.mastery_state || 'NEW';
                const stMeta = STATE_LABELS_HE[st];
                const isExpanded = expandedWordId === item.word_id;

                return (
                  <div
                    key={item.word_id}
                    className="rounded-2xl bg-[#131B3A] border border-white/10 p-5 flex flex-col justify-between gap-4 hover:border-white/25 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-xl bg-[#FAF9F6] flex items-center justify-center shrink-0 p-1.5">
                        <VocabIllustration svgKey={item.svg_key} label={item.english} className="w-13 h-13" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-semibold ${stMeta.color}`}>{stMeta.label}</span>
                          <span className="font-metric text-[11px] text-slate-400">{item.phonetic}</span>
                        </div>
                        <h3 className="font-en text-xl font-extrabold text-white text-left truncate mt-0.5">
                          {item.english}
                        </h3>
                        <p className="font-he text-sm text-slate-300">{item.hebrew}</p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-300/90 border-t border-white/10 pt-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-en text-left text-slate-200 font-semibold">{item.example_sentence}</p>
                        <button
                          type="button"
                          onClick={() => voiceEngine.speak(item.example_sentence, 'en')}
                          title="הקרא משפט מלא"
                          className="ea-tactile shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-teal-500/20 hover:bg-teal-500/35 text-teal-200 text-[11px] font-bold cursor-pointer"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>משפט</span>
                        </button>
                      </div>
                      <p className="font-he text-slate-400">{item.example_translation}</p>
                    </div>

                    {practiceWordId === item.word_id && (
                      <RepeatCheckWidget
                        targetText={item.english}
                        childName={profile.name}
                        modeLabel="חזרו בקול אחרי המילה לבדיקה"
                        compact
                        darkSurface
                      />
                    )}

                    {isExpanded && prog && (
                      <div className="rounded-xl bg-[#0A1026]/80 border border-white/10 p-3 space-y-2 text-xs">
                        <p className="font-semibold text-sky-300">פירוט שליטה רב-ממדי</p>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-slate-300">
                          <span>זיהוי חזותי: <strong className="font-metric text-white">{prog.recognition_score}%</strong></span>
                          <span>האזנה: <strong className="font-metric text-white">{prog.listening_score}%</strong></span>
                          <span>דיבור: <strong className="font-metric text-white">{prog.speaking_score}%</strong></span>
                          <span>איות: <strong className="font-metric text-white">{prog.spelling_score}%</strong></span>
                          <span>משפטים: <strong className="font-metric text-white">{prog.sentence_score}%</strong></span>
                          <span>שימוש מעשי: <strong className="font-metric text-white">{prog.usage_score}%</strong></span>
                        </div>
                        <p className="text-[11px] text-slate-400 pt-1 border-t border-white/10">
                          חזרה מרווחת הבאה: <span className="font-metric">{prog.next_review.slice(0, 10)}</span>
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => voiceEngine.speak(item.english, 'en')}
                          className="ea-tactile inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB]/25 hover:bg-[#2563EB]/40 text-sky-200 text-xs font-semibold cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>מילה</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => voiceEngine.speak(item.english, 'en', { slow: true })}
                          className="ea-tactile inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-slate-200 text-xs cursor-pointer"
                        >
                          <Snail className="w-3.5 h-3.5" />
                          <span>לאט</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.play('ui_click');
                            setPracticeWordId(practiceWordId === item.word_id ? null : item.word_id);
                          }}
                          className={`ea-tactile inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            practiceWordId === item.word_id
                              ? 'bg-[#0D9488] text-white'
                              : 'bg-teal-500/20 hover:bg-teal-500/35 text-teal-200'
                          }`}
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>בדוק דיבור</span>
                        </button>
                      </div>
                      {prog && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.play('ui_click');
                            setExpandedWordId(isExpanded ? null : item.word_id);
                          }}
                          className="text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          {isExpanded ? 'הסתר פירוט' : 'מדדי זיכרון'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

interface MyProgressViewProps {
  profile: ChildProfile;
  masteredCount: number;
  introducedCount: number;
  userAchievements: UserAchievement[];
  skills: {
    listening: number;
    reading: number;
    speaking: number;
    writing: number;
    grammar: number;
  };
}

export const MyProgressView: React.FC<MyProgressViewProps> = ({
  profile,
  masteredCount,
  introducedCount,
  userAchievements,
  skills,
}) => {
  const earnedIds = new Set(userAchievements.map((u) => u.achievement_id));
  const completedDaysCount = profile.completed_days?.length || 0;
  const dayPct = Math.round((completedDaysCount / 90) * 100);

  const skillBars = [
    { key: 'listening', label: 'האזנה והבנת הנשמע', value: skills.listening, color: 'bg-sky-400' },
    { key: 'reading', label: 'קריאה והבנת הנקרא', value: skills.reading, color: 'bg-indigo-400' },
    { key: 'speaking', label: 'דיבור והגייה', value: skills.speaking, color: 'bg-teal-400' },
    { key: 'writing', label: 'איות וכתיבה', value: skills.writing, color: 'bg-amber-400' },
    { key: 'grammar', label: 'משפטים ודקדוק', value: skills.grammar, color: 'bg-emerald-400' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Achievement Room · חדר הגביעים וההתקדמות של {profile.name_he}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">ההתקדמות וההישגים שלי</h1>
        </div>
        <div className="text-sm text-slate-300">
          רמה נוכחית: <strong className="font-en text-sky-300">{profile.cefr_reference}</strong> · שלב{' '}
          <strong className="font-metric text-white">{profile.current_level}</strong>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#131B3A] border border-white/10 p-5">
          <p className="text-xs text-slate-400">נקודות ניסיון (XP)</p>
          <p className="font-metric text-3xl font-extrabold text-amber-300 mt-1">{profile.xp}</p>
        </div>
        <div className="rounded-2xl bg-[#131B3A] border border-white/10 p-5">
          <p className="text-xs text-slate-400">כוכבים שנאספו</p>
          <p className="font-metric text-3xl font-extrabold text-sky-300 mt-1">{profile.stars}</p>
        </div>
        <div className="rounded-2xl bg-[#131B3A] border border-white/10 p-5">
          <p className="text-xs text-slate-400">מילים שנלמדו</p>
          <p className="font-metric text-3xl font-extrabold text-white mt-1">{introducedCount}</p>
        </div>
        <div className="rounded-2xl bg-[#131B3A] border border-white/10 p-5">
          <p className="text-xs text-slate-400">מילים בשליטה מלאה</p>
          <p className="font-metric text-3xl font-extrabold text-emerald-300 mt-1">{masteredCount}</p>
        </div>
      </div>

      {/* 5-Skill Diagnostic Progress + 90-Day Journey Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl bg-[#131B3A] border border-white/10 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">מפת 5 המיומנויות באנגלית</h2>
            <span className="text-xs text-slate-400">מתעדכן אוטומטית בכל משימה ומבדק</span>
          </div>
          <div className="space-y-3.5">
            {skillBars.map((s) => (
              <div key={s.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">{s.label}</span>
                  <span className="font-metric font-bold text-white">{s.value}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    style={{ width: `${Math.max(4, s.value)}%` }}
                    className={`h-full rounded-full ${s.color} transition-all duration-500`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-[#131B3A] border border-white/10 p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-amber-300">מסע 90 הימים (3 חודשים)</p>
            <h2 className="text-lg font-bold text-white">יום נוכחי: {profile.current_day || 1} מתוך 90</h2>
            <p className="text-xs text-slate-400">
              הושלמו <strong className="font-metric text-white">{completedDaysCount}</strong> ימי משימה ו-
              <strong className="font-metric text-white">{profile.completed_passages?.length || 0}</strong> קטעי קריאה.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">התקדמות תלת-חודשית</span>
              <span className="font-metric font-bold text-emerald-300">{dayPct}%</span>
            </div>
            <div className="h-3 rounded-full bg-white/10 overflow-hidden">
              <div
                style={{ width: `${Math.max(3, dayPct)}%` }}
                className="h-full rounded-full bg-gradient-to-l from-amber-400 to-emerald-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* World Unlock Milestones */}
      <div className="rounded-3xl bg-[#131B3A] border border-white/10 p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">אזורי העולם הפתוחים להרפתקה</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {WORLD_ZONES.map((z) => {
            const unlocked = masteredCount >= z.unlock_mastered_required;
            return (
              <div
                key={z.id}
                className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${
                  unlocked ? 'bg-[#0A1026]/70 border-emerald-400/35' : 'bg-[#0A1026]/40 border-white/10 opacity-75'
                }`}
              >
                <div>
                  <p className="font-en text-sm font-bold text-white">{z.name_en}</p>
                  <p className="font-he text-xs text-slate-400">{z.name_he}</p>
                </div>
                {unlocked ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <div className="flex items-center gap-1 text-xs text-amber-300 whitespace-nowrap">
                    <Lock className="w-3.5 h-3.5" />
                    <span className="font-metric">{masteredCount}/{z.unlock_mastered_required}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Trophies Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            גביעים ותגים ({earnedIds.size}/{ACHIEVEMENTS.length})
          </h2>
          <span className="text-xs text-slate-400">מבוסס על נתוני למידה אמיתיים</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = earnedIds.has(ach.achievement_id);
            return (
              <div
                key={ach.achievement_id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-3 ${
                  unlocked
                    ? 'bg-[#131B3A] border-amber-400/45 shadow-lg'
                    : 'bg-[#0D1430] border-white/10 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      unlocked ? 'bg-amber-400/20 text-amber-300' : 'bg-white/5 text-slate-500'
                    }`}
                  >
                    {unlocked ? <Award className="w-6 h-6" /> : <Sparkles className="w-5 h-5" />}
                  </div>
                  <span className="font-metric text-xs text-amber-300">+{ach.reward_xp} XP</span>
                </div>
                <div>
                  <p className="font-en text-xs font-semibold text-sky-300">{ach.name_en}</p>
                  <h3 className="font-he text-base font-bold text-white mt-0.5">{ach.name_he}</h3>
                  <p className="font-he text-xs text-slate-400 mt-1">{ach.description_he}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
