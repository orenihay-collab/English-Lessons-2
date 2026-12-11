import { isRunningInGoogleAppsScript } from './storageEngine';
import type { ReadingPassage } from '../data/curriculum';

export interface AiGeneratedQuiz {
  quiz_title_he: string;
  quiz_title_en: string;
  questions: {
    id: string;
    skill: string;
    prompt_en: string;
    prompt_he: string;
    audio_en: string;
    explanation_he: string;
    options: { text_en: string; text_he: string; correct: boolean }[];
  }[];
}

export interface AiPronunciationCoaching {
  praise_he: string;
  tip_he: string;
  phonetic_breakdown_he: string;
  follow_up_sentence_en: string;
}

export async function requestAiReadingPassage(params: {
  topic: string;
  cefr: 'Pre-A1' | 'A1' | 'A2' | 'B1';
  childName: string;
  focusWords?: string[];
}): Promise<{ ok: true; passage: ReadingPassage } | { ok: false; messageHe: string }> {
  if (isRunningInGoogleAppsScript()) {
    return {
      ok: false,
      messageHe: 'יצירת קטעים עם Gemini AI זמינה בגרסת השרת; ב-Google Sheets עומדים לרשותכם כל 90 ימי הלימוד וכל קטעי הקריאה המובנים.',
    };
  }
  try {
    const resp = await fetch('/api/ai/generate-reading', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await resp.json();
    if (!resp.ok || !data.ok || !data.passage) {
      return {
        ok: false,
        messageHe: data?.messageHe || 'לא הצלחנו להתחבר למנוע ה-AI כרגע — אפשר לבחור קטע מתוך הספרייה המובנית.',
      };
    }

    const levelNum: 1 | 2 | 3 = params.cefr === 'Pre-A1' ? 1 : params.cefr === 'A1' ? 2 : 3;
    const passage: ReadingPassage = {
      passage_id: `ai_rp_${Date.now()}`,
      level: levelNum,
      cefr: params.cefr === 'B1' ? 'A2' : params.cefr,
      title_en: data.passage.title_en,
      title_he: data.passage.title_he,
      world_id: 'space_station',
      cover_image: '',
      paragraphs_en: data.passage.paragraphs_en || [],
      paragraphs_he: data.passage.paragraphs_he || [],
      key_words: data.passage.key_words || [],
      questions: data.passage.questions || [],
      isAiGenerated: true,
    };
    return { ok: true, passage };
  } catch {
    return {
      ok: false,
      messageHe: 'שגיאת תקשורת מול שרת ה-AI — ניתן להמשיך ללמוד עם מאגר 90 הימים המובנה.',
    };
  }
}

export async function requestAiCustomQuiz(params: {
  topic: string;
  cefr: 'Pre-A1' | 'A1' | 'A2' | 'B1';
  childName: string;
  weakWords?: string[];
}): Promise<{ ok: true; quiz: AiGeneratedQuiz } | { ok: false; messageHe: string }> {
  if (isRunningInGoogleAppsScript()) {
    return {
      ok: false,
      messageHe: 'מבחני Gemini AI זמינים בגרסת השרת; בגרסת Google Sheets ניתן להפעיל את מבדק הרמה ותרגול הטעויות המובנים.',
    };
  }
  try {
    const resp = await fetch('/api/ai/generate-quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await resp.json();
    if (!resp.ok || !data.ok || !data.quiz) {
      return {
        ok: false,
        messageHe: data?.messageHe || 'לא הצלחנו ליצור מבחן חדש כרגע.',
      };
    }
    return { ok: true, quiz: data.quiz };
  } catch {
    return {
      ok: false,
      messageHe: 'שגיאת תקשורת מול שרת ה-AI — נסו שוב בעוד רגע.',
    };
  }
}

export async function requestAiPronunciationCoach(params: {
  targetSentence: string;
  spokenTranscript: string;
  childName: string;
}): Promise<{ ok: true; coaching: AiPronunciationCoaching } | { ok: false; messageHe: string }> {
  if (isRunningInGoogleAppsScript()) {
    return { ok: false, messageHe: 'מצב מאמן מקומי פעיל.' };
  }
  try {
    const resp = await fetch('/api/ai/pronunciation-coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await resp.json();
    if (!resp.ok || !data.ok || !data.coaching) {
      return { ok: false, messageHe: data?.messageHe || 'משוב AI אינו זמין כרגע.' };
    }
    return { ok: true, coaching: data.coaching };
  } catch {
    return { ok: false, messageHe: 'משוב AI אינו זמין כרגע.' };
  }
}
