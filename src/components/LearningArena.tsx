import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
  Snail,
  Keyboard,
  Award,
} from 'lucide-react';
import {
  ActivityType,
  ChildProfile,
  CompanionMood,
  LessonTask,
  VocabularyItem,
  WorldZone,
} from '../types';
import { soundEngine } from '../engines/soundEngine';
import { voiceEngine } from '../engines/voiceEngine';
import { VocabIllustration } from './VocabIllustration';
import { CompanionNavi } from './CompanionNavi';
import { RepeatCheckWidget } from './RepeatCheckWidget';

interface LearningArenaProps {
  profile: ChildProfile;
  world?: WorldZone;
  missionTitle?: string;
  dayNumber?: number;
  tasks: LessonTask[];
  reducedMotion?: boolean;
  onRecordAnswer: (params: {
    word: VocabularyItem;
    activityType: ActivityType;
    isCorrect: boolean;
    hintsUsed: number;
    attempts: number;
    responseTimeMs: number;
    dayNumber?: number;
    questionPrompt?: string;
  }) => { xpAwarded: number };
  onCompleteSession: (summary: { correct: number; total: number; xpEarned: number; durationMin: number }) => void;
  onExit: () => void;
}

export const LearningArena: React.FC<LearningArenaProps> = ({
  profile,
  world,
  missionTitle,
  dayNumber,
  tasks,
  reducedMotion = false,
  onRecordAnswer,
  onCompleteSession,
  onExit,
}) => {
  const [phase, setPhase] = useState<'briefing' | 'active' | 'summary'>('briefing');
  const [taskIdx, setTaskIdx] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [mood, setMood] = useState<CompanionMood>('explaining');
  const [naviTextHe, setNaviTextHe] = useState('מוכנים להתחיל? בואו נכיר מילים חדשות ונחזק את מה שכבר למדנו!');
  const [naviTextEn, setNaviTextEn] = useState(`Ready for your mission, ${profile.name}?`);

  // Per-task state
  const [attempts, setAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [taskStatus, setTaskStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [isSpeakingWave, setIsSpeakingWave] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);

  // Sentence builder (Drag & Drop + Click + Keyboard)
  const [sentencePlaced, setSentencePlaced] = useState<string[]>([]);
  const [sentencePool, setSentencePool] = useState<{ id: string; text: string }[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropActive, setDropActive] = useState(false);

  // Missing letters
  const [missingIndexes, setMissingIndexes] = useState<number[]>([]);
  const [filledLetters, setFilledLetters] = useState<Record<number, string>>({});
  const [letterBank, setLetterBank] = useState<{ id: string; ch: string }[]>([]);

  // Memory pairs
  const [memoryCards, setMemoryCards] = useState<
    { id: string; pairId: string; kind: 'art' | 'word'; word: VocabularyItem; flipped: boolean; matched: boolean }[]
  >([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);

  // Speaking arena
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [typedFallback, setTypedFallback] = useState('');
  const [showTypeMode, setShowTypeMode] = useState(!voiceEngine.isSpeechRecognitionSupported());
  const stopListeningRef = useRef<(() => void) | null>(null);

  const taskStartRef = useRef<number>(Date.now());
  const sessionStartRef = useRef<number>(Date.now());

  const currentTask = tasks[taskIdx];
  const showHebrewSupport = profile.language_mode !== 'english_only';
  const highHebrew = profile.language_mode === 'hebrew_high';

  const options = useMemo(() => {
    if (!currentTask) return [];
    const list = [currentTask.word, ...currentTask.distractors.slice(0, profile.current_level === 1 ? 2 : 3)];
    return [...list].sort((a, b) => a.word_id.localeCompare(b.word_id));
  }, [currentTask, profile.current_level]);

  // Initialize activity-specific state when task changes
  useEffect(() => {
    if (phase !== 'active' || !currentTask) return;
    taskStartRef.current = Date.now();
    setAttempts(0);
    setHintsUsed(0);
    setShowHint(false);
    setTaskStatus('idle');
    setSelectedChoice(null);
    setSpokenTranscript('');
    setTypedFallback('');
    setMood('attention');

    const w = currentTask.word;

    if (currentTask.activity_type === 'word_discovery') {
      soundEngine.play('word_reveal');
      setNaviTextEn(`New discovery: "${w.english}"`);
      setNaviTextHe(`הכירו את המילה "${w.english}" (${w.hebrew}). לחצו על השמע וחזרו בקול!`);
      setTimeout(() => playPronunciation(w.english, false), 220);
    } else if (currentTask.activity_type === 'listen_choose') {
      setNaviTextEn('Listen carefully and pick the right picture!');
      setNaviTextHe('הקשיבו היטב ובחרו את האיור המתאים למה ששמעתם.');
      setTimeout(() => playPronunciation(w.english, highHebrew), 250);
    } else if (currentTask.activity_type === 'picture_match') {
      setNaviTextEn(`Which picture matches "${w.english}"?`);
      setNaviTextHe(`איזה איור מתאים למילה "${w.english}"?`);
      setTimeout(() => playPronunciation(w.english, false), 250);
    } else if (currentTask.activity_type === 'sentence_builder') {
      const tokens = w.example_sentence.replace(/[.!?]/g, '').split(' ');
      const shuffled = tokens
        .map((text, idx) => ({ id: `${idx}_${text}`, text }))
        .sort(() => Math.random() - 0.5);
      setSentencePool(shuffled);
      setSentencePlaced([]);
      setNaviTextEn('Drag or click the words to build the sentence!');
      setNaviTextHe('גררו (או לחצו) על המילים בסדר הנכון כדי לבנות את המשפט באנגלית.');
    } else if (currentTask.activity_type === 'missing_letters') {
      const clean = w.english.toLowerCase();
      const idxs: number[] = [];
      for (let i = 0; i < clean.length; i++) {
        if (clean[i] !== ' ' && (i === 1 || i === clean.length - 1 || (clean.length > 5 && i === 3))) {
          idxs.push(i);
        }
      }
      if (idxs.length === 0) idxs.push(0);
      setMissingIndexes(idxs);
      setFilledLetters({});
      const extras = ['a', 'e', 'r', 's', 't', 'o', 'n'].filter((c) => !clean.includes(c)).slice(0, 2);
      const needed = idxs.map((i) => clean[i]);
      setLetterBank(
        [...needed, ...extras]
          .map((ch, idx) => ({ id: `l_${idx}_${ch}`, ch }))
          .sort(() => Math.random() - 0.5)
      );
      setNaviTextEn(`Complete the missing letters for "${w.hebrew}"`);
      setNaviTextHe(`השלימו את האותיות החסרות של המילה "${w.hebrew}" באנגלית.`);
    } else if (currentTask.activity_type === 'memory_pairs') {
      const pairWords = [w, ...currentTask.distractors.slice(0, 2)];
      const deck = pairWords
        .flatMap((pw) => [
          { id: `art_${pw.word_id}`, pairId: pw.word_id, kind: 'art' as const, word: pw, flipped: false, matched: false },
          { id: `txt_${pw.word_id}`, pairId: pw.word_id, kind: 'word' as const, word: pw, flipped: false, matched: false },
        ])
        .sort(() => Math.random() - 0.5);
      setMemoryCards(deck);
      setFlippedIds([]);
      setNaviTextEn('Match each picture with its English word!');
      setNaviTextHe('מצאו את הזוגות התואמים בין האיור למילה באנגלית.');
    } else if (currentTask.activity_type === 'speaking_practice') {
      setNaviTextEn(`Listen and say "${w.english}" out loud!`);
      setNaviTextHe(`הקשיבו ונסו להגיד בקול "${w.english}" — אפשר גם להקליד אם אין מיקרופון.`);
      setTimeout(() => playPronunciation(w.english, false), 260);
    } else if (currentTask.activity_type === 'phonics_lab') {
      setNaviTextEn(`Blend the sounds to read "${w.english}"!`);
      setNaviTextHe(`לחצו על כל אות כדי לשמוע את הצליל שלה, ואז הרכיבו את המילה "${w.english}".`);
    }

    return () => {
      stopListeningRef.current?.();
      voiceEngine.stop();
    };
  }, [phase, taskIdx, currentTask?.task_id]);

  // Keyboard shortcut: 'R' replays audio when not typing in an input (PRD 2.0 §9.4)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'active' || !currentTask) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        playPronunciation(currentTask.word.english, false);
      } else if (e.key === 'Enter' && taskStatus === 'correct') {
        e.preventDefault();
        goToNextTask();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, currentTask, taskStatus]);

  const playPronunciation = (text: string, slow = false) => {
    voiceEngine.speak(text, 'en', {
      slow,
      onStart: () => setIsSpeakingWave(true),
      onEnd: () => setIsSpeakingWave(false),
    });
  };

  const handleSuccess = (customEn?: string, customHe?: string) => {
    if (!currentTask || taskStatus === 'correct') return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setTaskStatus('correct');

    const res = onRecordAnswer({
      word: currentTask.word,
      activityType: currentTask.activity_type,
      isCorrect: true,
      hintsUsed,
      attempts: nextAttempts,
      responseTimeMs: Date.now() - taskStartRef.current,
      dayNumber,
      questionPrompt: `${currentTask.word.english} — ${currentTask.word.example_sentence}`,
    });

    const tier = nextAttempts === 1 && hintsUsed === 0 ? 'great' : 'small';
    soundEngine.play('answer_correct', tier);
    setSessionXp((x) => x + res.xpAwarded);
    setCorrectCount((c) => c + 1);
    setMood('celebrating');
    setNaviTextEn(customEn || `Well done, ${profile.name}! "${currentTask.word.english}"`);
    setNaviTextHe(customHe || `כל הכבוד ${profile.name_he}! זיכרון המילה "${currentTask.word.english}" התחזק.`);
  };

  const handleGentleRetry = (hintMessageHe: string) => {
    if (!currentTask) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setTaskStatus('retry');
    soundEngine.play('answer_wrong');
    setMood('encouraging');
    setNaviTextEn('Good try! Let us try one more time together.');
    setNaviTextHe(hintMessageHe);

    if (nextAttempts === 1) {
      // Log genuine mistake so spaced repetition shortens interval
      onRecordAnswer({
        word: currentTask.word,
        activityType: currentTask.activity_type,
        isCorrect: false,
        hintsUsed,
        attempts: nextAttempts,
        responseTimeMs: Date.now() - taskStartRef.current,
        dayNumber,
        questionPrompt: `${currentTask.word.english} — ${currentTask.word.example_sentence}`,
      });
    }
  };

  const goToNextTask = () => {
    soundEngine.play('ui_click');
    if (taskIdx + 1 >= tasks.length) {
      soundEngine.play('lesson_complete', 'major');
      const durationMin = Math.max(1, Math.round((Date.now() - sessionStartRef.current) / 60000));
      onCompleteSession({
        correct: correctCount,
        total: tasks.length,
        xpEarned: sessionXp,
        durationMin,
      });
      setPhase('summary');
    } else {
      setTaskIdx((i) => i + 1);
    }
  };

  // Sentence Builder handlers (Drag & Drop + Click)
  const placeSentenceToken = (item: { id: string; text: string }) => {
    if (taskStatus === 'correct' || !currentTask) return;
    soundEngine.play('drag_drop');
    const nextPlaced = [...sentencePlaced, item.text];
    const nextPool = sentencePool.filter((p) => p.id !== item.id);
    setSentencePlaced(nextPlaced);
    setSentencePool(nextPool);

    const targetTokens = currentTask.word.example_sentence.replace(/[.!?]/g, '').split(' ');
    if (nextPlaced.length === targetTokens.length) {
      if (nextPlaced.join(' ').toLowerCase() === targetTokens.join(' ').toLowerCase()) {
        playPronunciation(currentTask.word.example_sentence, false);
        handleSuccess(
          `Awesome sentence: "${currentTask.word.example_sentence}"`,
          `משפט מושלם! "${currentTask.word.example_translation}"`
        );
      } else {
        handleGentleRetry('כמעט! סדר המילים קצת שונה — לחצו על מילה כדי להחזיר ולנסות שוב.');
      }
    }
  };

  const removeSentenceToken = (index: number) => {
    if (taskStatus === 'correct') return;
    soundEngine.play('ui_click');
    const removedText = sentencePlaced[index];
    setSentencePlaced((prev) => prev.filter((_, i) => i !== index));
    setSentencePool((prev) => [...prev, { id: `ret_${Date.now()}_${index}`, text: removedText }]);
    setTaskStatus('idle');
  };

  // Missing letters handler
  const handlePickLetter = (ch: string) => {
    if (taskStatus === 'correct' || !currentTask) return;
    const nextEmptySlot = missingIndexes.find((idx) => !filledLetters[idx]);
    if (nextEmptySlot === undefined) return;
    soundEngine.play('drag_drop');

    const nextFilled = { ...filledLetters, [nextEmptySlot]: ch };
    setFilledLetters(nextFilled);

    if (Object.keys(nextFilled).length === missingIndexes.length) {
      const target = currentTask.word.english.toLowerCase();
      const built = target
        .split('')
        .map((orig, i) => (missingIndexes.includes(i) ? nextFilled[i] : orig))
        .join('');
      if (built === target) {
        playPronunciation(currentTask.word.english, false);
        handleSuccess(`Great spelling: ${currentTask.word.english.toUpperCase()}!`, `איות מדויק! "${currentTask.word.english}" = ${currentTask.word.hebrew}`);
      } else {
        handleGentleRetry(`כמעט! נסו שוב — המילה מתחילה באות "${target[0].toUpperCase()}".`);
        setTimeout(() => setFilledLetters({}), 750);
      }
    }
  };

  // Memory card click
  const handleMemoryCardClick = (cardId: string) => {
    if (taskStatus === 'correct') return;
    const card = memoryCards.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched || flippedIds.length >= 2) return;

    soundEngine.play('ui_click');
    if (card.kind === 'word') playPronunciation(card.word.english, false);

    const nextCards = memoryCards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
    const nextFlipped = [...flippedIds, cardId];
    setMemoryCards(nextCards);
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const [first, second] = nextFlipped.map((id) => nextCards.find((c) => c.id === id)!);
      if (first.pairId === second.pairId) {
        soundEngine.play('answer_correct', 'small');
        const matchedCards = nextCards.map((c) =>
          c.pairId === first.pairId ? { ...c, matched: true } : c
        );
        setMemoryCards(matchedCards);
        setFlippedIds([]);
        if (matchedCards.every((c) => c.matched)) {
          handleSuccess('All pairs matched!', 'מצאתם את כל הזוגות בזיכרון!');
        }
      } else {
        soundEngine.play('answer_wrong');
        setTimeout(() => {
          setMemoryCards((prev) =>
            prev.map((c) => (nextFlipped.includes(c.id) ? { ...c, flipped: false } : c))
          );
          setFlippedIds([]);
        }, 720);
      }
    }
  };

  // Speaking mic handler
  const handleToggleMic = () => {
    if (!currentTask) return;
    if (isListeningMic) {
      stopListeningRef.current?.();
      setIsListeningMic(false);
      return;
    }
    setIsListeningMic(true);
    setMood('listening');
    soundEngine.play('ui_open');
    stopListeningRef.current = voiceEngine.startListening(
      (transcript) => {
        setSpokenTranscript(transcript);
        setIsListeningMic(false);
        const evalRes = voiceEngine.evaluateSpokenMatch(transcript, currentTask.word.english);
        if (evalRes.matched) {
          handleSuccess(
            `Awesome pronunciation! I heard "${currentTask.word.english}".`,
            `הגייה נהדרת! שמעתי שאמרת "${currentTask.word.english}".`
          );
        } else {
          handleGentleRetry(
            `שמעתי "${transcript}" — נסו שוב לאט וברור, או הקלידו את המילה למטה.`
          );
        }
      },
      () => {
        setIsListeningMic(false);
        setShowTypeMode(true);
        setNaviTextHe('המיקרופון לא זמין כרגע בדפדפן — אפשר להקליד את המילה או ללחוץ על השמעה!');
      },
      () => setIsListeningMic(false)
    );
  };

  // BRIEFING SCREEN (PRD 2.0 §10.4)
  if (phase === 'briefing') {
    const newWordsCount = tasks.filter((t) => t.bucket === 'new').length;
    const reviewWordsCount = tasks.filter((t) => t.bucket === 'review').length;

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto space-y-6"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה לעולם ההרפתקה</span>
          </button>
          <span className="text-xs text-slate-400">
            {missionTitle || (world ? `${world.name_en} · ${world.name_he}` : 'תוכנית לימוד יומית מותאמת אישית')}
          </span>
        </div>

        <div className="rounded-3xl bg-[#131B3A] border border-white/12 p-6 sm:p-8 shadow-2xl space-y-6">
          <CompanionNavi
            mood="explaining"
            messageEn={`Welcome back, ${profile.name}! Today we have ${tasks.length} fun challenges ready for you.`}
            messageHe={`שלום ${profile.name_he}! הכנתי במיוחד בשבילך ${tasks.length} משימות קצרות: ${reviewWordsCount} חזרות לחיזוק הזיכרון, ${newWordsCount} מילים חדשות, בניית משפט ודיבור.`}
            speakText={`Welcome back, ${profile.name}! Ready for your English adventure?`}
            reducedMotion={reducedMotion}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-2xl bg-[#0A1026]/70 border border-white/10 p-4">
              <p className="text-xs text-slate-400">מספר פעילויות</p>
              <p className="font-metric text-2xl font-bold text-white mt-1">{tasks.length}</p>
            </div>
            <div className="rounded-2xl bg-[#0A1026]/70 border border-white/10 p-4">
              <p className="text-xs text-slate-400">מילים לחזרה מרווחת</p>
              <p className="font-metric text-2xl font-bold text-sky-300 mt-1">{reviewWordsCount}</p>
            </div>
            <div className="rounded-2xl bg-[#0A1026]/70 border border-white/10 p-4">
              <p className="text-xs text-slate-400">זמן משוער</p>
              <p className="font-metric text-2xl font-bold text-emerald-300 mt-1">5–8 דק׳</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
            <p className="text-sm text-slate-300">
              ללא טיימרים מלחיצים · אפשר לשמוע כל מילה שוב בלחיצה על מקש <kbd className="font-metric px-1.5 py-0.5 rounded bg-white/10 text-white">R</kbd>
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('ui_open');
                sessionStartRef.current = Date.now();
                setPhase('active');
              }}
              className="ea-tactile px-7 py-3.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-base shadow-[0_5px_0_0_#1E3A8A] cursor-pointer whitespace-nowrap"
            >
              מתחילים עכשיו
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // SUMMARY SCREEN
  if (phase === 'summary') {
    const accuracy = tasks.length ? Math.round((correctCount / tasks.length) * 100) : 100;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto rounded-3xl bg-[#131B3A] border border-amber-400/35 p-6 sm:p-8 shadow-2xl space-y-6 text-center"
      >
        <div className="mx-auto w-20 h-20 rounded-2xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center">
          <Award className="w-11 h-11 text-amber-300" />
        </div>
        <div>
          <p className="font-en text-sm font-semibold text-amber-300">Mission Complete!</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            כל הכבוד {profile.name_he}! סיימת את המשימה
          </h2>
          <p className="text-slate-300 text-sm mt-2">
            כל המילים שתרגלת נשמרו בזיכרון האישי שלך ותוזמנו לחזרה בזמן המושלם.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#0A1026]/80 border border-white/10 p-4">
            <p className="text-xs text-slate-400">נקודות XP</p>
            <p className="font-metric text-2xl font-bold text-amber-300 mt-1">+{sessionXp}</p>
          </div>
          <div className="rounded-2xl bg-[#0A1026]/80 border border-white/10 p-4">
            <p className="text-xs text-slate-400">הצלחות</p>
            <p className="font-metric text-2xl font-bold text-emerald-300 mt-1">{correctCount}/{tasks.length}</p>
          </div>
          <div className="rounded-2xl bg-[#0A1026]/80 border border-white/10 p-4">
            <p className="text-xs text-slate-400">דיוק</p>
            <p className="font-metric text-2xl font-bold text-sky-300 mt-1">{accuracy}%</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onExit}
            className="ea-tactile px-7 py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-bold shadow-[0_5px_0_0_#065F46] cursor-pointer"
          >
            חזרה לעולם ההרפתקה
          </button>
        </div>
      </motion.div>
    );
  }

  if (!currentTask) return null;

  const w = currentTask.word;
  const progressPct = Math.round(((taskIdx + (taskStatus === 'correct' ? 1 : 0)) / tasks.length) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Clean Arena Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.play('ui_close');
            onExit();
          }}
          className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
        >
          <ArrowRight className="w-4 h-4" />
          <span>עצור וחזור</span>
        </button>

        {/* Smooth Progress Indicator */}
        <div className="flex-1 max-w-md flex items-center gap-3">
          <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-gradient-to-l from-sky-400 to-emerald-400 transition-all duration-300"
            />
          </div>
          <span className="font-metric text-xs text-slate-300 whitespace-nowrap">
            {taskIdx + 1} / {tasks.length}
          </span>
        </div>

        <div className="text-xs text-amber-300 font-metric whitespace-nowrap">
          +{sessionXp} XP
        </div>
      </div>

      {/* Companion Guidance */}
      <CompanionNavi
        mood={mood}
        messageEn={naviTextEn}
        messageHe={showHebrewSupport ? naviTextHe : ''}
        speakText={w.english}
        compact
        reducedMotion={reducedMotion}
      />

      {/* WARM WHITE LEARNING SURFACE (PRD 2.0 §2.2 & §20) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentTask.task_id}
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-[#FAF9F6] text-[#0F172A] border border-slate-200/80 shadow-2xl p-6 sm:p-8 space-y-6"
        >
          {/* Task Kicker Metadata (Clean unboxed typography, zero pills) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <span className="font-en uppercase tracking-wide text-indigo-700 font-bold">
                {currentTask.activity_type.replace('_', ' ')}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {currentTask.bucket === 'review'
                  ? 'חזרה מרווחת'
                  : currentTask.bucket === 'new'
                  ? 'מילה חדשה'
                  : currentTask.bucket === 'context'
                  ? 'שימוש בהקשר'
                  : 'אתגר'}
              </span>
              <span aria-hidden="true">·</span>
              <span>רמה {w.difficulty}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playPronunciation(w.english, false)}
                className="ea-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>השמע (R)</span>
              </button>
              <button
                type="button"
                onClick={() => playPronunciation(w.english, true)}
                className="ea-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                <Snail className="w-3.5 h-3.5" />
                <span>לאט</span>
              </button>
              {currentTask.activity_type !== 'word_discovery' && taskStatus !== 'correct' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('hint');
                    setHintsUsed((h) => h + 1);
                    setShowHint(true);
                    setMood('thinking');
                  }}
                  className="ea-tactile inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>רמז</span>
                </button>
              )}
            </div>
          </div>

          {showHint && taskStatus !== 'correct' && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
              <strong>רמז עדין:</strong> הפירוש בעברית הוא <strong>{w.hebrew}</strong>, והמילה מתחילה באות{' '}
              <span className="font-en font-bold">{w.english[0].toUpperCase()}</span>.
            </div>
          )}

          {/* 1. WORD DISCOVERY CARD (PRD 2.0 §8.3 + Repeat-After-Me Check + Full Sentence Narration) */}
          {currentTask.activity_type === 'word_discovery' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="flex flex-col items-center justify-center rounded-2xl bg-white border border-slate-200/80 p-8 shadow-sm space-y-4">
                <VocabIllustration svgKey={w.svg_key} label={w.english} className="w-40 h-40" />
                <div className="w-full">
                  <RepeatCheckWidget
                    targetText={w.english}
                    childName={profile.name}
                    modeLabel="1. חזור אחרי המילה בקול ובדוק"
                    compact
                    onVerified={() => {
                      setMood('celebrating');
                      setNaviTextEn(`Amazing pronunciation, ${profile.name}! "${w.english}"!`);
                      setNaviTextHe(`הגייה מושלמת! שמעתי בבירור שאמרת "${w.english}".`);
                    }}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-en text-4xl sm:text-5xl font-extrabold text-[#1B1F4B] tracking-tight text-left">
                    {w.english}
                  </h3>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-he text-2xl font-bold text-slate-700">{w.hebrew}</span>
                    <span className="font-metric text-sm text-slate-500">{w.phonetic}</span>
                  </div>
                </div>

                {/* Full Sentence Narration + Repeat After Me */}
                <RepeatCheckWidget
                  targetText={w.example_sentence}
                  hebrewHint={showHebrewSupport ? w.example_translation : undefined}
                  childName={profile.name}
                  modeLabel="2. משפט מלא — הקראה וחזרה בקול"
                  onVerified={() => {
                    setMood('celebrating');
                    setNaviTextEn('Incredible full sentence!');
                    setNaviTextHe('וואו! הקראת את כל המשפט באנגלית!');
                  }}
                />

                <div className="text-xs text-slate-500">
                  מילים קשורות: <span className="font-en font-medium text-slate-700">{w.related_words.join(' · ')}</span>
                </div>

                {taskStatus !== 'correct' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSuccess(`Great! You discovered "${w.english}".`, `מעולה! הכרת את המילה "${w.english}" (${w.hebrew}).`)
                    }
                    className="ea-tactile w-full py-3.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-base shadow-[0_4px_0_0_#1E3A8A] cursor-pointer"
                  >
                    הבנתי, שמעתי וחזרתי — בוא נמשיך
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 2. PICTURE MATCH */}
          {currentTask.activity_type === 'picture_match' && (
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <p className="text-sm text-slate-500">בחרו את האיור שמתאים למילה</p>
                <button
                  type="button"
                  onClick={() => playPronunciation(w.english, false)}
                  className="font-en text-4xl sm:text-5xl font-extrabold text-[#1B1F4B] hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {w.english}
                </button>
                <p className="font-metric text-xs text-slate-400">{w.phonetic}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {options.map((opt) => {
                  const isTarget = opt.word_id === w.word_id;
                  const isPicked = selectedChoice === opt.word_id;
                  const ring =
                    taskStatus === 'correct' && isTarget
                      ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-400/50'
                      : isPicked && !isTarget
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-slate-200 bg-white hover:border-blue-400';

                  return (
                    <button
                      key={opt.word_id}
                      type="button"
                      disabled={taskStatus === 'correct'}
                      onClick={() => {
                        setSelectedChoice(opt.word_id);
                        if (isTarget) {
                          handleSuccess();
                        } else {
                          handleGentleRetry(`זו הייתה המילה "${opt.english}" (${opt.hebrew}). נסו למצוא את "${w.english}"!`);
                        }
                      }}
                      className={`ea-tactile rounded-2xl border-2 p-4 flex flex-col items-center gap-3 shadow-sm cursor-pointer ${ring}`}
                    >
                      <VocabIllustration svgKey={opt.svg_key} label={opt.english} className="w-24 h-24" />
                      {highHebrew && (
                        <span className="font-he text-sm font-semibold text-slate-700">{opt.hebrew}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. LISTENING ARENA (PRD 2.0 §10.6) */}
          {currentTask.activity_type === 'listen_choose' && (
            <div className="space-y-6">
              <div className="flex flex-col items-center justify-center py-4 space-y-4">
                <button
                  type="button"
                  onClick={() => playPronunciation(w.english, false)}
                  className="ea-tactile w-24 h-24 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center shadow-[0_8px_24px_rgba(37,99,235,0.4)] cursor-pointer"
                  aria-label="נגן מילה להאזנה"
                >
                  <Volume2 className="w-11 h-11" />
                </button>

                {/* Animated Audio Waveform */}
                <div className="flex items-center gap-1.5 h-7" aria-hidden="true">
                  {[0.4, 0.7, 1, 0.6, 0.9, 0.5, 0.8].map((h, i) => (
                    <span
                      key={i}
                      style={{
                        height: `${Math.round(h * 26)}px`,
                        animationDelay: `${i * 0.08}s`,
                      }}
                      className={`w-1.5 rounded-full bg-blue-500 transition-opacity ${
                        isSpeakingWave ? 'animate-ea-wave opacity-100' : 'opacity-30'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-600">
                  הקשיבו היטב ובחרו את התשובה הנכונה (אפשר ללחוץ שוב להאזנה חוזרת)
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {options.map((opt) => {
                  const isTarget = opt.word_id === w.word_id;
                  const isPicked = selectedChoice === opt.word_id;
                  return (
                    <button
                      key={opt.word_id}
                      type="button"
                      disabled={taskStatus === 'correct'}
                      onClick={() => {
                        setSelectedChoice(opt.word_id);
                        if (isTarget) {
                          handleSuccess(`Sharp ears! You heard "${w.english}".`, `אוזניים חדות! זיהית בהאזנה את "${w.english}" (${w.hebrew}).`);
                        } else {
                          playPronunciation(w.english, true);
                          handleGentleRetry('בואו נקשיב שוב לאט ונמצא את האיור הנכון!');
                        }
                      }}
                      className={`ea-tactile rounded-2xl border-2 p-4 flex flex-col items-center gap-2.5 cursor-pointer ${
                        taskStatus === 'correct' && isTarget
                          ? 'border-emerald-500 bg-emerald-50'
                          : isPicked && !isTarget
                          ? 'border-amber-400 bg-amber-50'
                          : 'border-slate-200 bg-white hover:border-blue-400'
                      }`}
                    >
                      <VocabIllustration svgKey={opt.svg_key} label={opt.english} className="w-20 h-20" />
                      <span className="font-he text-sm font-bold text-slate-800">{opt.hebrew}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. SENTENCE BUILDER — TACTILE DRAG & DROP + CLICK ACCESSIBLE (PRD 2.0 §5.5 & §9.2) */}
          {currentTask.activity_type === 'sentence_builder' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-white border border-slate-200 p-4">
                <VocabIllustration svgKey={w.svg_key} label={w.english} className="w-20 h-20 shrink-0" />
                <div className="flex-1 text-center sm:text-right">
                  <p className="text-xs font-semibold text-slate-500">בנו את המשפט באנגלית</p>
                  <p className="font-he text-xl font-bold text-slate-900 mt-0.5">{w.example_translation}</p>
                </div>
                <button
                  type="button"
                  onClick={() => playPronunciation(w.example_sentence, true)}
                  className="ea-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>שמע את המשפט</span>
                </button>
              </div>

              {/* Drop Target Zone (LTR for English sentence order!) */}
              <div
                dir="ltr"
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!dropActive) {
                    setDropActive(true);
                    soundEngine.play('drag_hover');
                  }
                }}
                onDragLeave={() => setDropActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropActive(false);
                  const droppedId = e.dataTransfer.getData('text/plain');
                  const item = sentencePool.find((p) => p.id === droppedId);
                  if (item) placeSentenceToken(item);
                  setDraggingId(null);
                }}
                className={`min-h-[82px] rounded-2xl border-2 border-dashed p-4 flex flex-wrap items-center gap-2.5 transition-all ${
                  taskStatus === 'correct'
                    ? 'border-emerald-500 bg-emerald-50/70'
                    : dropActive
                    ? 'border-blue-500 bg-blue-50/80 scale-[1.01]'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {sentencePlaced.length === 0 ? (
                  <span className="text-sm text-slate-400 font-he w-full text-center">
                    גררו לכאן את המילים (או לחצו על כל מילה) לפי הסדר הנכון
                  </span>
                ) : (
                  sentencePlaced.map((wordText, idx) => (
                    <motion.button
                      key={`${wordText}_${idx}`}
                      layout
                      type="button"
                      onClick={() => removeSentenceToken(idx)}
                      className="ea-tactile font-en px-4 py-2.5 rounded-xl bg-[#1B1F4B] text-white font-bold text-base shadow-md cursor-pointer"
                    >
                      {wordText}
                    </motion.button>
                  ))
                )}
              </div>

              {/* Draggable Word Bank */}
              <div dir="ltr" className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {sentencePool.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', item.id);
                      setDraggingId(item.id);
                      soundEngine.play('drag_pickup');
                    }}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDropActive(false);
                    }}
                    onClick={() => placeSentenceToken(item)}
                    className={`ea-tactile font-en px-5 py-3 rounded-xl border-2 border-slate-200 bg-white hover:border-blue-500 text-slate-900 font-bold text-base shadow-sm cursor-grab active:cursor-grabbing ${
                      draggingId === item.id ? 'opacity-50 scale-105 shadow-xl' : ''
                    }`}
                  >
                    {item.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 5. MISSING LETTERS / SPELLING */}
          {currentTask.activity_type === 'missing_letters' && (
            <div className="space-y-6">
              <div className="flex flex-col items-center gap-2">
                <VocabIllustration svgKey={w.svg_key} label={w.english} className="w-28 h-28" />
                <p className="font-he text-xl font-bold text-slate-800">{w.hebrew}</p>
              </div>

              {/* Letter Slots */}
              <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2">
                {w.english
                  .toLowerCase()
                  .split('')
                  .map((char, idx) => {
                    if (char === ' ') return <div key={idx} className="w-4" />;
                    const isMissing = missingIndexes.includes(idx);
                    const filled = filledLetters[idx];
                    return (
                      <div
                        key={idx}
                        className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center font-en text-2xl font-extrabold uppercase ${
                          !isMissing
                            ? 'bg-slate-100 border-slate-200 text-slate-800'
                            : filled
                            ? taskStatus === 'correct'
                              ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                              : 'bg-blue-50 border-blue-500 text-blue-900'
                            : 'bg-white border-dashed border-indigo-400 text-indigo-400'
                        }`}
                      >
                        {isMissing ? filled || '_' : char}
                      </div>
                    );
                  })}
              </div>

              {/* Letter Choice Tiles */}
              <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2.5">
                {letterBank.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={taskStatus === 'correct'}
                    onClick={() => handlePickLetter(item.ch)}
                    className="ea-tactile w-12 h-12 rounded-xl bg-white border-2 border-slate-200 hover:border-blue-500 font-en text-xl font-bold uppercase text-slate-900 shadow-sm cursor-pointer"
                  >
                    {item.ch}
                  </button>
                ))}
                {Object.keys(filledLetters).length > 0 && taskStatus !== 'correct' && (
                  <button
                    type="button"
                    onClick={() => setFilledLetters({})}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>נקה</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 6. MEMORY PAIRS */}
          {currentTask.activity_type === 'memory_pairs' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {memoryCards.map((card) => {
                const isOpen = card.flipped || card.matched;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleMemoryCardClick(card.id)}
                    className={`ea-tactile h-32 rounded-2xl border-2 flex flex-col items-center justify-center p-3 cursor-pointer ${
                      card.matched
                        ? 'bg-emerald-50 border-emerald-400'
                        : isOpen
                        ? 'bg-white border-blue-500 shadow-md'
                        : 'bg-[#1B1F4B] border-indigo-400/40 text-white hover:bg-[#232963]'
                    }`}
                  >
                    {isOpen ? (
                      card.kind === 'art' ? (
                        <VocabIllustration svgKey={card.word.svg_key} label={card.word.english} className="w-20 h-20" />
                      ) : (
                        <div className="text-center">
                          <p className="font-en text-xl font-extrabold text-[#1B1F4B]">{card.word.english}</p>
                          <p className="font-he text-xs text-slate-500 mt-1">{card.word.hebrew}</p>
                        </div>
                      )
                    ) : (
                      <Sparkles className="w-7 h-7 text-amber-300/80" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* 7. SPEAKING ARENA (PRD 2.0 §10.7 + Type fallback) */}
          {currentTask.activity_type === 'speaking_practice' && (
            <div className="flex flex-col items-center space-y-5 py-2">
              <VocabIllustration svgKey={w.svg_key} label={w.english} className="w-28 h-28" />
              <div className="text-center">
                <p className="font-en text-4xl font-extrabold text-[#1B1F4B]">{w.english}</p>
                <p className="font-he text-base text-slate-600 mt-1">
                  {w.hebrew} · <span className="font-metric text-xs">{w.phonetic}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={taskStatus === 'correct'}
                  onClick={handleToggleMic}
                  className={`ea-tactile inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl font-bold text-base shadow-lg cursor-pointer ${
                    isListeningMic
                      ? 'bg-rose-600 text-white'
                      : 'bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-[0_5px_0_0_#115E59]'
                  }`}
                >
                  {isListeningMic ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  <span>{isListeningMic ? 'מקשיב לך עכשיו...' : 'לחץ ודבר באנגלית'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowTypeMode((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  <Keyboard className="w-4 h-4" />
                  <span>{showTypeMode ? 'הסתר הקלדה' : 'הקלד במקום לדבר'}</span>
                </button>
              </div>

              {spokenTranscript && (
                <p className="text-sm text-slate-600">
                  שמעתי: <strong className="font-en text-slate-900">"{spokenTranscript}"</strong>
                </p>
              )}

              {showTypeMode && taskStatus !== 'correct' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = voiceEngine.evaluateSpokenMatch(typedFallback, w.english);
                    if (res.matched) {
                      playPronunciation(w.english, false);
                      handleSuccess(`Awesome! "${w.english}"!`, `מצוין! כתבת נכון את "${w.english}".`);
                    } else {
                      handleGentleRetry(`כמעט! נסו להקליד: ${w.english}`);
                    }
                  }}
                  className="flex items-center gap-2 w-full max-w-sm"
                >
                  <input
                    type="text"
                    dir="ltr"
                    value={typedFallback}
                    onChange={(e) => setTypedFallback(e.target.value)}
                    placeholder={`Type "${w.english}"...`}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white font-en text-base text-slate-900"
                  />
                  <button
                    type="submit"
                    className="ea-tactile px-5 py-2.5 rounded-xl bg-[#2563EB] text-white font-bold text-sm cursor-pointer"
                  >
                    בדוק
                  </button>
                </form>
              )}
            </div>
          )}

          {/* 8. PHONICS & BLENDING LAB */}
          {currentTask.activity_type === 'phonics_lab' && (
            <div className="flex flex-col items-center space-y-6 py-2">
              <VocabIllustration svgKey={w.svg_key} label={w.english} className="w-28 h-28" />
              <p className="text-sm text-slate-600">
                לחצו על כל אות לשמיעת הצליל שלה, ואז על כפתור מיזוג המילה
              </p>
              <div dir="ltr" className="flex flex-wrap items-center justify-center gap-3">
                {w.english.split('').map((ch, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      soundEngine.play('ui_click');
                      playPronunciation(ch, true);
                    }}
                    className="ea-tactile w-16 h-16 rounded-2xl bg-white border-2 border-indigo-200 hover:border-indigo-500 font-en text-3xl font-extrabold text-[#1B1F4B] uppercase shadow-sm cursor-pointer"
                  >
                    {ch}
                  </button>
                ))}
              </div>
              {w.phonics_pattern && (
                <p className="font-metric text-xs text-indigo-700">{w.phonics_pattern}</p>
              )}
              {taskStatus !== 'correct' && (
                <button
                  type="button"
                  onClick={() => {
                    playPronunciation(w.english, false);
                    handleSuccess(`Awesome blending: ${w.english}!`, `מיזוג מושלם! קראת את המילה "${w.english}" (${w.hebrew}).`);
                  }}
                  className="ea-tactile px-7 py-3.5 rounded-2xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold shadow-[0_5px_0_0_#115E59] cursor-pointer"
                >
                  מזג וקרא את המילה: <span className="font-en">{w.english}</span>
                </button>
              )}
            </div>
          )}

          {/* Immediate Positive Feedback Footer with Full Sentence Audio */}
          {taskStatus === 'correct' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-emerald-50 border border-emerald-300 px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-emerald-950">
                    מצוין! <span className="font-en">{w.english}</span> = {w.hebrew}
                  </p>
                  <p className="font-en text-sm font-semibold text-emerald-900 text-left">{w.example_sentence}</p>
                  {showHebrewSupport && (
                    <p className="font-he text-xs text-emerald-800">{w.example_translation}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => playPronunciation(w.example_sentence, false)}
                  className="ea-tactile inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-900 font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>הקרא משפט מלא</span>
                </button>
                <button
                  type="button"
                  onClick={goToNextTask}
                  className="ea-tactile px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-[0_4px_0_0_#065F46] cursor-pointer whitespace-nowrap"
                >
                  {taskIdx + 1 >= tasks.length ? 'סיום המשימה' : 'למשימה הבאה'}
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
