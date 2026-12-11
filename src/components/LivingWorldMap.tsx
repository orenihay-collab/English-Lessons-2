import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, Lock, Play, ZoomIn, ZoomOut, RotateCcw, Sparkles } from 'lucide-react';
import { DESIGN_TOKENS } from '../design-tokens';
import { WORLD_ZONES } from '../data/curriculum';
import { ChildProfile, WorldZone, WorldZoneId } from '../types';
import { soundEngine } from '../engines/soundEngine';
import { voiceEngine } from '../engines/voiceEngine';

interface LivingWorldMapProps {
  profile: ChildProfile;
  masteredCount: number;
  dueTodayCount: number;
  wordCountByWorld: Record<WorldZoneId, { total: number; learned: number }>;
  onSelectWorld: (worldId: WorldZoneId) => void;
  onStartDailyMission: () => void;
  reducedMotion?: boolean;
}

export const LivingWorldMap: React.FC<LivingWorldMapProps> = ({
  profile,
  masteredCount,
  dueTodayCount,
  wordCountByWorld,
  onSelectWorld,
  onStartDailyMission,
  reducedMotion = false,
}) => {
  const [hoveredZone, setHoveredZone] = useState<WorldZone | null>(null);
  const [selectedZone, setSelectedZone] = useState<WorldZone | null>(null);
  const [zoom, setZoom] = useState(1);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [enteringWorld, setEnteringWorld] = useState<WorldZone | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    setParallax({ x: -nx, y: -ny });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 4) return;
    e.preventDefault();
    setZoom((z) => Math.max(1, Math.min(1.45, Number((z + (e.deltaY < 0 ? 0.08 : -0.08)).toFixed(2)))));
  };

  const handleZoneClick = (zone: WorldZone, isUnlocked: boolean) => {
    if (!isUnlocked) {
      soundEngine.play('answer_wrong');
      setSelectedZone(zone);
      return;
    }
    soundEngine.play('transition');
    soundEngine.startAmbient(zone.ambient_type);
    setEnteringWorld(zone);
    voiceEngine.speak(zone.name_en, 'en');
    setTimeout(() => {
      setEnteringWorld(null);
      onSelectWorld(zone.id);
    }, reducedMotion ? 80 : 420);
  };

  const activePreview = hoveredZone || selectedZone;

  return (
    <section className="relative rounded-3xl overflow-hidden border border-white/12 bg-[#0D1533] shadow-2xl">
      {/* Interactive Diorama Viewport */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        onWheel={handleWheel}
        className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[580px] overflow-hidden select-none"
      >
        <motion.div
          animate={{
            scale: enteringWorld ? 1.24 : zoom,
            x: enteringWorld ? (50 - enteringWorld.map_x) * 4 : parallax.x,
            y: enteringWorld ? (50 - enteringWorld.map_y) * 3 : parallax.y,
          }}
          transition={{ duration: enteringWorld ? 0.45 : 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full h-full"
        >
          <img
            src={DESIGN_TOKENS.mediaPaths.worldMap}
            alt="English Adventure 3D Archipelago World Map"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />

          {/* Subtle vignette scrim for legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1026]/85 via-transparent to-[#0A1026]/35" />

          {/* 6 Interactive Island Hotspots */}
          {WORLD_ZONES.map((zone) => {
            const unlocked = masteredCount >= zone.unlock_mastered_required;
            const stats = wordCountByWorld[zone.id] || { total: 8, learned: 0 };
            const isHovered = hoveredZone?.id === zone.id;

            return (
              <button
                key={zone.id}
                type="button"
                onMouseEnter={() => {
                  setHoveredZone(zone);
                  if (unlocked) soundEngine.play('ui_hover');
                }}
                onMouseLeave={() => setHoveredZone(null)}
                onFocus={() => setHoveredZone(zone)}
                onClick={() => handleZoneClick(zone, unlocked)}
                style={{ left: `${zone.map_x}%`, top: `${zone.map_y}%` }}
                aria-label={`${zone.name_en} - ${zone.name_he}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer focus:outline-none"
              >
                <div
                  className={`ea-tactile flex flex-col items-center rounded-2xl px-3 py-2 border backdrop-blur-md transition-all ${
                    unlocked
                      ? isHovered
                        ? 'bg-[#0A1026]/95 border-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.45)] scale-105'
                        : 'bg-[#0A1026]/82 border-white/25 hover:border-sky-300'
                      : 'bg-[#0A1026]/75 border-slate-500/40 opacity-85'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {!unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    ) : (
                      <Compass className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    )}
                    <span className="font-en text-xs sm:text-sm font-bold text-white whitespace-nowrap">
                      {zone.name_en}
                    </span>
                  </div>
                  <span className="font-he text-[11px] sm:text-xs text-slate-200/90 whitespace-nowrap">
                    {zone.name_he} · <span className="font-metric">{stats.learned}/{stats.total}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </motion.div>

        {/* Camera Zoom Controls (bounded so child never gets lost — PRD 2.0 §3.3) */}
        <div className="absolute top-4 left-4 z-30 flex items-center gap-1.5 bg-[#0A1026]/80 backdrop-blur-md border border-white/15 rounded-xl p-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.play('ui_click');
              setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))));
            }}
            aria-label="הגדל מפה"
            className="p-2 rounded-lg text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.play('ui_click');
              setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))));
            }}
            aria-label="הקטן מפה"
            className="p-2 rounded-lg text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.play('ui_click');
                setZoom(1);
              }}
              aria-label="אפס תצוגה"
              className="p-2 rounded-lg text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Bottom Interactive Mission Bar overlaid with measured scrim */}
        <div className="absolute bottom-0 inset-x-0 z-30 p-4 sm:p-6 bg-gradient-to-t from-[#0A1026] via-[#0A1026]/90 to-transparent">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="min-w-0">
              <AnimatePresence mode="wait">
                {activePreview ? (
                  <motion.div
                    key={activePreview.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                  >
                    <p className="text-xs text-sky-300 font-medium mb-0.5">
                      <span className="font-en">{activePreview.name_en}</span> · {activePreview.name_he}
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold text-white leading-tight">
                      {activePreview.mission_title_he}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                      {masteredCount >= activePreview.unlock_mastered_required
                        ? activePreview.subtitle_he
                        : `ייפתח לאחר שליטה ב-${activePreview.unlock_mastered_required} מילים (כרגע: ${masteredCount})`}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="default-mission"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <p className="text-xs text-amber-300 font-medium mb-0.5">
                      המשימה היומית של {profile.name_he} · {dueTodayCount > 0 ? `${dueTodayCount} מילים לחזרה היום` : 'מוכן לתגליות חדשות'}
                    </p>
                    <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                      לחצו על כל אי במפה או התחילו את ההרפתקה היומית
                    </h2>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.play('ui_open');
                onStartDailyMission();
              }}
              className="ea-tactile inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-base shadow-[0_6px_0_0_#1E3A8A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>התחל משימה יומית</span>
              <Sparkles className="w-4 h-4 text-amber-300" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
