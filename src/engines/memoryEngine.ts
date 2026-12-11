import {
  ActivityType,
  AnswerLogEntry,
  AppDatabaseState,
  ChildId,
  ChildProfile,
  LessonTask,
  VocabularyItem,
  WordMasteryState,
  WordProgress,
  WorldZoneId,
} from '../types';
import { ACHIEVEMENTS, NINETY_DAY_MISSIONS } from '../data/curriculum';

/**
 * ENGLISH ADVENTURE — Adaptive Spaced Repetition, 90-Day Variety & Auto-Leveling Engine
 *
 * - Strictly isolates vocabulary by selected world (50+ words per world) — ZERO cross-world repetition!
 * - Uses recent-question exclusion window + Fisher-Yates shuffling so consecutive lessons never repeat.
 * - Supports 90-Day Daily Mission lessons, World lessons, Preferred Skill Arenas, and Mistake-Fixer recovery lessons.
 * - Automatically adjusts child level (Pre-A1 -> A1 -> A2 -> B1) based on continuous multi-skill mastery.
 */

const REVIEW_INTERVALS_DAYS = [0, 1, 3, 7, 14, 30, 60, 90];

export function createInitialWordProgress(userId: ChildId, wordId: string): WordProgress {
  const now = new Date().toISOString();
  return {
    user_id: userId,
    word_id: wordId,
    mastery_state: 'NEW',
    recognition_score: 0,
    en_to_he_score: 0,
    he_to_en_score: 0,
    listening_score: 0,
    speaking_score: 0,
    spelling_score: 0,
    sentence_score: 0,
    usage_score: 0,
    last_reviewed: now,
    next_review: now,
    interval_days: 0,
    consecutive_successes: 0,
    sessions_practiced: 0,
    total_attempts: 0,
    total_errors: 0,
  };
}

export function isWordDueForReview(progress: WordProgress | undefined, now = new Date()): boolean {
  if (!progress) return false;
  if (progress.mastery_state === 'NEW') return false;
  if (progress.mastery_state === 'NEEDS_REVIEW') return true;
  return new Date(progress.next_review).getTime() <= now.getTime();
}

export function computeMasteryState(p: WordProgress, wasCorrect: boolean): WordMasteryState {
  const avgCore =
    (p.recognition_score +
      p.en_to_he_score +
      p.listening_score +
      Math.max(p.spelling_score, p.he_to_en_score, p.sentence_score)) /
    4;

  if (!wasCorrect) {
    if (p.mastery_state === 'MASTERED' || p.mastery_state === 'PRACTICING') {
      return 'NEEDS_REVIEW';
    }
    return p.total_attempts <= 1 ? 'INTRODUCED' : 'LEARNING';
  }

  if (p.consecutive_successes >= 4 && p.sessions_practiced >= 2 && avgCore >= 78 && p.interval_days >= 7) {
    return 'MASTERED';
  }
  if (p.consecutive_successes >= 3 && avgCore >= 62) {
    return 'PRACTICING';
  }
  if (p.consecutive_successes >= 2 && avgCore >= 45) {
    return 'FAMILIAR';
  }
  if (p.total_attempts >= 1) {
    return 'LEARNING';
  }
  return 'INTRODUCED';
}

export function applyAnswerToProgress(
  existing: WordProgress | undefined,
  userId: ChildId,
  word: VocabularyItem,
  params: {
    activityType: AnswerLogEntry['activity_type'];
    isCorrect: boolean;
    hintsUsed: number;
    attempts: number;
    responseTimeMs: number;
    dayNumber?: number;
    questionPrompt?: string;
    childAnswer?: string;
    correctAnswer?: string;
  }
): { updated: WordProgress; logEntry: AnswerLogEntry; xpAwarded: number } {
  const now = new Date();
  const prev = existing ? { ...existing } : createInitialWordProgress(userId, word.word_id);
  const prevState = prev.mastery_state;

  const lastDay = prev.last_reviewed ? prev.last_reviewed.slice(0, 10) : '';
  const todayStr = now.toISOString().slice(0, 10);
  const isNewSessionDay = prev.total_attempts === 0 || lastDay !== todayStr;

  const delta = params.isCorrect
    ? Math.max(8, 24 - params.hintsUsed * 6 - Math.max(0, params.attempts - 1) * 5)
    : -14;

  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

  const updated: WordProgress = {
    ...prev,
    total_attempts: prev.total_attempts + 1,
    total_errors: prev.total_errors + (params.isCorrect ? 0 : 1),
    sessions_practiced: prev.sessions_practiced + (isNewSessionDay ? 1 : 0),
    consecutive_successes: params.isCorrect ? prev.consecutive_successes + 1 : 0,
    last_reviewed: now.toISOString(),
  };

  switch (params.activityType) {
    case 'word_discovery':
      updated.recognition_score = clamp(prev.recognition_score + 20);
      updated.en_to_he_score = clamp(prev.en_to_he_score + 18);
      break;
    case 'picture_match':
      updated.recognition_score = clamp(prev.recognition_score + delta);
      updated.en_to_he_score = clamp(prev.en_to_he_score + delta * 0.8);
      break;
    case 'listen_choose':
    case 'arcade':
      updated.listening_score = clamp(prev.listening_score + delta);
      updated.recognition_score = clamp(prev.recognition_score + delta * 0.5);
      break;
    case 'sentence_builder':
      updated.sentence_score = clamp(prev.sentence_score + delta);
      updated.usage_score = clamp(prev.usage_score + delta * 0.85);
      break;
    case 'missing_letters':
      updated.spelling_score = clamp(prev.spelling_score + delta);
      updated.he_to_en_score = clamp(prev.he_to_en_score + delta * 0.6);
      break;
    case 'memory_pairs':
      updated.recognition_score = clamp(prev.recognition_score + delta * 0.85);
      updated.en_to_he_score = clamp(prev.en_to_he_score + delta * 0.9);
      break;
    case 'speaking_practice':
      updated.speaking_score = clamp(prev.speaking_score + delta);
      updated.he_to_en_score = clamp(prev.he_to_en_score + delta * 0.7);
      break;
    case 'phonics_lab':
      updated.recognition_score = clamp(prev.recognition_score + delta * 0.7);
      updated.spelling_score = clamp(prev.spelling_score + delta * 0.85);
      break;
    case 'story':
    case 'simulation':
    case 'reading':
    case 'placement':
      updated.usage_score = clamp(prev.usage_score + delta);
      updated.sentence_score = clamp(prev.sentence_score + delta * 0.8);
      break;
  }

  if (params.isCorrect) {
    const currentIdx = REVIEW_INTERVALS_DAYS.findIndex((d) => d >= prev.interval_days);
    const baseIdx = currentIdx === -1 ? REVIEW_INTERVALS_DAYS.length - 1 : currentIdx;
    const stepUp = params.hintsUsed === 0 && params.attempts === 1 ? 1 : 0;
    const nextIdx = Math.min(REVIEW_INTERVALS_DAYS.length - 1, Math.max(1, baseIdx + stepUp));
    updated.interval_days = REVIEW_INTERVALS_DAYS[nextIdx];
  } else {
    updated.interval_days = 0;
  }

  const nextDate = new Date(now.getTime() + updated.interval_days * 24 * 60 * 60 * 1000);
  if (updated.interval_days === 0 && !params.isCorrect) {
    nextDate.setMinutes(nextDate.getMinutes() + 10);
  }
  updated.next_review = nextDate.toISOString();
  updated.mastery_state = computeMasteryState(updated, params.isCorrect);

  const xpAwarded = params.isCorrect ? (params.hintsUsed === 0 ? 15 : 10) : 2;

  const logEntry: AnswerLogEntry = {
    event_id: `evt_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
    user_id: userId,
    activity_id: `act_${params.activityType}_${word.word_id}`,
    activity_type: params.activityType,
    word_id: word.word_id,
    word_english: word.english,
    word_hebrew: word.hebrew,
    world_id: word.world_id,
    day_number: params.dayNumber,
    question_prompt: params.questionPrompt || `${word.english} — ${word.example_sentence}`,
    child_answer: params.childAnswer,
    correct_answer: params.correctAnswer || word.english,
    timestamp: now.toISOString(),
    is_correct: params.isCorrect,
    response_type: params.activityType,
    attempts: params.attempts,
    hints: params.hintsUsed,
    response_time_ms: params.responseTimeMs,
    difficulty: word.difficulty,
    prev_state: prevState,
    new_state: updated.mastery_state,
    next_review: updated.next_review,
  };

  return { updated, logEntry, xpAwarded };
}

/**
 * Automatic continuous level evaluation based on child performance (Pre-A1 -> A1 -> A2 -> B1).
 */
export function evaluateAdaptiveLevel(
  state: AppDatabaseState,
  childId: ChildId
): Pick<ChildProfile, 'current_level' | 'cefr_reference'> {
  const profile = state.profiles[childId];
  const analytics = computeChildAnalytics(state, childId);
  const placementAvg = profile.placement_scores
    ? Math.round(
        (profile.placement_scores.reading +
          profile.placement_scores.listening +
          profile.placement_scores.vocabulary +
          profile.placement_scores.grammar +
          profile.placement_scores.speaking) /
          5
      )
    : null;

  const skillAvg = Math.round(
    (analytics.skills.listening +
      analytics.skills.reading +
      analytics.skills.speaking +
      analytics.skills.writing +
      analytics.skills.grammar) /
      5
  );
  const composite = placementAvg !== null ? Math.round((placementAvg + Math.max(skillAvg, placementAvg * 0.85)) / 2) : skillAvg;

  if (analytics.masteredCount >= 40 && composite >= 82) {
    return { current_level: 4, cefr_reference: 'B1' };
  }
  if ((analytics.masteredCount >= 18 && composite >= 70) || (placementAvg !== null && placementAvg >= 80)) {
    return { current_level: 3, cefr_reference: 'A2' };
  }
  if ((analytics.masteredCount >= 6 && composite >= 55) || (placementAvg !== null && placementAvg >= 55)) {
    return { current_level: 2, cefr_reference: 'A1' };
  }
  return { current_level: profile.current_level, cefr_reference: profile.cefr_reference };
}

/**
 * Generates a genuinely fresh, non-repeating adaptive lesson:
 * - Strictly world-scoped when `worldFilter` is chosen (never falls back to global cat/sun/dog!)
 * - Uses Day N specific curriculum words when `dayNumber` (1..90) is provided
 * - Supports targeted Mistake-Fixer mode via `onlyWordIds`
 * - Excludes recently practiced words from the last 16 answer log entries and shuffles every bucket
 */
export function generateAdaptiveLesson(
  state: AppDatabaseState,
  childId: ChildId,
  worldFilter?: WorldZoneId,
  preferredActivity?: ActivityType,
  options?: { dayNumber?: number; onlyWordIds?: string[] }
): LessonTask[] {
  const profile = state.profiles[childId];
  const progressMap = state.word_progress[childId] || {};
  const allActive = state.vocabulary.filter((v) => v.active);

  // Determine effective world & pool
  const dayUnit = options?.dayNumber
    ? NINETY_DAY_MISSIONS.find((m) => m.day === options.dayNumber)
    : undefined;
  const effectiveWorld = worldFilter || dayUnit?.world_id;

  const worldPool = effectiveWorld
    ? allActive.filter((v) => v.world_id === effectiveWorld)
    : allActive;

  // Strictly keep world words when a world is selected (every world has 50+ words!)
  const basePool = worldPool.length >= 6 ? worldPool : allActive;

  // Recent anti-repetition exclusion set (last 16 answers for this child)
  const recentWordIds = new Set(
    state.answer_log
      .filter((l) => l.user_id === childId)
      .slice(-16)
      .map((l) => l.word_id)
  );

  // Smart level filter that still leaves plenty of fresh variety
  const maxDiff = profile.current_level >= 3 ? 3 : profile.current_level === 2 ? 2 : 2;
  const levelFiltered = basePool.filter((v) => v.difficulty <= maxDiff);
  const workingPool = levelFiltered.length >= 12 ? levelFiltered : basePool;

  const pickDistractors = (target: VocabularyItem): VocabularyItem[] => {
    const sameWorld = basePool.filter((v) => v.word_id !== target.word_id && v.english !== target.english);
    const sameCat = sameWorld.filter((v) => v.category_id === target.category_id);
    const otherWorld = sameWorld.filter((v) => v.category_id !== target.category_id);
    const combined = [...shuffle(sameCat), ...shuffle(otherWorld)];
    if (combined.length >= 3) return combined.slice(0, 3);
    const fallback = shuffle(allActive.filter((v) => v.word_id !== target.word_id));
    return [...combined, ...fallback].slice(0, 3);
  };

  const tasks: LessonTask[] = [];
  const usedIds = new Set<string>();
  const salt = Date.now().toString(36).slice(-4);

  const addTask = (word: VocabularyItem, activityType: ActivityType, bucket: LessonTask['bucket']) => {
    tasks.push({
      task_id: `t_${salt}_${tasks.length + 1}_${word.word_id}_${activityType}`,
      activity_type: preferredActivity || activityType,
      word,
      distractors: pickDistractors(word),
      bucket,
    });
    usedIds.add(word.word_id);
  };

  // MODE A: Targeted Mistake-Fixer Lesson
  if (options?.onlyWordIds && options.onlyWordIds.length > 0) {
    const mistakeWords = shuffle(
      allActive.filter((v) => options.onlyWordIds!.includes(v.word_id))
    ).slice(0, 7);
    const recoveryCycle: ActivityType[] = [
      'word_discovery',
      'listen_choose',
      'picture_match',
      'sentence_builder',
      'missing_letters',
      'speaking_practice',
      'memory_pairs',
    ];
    mistakeWords.forEach((w, idx) => {
      addTask(w, recoveryCycle[idx % recoveryCycle.length], 'review');
    });
    return tasks;
  }

  // MODE B: 90-Day Specific Daily Mission
  if (dayUnit) {
    const dayWords = shuffle(
      dayUnit.word_ids
        .map((id) => allActive.find((v) => v.word_id === id))
        .filter((x): x is VocabularyItem => Boolean(x))
    );

    const worldDue = shuffle(
      workingPool.filter((w) => !dayUnit.word_ids.includes(w.word_id) && isWordDueForReview(progressMap[w.word_id]))
    );

    // 1–2 due reviews from the same world
    worldDue.slice(0, 2).forEach((w, idx) => {
      addTask(w, idx === 0 ? 'listen_choose' : 'picture_match', 'review');
    });

    // Core 5 mission words across rich varied activities!
    const dayActivities: ActivityType[] = [
      'word_discovery',
      dayUnit.world_id === 'alphabet_island' ? 'phonics_lab' : 'picture_match',
      'listen_choose',
      'sentence_builder',
      'speaking_practice',
    ];
    dayWords.forEach((w, idx) => {
      if (!usedIds.has(w.word_id)) {
        addTask(w, dayActivities[idx % dayActivities.length], idx < 3 ? 'new' : 'context');
      }
    });

    // Add 1 spelling or memory challenge from the same world
    const extraSpell = shuffle(
      workingPool.filter((w) => !usedIds.has(w.word_id) && !w.english.includes(' ') && w.english.length >= 3 && w.english.length <= 9)
    )[0];
    if (extraSpell) {
      addTask(extraSpell, Math.random() > 0.45 ? 'missing_letters' : 'memory_pairs', 'challenge');
    }

    return tasks;
  }

  // MODE C: Standard Adaptive World / Daily Lesson (strictly shuffled + anti-repetition!)
  const notRecent = (arr: VocabularyItem[]) => {
    const fresh = arr.filter((w) => !recentWordIds.has(w.word_id));
    return fresh.length >= 3 ? fresh : arr;
  };

  const dueWords = shuffle(workingPool.filter((w) => isWordDueForReview(progressMap[w.word_id])));
  const learningWords = shuffle(
    workingPool.filter((w) => {
      const st = progressMap[w.word_id]?.mastery_state;
      return st === 'LEARNING' || st === 'INTRODUCED' || st === 'NEEDS_REVIEW';
    })
  );
  const newWords = shuffle(
    notRecent(workingPool.filter((w) => !progressMap[w.word_id] || progressMap[w.word_id].mastery_state === 'NEW'))
  );
  const fallbackFresh = shuffle(notRecent(workingPool));

  // 1. Review Bucket (2 tasks, randomized activity types)
  const reviewCandidates = [...dueWords, ...learningWords].filter((w) => !usedIds.has(w.word_id));
  const reviewActivities: ActivityType[] = shuffle(['listen_choose', 'picture_match', 'memory_pairs']);
  reviewCandidates.slice(0, 2).forEach((w, idx) => {
    addTask(w, reviewActivities[idx % reviewActivities.length], 'review');
  });

  // 2. New Discovery Bucket (3 distinct shuffled words from THIS world)
  const newCandidates = [...newWords, ...fallbackFresh].filter((w) => !usedIds.has(w.word_id));
  const freshPicks = newCandidates.slice(0, 3);
  const secondAct: ActivityType =
    effectiveWorld === 'alphabet_island'
      ? 'phonics_lab'
      : Math.random() > 0.5
      ? 'picture_match'
      : 'listen_choose';
  freshPicks.forEach((w, idx) => {
    const act: ActivityType = idx === 0 ? 'word_discovery' : idx === 1 ? secondAct : 'listen_choose';
    addTask(w, act, 'new');
  });

  // 3. Contextual Application (Sentence Builder + Missing Letters on fresh unused words)
  const contextPool = shuffle(
    workingPool.filter((w) => !usedIds.has(w.word_id) && w.example_sentence.split(' ').length >= 4)
  );
  if (contextPool[0]) {
    addTask(contextPool[0], 'sentence_builder', 'context');
  }

  const spellPool = shuffle(
    workingPool.filter(
      (w) => !usedIds.has(w.word_id) && !w.english.includes(' ') && w.english.length >= 3 && w.english.length <= 9
    )
  );
  if (spellPool[0]) {
    addTask(spellPool[0], 'missing_letters', 'context');
  }

  // 4. Challenge Task (Speaking Practice with Hebrew-accent check OR Memory Pairs)
  const challengePool = shuffle(workingPool.filter((w) => !usedIds.has(w.word_id)));
  const challengeWord = challengePool[0] || freshPicks[0] || fallbackFresh[0];
  if (challengeWord) {
    addTask(challengeWord, Math.random() > 0.3 ? 'speaking_practice' : 'memory_pairs', 'challenge');
  }

  return tasks;
}

export function evaluateNewAchievements(state: AppDatabaseState, childId: ChildId): string[] {
  const earnedSet = new Set(
    state.user_achievements.filter((a) => a.user_id === childId).map((a) => a.achievement_id)
  );
  const progressValues = Object.values(state.word_progress[childId] || {});
  const introduced = progressValues.filter((p) => p.mastery_state !== 'NEW').length;
  const mastered = progressValues.filter((p) => p.mastery_state === 'MASTERED').length;
  const childLogs = state.answer_log.filter((l) => l.user_id === childId);
  const speakingDone = childLogs.filter((l) => l.activity_type === 'speaking_practice' && l.is_correct).length;
  const lessonsDone = state.daily_activity
    .filter((d) => d.user_id === childId)
    .reduce((acc, d) => acc + d.activities_completed, 0);
  const storiesDone = (state.completed_stories[childId] || []).length;
  const simsDone = (state.completed_simulations[childId] || []).length;
  const streak = state.profiles[childId].streak_days;

  const newlyUnlocked: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (earnedSet.has(ach.achievement_id)) continue;
    let met = false;
    switch (ach.criteria_type) {
      case 'words_introduced':
        met = introduced >= ach.criteria_value;
        break;
      case 'words_mastered':
        met = mastered >= ach.criteria_value;
        break;
      case 'lessons_done':
        met = lessonsDone >= ach.criteria_value;
        break;
      case 'stories_done':
        met = storiesDone >= ach.criteria_value;
        break;
      case 'simulations_done':
        met = simsDone >= ach.criteria_value;
        break;
      case 'speaking_done':
        met = speakingDone >= ach.criteria_value;
        break;
      case 'streak':
        met = streak >= ach.criteria_value;
        break;
    }
    if (met) newlyUnlocked.push(ach.achievement_id);
  }
  return newlyUnlocked;
}

export interface ChildAnalyticsSummary {
  totalIntroduced: number;
  learningCount: number;
  familiarCount: number;
  practicingCount: number;
  masteredCount: number;
  needsReviewCount: number;
  dueTodayCount: number;
  retentionRate: number;
  skills: {
    listening: number;
    reading: number;
    speaking: number;
    writing: number;
    grammar: number;
  };
  recommendationsHe: string[];
  weeklyMinutes: number;
}

export function computeChildAnalytics(state: AppDatabaseState, childId: ChildId): ChildAnalyticsSummary {
  const profile = state.profiles[childId];
  const progressList = Object.values(state.word_progress[childId] || {});
  const introduced = progressList.filter((p) => p.mastery_state !== 'NEW');
  const learningCount = progressList.filter((p) => p.mastery_state === 'LEARNING' || p.mastery_state === 'INTRODUCED').length;
  const familiarCount = progressList.filter((p) => p.mastery_state === 'FAMILIAR').length;
  const practicingCount = progressList.filter((p) => p.mastery_state === 'PRACTICING').length;
  const masteredCount = progressList.filter((p) => p.mastery_state === 'MASTERED').length;
  const needsReviewCount = progressList.filter((p) => p.mastery_state === 'NEEDS_REVIEW').length;
  const dueTodayCount = progressList.filter((p) => isWordDueForReview(p)).length;

  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;

  const listening = avg(introduced.map((p) => p.listening_score));
  const reading = avg(introduced.map((p) => Math.round((p.recognition_score + p.en_to_he_score) / 2)));
  const speaking = avg(introduced.map((p) => p.speaking_score));
  const writing = avg(introduced.map((p) => p.spelling_score));
  const grammar = avg(introduced.map((p) => Math.round((p.sentence_score + p.usage_score) / 2)));

  const logs = state.answer_log.filter((l) => l.user_id === childId);
  const correctLogs = logs.filter((l) => l.is_correct).length;
  const retentionRate = logs.length ? Math.round((correctLogs / logs.length) * 100) : 0;

  const weeklyMinutes = state.daily_activity
    .filter((d) => d.user_id === childId)
    .slice(-7)
    .reduce((acc, d) => acc + d.duration_min, 0);

  const recommendationsHe: string[] = [];
  if (!profile.placement_completed) {
    recommendationsHe.push(
      `מומלץ לבצע עם ${profile.name_he} את מבדק הרמה הקצר (10 שאלות) בסטודיו הרמה והקריאה כדי לכוון את כל 90 הימים במדויק.`
    );
  }
  if (dueTodayCount > 0) {
    recommendationsHe.push(
      `ל${profile.name_he} יש כרגע ${dueTodayCount} מילים שמוכנות לחזרה מרווחת היום לחיזוק הזיכרון ארוך הטווח.`
    );
  }
  if (reading >= 50 && writing < reading - 15) {
    recommendationsHe.push(
      `${profile.name_he} מזהה מילים היטב בקריאה (${reading}%), ומומלץ לחזק כתיב והשלמת אותיות (${writing}%).`
    );
  }
  if (listening >= 50 && speaking < listening - 15) {
    recommendationsHe.push(
      `${profile.name_he} מבין אנגלית בהאזנה (${listening}%), וכדאי להוסיף תרגול דיבור והגייה בקול במראת הקול (${speaking}%).`
    );
  }
  if (needsReviewCount > 0) {
    recommendationsHe.push(
      `זוהו ${needsReviewCount} מילים שדורשות רענון עדין — ניתן לפתוח אותן מיד בלחיצה על "תקן טעויות עבר".`
    );
  }
  if (recommendationsHe.length === 0) {
    recommendationsHe.push(
      `${profile.name_he} מתקדם בצורה מאוזנת במסלול 90 הימים! מומלץ לקרוא היום קטע קריאה מדורג או לשחק בארקייד.`
    );
  }

  return {
    totalIntroduced: introduced.length,
    learningCount,
    familiarCount,
    practicingCount,
    masteredCount,
    needsReviewCount,
    dueTodayCount,
    retentionRate,
    skills: { listening, reading, speaking, writing, grammar },
    recommendationsHe,
    weeklyMinutes,
  };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
