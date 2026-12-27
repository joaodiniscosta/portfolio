import { useEffect, useRef, useState } from "react";
import { intro, links } from "../content.js";
import { createEngraving } from "../lib/engraving.js";
import { createFlatEngraving } from "../lib/engravingFlat.js";
import { animated } from "../lib/entrance.js";
import { calm, useLamp } from "../lib/lamp.js";
import { inksOf } from "./Seal.jsx";
import portraitMap from "../assets/portrait-map.webp";

function HeroText({ ghost }) {
  // The ghost is the same text in lamp colours, clipped to the lamp's disc.
  const Name = ghost ? "p" : "h1";
  const tab = ghost ? -1 : undefined;
  return (
    <div className="hero-text">
      <Name className="hero-name">
        <span>João </span>
        <span>Dinis </span>
        <span>Costa</span>
      </Name>
      <p className="hero-intro">{intro}</p>
      <p className="hero-actions">
        <a className="button" href={`mailto:${links.email}`} tabIndex={tab}>
          Email me
        </a>
        <a className="button is-quiet" href={links.cv} target="_blank" rel="noopener noreferrer" tabIndex={tab}>
          Read my CV
        </a>
      </p>
    </div>
  );
}

// Places the portrait, its rosette and the lamp around the text.
function layout(w, h, textTop) {
  if (w < 640 || w / h < 1.15) {
    // Tall screens: the head fits between the header and the name.
    const side = Math.min(w * 1.42, (textTop - 70) / 0.45);
    const top = 76 - side * 0.2;
    return {
      art: [w / 2 - side * 0.49, top, side],
      rose: [w / 2, top + side * 0.46, Math.max(w * 0.6, side * 0.44), Math.max(6, side / 130)],
      fade: [textTop - side * 0.06, textTop + 70],
      pitch: Math.max(2.9, side / 190),
      lampR: Math.min(w * 0.25, side * 0.22, 170),
      home: [w / 2 + side * 0.09, top + side * 0.46],
    };
  }
  const side = Math.min(h * 1.08, w * 0.68);
  const cx = Math.max(w * 0.7, w - side * 0.5);
  const top = h - side * 0.985;
  return {
    art: [cx - side * 0.49, top, side],
    rose: [cx, top + side * 0.47, side * 0.56, 8],
    fade: [h * 0.9, h * 1.12],
    pitch: Math.max(3.4, side / 262),
    lampR: Math.min(h * 0.2, 190),
    home: [cx + side * 0.13, top + side * 0.5],
  };
}

export default function Hero() {
  const lampOn = useLamp();
  const root = useRef(null);
  const canvas = useRef(null);
  const ghost = useRef(null);
  const lampRef = useRef(lampOn);
  const wake = useRef(() => {});
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    lampRef.current = lampOn;
    wake.current();
  }, [lampOn]);

  useEffect(() => {
    const el = root.current;
    const still = calm();
    let draw = null;
    let plain = false; // no WebGL: a still portrait
    let frame = 0;
    let visible = true;
    let box = { w: el.clientWidth, h: el.clientHeight };
    const text = el.querySelector(".hero-text");
    let plan = layout(box.w, box.h, text.offsetTop);
    let pos = plan.home.slice();
    let target = null;
    let lastTouch = 0;
    let start = 0;
    let dead = false;
    let begun = !animated() || !!document.documentElement.dataset.stage;
    const lampAt = 2.1; // the lamp comes on when everything else is there

    const render = (now) => {
      frame = 0;
      if (!draw || !visible || !begun || !ghost.current) return;
      if (!start) start = now;
      const t = (now - start) / 1000;
      const cut = 1 - Math.pow(1 - Math.min(1, t / 2.4), 2.2);
      const dpr = Math.min(window.devicePixelRatio || 1, box.w < 640 ? 3 : 2);
      if (plain) {
        const css = getComputedStyle(el);
        draw({
          width: box.w,
          height: box.h,
          dpr,
          ...plan,
          inks: inksOf(el),
          ink: css.getPropertyValue("--ink"),
          uv: lampRef.current,
        });
        return;
      }
      const idle = !target || (lastTouch && now - lastTouch > 3500);
      const goal = idle
        ? still
          ? plan.home
          : [
              plan.home[0] + Math.sin(t * 0.5) * plan.lampR * 0.9,
              plan.home[1] + Math.sin(t * 0.8 + 1) * plan.lampR * 0.75,
            ]
        : target;
      const ease = idle ? 0.045 : 0.2;
      pos = [pos[0] + (goal[0] - pos[0]) * (still ? 1 : ease), pos[1] + (goal[1] - pos[1]) * (still ? 1 : ease)];
      const radius =
        plan.lampR *
        (still ? 1 : Math.min(1, Math.max(0, 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - lampAt) / 0.7)), 3))));
      const y = Math.max(pos[1], radius + 74); // keeps the disc clear of the header
      draw({
        width: box.w,
        height: box.h,
        dpr,
        ...plan,
        lamp: [pos[0], y, radius],
        uv: lampRef.current ? 1 : 0,
        cut,
        tilt: (pos[0] - box.w / 2) / box.w + (still ? 0 : Math.sin(t * 0.2) * 0.4),
      });
      ghost.current.style.clipPath = `circle(${radius}px at ${pos[0]}px ${y}px)`;
      if (!still || cut < 1) queue(); // with less motion it only draws itself, and then stands still
    };
    const queue = () => {
      if (!frame && !dead) frame = requestAnimationFrame(render);
    };
    wake.current = queue;

    const enter = () => {
      begun = true;
      queue();
    };
    window.addEventListener("entrance", enter);

    const image = new Image();
    image.onload = () => {
      if (dead) return;
      draw = createEngraving(canvas.current, image);
      if (!draw) {
        setFlat(true); // puts a new canvas in its place
        plain = true;
        draw = createFlatEngraving(canvas.current, image);
      }
      queue();
    };
    image.onerror = () => {
      if (!image.src.includes("?")) image.src = `${portraitMap}?again`;
    };
    image.src = portraitMap;

    const move = (e) => {
      const r = el.getBoundingClientRect();
      target = [e.clientX - r.left, e.clientY - r.top];
      lastTouch = e.pointerType === "mouse" ? 0 : performance.now();
      queue();
    };
    const leave = () => {
      target = null;
      queue();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", leave);

    const resize = new ResizeObserver(() => {
      box = { w: el.clientWidth, h: el.clientHeight };
      plan = layout(box.w, box.h, text.offsetTop);
      queue();
    });
    resize.observe(el);
    resize.observe(text);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queue();
    });
    seen.observe(el);

    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("entrance", enter);
      resize.disconnect();
      seen.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section className="hero" id="top" ref={root}>
      <canvas
        key={flat ? "flat" : "live"}
        ref={canvas}
        className={`hero-canvas${flat ? " is-flat" : ""}`}
        role="img"
        aria-label={`Portrait of João Dinis Costa engraved in fine lines, like the portrait on a banknote.${flat ? "" : " A UV lamp moves over it and makes the ink glow."}`}
      />
      <HeroText />
      <div className="hero-ghost" ref={ghost} aria-hidden="true">
        <HeroText ghost />
      </div>
    </section>
  );
}
