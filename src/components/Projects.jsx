import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { projects } from "../content.js";
import { between, settle } from "../lib/entrance.js";
import { drawGround, drawSeal, prepare, sealFromText } from "../lib/guilloche.js";
import { calm, useLamp } from "../lib/lamp.js";
import Akhet from "./Akhet.jsx";
import { inksOf, useCanvas } from "./Seal.jsx";
import Sentinel from "./Sentinel.jsx";

/** Plays a project's demo over the page. Esc, the button and a click outside all close it. */
function Demo({ project, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute("open", "");
    document.documentElement.classList.add("menu-open");
    return () => document.documentElement.classList.remove("menu-open");
  }, []);
  const close = () => (ref.current.close ? ref.current.close() : onClose());

  return (
    <dialog
      ref={ref}
      className="demo"
      aria-label={`Demo of ${project.title}`}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && close()}
    >
      <div className="demo-inner">
        <video src={project.demo} controls autoPlay={!calm()} muted loop playsInline />
        <div className="demo-bar">
          <p>{project.title}</p>
          <a className="button" href={project.app} target="_blank" rel="noopener noreferrer">
            Open the app
          </a>
          <button type="button" className="button is-quiet" onClick={close}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}

function Note({ project, onDemo }) {
  const lamp = useLamp();
  const seal = useMemo(() => sealFromText(project.title), [project.title]);
  const tilt = useRef(0);
  const link = project.app || project.href;

  const paint = (canvas, come = far.current) => {
    const p = prepare(canvas);
    if (!p) return;
    const inks = inksOf(canvas);
    // The ground is drawn from left to right, and then the seal.
    p.ctx.save();
    p.ctx.globalAlpha = lamp ? 0.3 : 0.26;
    if (come < 1) {
      p.ctx.beginPath();
      p.ctx.rect(0, 0, p.w * settle(between(come, 0, 0.5)), p.h);
      p.ctx.clip();
    }
    drawGround(p.ctx, p.w, p.h, seal, inks[0], tilt.current);
    p.ctx.restore();
    // The seal is on the right; on phones it rises from the bottom edge.
    const narrow = p.w < 520;
    const r = narrow ? p.w * 0.47 : Math.min(p.h * 0.62, p.w * 0.33);
    const [x, y] = narrow ? [p.w * 0.5, p.h - 14] : [p.w - r * 0.72, p.h * 0.5];
    drawSeal(p.ctx, x, y, r, seal, inks, { tilt: tilt.current * 2, come: between(come, 0.16, 1) });
  };
  const [ref, far] = useCanvas(paint, [lamp, seal]);

  // Tilting a note: the weave shifts with the pointer, or with the scroll on touch screens.
  useEffect(() => {
    if (calm()) return undefined;
    const el = ref.current;
    let frame = 0;
    const draw = () => {
      frame = 0;
      paint(el);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const mouse = window.matchMedia("(hover: hover)").matches;
    const card = el.parentElement;
    const onMove = (e) => {
      const b = card.getBoundingClientRect();
      tilt.current = ((e.clientX - b.left) / b.width - 0.5) * 2.4;
      queue();
    };
    const onScroll = () => {
      const b = card.getBoundingClientRect();
      if (b.bottom < 0 || b.top > window.innerHeight) return;
      tilt.current = (b.top / window.innerHeight - 0.4) * 2;
      queue();
    };
    if (mouse) card.addEventListener("pointermove", onMove);
    else window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      card.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lamp]);

  return (
    <li className={`note is-${project.tone}`}>
      <canvas ref={ref} aria-hidden="true" />
      <div className="note-text">
        <h3>
          {link ? (
            <a href={link} target="_blank" rel="noopener noreferrer">
              {project.title}
            </a>
          ) : (
            project.title
          )}
        </h3>
        <p>{project.summary}</p>
        <p className="stack">{project.stack}</p>
        <p className="note-actions">
          {project.app && (
            <a className="note-open" href={project.app} target="_blank" rel="noopener noreferrer">
              Open the app<span className="sr">: {project.title}</span>
            </a>
          )}
          {project.demo && (
            <button type="button" onClick={() => onDemo(project)}>
              Demo <span className="sr">of {project.title}</span>
            </button>
          )}
          {project.status && <span>{project.status}</span>}
          {project.href && (
            <a href={project.href} target="_blank" rel="noopener noreferrer">
              {project.app ? "Code" : "See the code"} <span className="sr">of {project.title}</span>
            </a>
          )}
        </p>
      </div>
    </li>
  );
}

export default function Projects() {
  const [demo, setDemo] = useState(null);
  const closeDemo = useCallback(() => setDemo(null), []);
  return (
    <section id="projects" className="projects" aria-labelledby="projects-title">
      <div className="section is-tight">
        <h2 id="projects-title">Things I’ve built</h2>
      </div>
      <div className="section notes">
        <Akhet onDemo={setDemo} />
        <ul>
          {projects.map((p) => (
            <Note key={p.title} project={p} onDemo={setDemo} />
          ))}
        </ul>
      </div>
      <Sentinel />
      {demo && <Demo project={demo} onClose={closeDemo} />}
    </section>
  );
}
