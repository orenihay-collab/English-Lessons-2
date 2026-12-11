import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Gamepad2,
  Mic,
  Rocket,
  RotateCcw,
  Snail,
  Sparkles,
  TrainFront,
  Volume2,
} from 'lucide-react';
import { WORLD_ZONES } from '../data/curriculum';
import { ChildProfile, VocabularyItem, WorldZoneId } from '../types';
import { soundEngine } from '../engines/soundEngine';
import { voiceEngine } from '../engines/voiceEngine';
import { RepeatCheckWidget } from './RepeatCheckWidget';
import { VocabIllustration } from './VocabIllustration';

type ArcadeGameId = 'balloon_pop' | 'sentence_train' | 'voice_mirror' | 'phonics_rocket';

interface GameArcadeProps {
  profile: ChildProfile;
  vocabulary: VocabularyItem[];
  onRecordArcadeResult: (word: VocabularyItem, isCorrect: boolean, promptText: string) => void;
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const BALLOON_COLORS = [
  { bg: 'from-sky-400 to-blue-600', tail: '#2563EB' },
  { bg: 'from-emerald-400 to-teal-600', tail: '#0D9488' },
  { bg: 'from-amber-400 to-orange-500', tail: '#D97706' },
  { bg: 'from-indigo-400 to-violet-600', tail: '#4F46E5' },
];

export const GameArcade: React.FC<GameArcadeProps> = ({
  profile,
  vocabulary,
  onRecordArcadeResult,
}) => {
  const [selectedWorld, setSelectedWorld] = useState<'all' | WorldZoneId>('all');
  const [activeGame, setActiveGame] = useState<ArcadeGameId | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [round, setRound] = useState(1);

  const pool = useMemo(() => {
    const active = vocabulary.filter((v) => v.active);
    if (selectedWorld === 'all') return active;
    const worldFiltered = active.filter((v) => v.world_id === selectedWorld);
    return worldFiltered.length >= 6 ? worldFiltered : active;
  }, [vocabulary, selectedWorld]);

  // Shared game round deck
  const [deck, setDeck] = useState<VocabularyItem[]>([]);
  const [deckIdx, setDeckIdx] = useState(0);

  // Game 1: Balloon Pop Audio Blitz
  const [balloonOptions, setBalloonOptions] = useState<VocabularyItem[]>([]);
  const [poppedWrongId, setPoppedWrongId] = useState<string | null>(null);
  const [roundCleared, setRoundCleared] = useState(false);

  // Game 2: Sentence Train Express
  const [trainPlaced, setTrainPlaced] = useState<string[]>([]);
  const [trainPool, setTrainPool] = useState<{ id: string; text: string }[]>([]);
  const [trainFeedback, setTrainFeedback] = useState<'idle' | 'ok' | 'retry'>('idle');

  // Game 4: Phonics Rocket Launch
  const [rocketFuel, setRocketFuel] = useState(0);
  const [rocketChoices, setRocketChoices] = useState<string[]>([]);
  const [rocketFeedback, setRocketFeedback] = useState<'idle' | 'ok' | 'retry'>('idle');
  const [rocketLaunched, setRocketLaunched] = useState(false);

  const currentWord = deck[deckIdx % Math.max(1, deck.length)] || pool[0];

  const startGame = (gameId: ArcadeGameId) => {
    soundEngine.play('ui_open');
    const freshDeck = shuffleArr(pool).slice(0, 12);
    setDeck(freshDeck);
    setDeckIdx(0);
    setScore(0);
    setStreak(0);
    setRound(1);
    setRocketFuel(0);
    setRocketLaunched(false);
    setActiveGame(gameId);
  };

  // Setup per-round state whenever activeGame or deckIdx changes
  useEffect(() => {
    if (!activeGame || !currentWord) return;
    setRoundCleared(false);
    setPoppedWrongId(null);
    setTrainFeedback('idle');
    setRocketFeedback('idle');

    if (activeGame === 'balloon_pop') {
      const distractors = shuffleArr(
        pool.filter((w) => w.word_id !== currentWord.word_id && w.english !== currentWord.english)
      ).slice(0, 3);
      setBalloonOptions(shuffleArr([currentWord, ...distractors]));
      setTimeout(() => voiceEngine.speak(currentWord.english, 'en'), 240);
    } else if (activeGame === 'sentence_train') {
      const tokens = currentWord.example_sentence.replace(/[.!?]/g, '').split(/\s+/).filter(Boolean);
      setTrainPool(
        shuffleArr(tokens.map((text, idx) => ({ id: `${deckIdx}_${idx}_${text}`, text })))
      );
      setTrainPlaced([]);
      setTimeout(() => voiceEngine.speak(currentWord.example_sentence, 'en', { slow: true }), 260);
    } else if (activeGame === 'voice_mirror') {
      const target = round % 2 === 0 ? currentWord.example_sentence : currentWord.english;
      setTimeout(() => voiceEngine.speak(target, 'en'), 260);
    } else if (activeGame === 'phonics_rocket') {
      const clean = currentWord.english.toLowerCase();
      const correctStart = clean.slice(0, clean.length >= 4 && ['sh', 'ch', 'th', 'st', 'tr', 'pl', 'br', 'fl', 'gr'].includes(clean.slice(0, 2)) ? 2 : 1);
      const candidates = ['a', 'b', 'c', 'd', 'f', 'g', 'h', 'l', 'm', 'p', 'r', 's', 't', 'w', 'sh', 'ch', 'th', 'st', 'tr', 'br'];
      const distractors = shuffleArr(
        candidates.filter((c) => c !== correctStart && c.length === correctStart.length)
      ).slice(0, 3);
      setRocketChoices(shuffleArr([correctStart, ...distractors]));
      setTimeout(() => voiceEngine.speak(currentWord.english, 'en'), 240);
    }
  }, [activeGame, deckIdx, currentWord?.word_id]);

  const advanceRound = () => {
    soundEngine.play('ui_click');
    setRound((r) => r + 1);
    setDeckIdx((i) => i + 1);
  };

  if (!activeGame) {
    const games: {
      id: ArcadeGameId;
      titleHe: string;
      titleEn: string;
      descHe: string;
      accent: string;
      icon: React.ElementType;
    }[] = [
      {
        id: 'balloon_pop',
        titleHe: 'פיצוץ בלוני השמע',
        titleEn: 'Balloon Pop Audio Blitz',
        descHe: 'הקשיבו למילה באנגלית ופוצצו את הבלון המרחף הנכון לפני שהוא בורח למעלה!',
        accent: 'from-sky-500/25 to-blue-600/15 border-sky-400/35',
        icon: Gamepad2,
      },
      {
        id: 'sentence_train',
        titleHe: 'רכבת המשפטים האקספרס',
        titleEn: 'Sentence Train Express',
        descHe: 'חברו קרונות מילים בסדר הנכון באנגלית והקשיבו לרכבת מקריאה את כל המשפט!',
        accent: 'from-amber-500/25 to-orange-600/15 border-amber-400/35',
        icon: TrainFront,
      },
      {
        id: 'voice_mirror',
        titleHe: 'מראת הקול · מאמן מבטא עברי',
        titleEn: 'Voice Mirror Coach',
        descHe: 'שמעו מילים ומשפטים מלאים, חזרו בקול וקבלו ציון מדויק + טיפים מותאמים למבטא עברי!',
        accent: 'from-teal-500/25 to-emerald-600/15 border-teal-400/35',
        icon: Mic,
      },
      {
        id: 'phonics_rocket',
        titleHe: 'שיגור רקטת הצלילים',
        titleEn: 'Phonics Rocket Launch',
        descHe: 'זהו את צלילי הפתיחה והצירופים (sh, ch, th) כדי לתדלק ולשגר את הרקטה לחלל!',
        accent: 'from-indigo-500/25 to-violet-600/15 border-indigo-400/35',
        icon: Rocket,
      },
    ];

    return (
      <div className="space-y-6">
        {/* World Scope Selector so every world plays completely different words! */}
        <div className="rounded-2xl bg-[#131B3A] border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-sky-300">
              בחרו מאיזה עולם לשלוף מילים למשחקי הארקייד ({pool.length} מילים זמינות):
            </p>
            <span className="text-[11px] text-slate-400">בכל משחק מתערבב בנק חדש — אפס חזרות!</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.play('ui_click');
                setSelectedWorld('all');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                selectedWorld === 'all'
                  ? 'bg-white text-[#0A1026] border-white'
                  : 'bg-[#0A1026] text-slate-300 border-white/10 hover:border-white/30'
              }`}
            >
              כל 6 העולמות ({vocabulary.filter((v) => v.active).length})
            </button>
            {WORLD_ZONES.map((z) => {
              const cnt = vocabulary.filter((v) => v.active && v.world_id === z.id).length;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    soundEngine.play('ui_click');
                    setSelectedWorld(z.id);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                    selectedWorld === z.id
                      ? 'bg-[#2563EB] text-white border-sky-400'
                      : 'bg-[#0A1026] text-slate-300 border-white/10 hover:border-white/30'
                  }`}
                >
                  {z.name_he} ({cnt})
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Animated Arcade Game Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {games.map((g) => {
            const Icon = g.icon;
            return (
              <motion.div
                key={g.id}
                whileHover={{ y: -4 }}
                className={`rounded-3xl bg-gradient-to-br ${g.accent} border p-6 flex flex-col justify-between gap-5 shadow-xl`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="font-en text-xs font-bold uppercase tracking-wider text-slate-300">
                      {g.titleEn}
                    </p>
                    <h3 className="text-xl font-extrabold text-white">{g.titleHe}</h3>
                    <p className="text-sm text-slate-200/90 leading-relaxed">{g.descHe}</p>
                  </div>
                  <div className="w-13 h-13 rounded-2xl bg-[#0A1026]/70 border border-white/15 flex items-center justify-center shrink-0 text-white">
                    <Icon className="w-7 h-7" />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => startGame(g.id)}
                  className="ea-tactile w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm cursor-pointer shadow-[0_4px_0_0_#1E3A8A]"
                >
                  שחק עכשיו
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // ACTIVE GAME STAGE HEADER
  const targetTokens = currentWord.example_sentence.replace(/[.!?]/g, '').split(/\s+/).filter(Boolean);
  const cleanWord = currentWord.english.toLowerCase();
  const phonicsPrefixLen =
    cleanWord.length >= 4 && ['sh', 'ch', 'th', 'st', 'tr', 'pl', 'br', 'fl', 'gr'].includes(cleanWord.slice(0, 2))
      ? 2
      : 1;
  const phonicsCorrect = cleanWord.slice(0, phonicsPrefixLen);
  const phonicsRest = cleanWord.slice(phonicsPrefixLen);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Arcade Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#131B3A] border border-white/12 px-4 py-3">
        <button
          type="button"
          onClick={() => {
            voiceEngine.stop();
            soundEngine.play('ui_close');
            setActiveGame(null);
          }}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-200 hover:text-white cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>חזרה לארקייד</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-bold">
          <span className="text-sky-300 font-metric">סיבוב {round}</span>
          <span className="inline-flex items-center gap-1 text-amber-300 font-metric">
            <Flame className="w-4 h-4" />
            רצף {streak}
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-300 font-metric">
            <Sparkles className="w-4 h-4" />
            +{score} XP
          </span>
        </div>
      </div>

      {/* GAME 1: BALLOON POP AUDIO BLITZ */}
      {activeGame === 'balloon_pop' && (
        <div className="rounded-3xl bg-gradient-to-b from-[#0E1E4A] via-[#13295E] to-[#0B1433] border border-sky-400/25 p-6 sm:p-8 space-y-6 shadow-2xl overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-en text-xs font-bold text-sky-300 uppercase">Balloon Pop Audio Blitz</p>
              <h2 className="text-2xl font-extrabold text-white mt-0.5">
                הקשיבו ופוצצו את הבלון הנכון!
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => voiceEngine.speak(currentWord.english, 'en')}
                className="ea-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>השמע מילה</span>
              </button>
              <button
                type="button"
                onClick={() => voiceEngine.speak(currentWord.english, 'en', { slow: true })}
                className="ea-tactile inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
              >
                <Snail className="w-4 h-4" />
                <span>לאט</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 py-6">
            {balloonOptions.map((opt, idx) => {
              const color = BALLOON_COLORS[idx % BALLOON_COLORS.length];
              const isTarget = opt.word_id === currentWord.word_id;
              const isPoppedSuccess = roundCleared && isTarget;
              const isWrong = poppedWrongId === opt.word_id;

              return (
                <motion.button
                  key={`${round}_${opt.word_id}`}
                  type="button"
                  disabled={roundCleared}
                  animate={
                    isPoppedSuccess
                      ? { scale: [1, 1.25, 0.92], opacity: 1 }
                      : isWrong
                      ? { x: [0, -8, 8, -5, 0] }
                      : { y: [0, -10 - (idx % 2) * 5, 0] }
                  }
                  transition={
                    isPoppedSuccess || isWrong
                      ? { duration: 0.35 }
                      : { duration: 2.6 + idx * 0.35, repeat: Infinity, ease: 'easeInOut' }
                  }
                  onClick={() => {
                    if (isTarget) {
                      soundEngine.play('answer_correct', 'great');
                      setRoundCleared(true);
                      setScore((s) => s + 15);
                      setStreak((st) => st + 1);
                      onRecordArcadeResult(currentWord, true, `Balloon Pop: ${currentWord.english}`);
                      voiceEngine.speak(currentWord.example_sentence, 'en');
                    } else {
                      soundEngine.play('answer_wrong');
                      setPoppedWrongId(opt.word_id);
                      setStreak(0);
                      onRecordArcadeResult(currentWord, false, `Balloon Pop: ${currentWord.english}`);
                      voiceEngine.speak(currentWord.english, 'en', { slow: true });
                    }
                  }}
                  className="flex flex-col items-center cursor-pointer group focus:outline-none"
                >
                  <div
                    className={`relative w-32 h-36 sm:w-36 sm:h-40 rounded-[50%_50%_46%_46%] bg-gradient-to-b ${color.bg} shadow-xl border-2 ${
                      isPoppedSuccess
                        ? 'border-emerald-200 ring-4 ring-emerald-400/50'
                        : 'border-white/30 group-hover:scale-105'
                    } flex flex-col items-center justify-center p-3 transition-transform`}
                  >
                    <div className="w-14 h-14 rounded-full bg-white/95 flex items-center justify-center p-1.5 shadow-inner">
                      <VocabIllustration svgKey={opt.svg_key} label={opt.english} className="w-11 h-11" />
                    </div>
                    <span className="font-en font-extrabold text-white text-base mt-1.5 drop-shadow">
                      {opt.english}
                    </span>
                    <span className="font-he text-[11px] text-white/90">{opt.hebrew}</span>
                  </div>
                  {/* Balloon String */}
                  <div className="w-0.5 h-8 bg-white/35" />
                </motion.button>
              );
            })}
          </div>

          {roundCleared && (
            <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/50 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0" />
                <div>
                  <p className="font-en font-bold text-white text-left">{currentWord.example_sentence}</p>
                  <p className="font-he text-sm text-emerald-100">{currentWord.example_translation}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={advanceRound}
                className="ea-tactile px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0A1026] font-extrabold text-sm cursor-pointer whitespace-nowrap"
              >
                לבלון הבא
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME 2: SENTENCE TRAIN EXPRESS */}
      {activeGame === 'sentence_train' && (
        <div className="rounded-3xl bg-[#FAF9F6] text-[#0F172A] border border-slate-200 p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shrink-0">
                <TrainFront className="w-8 h-8" />
              </div>
              <div>
                <p className="text-xs font-bold text-amber-700">חברו את קרונות הרכבת לפי הסדר הנכון באנגלית</p>
                <h2 className="font-he text-xl font-extrabold text-[#1B1F4B]">{currentWord.example_translation}</h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => voiceEngine.speak(currentWord.example_sentence, 'en', { slow: true })}
              className="ea-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              <span>שמע את המשפט</span>
            </button>
          </div>

          {/* Animated Train Track & Coupled Cars (LTR) */}
          <div dir="ltr" className="rounded-2xl bg-sky-50 border-2 border-dashed border-sky-300 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2 min-h-[68px]">
              {/* Locomotive */}
              <motion.div
                animate={trainFeedback === 'ok' ? { x: [0, 14, 0] } : undefined}
                transition={{ duration: 0.6 }}
                className="px-4 py-3 rounded-xl bg-[#1B1F4B] text-amber-300 font-en font-extrabold text-sm flex items-center gap-2 shadow-md"
              >
                <TrainFront className="w-5 h-5" />
                <span>ENGINE</span>
              </motion.div>

              {trainPlaced.map((tok, idx) => (
                <motion.button
                  key={`${tok}_${idx}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  type="button"
                  disabled={trainFeedback === 'ok'}
                  onClick={() => {
                    soundEngine.play('ui_click');
                    setTrainPlaced((prev) => prev.filter((_, i) => i !== idx));
                    setTrainPool((prev) => [...prev, { id: `ret_${Date.now()}_${idx}`, text: tok }]);
                    setTrainFeedback('idle');
                  }}
                  className="ea-tactile px-4 py-3 rounded-xl bg-amber-500 text-white font-en font-extrabold text-base shadow cursor-pointer border-b-4 border-amber-700"
                >
                  {tok}
                </motion.button>
              ))}
            </div>
            {/* Steel Rail */}
            <div className="h-2 rounded-full bg-slate-300/80" />
          </div>

          {/* Available Train Cars */}
          <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2.5">
            {trainPool.map((car) => (
              <button
                key={car.id}
                type="button"
                onClick={() => {
                  soundEngine.play('drag_drop');
                  const nextPlaced = [...trainPlaced, car.text];
                  const nextPool = trainPool.filter((p) => p.id !== car.id);
                  setTrainPlaced(nextPlaced);
                  setTrainPool(nextPool);
                  if (nextPlaced.length === targetTokens.length) {
                    if (nextPlaced.join(' ').toLowerCase() === targetTokens.join(' ').toLowerCase()) {
                      soundEngine.play('answer_correct', 'great');
                      setTrainFeedback('ok');
                      setScore((s) => s + 20);
                      setStreak((st) => st + 1);
                      voiceEngine.speak(currentWord.example_sentence, 'en');
                      onRecordArcadeResult(currentWord, true, `Sentence Train: ${currentWord.example_sentence}`);
                    } else {
                      soundEngine.play('answer_wrong');
                      setTrainFeedback('retry');
                      setStreak(0);
                      onRecordArcadeResult(currentWord, false, `Sentence Train: ${currentWord.example_sentence}`);
                    }
                  }
                }}
                className="ea-tactile px-4 py-2.5 rounded-xl bg-white border-2 border-slate-300 hover:border-blue-500 font-en font-bold text-slate-900 shadow-sm cursor-pointer"
              >
                {car.text}
              </button>
            ))}
          </div>

          {trainFeedback === 'retry' && (
            <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 flex items-center justify-between text-sm text-amber-900">
              <span>כמעט! לחצו על קרון ברכבת כדי להחזיר אותו או נקו ונסו שוב.</span>
              <button
                type="button"
                onClick={() => {
                  setTrainPool(shuffleArr(targetTokens.map((text, idx) => ({ id: `rst_${idx}_${text}`, text }))));
                  setTrainPlaced([]);
                  setTrainFeedback('idle');
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-200 font-bold text-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>סדר מחדש</span>
              </button>
            </div>
          )}

          {trainFeedback === 'ok' && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-en font-extrabold text-emerald-950 text-left">
                  All aboard! "{currentWord.example_sentence}"
                </p>
                <p className="font-he text-xs text-emerald-800 mt-0.5">רכבת המשפטים יצאה לדרך (+20 XP)</p>
              </div>
              <button
                type="button"
                onClick={advanceRound}
                className="ea-tactile px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                לרכבת הבאה
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME 3: VOICE MIRROR — HEBREW-ACCENT COACH */}
      {activeGame === 'voice_mirror' && (
        <div className="rounded-3xl bg-[#FAF9F6] text-[#0F172A] border border-slate-200 p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="w-24 h-24 rounded-2xl bg-white border border-slate-200 flex items-center justify-center p-2 shrink-0 shadow-sm">
              <VocabIllustration svgKey={currentWord.svg_key} label={currentWord.english} className="w-20 h-20" />
            </div>
            <div className="space-y-1 text-center sm:text-right">
              <p className="text-xs font-bold text-teal-700">
                מראת הקול · אימון דיבור והגייה קשוב למבטא עברי ({round % 2 === 0 ? 'אתגר משפט מלא' : 'אתגר מילה'})
              </p>
              <h2 className="text-2xl font-extrabold text-[#1B1F4B]">
                {round % 2 === 0 ? currentWord.example_translation : currentWord.hebrew}
              </h2>
              <p className="text-xs text-slate-500">
                {voiceEngine.getHebrewPronunciationTip(
                  round % 2 === 0 ? currentWord.example_sentence : currentWord.english
                )}
              </p>
            </div>
          </div>

          <RepeatCheckWidget
            targetText={round % 2 === 0 ? currentWord.example_sentence : currentWord.english}
            hebrewHint={round % 2 === 0 ? currentWord.example_translation : `${currentWord.hebrew} (${currentWord.phonetic})`}
            childName={profile.name}
            modeLabel="שמעו את הקריינות, חזרו בקול ובדקו את ההגייה!"
            onVerified={(sc) => {
              if (!roundCleared) {
                setRoundCleared(true);
                setScore((s) => s + (sc >= 85 ? 25 : 15));
                setStreak((st) => st + 1);
                onRecordArcadeResult(
                  currentWord,
                  true,
                  `Voice Mirror (${sc}%): ${round % 2 === 0 ? currentWord.example_sentence : currentWord.english}`
                );
              }
            }}
          />

          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={advanceRound}
              className="ea-tactile px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
            >
              דלג לאתגר הבא
            </button>
            {roundCleared && (
              <button
                type="button"
                onClick={advanceRound}
                className="ea-tactile px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm cursor-pointer"
              >
                מצוין! לאתגר הדיבור הבא
              </button>
            )}
          </div>
        </div>
      )}

      {/* GAME 4: PHONICS ROCKET LAUNCH */}
      {activeGame === 'phonics_rocket' && (
        <div className="rounded-3xl bg-gradient-to-b from-[#0C1232] via-[#131B4A] to-[#0A1026] border border-indigo-400/30 p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Animated SVG Rocket Pad */}
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#080D22]/80 border border-white/10 p-6 space-y-4">
              <motion.div
                animate={
                  rocketLaunched
                    ? { y: -65, scale: 1.08 }
                    : rocketFeedback === 'ok'
                    ? { y: [0, -10, 0] }
                    : { y: [0, -4, 0] }
                }
                transition={{ duration: rocketLaunched ? 0.9 : 2, repeat: rocketLaunched ? 0 : Infinity }}
                className="relative"
              >
                <svg viewBox="0 0 100 120" className="w-28 h-32">
                  <path d="M50 10 C68 30 72 60 68 86 L32 86 C28 60 32 30 50 10 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
                  <path d="M50 10 C58 20 63 32 65 40 L35 40 C37 32 42 20 50 10 Z" fill="#EF4444" />
                  <circle cx="50" cy="56" r="11" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="3" />
                  <path d="M32 70 L16 92 L32 86 Z" fill="#2563EB" />
                  <path d="M68 70 L84 92 L68 86 Z" fill="#2563EB" />
                  <path
                    d={rocketFuel > 0 ? 'M40 88 Q50 118 60 88 Z' : 'M44 88 Q50 98 56 88 Z'}
                    fill={rocketFuel >= 75 ? '#F59E0B' : '#38BDF8'}
                  />
                </svg>
              </motion.div>

              <div className="w-full space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-sky-300 font-bold">דלק לשיגור</span>
                  <span className="font-metric font-extrabold text-amber-300">{rocketFuel}%</span>
                </div>
                <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                  <div
                    style={{ width: `${rocketFuel}%` }}
                    className="h-full rounded-full bg-gradient-to-l from-amber-400 via-orange-500 to-rose-500 transition-all duration-300"
                  />
                </div>
              </div>
            </div>

            {/* Phonics Challenge Column */}
            <div className="md:col-span-2 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-indigo-300">שיגור רקטת הצלילים · Phonics Rocket</p>
                  <h2 className="text-xl font-extrabold text-white mt-0.5">
                    איזה צליל פותח את המילה "{currentWord.hebrew}"?
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => voiceEngine.speak(currentWord.english, 'en', { slow: true })}
                  className="ea-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>שמע מילה</span>
                </button>
              </div>

              <div dir="ltr" className="rounded-2xl bg-[#0A1026] border border-white/12 p-6 text-center">
                <span className="font-en text-4xl sm:text-5xl font-extrabold tracking-widest">
                  <span className={rocketFeedback === 'ok' ? 'text-emerald-400' : 'text-amber-300'}>
                    {rocketFeedback === 'ok' ? phonicsCorrect : '_'.repeat(phonicsPrefixLen)}
                  </span>
                  <span className="text-white">{phonicsRest}</span>
                </span>
              </div>

              <div dir="ltr" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {rocketChoices.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    disabled={rocketFeedback === 'ok'}
                    onClick={() => {
                      if (ch === phonicsCorrect) {
                        const nextFuel = Math.min(100, rocketFuel + 25);
                        setRocketFuel(nextFuel);
                        setRocketFeedback('ok');
                        setScore((s) => s + 15);
                        setStreak((st) => st + 1);
                        if (nextFuel >= 100) {
                          setRocketLaunched(true);
                          soundEngine.play('lesson_complete', 'major');
                        } else {
                          soundEngine.play('answer_correct', 'great');
                        }
                        voiceEngine.speak(currentWord.english, 'en');
                        onRecordArcadeResult(currentWord, true, `Phonics Rocket: ${currentWord.english}`);
                      } else {
                        soundEngine.play('answer_wrong');
                        setRocketFeedback('retry');
                        setStreak(0);
                        voiceEngine.speak(currentWord.english, 'en', { slow: true });
                        onRecordArcadeResult(currentWord, false, `Phonics Rocket: ${currentWord.english}`);
                      }
                    }}
                    className="ea-tactile py-4 rounded-2xl bg-[#1C2754] hover:bg-[#2563EB] border border-white/15 text-white font-en text-2xl font-extrabold uppercase cursor-pointer"
                  >
                    {ch}
                  </button>
                ))}
              </div>

              {rocketFeedback === 'retry' && (
                <p className="text-xs text-amber-300">
                  כמעט! הקשיבו לצליל הראשון של המילה "{currentWord.hebrew}" ונסו שוב.
                </p>
              )}

              {rocketFeedback === 'ok' && (
                <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/50 p-4 flex items-center justify-between gap-4">
                  <p className="text-sm font-bold text-emerald-100">
                    {rocketLaunched
                      ? 'שיגור מושלם לחלל! כל הכבוד (+15 XP)!'
                      : `מדויק! "${currentWord.english}" — עוד ${100 - rocketFuel}% דלק לשיגור!`}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (rocketLaunched) {
                        setRocketFuel(0);
                        setRocketLaunched(false);
                      }
                      advanceRound();
                    }}
                    className="ea-tactile px-5 py-2 rounded-xl bg-emerald-500 text-[#0A1026] font-extrabold text-xs cursor-pointer whitespace-nowrap"
                  >
                    {rocketLaunched ? 'שגר משימה חדשה' : 'למילה הבאה'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
