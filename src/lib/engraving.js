// The hero: a portrait cut in lines over a guilloché rosette, printed in inks
// that shift with the viewing angle, and a UV lamp that shows the other side.
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 size;      // canvas, css px
uniform float dpr;
uniform sampler2D map;  // r: tone, g: depth, b: cut-out
uniform vec3 art;       // portrait square: x, y, width
uniform vec4 rose;      // rosette: x, y, radius, line spacing
uniform vec2 fade;      // lines thin out between these two heights
uniform float pitch;    // portrait line spacing
uniform vec3 lamp;      // x, y, radius
uniform float uv;       // 0 daylight, 1 lamp on for the whole page
uniform float cut;      // 0..1 progress of the engraving
uniform float tilt;
out vec4 color;

const float TAU = 6.2831853;

vec3 day(float t){
  t = fract(t) * 4.;
  vec3 a = vec3(.306,.145,.612), b = vec3(.741,.133,.392), c = vec3(.718,.420,.020), d = vec3(.0,.443,.447);
  float f = smoothstep(0., 1., fract(t));
  if (t < 1.) return mix(a, b, f);
  if (t < 2.) return mix(b, c, f);
  if (t < 3.) return mix(c, d, f);
  return mix(d, a, f);
}
vec3 glow(float t){
  t = fract(t) * 3.;
  vec3 a = vec3(.27,.88,1.), b = vec3(.80,1.,.36), c = vec3(1.,.38,.56);
  float f = smoothstep(0., 1., fract(t));
  if (t < 1.) return mix(a, b, f);
  if (t < 2.) return mix(b, c, f);
  return mix(c, a, f);
}
// Coverage of a line of the given css-px width where f crosses an integer.
float line(float f, float px){
  float w = max(fwidth(f) * dpr, 1e-5);
  float d = abs(fract(f - .5) - .5) / w;
  float c = clamp((px * .5 - d) * dpr + .5, 0., 1.);
  return mix(c, clamp(px * w, 0., 1.), smoothstep(.45, .9, w));
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }

// Fluorescent fibres, one per cell, visible only under the lamp.
float fibre(vec2 p){
  vec2 cell = floor(p / 92.), q = p - (cell + .5) * 92.;
  float h = hash(cell);
  if (h < .45) return 0.;
  q -= (vec2(hash(cell + 3.), hash(cell + 7.)) - .5) * 44.;
  float an = h * 40.; q = mat2(cos(an), -sin(an), sin(an), cos(an)) * q;
  float d = abs(q.y - 3.5 * sin(q.x * .22 + h * 9.));
  return (1. - smoothstep(.5, 1.4, d)) * step(abs(q.x), 13.);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;

  float spot = 1. - smoothstep(lamp.z - .8, lamp.z + .8, distance(p, lamp.xy));
  float u = mix(uv, 1. - uv, spot);

  vec2 st = (p - art.xy) / art.z;
  float inside = step(0., st.x) * step(st.x, 1.) * step(0., st.y) * step(st.y, 1.);
  vec4 m = texture(map, clamp(st, 0., 1.));
  float body = m.b * inside;
  float keep = 1. - smoothstep(fade.x, fade.y, p.y);
  float head = mix(.22, 1., smoothstep(48., 120., p.y)); // quieter behind the header

  // Rosette: two mirrored weaves, cut into bands.
  vec2 q = p - rose.xy;
  float r = length(q), a = atan(q.y, q.x), R = r / rose.z;
  float bands = 3.4 * sin(R * 9.4) * smoothstep(.0, .25, R);
  float s1 = r / rose.w + bands * sin(24. * a + R * 5. + tilt);
  float s2 = r / rose.w - bands * sin(24. * a - R * 5. - tilt);
  float edge = 1. - smoothstep(.93, 1.0, R + .035 * sin(24. * a));
  float reach = smoothstep(0., .12, cut * 1.25 - R);
  float rosette = max(line(s1, .8), line(s2, .8)) * edge * reach * (1. - body);

  // Portrait: lines follow the relief and swell with the shadows.
  float tone = m.r;
  float dark = mix(1. - tone, .10 + .95 * tone * tone, step(.5, u));
  float cutY = smoothstep(0., .18, cut * 1.3 - st.y);
  float w = (.09 + .80 * smoothstep(.04, .95, dark)) * pitch * cutY * mix(.0, 1., keep);
  float f = (p.y + m.g * pitch * 5. + sin(p.x * .013) * pitch * 1.4) / pitch;
  float portrait = line(f, w);
  float deep = smoothstep(.56, .9, dark) * cutY * keep;
  float f2 = (p.x * .82 + p.y * .57 - m.g * pitch * 4.) / (pitch * 1.05);
  portrait = max(portrait, line(f2, deep * pitch * .5) * step(.01, deep));
  portrait *= smoothstep(.35, .65, body) * smoothstep(0., .3, keep);

  float hue = p.x / 1500. + p.y / 2100.;
  vec3 inkR = mix(day(hue + R * .35 + tilt * .12), glow(hue * 1.3 + R * .5 + tilt * .12), u);
  vec3 inkP = mix(mix(vec3(.125,.065,.36), day(hue + .02 + tilt * .12), .16), mix(vec3(.86,1.,.72), glow(hue * 1.6 + .1 + tilt * .1), .55), u);

  float fr = fibre(p) * u * (1. - body) * smoothstep(.5, 1., cut) * edge * keep * step(.9, head);
  float aR = rosette * mix(.62, .7, u) * keep * head;
  vec3 ground = mix(vec3(.898,.925,.910), vec3(.078,.039,.227), u);
  vec3 col = mix(ground, inkR, aR);
  col = mix(col, inkP, portrait);
  col = mix(col, glow(hash(floor(p / 92.) + 1.)), fr);

  // Only the lamp's disc paints its own ground; the page supplies the rest.
  float ink = 1. - (1. - aR) * (1. - portrait) * (1. - fr);
  vec3 flatInk = ink > 0. ? (col - ground * (1. - ink)) / ink : vec3(0.);
  color = spot > 0. ? vec4(mix(flatInk * ink, col, spot), mix(ink, 1., spot)) : vec4(flatInk * ink, ink);
}`;

const UNIFORMS = ["size", "dpr", "map", "art", "rose", "fade", "pitch", "lamp", "uv", "cut", "tilt"];

export function createEngraving(canvas, image) {
  const gl =
    canvas.getContext && canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const u = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)]));

  return (s) => {
    const W = Math.round(s.width * s.dpr);
    const H = Math.round(s.height * s.dpr);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    gl.viewport(0, 0, W, H);
    gl.uniform2f(u.size, s.width, H / s.dpr);
    gl.uniform1f(u.dpr, s.dpr);
    gl.uniform3f(u.art, ...s.art);
    gl.uniform4f(u.rose, ...s.rose);
    gl.uniform2f(u.fade, ...s.fade);
    gl.uniform1f(u.pitch, s.pitch);
    gl.uniform3f(u.lamp, ...s.lamp);
    gl.uniform1f(u.uv, s.uv);
    gl.uniform1f(u.cut, s.cut);
    gl.uniform1f(u.tilt, s.tilt);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
