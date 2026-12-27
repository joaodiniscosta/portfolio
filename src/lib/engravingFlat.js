// The same portrait without WebGL: cut once with the 2D canvas, over the seal of his name. It doesn't move and has no lamp.
import { drawSeal, sealFromText } from "./guilloche";

const N = 512; // the map is read at this size
const smooth = (a, b, v) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

export function createFlatEngraving(canvas, image) {
  const ctx = canvas.getContext && canvas.getContext("2d");
  const map = document.createElement("canvas");
  map.width = map.height = N;
  const m = map.getContext && map.getContext("2d");
  if (!ctx || !m) return null;
  m.drawImage(image, 0, 0, N, N);
  const shot = m.getImageData(0, 0, N, N);
  const px = shot.data.slice(); // r: tone, g: depth, b: cut-out
  for (let i = 0; i < px.length; i += 4) shot.data[i + 3] = px[i + 2];
  m.putImageData(shot, 0, 0); // now a mask of the body
  const seal = sealFromText("João Dinis Costa");

  return ({ width, height, dpr, art: [ax, ay, side], rose, fade, inks, ink, uv }) => {
    const pitch = Math.max(2.3, side / 250);
    const [thin, gone] = [fade[0] - 60, fade[1] - 50]; // nothing left of it behind the name
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 0.5;
    drawSeal(ctx, rose[0], rose[1], rose[2], seal, inks, { line: 0.8 });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(map, ax, ay, side, side);
    ctx.globalCompositeOperation = "source-over";

    const at = (x, y, c) => {
      const i = Math.floor(((x - ax) / side) * N),
        j = Math.floor(((y - ay) / side) * N);
      return i < 0 || j < 0 || i >= N || j >= N ? 0 : px[(j * N + i) * 4 + c] / 255;
    };
    ctx.fillStyle = ink;
    ctx.beginPath();
    const x0 = Math.max(0, ax),
      x1 = Math.min(width, ax + side),
      step = 1.5;
    for (let base = ay; base < Math.min(height, gone) + pitch * 7; base += pitch) {
      let run = [];
      const close = () => {
        if (run.length > 1) {
          run.forEach(([x, y, w], i) => (i ? ctx.lineTo(x, y - w) : ctx.moveTo(x, y - w)));
          for (let i = run.length - 1; i >= 0; i--) ctx.lineTo(run[i][0], run[i][1] + run[i][2]);
          ctx.closePath();
        }
        run = [];
      };
      for (let x = x0; x <= x1; x += step) {
        // The line follows the relief: where it lands depends on the depth there, so it is found in a few tries.
        const line = base - Math.sin(x * 0.013) * pitch * 1.4;
        let y = line;
        for (let i = 0; i < 3; i++) y = line - at(x, y, 1) * pitch * 5;
        const tone = at(x, y, 0);
        const dark = uv ? 0.1 + 0.95 * tone * tone : 1 - tone;
        const w = (0.09 + 0.8 * smooth(0.04, 0.95, dark)) * pitch * (1 - smooth(thin, gone, y)) * 0.5;
        if (at(x, y, 2) > 0.5 && w > 0.02) run.push([x, y, w]);
        else close();
      }
      close();
    }
    ctx.fill();
  };
}
