import { useSynth } from "../audio/useSynth";
import { Oscilloscope } from "./Oscilloscope";
import "./Hero.css";

const STRIP = [
  ["08", "voices"],
  ["16", "oscillators"],
  ["24 dB", "ladder filter"],
  ["61", "keys · aftertouch"],
];

export function Hero() {
  const { powered, togglePower } = useSynth();

  return (
    <section className="hero" id="top">
      <div className="shell hero__inner">
        <p className="eyebrow hero__eyebrow">
          MERIDIAN·8 — Eight-Voice Analog
        </p>

        <h1 className="display hero__title">
          A synthesizer you can
          <br />
          hear before it ships.
        </h1>

        <p className="hero__lede">
          Two oscillators per voice, a discrete 24&nbsp;dB ladder filter, and a
          signal path with no menus between your hands and the sound. The
          display below is wired to that path — move across it to play the
          instrument.
        </p>

        <div className="hero__actions">
          <a className="btn btn--primary" href="#preorder">
            Preorder — $2,400
          </a>
          <button className="btn btn--ghost" onClick={togglePower}>
            {powered ? "◼ Stop sound" : "▸ Hear it now"}
          </button>
        </div>

        <div className="hero__scope">
          <Oscilloscope />
        </div>

        <ul className="hero__strip mono" aria-label="At a glance">
          {STRIP.map(([value, label]) => (
            <li key={label}>
              <span className="hero__stat">{value}</span>
              <span className="hero__statlabel">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
