import { Module } from "./Module";
import "./Specs.css";

const GROUPS: { title: string; rows: [string, string][] }[] = [
  {
    title: "Sound engine",
    rows: [
      ["Voices", "8 · fully analog"],
      ["Oscillators", "2 per voice + sub"],
      ["Waveforms", "Saw · Square · Tri · Sine"],
      ["Filter", "24 dB/oct ladder, resonant"],
      ["Envelopes", "2 × DADSR"],
      ["LFOs", "3 · syncable"],
    ],
  },
  {
    title: "Controls",
    rows: [
      ["Keybed", "61 keys · velocity + aftertouch"],
      ["Panel", "41 knobs · 12 switches"],
      ["Presets", "512 · 0 menus"],
      ["Mod matrix", "16 slots"],
    ],
  },
  {
    title: "Connections",
    rows: [
      ["Audio out", "Balanced ¼\" · stereo"],
      ["CV / Gate", "4 in · 4 out"],
      ["MIDI", "DIN · USB-C"],
      ["Clock", "Analog sync in/out"],
    ],
  },
  {
    title: "Build",
    rows: [
      ["Chassis", "Powder-coated steel · walnut ends"],
      ["Dimensions", "1010 × 360 × 120 mm"],
      ["Weight", "11.4 kg"],
      ["Power", "Universal · 100–240 V"],
    ],
  },
];

export function Specs() {
  return (
    <Module id="spec" label="Specification" signal="rev. C · 2026" patchColor="#e8e0d0">
      <div className="spec">
        {GROUPS.map((g) => (
          <div className="spec__group" key={g.title}>
            <h3 className="spec__title mono">{g.title}</h3>
            <dl className="spec__list">
              {g.rows.map(([k, v]) => (
                <div className="spec__row" key={k}>
                  <dt className="mono">{k}</dt>
                  <dd className="mono">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Module>
  );
}
