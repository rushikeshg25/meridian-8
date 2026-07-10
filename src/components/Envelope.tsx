import { useCallback, useRef, useState } from "react";
import { Module } from "./Module";
import "./Envelope.css";

type Handle = "attack" | "sustain" | "release";
interface Adsr {
  a: number;
  d: number;
  s: number;
  r: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// geometry of the plotted envelope inside the 0..100 viewBox
const X0 = 4;
const TOP = 10;
const BOTTOM = 90;
const SEG = 24; // max px width a time control can occupy
const HOLD = 20; // fixed sustain-hold width

export function Envelope() {
  const [adsr, setAdsr] = useState<Adsr>({ a: 0.25, d: 0.35, s: 0.6, r: 0.45 });
  const dragRef = useRef<Handle | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const xA = X0 + adsr.a * SEG;
  const xD = xA + adsr.d * SEG;
  const xS = xD + HOLD;
  const xR = xS + adsr.r * SEG;
  const yS = BOTTOM - adsr.s * (BOTTOM - TOP);

  const path = `M${X0} ${BOTTOM} L${xA} ${TOP} L${xD} ${yS} L${xS} ${yS} L${xR} ${BOTTOM}`;

  const toLocal = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const r = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    };
  };

  const onMove = useCallback((e: React.PointerEvent) => {
    const h = dragRef.current;
    if (!h) return;
    const { x, y } = toLocal(e);
    setAdsr((prev) => {
      const next = { ...prev };
      if (h === "attack") {
        next.a = clamp01((x - X0) / SEG);
      } else if (h === "sustain") {
        const aX = X0 + prev.a * SEG;
        next.d = clamp01((x - aX) / SEG);
        next.s = clamp01((BOTTOM - y) / (BOTTOM - TOP));
      } else {
        const sX = X0 + prev.a * SEG + prev.d * SEG + HOLD;
        next.r = clamp01((x - sX) / SEG);
      }
      return next;
    });
  }, []);

  const grab = (h: Handle) => (e: React.PointerEvent) => {
    dragRef.current = h;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const release = () => {
    dragRef.current = null;
  };

  const nudge = (h: Handle, dir: number) => (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const delta = (e.key === "ArrowRight" ? 0.05 : -0.05) * dir;
    setAdsr((p) => {
      const key = h === "attack" ? "a" : h === "release" ? "r" : "d";
      return { ...p, [key]: clamp01(p[key] + delta) };
    });
  };

  const ms = (v: number, max: number) => `${Math.round(v * max)} ms`;

  return (
    <Module label="03 · Envelope" signal="how each note speaks" patchColor="#f5a742">
      <div className="env">
        <p className="env__intro">
          The amplitude contour every note follows, from key-down to release.
          Drag the handles — attack at the peak, sustain in the middle, release
          at the tail.
        </p>

        <svg
          ref={svgRef}
          className="env__plot"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          onPointerMove={onMove}
          onPointerUp={release}
          onPointerLeave={release}
          role="group"
          aria-label="Draggable ADSR envelope"
        >
          <line className="env__axis" x1="0" y1={BOTTOM} x2="100" y2={BOTTOM} />
          <path className="env__fill" d={`${path} L${xR} ${BOTTOM} Z`} />
          <path className="env__line" d={path} />

          <circle
            className="env__handle"
            cx={xA}
            cy={TOP}
            r="2.6"
            tabIndex={0}
            role="slider"
            aria-label="Attack time"
            aria-valuenow={Math.round(adsr.a * 100)}
            onPointerDown={grab("attack")}
            onKeyDown={nudge("attack", 1)}
          />
          <circle
            className="env__handle"
            cx={xD}
            cy={yS}
            r="2.6"
            tabIndex={0}
            role="slider"
            aria-label="Decay and sustain"
            aria-valuenow={Math.round(adsr.s * 100)}
            onPointerDown={grab("sustain")}
            onKeyDown={nudge("sustain", 1)}
          />
          <circle
            className="env__handle"
            cx={xR}
            cy={BOTTOM}
            r="2.6"
            tabIndex={0}
            role="slider"
            aria-label="Release time"
            aria-valuenow={Math.round(adsr.r * 100)}
            onPointerDown={grab("release")}
            onKeyDown={nudge("release", 1)}
          />
        </svg>

        <dl className="env__values mono">
          <div>
            <dt>Attack</dt>
            <dd>{ms(adsr.a, 1500)}</dd>
          </div>
          <div>
            <dt>Decay</dt>
            <dd>{ms(adsr.d, 1500)}</dd>
          </div>
          <div>
            <dt>Sustain</dt>
            <dd>{Math.round(adsr.s * 100)} %</dd>
          </div>
          <div>
            <dt>Release</dt>
            <dd>{ms(adsr.r, 2500)}</dd>
          </div>
        </dl>
      </div>
    </Module>
  );
}
