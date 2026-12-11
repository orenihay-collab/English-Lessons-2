import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Compass, Volume2, CheckCircle2, ArrowRight, MessageCircle, Gamepad2 } from 'lucide-react';
import { INTERACTIVE_STORIES, REAL_LIFE_SIMULATIONS } from '../data/curriculum';
import { ChildProfile, InteractiveStory, RealLifeSimulation, VocabularyItem } from '../types';
import { soundEngine } from '../engines/soundEngine';
import { voiceEngine } from '../engines/voiceEngine';
import { RepeatCheckWidget } from './RepeatCheckWidget';
import { GameArcade } from './GameArcade';

interface AdventureHubProps {
  profile: ChildProfile;
  vocabulary: VocabularyItem[];
  completedStories: string[];
  completedSimulations: string[];
  onCompleteStory: (storyId: string, wordIds: string[]) => void;
  onCompleteSimulation: (simId: string, wordIds: string[]) => void;
  onRecordArcadeResult: (word: VocabularyItem, isCorrect: boolean, promptText: string) => void;
}

export const AdventureHub: React.FC<AdventureHubProps> = ({
  profile,
  vocabulary,
  completedStories,
  completedSimulations,
  onCompleteStory,
  onCompleteSimulation,
  onRecordArcadeResult,
}) => {
  const [section, setSection] = useState<'arcade' | 'simulations' | 'stories'>('arcade');
  const [activeStory, setActiveStory] = useState<InteractiveStory | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [selectedStoryChoice, setSelectedStoryChoice] = useState<string | null>(null);
  const [compAnswered, setCompAnswered] = useState<boolean | null>(null);
  const [inspectedWord, setInspectedWord] = useState<VocabularyItem | null>(null);

  const [activeSim, setActiveSim] = useState<RealLifeSimulation | null>(null);
  const [simStepIdx, setSimStepIdx] = useState(0);
  const [simFeedback, setSimFeedback] = useState<{ ok: boolean; en: string; he: string } | null>(null);

  const vocabById = new Map(vocabulary.map((v) => [v.word_id, v]));

  // ACTIVE INTERACTIVE STORY VIEW (PRD 2.0 §10.8)
  if (activeStory) {
    const scene = activeStory.scenes[sceneIdx];
    const highlightedItems = scene.highlighted_words
      .map((id) => vocabById.get(id))
      .filter((x): x is VocabularyItem => Boolean(x));

    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              voiceEngine.stop();
              setActiveStory(null);
              setSceneIdx(0);
              setSelectedStoryChoice(null);
              setCompAnswered(null);
              setInspectedWord(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה להרפתקאות</span>
          </button>
          <span className="font-metric text-xs text-slate-400">
            סצנה {sceneIdx + 1} / {activeStory.scenes.length}
          </span>
        </div>

        <div className="rounded-3xl overflow-hidden bg-[#FAF9F6] text-[#0F172A] border border-slate-200 shadow-2xl">
          <div className="relative h-56 sm:h-72 overflow-hidden">
            <img
              src={activeStory.cover_image}
              alt={activeStory.title_en}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1026]/90 via-[#0A1026]/20 to-transparent" />
            <div className="absolute bottom-4 inset-x-5 flex items-end justify-between gap-4">
              <div>
                <p className="font-en text-xs font-semibold text-amber-300">{activeStory.title_en}</p>
                <h2 className="text-xl sm:text-2xl font-bold text-white">{activeStory.title_he}</h2>
              </div>
              <button
                type="button"
                onClick={() => voiceEngine.speak(scene.english_text, 'en')}
                className="ea-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/95 text-[#1B1F4B] font-bold text-xs shadow-lg cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>הקרא סצנה</span>
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <RepeatCheckWidget
              targetText={scene.english_text}
              hebrewHint={profile.language_mode !== 'english_only' ? scene.hebrew_text : undefined}
              childName={profile.name}
              modeLabel="קריינות מלאה של הסצנה · אפשר גם לקרוא בקול ולבדוק!"
            />

            {/* Interactive Highlighted Vocabulary Explorer */}
            {highlightedItems.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500">
                  לחצו על מילה מהסיפור כדי לשמוע ולראות פירוש:
                </p>
                <div className="flex flex-wrap gap-2">
                  {highlightedItems.map((item) => (
                    <button
                      key={item.word_id}
                      type="button"
                      onClick={() => {
                        soundEngine.play('word_reveal');
                        voiceEngine.speak(item.english, 'en');
                        setInspectedWord(item);
                      }}
                      className="ea-tactile font-en px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 font-bold text-sm cursor-pointer"
                    >
                      {item.english}
                    </button>
                  ))}
                </div>
                {inspectedWord && (
                  <div className="rounded-xl bg-white border border-indigo-200 px-4 py-2.5 text-sm flex items-center justify-between">
                    <span>
                      <strong className="font-en text-indigo-900">{inspectedWord.english}</strong> ({inspectedWord.phonetic}) —{' '}
                      <strong className="font-he">{inspectedWord.hebrew}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => voiceEngine.speak(inspectedWord.english, 'en', { slow: true })}
                      className="text-xs text-blue-600 font-semibold cursor-pointer"
                    >
                      השמע לאט
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Branching Story Choice */}
            {scene.choices && (
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">
                  {scene.choice_prompt_he} · <span className="font-en text-indigo-700">{scene.choice_prompt_en}</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {scene.choices.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        soundEngine.play('answer_correct', 'small');
                        setSelectedStoryChoice(ch.id);
                        voiceEngine.speak(ch.reaction_en, 'en');
                      }}
                      className={`ea-tactile text-right rounded-2xl border-2 p-4 cursor-pointer ${
                        selectedStoryChoice === ch.id
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-slate-200 bg-white hover:border-blue-400'
                      }`}
                    >
                      <p className="font-en font-bold text-[#1B1F4B] text-left">{ch.label_en}</p>
                      <p className="font-he text-sm text-slate-600 mt-1">{ch.label_he}</p>
                    </button>
                  ))}
                </div>
                {selectedStoryChoice && (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <p className="font-en font-bold text-emerald-950 text-left">
                        {scene.choices.find((c) => c.id === selectedStoryChoice)?.reaction_en}
                      </p>
                      <p className="font-he text-sm text-emerald-800 mt-0.5">
                        {scene.choices.find((c) => c.id === selectedStoryChoice)?.reaction_he}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('ui_click');
                        setSceneIdx((i) => i + 1);
                        setSelectedStoryChoice(null);
                      }}
                      className="ea-tactile px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm whitespace-nowrap cursor-pointer"
                    >
                      להמשך הסיפור
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Comprehension Question */}
            {scene.comprehension && (
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">
                  {scene.comprehension.question_he} ·{' '}
                  <span className="font-en text-indigo-700">{scene.comprehension.question_en}</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {scene.comprehension.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (opt.is_correct) {
                          soundEngine.play('lesson_complete', 'major');
                          setCompAnswered(true);
                          onCompleteStory(activeStory.story_id, activeStory.target_words);
                        } else {
                          soundEngine.play('answer_wrong');
                          setCompAnswered(false);
                        }
                      }}
                      className="ea-tactile rounded-2xl border-2 border-slate-200 bg-white hover:border-blue-500 p-4 text-center cursor-pointer"
                    >
                      <p className="font-en font-bold text-slate-900">{opt.label_en}</p>
                      <p className="font-he text-xs text-slate-500 mt-1">{opt.label_he}</p>
                    </button>
                  ))}
                </div>
                {compAnswered === false && (
                  <p className="text-sm text-amber-800 bg-amber-50 rounded-xl px-4 py-2.5">
                    כמעט! הקשיבו שוב לסצנה ונסו תשובה אחרת.
                  </p>
                )}
                {compAnswered === true && (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                      <span className="font-bold text-emerald-950">
                        אלופים! סיימתם את הסיפור וזכיתם ב-+40 XP!
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStory(null);
                        setSceneIdx(0);
                        setCompAnswered(null);
                      }}
                      className="ea-tactile px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm cursor-pointer"
                    >
                      חזרה להרפתקאות
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE REAL-LIFE ENGLISH SIMULATION (PRD 1.0 §3.4 & §8.2)
  if (activeSim) {
    const step = activeSim.steps[simStepIdx];
    const isLast = simStepIdx + 1 >= activeSim.steps.length;

    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              voiceEngine.stop();
              setActiveSim(null);
              setSimStepIdx(0);
              setSimFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה לסימולציות</span>
          </button>
          <span className="font-metric text-xs text-slate-400">
            שלב {simStepIdx + 1} / {activeSim.steps.length}
          </span>
        </div>

        <div className="rounded-3xl overflow-hidden bg-[#FAF9F6] text-[#0F172A] border border-slate-200 shadow-2xl">
          <div className="relative h-52 sm:h-64 overflow-hidden">
            <img
              src={activeSim.scene_image}
              alt={activeSim.title_en}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1026]/90 via-[#0A1026]/30 to-transparent" />
            <div className="absolute bottom-4 inset-x-5 flex items-end justify-between">
              <div>
                <p className="font-en text-xs font-semibold text-teal-300">{activeSim.location_en}</p>
                <h2 className="text-xl sm:text-2xl font-bold text-white">{activeSim.title_he}</h2>
              </div>
              <button
                type="button"
                onClick={() => voiceEngine.speak(step.npc_line_en, 'en')}
                className="ea-tactile inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 text-[#1B1F4B] font-bold text-xs cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>השמע שוב</span>
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* NPC Dialogue Card with Full Sentence Narration & Repeat Practice */}
            <RepeatCheckWidget
              targetText={step.npc_line_en}
              hebrewHint={profile.language_mode !== 'english_only' ? step.npc_line_he : undefined}
              childName={profile.name}
              modeLabel={`${step.npc_name} (${step.npc_role_he}) · המשימה שלך: ${step.objective_he}`}
            />

            {/* Child Active Reply Choices */}
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-700">איך תענו באנגלית?</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {step.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(simFeedback?.ok)}
                    onClick={() => {
                      voiceEngine.speak(opt.reply_en, 'en');
                      if (opt.is_best) {
                        soundEngine.play(isLast ? 'lesson_complete' : 'answer_correct', isLast ? 'major' : 'great');
                        setSimFeedback({ ok: true, en: opt.feedback_en, he: opt.feedback_he });
                        if (isLast) {
                          onCompleteSimulation(activeSim.sim_id, activeSim.essential_words);
                        }
                      } else {
                        soundEngine.play('answer_wrong');
                        setSimFeedback({ ok: false, en: opt.feedback_en, he: opt.feedback_he });
                      }
                    }}
                    className="ea-tactile rounded-2xl border-2 border-slate-200 bg-white hover:border-teal-500 p-4 text-right cursor-pointer"
                  >
                    <p className="font-en text-base font-bold text-slate-900 text-left">{opt.reply_en}</p>
                    {profile.language_mode !== 'english_only' && (
                      <p className="font-he text-xs text-slate-500 mt-1">{opt.reply_he}</p>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {simFeedback && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl border p-4 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                  simFeedback.ok
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <div>
                  <p className="font-en font-bold text-left">{simFeedback.en}</p>
                  <p className="font-he text-sm mt-0.5">{simFeedback.he}</p>
                </div>
                {simFeedback.ok && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('ui_click');
                      if (isLast) {
                        setActiveSim(null);
                        setSimStepIdx(0);
                        setSimFeedback(null);
                      } else {
                        const nextStep = activeSim.steps[simStepIdx + 1];
                        setSimStepIdx((i) => i + 1);
                        setSimFeedback(null);
                        voiceEngine.speak(nextStep.npc_line_en, 'en');
                      }
                    }}
                    className="ea-tactile px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm whitespace-nowrap cursor-pointer"
                  >
                    {isLast ? 'סיום הסימולציה (+50 XP)' : 'המשך בשיחה'}
                  </button>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-300">Arcade & Real-Life English · משחקים, שיחות אמיתיות וסיפורים</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            ארקייד משחקים והרפתקאות בעולם האמיתי
          </h1>
        </div>

        {/* Clean segmented control */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#131B3A] border border-white/10 self-start">
          <button
            type="button"
            onClick={() => {
              soundEngine.play('ui_click');
              setSection('arcade');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap ${
              section === 'arcade' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>ארקייד משחקים (4)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.play('ui_click');
              setSection('simulations');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap ${
              section === 'simulations' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>סימולציות אמיתיות ({REAL_LIFE_SIMULATIONS.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.play('ui_click');
              setSection('stories');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap ${
              section === 'stories' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>סיפורים אינטראקטיביים ({INTERACTIVE_STORIES.length})</span>
          </button>
        </div>
      </div>

      {section === 'arcade' ? (
        <GameArcade
          profile={profile}
          vocabulary={vocabulary}
          onRecordArcadeResult={onRecordArcadeResult}
        />
      ) : section === 'simulations' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {REAL_LIFE_SIMULATIONS.map((sim) => {
            const done = completedSimulations.includes(sim.sim_id);
            return (
              <div
                key={sim.sim_id}
                className="rounded-3xl overflow-hidden bg-[#131B3A] border border-white/10 flex flex-col shadow-xl"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={sim.scene_image}
                    alt={sim.title_en}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#131B3A] via-transparent to-transparent" />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">
                      <span className="font-en text-teal-300 font-semibold">{sim.location_en}</span> · רמה {sim.difficulty}{' '}
                      {done ? '· הושלם' : ''}
                    </p>
                    <h3 className="text-xl font-bold text-white mt-1">{sim.title_he}</h3>
                    <p className="font-en text-sm text-slate-300 mt-0.5 text-left">{sim.title_en}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('ui_open');
                      setActiveSim(sim);
                      setSimStepIdx(0);
                      setSimFeedback(null);
                      voiceEngine.speak(sim.steps[0].npc_line_en, 'en');
                    }}
                    className="ea-tactile w-full py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm cursor-pointer"
                  >
                    {done ? 'תרגל שוב את השיחה' : 'התחל סימולציה'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {INTERACTIVE_STORIES.map((story) => {
            const done = completedStories.includes(story.story_id);
            return (
              <div
                key={story.story_id}
                className="rounded-3xl overflow-hidden bg-[#131B3A] border border-white/10 flex flex-col shadow-xl"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={story.cover_image}
                    alt={story.title_en}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#131B3A] via-transparent to-transparent" />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">
                      <span className="font-en text-amber-300 font-semibold">{story.title_en}</span> · {story.scenes.length} סצנות{' '}
                      {done ? '· הושלם' : ''}
                    </p>
                    <h3 className="text-xl font-bold text-white mt-1">{story.title_he}</h3>
                    <p className="text-sm text-slate-300 mt-1">
                      סיפור עם קריינות, בחירות אינטראקטיביות ומילים מודגשות לשמיעה.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('ui_open');
                      setActiveStory(story);
                      setSceneIdx(0);
                      setSelectedStoryChoice(null);
                      setCompAnswered(null);
                      voiceEngine.speak(story.scenes[0].english_text, 'en');
                    }}
                    className="ea-tactile w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer"
                  >
                    <Compass className="w-4 h-4" />
                    <span>{done ? 'קרא שוב את הסיפור' : 'היכנס לסיפור'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
