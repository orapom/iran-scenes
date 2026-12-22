// The stuffs of the four rooms round the hall, beside those every room has (light.js): silk wall damask (white-palace-096, 116), printed
// cotton in red-brown flowers for the great waiting hall's curtains (063, 143), star parquet (183, 220), white plaster with its high parts
// gilt (223, 224), velvet, cane, lamp shades, painted canvas and each room's own carpet. Everything is drawn or computed.
import { whole } from '../../slices.js';
import { CanvasTexture, SRGBColorSpace, RepeatWrapping, LinearMipmapLinearFilter } from 'three';
import { mk, roomMaterials, roomEnv } from './light.js';
import { pictureAtlas, pictureAtlasSteps } from './props/pictures.js';
import { rugSteps } from './props/carpets.js';
import { reliefTextureSteps } from './relief.js';
import { rng } from '../../../../tex.js';

export const meta = {
  id: 'saadabad-palace/white-palace-surfaces', name: { fa: 'پارچه‌ها، پارکت و گچ‌بری زرین اتاق‌ها', en: 'White Palace: silks, chintz, parquet and gilt plaster of the rooms' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/refs/white-palace (063, 096, 116, 143, 183, 220, 223, 224)'],
};
let CH = null;
// the chintz: winding stems, leaves and big blossoms on cream, one tile of 0.62 m
export function* chintzSteps() {
  yield; if (CH) return CH; const S = 512, c = document.createElement('canvas'); yield; c.width = c.height = S; const x = c.getContext('2d'), r = rng(19); yield; x.fillStyle = '#c9bd9e'; yield; x.fillRect(0, 0, S, S); yield; x.lineCap = 'round';
  const at = (px, py, R, fn) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (px + ox > -R && px + ox < S + R && py + oy > -R && py + oy < S + R) { x.save(); x.translate(px + ox, py + oy); fn(); x.restore(); } };
  const stem = (pts, w, col) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { x.save(); x.translate(ox, oy); x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(...pts[0]); x.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); x.stroke(); x.restore(); } };
  const P = [[90, 80], [345, 40], [215, 215], [470, 200], [60, 330], [330, 360], [180, 470], [455, 440]], red = ['#7c3a24', '#8f4d2e', '#6d2f26'], blue = ['#4d5a68', '#5c6656'];
  yield; P.forEach((p, i) => { const q = P[(i + 3) % P.length]; let dx = q[0] - p[0], dy = q[1] - p[1]; dx -= Math.round(dx / S) * S; dy -= Math.round(dy / S) * S; const e = [p[0] + dx, p[1] + dy]; stem([p, [p[0] + dx * 0.2 - dy * 0.4, p[1] + dy * 0.2 + dx * 0.4], [p[0] + dx * 0.8 + dy * 0.4, p[1] + dy * 0.8 - dx * 0.4], e], 6, '#5d4a2c'); for (let k = 1; k < 9; k++) { const t = k / 9, a = r() * 6.28; at(p[0] + dx * t - dy * 0.24 * Math.sin(t * 6.28), p[1] + dy * t + dx * 0.24 * Math.sin(t * 6.28), 40, () => { x.rotate(a); x.fillStyle = r() < 0.5 ? '#5f6340' : blue[k % 2]; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(16, -13, 36, 0); x.quadraticCurveTo(16, 13, 0, 0); x.fill(); }); } });
  yield; P.forEach(([px, py], i) => at(px, py, 70, () => { const R = 36 + (i % 3) * 9; x.rotate(i); for (const [k, col] of [[1, red[i % 3]], [0.72, '#b98a62'], [0.5, red[(i + 1) % 3]]]) { x.fillStyle = col; for (let a = 0; a < 7; a++) { const t = (a / 7) * 6.283; x.beginPath(); x.ellipse(Math.cos(t) * R * 0.55 * k, Math.sin(t) * R * 0.55 * k, R * 0.5 * k, R * 0.33 * k, t, 0, 7); x.fill(); } } x.fillStyle = '#d9c48f'; x.beginPath(); x.arc(0, 0, R * 0.2, 0, 7); x.fill(); }));
  for (let i = 0; i < 46; i++) { yield; const a = r() * S, b = r() * S, R = 6 + r() * 7, h = red[i % 3]; yield; at(a, b, 20, () => { x.fillStyle = h; for (let k = 0; k < 5; k++) { const t = (k / 5) * 6.283; x.beginPath(); x.arc(Math.cos(t) * R * 0.6, Math.sin(t) * R * 0.6, R * 0.45, 0, 7); x.fill(); } }); }
  yield; CH = new CanvasTexture(c); yield; CH.wrapS = CH.wrapT = RepeatWrapping; yield; CH.colorSpace = SRGBColorSpace; yield; CH.minFilter = LinearMipmapLinearFilter; yield; CH.anisotropy = 8; return CH;
}
export const chintz = () => whole(chintzSteps());
let SK = null;
// the damask: an ogee net of leafy stems, in each mesh a pomegranate on a spray of leaves; the red channel is the woven figure
export function* silkPatternSteps() {
  yield; if (SK) return SK; const S = 512, cv = document.createElement('canvas'); yield; cv.width = cv.height = S; const x = cv.getContext('2d'); yield; x.fillStyle = '#000'; yield; x.fillRect(0, 0, S, S); yield; x.lineCap = 'round';
  const leaf = (a, b, L, t, k = 0.3) => { x.save(); x.translate(a, b); x.rotate(t); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, 0); for (let i = 1; i <= 10; i++) { const q = i / 10; x.lineTo(L * q, L * k * Math.sin(q * 3.14) * (i % 2 ? 1 : 0.66)); } for (let i = 9; i >= 0; i--) { const q = i / 10; x.lineTo(L * q, -L * k * Math.sin(q * 3.14) * (i % 2 ? 1 : 0.66)); } x.fill(); x.strokeStyle = '#000'; x.lineWidth = 2; x.beginPath(); x.moveTo(L * 0.08, 0); x.lineTo(L * 0.92, 0); x.stroke(); x.restore(); };
  const motif = (a, b) => { for (const s of [-1, 1]) { x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.moveTo(a, b - 256); x.bezierCurveTo(a + s * 30, b - 170, a + s * 128, b - 120, a + s * 128, b); x.bezierCurveTo(a + s * 128, b + 120, a + s * 30, b + 170, a, b + 256); x.stroke(); for (let i = 0; i < 9; i++) { const t = i / 8, u = a + s * 128 * Math.sin(t * 3.14) ** 0.8, v = b - 236 + t * 472; leaf(u, v, 46, s * (0.4 + t * 2.2) + (s < 0 ? 3.14 : 0), 0.3); if (i % 2) leaf(u, v, 38, s * (-1.0 + t) + (s > 0 ? 3.14 : 0), 0.3); } for (const [y, L, t] of [[90, 78, -0.5], [60, 88, -0.95], [30, 74, -1.25], [110, 60, 0.1]]) leaf(a, b + y, L, s > 0 ? t : 3.14 - t, 0.26); } leaf(a, b - 20, 96, -1.57, 0.34); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(a, b - 4, 34, 42, 0, 0, 7); x.fill(); x.fillStyle = '#000'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(a - 18 + (i % 3) * 18, b - 28 + Math.floor(i / 3) * 16, 4, 0, 7); x.fill(); } x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.moveTo(a, b + 36); x.lineTo(a, b + 150); x.stroke(); };
  for (const [a, b] of [[128, 128], [128, 640], [384, 384], [384, -128]]) { yield; yield; motif(a, b); } yield; SK = new CanvasTexture(cv); yield; SK.wrapS = SK.wrapT = RepeatWrapping; yield; SK.minFilter = LinearMipmapLinearFilter; yield; SK.anisotropy = 8; return SK;
}
export const silkPattern = () => whole(silkPatternSteps());
// folds of hanging stuff: uv.x runs across the cloth, one deep pleat each 0.16 m, broken a little so that no two are alike
const FOLD = 'float w0 = texture2D(uN, vec2(p.x * 0.21, p.y * 0.012)).g, ph = p.x * 39.0 + 7.0 * w0, f = 0.5 + 0.5 * sin(ph); f = mix(f, 0.5 + 0.5 * sin(ph * 2.3 + 1.0), 0.22);';
// the drawings these stuffs need, made ahead of them in slices (slices.js); a carpet by its name
export function* paints(carpet) { yield* reliefTextureSteps(); yield* silkPatternSteps(); yield* chintzSteps(); yield* pictureAtlasSteps(); if (carpet) yield* rugSteps(carpet); }
export function surfaces(env, { carpet = null, weave = 1 } = {}) {
  const M = roomMaterials(env), add = {
    silk: mk(env, 'float h = texture2D(uT, p / vec2(0.52, 0.74)).r; c *= 0.93 + 0.17 * h; c *= 0.95 + 0.1 * n3; wrap = 0.3; ks = 0.07 * h; gl = 14.0;', { spec: true, tex: silkPattern() }),   // the walls' green damask, the leaves a shade paler and shinier
    tapis: mk(env, 'vec3 w = texture2D(uT, p / 0.46 + 0.13).rgb; c *= mix(vec3(1.0), w * 1.75, 0.55) * (0.86 + 0.26 * n3); wrap = 0.35;', { tex: chintz() }),   // the tapestry of the small waiting hall's chairs
    wood: mk(env, 'float g = texture2D(uN, p * vec2(3.1, 0.35)).b, h = texture2D(uN, p * vec2(9.0, 0.8)).a; c *= 0.72 + 0.42 * g + 0.16 * h; ks = 0.30; gl = 150.0; mir = 0.22;', { spec: true }),
    fabric: mk(env, 'vec2 w = max(fwidth(p) * 420.0, vec2(1e-4)); float fl = 1.0 - clamp(max(w.x, w.y) * 0.5, 0.0, 1.0); c *= 0.93 + 0.10 * n2 + 0.05 * n3 + 0.06 * fl * sin(p.x * 420.0) * sin(p.y * 420.0); wrap = 0.3;'),
    curtain: mk(env, FOLD + ' float back = uDay * 0.24 * (0.4 + 0.6 * f); c *= 0.40 + 0.72 * f; glow = c * uSky * back; wrap = 0.4;'),
    chintz: mk(env, FOLD + ' c *= texture2D(uT, p / 0.8).rgb * (0.40 + 0.66 * f); glow = c * uSky * uDay * 0.14 * f; wrap = 0.4;', { tex: chintz() }),
    chintzflat: mk(env, 'c *= texture2D(uT, p / 0.8).rgb * (0.82 + 0.2 * n3); wrap = 0.35;', { tex: chintz() }),
    velvet: mk(env, 'float rim = pow(1.0 - abs(dot(N, normalize(uEye - vP))), 2.0); c *= 0.80 + 0.24 * n2 + 0.10 * n3 + 0.7 * rim; wrap = 0.4;'),
    star: mk(env, `vec2 q = p / 0.46, qi = floor(q), qu = fract(q) - 0.5; float ang = atan(qu.y, qu.x) / 0.7853982, sec = floor(ang), sf = abs(fract(ang) - 0.5), rr = length(qu), tip = 0.47 - 0.52 * sf, ins = step(rr * cos(sf * 0.7853982), tip * 0.86);
  float tone = ins > 0.5 ? (fract(ang) > 0.5 ? 1.12 : 0.78) : (mod(sec, 2.0) < 1.0 ? 0.92 : 1.02); float edge = min(min(0.5 - abs(qu.x), 0.5 - abs(qu.y)) * 0.46, 0.1), jw = fwidth(p.x) + fwidth(p.y); float jn = (1.0 - smoothstep(0.001, 0.003 + jw, edge)) * min(1.0, 0.004 / jw);
  float gr = texture2D(uN, vec2(dot(p, vec2(cos(sec * 1.3), sin(sec * 1.3))) * 4.0, dot(p, vec2(-sin(sec * 1.3), cos(sec * 1.3))) * 0.5) + h11(qi + sec)).b; c *= tone * (0.80 + 0.30 * gr + 0.12 * h11(qi + sec * 0.37)) * (1.0 - 0.45 * jn); ks = 0.9; gl = 90.0; mir = 0.55;`, { spec: true }),
    giltplaster: mk(env, 'float h = texture2D(uR, p).r, au = smoothstep(0.47, 0.66, h); if (h < 0.10) discard; bumpH = h * 0.035; vec3 pl = c * (0.72 + 0.32 * h); c = mix(pl, vec3(0.62, 0.42, 0.14) * (0.5 + 0.7 * h), au); metal = au * 0.6; ks = au * 0.7; gl = 22.0; wrap = 0.22;', { spec: true, bump: true }),
    whiteplaster: mk(env, 'float h = texture2D(uR, p).r; if (h < 0.10) discard; bumpH = h * 0.045; c *= 0.72 + 0.34 * h; wrap = 0.5;', { bump: true }),
    lampshade: mk(env, 'glow = c * uLamp * (0.62 + 0.30 * vLit.y); c *= 0.5; wrap = 0.6;'),
    picture: mk(env, 'c *= texture2D(uT, p).rgb; ks = 0.10; gl = 26.0;', { tex: pictureAtlas(), spec: true }),
    leather: mk(env, 'c *= 0.80 + 0.26 * n2 + 0.10 * n3; ks = 0.12; gl = 110.0; wrap = 0.2;', { spec: true }),
    lacquer: mk(env, 'ks = 0.9; gl = 120.0; mir = 0.8;', { spec: true }),
    stoneware: mk(env, 'float v = texture2D(uN, p * vec2(0.35, 0.5)).r, w = texture2D(uN, p * 0.8 + v).g; c *= 0.86 + 0.18 * v + 0.08 * w; c = mix(c, c * vec3(0.8, 0.74, 0.68), smoothstep(0.6, 0.75, w) * 0.35); ks = 0.35; gl = 60.0; mir = 0.2;', { spec: true }),
    glass: mk(env, 'float t = pow(1.0 - abs(dot(N, normalize(uEye - vP))), 2.0); a = 0.10 + 0.5 * t; c = vec3(0.5, 0.56, 0.58); ks = 1.4; gl = 90.0;', { spec: true, mat: { transparent: true, depthWrite: false } }),
  };
  if (carpet) add.rug = mk(env, 'c *= texture2D(uT, p).rgb * (0.84 + 0.30 * n3); wrap = 0.35;', { tex: carpet });
  // (roomMaterials has getters: copied by hand)
  for (const k of Object.keys(M)) add[k] ??= M[k]; return add;
}
export function build() { return surfaces(roomEnv({ box: [-3, 0, -3, 3, 5, 3], lamps: [[0, 3, 2, 6]] })).silk; }
