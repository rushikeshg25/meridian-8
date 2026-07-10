# MERIDIAN·8

A landing page for a fictional eight-voice analog polyphonic synthesizer.

The idea: a page selling an instrument should let you *play* it. The hero is
not a headline over a gradient — it's a live oscilloscope wired to the Web
Audio API, so the waveform you see is the sound the page makes. Everything
else is laid out like the front panel of a real synth: silkscreen labels,
hairline module dividers, patch-point dots, and a data-sheet spec grid.

## What's interactive

- **Oscilloscope hero** — press **Play**, then drag across the display: the
  x-axis sets pitch, the y-axis opens the filter. The trace is read straight
  from an `AnalyserNode` on the live signal. Muted, it draws a synthesized
  fallback so the instrument is alive before you press anything. Keyboard:
  arrow keys adjust pitch and tone.
- **Oscillators** — pick a waveform (saw / square / triangle / sine); the
  hero updates the instant you do.
- **Ladder filter** — a frequency-response curve that reveals on scroll and
  redraws as you sweep the cutoff slider.
- **Envelope** — a draggable ADSR with handles for attack, sustain, and
  release.

## Design system

- **Palette** — "tungsten studio at midnight": a warm graphite panel
  (`#17130F`) with amber, teal-phosphor, and oxblood accents.
- **Type** — Bricolage Grotesque (display), Hanken Grotesk (body), Space Mono
  (labels and data).

## Run it

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build
npm run preview  # serve the production build
```

Requires a browser gesture (the Play control) before any sound — as browsers
require. Respects `prefers-reduced-motion`, keyboard focus, and reflows down
to small phones.

## Stack

Vite · React 19 · TypeScript · Web Audio API · Canvas 2D. No UI or audio
libraries — the synth graph and the scope are hand-built in `src/audio/` and
`src/components/`.
