/* ============================================================
   Shared synth state

   One Synth instance for the whole page. The nav Play toggle,
   the waveform picker, the oscilloscope and the readouts all
   talk to it through this context so the page behaves like a
   single instrument rather than a set of disconnected widgets.
   ============================================================ */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Synth, noteFromHz, type Waveform } from "./synth";

interface SynthState {
  powered: boolean;
  waveform: Waveform;
  pitchHz: number;
  tone: number;
  note: string;
  synth: Synth;
  togglePower: () => Promise<void>;
  setWaveform: (w: Waveform) => void;
  setPitch: (hz: number) => void;
  setTone: (t: number) => void;
}

const SynthContext = createContext<SynthState | null>(null);

export function SynthProvider({ children }: { children: ReactNode }) {
  const synthRef = useRef<Synth | null>(null);
  if (synthRef.current === null) synthRef.current = new Synth();
  const synth = synthRef.current;

  const [powered, setPowered] = useState(false);
  const [waveform, setWaveformState] = useState<Waveform>(synth.waveform);
  const [pitchHz, setPitchState] = useState(440);
  const [tone, setToneState] = useState(0.55);

  const togglePower = useCallback(async () => {
    if (synth.running) {
      synth.stop();
      setPowered(false);
    } else {
      await synth.start();
      setPowered(true);
    }
  }, [synth]);

  const setWaveform = useCallback(
    (w: Waveform) => {
      synth.setWaveform(w);
      setWaveformState(w);
    },
    [synth],
  );

  const setPitch = useCallback(
    (hz: number) => {
      synth.setPitch(hz);
      setPitchState(hz);
    },
    [synth],
  );

  const setTone = useCallback(
    (t: number) => {
      synth.setTone(t);
      setToneState(t);
    },
    [synth],
  );

  const value = useMemo<SynthState>(
    () => ({
      powered,
      waveform,
      pitchHz,
      tone,
      note: noteFromHz(pitchHz),
      synth,
      togglePower,
      setWaveform,
      setPitch,
      setTone,
    }),
    [
      powered,
      waveform,
      pitchHz,
      tone,
      synth,
      togglePower,
      setWaveform,
      setPitch,
      setTone,
    ],
  );

  return (
    <SynthContext.Provider value={value}>{children}</SynthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSynth(): SynthState {
  const ctx = useContext(SynthContext);
  if (!ctx) throw new Error("useSynth must be used within <SynthProvider>");
  return ctx;
}
