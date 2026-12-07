export type TrackId =
  | 'none'
  | 'site_overworld'
  | 'game_world1'
  | 'game_workshop'
  | 'game_dungeon'
  | 'game_final';

export type SfxId =
  | 'start'
  | 'jump'
  | 'coin'
  | 'block'
  | 'module'
  | 'select'
  | 'repair'
  | 'hurt'
  | 'stomp'
  | 'powerup'
  | 'shrink'
  | 'level_clear'
  | 'game_ready'
  | 'game_over';

export interface AudioSettings {
  muted: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  unlocked: boolean;
  activeTrack: TrackId;
}

const STORAGE_KEY = 'genctek_gj26_audio_v1';

type Listener = (settings: AudioSettings) => void;

interface NoteStep {
  lead: number | null; // MIDI note
  bass: number | null; // MIDI note
  perc?: 'hat' | 'snare';
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Original 8-bit compositions (C major / D dorian / A minor / G major — no copyrighted melodies)
const TRACKS: Record<Exclude<TrackId, 'none'>, { tempoMs: number; steps: NoteStep[] }> = {
  site_overworld: {
    tempoMs: 210,
    steps: [
      { lead: 72, bass: 48, perc: 'hat' },
      { lead: null, bass: null },
      { lead: 76, bass: 55, perc: 'hat' },
      { lead: 79, bass: null },
      { lead: 81, bass: 53, perc: 'snare' },
      { lead: 79, bass: null },
      { lead: 76, bass: 55, perc: 'hat' },
      { lead: null, bass: null },
      { lead: 74, bass: 50, perc: 'hat' },
      { lead: 76, bass: null },
      { lead: 79, bass: 55, perc: 'hat' },
      { lead: 74, bass: null },
      { lead: 72, bass: 48, perc: 'snare' },
      { lead: null, bass: 55 },
      { lead: 67, bass: 52, perc: 'hat' },
      { lead: null, bass: null },
    ],
  },
  game_world1: {
    tempoMs: 175,
    steps: [
      { lead: 74, bass: 50, perc: 'hat' },
      { lead: 78, bass: null },
      { lead: 81, bass: 57, perc: 'hat' },
      { lead: 78, bass: null },
      { lead: 83, bass: 55, perc: 'snare' },
      { lead: 81, bass: null },
      { lead: 78, bass: 57, perc: 'hat' },
      { lead: 76, bass: null },
      { lead: 74, bass: 50, perc: 'hat' },
      { lead: 76, bass: null },
      { lead: 78, bass: 52, perc: 'hat' },
      { lead: 81, bass: null },
      { lead: 79, bass: 55, perc: 'snare' },
      { lead: 76, bass: null },
      { lead: 74, bass: 57, perc: 'hat' },
      { lead: null, bass: null },
    ],
  },
  game_workshop: {
    tempoMs: 185,
    steps: [
      { lead: 69, bass: 45, perc: 'hat' },
      { lead: 72, bass: null },
      { lead: 76, bass: 52, perc: 'hat' },
      { lead: 74, bass: null },
      { lead: 72, bass: 48, perc: 'snare' },
      { lead: 76, bass: null },
      { lead: 79, bass: 55, perc: 'hat' },
      { lead: null, bass: null },
      { lead: 77, bass: 53, perc: 'hat' },
      { lead: 76, bass: null },
      { lead: 74, bass: 50, perc: 'hat' },
      { lead: 72, bass: null },
      { lead: 74, bass: 52, perc: 'snare' },
      { lead: 71, bass: null },
      { lead: 69, bass: 45, perc: 'hat' },
      { lead: null, bass: null },
    ],
  },
  game_dungeon: {
    tempoMs: 190,
    steps: [
      { lead: 64, bass: 40, perc: 'hat' },
      { lead: null, bass: 43 },
      { lead: 67, bass: 45, perc: 'hat' },
      { lead: 66, bass: null },
      { lead: 64, bass: 40, perc: 'snare' },
      { lead: null, bass: 47 },
      { lead: 62, bass: 45, perc: 'hat' },
      { lead: null, bass: null },
      { lead: 60, bass: 36, perc: 'hat' },
      { lead: 64, bass: null },
      { lead: 67, bass: 43, perc: 'hat' },
      { lead: 71, bass: null },
      { lead: 69, bass: 45, perc: 'snare' },
      { lead: 67, bass: null },
      { lead: 64, bass: 40, perc: 'hat' },
      { lead: null, bass: null },
    ],
  },
  game_final: {
    tempoMs: 150,
    steps: [
      { lead: 79, bass: 55, perc: 'hat' },
      { lead: 83, bass: null },
      { lead: 86, bass: 62, perc: 'hat' },
      { lead: 83, bass: null },
      { lead: 88, bass: 60, perc: 'snare' },
      { lead: 86, bass: null },
      { lead: 83, bass: 62, perc: 'hat' },
      { lead: 81, bass: null },
      { lead: 79, bass: 55, perc: 'hat' },
      { lead: 81, bass: null },
      { lead: 83, bass: 59, perc: 'hat' },
      { lead: 86, bass: null },
      { lead: 91, bass: 60, perc: 'snare' },
      { lead: 88, bass: 62 },
      { lead: 86, bass: 55, perc: 'hat' },
      { lead: null, bass: null },
    ],
  },
};

class RetroAudioManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicVolume = 0.2; // low default volume
  private sfxVolume = 0.32;
  private unlocked = false;

  private siteDesiredTrack: TrackId = 'site_overworld';
  private gameDesiredTrack: TrackId = 'none';
  private gameHasPriority = false;
  private activeTrack: TrackId = 'none';

  private stepIndex = 0;
  private timerId: number | null = null;
  private tabHidden = false;
  private listeners = new Set<Listener>();

  constructor() {
    this.loadPreferences();
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  private loadPreferences(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<AudioSettings>;
      if (typeof parsed.muted === 'boolean') this.muted = parsed.muted;
      if (typeof parsed.musicVolume === 'number') {
        this.musicVolume = Math.max(0, Math.min(1, parsed.musicVolume));
      }
      if (typeof parsed.sfxVolume === 'number') {
        this.sfxVolume = Math.max(0, Math.min(1, parsed.sfxVolume));
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  private savePreferences(): void {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          muted: this.muted,
          musicVolume: this.musicVolume,
          sfxVolume: this.sfxVolume,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  private notify(): void {
    const snap = this.getSettings();
    this.listeners.forEach((fn) => fn(snap));
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSettings());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSettings(): AudioSettings {
    return {
      muted: this.muted,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      unlocked: this.unlocked,
      activeTrack: this.activeTrack,
    };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    if (!this.unlocked) {
      this.unlocked = true;
      this.syncMusicLoop();
      this.notify();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.savePreferences();
    if (muted) {
      this.stopLoopOnly();
    } else {
      this.syncMusicLoop();
    }
    this.notify();
  }

  public toggleMute(): void {
    if (!this.unlocked) {
      this.unlock();
    }
    this.setMuted(!this.muted);
  }

  public setMusicVolume(vol: number): void {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    this.savePreferences();
    this.syncMusicLoop();
    this.notify();
  }

  public setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    this.savePreferences();
    this.notify();
  }

  public setSiteTrack(track: TrackId): void {
    this.siteDesiredTrack = track;
    this.syncMusicLoop();
  }

  public setGameAudioActive(active: boolean, track?: TrackId): void {
    this.gameHasPriority = active;
    if (track !== undefined) {
      this.gameDesiredTrack = track;
    } else if (!active) {
      this.gameDesiredTrack = 'none';
    }
    this.syncMusicLoop();
  }

  public setGameTrack(track: TrackId): void {
    this.gameDesiredTrack = track;
    if (this.gameHasPriority) {
      this.syncMusicLoop();
    }
  }

  private getEffectiveTrack(): TrackId {
    if (!this.unlocked || this.muted || this.tabHidden || this.musicVolume <= 0.005) {
      return 'none';
    }
    return this.gameHasPriority ? this.gameDesiredTrack : this.siteDesiredTrack;
  }

  private stopLoopOnly(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.activeTrack = 'none';
  }

  private syncMusicLoop(): void {
    const desired = this.getEffectiveTrack();
    if (desired === this.activeTrack && (desired === 'none' || this.timerId !== null)) {
      return;
    }

    this.stopLoopOnly();
    if (desired === 'none') {
      this.notify();
      return;
    }

    const trackDef = TRACKS[desired];
    if (!trackDef) return;

    this.activeTrack = desired;
    this.stepIndex = 0;

    const tick = () => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || this.tabHidden) {
        return;
      }
      const step = trackDef.steps[this.stepIndex % trackDef.steps.length];
      this.stepIndex += 1;
      const now = this.ctx.currentTime;
      const dur = (trackDef.tempoMs / 1000) * 0.85;
      const vol = this.musicVolume * 0.16;

      if (step.lead !== null) {
        this.playTone(midiToFreq(step.lead), now, dur, 'square', vol * 0.65);
      }
      if (step.bass !== null) {
        this.playTone(midiToFreq(step.bass), now, dur * 1.1, 'triangle', vol * 0.95);
      }
      if (step.perc) {
        this.playNoise(now, step.perc === 'snare' ? 0.06 : 0.025, vol * (step.perc === 'snare' ? 0.45 : 0.2));
      }
    };

    tick();
    this.timerId = window.setInterval(tick, trackDef.tempoMs);
    this.notify();
  }

  private handleVisibilityChange = (): void => {
    this.tabHidden = document.hidden;
    if (this.tabHidden) {
      this.stopLoopOnly();
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => undefined);
      }
    } else {
      if (this.unlocked && !this.muted && this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      this.syncMusicLoop();
    }
    this.notify();
  };

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFreq?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, volume), startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playNoise(startTime: number, duration: number, volume: number): void {
    if (!this.ctx) return;
    const sampleCount = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1400, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.0001, volume), startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(startTime);
    source.stop(startTime + duration + 0.01);
  }

  public playSfx(sfx: SfxId): void {
    if (!this.unlocked || this.muted || this.tabHidden || this.sfxVolume <= 0.005) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    const now = ctx.currentTime;
    const v = this.sfxVolume * 0.24;

    switch (sfx) {
      case 'start':
        this.playTone(523.25, now, 0.09, 'square', v);
        this.playTone(659.25, now + 0.08, 0.09, 'square', v);
        this.playTone(783.99, now + 0.16, 0.09, 'square', v);
        this.playTone(1046.5, now + 0.24, 0.24, 'square', v * 1.1);
        this.playTone(523.25, now + 0.24, 0.24, 'triangle', v);
        break;
      case 'jump':
        this.playTone(260, now, 0.13, 'square', v * 0.85, 620);
        break;
      case 'coin':
        this.playTone(987.77, now, 0.06, 'square', v * 0.85);
        this.playTone(1318.51, now + 0.06, 0.16, 'square', v * 0.85);
        break;
      case 'block':
        this.playTone(180, now, 0.08, 'triangle', v * 1.1, 110);
        this.playTone(540, now + 0.04, 0.09, 'square', v * 0.65);
        break;
      case 'select':
        this.playTone(660, now, 0.05, 'square', v * 0.7);
        this.playTone(880, now + 0.05, 0.07, 'square', v * 0.7);
        break;
      case 'module':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          this.playTone(f, now + idx * 0.075, 0.12, 'square', v);
        });
        break;
      case 'repair':
        [330, 440, 554.37, 659.25, 880].forEach((f, idx) => {
          this.playTone(f, now + idx * 0.06, 0.1, 'square', v * 0.9);
        });
        break;
      case 'hurt':
        this.playTone(280, now, 0.18, 'sawtooth', v * 0.9, 95);
        this.playNoise(now, 0.12, v * 0.5);
        break;
      case 'stomp':
        this.playTone(220, now, 0.06, 'square', v * 0.9, 440);
        this.playTone(460, now + 0.05, 0.07, 'triangle', v * 0.85, 160);
        break;
      case 'powerup':
        [330, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          this.playTone(f, now + idx * 0.055, 0.09, 'square', v * 0.95);
        });
        break;
      case 'shrink':
        [620, 480, 340, 220].forEach((f, idx) => {
          this.playTone(f, now + idx * 0.055, 0.08, 'sawtooth', v * 0.8);
        });
        break;
      case 'level_clear':
        [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
          this.playTone(f, now + idx * 0.09, 0.16, 'square', v);
        });
        break;
      case 'game_ready':
        [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51].forEach((f, idx) => {
          this.playTone(f, now + idx * 0.095, idx === 6 ? 0.34 : 0.1, 'square', v);
        });
        break;
      case 'game_over':
        [392, 349.23, 329.63, 261.63].forEach((f, idx) => {
          this.playTone(f, now + idx * 0.14, 0.18, 'triangle', v * 1.1);
        });
        break;
    }
  }
}

export const retroAudio = new RetroAudioManager();
