import React, { useEffect, useMemo, useRef } from "react";
import { drawSeal, prepare, sealFromText } from "../lib/guilloche";
import { useLamp } from "../lib/lamp";

export function inksOf(el) {
  const css = getComputedStyle(el);
  return ["--ink-1", "--ink-2", "--ink-3"].map((n) => css.getPropertyValue(n).trim() || "#25145c");
}

/** Redraws a canvas when its size, the lamp or `deps` change, and only once it is near the screen. */
export function useCanvas(paint, deps) {
  const ref = useRef(null);
  const latest = useRef(paint);
  latest.current = paint;
  const near = useRef(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!window.IntersectionObserver || !window.ResizeObserver) return undefined;
    const run = () => near.current && latest.current(canvas);
    const seen = new IntersectionObserver(([e]) => { near.current = e.isIntersecting; run(); }, { rootMargin: "300px" });
    const size = new ResizeObserver(run);
    seen.observe(canvas);
    size.observe(canvas);
    return () => { seen.disconnect(); size.disconnect(); };
  }, []);

  useEffect(() => {
    if (near.current) latest.current(ref.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}

export default function Seal({ text, className = "", line = 0.8 }) {
  const lamp = useLamp();
  const seal = useMemo(() => sealFromText(text), [text]);
  const ref = useCanvas((canvas) => {
    const p = prepare(canvas);
    if (p) drawSeal(p.ctx, p.w / 2, p.h / 2, p.w / 2 - 1, seal, inksOf(canvas), { line });
  }, [seal, lamp, line]);
  return <canvas ref={ref} className={`seal ${className}`} aria-hidden="true" />;
}
