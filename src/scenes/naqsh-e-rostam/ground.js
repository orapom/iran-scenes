// The ground: the plaza of pale packed gravel at the cliff's foot, the strip of grass where the rock's run-off soaks
// in, the Ka'ba's excavated pit, the scrub-covered banks of the old enclosure round the plaza that the classic view is
// taken from, the grassy cones of earth beside the west crag and the east spur, the plain; the hill behind the crest
// and the ranges round the Marvdasht plain from the elevation data (dem.js).
import { noise2, fbm } from '../../tex.js';
import { KABA } from './site.js';
import { sm, hex, mix3, lerp, axis, gridGeo } from './util.js';
import { near } from './path.js';
import { MeshStandardMaterial, Mesh } from 'three';
import { ridge } from './rock.js';
import { demNear, demFar } from './dem.js';

export const meta = {
  id: 'naqsh-e-rostam/ground', name: { fa: 'زمین و دشت', en: 'Ground and plain' }, kind: 'terrain', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 1600, d: 1500, h: 180 }, sources: ['NOTES.md#ground'], budget: { tris: 130000 },
};
const nA = noise2(8201, 128), nB = noise2(8202, 64), nC = noise2(8203, 64), K = KABA;
const cone = (x, z, cx, cz, h, r) => { const q = 1 - Math.hypot(x - cx, z - cz) / r; return q > 0 ? h * q * (0.75 + 0.25 * q) * sm(0, 0.12, q) : 0; };
export const pitD = (x, z) => Math.max(Math.abs(x - K.x) - K.pit.w / 2, Math.abs(z - K.z) - K.pit.d / 2);
// the paved terrace with the two shade roofs, below the bank
export const PAVE = { x0: -9, x1: 33, z0: 93, z1: 108 };
const paveD = (x, z) => Math.max(PAVE.x0 - x, x - PAVE.x1, PAVE.z0 - z, z - PAVE.z1);
const bankZ = (x) => 116 + (fbm(nC, x * 0.03, 2.2, 3) - 0.5) * 22;   // where the bank before the camera begins

// the hill behind the crest: level with the crest at its lip, the elevation data 80 m in
export function hillY(x, z, p = near(x, z)) {
  const i = -p.d, H = ridge(p.s);
  return lerp(H - 1.6 + (fbm(nA, x * 0.06, z * 0.06, 3) - 0.5) * 5, demNear(x, z) + (fbm(nB, x * 0.02, z * 0.02, 4) - 0.5) * 9 + Math.abs(fbm(nA, x * 0.045 + 7, z * 0.02 + x * 0.02, 3) - 0.5) * 16, sm(14, 95, i)) - Math.max(0, 13 - i) * 0.6;
}
export function makeGround(era = 'today') {
  const flat = (x, z, p) => {
    const e = bankZ(x);
    let y = sm(e - 8, e + 62, z) * 8.6 + sm(150, 230, z) * 1.6;
    y += (fbm(nB, x * 0.03, z * 0.03, 3) - 0.5) * 1.6 * sm(e - 4, e + 30, z) + (fbm(nA, x * 0.12, z * 0.12, 2) - 0.5) * 0.3 * sm(80, 120, z);
    y += sm(118, 190, x) * sm(40, 90, z) * 4.5 + sm(-92, -150, x) * sm(24, 70, z) * 1.4;    // the bank bends round at both sides
    y *= 1 - sm(170, 330, Math.hypot(x - 20, z - 60)) * 0.75;
    y += sm(5, 0, p.d) * 0.5 + cone(x, z, -100, -6, 15, 33) + cone(x, z, 166, 21, 9, 34) + cone(x, z, -224, 0, 5, 26);
    return y;
  };
  const groundY = (x, z, p = near(x, z)) => {
    if (p.d < 0 && p.d > -11) return flat(x, z, p);
    if (p.d < 0) return hillY(x, z, p);
    let y = flat(x, z, p); const far = Math.hypot(x, z - 60);
    if (far > 300) y = lerp(y, far > 600 ? demFar(x, z) * 0.35 : Math.min(14, Math.max(-6, demNear(x, z))) * 0.6, sm(300, 620, far));
    if (era === 'today') { if (pitD(x, z) < 0) y = -K.pit.depth; }
    else y -= sm(118, 62, z) * K.pit.depth * sm(-200, -150, x) * sm(230, 180, x) * sm(0, 30, p.d + 24);   // the Achaemenid ground at the tower's foot
    return y;
  };
  return { groundY, pitD, era };
}

const G = {
  gravel: hex(0xd9d0c2), gravelD: hex(0xc3b7a5), gravelW: hex(0xe6dfd3), earth: hex(0xbba68a), earthD: hex(0xa38c71), straw: hex(0xc9b78f), dry: hex(0xb0a07a), scrub: hex(0x958b6c), green: hex(0x7f9040), greenD: hex(0x67793a),
  pit: hex(0xcbb594), pave: hex(0xcfc8ba), paveD: hex(0xb1a692), field: hex(0x9a935f), fallow: hex(0xb59a72), crop: hex(0x6f7f45), road: hex(0xb9b0a3), rock: hex(0xc2a985), rockD: hex(0x9d8565),
};
export function groundMesh(GR) {
  const { era, groundY } = GR, today = era === 'today', w = K.pit.w / 2, d = K.pit.d / 2;
  const add = (a, ...v) => [...new Set([...a, ...v])].sort((p, q) => p - q);
  const xs = add(axis(-760, 900, -214, 212, 2.3, 15), K.x - w - 0.02, K.x - w, K.x + w, K.x + w + 0.02, PAVE.x0, PAVE.x0 - 0.05, PAVE.x1, PAVE.x1 + 0.05), zs = add(axis(-620, 900, -34, 204, 2.3, 16), K.z - d - 0.02, K.z - d, K.z + d, K.z + d + 0.02, PAVE.z0, PAVE.z0 - 0.05, PAVE.z1, PAVE.z1 + 0.05);
  const HIDE = -99;
  return gridGeo(xs, zs, (x, z) => {
    const p = near(x, z); if (p.d < -10) return [x, HIDE, z, 0, 0, 0];
    const y = groundY(x, z, p), n = fbm(nA, x * 0.07, z * 0.07, 3), m = fbm(nB, x * 0.31, z * 0.31, 3), far = Math.hypot(x, z - 60), e = bankZ(x);
    // the banks: tan earth under short dry grass, darker scrub in patches
    let c = mix3(G.earth, G.earthD, sm(0.4, 0.7, m) * 0.6);
    c = mix3(c, G.straw, sm(0.38, 0.62, fbm(nC, x * 0.05 + 5, z * 0.09, 3)) * 0.7);
    c = mix3(c, G.dry, sm(0.48, 0.7, fbm(nB, x * 0.16, z * 0.24, 3)) * 0.55);
    c = mix3(c, G.scrub, sm(0.58, 0.72, fbm(nA, x * 0.045 + 7, z * 0.08, 3)) * 0.5);
    // the plaza: pale packed gravel from the grass strip out to the bank, its edge ragged with thin dry grass
    const inP = Math.min(sm(6.5, 11, p.d + (m - 0.5) * 7), sm(e - 4, e - 26, z + (n - 0.5) * 34), sm(-104, -84, x + (n - 0.5) * 14), sm(152, 128, x - Math.max(0, z - 40) * 0.25 + (n - 0.5) * 16));
    let g = mix3(G.gravel, G.gravelD, sm(0.4, 0.7, n) * 0.8); g = mix3(g, G.gravelW, sm(0.54, 0.72, m) * 0.6);
    g = mix3(g, G.straw, sm(0.55, 0.7, fbm(nC, x * 0.09, z * 0.17, 3)) * 0.45);
    if (today) c = mix3(c, g, inP * 0.95); else c = mix3(c, mix3(G.earth, G.gravelD, 0.45), inP * 0.7);
    // grass at the foot of the rock: straw with fresh green where the run-off soaks in
    const foot = sm(12, 7, p.d + (m - 0.5) * 6);
    c = mix3(c, mix3(G.straw, G.green, sm(0.42, 0.62, fbm(nC, x * 0.07 + 3, z * 0.1, 2)) * 0.75), foot * 0.75);
    if (x < -70 && y > 1.5) c = mix3(c, G.straw, 0.6);                          // the west cone is all straw
    // the walks: along the foot, and from the entrance down the bank
    const fray = (m - 0.5) * 1.2, along = sm(2.4, 1.2, Math.abs(p.d - 17) + fray) * sm(-200, -192, x) * sm(140, 130, x);
    const down = sm(2.2, 1.1, Math.abs(x - 40 - (z - 110) * 0.1) + fray) * sm(100, 108, z) * sm(212, 200, z);
    if (today) c = mix3(c, G.gravelW, Math.max(along * 0.75, down * 0.7));
    if (today && x >= PAVE.x0 && x <= PAVE.x1 && z >= PAVE.z0 && z <= PAVE.z1) c = mix3(G.pave, G.paveD, sm(0.55, 0.62, m) * 0.8);
    // the plain: fields and fallow
    const F = sm(230, 420, far); if (F > 0) { const q = fbm(nB, Math.floor(x / 90) * 0.7, Math.floor(z / 60) * 0.9, 1); c = mix3(c, q < 0.42 ? G.field : q < 0.62 ? G.fallow : G.crop, F * 0.8); }
    if (today && pitD(x, z) < 0) c = mix3(G.pit, G.gravelD, sm(0.4, 0.7, m) * 0.5);
    const lum = 0.93 + (fbm(nC, x * 0.5, z * 0.5, 2) - 0.5) * 0.22; return [x, y, z, c[0] * lum, c[1] * lum, c[2] * lum];
  }, true, (P, k) => P[k + 1] !== HIDE);
}
export function hillMesh() {
  const xs = axis(-600, 640, -600, 640, 9, 9), zs = axis(-660, 40, -660, 40, 8, 8);
  return gridGeo(xs, zs, (x, z) => {
    const p = near(x, z); if (p.d > -9) return [x, -99, z, 0, 0, 0];
    const y = hillY(x, z, p), n = fbm(nA, x * 0.03, z * 0.03, 3), m = fbm(nB, x * 0.2, z * 0.2, 2);
    const b = fbm(nA, x * 0.045 + 7, z * 0.02 + x * 0.02, 3), o = fbm(nB, x * 0.09, z * 0.06, 3); let c = mix3(G.dry, G.rock, sm(0.42, 0.6, n)); c = mix3(c, G.rockD, Math.max(sm(0.04, 0, Math.abs(b - 0.5)), sm(0.55, 0.66, o)) * 0.75); c = mix3(c, G.scrub, sm(0.55, 0.7, m) * 0.4); return [x, y, z, c[0], c[1], c[2]];
  }, true, (P, k) => P[k + 1] !== -99);
}
// the ranges: the elevation data at 750 m, roughened, sunk out of sight round the site itself
export function farMesh() {
  const a = axis(-15000, 15000, 0, 0, 300, 300), C = { a: hex(0xb7a78f), b: hex(0x8d8272), f: hex(0xa79c6c) };
  return gridGeo(a, a, (x, z) => {
    const e = demFar(x, z), r = Math.hypot(x, z), hi = sm(25, 160, e), g = fbm(nA, x * 0.0016, z * 0.0016, 4) - 0.5;
    const y = e + hi * g * Math.min(260, e * 0.7) - sm(1500, 600, r) * 120 - 4, c = mix3(mix3(C.f, C.a, hi), C.b, sm(0.05, 0.25, Math.abs(g)) * 0.7);
    return [x, y, z, c[0], c[1], c[2]];
  }, true);
}
export const build = (ctx = {}) => new Mesh(groundMesh(makeGround(ctx.era || 'today')), new MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }));
