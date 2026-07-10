/* ============================================================
   MERIDIAN·8 audio engine

   A deliberately small Web Audio graph that mirrors the
   instrument's signal path so the page can be heard, not just
   read:

     osc A ┐
           ├─▶ mix ─▶ ladder (lowpass) ─▶ VCA ─▶ analyser ─▶ out
     osc B ┘

   Nothing sounds until start() is called from a user gesture,
   which browsers require anyway.
   ============================================================ */

export type Waveform = "sine" | "sawtooth" | "square" | "triangle";

const A4 = 440;
/** Musical range the hero maps the pointer across: A1 → A5. */
export const PITCH_RANGE = { min: 55, max: 880 } as const;

export class Synth {
  private ctx: AudioContext | null = null;
  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private mix: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private vca: GainNode | null = null;
  private analyser: AnalyserNode | null = null;

  private _running = false;
  private _waveform: Waveform = "sawtooth";
  private _pitch = A4;
  private _tone = 0.55; // 0..1 → cutoff + resonance

  get running() {
    return this._running;
  }
  get waveform() {
    return this._waveform;
  }

  /** Build the graph lazily; called on first start(). */
  private build() {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();

    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const mix = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const vca = ctx.createGain();
    const analyser = ctx.createAnalyser();

    oscA.type = this._waveform;
    oscB.type = this._waveform;
    oscB.detune.value = 8; // gentle two-oscillator shimmer
    mix.gain.value = 0.5;

    filter.type = "lowpass";
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.6;
    vca.gain.value = 0; // silent until start ramps it up

    oscA.connect(mix);
    oscB.connect(mix);
    mix.connect(filter);
    filter.connect(vca);
    vca.connect(analyser);
    analyser.connect(ctx.destination);

    oscA.start();
    oscB.start();

    this.ctx = ctx;
    this.oscA = oscA;
    this.oscB = oscB;
    this.mix = mix;
    this.filter = filter;
    this.vca = vca;
    this.analyser = analyser;

    this.applyPitch(0);
    this.applyTone(0);
  }

  /** Start sound. Must be triggered by a user gesture. */
  async start() {
    if (!this.ctx) this.build();
    if (this.ctx!.state === "suspended") await this.ctx!.resume();
    const t = this.ctx!.currentTime;
    this.vca!.gain.cancelScheduledValues(t);
    this.vca!.gain.setTargetAtTime(0.16, t, 0.03);
    this._running = true;
  }

  /** Fade out but keep the graph alive for a quick restart. */
  stop() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.vca!.gain.cancelScheduledValues(t);
    this.vca!.gain.setTargetAtTime(0, t, 0.04);
    this._running = false;
  }

  setWaveform(w: Waveform) {
    this._waveform = w;
    if (this.oscA && this.oscB) {
      this.oscA.type = w;
      this.oscB.type = w;
    }
  }

  /** Set absolute pitch in Hz. */
  setPitch(hz: number) {
    this._pitch = clamp(hz, PITCH_RANGE.min, PITCH_RANGE.max);
    this.applyPitch(0.02);
  }

  /** Tone control, 0..1, opens the filter and adds resonance. */
  setTone(t: number) {
    this._tone = clamp(t, 0, 1);
    this.applyTone(0.05);
  }

  private applyPitch(glide: number) {
    if (!this.ctx || !this.oscA || !this.oscB) return;
    const t = this.ctx.currentTime;
    this.oscA.frequency.setTargetAtTime(this._pitch, t, glide + 0.001);
    this.oscB.frequency.setTargetAtTime(this._pitch, t, glide + 0.001);
  }

  private applyTone(glide: number) {
    if (!this.ctx || !this.filter) return;
    const t = this.ctx.currentTime;
    // exponential cutoff feels musical: ~140 Hz → ~9 kHz
    const cutoff = 140 * Math.pow(64, this._tone);
    const q = 1 + this._tone * 9;
    this.filter.frequency.setTargetAtTime(cutoff, t, glide + 0.001);
    this.filter.Q.setTargetAtTime(q, t, glide + 0.001);
  }

  getAnalyser() {
    return this.analyser;
  }

  /**
   * Magnitude response of the current filter across `freqs` (Hz),
   * used to draw the FILTER module's live curve. Falls back to a
   * pure-maths model when the graph isn't built yet.
   */
  filterResponse(freqs: Float32Array): Float32Array {
    const mag = new Float32Array(freqs.length);
    if (this.filter) {
      const phase = new Float32Array(freqs.length);
      this.filter.getFrequencyResponse(freqs, mag, phase);
      return mag;
    }
    const cutoff = 140 * Math.pow(64, this._tone);
    const q = 1 + this._tone * 9;
    for (let i = 0; i < freqs.length; i++) {
      const r = freqs[i] / cutoff;
      const denom = Math.sqrt(
        Math.pow(1 - r * r, 2) + Math.pow(r / q, 2),
      );
      mag[i] = 1 / denom;
    }
    return mag;
  }

  dispose() {
    this.stop();
    void this.ctx?.close();
    this.ctx = null;
  }
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

/** Nearest note name for a frequency — used in the readouts. */
const NOTE_NAMES = [
  "A",
  "A♯",
  "B",
  "C",
  "C♯",
  "D",
  "D♯",
  "E",
  "F",
  "F♯",
  "G",
  "G♯",
];
export function noteFromHz(hz: number): string {
  const semisFromA4 = Math.round(12 * Math.log2(hz / A4));
  const octave = 4 + Math.floor((semisFromA4 + 9) / 12);
  const idx = ((semisFromA4 % 12) + 12) % 12;
  return `${NOTE_NAMES[idx]}${octave}`;
}
