export type ChildId = 'alon' | 'eitan';

export type NavTab = 'home' | 'learn' | 'studio' | 'adventure' | 'words' | 'progress';

export type LanguageSupportMode =
  | 'hebrew_high'
  | 'hebrew_medium'
  | 'english_immersion'
  | 'english_only';

export type WordMasteryState =
  | 'NEW'
  | 'INTRODUCED'
  | 'LEARNING'
  | 'FAMILIAR'
  | 'PRACTICING'
  | 'MASTERED'
  | 'NEEDS_REVIEW';

export type CompanionMood =
  | 'idle'
  | 'attention'
  | 'happy'
  | 'thinking'
  | 'encouraging'
  | 'surprised'
  | 'explaining'
  | 'listening'
  | 'celebrating'
  | 'sleeping';

export type WorldZoneId =
  | 'alphabet_island'
  | 'animal_kingdom'
  | 'food_city'
  | 'school_town'
  | 'space_station'
  | 'travel_world';

export type ActivityType =
  | 'word_discovery'
  | 'picture_match'
  | 'listen_choose'
  | 'sentence_builder'
  | 'missing_letters'
  | 'memory_pairs'
  | 'speaking_practice'
  | 'phonics_lab';

export interface SkillScores {
  reading: number;
  listening: number;
  vocabulary: number;
  grammar: number;
  speaking: number;
}

export interface ChildProfile {
  user_id: ChildId;
  name: string;
  name_he: string;
  grade: string;
  grade_he: string;
  age: number;
  avatar: string;
  current_level: number; // 1-4 adaptive UX level
  cefr_reference: 'Pre-A1' | 'A1' | 'A2' | 'B1';
  language_mode: LanguageSupportMode;
  daily_target: number; // activities per day
  learning_goal: string;
  xp: number;
  stars: number;
  streak_days: number;
  unlocked_gear: string[];
  equipped_gear: string;
  placement_completed?: boolean;
  placement_scores?: SkillScores;
  current_day?: number; // 1..90
  completed_days?: number[];
  completed_passages?: string[];
  created_at: string;
  last_active: string;
}

export interface VocabularyItem {
  word_id: string;
  english: string;
  hebrew: string;
  phonetic: string;
  category_id: string;
  world_id: WorldZoneId;
  difficulty: 1 | 2 | 3;
  example_sentence: string;
  example_translation: string;
  related_words: string[];
  opposite?: string;
  plural?: string;
  part_of_speech: 'noun' | 'verb' | 'adjective' | 'expression' | 'phonics';
  svg_key: string;
  phonics_pattern?: string;
  active: boolean;
}

export interface CategoryInfo {
  category_id: string;
  name_en: string;
  name_he: string;
  world_id: WorldZoneId;
  description_he: string;
  difficulty: 1 | 2 | 3;
}

export interface DailyMissionUnit {
  day: number; // 1..90
  world_id: WorldZoneId;
  title_en: string;
  title_he: string;
  focus_he: string;
  word_ids: string[];
  tip_he: string;
}

export interface ReadingPassage {
  passage_id: string;
  level: 1 | 2 | 3;
  cefr: 'Pre-A1' | 'A1' | 'A2';
  title_en: string;
  title_he: string;
  world_id: WorldZoneId;
  cover_image: string;
  paragraphs_en: string[];
  paragraphs_he: string[];
  key_words: { en: string; he: string }[];
  questions: {
    id: string;
    question_en: string;
    question_he: string;
    options: { text_en: string; text_he: string; correct: boolean }[];
    explanation_he: string;
  }[];
  isAiGenerated?: boolean;
}

export interface PlacementQuestion {
  id: string;
  skill: keyof SkillScores;
  difficulty: 1 | 2 | 3;
  prompt_en: string;
  prompt_he: string;
  audio_en: string;
  speaking_target?: string;
  options?: { text_en: string; text_he: string; correct: boolean }[];
  explanation_he: string;
}

export interface WordProgress {
  user_id: ChildId;
  word_id: string;
  mastery_state: WordMasteryState;
  recognition_score: number; // 0-100
  en_to_he_score: number;
  he_to_en_score: number;
  listening_score: number;
  speaking_score: number;
  spelling_score: number;
  sentence_score: number;
  usage_score: number;
  last_reviewed: string;
  next_review: string;
  interval_days: number;
  consecutive_successes: number;
  sessions_practiced: number;
  total_attempts: number;
  total_errors: number;
}

export interface AnswerLogEntry {
  event_id: string;
  user_id: ChildId;
  activity_id: string;
  activity_type: ActivityType | 'story' | 'simulation' | 'reading' | 'arcade' | 'placement';
  word_id: string;
  word_english?: string;
  word_hebrew?: string;
  world_id?: WorldZoneId;
  day_number?: number;
  question_prompt?: string;
  child_answer?: string;
  correct_answer?: string;
  timestamp: string;
  is_correct: boolean;
  response_type: string;
  attempts: number;
  hints: number;
  response_time_ms: number;
  difficulty: number;
  prev_state: WordMasteryState;
  new_state: WordMasteryState;
  next_review: string;
}

export interface DailyActivityRecord {
  user_id: ChildId;
  date: string; // YYYY-MM-DD
  duration_min: number;
  activities_completed: number;
  words_reviewed: number;
  words_learned: number;
  accuracy: number;
}

export interface AchievementDef {
  achievement_id: string;
  name_en: string;
  name_he: string;
  description_he: string;
  reward_xp: number;
  reward_stars: number;
  icon_key: string;
  criteria_type: 'words_introduced' | 'words_mastered' | 'lessons_done' | 'stories_done' | 'simulations_done' | 'speaking_done' | 'streak';
  criteria_value: number;
}

export interface UserAchievement {
  user_id: ChildId;
  achievement_id: string;
  earned_at: string;
}

export interface WorldZone {
  id: WorldZoneId;
  name_en: string;
  name_he: string;
  subtitle_he: string;
  mission_title_he: string;
  mission_title_en: string;
  map_x: number; // percentage 0-100
  map_y: number; // percentage 0-100
  unlock_mastered_required: number;
  ambient_type: 'musical' | 'forest' | 'city' | 'school' | 'space' | 'ocean';
  accent_hex: string;
  scene_image?: string;
}

export interface StoryScene {
  id: string;
  english_text: string;
  hebrew_text: string;
  highlighted_words: string[]; // word_ids
  speaker: string;
  choice_prompt_en?: string;
  choice_prompt_he?: string;
  choices?: {
    id: string;
    label_en: string;
    label_he: string;
    reaction_en: string;
    reaction_he: string;
  }[];
  comprehension?: {
    question_en: string;
    question_he: string;
    options: { label_en: string; label_he: string; is_correct: boolean }[];
  };
}

export interface InteractiveStory {
  story_id: string;
  title_en: string;
  title_he: string;
  world_id: WorldZoneId;
  difficulty: 1 | 2 | 3;
  cover_image: string;
  target_words: string[];
  scenes: StoryScene[];
}

export interface SimulationStep {
  id: string;
  npc_name: string;
  npc_role_he: string;
  npc_line_en: string;
  npc_line_he: string;
  objective_he: string;
  options: {
    id: string;
    reply_en: string;
    reply_he: string;
    is_best: boolean;
    feedback_en: string;
    feedback_he: string;
    target_word_id?: string;
  }[];
}

export interface RealLifeSimulation {
  sim_id: string;
  title_en: string;
  title_he: string;
  location_en: string;
  location_he: string;
  difficulty: 1 | 2 | 3;
  scene_image: string;
  world_id: WorldZoneId;
  essential_words: string[];
  steps: SimulationStep[];
}

export interface SoundSettings {
  master: number; // 0-1
  music: number;
  ambient: number;
  sfx: number;
  voice: number;
  silent: boolean;
  ambientEnabled: boolean;
  reducedMotion: boolean;
  largeText: boolean;
}

export interface LessonTask {
  task_id: string;
  activity_type: ActivityType;
  word: VocabularyItem;
  distractors: VocabularyItem[];
  bucket: 'review' | 'new' | 'context' | 'challenge';
}

export interface AppDatabaseState {
  version: string;
  profiles: Record<ChildId, ChildProfile>;
  vocabulary: VocabularyItem[];
  word_progress: Record<ChildId, Record<string, WordProgress>>;
  answer_log: AnswerLogEntry[];
  daily_activity: DailyActivityRecord[];
  user_achievements: UserAchievement[];
  completed_stories: Record<ChildId, string[]>;
  completed_simulations: Record<ChildId, string[]>;
  custom_passages?: ReadingPassage[];
  parent_pin: string;
  sound_settings: SoundSettings;
  pending_sync_events: AnswerLogEntry[];
  last_synced_at: string | null;
}
