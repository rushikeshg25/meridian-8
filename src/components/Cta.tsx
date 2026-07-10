import { useSynth } from "../audio/useSynth";
import "./Cta.css";

export function Cta() {
  const { powered, togglePower } = useSynth();

  return (
    <section className="cta" id="preorder">
      <div className="shell cta__inner">
        <p className="eyebrow cta__eyebrow">Preorder — first run of 500</p>
        <h2 className="display cta__title">
          Reserve number
          <span className="cta__num"> 001–500</span>
        </h2>
        <p className="cta__body">
          Each MERIDIAN·8 is built to order and calibrated by hand. Reserve with
          a deposit today; the balance is due only when yours ships. First
          instruments leave the bench spring 2026.
        </p>

        <div className="cta__actions">
          <a className="btn btn--primary" href="#">
            Reserve for $200
          </a>
          <button className="btn btn--ghost" onClick={togglePower}>
            {powered ? "◼ Stop the demo" : "▸ Play one more time"}
          </button>
        </div>

        <dl className="cta__terms mono">
          <div>
            <dt>Price</dt>
            <dd>$2,400</dd>
          </div>
          <div>
            <dt>Ships</dt>
            <dd>Spring 2026</dd>
          </div>
          <div>
            <dt>Warranty</dt>
            <dd>5 years</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
