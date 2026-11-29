export type TravelMoodId = 'safar-acoustic' | 'misty-bansuri' | 'sunset-strum';

export interface TravelMoodPreset {
  id: TravelMoodId;
  label: string;
  subtitle: string;
  bpm: number;
  chords: number[][];
  melodyScale: number[];
  melodyPattern: (number | null)[];
  droneNotes: number[];
}

// Frequencies in Hz for warm Indian-travel Bollywood acoustic & bansuri progressions
const NOTE = {
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
} as const;

export const TRAVEL_MOOD_PRESETS: TravelMoodPreset[] = [
  {
    id: 'safar-acoustic',
    label: 'Safar Acoustic',
    subtitle: 'Bansuri flute & acoustic guitar · 88 BPM',
    bpm: 88,
    // Dmaj7 -> A -> Bm7 -> Gmaj7
    chords: [
      [NOTE.D3, NOTE.A3, NOTE.Cs4, NOTE.Fs4],
      [NOTE.A2, NOTE.E3, NOTE.A3, NOTE.Cs4],
      [NOTE.B2, NOTE.Fs3, NOTE.A3, NOTE.D4],
      [NOTE.G2, NOTE.D3, NOTE.Fs3, NOTE.B3],
    ],
    // Raag Yaman / D major pentatonic-leaning travel melody
    melodyScale: [NOTE.D4, NOTE.E4, NOTE.Fs4, NOTE.A4, NOTE.B4, NOTE.Cs5, NOTE.D5, NOTE.E5, NOTE.Fs5],
    melodyPattern: [
      3, null, 4, 5, 6, null, 4, 3,
      2, null, 3, 4, 3, null, null, null,
      4, null, 6, 7, 6, 4, 3, null,
      2, 3, 4, null, 3, null, null, null,
    ],
    droneNotes: [NOTE.D3 / 2, NOTE.A2],
  },
  {
    id: 'misty-bansuri',
    label: 'Highland Bansuri',
    subtitle: 'Airy mountain flute & soft plucks · 74 BPM',
    bpm: 74,
    // Cmaj7 -> G -> Am7 -> Fmaj7 (Pahadi mountain feel)
    chords: [
      [NOTE.C3, NOTE.G3, NOTE.B3, NOTE.E4],
      [NOTE.G2, NOTE.D3, NOTE.G3, NOTE.B3],
      [NOTE.A2, NOTE.E3, NOTE.G3, NOTE.C4],
      [NOTE.C3, NOTE.F4 / 2, NOTE.A3, NOTE.E4],
    ],
    melodyScale: [NOTE.C4, NOTE.D4, NOTE.E4, NOTE.G4, NOTE.A4, NOTE.C5, NOTE.D5, NOTE.E5],
    melodyPattern: [
      2, null, 3, null, 4, 5, 4, null,
      3, null, 2, 1, 2, null, null, null,
      4, null, 5, 6, 5, null, 4, 3,
      2, null, 1, null, 0, null, null, null,
    ],
    droneNotes: [NOTE.C3 / 2, NOTE.G2],
  },
  {
    id: 'sunset-strum',
    label: 'Sunset Ferry',
    subtitle: 'Breezy plucked strings & warm groove · 96 BPM',
    bpm: 96,
    // G -> D -> Em7 -> Cmaj7
    chords: [
      [NOTE.G2, NOTE.D3, NOTE.G3, NOTE.B3],
      [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4],
      [NOTE.E3, NOTE.B3, NOTE.D4, NOTE.G4],
      [NOTE.C3, NOTE.G3, NOTE.B3, NOTE.E4],
    ],
    melodyScale: [NOTE.G4, NOTE.A4, NOTE.B4, NOTE.D5, NOTE.E5, NOTE.Fs5, NOTE.G5],
    melodyPattern: [
      0, 2, 3, null, 4, 3, 2, null,
      1, 2, 3, null, 2, null, 0, null,
      2, 3, 4, 5, 4, null, 3, 2,
      1, null, 2, 3, 2, null, null, null,
    ],
    droneNotes: [NOTE.G2, NOTE.D3],
  },
];

export class TravelSoundtrackEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private droneGain: GainNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private isPlaying = false;
  private volume = 0.6;
  private mood: TravelMoodPreset = TRAVEL_MOOD_PRESETS[0];

  public setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.ctx && this.masterGain && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(
        this.volume * 0.65,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public setMood(moodId: TravelMoodId): void {
    const found = TRAVEL_MOOD_PRESETS.find((m) => m.id === moodId);
    if (!found) return;
    const wasPlaying = this.isPlaying;
    this.mood = found;
    this.step = 0;
    if (wasPlaying) {
      this.stopDrone();
      this.startDrone();
      this.restartScheduler();
    }
  }

  public async start(): Promise<boolean> {
    if (this.isPlaying && this.ctx?.state === 'running') return true;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.ratio.value = 3;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.85;

      // Subtle warm stereo-like echo for bansuri and acoustic strings
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.34;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.28;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1850;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.26;

      this.musicBus.connect(compressor);
      this.musicBus.connect(this.delayNode);
      this.delayNode.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(this.delayNode);
      delayFilter.connect(delayWet);
      delayWet.connect(compressor);

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }

    if (this.ctx.state !== 'running') {
      return false;
    }

    this.isPlaying = true;
    this.masterGain?.gain.setTargetAtTime(
      this.volume * 0.65,
      this.ctx.currentTime,
      0.25
    );

    this.startDrone();
    this.restartScheduler();
    return true;
  }

  public stop(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;

    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }

    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
    }
    this.stopDrone();
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.musicBus = null;
      this.delayNode = null;
    }
  }

  private startDrone(): void {
    if (!this.ctx || !this.musicBus) return;
    this.stopDrone();

    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    droneGain.gain.exponentialRampToValueAtTime(0.055, this.ctx.currentTime + 0.8);

    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 320;

    droneGain.connect(droneFilter);
    droneFilter.connect(this.musicBus);
    this.droneGain = droneGain;

    for (const freq of this.mood.droneNotes) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.connect(droneGain);
      osc.start();
      this.droneOscs.push(osc);
    }
  }

  private stopDrone(): void {
    const oscs = this.droneOscs;
    this.droneOscs = [];
    if (this.ctx && this.droneGain) {
      try {
        this.droneGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
      } catch {
        // Ignore already-closed context
      }
    }
    window.setTimeout(() => {
      for (const osc of oscs) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore
        }
      }
    }, 220);
  }

  private restartScheduler(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
    }
    const eighthNoteMs = Math.round((60 / this.mood.bpm / 2) * 1000);
    this.triggerStep();
    this.timerId = window.setInterval(() => {
      this.triggerStep();
    }, eighthNoteMs);
  }

  private triggerStep(): void {
    if (!this.ctx || !this.musicBus || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const stepInBar = this.step % 8;
    const barIndex = Math.floor(this.step / 8) % this.mood.chords.length;
    const chord = this.mood.chords[barIndex];

    // Warm acoustic guitar / santoor arpeggio pattern across 8th-note steps
    const arpMap = [0, 1, 2, 3, 2, 1, 3, 2];
    const chordFreq = chord[arpMap[stepInBar] % chord.length];
    const isDownbeat = stepInBar === 0;
    this.playAcousticPluck(
      chordFreq,
      now,
      isDownbeat ? 0.14 : 0.085,
      isDownbeat ? 1.45 : 0.95
    );

    if (isDownbeat) {
      // Soft bass root pluck
      this.playAcousticPluck(chord[0] / 2, now, 0.11, 1.8);
    }

    // Soft dholak / tabla-style low-mid pulse on beats 1 and 5
    if (stepInBar === 0 || stepInBar === 4) {
      this.playWarmHandDrum(now, stepInBar === 0 ? 115 : 155, stepInBar === 0 ? 0.11 : 0.07);
    } else if (stepInBar === 2 || stepInBar === 6) {
      this.playSoftShaker(now, 0.018);
    }

    // Soothing Bansuri flute lead phrase
    const melIdx = this.mood.melodyPattern[this.step % this.mood.melodyPattern.length];
    if (melIdx !== null && melIdx >= 0 && melIdx < this.mood.melodyScale.length) {
      const freq = this.mood.melodyScale[melIdx];
      this.playBansuriNote(freq, now, 0.55);
    }

    this.step++;
  }

  private playAcousticPluck(
    freq: number,
    startTime: number,
    peakGain: number,
    durationSec: number
  ): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + durationSec);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.05);
  }

  private playBansuriNote(freq: number, startTime: number, durationSec: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    // Gentle upward glide like an expressive Indian flute
    osc.frequency.setValueAtTime(freq * 0.96, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.075);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.2, startTime);
    lfoGain.gain.setValueAtTime(3.0, startTime);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.11, startTime + 0.09);
    gain.gain.setValueAtTime(0.095, startTime + durationSec * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);

    osc.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + durationSec + 0.05);
    lfo.stop(startTime + durationSec + 0.05);
  }

  private playWarmHandDrum(startTime: number, startHz: number, peakGain: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, startTime);
    osc.frequency.exponentialRampToValueAtTime(54, startTime + 0.14);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.2);

    osc.connect(gain);
    gain.connect(this.musicBus);

    osc.start(startTime);
    osc.stop(startTime + 0.24);
  }

  private playSoftShaker(startTime: number, peakGain: number): void {
    if (!this.ctx || !this.musicBus) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 4200;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.045);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.musicBus);
    src.start(startTime);
  }
}
