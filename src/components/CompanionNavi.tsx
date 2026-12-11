import React from 'react';
import { motion } from 'motion/react';
import { Volume2 } from 'lucide-react';
import { DESIGN_TOKENS } from '../design-tokens';
import { CompanionMood } from '../types';
import { voiceEngine } from '../engines/voiceEngine';

interface CompanionNaviProps {
  mood: CompanionMood;
  messageHe: string;
  messageEn?: string;
  speakText?: string;
  speakLang?: 'en' | 'he';
  compact?: boolean;
  reducedMotion?: boolean;
}

const MOOD_ANIMATIONS: Record<CompanionMood, { y?: number[]; rotate?: number[]; scale?: number[] }> = {
  idle: { y: [0, -3, 0], rotate: [0, 0.8, 0, -0.8, 0] },
  attention: { scale: [1, 1.04, 1], rotate: [0, -3, 0] },
  happy: { y: [0, -8, 0], scale: [1, 1.06, 1] },
  thinking: { rotate: [0, -5, -4, 0] },
  encouraging: { y: [0, -4, 0], rotate: [0, 3, -2, 0] },
  surprised: { scale: [1, 1.1, 1], y: [0, -6, 0] },
  explaining: { y: [0, -3, 0], rotate: [0, 2, -2, 0] },
  listening: { scale: [1, 1.05, 1] },
  celebrating: { y: [0, -12, 0, -7, 0], rotate: [0, -6, 6, 0] },
  sleeping: { y: [0, 2, 0], scale: [1, 0.98, 1] },
};

const MOOD_RING: Record<CompanionMood, string> = {
  idle: 'border-sky-400/40',
  attention: 'border-blue-400/70',
  happy: 'border-emerald-400/80',
  thinking: 'border-amber-400/70',
  encouraging: 'border-teal-400/80',
  surprised: 'border-amber-300/90',
  explaining: 'border-sky-400/70',
  listening: 'border-indigo-400/90',
  celebrating: 'border-amber-400',
  sleeping: 'border-slate-500/40',
};

export const CompanionNavi: React.FC<CompanionNaviProps> = ({
  mood,
  messageHe,
  messageEn,
  speakText,
  speakLang = 'en',
  compact = false,
  reducedMotion = false,
}) => {
  const anim = reducedMotion ? {} : MOOD_ANIMATIONS[mood];

  return (
    <div className={`flex items-start gap-4 ${compact ? 'items-center' : ''}`}>
      <motion.div
        animate={anim}
        transition={{
          duration: mood === 'idle' ? 3.8 : mood === 'celebrating' ? 0.9 : 1.4,
          repeat: mood === 'idle' || mood === 'listening' ? Infinity : 0,
          ease: 'easeInOut',
        }}
        className={`relative shrink-0 rounded-2xl overflow-hidden border-2 ${MOOD_RING[mood]} shadow-lg bg-[#0A1026] ${
          compact ? 'w-14 h-14' : 'w-20 h-20 sm:w-24 sm:h-24'
        }`}
      >
        <img
          src={DESIGN_TOKENS.mediaPaths.companionNavi}
          alt="Navi the adventure owl companion"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </motion.div>

      <div className="flex-1 min-w-0 bg-[#131B3A]/95 border border-white/10 rounded-2xl px-4 py-3 text-right shadow-md">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs font-medium text-sky-300/90">
            נאבי · המלווה שלכם
          </span>
          {(speakText || messageEn) && (
            <button
              type="button"
              onClick={() => voiceEngine.speak(speakText || messageEn || messageHe, speakLang)}
              aria-label="השמע את ההודעה של נאבי"
              className="ea-tactile inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-sky-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>השמע</span>
            </button>
          )}
        </div>
        {messageEn && (
          <p className="font-en text-sm sm:text-base font-semibold text-white leading-snug mb-1 text-left">
            {messageEn}
          </p>
        )}
        <p className="font-he text-sm text-slate-200/90 leading-relaxed">
          {messageHe}
        </p>
      </div>
    </div>
  );
};
