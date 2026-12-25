import React, { useEffect, useMemo, useRef } from "react";
import { projects } from "../content";
import { drawGround, drawSeal, prepare, sealFromText } from "../lib/guilloche";
import { calm, useLamp } from "../lib/lamp";
import { inksOf, useCanvas } from "./Seal";
import Sentinel from "./Sentinel";

function Note({ project }) {
  const lamp = useLamp();
  const seal = useMemo(() => sealFromText(project.title), [project.title]);
  const tilt = useRef(0);

  const paint = (canvas) => {
    const p = prepare(canvas);
    if (!p) return;
    const inks = inksOf(canvas);
    p.ctx.globalAlpha = lamp ? 0.3 : 0.26;
    drawGround(p.ctx, p.w, p.h, seal, inks[0], tilt.current);
    p.ctx.globalAlpha = 1;
    // Wide notes carry the seal on the right; on phones it rises from the bottom edge.
    const narrow = p.w < 520;
    const r = narrow ? p.w * 0.47 : Math.min(p.h * 0.62, p.w * 0.33);
    const [x, y] = narrow ? [p.w * 0.5, p.h - 14] : [p.w - r * 0.72, p.h * 0.5];
    drawSeal(p.ctx, x, y, r, seal, inks, { tilt: tilt.current * 2 });
  };
  const ref = useCanvas(paint, [lamp, seal]);

  // Tilting a note: the weave shifts with the pointer, or with the scroll on touch screens.
  useEffect(() => {
    if (calm()) return undefined;
    const el = ref.current;
    let frame = 0;
    const draw = () => { frame = 0; paint(el); };
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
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
    <li className={`note is-${project.tone}${project.wide ? " is-wide" : ""}`}>
      <canvas ref={ref} aria-hidden="true" />
      <div className="note-text">
        <h3>
          <a href={project.href} target="_blank" rel="noopener noreferrer">{project.title}</a>
        </h3>
        <p>{project.summary}</p>
        <p className="stack">{project.stack}</p>
      </div>
    </li>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="projects" aria-labelledby="projects-title">
      <div className="section is-tight"><h2 id="projects-title">Things I’ve built</h2></div>
      <Sentinel />
      <ul className="section notes">
        {projects.map((p) => <Note key={p.title} project={p} />)}
      </ul>
    </section>
  );
}
