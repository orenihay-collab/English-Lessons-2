import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  Headphones,
  Mic,
  Puzzle,
  BookOpen,
  SpellCheck,
  Layers,
  Award,
  ClipboardCheck,
  RotateCcw,
} from 'lucide-react';
import { DESIGN_TOKENS } from './design-tokens';
import { ACHIEVEMENTS, WORLD_ZONES } from './data/curriculum';
import {
  ActivityType,
  AppDatabaseState,
  ChildId,
  ChildProfile,
  DailyMissionUnit,
  LessonTask,
  NavTab,
  ReadingPassage,
  SkillScores,
  SoundSettings,
  VocabularyItem,
  WorldZoneId,
} from './types';
import {
  loadDatabase,
  loadDriveMediaUrls,
  saveDatabase,
} from './engines/storageEngine';
import {
  applyAnswerToProgress,
  computeChildAnalytics,
  evaluateAdaptiveLevel,
  evaluateNewAchievements,
  generateAdaptiveLesson,
} from './engines/memoryEngine';
import { soundEngine } from './engines/soundEngine';
import { voiceEngine } from './engines/voiceEngine';
import { CompanionNavi } from './components/CompanionNavi';
import { LivingWorldMap } from './components/LivingWorldMap';
import { NinetyDayJourney } from './components/NinetyDayJourney';
import { LearningArena } from './components/LearningArena';
import { AssessmentStudio } from './components/AssessmentStudio';
import { AdventureHub } from './components/AdventureHub';
import { MyWordsView, MyProgressView } from './components/WordsAndProgress';
import { ParentDashboard } from './components/ParentDashboard';
import { AudioAccessibilityDrawer } from './components/AudioAccessibilityDrawer';

export default function App() {
  const [db, setDb] = useState<AppDatabaseState>(() => loadDatabase());
  const [activeChild, setActiveChild] = useState<ChildId | null>(null);
  const [navTab, setNavTab] = useState<NavTab>('home');
  const [activeLesson, setActiveLesson] = useState<{
    tasks: LessonTask[];
    worldId?: WorldZoneId;
    dayNumber?: number;
    missionTitle?: string;
  } | null>(null);
  const [showAudioDrawer, setShowAudioDrawer] = useState(false);

  // Parent authentication modal
  const [showParentGate, setShowParentGate] = useState(false);
  const [parentPinInput, setParentPinInput] = useState('');
  const [parentPinError, setParentPinError] = useState(false);
  const [inParentMode, setInParentMode] = useState(false);

  // Achievement celebration toast
  const [toastAchievement, setToastAchievement] = useState<{
    name_he: string;
    name_en: string;
    xp: number;
  } | null>(null);

  // Optional Drive Media URL overrides when deployed inside Google Sheets Web App
  const [driveMedia, setDriveMedia] = useState<Record<string, string>>({});

  useEffect(() => {
    soundEngine.updateSettings(db.sound_settings);
    saveDatabase(db);
  }, [db]);

  useEffect(() => {
    loadDriveMediaUrls((urls) => setDriveMedia(urls));
  }, []);

  const resolveAvatar = (cid: ChildId, fallback: string) => {
    const key = cid === 'alon' ? 'avatar_alon.jpg' : 'avatar_eitan.jpg';
    return driveMedia[key] || fallback;
  };

  const worldMapImg = driveMedia['world_map.jpg'] || DESIGN_TOKENS.mediaPaths.worldMap;

  const updateDb = (updater: (prev: AppDatabaseState) => AppDatabaseState) => {
    setDb((prev) => updater(prev));
  };

  const handleSelectChild = (cid: ChildId) => {
    soundEngine.play('ui_open');
    setActiveChild(cid);
    setNavTab('home');
    setActiveLesson(null);
    const p = db.profiles[cid];
    voiceEngine.speak(`Welcome back, ${p.name}! Ready for day ${p.current_day || 1}?`, 'en');
  };

  const startLesson = (
    worldId?: WorldZoneId,
    preferredActivity?: ActivityType,
    options?: { dayNumber?: number; onlyWordIds?: string[]; missionTitle?: string }
  ) => {
    if (!activeChild) return;
    const tasks = generateAdaptiveLesson(db, activeChild, worldId, preferredActivity, {
      dayNumber: options?.dayNumber,
      onlyWordIds: options?.onlyWordIds,
    });
    if (tasks.length === 0) return;
    setActiveLesson({
      tasks,
      worldId,
      dayNumber: options?.dayNumber,
      missionTitle: options?.missionTitle,
    });
    setNavTab('learn');
  };

  const handleStartDayMission = (mission: DailyMissionUnit) => {
    startLesson(mission.world_id, undefined, {
      dayNumber: mission.day,
      missionTitle: `יום ${mission.day} מתוך 90 · ${mission.title_he}`,
    });
  };

  const handleLaunchMistakeFixer = (mistakeWordIds: string[]) => {
    if (!mistakeWordIds.length) return;
    startLesson(undefined, undefined, {
      onlyWordIds: mistakeWordIds,
      missionTitle: `חיזוק ותיקון טעויות עבר (${Math.min(7, mistakeWordIds.length)} מילים)`,
    });
  };

  const handleRecordAnswer = (params: {
    word: VocabularyItem;
    activityType: ActivityType | 'arcade';
    isCorrect: boolean;
    hintsUsed: number;
    attempts: number;
    responseTimeMs: number;
    dayNumber?: number;
    questionPrompt?: string;
  }) => {
    if (!activeChild) return { xpAwarded: 0 };
    const existing = db.word_progress[activeChild]?.[params.word.word_id];
    const { updated, logEntry, xpAwarded } = applyAnswerToProgress(
      existing,
      activeChild,
      params.word,
      params
    );

    updateDb((prev) => {
      const nextProgress = {
        ...prev.word_progress,
        [activeChild]: {
          ...prev.word_progress[activeChild],
          [params.word.word_id]: updated,
        },
      };
      const nextProfile = {
        ...prev.profiles[activeChild],
        xp: prev.profiles[activeChild].xp + xpAwarded,
        stars: prev.profiles[activeChild].stars + (params.isCorrect ? 1 : 0),
        last_active: new Date().toISOString(),
      };
      const draft: AppDatabaseState = {
        ...prev,
        profiles: { ...prev.profiles, [activeChild]: nextProfile },
        word_progress: nextProgress,
        answer_log: [...prev.answer_log.slice(-400), logEntry],
        pending_sync_events: [...prev.pending_sync_events, logEntry],
      };

      const newlyEarned = evaluateNewAchievements(draft, activeChild);
      if (newlyEarned.length > 0) {
        const firstDef = ACHIEVEMENTS.find((a) => a.achievement_id === newlyEarned[0]);
        if (firstDef) {
          soundEngine.play('achievement', 'major');
          setToastAchievement({
            name_he: firstDef.name_he,
            name_en: firstDef.name_en,
            xp: firstDef.reward_xp,
          });
          setTimeout(() => setToastAchievement(null), 4200);
        }
        draft.user_achievements = [
          ...draft.user_achievements,
          ...newlyEarned.map((id) => ({
            user_id: activeChild,
            achievement_id: id,
            earned_at: new Date().toISOString(),
          })),
        ];
      }
      return draft;
    });

    return { xpAwarded };
  };

  const handleCompleteSession = (summary: {
    correct: number;
    total: number;
    xpEarned: number;
    durationMin: number;
  }) => {
    if (!activeChild) return;
    const today = new Date().toISOString().slice(0, 10);
    const completedDayNum = activeLesson?.dayNumber;

    updateDb((prev) => {
      const existingIdx = prev.daily_activity.findIndex(
        (d) => d.user_id === activeChild && d.date === today
      );
      const nextDaily = [...prev.daily_activity];
      const acc = summary.total ? Math.round((summary.correct / summary.total) * 100) : 100;
      if (existingIdx >= 0) {
        const cur = nextDaily[existingIdx];
        nextDaily[existingIdx] = {
          ...cur,
          duration_min: cur.duration_min + summary.durationMin,
          activities_completed: cur.activities_completed + summary.total,
          words_reviewed: cur.words_reviewed + Math.ceil(summary.total * 0.4),
          words_learned: cur.words_learned + Math.floor(summary.total * 0.6),
          accuracy: Math.round((cur.accuracy + acc) / 2),
        };
      } else {
        nextDaily.push({
          user_id: activeChild,
          date: today,
          duration_min: summary.durationMin,
          activities_completed: summary.total,
          words_reviewed: Math.ceil(summary.total * 0.4),
          words_learned: Math.floor(summary.total * 0.6),
          accuracy: acc,
        });
      }

      const curProfile = prev.profiles[activeChild];
      const prevDays = curProfile.completed_days || [];
      const nextCompletedDays =
        completedDayNum && !prevDays.includes(completedDayNum)
          ? [...prevDays, completedDayNum].sort((a, b) => a - b)
          : prevDays;
      const nextCurrentDay =
        completedDayNum && completedDayNum >= (curProfile.current_day || 1)
          ? Math.min(90, completedDayNum + 1)
          : curProfile.current_day || 1;

      const draft: AppDatabaseState = {
        ...prev,
        daily_activity: nextDaily,
        profiles: {
          ...prev.profiles,
          [activeChild]: {
            ...curProfile,
            completed_days: nextCompletedDays,
            current_day: nextCurrentDay,
            last_active: new Date().toISOString(),
          },
        },
      };

      // Continuous automatic adaptive leveling
      const levelCheck = evaluateAdaptiveLevel(draft, activeChild);
      draft.profiles[activeChild] = {
        ...draft.profiles[activeChild],
        current_level: levelCheck.current_level,
        cefr_reference: levelCheck.cefr_reference,
      };
      return draft;
    });
  };

  const handleSavePlacement = (result: {
    scores: SkillScores;
    cefr: ChildProfile['cefr_reference'];
    level: number;
    xpBonus: number;
  }) => {
    if (!activeChild) return;
    updateDb((prev) => ({
      ...prev,
      profiles: {
        ...prev.profiles,
        [activeChild]: {
          ...prev.profiles[activeChild],
          placement_completed: true,
          placement_scores: result.scores,
          cefr_reference: result.cefr,
          current_level: result.level,
          xp: prev.profiles[activeChild].xp + result.xpBonus,
          stars: prev.profiles[activeChild].stars + 5,
          last_active: new Date().toISOString(),
        },
      },
    }));
  };

  const handleCompletePassage = (passageId: string, correct: number, total: number) => {
    if (!activeChild) return;
    const bonusXp = 25 + correct * 10;
    updateDb((prev) => {
      const cur = prev.profiles[activeChild];
      const existingPassages = cur.completed_passages || [];
      const nextPassages = existingPassages.includes(passageId)
        ? existingPassages
        : [...existingPassages, passageId];
      return {
        ...prev,
        profiles: {
          ...prev.profiles,
          [activeChild]: {
            ...cur,
            completed_passages: nextPassages,
            xp: cur.xp + bonusXp,
            stars: cur.stars + Math.max(1, Math.round((correct / Math.max(1, total)) * 3)),
            last_active: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleAddCustomPassage = (passage: ReadingPassage) => {
    updateDb((prev) => ({
      ...prev,
      custom_passages: [passage, ...(prev.custom_passages || [])],
    }));
  };

  const handleCompleteCustomQuiz = (correct: number, total: number) => {
    if (!activeChild) return;
    const bonusXp = 20 + correct * 12;
    updateDb((prev) => {
      const cur = prev.profiles[activeChild];
      return {
        ...prev,
        profiles: {
          ...prev.profiles,
          [activeChild]: {
            ...cur,
            xp: cur.xp + bonusXp,
            stars: cur.stars + (correct >= Math.ceil(total * 0.6) ? 3 : 1),
            last_active: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleCompleteStoryOrSim = (kind: 'story' | 'simulation', id: string, wordIds: string[]) => {
    if (!activeChild) return;
    updateDb((prev) => {
      const bonusXp = kind === 'story' ? 40 : 50;
      const nextProfile = {
        ...prev.profiles[activeChild],
        xp: prev.profiles[activeChild].xp + bonusXp,
        stars: prev.profiles[activeChild].stars + 3,
      };
      const updatedMap = { ...prev.word_progress[activeChild] };
      wordIds.forEach((wid) => {
        const word = prev.vocabulary.find((v) => v.word_id === wid);
        if (word) {
          const res = applyAnswerToProgress(updatedMap[wid], activeChild, word, {
            activityType: kind,
            isCorrect: true,
            hintsUsed: 0,
            attempts: 1,
            responseTimeMs: 2000,
          });
          updatedMap[wid] = res.updated;
        }
      });

      const listKey = kind === 'story' ? 'completed_stories' : 'completed_simulations';
      const curList = prev[listKey][activeChild] || [];
      const nextList = curList.includes(id) ? curList : [...curList, id];

      const draft: AppDatabaseState = {
        ...prev,
        profiles: { ...prev.profiles, [activeChild]: nextProfile },
        word_progress: { ...prev.word_progress, [activeChild]: updatedMap },
        [listKey]: { ...prev[listKey], [activeChild]: nextList },
      };

      const newlyEarned = evaluateNewAchievements(draft, activeChild);
      if (newlyEarned.length > 0) {
        draft.user_achievements = [
          ...draft.user_achievements,
          ...newlyEarned.map((aid) => ({
            user_id: activeChild,
            achievement_id: aid,
            earned_at: new Date().toISOString(),
          })),
        ];
      }
      return draft;
    });
  };

  const handleOpenParentPortal = (e: React.FormEvent) => {
    e.preventDefault();
    if (parentPinInput.trim() === db.parent_pin) {
      soundEngine.play('ui_open');
      setShowParentGate(false);
      setParentPinInput('');
      setParentPinError(false);
      setInParentMode(true);
    } else {
      soundEngine.play('answer_wrong');
      setParentPinError(true);
    }
  };

  const rootClass = `${db.sound_settings.reducedMotion ? 'reduced-motion' : ''} ${
    db.sound_settings.largeText ? 'text-[17px]' : ''
  }`;

  const activeProgressMap = activeChild ? db.word_progress[activeChild] || {} : {};
  const wordCountByWorld = useMemo(() => {
    const map = {} as Record<WorldZoneId, { total: number; learned: number }>;
    WORLD_ZONES.forEach((z) => {
      const wordsInWorld = db.vocabulary.filter((v) => v.active && v.world_id === z.id);
      const learned = wordsInWorld.filter(
        (w) => activeProgressMap[w.word_id] && activeProgressMap[w.word_id].mastery_state !== 'NEW'
      ).length;
      map[z.id] = { total: wordsInWorld.length, learned };
    });
    return map;
  }, [db.vocabulary, activeProgressMap]);

  const activeMistakeWordIds = useMemo(() => {
    if (!activeChild) return [];
    const set = new Set<string>();
    db.answer_log.forEach((l) => {
      if (l.user_id === activeChild && !l.is_correct && l.word_id) set.add(l.word_id);
    });
    Object.values(activeProgressMap).forEach((p) => {
      if (p.total_errors > 0 || p.mastery_state === 'NEEDS_REVIEW') set.add(p.word_id);
    });
    return Array.from(set);
  }, [activeChild, db.answer_log, activeProgressMap]);

  // PARENT DASHBOARD MODE
  if (inParentMode) {
    return (
      <div className={rootClass}>
        <ParentDashboard
          db={db}
          initialChild={activeChild || 'alon'}
          onUpdateProfile={(cid, patch) =>
            updateDb((prev) => ({
              ...prev,
              profiles: { ...prev.profiles, [cid]: { ...prev.profiles[cid], ...patch } },
            }))
          }
          onAddVocabulary={(word) =>
            updateDb((prev) => ({
              ...prev,
              vocabulary: [word, ...prev.vocabulary],
            }))
          }
          onResetChildProgress={(cid) =>
            updateDb((prev) => ({
              ...prev,
              word_progress: { ...prev.word_progress, [cid]: {} },
              answer_log: prev.answer_log.filter((l) => l.user_id !== cid),
              user_achievements: prev.user_achievements.filter((a) => a.user_id !== cid),
              completed_stories: { ...prev.completed_stories, [cid]: [] },
              completed_simulations: { ...prev.completed_simulations, [cid]: [] },
              profiles: {
                ...prev.profiles,
                [cid]: {
                  ...prev.profiles[cid],
                  xp: 0,
                  stars: 0,
                  current_day: 1,
                  completed_days: [],
                  completed_passages: [],
                  placement_completed: false,
                },
              },
            }))
          }
          onExit={() => setInParentMode(false)}
        />
      </div>
    );
  }

  // PLAYER SELECTION SCREEN
  if (!activeChild) {
    return (
      <div className={`${rootClass} min-h-screen bg-[#0A1026] text-white relative overflow-hidden flex flex-col`}>
        {/* Ambient blurred world background */}
        <div className="pointer-events-none absolute inset-0 opacity-25">
          <img
            src={worldMapImg}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-105 blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A1026]/80 via-[#0A1026]/75 to-[#0A1026]" />
        </div>

        {/* Clean Top Bar */}
        <header className="relative z-10 max-w-6xl w-full mx-auto px-6 py-5 flex items-center justify-between">
          <span className="font-en text-xl font-extrabold tracking-tight text-white">
            English Adventure
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.play('ui_click');
              setShowParentGate(true);
            }}
            className="ea-tactile inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-sky-300" />
            <span>אזור הורים וייצוא Google Sheets</span>
          </button>
        </header>

        <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-6 py-8 flex flex-col justify-center space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <p className="font-en text-xs font-semibold tracking-wider text-sky-300 uppercase">
              90-Day Adaptive Bilingual Learning World · 310+ Words & AI Coach
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight [text-wrap:balance]">
              מי יוצא היום להרפתקה באנגלית?
            </h1>
            <p className="text-slate-300 text-sm sm:text-base">
              לכל ילד מסלול אישי ל-90 ימים, מבדק רמה אוטומטי, קטעי קריאה, ארקייד משחקים ומאמן דיבור קשוב למבטא עברי.
            </p>
          </div>

          {/* Two Independent Child Profile Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto w-full">
            {(['alon', 'eitan'] as ChildId[]).map((cid) => {
              const p = db.profiles[cid];
              const stats = computeChildAnalytics(db, cid);
              return (
                <motion.button
                  key={cid}
                  type="button"
                  whileHover={db.sound_settings.reducedMotion ? undefined : { y: -6 }}
                  whileTap={db.sound_settings.reducedMotion ? undefined : { scale: 0.985 }}
                  onMouseEnter={() => soundEngine.play('ui_hover')}
                  onClick={() => handleSelectChild(cid)}
                  className="group text-right rounded-3xl bg-[#131B3A]/92 border border-white/15 hover:border-sky-400/70 p-6 shadow-2xl transition-colors flex flex-col gap-5 cursor-pointer"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-white/20 group-hover:border-amber-300 transition-colors shrink-0 bg-[#0A1026]">
                      <img
                        src={resolveAvatar(cid, p.avatar)}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs text-sky-300 font-medium">
                        {p.grade_he} · <span className="font-en">{p.cefr_reference}</span> · יום{' '}
                        <span className="font-metric">{p.current_day || 1}/90</span>
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                        {p.name_he} <span className="font-en text-lg font-semibold text-slate-300">({p.name})</span>
                      </h2>
                      <p className="text-xs text-slate-400 line-clamp-2">{p.learning_goal}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center">
                    <div>
                      <p className="text-[11px] text-slate-400">מילים בשליטה</p>
                      <p className="font-metric text-lg font-bold text-emerald-300">{stats.masteredCount}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">ימים הושלמו</p>
                      <p className="font-metric text-lg font-bold text-amber-300">
                        {p.completed_days?.length || 0}/90
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">נקודות XP</p>
                      <p className="font-metric text-lg font-bold text-sky-300">{p.xp}</p>
                    </div>
                  </div>

                  <div className="w-full py-3 rounded-xl bg-[#2563EB] group-hover:bg-[#1D4ED8] text-white font-bold text-sm text-center transition-colors">
                    כניסה לעולם של {p.name_he}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </main>

        {/* Parent PIN Gate Modal */}
        {showParentGate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <form
              onSubmit={handleOpenParentPortal}
              className="w-full max-w-sm rounded-3xl bg-[#131B3A] border border-white/15 p-6 space-y-4 shadow-2xl"
            >
              <h2 className="text-lg font-bold text-white">כניסה לאזור ההורים</h2>
              <p className="text-xs text-slate-300">
                הזינו קוד הורה (ברירת מחדל: <span className="font-metric text-amber-300 font-bold">1234</span>) לצפייה בדוחות, ניהול מילים והורדת קבצי <span className="font-metric">Code.gs / Index.html / Media.gs</span>.
              </p>
              <input
                type="password"
                dir="ltr"
                autoFocus
                value={parentPinInput}
                onChange={(e) => {
                  setParentPinInput(e.target.value);
                  setParentPinError(false);
                }}
                placeholder="1234"
                className="w-full px-4 py-3 rounded-xl bg-[#0A1026] border border-white/20 text-white font-metric text-center text-lg tracking-widest"
              />
              {parentPinError && (
                <p className="text-xs text-amber-300">קוד שגוי — קוד ברירת המחדל הוא 1234.</p>
              )}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer"
                >
                  כניסה
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowParentGate(false);
                    setParentPinInput('');
                    setParentPinError(false);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/10 text-slate-300 text-sm cursor-pointer"
                >
                  ביטול
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // CHILD EXPERIENCE (Strict 3-Zone Top Bar with 5 Primary Nav Destinations)
  const profile = db.profiles[activeChild];
  const progressMap = activeProgressMap;
  const analytics = computeChildAnalytics(db, activeChild);
  const childAchievements = db.user_achievements.filter((a) => a.user_id === activeChild);

  const naviGreetingEn =
    analytics.dueTodayCount > 0
      ? `Hi ${profile.name}! Day ${profile.current_day || 1} is ready, plus ${analytics.dueTodayCount} review words.`
      : `Welcome back, ${profile.name}! Ready for Day ${profile.current_day || 1} of your 90-day adventure?`;

  const naviGreetingHe =
    analytics.dueTodayCount > 0
      ? `שלום ${profile.name_he}! יום ${profile.current_day || 1} מחכה לך עם מילים חדשות, ועוד ${analytics.dueTodayCount} מילים מוכנות לחזרה.`
      : `שלום ${profile.name_he}! בוא נבחר יום בלוח 90 הימים, אי במפה, קטע קריאה או משחק בארקייד!`;

  const navItems: [NavTab, string][] = [
    ['home', 'מפת 90 יום'],
    ['studio', 'רמה וקריאה'],
    ['adventure', 'ארקייד והרפתקה'],
    ['words', 'מילים וטעויות'],
    ['progress', 'ההתקדמות שלי'],
  ];

  return (
    <div className={`${rootClass} min-h-screen bg-[#0A1026] text-white flex flex-col`}>
      {/* STRICT 3-ZONE TOP BAR CONTRACT */}
      <header className="sticky top-0 z-40 bg-[#0A1026]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('ui_click');
              setActiveLesson(null);
              setNavTab('home');
            }}
            className="font-en text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            English Adventure
          </button>

          {/* Zone 2: Exactly 5 Primary Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
            {navItems.map(([key, label]) => {
              const active = navTab === key || (navTab === 'learn' && key === 'home');
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    soundEngine.play('ui_click');
                    setActiveLesson(null);
                    setNavTab(key);
                  }}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-sky-400 text-white'
                      : 'border-transparent text-slate-300 hover:text-white hover:border-white/25'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Active Child & Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAudioDrawer(true)}
              aria-label="הגדרות שמע ונגישות"
              className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 cursor-pointer"
            >
              {db.sound_settings.silent ? (
                <VolumeX className="w-4 h-4 text-rose-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-sky-300" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('ui_click');
                setShowParentGate(true);
              }}
              aria-label="אזור הורים"
              className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('ui_click');
                setActiveChild(null);
                setActiveLesson(null);
              }}
              className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-xl bg-[#131B3A] border border-white/15 hover:border-sky-400/50 cursor-pointer whitespace-nowrap"
            >
              <img
                src={resolveAvatar(activeChild, profile.avatar)}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-lg object-cover"
              />
              <span className="text-xs font-bold text-white">{profile.name_he}</span>
              <Users className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {navTab === 'home' && (
          <div className="space-y-6">
            {/* Top Personalized Greeting + Compact Stats Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
              <div className="lg:col-span-2">
                <CompanionNavi
                  mood={analytics.dueTodayCount > 0 ? 'attention' : 'happy'}
                  messageEn={naviGreetingEn}
                  messageHe={naviGreetingHe}
                  speakText={naviGreetingEn}
                  reducedMotion={db.sound_settings.reducedMotion}
                />
              </div>

              <div className="rounded-2xl bg-[#131B3A]/95 border border-white/10 p-4 flex items-center justify-around text-center">
                <div>
                  <p className="text-[11px] text-slate-400">רמה נוכחית</p>
                  <p className="font-en text-xl font-extrabold text-amber-300">{profile.cefr_reference}</p>
                </div>
                <div className="w-px h-9 bg-white/10" />
                <div>
                  <p className="text-[11px] text-slate-400">יום במסע</p>
                  <p className="font-metric text-xl font-extrabold text-emerald-300">
                    {profile.current_day || 1}/90
                  </p>
                </div>
                <div className="w-px h-9 bg-white/10" />
                <div>
                  <p className="text-[11px] text-slate-400">נקודות XP</p>
                  <p className="font-metric text-xl font-extrabold text-sky-300">{profile.xp}</p>
                </div>
              </div>
            </div>

            {/* Smart Quick Action Banners: Placement Diagnostic + Mistake Fixer */}
            {(!profile.placement_completed || activeMistakeWordIds.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!profile.placement_completed && (
                  <div className="rounded-2xl bg-indigo-950/70 border border-indigo-400/35 p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <ClipboardCheck className="w-7 h-7 text-indigo-300 shrink-0" />
                      <div>
                        <p className="text-sm font-extrabold text-white">מבדק רמה קצר ל-{profile.name_he}</p>
                        <p className="text-xs text-slate-300">
                          10 שאלות מהירות להתאמה אוטומטית של הרמה, הקריאה והמבחנים.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('ui_open');
                        setNavTab('studio');
                      }}
                      className="ea-tactile px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs whitespace-nowrap cursor-pointer"
                    >
                      התחל מבדק
                    </button>
                  </div>
                )}

                {activeMistakeWordIds.length > 0 && (
                  <div className="rounded-2xl bg-amber-950/50 border border-amber-400/35 p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <RotateCcw className="w-7 h-7 text-amber-300 shrink-0" />
                      <div>
                        <p className="text-sm font-extrabold text-white">
                          חיזוק טעויות עבר ({activeMistakeWordIds.length} מילים)
                        </p>
                        <p className="text-xs text-slate-300">
                          תרגול ממוקד לשאלות שטעינו בהן בעבר כדי להפוך אותן לשליטה מלאה.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('ui_open');
                        handleLaunchMistakeFixer(activeMistakeWordIds);
                      }}
                      className="ea-tactile px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0A1026] font-extrabold text-xs whitespace-nowrap cursor-pointer"
                    >
                      תקן עכשיו
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* LIVING 3D ADVENTURE WORLD MAP (Focal Anchor — Every world pulls strictly its own 50+ words!) */}
            <LivingWorldMap
              profile={profile}
              masteredCount={analytics.masteredCount}
              dueTodayCount={analytics.dueTodayCount}
              wordCountByWorld={wordCountByWorld}
              onSelectWorld={(worldId) => {
                const z = WORLD_ZONES.find((w) => w.id === worldId);
                startLesson(worldId, undefined, {
                  missionTitle: z ? `${z.name_en} · ${z.name_he}` : undefined,
                });
              }}
              onStartDailyMission={() =>
                startLesson(undefined, undefined, {
                  dayNumber: profile.current_day || 1,
                  missionTitle: `משימת היום · יום ${profile.current_day || 1} מתוך 90`,
                })
              }
              reducedMotion={db.sound_settings.reducedMotion}
            />

            {/* 90-DAY STRUCTURED 3-MONTH JOURNEY CALENDAR */}
            <NinetyDayJourney
              profile={profile}
              vocabulary={db.vocabulary}
              onStartDayMission={handleStartDayMission}
            />

            {/* Quick Reusable Skill Arenas Launcher */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">זירות אימון ממוקדות</h2>
                <span className="text-xs text-slate-400">
                  כל פעילות שולפת סט טרי ושונה מתוך {db.vocabulary.length} מילים
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {([
                  ['listen_choose', 'זירת האזנה', 'Listening Arena', Headphones, 'text-sky-300'],
                  ['speaking_practice', 'זירת דיבור', 'Speaking Arena', Mic, 'text-teal-300'],
                  ['sentence_builder', 'בניית משפטים', 'Drag & Drop', Puzzle, 'text-amber-300'],
                  ['missing_letters', 'איות וכתיב', 'Spelling Lab', SpellCheck, 'text-indigo-300'],
                  ['memory_pairs', 'קלפי זיכרון', 'Memory Pairs', Layers, 'text-emerald-300'],
                  ['phonics_lab', 'פוניקה וקריאה', 'Phonics Lab', BookOpen, 'text-orange-300'],
                ] as [ActivityType, string, string, React.ElementType, string][]).map(
                  ([act, titleHe, titleEn, Icon, iconColor]) => (
                    <button
                      key={act}
                      type="button"
                      onClick={() => {
                        soundEngine.play('ui_click');
                        startLesson(undefined, act, { missionTitle: `${titleHe} · ${titleEn}` });
                      }}
                      className="ea-tactile rounded-2xl bg-[#131B3A] border border-white/10 hover:border-sky-400/50 p-4 text-right space-y-2 cursor-pointer"
                    >
                      <Icon className={`w-6 h-6 ${iconColor}`} />
                      <div>
                        <p className="font-bold text-sm text-white">{titleHe}</p>
                        <p className="font-en text-[11px] text-slate-400">{titleEn}</p>
                      </div>
                    </button>
                  )
                )}
              </div>
            </section>
          </div>
        )}

        {navTab === 'learn' && activeLesson && (
          <LearningArena
            profile={profile}
            world={WORLD_ZONES.find((z) => z.id === activeLesson.worldId)}
            missionTitle={activeLesson.missionTitle}
            dayNumber={activeLesson.dayNumber}
            tasks={activeLesson.tasks}
            reducedMotion={db.sound_settings.reducedMotion}
            onRecordAnswer={handleRecordAnswer}
            onCompleteSession={handleCompleteSession}
            onExit={() => {
              setActiveLesson(null);
              setNavTab('home');
            }}
          />
        )}

        {navTab === 'studio' && (
          <AssessmentStudio
            profile={profile}
            vocabulary={db.vocabulary}
            progressMap={progressMap}
            answerLog={db.answer_log}
            customPassages={db.custom_passages || []}
            reducedMotion={db.sound_settings.reducedMotion}
            onSavePlacement={handleSavePlacement}
            onCompletePassage={handleCompletePassage}
            onAddCustomPassage={handleAddCustomPassage}
            onCompleteCustomQuiz={handleCompleteCustomQuiz}
            onLaunchMistakeFixer={handleLaunchMistakeFixer}
          />
        )}

        {navTab === 'adventure' && (
          <AdventureHub
            profile={profile}
            vocabulary={db.vocabulary}
            completedStories={db.completed_stories[activeChild] || []}
            completedSimulations={db.completed_simulations[activeChild] || []}
            onCompleteStory={(storyId, words) => handleCompleteStoryOrSim('story', storyId, words)}
            onCompleteSimulation={(simId, words) => handleCompleteStoryOrSim('simulation', simId, words)}
            onRecordArcadeResult={(word, isCorrect, promptText) => {
              handleRecordAnswer({
                word,
                activityType: 'arcade',
                isCorrect,
                hintsUsed: 0,
                attempts: 1,
                responseTimeMs: 2500,
                questionPrompt: promptText,
              });
            }}
          />
        )}

        {navTab === 'words' && (
          <MyWordsView
            profile={profile}
            vocabulary={db.vocabulary}
            progressMap={progressMap}
            answerLog={db.answer_log}
            onLaunchMistakeFixer={handleLaunchMistakeFixer}
          />
        )}

        {navTab === 'progress' && (
          <MyProgressView
            profile={profile}
            masteredCount={analytics.masteredCount}
            introducedCount={analytics.totalIntroduced}
            userAchievements={childAchievements}
            skills={analytics.skills}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0A1026]/95 backdrop-blur-md border-t border-white/12 px-2 py-2 flex items-center justify-around">
        {([
          ['home', '90 יום'],
          ['studio', 'קריאה'],
          ['adventure', 'ארקייד'],
          ['words', 'מילים'],
          ['progress', 'הישגים'],
        ] as [NavTab, string][]).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              soundEngine.play('ui_click');
              setActiveLesson(null);
              setNavTab(key);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
              navTab === key || (navTab === 'learn' && key === 'home')
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Audio & Accessibility Drawer */}
      <AudioAccessibilityDrawer
        open={showAudioDrawer}
        settings={db.sound_settings}
        onChange={(next: SoundSettings) => updateDb((prev) => ({ ...prev, sound_settings: next }))}
        onClose={() => setShowAudioDrawer(false)}
      />

      {/* Parent PIN Gate Modal */}
      {showParentGate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleOpenParentPortal}
            className="w-full max-w-sm rounded-3xl bg-[#131B3A] border border-white/15 p-6 space-y-4 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-white">כניסה לאזור ההורים</h2>
            <p className="text-xs text-slate-300">
              הזינו קוד הורה (ברירת מחדל: <span className="font-metric text-amber-300 font-bold">1234</span>) לצפייה בדוחות, ניהול מילים והורדת קבצי Google Sheets.
            </p>
            <input
              type="password"
              dir="ltr"
              autoFocus
              value={parentPinInput}
              onChange={(e) => {
                setParentPinInput(e.target.value);
                setParentPinError(false);
              }}
              placeholder="1234"
              className="w-full px-4 py-3 rounded-xl bg-[#0A1026] border border-white/20 text-white font-metric text-center text-lg tracking-widest"
            />
            {parentPinError && <p className="text-xs text-amber-300">קוד שגוי — נסו 1234.</p>}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer"
              >
                כניסה
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowParentGate(false);
                  setParentPinInput('');
                  setParentPinError(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-white/10 text-slate-300 text-sm cursor-pointer"
              >
                ביטול
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Achievement Unlocked Celebration Toast */}
      <AnimatePresence>
        {toastAchievement && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-16 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 max-w-sm rounded-2xl bg-[#131B3A] border-2 border-amber-400 p-4 shadow-2xl flex items-center gap-3.5"
          >
            <div className="w-11 h-11 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-amber-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>הישג חדש נפתח!</span>
              </p>
              <p className="font-bold text-white truncate">{toastAchievement.name_he}</p>
              <p className="font-en text-xs text-slate-300">
                {toastAchievement.name_en} · +{toastAchievement.xp} XP
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
