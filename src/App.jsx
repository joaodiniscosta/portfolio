import { useLayoutEffect } from "react";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Experience from "./components/Experience.jsx";
import Projects from "./components/Projects.jsx";
import Credentials from "./components/Credentials.jsx";
import About from "./components/About.jsx";
import Contact from "./components/Contact.jsx";
import portraitMap from "./assets/portrait-map.webp";
import { begin, ready, watch } from "./lib/entrance.js";
import { LampContext, useLampState } from "./lib/lamp.js";

export default function App() {
  const [lamp, toggleLamp] = useLampState();
  useLayoutEffect(() => {
    let left = false;
    const stop = watch(document);
    ready(portraitMap).then(() => {
      if (!left) begin();
    });
    return () => {
      left = true;
      stop();
    };
  }, []);
  return (
    <LampContext.Provider value={lamp}>
      <a className="skip" href="#experience">
        Skip to content
      </a>
      <Header onToggleLamp={toggleLamp} />
      <main>
        <Hero />
        <Experience />
        <Projects />
        <Credentials />
        <About />
        <Contact />
      </main>
      <footer className="footer section">
        <p>© {new Date().getFullYear()} João Dinis Costa, Vila Nova de Famalicão, Portugal</p>
      </footer>
    </LampContext.Provider>
  );
}
