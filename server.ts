import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CEFR = new Set(['Pre-A1', 'A1', 'A2', 'B1']);

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) return null;
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. Generate tailored reading comprehension passage + Hebrew translation + glossary + questions
  app.post('/api/ai/generate-reading', async (req: Request, res: Response) => {
    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        error: 'AI_UNAVAILABLE',
        messageHe: 'מנוע ה-AI אינו זמין כרגע — ניתן להמשיך ללמוד מיד עם מאגר 90 הימים המובנה.',
      });
      return;
    }

    const topic = cleanStr(req.body?.topic, 80) || 'space adventure';
    const rawCefr = cleanStr(req.body?.cefr, 10);
    const cefr = ALLOWED_CEFR.has(rawCefr) ? rawCefr : 'A1';
    const childName = cleanStr(req.body?.childName, 30) || 'Alon';
    const rawFocus = Array.isArray(req.body?.focusWords) ? req.body.focusWords : [];
    const focusWords = rawFocus
      .slice(0, 8)
      .map((w: unknown) => cleanStr(w, 30))
      .filter(Boolean);

    try {
      const prompt = [
        `Create a warm, child-safe, engaging English reading passage for an Israeli child named ${childName} at CEFR level ${cefr}.`,
        `Topic requested: "${topic}".`,
        focusWords.length > 0 ? `Try to weave in some of these target words naturally: ${focusWords.join(', ')}.` : '',
        `Requirements:`,
        `- Write 2 to 3 clear paragraphs in English appropriate for CEFR ${cefr} (short sentences for Pre-A1/A1, richer sentences for A2/B1).`,
        `- Provide accurate, natural Hebrew translations for each paragraph in paragraphs_he (same length as paragraphs_en).`,
        `- Provide 5 key_words (English phrase + Hebrew meaning).`,
        `- Provide 3 comprehension questions with 3 answer options each (exactly one option has correct: true) and a concise Hebrew explanation.`,
        `- Strictly child-friendly, no emojis.`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title_en: { type: Type.STRING },
              title_he: { type: Type.STRING },
              paragraphs_en: { type: Type.ARRAY, items: { type: Type.STRING } },
              paragraphs_he: { type: Type.ARRAY, items: { type: Type.STRING } },
              key_words: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    en: { type: Type.STRING },
                    he: { type: Type.STRING },
                  },
                  required: ['en', 'he'],
                },
              },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    question_en: { type: Type.STRING },
                    question_he: { type: Type.STRING },
                    explanation_he: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          text_en: { type: Type.STRING },
                          text_he: { type: Type.STRING },
                          correct: { type: Type.BOOLEAN },
                        },
                        required: ['text_en', 'text_he', 'correct'],
                      },
                    },
                  },
                  required: ['id', 'question_en', 'question_he', 'explanation_he', 'options'],
                },
              },
            },
            required: ['title_en', 'title_he', 'paragraphs_en', 'paragraphs_he', 'key_words', 'questions'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ ok: true, passage: parsed, cefr });
    } catch (err) {
      console.error('Gemini generate-reading error:', err);
      res.status(500).json({
        ok: false,
        error: 'AI_GENERATION_FAILED',
        messageHe: 'לא הצלחנו ליצור קטע קריאה חדש כרגע — נסו שוב או בחרו קטע מתוך הספרייה המובנית.',
      });
    }
  });

  // 2. Generate adaptive custom quiz focused on child's level and recent weak areas
  app.post('/api/ai/generate-quiz', async (req: Request, res: Response) => {
    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        error: 'AI_UNAVAILABLE',
        messageHe: 'מנוע ה-AI אינו זמין כרגע — ניתן להמשיך עם מבדק הרמה והמבחנים המובנים.',
      });
      return;
    }

    const rawCefr = cleanStr(req.body?.cefr, 10);
    const cefr = ALLOWED_CEFR.has(rawCefr) ? rawCefr : 'A1';
    const childName = cleanStr(req.body?.childName, 30) || 'Alon';
    const topic = cleanStr(req.body?.topic, 80) || 'Everyday English';
    const rawWeak = Array.isArray(req.body?.weakWords) ? req.body.weakWords : [];
    const weakWords = rawWeak
      .slice(0, 10)
      .map((w: unknown) => cleanStr(w, 30))
      .filter(Boolean);

    try {
      const prompt = [
        `Design a varied 5-question adaptive English quiz for an Israeli student named ${childName} at CEFR level ${cefr}.`,
        `Theme: "${topic}".`,
        weakWords.length > 0 ? `Include review questions touching on these words if relevant: ${weakWords.join(', ')}.` : '',
        `Mix skills across: vocabulary, grammar, listening_sentence (a spoken English sentence to understand), and reading_context.`,
        `Each question must have 3 clear answer options (exactly one correct: true), natural Hebrew guidance (prompt_he), spoken English audio text (audio_en), and a short encouraging Hebrew explanation.`,
        `Zero emojis. Child-safe and fun.`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              quiz_title_he: { type: Type.STRING },
              quiz_title_en: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    skill: { type: Type.STRING },
                    prompt_en: { type: Type.STRING },
                    prompt_he: { type: Type.STRING },
                    audio_en: { type: Type.STRING },
                    explanation_he: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          text_en: { type: Type.STRING },
                          text_he: { type: Type.STRING },
                          correct: { type: Type.BOOLEAN },
                        },
                        required: ['text_en', 'text_he', 'correct'],
                      },
                    },
                  },
                  required: ['id', 'skill', 'prompt_en', 'prompt_he', 'audio_en', 'explanation_he', 'options'],
                },
              },
            },
            required: ['quiz_title_he', 'quiz_title_en', 'questions'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ ok: true, quiz: parsed });
    } catch (err) {
      console.error('Gemini generate-quiz error:', err);
      res.status(500).json({
        ok: false,
        error: 'AI_GENERATION_FAILED',
        messageHe: 'לא הצלחנו ליצור מבחן חדש כרגע — אפשר לתרגל עם המבחנים המובנים.',
      });
    }
  });

  // 3. Hebrew-accent-aware pronunciation & sentence coach
  app.post('/api/ai/pronunciation-coach', async (req: Request, res: Response) => {
    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        error: 'AI_UNAVAILABLE',
        messageHe: 'מאמן ה-AI אינו זמין כרגע — המאמן המקומי הקשוב למבטא עברי ממשיך לעבוד כרגיל.',
      });
      return;
    }

    const targetSentence = cleanStr(req.body?.targetSentence, 240);
    const spokenTranscript = cleanStr(req.body?.spokenTranscript, 240);
    const childName = cleanStr(req.body?.childName, 30) || 'Alon';

    if (!targetSentence || !spokenTranscript) {
      res.status(400).json({ ok: false, error: 'MISSING_FIELDS', messageHe: 'חסר משפט יעד או תמליל דיבור.' });
      return;
    }

    try {
      const prompt = [
        `You are a warm, encouraging English pronunciation coach for an Israeli child named ${childName} whose native accent is Hebrew.`,
        `Target English text: "${targetSentence}"`,
        `What browser speech recognition heard: "${spokenTranscript}"`,
        `Remember: standard English speech recognition often mishears Israeli Hebrew accents (e.g. "th" -> "t/d/s", "w" -> "v", Hebrew "r", short/long vowels).`,
        `Be very kind and fair: if the child clearly communicated the sentence despite Hebrew accent, praise them warmly!`,
        `Return JSON with: praise_he (warm praise in Hebrew), tip_he (one short practical Hebrew mouth/tongue tip if helpful, or next-level tip), phonetic_breakdown_he (simple Hebrew syllables approximation for the tricky word), and follow_up_sentence_en (one fun easy related sentence to try next). Zero emojis.`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              praise_he: { type: Type.STRING },
              tip_he: { type: Type.STRING },
              phonetic_breakdown_he: { type: Type.STRING },
              follow_up_sentence_en: { type: Type.STRING },
            },
            required: ['praise_he', 'tip_he', 'phonetic_breakdown_he', 'follow_up_sentence_en'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ ok: true, coaching: parsed });
    } catch (err) {
      console.error('Gemini pronunciation-coach error:', err);
      res.status(500).json({
        ok: false,
        error: 'AI_COACH_FAILED',
        messageHe: 'לא ניתן לקבל משוב AI כרגע — המשיכו עם בדיקת המבטא המקומית.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`English Adventure server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
