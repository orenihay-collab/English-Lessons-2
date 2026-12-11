import React from 'react';
import { Volume2, VolumeX, X, Music, Accessibility } from 'lucide-react';
import { SoundSettings } from '../types';
import { soundEngine } from '../engines/soundEngine';

interface AudioAccessibilityDrawerProps {
  open: boolean;
  settings: SoundSettings;
  onChange: (next: SoundSettings) => void;
  onClose: () => void;
}

export const AudioAccessibilityDrawer: React.FC<AudioAccessibilityDrawerProps> = ({
  open,
  settings,
  onChange,
  onClose,
}) => {
  if (!open) return null;

  const update = (patch: Partial<SoundSettings>) => {
    const next = { ...settings, ...patch };
    soundEngine.updateSettings(next);
    onChange(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#131B3A] border border-white/15 p-6 text-white shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-sky-300" />
            <h2 className="text-lg font-bold">שמע, קול ונגישות</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Toggles */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => update({ silent: !settings.silent })}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
              settings.silent
                ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                : 'bg-white/5 border-white/15 text-slate-200'
            }`}
          >
            {settings.silent ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{settings.silent ? 'מצב שקט פעיל' : 'השתק הכל'}</span>
          </button>

          <button
            type="button"
            onClick={() => update({ ambientEnabled: !settings.ambientEnabled })}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
              settings.ambientEnabled
                ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                : 'bg-white/5 border-white/15 text-slate-200'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>{settings.ambientEnabled ? 'סביבת עולם: פעילה' : 'סביבת עולם: כבויה'}</span>
          </button>
        </div>

        {/* 4 Independent Mixer Channels (PRD 2.0 §6.6) */}
        <div className="space-y-3.5">
          {([
            ['master', 'עוצמה ראשית (Master)', settings.master],
            ['voice', 'קול והגייה באנגלית (Voice)', settings.voice],
            ['sfx', 'אפקטי משחק (SFX)', settings.sfx],
            ['ambient', 'צלילי סביבה (Ambient)', settings.ambient],
          ] as const).map(([key, label, value]) => (
            <div key={key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-200">{label}</span>
                <span className="font-metric text-sky-300">{Math.round(value * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(value * 100)}
                onChange={(e) => update({ [key]: Number(e.target.value) / 100 })}
                className="w-full accent-sky-400"
              />
            </div>
          ))}
        </div>

        {/* Accessibility (PRD 2.0 §14 — WCAG 2.2) */}
        <div className="pt-3 border-t border-white/10 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Accessibility className="w-4 h-4 text-amber-300" />
            <span>נגישות ונוחות</span>
          </div>
          <label className="flex items-center justify-between text-sm text-slate-200 cursor-pointer">
            <span>הפחתת תנועה ואנימציות (Reduced Motion)</span>
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => update({ reducedMotion: e.target.checked })}
              className="w-4 h-4 accent-sky-400"
            />
          </label>
          <label className="flex items-center justify-between text-sm text-slate-200 cursor-pointer">
            <span>הגדלת טקסט לקריאה נוחה</span>
            <input
              type="checkbox"
              checked={settings.largeText}
              onChange={(e) => update({ largeText: e.target.checked })}
              className="w-4 h-4 accent-sky-400"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
