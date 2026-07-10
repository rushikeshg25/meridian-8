import { useCallback, useEffect, useRef } from "react";
import { useSynth } from "../audio/useSynth";
import { PITCH_RANGE, type Waveform } from "../audio/synth";
import "./Oscilloscope.css";

const TEAL = "#57e0d0";
const AMBER = "#f5a742";

/** Shape of one cycle for the muted fallback trace. */
function sample(w: Waveform, phase: number): number {
  const p = phase - Math.floor(phase);
  switch (w) {
    case "sine":
      return Math.sin(p * Math.PI * 2);
    case "square":
      return p < 0.5 ? 1 : -1;
    case "triangle":
      return 4 * Math.abs(p - 0.5) - 1;
    case "sawtooth":
    default:
      return 2 * p - 1;
  }
}

const { min, max } = PITCH_RANGE;

export function Oscilloscope() {
  const { synth, powered, waveform, pitchHz, tone, note, setPitch, setTone } =
    useSynth();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  /** Map a pointer position within the scope to pitch + tone. */
  const setFromPoint = useCallback(
    (clientX: number, clientY: number) => {
      const el = canvasRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const fx = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      const fy = Math.min(1, Math.max(0, (clientY - r.top) / r.height));
      setPitch(min * Math.pow(max / min, fx)); // log scale across the range
      setTone(1 - fy); // top = brighter
    },
    [setPitch, setTone],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      // Mouse hover updates freely; touch only fires move while pressed.
      setFromPoint(e.clientX, e.clientY);
    },
    [setFromPoint],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setFromPoint(e.clientX, e.clientY);
    },
    [setFromPoint],
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const semitone = Math.pow(2, 1 / 12);
      switch (e.key) {
        case "ArrowRight":
          setPitch(Math.min(max, pitchHz * semitone));
          break;
        case "ArrowLeft":
          setPitch(Math.max(min, pitchHz / semitone));
          break;
        case "ArrowUp":
          setTone(Math.min(1, tone + 0.06));
          break;
        case "ArrowDown":
          setTone(Math.max(0, tone - 0.06));
          break;
        default:
          return;
      }
      e.preventDefault();
    },
    [pitchHz, tone, setPitch, setTone],
  );

  // Keep the latest reactive values available to the draw loop
  // without re-subscribing the animation frame on every change.
  const state = useRef({ powered, waveform, pitchHz, tone });
  state.current = { powered, waveform, pitchHz, tone };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const buffer = new Float32Array(2048);
    let t0 = performance.now();

    const grid = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(232, 224, 208, 0.05)";
      ctx.lineWidth = 1;
      const stepX = w / 12;
      const stepY = h / 6;
      ctx.beginPath();
      for (let x = stepX; x < w; x += stepX) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = stepY; y < h; y += stepY) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      // brighter centre axis
      ctx.strokeStyle = "rgba(232, 224, 208, 0.12)";
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
    };

    const trace = (points: (i: number, n: number) => number, n: number) => {
      const mid = h / 2;
      const amp = h * 0.34;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * w;
        const y = mid - points(i, n) * amp;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      // teal phosphor glow, doubled for bloom
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(87, 224, 208, 0.22)";
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = TEAL;
      ctx.lineWidth = 2;
      ctx.shadowColor = TEAL;
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    const draw = (now: number) => {
      const s = state.current;
      grid();

      const analyser = synth.getAnalyser();
      if (s.powered && analyser) {
        // live signal straight from the graph
        const n = analyser.fftSize;
        analyser.getFloatTimeDomainData(buffer);
        trace((i) => buffer[i] * 1.6, n);
      } else {
        // muted fallback: synthesize a slowly drifting waveform so
        // the instrument looks alive before anyone presses Play
        const elapsed = reduced ? 0 : (now - t0) / 1000;
        const cycles = 1.4 + (s.pitchHz / 880) * 3.2;
        const drift = elapsed * 0.35;
        const brightness = 0.35 + s.tone * 0.65;
        trace((i, n) => {
          const phase = (i / n) * cycles + drift;
          return sample(s.waveform, phase) * brightness;
        }, 512);
      }

      // sweeping readout beam
      if (!reduced) {
        const beam = ((now / 1000) % 4) / 4;
        const bx = beam * w;
        const g = ctx.createLinearGradient(bx - 40, 0, bx + 40, 0);
        g.addColorStop(0, "rgba(245,167,66,0)");
        g.addColorStop(0.5, "rgba(245,167,66,0.10)");
        g.addColorStop(1, "rgba(245,167,66,0)");
        ctx.fillStyle = g;
        ctx.fillRect(bx - 40, 0, 80, h);
      }

      if (!reduced) rafRef.current = requestAnimationFrame(draw);
    };

    if (reduced) {
      draw(performance.now());
    } else {
      rafRef.current = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [synth]);

  const cutoffHz = Math.round(140 * Math.pow(64, tone));
  const posX = Math.log(pitchHz / min) / Math.log(max / min);

  return (
    <div
      className="scope"
      data-powered={powered}
      role="slider"
      tabIndex={0}
      aria-label="Oscilloscope — drag to set pitch and tone"
      aria-valuetext={`${note}, ${Math.round(pitchHz)} hertz, filter ${cutoffHz} hertz`}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(pitchHz)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onKeyDown={onKeyDown}
    >
      <canvas ref={canvasRef} className="scope__canvas" aria-hidden="true" />
      <div
        className="scope__crosshair"
        aria-hidden="true"
        style={{ left: `${posX * 100}%`, top: `${(1 - tone) * 100}%` }}
      />
      <div className="scope__frame" aria-hidden="true" />
      <div className="scope__readout mono">
        <span style={{ color: AMBER }}>●</span> {powered ? "LIVE" : "STANDBY"}
      </div>
      <div className="scope__values mono" aria-hidden="true">
        <span>{note}</span>
        <span>{Math.round(pitchHz)} Hz</span>
        <span>Ø {cutoffHz} Hz</span>
      </div>
      <div className="scope__hint mono" aria-hidden="true">
        drag to play · ← → pitch · ↑ ↓ tone
      </div>
    </div>
  );
}
