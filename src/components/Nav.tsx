import { useSynth } from "../audio/useSynth";
import "./Nav.css";

export function Nav() {
  const { powered, togglePower } = useSynth();

  return (
    <header className="nav">
      <div className="nav__inner shell">
        <a className="nav__brand" href="#top" aria-label="MERIDIAN·8 home">
          <span className="nav__mark" aria-hidden="true" />
          <span className="nav__wordmark">
            MERIDIAN<span className="nav__dot">·</span>8
          </span>
        </a>

        <nav className="nav__links" aria-label="Sections">
          <a href="#oscillators">Voice</a>
          <a href="#filter">Filter</a>
          <a href="#spec">Spec</a>
        </nav>

        <div className="nav__power">
          <span
            className={`nav__led${powered ? " is-on" : ""}`}
            aria-hidden="true"
          />
          <button
            className="btn btn--ghost nav__play"
            onClick={togglePower}
            aria-pressed={powered}
          >
            {powered ? "◼ Stop" : "▸ Play"}
            <span className="sr-only">
              {powered ? " sound (currently on)" : " sound (currently off)"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
