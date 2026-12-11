import { SoundId } from '../design-tokens';
import { SoundSettings } from '../types';

/**
 * ENGLISH ADVENTURE — Web Audio API Sound Mixing Engine (PRD 2.0 §6)
 * Synthesizes a cohesive, warm, tactile game sound identity with zero broken external audio links.
 * Features 5 volume channels, voice ducking, 3 success tiers, world ambient soundscapes, and debounce.
 */
class SoundMixingEngine {
  private ctx: AudioContext | null = null;
  private settings: SoundSettings = {
    master: 0.78,
    music: 0.35,
    ambient: 0.28,
    sfx: 0.75,
    voice: 0.95,
    silent: false,
    ambientEnabled: false,
    reducedMotion: false,
    largeText: false,
  };
  private isDucking = false;
  private lastPlayedAt: Record<string, number> = {};
  private ambientNodes: { stop: () => void; gain: GainNode } | null = null;
  private currentAmbientType: string | null = null;

  public updateSettings(next: SoundSettings) {
    this.settings = { ...next };
    if (this.ambientNodes && this.ctx) {
      const targetGain = this.computeAmbientGain();
      this.ambientNodes.gain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.25);
    }
    if (!next.ambientEnabled || next.silent) {
      this.stopAmbient();
    }
  }

  public getSettings(): SoundSettings {
    return this.settings;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setDucking(ducking: boolean) {
    this.isDucking = ducking;
    if (this.ambientNodes && this.ctx) {
      this.ambientNodes.gain.gain.setTargetAtTime(this.computeAmbientGain(), this.ctx.currentTime, 0.15);
    }
  }

  private computeSfxGain(base = 1): number {
    if (this.settings.silent) return 0;
    const duckMultiplier = this.isDucking ? 0.45 : 1;
    return Math.max(0, Math.min(1, this.settings.master * this.settings.sfx * base * duckMultiplier));
  }

  private computeAmbientGain(): number {
    if (this.settings.silent || !this.settings.ambientEnabled) return 0;
    const duckMultiplier = this.isDucking ? 0.2 : 1;
    return Math.max(0, Math.min(0.22, this.settings.master * this.settings.ambient * 0.22 * duckMultiplier));
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx || volume <= 0.001) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.02, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public play(soundId: SoundId, tier: 'small' | 'great' | 'major' = 'small') {
    if (this.settings.silent) return;
    const nowMs = Date.now();
    const minInterval = soundId === 'ui_hover' ? 140 : 65;
    if (this.lastPlayedAt[soundId] && nowMs - this.lastPlayedAt[soundId] < minInterval) {
      return;
    }
    this.lastPlayedAt[soundId] = nowMs;

    const vol = this.computeSfxGain(0.32);
    if (vol <= 0.001) return;

    switch (soundId) {
      case 'ui_hover':
        this.playTone(540, 0.05, 'sine', vol * 0.25, 0, 620);
        break;
      case 'ui_click':
        this.playTone(460, 0.065, 'triangle', vol * 0.55, 0, 320);
        break;
      case 'ui_open':
        this.playTone(523.25, 0.14, 'sine', vol * 0.45, 0);
        this.playTone(659.25, 0.18, 'sine', vol * 0.4, 0.055);
        break;
      case 'ui_close':
        this.playTone(520, 0.12, 'sine', vol * 0.35, 0, 360);
        break;
      case 'drag_pickup':
        this.playTone(360, 0.08, 'sine', vol * 0.5, 0, 520);
        break;
      case 'drag_hover':
        this.playTone(620, 0.06, 'sine', vol * 0.3, 0, 660);
        break;
      case 'drag_drop':
        this.playTone(440, 0.09, 'triangle', vol * 0.55, 0, 340);
        this.playTone(587.33, 0.08, 'sine', vol * 0.35, 0.03);
        break;
      case 'answer_correct':
        if (tier === 'small') {
          this.playTone(523.25, 0.14, 'sine', vol * 0.65, 0);
          this.playTone(659.25, 0.2, 'triangle', vol * 0.55, 0.08);
        } else if (tier === 'great') {
          this.playTone(523.25, 0.16, 'sine', vol * 0.7, 0);
          this.playTone(659.25, 0.18, 'triangle', vol * 0.65, 0.08);
          this.playTone(783.99, 0.26, 'sine', vol * 0.7, 0.16);
        } else {
          this.playTone(523.25, 0.15, 'triangle', vol * 0.75, 0);
          this.playTone(659.25, 0.15, 'triangle', vol * 0.75, 0.09);
          this.playTone(783.99, 0.18, 'triangle', vol * 0.75, 0.18);
          this.playTone(1046.5, 0.36, 'sine', vol * 0.85, 0.27);
        }
        break;
      case 'answer_wrong':
        // Gentle, warm, non-punitive encouraging cue (PRD 2.0 §6.4)
        this.playTone(310, 0.16, 'sine', vol * 0.45, 0, 265);
        this.playTone(265, 0.18, 'sine', vol * 0.32, 0.11, 245);
        break;
      case 'hint':
        this.playTone(440, 0.12, 'sine', vol * 0.45, 0);
        this.playTone(554.37, 0.18, 'sine', vol * 0.45, 0.07);
        break;
      case 'word_reveal':
        this.playTone(587.33, 0.12, 'sine', vol * 0.45, 0);
        this.playTone(880, 0.22, 'sine', vol * 0.4, 0.06);
        break;
      case 'lesson_complete':
        [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
          this.playTone(n, idx === 3 ? 0.45 : 0.16, 'triangle', vol * 0.75, idx * 0.1);
        });
        break;
      case 'achievement':
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((n, idx) => {
          this.playTone(n, idx === 4 ? 0.55 : 0.14, 'sine', vol * 0.8, idx * 0.085);
        });
        break;
      case 'world_unlock':
        [392, 493.88, 587.33, 783.99].forEach((n, idx) => {
          this.playTone(n, 0.32, 'sine', vol * 0.65, idx * 0.12);
        });
        break;
      case 'transition':
        this.playTone(280, 0.22, 'sine', vol * 0.35, 0, 460);
        break;
      case 'notification':
        this.playTone(698.46, 0.12, 'sine', vol * 0.45, 0);
        this.playTone(880, 0.16, 'sine', vol * 0.4, 0.08);
        break;
    }
  }

  public startAmbient(worldType: 'musical' | 'forest' | 'city' | 'school' | 'space' | 'ocean') {
    if (!this.settings.ambientEnabled || this.settings.silent) return;
    if (this.currentAmbientType === worldType && this.ambientNodes) return;
    this.stopAmbient();

    const ctx = this.ensureContext();
    if (!ctx) return;

    // Gentle harmonic pad chord tailored to each world
    const chordMap: Record<string, number[]> = {
      musical: [261.63, 329.63, 392.0],
      forest: [220.0, 277.18, 329.63],
      city: [246.94, 293.66, 369.99],
      school: [261.63, 329.63, 440.0],
      space: [174.61, 220.0, 261.63],
      ocean: [196.0, 246.94, 293.66],
    };
    const freqs = chordMap[worldType] || chordMap.musical;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(this.computeAmbientGain(), ctx.currentTime + 1.2);
    masterGain.connect(ctx.destination);

    const oscs: OscillatorNode[] = [];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 480;
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f * 0.5;
      osc.connect(filter);
      filter.connect(masterGain);
      osc.start();
      oscs.push(osc);
    });

    this.currentAmbientType = worldType;
    this.ambientNodes = {
      gain: masterGain,
      stop: () => {
        try {
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
          setTimeout(() => {
            oscs.forEach((o) => {
              try {
                o.stop();
                o.disconnect();
              } catch {
                // ignore
              }
            });
            masterGain.disconnect();
          }, 350);
        } catch {
          // ignore
        }
      },
    };
  }

  public stopAmbient() {
    if (this.ambientNodes) {
      this.ambientNodes.stop();
      this.ambientNodes = null;
      this.currentAmbientType = null;
    }
  }
}

export const soundEngine = new SoundMixingEngine();
