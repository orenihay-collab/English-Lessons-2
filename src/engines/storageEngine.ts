import { DESIGN_TOKENS } from '../design-tokens';
import { INITIAL_VOCABULARY } from '../data/curriculum';
import { AppDatabaseState, ChildId, WordProgress } from '../types';

const STORAGE_KEY = 'english_adventure_db_v2';

declare global {
  interface Window {
    google?: {
      script?: {
        run?: {
          withSuccessHandler: (cb: (res: unknown) => void) => {
            withFailureHandler: (err: (e: unknown) => void) => Record<string, (...args: unknown[]) => void>;
          };
        };
      };
    };
  }
}

export function isRunningInGoogleAppsScript(): boolean {
  return typeof window !== 'undefined' && Boolean(window.google?.script?.run);
}

/**
 * When running inside Google Apps Script, loads uploaded images from ENGLISH_ADVENTURE_MEDIA via Media.gs
 * so avatars, world map, and scenes render automatically inside Google Sheets Web App!
 */
export function loadDriveMediaUrls(onLoaded: (urls: Record<string, string>) => void): void {
  if (!isRunningInGoogleAppsScript()) return;
  try {
    window.google?.script?.run
      ?.withSuccessHandler((res: unknown) => {
        const parsed = res as { ok?: boolean; mediaUrls?: Record<string, { thumbnailUrl?: string }> };
        if (!parsed?.ok || !parsed.mediaUrls) return;
        const flat: Record<string, string> = {};
        Object.keys(parsed.mediaUrls).forEach((k) => {
          const thumb = parsed.mediaUrls?.[k]?.thumbnailUrl;
          if (thumb) flat[k] = thumb;
        });
        onLoaded(flat);
      })
      .withFailureHandler(() => {})
      .apiGetMediaDriveUrls();
  } catch {
    // Graceful fallback to embedded vector visuals
  }
}

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function daysFromNowIso(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function makeSeedProgress(
  userId: ChildId,
  wordId: string,
  state: WordProgress['mastery_state'],
  scores: Partial<WordProgress>,
  nextReviewOffsetDays: number
): WordProgress {
  return {
    user_id: userId,
    word_id: wordId,
    mastery_state: state,
    recognition_score: scores.recognition_score ?? 60,
    en_to_he_score: scores.en_to_he_score ?? 60,
    he_to_en_score: scores.he_to_en_score ?? 45,
    listening_score: scores.listening_score ?? 65,
    speaking_score: scores.speaking_score ?? 40,
    spelling_score: scores.spelling_score ?? 45,
    sentence_score: scores.sentence_score ?? 50,
    usage_score: scores.usage_score ?? 50,
    last_reviewed: daysAgoIso(2),
    next_review: daysFromNowIso(nextReviewOffsetDays),
    interval_days: Math.max(0, nextReviewOffsetDays + 2),
    consecutive_successes: state === 'MASTERED' ? 5 : state === 'PRACTICING' ? 3 : 2,
    sessions_practiced: state === 'MASTERED' ? 3 : 2,
    total_attempts: 4,
    total_errors: state === 'NEEDS_REVIEW' ? 2 : 0,
  };
}

export function createSeedDatabase(): AppDatabaseState {
  const today = new Date().toISOString().slice(0, 10);
  const dayMinus = (n: number) => daysAgoIso(n).slice(0, 10);

  const alonProgress: Record<string, WordProgress> = {
    w_dog: makeSeedProgress('alon', 'w_dog', 'MASTERED', { recognition_score: 96, en_to_he_score: 94, listening_score: 92, spelling_score: 88, speaking_score: 84, sentence_score: 90, usage_score: 86 }, 14),
    w_apple: makeSeedProgress('alon', 'w_apple', 'MASTERED', { recognition_score: 95, en_to_he_score: 95, listening_score: 90, spelling_score: 85, speaking_score: 80, sentence_score: 88, usage_score: 85 }, 7),
    w_book: makeSeedProgress('alon', 'w_book', 'MASTERED', { recognition_score: 92, en_to_he_score: 90, listening_score: 88, spelling_score: 82, speaking_score: 76, sentence_score: 84, usage_score: 80 }, 10),
    w_lion: makeSeedProgress('alon', 'w_lion', 'PRACTICING', { recognition_score: 85, en_to_he_score: 84, listening_score: 80, spelling_score: 68, speaking_score: 58, sentence_score: 74, usage_score: 70 }, -1),
    w_elephant: makeSeedProgress('alon', 'w_elephant', 'NEEDS_REVIEW', { recognition_score: 72, en_to_he_score: 70, listening_score: 65, spelling_score: 38, speaking_score: 48, sentence_score: 55, usage_score: 50 }, -2),
    w_airplane: makeSeedProgress('alon', 'w_airplane', 'FAMILIAR', { recognition_score: 76, en_to_he_score: 74, listening_score: 72, spelling_score: 54, speaking_score: 50, sentence_score: 62, usage_score: 60 }, 0),
    w_icecream: makeSeedProgress('alon', 'w_icecream', 'PRACTICING', { recognition_score: 88, en_to_he_score: 86, listening_score: 84, spelling_score: 64, speaking_score: 72, sentence_score: 80, usage_score: 82 }, 3),
    w_rocket: makeSeedProgress('alon', 'w_rocket', 'LEARNING', { recognition_score: 60, en_to_he_score: 58, listening_score: 56, spelling_score: 42, speaking_score: 45, sentence_score: 48, usage_score: 44 }, -1),
  };

  const eitanProgress: Record<string, WordProgress> = {
    w_cat: makeSeedProgress('eitan', 'w_cat', 'MASTERED', { recognition_score: 94, en_to_he_score: 92, listening_score: 90, spelling_score: 78, speaking_score: 82, sentence_score: 80, usage_score: 76 }, 7),
    w_sun: makeSeedProgress('eitan', 'w_sun', 'PRACTICING', { recognition_score: 84, en_to_he_score: 80, listening_score: 86, spelling_score: 55, speaking_score: 72, sentence_score: 68, usage_score: 64 }, -1),
    w_red: makeSeedProgress('eitan', 'w_red', 'FAMILIAR', { recognition_score: 78, en_to_he_score: 75, listening_score: 82, spelling_score: 44, speaking_score: 64, sentence_score: 60, usage_score: 58 }, 0),
    w_blue: makeSeedProgress('eitan', 'w_blue', 'LEARNING', { recognition_score: 64, en_to_he_score: 62, listening_score: 74, spelling_score: 36, speaking_score: 52, sentence_score: 48, usage_score: 45 }, -1),
    w_dog: makeSeedProgress('eitan', 'w_dog', 'FAMILIAR', { recognition_score: 80, en_to_he_score: 78, listening_score: 84, spelling_score: 50, speaking_score: 70, sentence_score: 62, usage_score: 60 }, 2),
  };

  return {
    version: '2.0.0',
    profiles: {
      alon: {
        user_id: 'alon',
        name: 'Alon',
        name_he: 'אלון',
        grade: 'Grade 4',
        grade_he: 'כיתה ד׳',
        age: 10,
        avatar: DESIGN_TOKENS.mediaPaths.avatarAlon,
        current_level: 2,
        cefr_reference: 'A1',
        language_mode: 'hebrew_medium',
        daily_target: 8,
        learning_goal: 'תקשורת יומיומית, קריאת סיפורים, הבנת הנקרא וכתיבת משפטים באנגלית',
        xp: 420,
        stars: 28,
        streak_days: 4,
        unlocked_gear: ['brass_compass', 'explorer_jacket'],
        equipped_gear: 'brass_compass',
        placement_completed: false,
        current_day: 1,
        completed_days: [],
        completed_passages: [],
        created_at: daysAgoIso(21),
        last_active: daysAgoIso(1),
      },
      eitan: {
        user_id: 'eitan',
        name: 'Eitan',
        name_he: 'איתן',
        grade: 'Grade 2',
        grade_he: 'כיתה ב׳',
        age: 7,
        avatar: DESIGN_TOKENS.mediaPaths.avatarEitan,
        current_level: 1,
        cefr_reference: 'Pre-A1',
        language_mode: 'hebrew_high',
        daily_target: 6,
        learning_goal: 'הכרת אותיות, צלילים (פוניקה), הגייה בטוחה ואוצר מילים בשמיעה ובדיבור',
        xp: 235,
        stars: 16,
        streak_days: 3,
        unlocked_gear: ['aviator_goggles'],
        equipped_gear: 'aviator_goggles',
        placement_completed: false,
        current_day: 1,
        completed_days: [],
        completed_passages: [],
        created_at: daysAgoIso(21),
        last_active: daysAgoIso(1),
      },
    },
    vocabulary: INITIAL_VOCABULARY,
    word_progress: {
      alon: alonProgress,
      eitan: eitanProgress,
    },
    answer_log: [
      {
        event_id: 'seed_a1',
        user_id: 'alon',
        activity_id: 'act_picture_match_w_dog',
        activity_type: 'picture_match',
        word_id: 'w_dog',
        word_english: 'dog',
        word_hebrew: 'כֶּלֶב',
        world_id: 'animal_kingdom',
        question_prompt: 'dog — I have a friendly dog.',
        correct_answer: 'dog',
        timestamp: daysAgoIso(2),
        is_correct: true,
        response_type: 'picture_match',
        attempts: 1,
        hints: 0,
        response_time_ms: 2100,
        difficulty: 1,
        prev_state: 'PRACTICING',
        new_state: 'MASTERED',
        next_review: daysFromNowIso(14),
      },
      {
        event_id: 'seed_a2',
        user_id: 'alon',
        activity_id: 'act_missing_letters_w_elephant',
        activity_type: 'missing_letters',
        word_id: 'w_elephant',
        word_english: 'elephant',
        word_hebrew: 'פִּיל',
        world_id: 'animal_kingdom',
        question_prompt: 'elephant — The elephant drinks water.',
        correct_answer: 'elephant',
        timestamp: daysAgoIso(1),
        is_correct: false,
        response_type: 'missing_letters',
        attempts: 2,
        hints: 1,
        response_time_ms: 5200,
        difficulty: 2,
        prev_state: 'PRACTICING',
        new_state: 'NEEDS_REVIEW',
        next_review: daysAgoIso(1),
      },
      {
        event_id: 'seed_e1',
        user_id: 'eitan',
        activity_id: 'act_phonics_lab_w_cat',
        activity_type: 'phonics_lab',
        word_id: 'w_cat',
        word_english: 'cat',
        word_hebrew: 'חָתוּל',
        world_id: 'alphabet_island',
        question_prompt: 'cat — The cat sits on the mat.',
        correct_answer: 'cat',
        timestamp: daysAgoIso(1),
        is_correct: true,
        response_type: 'phonics_lab',
        attempts: 1,
        hints: 0,
        response_time_ms: 2800,
        difficulty: 1,
        prev_state: 'PRACTICING',
        new_state: 'MASTERED',
        next_review: daysFromNowIso(7),
      },
    ],
    daily_activity: [
      { user_id: 'alon', date: dayMinus(4), duration_min: 12, activities_completed: 7, words_reviewed: 4, words_learned: 3, accuracy: 86 },
      { user_id: 'alon', date: dayMinus(3), duration_min: 14, activities_completed: 8, words_reviewed: 5, words_learned: 3, accuracy: 88 },
      { user_id: 'alon', date: dayMinus(2), duration_min: 11, activities_completed: 6, words_reviewed: 3, words_learned: 2, accuracy: 83 },
      { user_id: 'alon', date: dayMinus(1), duration_min: 15, activities_completed: 9, words_reviewed: 5, words_learned: 4, accuracy: 91 },
      { user_id: 'alon', date: today, duration_min: 4, activities_completed: 2, words_reviewed: 1, words_learned: 1, accuracy: 100 },
      { user_id: 'eitan', date: dayMinus(3), duration_min: 9, activities_completed: 5, words_reviewed: 2, words_learned: 3, accuracy: 80 },
      { user_id: 'eitan', date: dayMinus(2), duration_min: 10, activities_completed: 6, words_reviewed: 3, words_learned: 2, accuracy: 85 },
      { user_id: 'eitan', date: dayMinus(1), duration_min: 11, activities_completed: 6, words_reviewed: 4, words_learned: 2, accuracy: 88 },
      { user_id: 'eitan', date: today, duration_min: 3, activities_completed: 1, words_reviewed: 1, words_learned: 0, accuracy: 100 },
    ],
    user_achievements: [
      { user_id: 'alon', achievement_id: 'ach_first_word', earned_at: daysAgoIso(18) },
      { user_id: 'alon', achievement_id: 'ach_first_mastered', earned_at: daysAgoIso(5) },
      { user_id: 'eitan', achievement_id: 'ach_first_word', earned_at: daysAgoIso(17) },
      { user_id: 'eitan', achievement_id: 'ach_first_mastered', earned_at: daysAgoIso(2) },
    ],
    completed_stories: { alon: [], eitan: [] },
    completed_simulations: { alon: [], eitan: [] },
    custom_passages: [],
    parent_pin: '1234',
    sound_settings: {
      master: 0.78,
      music: 0.35,
      ambient: 0.28,
      sfx: 0.75,
      voice: 0.95,
      silent: false,
      ambientEnabled: false,
      reducedMotion: false,
      largeText: false,
    },
    pending_sync_events: [],
    last_synced_at: null,
  };
}

export function loadDatabase(): AppDatabaseState {
  if (typeof window === 'undefined') return createSeedDatabase();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem('english_adventure_db_v1');
    if (!raw) {
      const seed = createSeedDatabase();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as AppDatabaseState;
    const existingIds = new Set((parsed.vocabulary || []).map((v) => v.word_id));
    const missingVocab = INITIAL_VOCABULARY.filter((v) => !existingIds.has(v.word_id));
    if (missingVocab.length > 0) {
      parsed.vocabulary = [...(parsed.vocabulary || []), ...missingVocab];
    }
    // Ensure new 90-day fields exist on upgraded profiles
    (['alon', 'eitan'] as ChildId[]).forEach((cid) => {
      const p = parsed.profiles?.[cid];
      if (p) {
        if (!p.current_day) p.current_day = 1;
        if (!Array.isArray(p.completed_days)) p.completed_days = [];
        if (!Array.isArray(p.completed_passages)) p.completed_passages = [];
      }
    });
    if (!Array.isArray(parsed.custom_passages)) parsed.custom_passages = [];
    if (parsed.profiles?.alon) parsed.profiles.alon.avatar = DESIGN_TOKENS.mediaPaths.avatarAlon;
    if (parsed.profiles?.eitan) parsed.profiles.eitan.avatar = DESIGN_TOKENS.mediaPaths.avatarEitan;
    return parsed;
  } catch {
    return createSeedDatabase();
  }
}

export function saveDatabase(state: AppDatabaseState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues safely
  }

  if (isRunningInGoogleAppsScript() && state.pending_sync_events.length > 0) {
    try {
      window.google?.script?.run
        ?.withSuccessHandler(() => {})
        .withFailureHandler(() => {})
        .syncBatchEvents(JSON.stringify(state.pending_sync_events));
    } catch {
      // Offline queue preserved in localStorage
    }
  }
}
