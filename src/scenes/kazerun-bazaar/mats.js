// The materials of the bazaar, all drawn here: whitewash, old stained plaster, terrazzo bricks, patterned floor tiles, roller
// shutters, corrugated sheet, wood, rubble stone, earth, asphalt, cloth, metal. Every one takes the two baked lights of
// geo.js: the share of open sky (so roofed lanes are dim) and the lamps (a term of their own, by night and in the shops).
import { MeshStandardMaterial, MeshLambertMaterial, MeshBasicMaterial, MeshDepthMaterial, RGBADepthPacking, CanvasTexture, RepeatWrapping, SRGBColorSpace, DoubleSide, Color, MultiplyBlending, AdditiveBlending, Vector2 } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { envOf } from './env.js';
import { sheet as packSheet } from './packs.js';
import { sheet as printSheet } from './fabrics.js';
import { sheet as feltSheet } from './felts.js';
import { sheet as posterSheet } from './posters.js';

export const meta = {
  id: 'kazerun-bazaar/materials', name: { fa: 'مصالح بازار', en: 'Materials of the bazaar' }, kind: 'material', place: 'kazerun-bazaar', made: 'code',
  sources: ['places/kazerun-bazaar/NOTES.md#vaulted-lanes'],
};

const S = 512;
// px(u, v, x, y) -> [r, g, b (0..255), height 0..1]; size: metres the picture covers
function draw(px, size, bump = 2, rough) {
  const a = new Uint8ClampedArray(S * S * 4), h = new Float32Array(S * S), nm = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = px(x / S, y / S, x, y), i = y * S + x; a[i * 4] = c[0]; a[i * 4 + 1] = c[1]; a[i * 4 + 2] = c[2]; a[i * 4 + 3] = c[4] ?? 255; h[i] = c[3] ?? 0; }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = (k) => (k + S) % S, i = y * S + x, dx = (h[y * S + X(x + 1)] - h[y * S + X(x - 1)]) * bump, dy = (h[X(y + 1) * S + x] - h[X(y - 1) * S + x]) * bump, l = Math.hypot(dx, dy, 1);
    nm[i * 4] = (-dx / l * 0.5 + 0.5) * 255; nm[i * 4 + 1] = (dy / l * 0.5 + 0.5) * 255; nm[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; nm[i * 4 + 3] = 255;
  }
  const T = (d, srgb) => { const c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').putImageData(new ImageData(d, S, S), 0, 0); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1 / size, 1 / size); t.anisotropy = 8; if (srgb) t.colorSpace = SRGBColorSpace; return t; };
  return { map: T(a, true), normalMap: bump ? T(nm) : null, rough };
}
const mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], sat = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };

let SHEETS = null;   // the drawn sheets, shared by the eras: the second one to be built need not draw them again
function* textures() {   // a yield after each sheet, so that the page goes on meanwhile
  if (SHEETS) return SHEETS;
  // the noise fields are drawn once and looked up (drawing them anew for each texture took seconds)
  const field = (seed, k, o) => { const n = noise2(seed, k), a = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) a[y * S + x] = fbm(n, x / S * k, y / S * k, o); return a; };
  const F8 = field(5, 8, 5), F16 = (yield, field(7, 16, 4)), F64 = field(9, 64, 2), W = 1024, n8 = 0, n16 = 1, n64 = 2, n256f = 3, FS = [F8, F16, F64], w = new Float32Array(256 * 256), rr = rng(11); for (let i = 0; i < w.length; i++) w[i] = rr();
  const n256 = (x, y) => w[((Math.floor(y) & 255) << 8) | (Math.floor(x) & 255)], at = (a, u, v) => a[((Math.floor(v * S) + W) % S) * S + ((Math.floor(u * S) + W) % S)], f = (n, u, v) => at(FS[n] || F64, u, v); void n256f;
  const T = {};
  yield; T.white = draw((u, v) => { const a = f(n8, u, v, 8, 5), g = n256(u * 256, v * 256), w = f(n16, u, v, 16, 4), c = mix3([248, 248, 245], [238, 237, 232], smooth(0.4, 0.75, a)); const k = 1 - 0.03 * g; return [c[0] * k, c[1] * k, c[2] * k, w * 0.7 + g * 0.08]; }, 3.2, 3);
  yield; T.old = draw((u, v) => {   // old gypsum plaster: pale and grey, stained in streaks, broken here and there to the brown coat below (koj-3)
    const a = f(n8, u, v), b = at(F16, u + 0.3, v), g = n256(u * 256, v * 256), st = at(F16, u + 0.41, v * 0.25), big = at(F8, u + 0.6, v + 0.2);
    let c = mix3([222, 219, 210], [200, 196, 186], smooth(0.35, 0.7, a)); c = mix3(c, [158, 154, 146], 0.55 * smooth(0.5, 0.78, st)); const hole = 0;
    const crack = smooth(0.006, 0, Math.abs(a - 0.52)) * 0.6; const k = (1 - 0.05 * g) * (1 - crack * 0.35); return [c[0] * k, c[1] * k, c[2] * k, 0.6 - hole * 0.22 + b * 0.25 + g * 0.05 - crack * 0.15, 128 + 127 * sat((big * 0.55 + b * 0.45 - 0.25) * 2)];
  }, 4.6, 2.6);
  yield; T.render = draw((u, v) => { const a = f(n8, u, v), b = at(F16, u + 0.2, v), g = n256(u * 256, v * 256), k = 0.97 + 0.04 * g, c = mix3([226, 220, 208], [196, 188, 172], smooth(0.35, 0.7, a * 0.6 + b * 0.4)); return [c[0] * k, c[1] * k, c[2] * k, 0]; }, 9, 0);
  yield; T.brick = draw((u, v, x, y) => {   // pale yellow facing brick, 200 x 56 mm, light joints (the town's own brick: com-view-of-kazerun-18)
    const row = Math.floor(v * 32), U = u * 9 + (row % 2) * 0.5, bu = U - Math.floor(U), bv = v * 32 - row, j = Math.min(Math.min(bu, 1 - bu) * 3.6, Math.min(bv, 1 - bv)), id = n256(Math.floor(U) % 9 * 5 + 1, row * 7 + 3), g = n256(x * 1.3, y * 1.3), w = f(n8, u, v);
    let c = mix3([198, 176, 138], [178, 152, 112], id); c = mix3(c, [134, 106, 70], 0.35 * smooth(0.5, 0.75, w)); if (g > 0.8) c = mix3(c, [120, 96, 64], 0.3); if (j < 0.11) c = mix3([176, 164, 140], [150, 138, 116], g);
    return [...c, j < 0.11 ? 0 : 0.5 + 0.12 * g];
  }, 1.8, 0.6);
  yield; T.terrazzo = draw((u, v, x, y) => {   // tiles of 300 mm scored into small bars that run along the lane, 37 x 100 mm, coarse black and brown chips, some tiles greyer (com-kazerun-bazaar-5)
    const N = 4, tu = u * N, tv = v * N, a = tu - Math.floor(tu), b = tv - Math.floor(tv), id = n256(Math.floor(tu) * 7 + 3, Math.floor(tv) * 5 + 1), ba = (a * 8) % 1, bb = (b * 3) % 1, j = Math.min(Math.min(ba, 1 - ba), Math.min(bb, 1 - bb) * 2.7), edge = Math.min(a, b, 1 - a, 1 - b), wear = f(n8, u, v);
    const h = n256(x * 0.42 + 9, y * 0.42 + 4), g = n256(x * 1.7, y * 1.7); let c = mix3([214, 203, 170], [188, 178, 150], id); if (g > 0.88) c = mix3(c, [120, 104, 80], 0.6); if (h > 0.86) c = h > 0.9 ? [46, 42, 38] : [112, 82, 58]; c = mix3(c, [140, 130, 106], 0.4 * smooth(0.45, 0.7, wear));
    if (edge < 0.012) return [118, 110, 90, 0]; if (j < 0.13) return [...mix3([158, 147, 118], [120, 110, 88], smooth(0.4, 0.7, wear)), 0.12]; return [...c, 0.5];
  }, 1.2, 1.7);
  yield; T.pave = draw((u, v, x, y) => {   // square floor bricks of 200 mm, worn hollow, earth in the joints (the usual floor of such houses; INFERRED here)
    const N = 6, tu = u * N, tv = v * N + (Math.floor(tu) % 2) * 0.5, a = tu - Math.floor(tu), b = tv - Math.floor(tv), j = Math.min(a, b, 1 - a, 1 - b), id = n256(Math.floor(tu) * 7 + 2, (Math.floor(tv) % N) * 3 + 7), g = n256(x * 0.8, y * 0.8), w = f(n8, u, v);
    let c = mix3([176, 146, 108], [150, 120, 88], id); c = mix3(c, [128, 108, 84], 0.6 * smooth(0.42, 0.68, w)); if (g > 0.86) c = mix3(c, [96, 76, 56], 0.4); return j < 0.035 ? [112, 98, 78, 0] : [...c, 0.4 + 0.2 * Math.min(1, j * 5)];
  }, 1.2, 1.4);
  yield; T.octa = draw((u, v, x, y) => {   // 300 mm tiles, grey-brown and dull red, a pale line round an eight-sided field that lies across the joint (negah-6)
    const N = 6, tu = u * N, tv = v * N, a = tu - Math.floor(tu), b = tv - Math.floor(tv), dx = Math.min(a, 1 - a), dy = Math.abs(b - 0.5), id = n256(Math.floor(tu) * 7 + 5, Math.floor(tv) * 3 + 2), g = n256(x * 0.9, y * 0.9), wear = f(n8, u, v), s = at(F16, u + 0.2, v);
    const d = Math.max(dx - 0.36, dy - 0.36, (dx + dy - 0.55) * 0.8), line = Math.abs(d) < 0.022 || (d > 0 && dy < 0.02) || Math.min(dx, b, 1 - b) < 0.016;
    let c = d < 0 && n256(Math.round(tu) * 5 + 1, Math.floor(tv) * 3 + 2) > 0.6 ? [122, 84, 78] : mix3([150, 132, 118], [126, 112, 102], id); if (g > 0.85) c = mix3(c, [84, 72, 64], 0.4); if (line) c = [196, 182, 164]; c = mix3(c, [112, 96, 82], 0.55 * smooth(0.45, 0.68, wear * 0.6 + s * 0.4)); return [...c, line ? 0.2 : 0.5];
  }, 1.8, 1);
  yield; T.paver = draw((u, v, x, y) => {   // worn grey-buff slabs of 300 mm, scored across, soiled in the joints (ava-1)
    const N = 4, tu = u * N, tv = v * N, a = tu - Math.floor(tu), b = tv - Math.floor(tv), id = n256(Math.floor(tu) * 7 + 2, Math.floor(tv) * 3 + 9), g = n256(x * 0.9, y * 0.9), w = f(n8, u, v), s = at(F16, u + 0.3, v), j = Math.min(a, b, 1 - a, 1 - b), way = (Math.floor(tu) + Math.floor(tv)) % 2 ? a : b, rib = Math.abs((way * 5) % 1 - 0.5);
    let c = mix3([176, 162, 140], [148, 138, 122], id); c = mix3(c, [112, 100, 84], 0.6 * smooth(0.45, 0.7, w)); if (g > 0.86) c = mix3(c, [90, 78, 64], 0.5); const gone = smooth(0.46, 0.62, s), cut = rib > 0.42 ? 1 - gone : 0; c = mix3(c, [96, 86, 72], cut * 0.55); if (j < 0.012 + 0.014 * s) c = [104, 93, 78];
    return [...c, j < 0.02 ? 0 : 0.6 - cut * 0.25];
  }, 1.2, 1.6);
  const tile = (kind) => draw((u, v) => {   // 300 mm maroon and cream tiles: petals (com-kazerun-bazaar-1) or scallops (koj-3, negah-8)
    const N = 4, tu = u * N, tv = v * N, a = tu - Math.floor(tu), b = tv - Math.floor(tv), id = n256(Math.floor(tu) * 3 + 1, Math.floor(tv) * 5 + 2), g = n256(u * 256, v * 256), wear = f(n8, u, v, 8, 5); let red;
    if (kind === 'petal') { const p = (x, y) => Math.hypot(x, y) < 1 && Math.hypot(x - 1, y - 1) < 1; const flip = (Math.floor(tu) + Math.floor(tv)) % 2; red = flip ? p(a, b) && Math.abs(a - b) < 0.86 && Math.hypot(a, b) > 0.32 && Math.hypot(1 - a, 1 - b) > 0.32 : p(1 - a, b) && Math.hypot(1 - a, b) > 0.32 && Math.hypot(a, 1 - b) > 0.32; }
    else { const t = (a - b + 1) / 2, e = (a + b - 1) * 0.707; red = e < -0.02 + 0.15 * Math.pow(Math.abs(Math.sin(t * Math.PI * 3)), 0.6) * Math.sin(Math.PI * Math.min(1, t * 1.02)) && !(e < -0.5 && t > 0.4); }   // each tile parted corner to corner by three lobes
    let c = red ? (kind === 'petal' ? [146, 84, 84] : [160, 126, 127]) : [203, 195, 182]; c = mix3(c, [178, 164, 154], 0.1 + 0.42 * smooth(0.42, 0.66, wear)); const k = 0.9 + 0.1 * id - 0.06 * g, j = Math.min(a, b, 1 - a, 1 - b); if (j < 0.018) return [138, 128, 116, 0]; return [c[0] * k, c[1] * k, c[2] * k, 0.5 + 0.05 * g];
  }, kind === 'petal' ? 1.2 : 1.6, 1.2);
  yield; T.ogee = draw((u, v, x, y) => {   // maroon and cream tiles in waving columns (com-kazerunhistoricalbazaar)
    const c0 = u * 8, m = Math.round(c0), swell = Math.sin(v * 8 * 6.2832), k = (c0 < m + (m % 2 ? 1 : -1) * 0.3 * Math.sign(swell) * Math.abs(swell) ** 0.8 ? m + 7 : m) % 2, g = n256(x, y), s = f(n8, u, v), jn = Math.min(Math.abs((u * 4) % 1 - 0.5), Math.abs((v * 4) % 1 - 0.5)); let c = k ? [134, 88, 88] : [212, 205, 192]; c = mix3(c, [150, 138, 122], 0.28 * smooth(0.45, 0.75, s) + 0.1 * g); if (jn > 0.492) c = mix3(c, [96, 86, 76], 0.6); return [...c, jn > 0.492 ? 0 : 0.5 + 0.06 * g];
  }, 1.8, 1.4);
  yield; T.petal = tile('petal'); yield; T.scallop = tile('scallop');
  yield; T.shutter = draw((u, v) => { const r = v * 16 - Math.floor(v * 16), h = Math.pow(Math.sin(r * Math.PI), 0.6), w = f(n8, u, v, 8, 5), g = f(n64, u, v * 0.2, 64, 2), k = 0.72 + 0.28 * h, rust = smooth(0.66, 0.8, w * 0.7 + g * 0.3); const c = mix3([222, 222, 216], [150, 112, 82], rust * 0.7); return [c[0] * k, c[1] * k, c[2] * k, h]; }, 1.28, 2.4);
  yield; T.sheet = draw((u, v) => { const h = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 13), a = f(n8, u, v, 8, 5), s = f(n64, u, v * 0.12, 64, 3); let c = mix3([176, 180, 172], [196, 190, 170], a); c = mix3(c, [128, 98, 74], 0.75 * smooth(0.56, 0.74, a * 0.55 + s * 0.45)); const k = 0.82 + 0.18 * h; return [c[0] * k, c[1] * k, c[2] * k, h]; }, 1, 3);
  yield; T.wood = draw((u, v) => { const b = Math.floor(u * 6), e = u * 6 - b, id = n256(b * 3 + 1, 7), g = at(F64, u, v * 0.06), k = (0.72 + 0.4 * g) * (0.85 + 0.3 * id); if (e < 0.03) return [38, 28, 20, 0]; return [150 * k, 112 * k, 76 * k, 0.5 + g * 0.3]; }, 1.2, 1.8);
  yield; T.mat = draw((u, v) => { const N = 48, a = Math.floor(u * N), b = Math.floor(v * N), w = (a + Math.floor(b / 2)) % 4 < 2, e = w ? v * N - b : u * N - a, id = n256(a % 64, b % 64), hole = f(n16, u, v) > 0.735 && id > 0.12, old = f(n8, u, v); const k = (0.78 + 0.35 * Math.sin(e * Math.PI)) * (0.8 + 0.25 * id) * (0.8 + 0.4 * old); return [176 * k, 156 * k, 118 * k, 0.4 + 0.6 * Math.sin(e * Math.PI), hole ? 0 : 255]; }, 1.3, 0.9);
  yield; T.stone = draw((() => {   // roughly squared limestone in uneven courses, small stones wedged between, mortar smeared over the joints
    const r = rng(31), ROWS = []; let y = 0; while (y < 0.95) { let h = 0.055 + r() * 0.055; if (y + h > 0.94) h = 1 - y; const X = [], x0 = r(); let x = 0; while (x < 0.999) { let l = r() < 0.2 ? 0.025 + r() * 0.03 : 0.07 + r() * 0.12; if (x + l > 0.95) l = 1 - x; X.push([x, l, r(), 0.1 + r() * 0.25, (r() - 0.5) * 0.016]); x += l; } ROWS.push([y, h, x0, X]); y += h; }
    return (u, v) => {
      const a = f(n8, u, v), b = at(F16, u + 0.37, v), g = f(n64, u, v, 64, 3), q = n256(u * 256, v * 256), V = ((v + (b - 0.5) * 0.045) % 1 + 1) % 1, U0 = u + (at(F16, u, v + 0.41) - 0.5) * 0.05;
      const R = ROWS.find((k) => V < k[0] + k[1]) || ROWS[ROWS.length - 1], U = ((U0 + R[2]) % 1 + 1) % 1, k = R[3].find((c) => U < c[0] + c[1]) || R[3][R[3].length - 1], du = Math.min(U - k[0], k[0] + k[1] - U), dv = Math.min(V - R[0], R[0] + R[1] - V) + k[4] * (U - k[0] - k[1] / 2) / k[1];
      const c0 = 0.022, d = du < c0 && dv < c0 ? c0 - Math.hypot(c0 - du, c0 - dv) : Math.min(du, dv), e = smooth(0.002 + 0.006 * a, 0.011 + 0.008 * b, d), stone = mix3(mix3([188, 176, 152], [150, 138, 118], k[2]), [170, 146, 112], k[3] * a), m = 0.78 + 0.3 * g + 0.1 * (q - 0.5);
      const c = mix3([174, 160, 134], stone, e * (0.75 + 0.25 * smooth(0.35, 0.6, b))), dark = 1 - 0.32 * Math.exp(-(((d - 0.006) / 0.004) ** 2)) * smooth(0.3, 0.6, a); return [c[0] * m * dark, c[1] * m * dark, c[2] * m * dark, e * (0.55 + 0.25 * k[2]) + g * 0.35]; };
  })(), 2.8, 5);
  const id2 = (u, v) => n256(u * 512 + 11, v * 512 + 5);
  yield; T.earth = draw((u, v) => { const a = f(n8, u, v, 8, 6), g = n256(u * 256, v * 256), p = f(n64, u, v, 64, 2); const q = at(F16, u + 0.21, v), t = at(F8, u + 0.5, v + 0.31); let c = mix3([190, 168, 134], [158, 136, 106], a); c = mix3(c, [134, 116, 92], 0.4 * smooth(0.55, 0.75, t)); c = mix3(c, [204, 184, 150], 0.35 * smooth(0.55, 0.72, q)); if (g > 0.93) c = mix3(c, id2(u, v) > 0.5 ? [112, 102, 88] : [214, 200, 174], 0.45); const k = 0.9 + 0.09 * g + 0.12 * p; return [c[0] * k, c[1] * k, c[2] * k, a * 0.6 + p * 0.5]; }, 5, 3);
  yield; T.asphalt = draw((u, v) => { const g = n256(u * 256, v * 256), a = f(n8, u, v, 8, 5), k = 84 + 24 * g + 12 * (a - 0.5); return [k, k * 0.99, k * 0.97, g]; }, 4, 1);
  yield; T.grass = draw((u, v, x, y) => { const a = f(n8, u, v), b = at(F16, u + 0.3, v), g = n256(x * 0.9, y * 0.5), s = at(F64, u * 2, v), dry = smooth(0.5, 0.72, a * 0.6 + b * 0.4); let c = mix3([92, 116, 48], [142, 134, 74], dry * 0.8); c = mix3(c, [128, 108, 78], 0.7 * smooth(0.68, 0.78, b)); const k = 0.62 + 0.42 * g + 0.3 * (s - 0.5); return [c[0] * k, c[1] * k, c[2] * k, g]; }, 3.4, 2);   // lawn, dry in patches
  yield; T.used = draw((u, v) => { const a = f(n8, u, v), b = at(F16, u + 0.27, v), g = n256(u * 256, v * 256), s = at(F64, u * 0.12, v), t = at(F64, u + 0.5, v * 0.1), k = 1 - 0.07 * smooth(0.4, 0.75, a) - 0.045 * smooth(0.5, 0.8, b) - 0.05 * smooth(0.72, 0.8, s) - 0.02 * g + 0 * t, c = 253 * k; return [c, c * (0.985 + 0.015 * k), c * (0.94 + 0.06 * k), 0]; }, 1.7, 0);   // handled paint and plastic: dust, scuffs, fine scratches
  yield; T.grain = draw((() => { const r = rng(41), n = 40, C = Array.from({ length: n * n }, () => [r(), r(), r(), r() * 3.14]); return (u, v) => { const X = u * n, Y = v * n, I = Math.floor(X), J = Math.floor(Y); let best = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = C[((J + j + n) % n) * n + ((I + i + n) % n)], dx = I + i + q[0] - X, dy = J + j + q[1] - Y, c = Math.cos(q[3]), s = Math.sin(q[3]), d = Math.hypot((dx * c + dy * s) * 0.62, (dy * c - dx * s) * 1.15); if (d < best) { best = d; id = q[2]; } } const h = Math.max(0, 1 - best * 1.7), k = (0.34 + 0.66 * smooth(0, 0.45, h)) * (0.72 + 0.28 * id) * 255; return [k, k, k, h]; }; })(), 0.34, 2.4);   // seeds, beans, dried leaves: heaped grains of 5-10 mm
  yield; T.spray = draw((() => { const r = rng(9), L = Array.from({ length: 15 }, (_, i) => { const t = 0.12 + i / 15 * 0.8, e = i % 2 ? 1 : -1, a = e * (0.5 + r() * 0.7); return [0.5 + e * 0.09 + Math.sin(a) * 0.1, t + 0.02, a, 0.13 + r() * 0.05, 0.05 + r() * 0.02, 0.75 + r() * 0.25]; });   // a twig with fifteen leaves
    return (u, v) => { if (Math.abs(u - 0.5) < 0.008 && v > 0.03 && v < 0.93) return [120, 100, 80, 0, 255]; for (const [x, y, a, l, w, k] of L) { const dx = u - x, dy = v - y, p = (dx * Math.sin(a) + dy * Math.cos(a)) / l, q = (dx * Math.cos(a) - dy * Math.sin(a)) / w; if (Math.abs(p) < 1 && Math.abs(q) < 1 - p * p) { const c = 255 * k * (Math.abs(q) < 0.08 ? 0.8 : 1); return [c, c, c * 0.95, 0, 255]; } } return [190, 190, 180, 0, 0]; }; })(), 1, 0);
  yield; T.weave = draw((u, v) => { const a = Math.sin(u * 402) * Math.sin(v * 402), g = f(n16, u, v, 16, 3), k = 226 + 14 * a + 20 * (g - 0.5); return [k, k, k, a * 0.5 + 0.5]; }, 0.6, 0.8);
  yield; T.brush = draw((u, v) => { const ring = at(F64, 0.3, v * 0.7), d = f(n16, u, v), s = at(F64, u, v * 0.1), k = 0.92 + 0.07 * ring + 0.02 * s - 0.02 * smooth(0.45, 0.75, d); const c = 235 * Math.min(1, k); return [c, c, c * 0.99, d * 0.22 + ring * 0.12]; }, 0.7, 1.1);   // spun and knocked about: rings, dents, dull patches
  yield; T.sign = draw((u, v) => { const a = f(n8, u, v), s = at(F64, u, v * 0.08), k = 0.86 + 0.18 * a - 0.3 * smooth(0.55, 0.75, s) * 0.8; let c = [250 * k, 248 * k, 242 * k]; c = mix3(c, [120, 84, 58], 0.8 * smooth(0.66, 0.74, a * 0.6 + s * 0.4)); return [...c, 0.5]; }, 2.6, 0);
  {   // cracks (r), broad noise (g), drips (b)
    const n = S, c = document.createElement('canvas'), x = c.getContext('2d'), im = x.createImageData(n, n), G = 7, rr2 = rng(23), pt = Array.from({ length: G * G }, () => [rr2(), rr2()]); c.width = c.height = n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = i / n, v = j / n, X = (u + 0.09 * (at(F16, u, v) - 0.5) + 0.02 * (at(F64, u, v) - 0.5)) * G, Y = (v + 0.09 * (at(F16, u + 0.4, v + 0.2) - 0.5) + 0.02 * (at(F64, u + 0.5, v) - 0.5)) * G, I = Math.floor(X), J = Math.floor(Y); let d1 = 9, d2 = 9;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = pt[((J + b + G) % G) * G + ((I + a + G) % G)], d = Math.hypot(I + a + q[0] - X, J + b + q[1] - Y); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      im.data.set([255 * smooth(0.035, 0.008, d2 - d1), 255 * at(F8, u + 0.13, v + 0.37), 255 * at(F16, u, v * 0.15), 255], (j * n + i) * 4);
    }
    c.width = c.height = n; x.putImageData(im, 0, 0); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; T.wear = t;
  }
  const plain = (fn) => { const c = document.createElement('canvas'), n = 64; c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = fn((i + 0.5) / n, 1 - (j + 0.5) / n) * 255; im.data.set([k, k, k, 255], (j * n + i) * 4); } x.putImageData(im, 0, 0); return new CanvasTexture(c); };
  T.wet = plain((u, v) => { const x = u - 0.5, y = v - 0.5, a = Math.atan2(y, x), q = Math.hypot(x, y) * 2 / (0.72 + 0.14 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 5) + 0.05 * Math.sin(a * 11 + 2)); return smooth(1, 0.72, q); });   // a puddle's outline
  T.slab = plain((u, v) => { const e = (t, w) => smooth(0, w, Math.min(t, 1 - t)); return 1 - 0.8 * e(u, 0.27) * e(v, 0.14); });   // the dark under a car: even below it, soft at the edge
  yield; T.spot = plain((u, v) => { const q = Math.hypot(u - 0.5, v - 0.5) * 2; return 1 - 0.62 * smooth(1, 0.45, q); });
  T.puff = plain((u, v) => { const q = Math.hypot(u - 0.5, v - 0.5) * 2; return smooth(1, 0.1, q) * (0.55 + 0.45 * at(F8, u, v)); });
  yield; T.fall = plain((u, v) => smooth(0, 0.3, u) * smooth(1, 0.7, u) * smooth(1, 0, v) * smooth(0, 0.04, v));
  return SHEETS = T;
}

const light = () => ({ uLamp: { value: 0 }, uLampCol: { value: new Color('#ffd9a0') }, uShop: { value: 0.35 }, uShopCol: { value: new Color('#ffd9a0') }, uBounce: { value: new Color(0.5, 0.48, 0.44) } });
export let LIGHT = light();   // of the set of materials made last: each era has its own (two can be alive at once), so a scene keeps what it finds here after mats()
// uBounce: daylight thrown about under the roofs, the same from all sides   // uShop: shop lights by day
const cache = new WeakMap(), WEAR = { value: null };
// what time does to a surface, on top of its map. wear: r = cracks, g = broad noise, b = drips
// the sheets are small and come round every few metres: `vary` jumps to another part of one from patch to patch, so that no two walls wear alike
const VARY = `
vec4 vary(sampler2D t, vec2 p, vec2 at) { float k = texture2D(tWear, at * 0.043 + 0.31).g * 14.0, i = floor(k), f = smoothstep(0.3, 0.7, k - i); vec2 dx = dFdx(p), dy = dFdy(p);
  return mix(textureGrad(t, p + sin(vec2(3.1, 7.3) * i) * 0.5, dx, dy), textureGrad(t, p + sin(vec2(3.1, 7.3) * (i + 1.0)) * 0.5, dx, dy), f); }`;
const EXTRA = {
  wall: `{ vec3 w1 = texture2D(tWear, vMapUv * 1.53).rgb, w2 = vary(tWear, vMapUv * 0.31 + 0.2, vMapUv).rgb, w3 = vary(tWear, vMapUv * 0.23 + 0.7, vMapUv + 40.0).rgb;
    float rep = smoothstep(0.67, 0.69, w3.g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.45, 0.43) * (0.8 + 0.4 * w1.g), rep * 0.5);   // patched with cement
    diffuseColor.rgb *= 1.0 - 0.2 * w1.r * smoothstep(0.61, 0.7, w2.g);
    float foot = smoothstep(1.15, 0.05, vWy + (w1.g - 0.5) * 1.5) , damp = smoothstep(0.32, 0.0, vWy + (w1.b - 0.5) * 0.4); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.66, 0.6, 0.52), foot * 0.75) * (1.0 - 0.35 * damp); }`,
  soot: `{ vec3 w1 = texture2D(tWear, vMapUv * 1.53).rgb, w2 = vary(tWear, vMapUv * 0.31 + 0.2, vMapUv).rgb, w3 = vary(tWear, vMapUv * 0.17 + 0.7, vMapUv + 40.0).rgb, w4 = texture2D(tWear, vMapUv * vec2(1.7, 0.13)).rgb;
    // the lime gone, the mud plaster showing: in clusters, not everywhere; its upper lip throws a shadow, the lower one catches light, a thin skin of old lime round it; elsewhere patches of newer gypsum
    vec3 wf = texture2D(tWear, vMapUv * 6.7).rgb; float bare = 0.605 + 0.075 * smoothstep(0.62, 0.42, w3.g), jag = (w1.g - 0.5) * 0.2 + (wf.g - 0.5) * 0.045, d0 = w2.g + jag, d1 = vary(tWear, (vMapUv + vec2(0.0, 0.007)) * 0.31 + 0.2, vMapUv).g + jag;
    bare += 0.03 - 0.085 * smoothstep(1.1, 0.1, vWy) - 0.05 * smoothstep(2.9, 3.9, vWy);   // most is lost where damp climbs from the paving and where the roof lets the rain in
    float flake = smoothstep(bare, bare + 0.008, d0), skin = smoothstep(bare - 0.022, bare - 0.016, d0) * (1.0 - flake), lip = clamp((d0 - d1) * 90.0, -1.0, 1.0) * flake * (1.0 - smoothstep(bare + 0.008, bare + 0.03, d0)), mend = smoothstep(0.6, 0.612, w2.b + (w1.b - 0.5) * 0.1) * (1.0 - flake);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.9, 0.87, 0.82), skin); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.585, 0.55) * (0.94 + 0.1 * wf.b), mend * 0.45);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.385, 0.31) * (0.62 + 0.45 * w1.g + 0.4 * (wf.g - 0.3)), flake * 0.82) * (1.0 - 0.38 * max(lip, 0.0) + 0.22 * max(-lip, 0.0)) * (0.985 + 0.05 * (wf.b - 0.5));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.45, 0.43) * (0.8 + 0.4 * w1.g), smoothstep(0.66, 0.68, w3.g) * 0.55);
    float wash = texture2D(tWear, vMapUv * vec2(0.071, 0.05) + 0.55).g; diffuseColor.rgb *= mix(vec3(1.0), vec3(1.1, 0.93, 0.87), smoothstep(0.5, 0.6, wash + (w1.g - 0.5) * 0.07) * (1.0 - flake) * 0.85);   // an old pink wash (negah-4)
    float hand = smoothstep(0.5, 0.95, vWy) * smoothstep(1.95, 1.35, vWy + (w1.b - 0.5) * 0.5), foot = smoothstep(1.2, 0.05, vWy + (w1.g - 0.5) * 1.5), high = smoothstep(2.6, 4.4, vWy + (w3.b - 0.5) * 2.2);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.6, 0.53, 0.45), min(1.0, foot * 0.8 + hand * (0.3 + 0.45 * w1.b))) * mix(vec3(1.0), vec3(0.68, 0.64, 0.6), high * 0.8);   // greasy at the height of hands, wet dirt at the foot, soot below the roof
    diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.52, 0.7, w4.g) * smoothstep(1.4, 3.6, vWy); }`,
  wall20: `{ float ho = texture2D(tWear, vMapUv * 0.037 + 0.15).g, gr = texture2D(tWear, vMapUv * 0.9).g; vec3 mud = vec3(0.47, 0.36, 0.25) * (0.8 + 0.45 * gr); diffuseColor.rgb = mix(diffuseColor.rgb, mud, 0.8 * smoothstep(0.53, 0.56, ho + (gr - 0.5) * 0.04)); diffuseColor.rgb *= mix(vec3(1.0), vec3(1.12, 1.09, 1.02), smoothstep(0.46, 0.43, ho));
     vec3 w1 = texture2D(tWear, vMapUv * 1.53).rgb, w2 = vary(tWear, vMapUv * 0.31 + 0.2, vMapUv).rgb, w3 = vary(tWear, vMapUv * 0.23 + 0.7, vMapUv + 40.0).rgb;
    float rep = smoothstep(0.67, 0.69, w3.g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.4, 0.28) * (0.8 + 0.4 * w1.g), rep * 0.6);   // patched with mud
    diffuseColor.rgb *= 1.0 - 0.2 * w1.r * smoothstep(0.61, 0.7, w2.g);
    float foot = smoothstep(1.15, 0.05, vWy + (w1.g - 0.5) * 1.5) , damp = smoothstep(0.32, 0.0, vWy + (w1.b - 0.5) * 0.4); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.66, 0.6, 0.52), foot * 0.75) * (1.0 - 0.35 * damp); }`,
  stone: `{ float a = texture2D(tWear, vMapUv * 0.37 + 0.1).g, b = texture2D(tWear, vMapUv * 0.13 + 0.6).b; diffuseColor.rgb *= 0.72 + 0.62 * smoothstep(0.3, 0.7, a); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.52, 0.47, 0.38) * (0.7 + 0.6 * a), 0.75 * smoothstep(0.55, 0.64, b + (a - 0.5) * 0.3)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.68, 0.61, 0.52), smoothstep(0.9, 0.0, vWy + (a - 0.5) * 1.2) * 0.7); }`,   // mortar smeared over some of it, dirt at the foot
  lime: `{ float n = texture2D(tWear, vMapUv * 0.5).g, m = texture2D(tWear, vMapUv * 0.17 + 0.4).g; diffuseColor.rgb *= mix(vec3(1.0), vec3(0.7, 0.63, 0.53), smoothstep(1.3, 0.0, vWy + (n - 0.5) * 1.8) * 0.75) * (0.84 + 0.3 * m) * (1.0 - 0.14 * smoothstep(0.55, 0.7, n)); }`,
  foot: `{ vec3 w1 = texture2D(tWear, vMapUv * 0.9).rgb; diffuseColor.rgb *= vec3(1.09, 1.04, 0.95) * mix(vec3(1.0), vec3(0.6, 0.53, 0.44), smoothstep(1.7, 0.1, vWy + (w1.b - 0.5) * 2.0) * 0.7) * (1.0 - 0.25 * smoothstep(0.5, 0.7, w1.b)); }`,
  floor: `{ vec2 cl = floor(vMapUv * 4.0); float h = fract(sin(dot(cl, vec2(12.9898, 78.233))) * 43758.5453); vec3 w1 = texture2D(tWear, vMapUv * 0.11).rgb, w2 = texture2D(tWear, vMapUv * 0.63 + 0.3).rgb; vec3 dust = vec3(0.37, 0.33, 0.28);
    diffuseColor.rgb *= 0.84 + 0.24 * h; if (h > 0.982) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.26, 0.245, 0.225) * (0.7 + 0.6 * w2.g), 0.9);   // a tile gone, filled with cement
    float edge = (1.0 - smoothstep(0.7, 0.96, vLit.x + (w2.g - 0.5) * 0.3)) * step(0.62, vLit.x);   // in the roofed lanes the light says nothing of the walls
    diffuseColor.rgb = mix(diffuseColor.rgb, dust * (0.75 + 0.5 * w2.g), clamp(0.55 * smoothstep(0.46, 0.66, w1.g) + 0.75 * edge, 0.0, 0.85));
    diffuseColor.rgb *= 1.0 - 0.14 * smoothstep(0.58, 0.74, w2.g) - 0.3 * w2.r * step(0.5, h); }`,
};
export function patch(m, hole, fine, worn, extra) {   // fine: the map's mean brightness, for grain seen close to
  if (fine) m.userData.fine = fine;
  const met = m.metalness > 0.5, dull = () => m.userData.dull || 0;   // dull: how much of its colour dust and use have taken   // spun metal shows lamps as streaks, not as a glow
  const own = LIGHT; m.onBeforeCompile = (s) => {   // own: the shader is compiled later, when another era may be under way
    Object.assign(s.uniforms, own); if (extra) s.uniforms.tWear = WEAR;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 aLight; varying vec2 vLit; varying float vWy;${hole ? ' attribute vec2 aHole; varying vec2 vHole;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvLit = aLight;
#ifdef USE_INSTANCING
 vWy = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;
#else
 vWy = (modelMatrix * vec4(transformed, 1.0)).y;
#endif
${hole ? ' vHole = aHole;' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vLit; uniform float uLamp, uShop; uniform vec3 uLampCol, uShopCol, uBounce; varying float vWy;${extra ? ' uniform sampler2D tWear;' + VARY : ''}${hole ? ' varying vec2 vHole;' : ''}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${hole ? 'if (dot(vHole, vHole) < 0.078) discard;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${dull() ? `diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, ${(1 - dull()).toFixed(2)});` : ''}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${fine ? `diffuseColor.rgb *= mix(1.0, texture2D(map, vMapUv * 5.3 + 0.37).g / ${fine.toFixed(2)}, 0.26);` : ''}${worn ? `
        float dm = ${extra ? 'vary(map, vMapUv * 0.23 + 0.13, vMapUv + 20.0)' : 'texture2D(map, vMapUv * 0.23 + 0.13)'}.a * 0.62 + texture2D(map, vMapUv.yx * 0.71 + 0.41).a * 0.3 + texture2D(map, vMapUv * 2.3).a * 0.08, lost = smoothstep(${worn}, ${worn} + 0.012, dm), rim = smoothstep(${worn} - 0.02, ${worn}, dm) - lost;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.27, 0.19) * (0.75 + 0.5 * dm), lost * 0.85) * (1.0 - 0.3 * rim);` : ''}\n${extra ? EXTRA[extra] : ''}`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= vLit.x; reflectedLight.indirectSpecular *= vLit.x;
        reflectedLight.indirectDiffuse += material.diffuseColor * uBounce * smoothstep(0.0, 0.5, vLit.x) * (1.0 - vLit.x);
        reflectedLight.indirectDiffuse += material.diffuseColor * (vLit.y >= 1.0 ? uShopCol * mix(0.5, 1.22, smoothstep(0.1, 2.7, vWy)) : uLampCol) * vLit.y * (uLamp + uShop * step(1.0, vLit.y)) * (0.78 + 0.34 * dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz))${met ? ' * (0.4 + 0.8 * smoothstep(0.17, 0.03, abs(normal.x - 0.42)) + 0.55 * smoothstep(0.1, 0.02, abs(normal.x + 0.55)) + 0.3 * smoothstep(0.35, 0.9, normal.y))' : ''};   // the lamps hang overhead`);
  };
  m.customProgramCacheKey = () => `kz${met ? 'm' : ''}${dull()}${hole ? 'h' : ''}${fine || ''}${worn || ''}${extra || ''}`; return m;
}
export function mats(ctx) { const g = matsBySteps(ctx); for (;;) { const r = g.next(); if (r.done) return r.value; } }
export function* matsBySteps(ctx) {
  if (cache.has(ctx.scene)) return cache.get(ctx.scene);
  const T = yield* textures(); LIGHT = light(); WEAR.value = T.wear; const std = (t, o = {}, hole, fine, worn, extra) => patch(new MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: 0.92, vertexColors: true, ...o }), hole, fine, worn, extra), lam = (t, o = {}, fine) => patch(new MeshLambertMaterial({ ...(t ? { map: t.map } : {}), vertexColors: true, ...o }), false, fine);
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  depth.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aHole; varying vec2 vHole;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHole = aHole;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vHole;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (dot(vHole, vHole) < 0.078) discard;');
  };
  const M = {
    white: std(T.white), lime: std(T.white, { roughness: 0.6 }, false, null, null, 'lime'), old: std(T.old, {}, false, 0.58, '0.872', 'wall'), crust: std(T.old, {}, false, 0.58, null, 'foot'), webWhite: std(T.white, { side: DoubleSide }, true), webOld: std(T.old, { side: DoubleSide }, true, 0.58, '0.865'),
    pave: std(T.pave, { roughness: 0.9 }, false, null, null, 'floor'),
    limed: std(T.white, {}, false, 0.9, null, 'soot'), paver: std(T.paver, { roughness: 0.6 }, false, null, null, 'floor'), poster: std({ map: posterSheet(), normalMap: null }, { roughness: 0.8 }), felt: std({ map: feltSheet(), normalMap: null }, { roughness: 1, side: DoubleSide, alphaTest: 0.5 }), print: std({ map: printSheet(), normalMap: null }, { roughness: 0.95, side: DoubleSide }),
    terrazzo: std(T.terrazzo, { roughness: 0.42 }), petal: std(T.petal, { roughness: 0.6 }), ogee: std(T.ogee, { roughness: 0.62 }), octa: std(T.octa, { roughness: 0.7 }, false, null, null, 'floor'), scallop: std(T.scallop, { roughness: 0.78 }, false, null, null, 'floor'),
    shutter: std(T.shutter, { roughness: 0.55, metalness: 0.25 }, false, null, null, 'foot'), pack: std({ map: packSheet(), normalMap: null }, { roughness: 0.8 }), sign: std(T.sign, { roughness: 0.5 }), sheet: std(T.sheet, { roughness: 0.6, metalness: 0.3, side: DoubleSide }), wood: std(T.wood, { roughness: 0.8 }), mat: std(T.mat, { side: DoubleSide, alphaTest: 0.5 }),
    stone: std(T.stone, {}, false, null, null, 'stone'), brick: std(T.brick), earth: lam(T.earth, {}, 0.33), asphalt: lam(T.asphalt), grass: lam(T.grass), house: lam(T.render, {}, 0.62), cloth: std(T.weave, { roughness: 0.95, side: DoubleSide }), metal: patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.55, map: T.brush.map, normalMap: T.brush.normalMap, normalScale: new Vector2(0.5, 0.5) })), paint: patch(new MeshStandardMaterial({ map: T.used.map, vertexColors: true, roughness: 0.6 })), grain: std(T.grain, { roughness: 0.95 }),
    wet: patch(new MeshStandardMaterial({ alphaMap: T.wet, vertexColors: true, transparent: true, opacity: 0.74, depthWrite: false, roughness: 0.09, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })),   // water on a floor: darkens it, shines at a low angle
    slab: new MeshBasicMaterial({ map: T.slab, transparent: true, depthWrite: false, blending: MultiplyBlending, premultipliedAlpha: true, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    shade: new MeshBasicMaterial({ map: T.spot, transparent: true, depthWrite: false, blending: MultiplyBlending, premultipliedAlpha: true, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),   // the soft dark under things that stand on the ground
    beam: new MeshBasicMaterial({ map: T.fall, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false }), steam: new MeshBasicMaterial({ map: T.puff, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false }),   // light in dust and steam (beams.js)
    spill: new MeshBasicMaterial({ map: T.fall, color: '#000', transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),   // shop light on the paving at night
    leaf: lam(null, { side: DoubleSide }), spray: lam(T.spray, { side: DoubleSide, alphaTest: 0.4 }), body: patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.12, shadowSide: DoubleSide })), glass: patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.06, metalness: 1 })),   // spray: twigs of leaves; body: car paint
    glow: new MeshBasicMaterial({ color: '#6b675f' }), tube: new MeshBasicMaterial({ color: '#fff6e2' }),   // lane lamps (applyColors lights them), shop tubes
  };
  for (const k of ['cloth', 'print', 'paint', 'pack', 'sign', 'shutter']) M[k].userData.dull = 0.24;
  if (ctx.era === 'complete') {   // the 1920s: wood gone grey in the sun, not oiled orange; walls that change from house to house: fresh lime, stained plaster, mud and straw
    M.wood.userData.dull = 0.62; M.wood.color.setRGB(1.75, 1.66, 1.5); M.old = std(T.old, {}, false, 0.58, '0.85', 'wall20');
  }
  M.sill = M.stone; M.lawn = M.grass; M.walk = M.paver; M.eye = new MeshBasicMaterial({ color: '#e9f0f2', side: DoubleSide });   // sill: stone that is walked on; eye: the glass in a dome
  for (const k of ['webWhite', 'webOld']) M[k].userData = { hole: true, depth };
  for (const k of ['glass', 'glow', 'tube', 'terrazzo', 'petal', 'scallop', 'octa', 'pave', 'ogee', 'paver', 'earth', 'asphalt', 'grass', 'shade', 'slab', 'wet', 'spill', 'beam', 'steam']) M[k].userData.noShadow = true;
  const env = envOf(ctx.renderer); if (env) { M.metal.envMap = envOf(ctx.renderer, true); M.metal.metalness = 0.95; M.metal.roughness = 0.27; M.glass.envMap = env; M.wet.envMap = env; M.body.envMap = env; M.body.envMapIntensity = 0.5; for (const k of ['terrazzo', 'petal', 'paver']) { M[k].envMap = env; M[k].envMapIntensity = 0.35; } }
  cache.set(ctx.scene, M); return M;
}
export function build(ctx) { return mats(ctx).old; }
