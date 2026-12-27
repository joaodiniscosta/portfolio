// Guilloché: the woven line patterns printed on banknotes and certificates.
// Every seal is a pure function of a SHA-256 digest, so the same text always
// gives the same seal and one changed letter gives a different one.
import { sha256 } from "./sha256";

const TAU = Math.PI * 2;

export function sealFromText(text) {
  const b = sha256(text);
  const pick = (i, min, max) => min + (b[i] % (max - min + 1));
  const unit = (i) => b[i] / 255;
  const shift = b[21] % 3; // which ink prints which ring
  return {
    seed: b,
    shift,
    rings: [
      {
        r: 0.8,
        a: 0.1 + unit(0) * 0.06,
        n: pick(1, 14, 34),
        m: pick(2, 3, 9),
        mix: 0.25 + unit(3) * 0.5,
        copies: pick(4, 7, 11),
        ink: 0,
      },
      {
        r: 0.52 + unit(5) * 0.06,
        a: 0.13 + unit(6) * 0.08,
        n: pick(7, 6, 17),
        m: pick(8, 2, 6),
        mix: 0.2 + unit(9) * 0.7,
        copies: pick(10, 10, 16),
        ink: 1,
      },
      {
        r: 0.24 + unit(11) * 0.06,
        a: 0.12 + unit(12) * 0.08,
        n: pick(13, 3, 9),
        m: pick(14, 2, 5),
        mix: unit(15) * 0.6,
        copies: pick(16, 8, 14),
        ink: 2,
      },
    ],
  };
}

// Cheap repeatable noise, used to unravel a seal.
const wobble = (t, k, s) =>
  Math.sin(t * 3 + k * 1.7 + s) * 0.5 + Math.sin(t * 7 - k * 2.3 + s * 2) * 0.3 + Math.sin(t * 17 + k * 5.1) * 0.2;

/**
 * @param damage 0 draws the seal whole, 1 lets its lines come apart
 * @param tilt   shifts the weave, as when a note is tilted in the hand
 * @param come   how much of every line the pen has drawn, from 0 to 1
 */
export function drawSeal(ctx, cx, cy, radius, seal, inks, { damage = 0, tilt = 0, line = 0.8, come = 1 } = {}) {
  if (!come) return;
  ctx.lineWidth = line;
  ctx.lineJoin = "round";
  const small = radius < 60; // coarser weave, so it stays crisp at stamp size
  seal.rings.forEach((base, ri) => {
    const ring = small ? { ...base, n: Math.ceil(base.n * 0.5), a: base.a * 1.15 } : base;
    ctx.strokeStyle = inks[(ring.ink + seal.shift) % inks.length];
    const steps = Math.min(900, Math.max(240, ring.n * 26));
    const copies = small ? Math.ceil(ring.copies * 0.5) : ring.copies;
    const turn = tilt * (ri % 2 ? -1 : 1);
    const own = Math.min(1, Math.max(0, (come - ri * 0.1) / 0.8)); // the outer ring first
    if (!own) return;
    const upTo = Math.ceil(steps * (1 - Math.pow(1 - own, 2.4)));
    for (let k = 0; k < copies; k++) {
      const phase = (TAU * k) / copies;
      ctx.beginPath();
      for (let i = 0; i <= upTo; i++) {
        const t = (TAU * i) / steps;
        let r =
          ring.r +
          (ring.a * (Math.sin(ring.n * t + phase + turn) + ring.mix * Math.sin(ring.m * t - phase))) / (1 + ring.mix);
        if (damage) r += damage * 0.22 * wobble(t, k, seal.seed[20 + ri] / 40) * (0.4 + ring.r);
        const x = cx + Math.cos(t) * r * radius;
        const y = cy + Math.sin(t) * r * radius;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  });
}

/** The fine wavy ground printed behind everything else on a note. */
export function drawGround(ctx, w, h, seal, ink, tilt = 0) {
  const s = seal.seed;
  const gap = 7;
  const f1 = (TAU * (1.2 + (s[17] % 5) * 0.4)) / 600;
  const f2 = (TAU * (3 + (s[18] % 6))) / 900;
  const amp = 14 + (s[19] % 14);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.7;
  for (let y = -amp * 2; y < h + amp * 2; y += gap) {
    ctx.beginPath();
    for (let x = 0; x <= w + 8; x += 8) {
      const yy = y + amp * Math.sin(x * f1 + y * 0.012 + tilt) + amp * 0.5 * Math.sin(x * f2 - y * 0.02 - tilt);
      if (x) ctx.lineTo(x, yy);
      else ctx.moveTo(x, yy);
    }
    ctx.stroke();
  }
}

/** Sizes a canvas to its box at device resolution. Returns null where 2D canvas is missing. */
export function prepare(canvas) {
  const ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return null;
  const { clientWidth: w, clientHeight: h } = canvas;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}
