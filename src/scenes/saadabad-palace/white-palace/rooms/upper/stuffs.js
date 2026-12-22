// The stuffs only the first floor has: honey-coloured onyx staves and a floor of honey marble with brown veins (white-palace-170, 171, 242), pierced black
// hardwood (048, 126), black lacquer inlaid with mother-of-pearl (170), the four canvases, the green damask with round medallions (125, 127), the
// blue and green chintz of the family's hall (089, 172). Everything is drawn or computed.
import { whole } from '../../../slices.js';
import { CanvasTexture, SRGBColorSpace, RepeatWrapping, LinearMipmapLinearFilter } from 'three';
import { mk, roomEnv } from '../light.js';
import { surfaces, paints } from '../surfaces.js';
import { rng } from '../../../../../tex.js';

export const meta = {
  id: 'saadabad-palace/white-palace-upper-surfaces', name: { fa: 'مرمر عسلی، چوب مشبک و پارچه‌های طبقهٔ اول', en: 'White Palace: honey marble, pierced wood and silks of the first floor' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/refs/white-palace (048, 089, 125, 126, 127, 170, 171, 172, 242)'],
};
const finish = (cv, rep = true) => { const T = new CanvasTexture(cv); T.colorSpace = SRGBColorSpace; if (rep) T.wrapS = T.wrapT = RepeatWrapping; T.minFilter = LinearMipmapLinearFilter; T.anisotropy = 8; return T; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let BC = null;
// the blue chintz: one tile of 0.9 m, big peonies and broad leaves in blue and sea green on cream
export function blueChintz() {
  if (BC) return BC; const S = 768, [c, x] = canvas(S, S), r = rng(41); x.fillStyle = '#b3b49c'; x.fillRect(0, 0, S, S); x.lineCap = 'round';
  const at = (px, py, R, fn) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (px + ox > -R && px + ox < S + R && py + oy > -R && py + oy < S + R) { x.save(); x.translate(px + ox, py + oy); fn(); x.restore(); } };
  const leaf = (L, col, vein) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * 0.25, -L * 0.34, L * 0.7, -L * 0.3, L, 0); x.bezierCurveTo(L * 0.7, L * 0.16, L * 0.25, L * 0.22, 0, 0); x.fill(); x.strokeStyle = vein; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.5, -L * 0.08, L * 0.95, 0); x.stroke(); };
  const G = ['#2f4a46', '#42605a', '#263f44', '#5a7268'], Bl = ['#33495f', '#4a6480', '#2b3c50'];
  for (let i = 0; i < 24; i++) { const a = r() * S, b = r() * S, t = r() * 6.28; for (let k = 0; k < 6; k++) at(a + Math.cos(t) * k * 26, b + Math.sin(t) * k * 26, 130, () => { x.rotate(t + (k % 2 ? 0.8 : -0.8)); leaf(80, G[(i + k) % 4], '#93a08a'); }); }
  const P = [[110, 130], [420, 70], [640, 260], [250, 340], [520, 480], [90, 560], [330, 660], [700, 690]];
  P.forEach(([a, b], i) => at(a, b, 120, () => { x.rotate(i * 1.3); const R = 58 + (i % 3) * 12; for (const [k, col] of [[1, Bl[i % 3]], [0.78, '#7f94a2'], [0.6, Bl[(i + 1) % 3]], [0.36, '#c3cbc8']]) { x.fillStyle = col; for (let j = 0; j < 9; j++) { const t = (j / 9) * 6.283 + k * 3; x.beginPath(); x.ellipse(Math.cos(t) * R * 0.56 * k, Math.sin(t) * R * 0.56 * k, R * 0.42 * k, R * 0.3 * k, t, 0, 7); x.fill(); } } x.fillStyle = '#5a4a5e'; x.beginPath(); x.arc(0, 0, R * 0.13, 0, 7); x.fill(); }));
  for (let i = 0; i < 90; i++) { const a = r() * S, b = r() * S, t = r() * 6.28, h = r(); at(a, b, 60, () => { x.rotate(t); leaf(30 + h * 22, h < 0.5 ? G[i % 4] : Bl[i % 3], '#9aa79a'); }); }
  return BC = finish(c);
}
let PT = null;
// the lacquer tables' inlay: a frame of small flowers, in the middle birds and vines (one tile = one table top)
export function* pearlSteps() {
  yield; if (PT) return PT; const W = 1024, H = 512, [c, x] = canvas(W, H), r = rng(9); yield; x.fillStyle = '#0b0a09'; yield; x.fillRect(0, 0, W, H); const S = ['#cfd3c8', '#a9bdb6', '#d8cfd2', '#b6c4b0'], pick = () => S[Math.floor(r() * 4)];
  const fl = (a, b, R) => { for (let i = 0; i < 5; i++) { x.fillStyle = pick(); const t = (i / 5) * 6.283 + a; x.beginPath(); x.ellipse(a + Math.cos(t) * R * 0.6, b + Math.sin(t) * R * 0.6, R * 0.45, R * 0.3, t, 0, 7); x.fill(); } };
  const vine = (a, b, L, t, d) => { x.strokeStyle = '#b9bfb2'; x.lineWidth = 2.4; x.beginPath(); let px = a, py = b; x.moveTo(a, b); for (let i = 0; i < 26; i++) { t += d * 0.11; px += Math.cos(t) * L / 26; py += Math.sin(t) * L / 26; x.lineTo(px, py); } x.stroke(); px = a; py = b; t -= d * 0.11 * 26; for (let i = 0; i < 26; i++) { t += d * 0.11; px += Math.cos(t) * L / 26; py += Math.sin(t) * L / 26; if (i % 3 === 1) { x.fillStyle = pick(); x.beginPath(); x.ellipse(px + Math.cos(t + 1.5) * 9, py + Math.sin(t + 1.5) * 9, 10, 4.5, t + 0.7, 0, 7); x.fill(); } } fl(px, py, 14); };
  yield; x.strokeStyle = '#a7aca0'; yield; x.lineWidth = 3; yield; x.strokeRect(14, 14, W - 28, H - 28); yield; x.strokeRect(62, 62, W - 124, H - 124); for (let i = 0; i < 46; i++) { yield; yield; fl(38 + (i / 45) * (W - 76), 38, 10); yield; fl(38 + (i / 45) * (W - 76), H - 38, 10); } for (let i = 1; i < 20; i++) { yield; yield; fl(38, 38 + (i / 20) * (H - 76), 10); yield; fl(W - 38, 38 + (i / 20) * (H - 76), 10); }
  for (const s of [-1, 1]) { yield; yield; x.fillStyle = '#c9cec2'; yield; x.beginPath(); const a = W / 2 + s * 74, b = H / 2; yield; x.moveTo(a - s * 40, b - 30); yield; x.quadraticCurveTo(a, b - 46, a + s * 34, b); yield; x.quadraticCurveTo(a + s * 10, b + 26, a - s * 28, b + 4); yield; x.fill(); for (let i = 0; i < 7; i++) { yield; yield; x.strokeStyle = pick(); yield; x.lineWidth = 6; yield; x.beginPath(); yield; x.moveTo(a + s * 30, b); yield; x.quadraticCurveTo(a + s * (80 + i * 12), b - 70 + i * 24, a + s * (140 + 12 * (i % 2)), b - 90 + i * 34); yield; x.stroke(); } }
  for (let i = 0; i < 26; i++) { yield; vine(110 + r() * (W - 220), 100 + r() * (H - 200), 110 + r() * 80, r() * 6.28, r() < 0.5 ? 1 : -1); } return PT = finish(c, false);
}
export const pearl = () => whole(pearlSteps());
export function* stuffPaints(carpet) { yield* paints(carpet); yield; blueChintz(); yield* pearlSteps(); }
export function stuffs(env, { carpet = null, canvases = null } = {}) {
  const M = surfaces(env, { carpet }), add = {
    honey: mk(env, `vec2 b = blocks(p, vec2(0.148, 1.15), 0.004, 0.0); float v = texture2D(uN, p * vec2(0.5, 0.16) + b.x * 3.7).g, w = texture2D(uN, p * vec2(1.3, 0.4) + b.x * 9.1).b;
  vec3 y = mix(vec3(0.66, 0.54, 0.37), vec3(0.78, 0.69, 0.53), smoothstep(0.3, 0.7, v)); y = mix(y, vec3(0.62, 0.45, 0.28), smoothstep(0.62, 0.82, w) * 0.35); c *= y * (0.90 + 0.13 * b.x); c = mix(c, c * 0.5, b.y * 0.75); bumpH = -b.y * 0.003; ks = 0.35; gl = 60.0; mir = 0.35; wrap = 0.35;`, { spec: true, bump: true }),
    honeyfloor: mk(env, `vec2 b = blocks(p, vec2(1.02, 1.02), 0.005, 0.0), q = p + b.x * 17.0; float v = texture2D(uN, q * 0.09).r, w = texture2D(uN, q * vec2(0.07, 0.26) + v * 0.35).g, vk = 1.0 - smoothstep(0.0, 0.03, abs(w - 0.5)), vb = 1.0 - smoothstep(0.0, 0.10, abs(w - 0.47)), e = texture2D(uN, q * 0.8 + v).b;
  vec3 y = mix(vec3(0.60, 0.48, 0.32), vec3(0.76, 0.66, 0.50), smoothstep(0.3, 0.7, v * 0.6 + e * 0.4)); y = mix(y, vec3(0.62, 0.42, 0.27), vb * 0.32); y = mix(y, vec3(0.36, 0.25, 0.18), vk * smoothstep(0.36, 0.6, e) * 0.6);
  c *= y * (0.90 + 0.15 * b.x); c = mix(c, c * 0.45, b.y * 0.75); N = normalize(N + (vec3(n2, 0.0, n3) - 0.5) * vec3(0.014, 0.0, 0.014)); ks = 2.0; gl = 170.0; mir = 1.0;`, { spec: true }),
    pierced: mk(env, `vec2 q = p / vec2(0.027, 0.0234); float r0 = floor(q.y), wd = max(fwidth(q.x), fwidth(q.y)); q.x += 0.5 * mod(r0, 2.0); vec2 f = fract(q) - 0.5; float d = length(f * vec2(1.0, 0.87)), near = 1.0 - smoothstep(0.35, 0.9, wd); if (d < 0.25 && near > 0.5) discard;
  bumpH = 0.004 * smoothstep(0.25, 0.5, d) * near; c *= mix(0.72, 0.75 + 0.6 * smoothstep(0.3, 0.46, d), near); ks = 0.22; gl = 26.0;`, { spec: true, bump: true }),
    pearl: mk(env, 'vec3 t = texture2D(uT, p).rgb; float h = max(t.r, max(t.g, t.b)); c *= t; ks = 0.7 + 0.8 * h; gl = 110.0; mir = 0.7;', { tex: pearl(), spec: true }),
    // the green damask: close-set round medallions in an ogee net of leaves, woven tone on tone (125, 127)
    medal: mk(env, `vec2 q = p / vec2(0.37, 0.40); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = (fract(q) - 0.5) * vec2(0.93, 1.0); float d = length(f), a0 = atan(f.y, f.x), wd = fwidth(q.y), S = 0.018 + wd, far = 1.0 - smoothstep(0.05, 0.25, wd);
  float Ro = 0.37 + 0.018 * sin(a0 * 12.0), ring = smoothstep(0.27 - S, 0.27, d) * (1.0 - smoothstep(Ro, Ro + S, d)) * (0.55 + 0.45 * smoothstep(-0.4, 0.4, sin(a0 * 24.0))), r1 = 0.175 + 0.03 * sin(a0 * 6.0), core = (1.0 - smoothstep(r1, r1 + S, d)) * (0.6 + 0.4 * smoothstep(-0.2, 0.5, sin(d * 70.0)));
  vec2 lq = p / vec2(0.074, 0.08); lq.x += 0.5 * mod(floor(lq.y), 2.0); vec2 l = fract(lq) - 0.5; float net = smoothstep(0.40, 0.40 + S, d) * (1.0 - smoothstep(0.24, 0.40 + wd * 3.0, length(l * vec2(1.0, 1.0 + 0.6 * sin(p.x * 40.0)))));
  float h = mix(0.45, clamp(max(max(ring, core), net * 0.8), 0.0, 1.0), far); c *= mix(vec3(0.88, 0.90, 0.92), vec3(1.20, 1.22, 0.98), h); c *= 0.95 + 0.1 * n3; wrap = 0.3; ks = 0.10 * h; gl = 12.0;`, { spec: true }),
    // plaster relief almost wholly gilt, deep, dark in its hollows (125)
    giltrich: mk(env, 'float h = texture2D(uR, p).r, au = smoothstep(0.40, 0.54, h); if (h < 0.10) discard; bumpH = h * 0.075; vec3 pl = c * (0.50 + 0.55 * h); c = mix(pl, vec3(0.88, 0.62, 0.24) * (0.22 + 1.05 * h * h), au); metal = au * 0.5; ks = au * 1.1; gl = 26.0; wrap = 0.22;', { spec: true, bump: true }),
    trellis: mk(env, 'vec2 q = mat2(0.7071, 0.7071, -0.7071, 0.7071) * p / 0.055; vec2 f = abs(fract(q) - 0.5); float wd = fwidth(q.x), h = smoothstep(0.32 - wd, 0.46 + wd, max(f.x, f.y)) * (1.0 - smoothstep(0.4, 1.2, wd)); c *= 0.8 + 0.45 * h; bumpH = h * 0.003; ks = 0.5; gl = 24.0; metal = 0.4;', { spec: true, bump: true }),
    blueflat: mk(env, 'c *= texture2D(uT, p / 0.72).rgb * (0.84 + 0.2 * n3); wrap = 0.35;', { tex: blueChintz() }),
    bluehang: mk(env, 'float w0 = texture2D(uN, vec2(p.x * 0.21, p.y * 0.012)).g, ph = p.x * 39.0 + 7.0 * w0, f = 0.5 + 0.5 * sin(ph); f = mix(f, 0.5 + 0.5 * sin(ph * 2.3 + 1.0), 0.22); c *= texture2D(uT, p / 0.72).rgb * (0.42 + 0.64 * f); glow = c * uSky * uDay * 0.12 * f; wrap = 0.4;', { tex: blueChintz() }),
    litwindow: mk(env, 'glow = uSky * (uDay * 3.2 * (0.85 + 0.15 * n1)) + vec3(0.004, 0.006, 0.012); c *= 0.0;'),
  };
  if (canvases) add.canvas = mk(env, 'c *= texture2D(uT, p).rgb; ks = 0.22; gl = 30.0; wrap = 0.5;', { tex: canvases, spec: true });
  for (const k of Object.keys(M)) add[k] ??= M[k]; return add;
}
export function build() { return stuffs(roomEnv({ box: [-3, 0, -3, 3, 5, 3], lamps: [[0, 3, 2, 6]] })).honey; }
