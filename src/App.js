import React, { useLayoutEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Credentials from "./components/Credentials";
import About from "./components/About";
import Contact from "./components/Contact";
import portraitMap from "./Assets/portrait-map.webp";
import { begin, ready, watch } from "./lib/entrance";
import { LampContext, useLampState } from "./lib/lamp";

export default function App() {
  const [lamp, toggleLamp] = useLampState();
  useLayoutEffect(() => {
    let left = false;
    const stop = watch(document);
    ready(portraitMap).then(() => { if (!left) begin(); });
    return () => { left = true; stop(); };
  }, []);
  return (
    <LampContext.Provider value={lamp}>
      <a className="skip" href="#experience">Skip to content</a>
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
