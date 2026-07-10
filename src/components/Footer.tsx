import "./Footer.css";

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer__inner">
        <div className="footer__brand">
          <span className="footer__wordmark display">
            MERIDIAN<span className="footer__dot">·</span>8
          </span>
          <p className="footer__tag mono">Analog instruments, built to order.</p>
        </div>

        <nav className="footer__cols" aria-label="Footer">
          <div>
            <h4 className="mono">Instrument</h4>
            <a href="#oscillators">Voice</a>
            <a href="#filter">Filter</a>
            <a href="#spec">Specification</a>
          </div>
          <div>
            <h4 className="mono">Company</h4>
            <a href="#">The workshop</a>
            <a href="#">Service &amp; repair</a>
            <a href="#">Contact</a>
          </div>
        </nav>
      </div>
      <div className="shell footer__fine mono">
        <span>© 2026 Meridian Instruments</span>
        <span>Handbuilt in Portland, OR</span>
      </div>
    </footer>
  );
}
