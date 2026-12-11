import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Play, Sparkles, Volume2 } from 'lucide-react';
import { NINETY_DAY_MISSIONS, WORLD_ZONES } from '../data/curriculum';
import { ChildProfile, DailyMissionUnit, VocabularyItem } from '../types';
import { soundEngine } from '../engines/soundEngine';
import { voiceEngine } from '../engines/voiceEngine';

interface NinetyDayJourneyProps {
  profile: ChildProfile;
  vocabulary: VocabularyItem[];
  onStartDayMission: (mission: DailyMissionUnit) => void;
}

export const NinetyDayJourney: React.FC<NinetyDayJourneyProps> = ({
  profile,
  vocabulary,
  onStartDayMission,
}) => {
  const currentDay = Math.max(1, Math.min(90, profile.current_day || 1));
  const completedSet = new Set(profile.completed_days || []);
  const [activeMonth, setActiveMonth] = useState<1 | 2 | 3>(
    currentDay <= 30 ? 1 : currentDay <= 60 ? 2 : 3
  );
  const [selectedDay, setSelectedDay] = useState<number>(currentDay);

  const vocabById = useMemo(
    () => new Map(vocabulary.map((v) => [v.word_id, v])),
    [vocabulary]
  );

  const monthMissions = useMemo(() => {
    const start = (activeMonth - 1) * 30 + 1;
    const end = activeMonth * 30;
    return NINETY_DAY_MISSIONS.filter((m) => m.day >= start && m.day <= end);
  }, [activeMonth]);

  const activeMission =
    NINETY_DAY_MISSIONS.find((m) => m.day === selectedDay) || NINETY_DAY_MISSIONS[0];
  const world = WORLD_ZONES.find((z) => z.id === activeMission.world_id);
  const previewWords = activeMission.word_ids
    .map((id) => vocabById.get(id))
    .filter((x): x is VocabularyItem => Boolean(x));

  return (
    <section className="rounded-3xl bg-[#131B3A]/95 border border-white/12 p-5 sm:p-6 space-y-5 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            <span>מסלול 90 ימים (3 חודשים) · בכל יום תוכן חדש, מילים חדשות והגייה</span>
          </p>
          <h2 className="text-xl font-extrabold text-white mt-1">
            לוח ההרפתקאות היומי של {profile.name_he} ({completedSet.size}/90 ימים הושלמו)
          </h2>
        </div>

        {/* Month Switcher (Months 1, 2, 3) */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0A1026] border border-white/10 self-start">
          {([
            [1, 'חודש 1 (1–30)'],
            [2, 'חודש 2 (31–60)'],
            [3, 'חודש 3 (61–90)'],
          ] as const).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                soundEngine.play('ui_click');
                setActiveMonth(m);
                const firstOfMonth = (m - 1) * 30 + 1;
                if (selectedDay < firstOfMonth || selectedDay > m * 30) {
                  setSelectedDay(firstOfMonth);
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                activeMonth === m ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Day Spotlight Card */}
      <div className="rounded-2xl bg-[#0A1026]/90 border border-sky-400/30 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-metric font-extrabold text-amber-300">יום {activeMission.day} / 90</span>
            <span className="text-slate-500">·</span>
            <span className="font-bold text-sky-300">{world?.name_he}</span>
            <span className="font-en text-slate-400">({world?.name_en})</span>
            {completedSet.has(activeMission.day) && (
              <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                הושלם
              </span>
            )}
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white">{activeMission.title_he}</h3>
            <p className="font-en text-xs text-slate-300 text-left">{activeMission.title_en}</p>
          </div>

          <p className="text-xs text-slate-300 flex items-start gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
            <span>{activeMission.tip_he}</span>
          </p>

          {/* Clickable Word Preview Strip */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {previewWords.map((w) => (
              <button
                key={w.word_id}
                type="button"
                onClick={() => {
                  soundEngine.play('word_reveal');
                  voiceEngine.speak(`${w.english}. ${w.example_sentence}`, 'en');
                }}
                className="ea-tactile inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-xs cursor-pointer"
              >
                <Volume2 className="w-3 h-3 text-sky-300" />
                <span className="font-en font-bold text-white">{w.english}</span>
                <span className="text-slate-400">({w.hebrew})</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.play('ui_open');
            onStartDayMission(activeMission);
          }}
          className="ea-tactile inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-[0_5px_0_0_#065F46] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>התחל משימת יום {activeMission.day}</span>
        </button>
      </div>

      {/* 30-Day Interactive Calendar Grid for the Active Month */}
      <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2">
        {monthMissions.map((m) => {
          const done = completedSet.has(m.day);
          const isSelected = selectedDay === m.day;
          const isToday = currentDay === m.day;
          return (
            <button
              key={m.day}
              type="button"
              onClick={() => {
                soundEngine.play('ui_click');
                setSelectedDay(m.day);
              }}
              title={`יום ${m.day}: ${m.title_he}`}
              className={`ea-tactile rounded-xl p-2 text-center border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#2563EB] border-sky-300 text-white shadow-lg scale-[1.03]'
                  : done
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 hover:border-emerald-300'
                  : isToday
                  ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                  : 'bg-[#0A1026]/70 border-white/10 text-slate-300 hover:border-white/30'
              }`}
            >
              <span className="font-metric text-xs font-extrabold block">{m.day}</span>
              <span className="block text-[9px] truncate opacity-85 mt-0.5">{m.title_he.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
