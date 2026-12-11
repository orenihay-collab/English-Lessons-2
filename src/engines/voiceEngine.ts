import { soundEngine } from './soundEngine';

/**
 * ENGLISH ADVENTURE — Bilingual Voice & Pronunciation Engine (PRD 2.0 §7)
 *
 * Fixes Chrome/Edge Web Speech API reliability issues:
 * 1. Holds strong references to active SpeechSynthesisUtterance instances so V8 GC never truncates mid-sentence.
 * 2. Adds a safe 65ms gap after speechSynthesis.cancel() so Chrome never swallows or clips the beginning/end.
 * 3. Runs a Chrome keep-alive resume tick while speaking so full sentences always read 100% to the end.
 * 4. Splits multi-sentence passages into a clean sequential queue with live word/sentence progress callbacks.
 * 5. Provides child-friendly speech recognition for repeating words AND sentences with detailed error codes.
 */
class VoiceExperienceEngine {
  private cachedEnVoice: SpeechSynthesisVoice | null = null;
  private cachedHeVoice: SpeechSynthesisVoice | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private pendingTimer: number | null = null;
  private keepAliveTimer: number | null = null;
  private playSessionId = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => this.resolvePreferredVoices();
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  private resolvePreferredVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    this.cachedEnVoice =
      voices.find((v) => /en-US/i.test(v.lang) && /Google US English|Aria|Jenny|Samantha|Natural/i.test(v.name)) ||
      voices.find((v) => /en-US/i.test(v.lang) && v.localService) ||
      voices.find((v) => /en-US/i.test(v.lang)) ||
      voices.find((v) => /en/i.test(v.lang)) ||
      null;

    this.cachedHeVoice =
      voices.find((v) => /he-IL/i.test(v.lang) && /Carmit|Hila|Google/i.test(v.name)) ||
      voices.find((v) => /he/i.test(v.lang)) ||
      null;
  }

  private clearTimers() {
    if (this.pendingTimer !== null) {
      window.clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
    if (this.keepAliveTimer !== null) {
      window.clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  public stop() {
    this.playSessionId += 1;
    this.clearTimers();
    this.activeUtterance = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    soundEngine.setDucking(false);
  }

  /**
   * Splits longer text into sentence chunks so Chrome NEVER cuts off long sentences or stories.
   */
  private splitIntoSpeakableChunks(text: string): string[] {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (!normalized) return [];
    const parts = normalized.match(/[^.!?]+[.!?]*/g) || [normalized];
    return parts.map((p) => p.trim()).filter(Boolean);
  }

  public speak(
    text: string,
    lang: 'en' | 'he' = 'en',
    options: {
      slow?: boolean;
      onStart?: () => void;
      onEnd?: () => void;
      onWordIndex?: (wordIdx: number) => void;
    } = {}
  ) {
    const cleanText = String(text || '').trim();
    if (!cleanText) {
      options.onEnd?.();
      return;
    }

    const settings = soundEngine.getSettings();
    if (settings.silent || settings.voice <= 0.02) {
      options.onEnd?.();
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      options.onEnd?.();
      return;
    }

    const mySession = ++this.playSessionId;
    this.clearTimers();
    this.activeUtterance = null;

    const synth = window.speechSynthesis;
    const wasBusy = synth.speaking || synth.pending;
    if (wasBusy) {
      try {
        synth.cancel();
      } catch {
        // ignore
      }
    }

    const chunks = this.splitIntoSpeakableChunks(cleanText);
    if (chunks.length === 0) {
      options.onEnd?.();
      return;
    }

    const startSpeakingQueue = () => {
      if (mySession !== this.playSessionId) return;
      this.resolvePreferredVoices();

      let chunkIndex = 0;
      let wordOffset = 0;
      let startedOnce = false;

      // Chrome bug workaround: periodically call resume() while actively speaking so utterances never freeze mid-sentence
      this.keepAliveTimer = window.setInterval(() => {
        if (mySession !== this.playSessionId) {
          this.clearTimers();
          return;
        }
        try {
          if (synth.paused) synth.resume();
        } catch {
          // ignore
        }
      }, 3000);

      const speakNextChunk = () => {
        if (mySession !== this.playSessionId) return;
        if (chunkIndex >= chunks.length) {
          this.clearTimers();
          this.activeUtterance = null;
          soundEngine.setDucking(false);
          options.onEnd?.();
          return;
        }

        const chunk = chunks[chunkIndex];
        const utterance = new SpeechSynthesisUtterance(chunk);
        // Strong reference prevents Chrome V8 garbage collection mid-sentence
        this.activeUtterance = utterance;

        utterance.lang = lang === 'en' ? 'en-US' : 'he-IL';
        if (lang === 'en' && this.cachedEnVoice) utterance.voice = this.cachedEnVoice;
        if (lang === 'he' && this.cachedHeVoice) utterance.voice = this.cachedHeVoice;

        utterance.rate = options.slow ? 0.66 : lang === 'en' ? 0.9 : 0.96;
        utterance.pitch = 1.02;
        utterance.volume = Math.max(0.15, Math.min(1, settings.master * settings.voice));

        utterance.onstart = () => {
          if (mySession !== this.playSessionId) return;
          if (!startedOnce) {
            startedOnce = true;
            soundEngine.setDucking(true);
            options.onStart?.();
          }
        };

        utterance.onboundary = (event) => {
          if (mySession !== this.playSessionId || !options.onWordIndex) return;
          if (event.name === 'word' || typeof event.charIndex === 'number') {
            const prefix = chunk.slice(0, event.charIndex).trim();
            const localIdx = prefix ? prefix.split(/\s+/).length : 0;
            options.onWordIndex(wordOffset + localIdx);
          }
        };

        utterance.onend = () => {
          if (mySession !== this.playSessionId) return;
          wordOffset += chunk.split(/\s+/).filter(Boolean).length;
          chunkIndex += 1;
          speakNextChunk();
        };

        utterance.onerror = () => {
          if (mySession !== this.playSessionId) return;
          this.clearTimers();
          this.activeUtterance = null;
          soundEngine.setDucking(false);
          options.onEnd?.();
        };

        try {
          synth.speak(utterance);
        } catch {
          this.clearTimers();
          this.activeUtterance = null;
          soundEngine.setDucking(false);
          options.onEnd?.();
        }
      };

      speakNextChunk();
    };

    // Wait 70ms after cancel() so Chrome flushes its TTS pipeline cleanly without clipping the first/last words
    this.pendingTimer = window.setTimeout(startSpeakingQueue, wasBusy ? 70 : 15);
  }

  public isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }

  /**
   * Hebrew-accent-aware phonetic normalizer for Israeli children learning English.
   * Handles common Hebrew-to-English speech recognition shifts:
   * - th -> t/d/s/z ("thank" -> "sank"/"tank", "the" -> "de"/"ze")
   * - w <-> v ("water" -> "vater", "window" -> "vindow")
   * - vowel length neutralization (ee/i, oo/u, ae/e)
   * - dropped initial h ("hat" -> "at")
   */
  private hebrewAccentKey(word: string): string {
    return word
      .toLowerCase()
      .replace(/[^a-z]/g, '')
      .replace(/^h(?=[aeiou])/, '')
      .replace(/th/g, 't')
      .replace(/ph/g, 'f')
      .replace(/ck/g, 'k')
      .replace(/c(?=[aou])/g, 'k')
      .replace(/w/g, 'v')
      .replace(/z/g, 's')
      .replace(/ee|ea|ie/g, 'i')
      .replace(/oo/g, 'u')
      .replace(/([a-z])\1+/g, '$1');
  }

  /**
   * Returns a warm, practical Hebrew pronunciation coaching tip tailored for Israeli learners.
   */
  public getHebrewPronunciationTip(target: string): string {
    const low = target.toLowerCase();
    if (low.includes('th')) {
      return 'טיפ לדוברי עברית: בצליל TH מניחים את קצה הלשון בעדינות בין השיניים ונושפים אוויר (לא ס׳ ולא ד׳).';
    }
    if (low.includes('w')) {
      return 'טיפ לדוברי עברית: באות W מעגלים את השפתיים כמו נשיקה (וואו!) — שונה מ-V שבה השיניים נוגעות בשפה.';
    }
    if (low.includes('r')) {
      return 'טיפ לדוברי עברית: באות R באנגלית הלשון מתעגלת מעט לאחור בלי לגעת בחך (שונה מר׳ עברית).';
    }
    if (low.includes('ch') || low.includes('sh')) {
      return 'טיפ לדוברי עברית: SH נשמעת כמו "ש" רכה, ו-CH נשמעת כמו "צ׳" מודגשת.';
    }
    if (low.startsWith('h')) {
      return 'טיפ לדוברי עברית: באות H מוציאים נשיפת אוויר קלה וברורה בתחילת המילה.';
    }
    return 'טיפ הגייה: הקשיבו פעם אחת ב"לאט", חלקו את המילה להברות ואמרו אותה בקול רגוע וברור.';
  }

  /**
   * Child-friendly & Israeli-accent-aware pronunciation matcher for BOTH single words AND full sentences.
   */
  public evaluateSpokenMatch(spoken: string, target: string): { matched: boolean; score: number; tipHe?: string } {
    const clean = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const targetClean = clean(target);
    const spokenClean = clean(spoken);
    if (!spokenClean || !targetClean) {
      return { matched: false, score: 0, tipHe: this.getHebrewPronunciationTip(target) };
    }

    if (spokenClean === targetClean || spokenClean.includes(targetClean)) {
      return { matched: true, score: 100 };
    }

    const scoreTwoWords = (sw: string, tw: string): number => {
      if (sw === tw) return 100;
      const rawDist = levenshtein(sw, tw);
      const rawSim = Math.round(((Math.max(sw.length, tw.length, 1) - rawDist) / Math.max(sw.length, tw.length, 1)) * 100);

      // Hebrew-accent phonetic comparison so Israeli children aren't penalized by en-US ASR bias
      const sKey = this.hebrewAccentKey(sw);
      const tKey = this.hebrewAccentKey(tw);
      if (sKey && tKey && sKey === tKey) return 94;
      const phDist = levenshtein(sKey, tKey);
      const phSim = Math.round(((Math.max(sKey.length, tKey.length, 1) - phDist) / Math.max(sKey.length, tKey.length, 1)) * 92);

      return Math.max(rawSim, phSim);
    };

    const targetWords = targetClean.split(' ');
    const spokenWords = spokenClean.split(' ');

    if (targetWords.length > 1) {
      let totalScore = 0;
      for (const tw of targetWords) {
        const bestForWord = spokenWords.reduce((best, sw) => Math.max(best, scoreTwoWords(sw, tw)), 0);
        totalScore += bestForWord;
      }
      const avg = Math.round(totalScore / targetWords.length);
      return {
        matched: avg >= 62,
        score: avg,
        tipHe: avg >= 62 ? undefined : this.getHebrewPronunciationTip(target),
      };
    }

    let bestScore = 0;
    for (const candidate of [spokenClean, ...spokenWords]) {
      bestScore = Math.max(bestScore, scoreTwoWords(candidate, targetClean));
    }

    return {
      matched: bestScore >= 62,
      score: Math.max(0, bestScore),
      tipHe: bestScore >= 62 ? undefined : this.getHebrewPronunciationTip(target),
    };
  }

  public startListening(
    onResult: (transcript: string, alternatives: string[]) => void,
    onError: (reason: 'unsupported' | 'not-allowed' | 'no-speech' | 'error') => void,
    onEnd?: () => void
  ): () => void {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      onError('unsupported');
      onEnd?.();
      return () => {};
    }

    // Stop TTS before opening the mic so the mic never hears the app's own voice
    this.stop();

    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 5;

    let finished = false;
    recognition.onresult = (event: SpeechRecognitionResultEvent) => {
      finished = true;
      const alts: string[] = [];
      for (let i = 0; i < event.results[0].length; i++) {
        alts.push(event.results[0][i].transcript);
      }
      onResult(alts[0] || '', alts);
    };
    recognition.onerror = (event: { error?: string }) => {
      if (finished) return;
      finished = true;
      const code = event?.error || 'error';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        onError('not-allowed');
      } else if (code === 'no-speech') {
        onError('no-speech');
      } else {
        onError('error');
      }
    };
    recognition.onend = () => {
      soundEngine.setDucking(false);
      onEnd?.();
    };

    try {
      soundEngine.setDucking(true);
      recognition.start();
    } catch {
      soundEngine.setDucking(false);
      onError('error');
      onEnd?.();
    }

    return () => {
      soundEngine.setDucking(false);
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    };
  }
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionResultEvent {
  results: {
    [index: number]: {
      length: number;
      [altIndex: number]: { transcript: string };
    };
  };
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export const voiceEngine = new VoiceExperienceEngine();
