import { useSynth } from "../audio/useSynth";
import type { Waveform } from "../audio/synth";
import { Module } from "./Module";
import "./Oscillators.css";

const WAVES: { id: Waveform; name: string; path: string; blurb: string }[] = [
  {
    id: "sawtooth",
    name: "Saw",
    path: "M2 20 L14 4 L14 20 L26 4 L26 20 L38 4",
    blurb: "Every harmonic. The brass, the strings, the bite.",
  },
  {
    id: "square",
    name: "Square",
    path: "M2 20 L2 4 L14 4 L14 20 L26 20 L26 4 L38 4 L38 20",
    blurb: "Odd harmonics only. Hollow, woody, reedy.",
  },
  {
    id: "triangle",
    name: "Triangle",
    path: "M2 20 L8 4 L20 20 L32 4 L38 20",
    blurb: "A softened square. Flutes and gentle leads.",
  },
  {
    id: "sine",
    name: "Sine",
    path: "M2 12 Q8 -2 14 12 T26 12 T38 12",
    blurb: "One pure tone. Sub-bass and glass bells.",
  },
];

export function Oscillators() {
  const { waveform, setWaveform } = useSynth();
  const active = WAVES.find((w) => w.id === waveform) ?? WAVES[0];

  return (
    <Module label="01 · Oscillators" signal="OSC → FILTER" patchColor="#57e0d0">
      <div className="osc">
        <p className="osc__intro">
          Two analog oscillators per voice. Pick a shape — the display up top
          updates the instant you do.
        </p>

        <div className="osc__grid" role="radiogroup" aria-label="Oscillator waveform">
          {WAVES.map((w) => (
            <button
              key={w.id}
              role="radio"
              aria-checked={w.id === waveform}
              className={`osc__cell${w.id === waveform ? " is-active" : ""}`}
              onClick={() => setWaveform(w.id)}
            >
              <svg viewBox="0 0 40 24" className="osc__wave" aria-hidden="true">
                <path d={w.path} fill="none" strokeWidth="2" strokeLinejoin="round" />
              </svg>
              <span className="osc__name mono">{w.name}</span>
            </button>
          ))}
        </div>

        <p className="osc__blurb mono" aria-live="polite">
          {active.blurb}
        </p>
      </div>
    </Module>
  );
}
