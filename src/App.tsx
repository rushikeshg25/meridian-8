import { SynthProvider } from "./audio/useSynth";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Oscillators } from "./components/Oscillators";
import { Filter } from "./components/Filter";
import { Envelope } from "./components/Envelope";
import { Specs } from "./components/Specs";
import { Cta } from "./components/Cta";
import { Footer } from "./components/Footer";
import "./App.css";

export default function App() {
  return (
    <SynthProvider>
      <a className="skip-link" href="#top">
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />

        <div className="shell page__stack">
          <div className="page__row" id="oscillators">
            <Oscillators />
            <Envelope />
          </div>
          <Filter />
          <Specs />
        </div>

        <Cta />
      </main>
      <Footer />
    </SynthProvider>
  );
}
