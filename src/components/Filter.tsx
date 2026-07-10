import { useEffect, useMemo, useRef, useState } from "react";
import { useSynth } from "../audio/useSynth";
import { Module } from "./Module";
import "./Filter.css";

const N = 160;
const FMIN = 20;
const FMAX = 20000;

// log-spaced probe frequencies, computed once
const FREQS = (() => {
  const f = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    f[i] = FMIN * Math.pow(FMAX / FMIN, i / (N - 1));
  }
  return f;
})();

const W = 100;
const H = 100;

function toDb(mag: number) {
  return 20 * Math.log10(Math.max(mag, 1e-4));
}

export function Filter() {
  const { synth, tone, setTone } = useSynth();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVisible(true),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { line, area, cutoffX } = useMemo(() => {
    const mags = synth.filterResponse(FREQS);
    let d = "";
    for (let i = 0; i < N; i++) {
      const x = (i / (N - 1)) * W;
      const db = toDb(mags[i]);
      // map +18..-48 dB into the plot
      const y = H - ((db + 48) / 66) * H;
      d += `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${Math.max(-10, Math.min(H, y)).toFixed(2)} `;
    }
    const cutoff = 140 * Math.pow(64, tone);
    const cx =
      (Math.log(cutoff / FMIN) / Math.log(FMAX / FMIN)) * W;
    return { line: d.trim(), area: `${d} L${W} ${H} L0 ${H} Z`, cutoffX: cx };
  }, [synth, tone]);

  return (
    <Module
      id="filter"
      label="02 · Ladder Filter"
      signal="24 dB / octave · resonant"
      patchColor="#d5573b"
    >
      <div className="filt" ref={ref}>
        <p className="filt__intro">
          A four-pole ladder, the circuit that gives analog its voice. Sweep the
          cutoff and watch the resonant peak climb — this curve is the exact
          response the instrument is applying right now.
        </p>

        <div className={`filt__plot${visible ? " is-visible" : ""}`}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="filtFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgba(213,87,59,0.30)" />
                <stop offset="1" stopColor="rgba(213,87,59,0)" />
              </linearGradient>
            </defs>
            <line className="filt__cut" x1={cutoffX} y1="0" x2={cutoffX} y2="100" />
            <path className="filt__area" d={area} fill="url(#filtFill)" />
            <path className="filt__curve" d={line} />
          </svg>
          <div className="filt__scale mono" aria-hidden="true">
            <span>20 Hz</span>
            <span>1 k</span>
            <span>20 k</span>
          </div>
        </div>

        <label className="filt__control">
          <span className="mono">Cutoff</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={tone}
            onChange={(e) => setTone(Number(e.target.value))}
            aria-label="Filter cutoff"
          />
          <span className="mono filt__hz">
            {Math.round(140 * Math.pow(64, tone))} Hz
          </span>
        </label>
      </div>
    </Module>
  );
}
