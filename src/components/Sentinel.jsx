import { useEffect, useRef, useState } from "react";
import { sentinel } from "../content.js";
import { HEADERS, PASS_MARK, WEAKNESSES, score } from "../lib/sentinel.js";
import { drawSeal, prepare, sealFromText } from "../lib/guilloche.js";
import { calm, useLamp } from "../lib/lamp.js";
import { inksOf, useCanvas } from "./Seal.jsx";

const seal = sealFromText("SentinelWeb");
const START = { csp: true, hsts: true, xfo: false, xcto: true, rp: false, unsafe: true, sri: false };

function Switch({ item, on, onChange, disabled }) {
  return (
    <label className={`switch${disabled ? " is-off" : ""}`}>
      <input type="checkbox" checked={on} disabled={disabled} onChange={() => onChange(item.id)} />
      <span className="switch-track" aria-hidden="true" />
      <span className="switch-text">
        <span className="switch-name">{item.name}</span>
        <span className="switch-why">{item.why}</span>
      </span>
      <span className="switch-weight">
        {item.weight} <span className="sr">points</span>
      </span>
    </label>
  );
}

export default function Sentinel() {
  const lamp = useLamp();
  const [site, setSite] = useState(START);
  const total = score(site);
  const damage = useRef(1 - total / 100);

  const paint = (canvas, come = far.current) => {
    const p = prepare(canvas);
    if (p)
      drawSeal(p.ctx, p.w / 2, p.h / 2, p.w * 0.44, seal, inksOf(canvas), { damage: damage.current, line: 0.9, come });
  };
  const [ref, far] = useCanvas(paint, [lamp]);

  // The seal unravels as the score falls and closes again as it recovers.
  useEffect(() => {
    const from = damage.current;
    const to = 1 - total / 100;
    if (from === to) return undefined;
    if (calm()) {
      damage.current = to;
      paint(ref.current);
      return undefined;
    }
    let frame = 0;
    let start = 0;
    const step = (now) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / 600);
      damage.current = from + (to - from) * (1 - Math.pow(1 - t, 3));
      paint(ref.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  const flip = (id) => setSite((s) => ({ ...s, [id]: !s[id] }));

  return (
    <article className="sentinel" aria-labelledby="sentinel-title">
      <div className="sentinel-inner">
        <div className="sentinel-text">
          <h3 id="sentinel-title">{sentinel.title}</h3>
          <p>{sentinel.summary}</p>
          <p>{sentinel.invite}</p>
          <p className="stack">{sentinel.stack}</p>
          <a className="button is-quiet" href={sentinel.href} target="_blank" rel="noopener noreferrer">
            See the code <span className="sr">of SentinelWeb</span>
          </a>
        </div>
        <div className="sentinel-score">
          <canvas ref={ref} aria-hidden="true" />
          <p aria-live="polite">
            <strong>{total}</strong>
            <span>{total === 100 ? "Nothing to fix" : total >= PASS_MARK ? "Good score" : "Bad score"}</span>
          </p>
        </div>
        <div className="sentinel-controls">
          <fieldset>
            <legend>Headers the site sends</legend>
            {HEADERS.map((h) => (
              <Switch key={h.id} item={h} on={site[h.id]} onChange={flip} />
            ))}
          </fieldset>
          <fieldset>
            <legend>Weaknesses</legend>
            {WEAKNESSES.map((w) => (
              <Switch
                key={w.id}
                item={w}
                on={site[w.id] && !(w.id === "unsafe" && !site.csp)}
                disabled={w.id === "unsafe" && !site.csp}
                onChange={flip}
              />
            ))}
          </fieldset>
        </div>
      </div>
    </article>
  );
}
