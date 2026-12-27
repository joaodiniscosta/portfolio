import { useEffect, useMemo, useRef } from "react";
import { animated } from "../lib/entrance.js";
import { drawSeal, prepare, sealFromText } from "../lib/guilloche.js";
import { calm, useLamp } from "../lib/lamp.js";

export function inksOf(el) {
  const css = getComputedStyle(el);
  return ["--ink-1", "--ink-2", "--ink-3"].map((n) => css.getPropertyValue(n).trim() || "#25145c");
}

/**
 * Redraws a canvas when its size, the lamp or `deps` change, and only once it is
 * near the screen. `paint` also gets how far the drawing has come, from 0 to 1.
 */
export function useCanvas(paint, deps) {
  const ref = useRef(null);
  const come = useRef(null);
  if (come.current === null) come.current = animated() && !calm() ? 0 : 1; // with less motion, the block it is in fades in
  const latest = useRef(paint);
  latest.current = (canvas) => paint(canvas, come.current);
  const near = useRef(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!window.IntersectionObserver || !window.ResizeObserver) return undefined;
    const run = () => near.current && latest.current(canvas);
    const seen = new IntersectionObserver(
      ([e]) => {
        near.current = e.isIntersecting;
        run();
      },
      { rootMargin: "300px" },
    );
    const size = new ResizeObserver(run);
    seen.observe(canvas);
    size.observe(canvas);
    let frame = 0;
    const arrive = ({ detail }) => {
      // the block it is in has come into view
      if (come.current === 1) return;
      if (detail.wait < 0) {
        come.current = 1;
        run();
        return;
      }
      const start = performance.now() + detail.wait;
      const step = (now) => {
        come.current = Math.min(1, Math.max(0, (now - start) / 1700));
        run();
        if (come.current < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    canvas.addEventListener("arrive", arrive);
    return () => {
      seen.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("arrive", arrive);
    };
  }, []);

  useEffect(() => {
    if (near.current) latest.current(ref.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return [ref, come];
}

export default function Seal({ text, className = "", line = 0.8 }) {
  const lamp = useLamp();
  const seal = useMemo(() => sealFromText(text), [text]);
  const [ref] = useCanvas(
    (canvas, come) => {
      const p = prepare(canvas);
      if (p) drawSeal(p.ctx, p.w / 2, p.h / 2, p.w / 2 - 1, seal, inksOf(canvas), { line, come });
    },
    [seal, lamp, line],
  );
  return <canvas ref={ref} className={`seal ${className}`} aria-hidden="true" />;
}
