import { useEffect, useRef, useState } from "react";
import { akhet } from "../content.js";
import { drawGround, drawSeal, prepare, sealFromText } from "../lib/guilloche.js";
import { between, settle } from "../lib/entrance.js";
import { calm, useLamp } from "../lib/lamp.js";
import { inksOf, useCanvas } from "./Seal.jsx";

const seal = sealFromText("Akhet");
const share = ([, tried, stuck]) => stuck / tried;

/** The main project, as the largest note. Its seal comes undone by as much as the deposits of the chosen size that were stuck. */
export default function Akhet({ onDemo }) {
  const lamp = useLamp();
  const [size, setSize] = useState(akhet.sizes.length - 1);
  const goal = share(akhet.sizes[size]);
  const damage = useRef(goal);
  const room = useRef(null);
  const scale = useRef(null);

  const paint = (canvas, come = far.current) => {
    const p = prepare(canvas);
    if (!p) return;
    const inks = inksOf(canvas);
    p.ctx.save();
    p.ctx.globalAlpha = lamp ? 0.26 : 0.2;
    if (come < 1) {
      p.ctx.beginPath();
      p.ctx.rect(0, 0, p.w * settle(between(come, 0, 0.5)), p.h);
      p.ctx.clip();
    }
    drawGround(p.ctx, p.w, p.h, seal, inks[0]);
    p.ctx.restore();
    // The seal stands in the room that the layout leaves for it, and the ground fades out before the sizes begin.
    const [a, b, c] = [canvas, room.current, scale.current].map((el) => el.getBoundingClientRect());
    const end = c.top - a.top;
    const fade = p.ctx.createLinearGradient(0, end - 130, 0, end);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(1, "#000");
    p.ctx.save();
    p.ctx.globalCompositeOperation = "destination-out";
    p.ctx.fillStyle = fade;
    p.ctx.fillRect(0, end - 130, p.w, p.h);
    p.ctx.restore();
    drawSeal(
      p.ctx,
      b.left - a.left + b.width / 2,
      b.top - a.top + b.height / 2,
      Math.min(b.width, b.height) / 2,
      seal,
      inks,
      { damage: damage.current, line: 0.9, come: between(come, 0.16, 1) },
    );
  };
  const [ref, far] = useCanvas(paint, [lamp]);

  useEffect(() => {
    const from = damage.current;
    if (from === goal) return undefined;
    if (calm()) {
      damage.current = goal;
      paint(ref.current);
      return undefined;
    }
    let frame = 0;
    let start = 0;
    const step = (now) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / 600);
      damage.current = from + (goal - from) * settle(t);
      paint(ref.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal]);

  return (
    <article className="note is-main" aria-labelledby="akhet-title">
      <canvas ref={ref} aria-hidden="true" />
      <div className="note-text">
        <h3 id="akhet-title">
          <a href={akhet.app} target="_blank" rel="noopener noreferrer">
            {akhet.title}
          </a>
        </h3>
        <p className="main-question">{akhet.question}</p>
        <p>{akhet.summary}</p>
        <p className="stack">{akhet.stack}</p>
        <p className="note-actions">
          <a className="note-open" href={akhet.app} target="_blank" rel="noopener noreferrer">
            Open the app<span className="sr">: {akhet.title}</span>
          </a>
          <button type="button" onClick={() => onDemo(akhet)}>
            Demo <span className="sr">of {akhet.title}</span>
          </button>
          <a href={akhet.href} target="_blank" rel="noopener noreferrer">
            Code <span className="sr">of {akhet.title}</span>
          </a>
        </p>
      </div>
      <div ref={room} className="main-seal" aria-hidden="true" />
      <fieldset ref={scale} className="scale">
        <legend>{akhet.finding}</legend>
        <div className="scale-sizes">
          {akhet.sizes.map((s, i) => (
            <label key={s[0]}>
              <input type="radio" name="deposit" checked={i === size} onChange={() => setSize(i)} />
              <span className="scale-size">
                <strong>{Math.round(share(s) * 100)}%</strong>
                <span>{s[0]}</span>
                <span className="scale-count">
                  {s[2]} of {s[1]}
                </span>
              </span>
            </label>
          ))}
        </div>
        <p>{akhet.method}</p>
      </fieldset>
    </article>
  );
}
