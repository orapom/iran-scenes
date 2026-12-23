// The twigs the trees are made of, modelled leaf by leaf. A twig's frame: its foot at the origin, y along it to the tip, z the side turned
// to the sky, metres. Each variant is drawn once from the side and once from its tip into the leaf pictures (atlas.js), and set as it is on the
// boughs next to the eye (near.js). Leaves: bitter orange 7-10 cm, elliptic with a drawn-out tip on a winged stalk; pine: soft needles of 8-11 cm on
// the shoot's outer part; cypress: feathery sprays of scale leaves; mulberry; locust, feathered leaves; eucalyptus, hanging strands. Then boughs, whole small branches of such twigs.
import { DoubleSide, Group, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { Blades } from './blade.js';

export const meta = {
  id: 'shared/twigs', name: { fa: 'سرشاخه‌های درختان', en: 'Twigs of the trees' }, kind: 'plant', place: 'shared', made: 'code',
  size: { w: 7.5, d: 0.9, h: 1 }, sources: ['src/lib/plants/README.md'], budget: { tris: 95000, textures: 'two of 2048 x 1024 drawn from these models' },
};

const V3 = (x, y, z) => new Vector3(x, y, z), Y = V3(0, 1, 0), GA = 2.39996;
const elliptic = (t) => (t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(t, 0.92)), 0.8) * (1 - 0.55 * Math.pow(t, 7))), ovate = (t) => (t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.85)), lance = (t) => (t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.9));
const axis = (r, L, bow = 0.08) => { const a = (r() - 0.5) * bow, b = (r() - 0.5) * bow; return (t) => V3(a * Math.sin(t * 3.1), t * L, b * Math.sin(t * 2.6) - bow * 0.3 * t * t); };
const line = (at, n = 5) => Array.from({ length: n + 1 }, (_, i) => at(i / n));

export function orange(seed, rows = 5) {
  const r = rng(seed), B = new Blades(), L = 0.24 + r() * 0.08, at = axis(r, L), n = 15 + Math.floor(r() * 4), a0 = r() * 6.28; B.stem(line(at), 0.0034, 0.0014, [0.1, 0.14, 0.05]);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = a0 + i * GA + (r() - 0.5) * 0.5, e = 1.42 - 1.0 * t + (r() - 0.5) * 0.4, o = V3(Math.cos(a), 0, Math.sin(a)), p = at(0.08 + 0.92 * t), dir = o.clone().multiplyScalar(Math.sin(e)).addScaledVector(Y, Math.cos(e)); dir.z -= 0.35 + 0.3 * r(); dir.normalize();
    const len = (0.074 + 0.03 * r()) * (t > 0.93 ? 0.7 : 1), up = V3(0, 0.75, 0.55).addScaledVector(o, -0.25).add(V3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.7)), k = (0.62 + 0.72 * r()) * (0.8 + 0.35 * t), y = r() < 0.03 ? 1 : 0, col = y ? [0.3, 0.27, 0.05] : [0.098 * k * (0.84 + 0.32 * t), 0.138 * k, 0.079 * k], op = 0.34 + 0.66 * t;
    B.leaf(p, dir, up, 0.02, 0.012, { rows: 2, fold: 0.2, curl: 0, col, open: op * 0.8, thin: 0.8, shape: (q) => (q <= 0 ? 0.12 : q >= 1 ? 0.1 : 1) });
    B.leaf(p.clone().addScaledVector(dir, 0.019), dir, up, len, len * (0.47 + 0.09 * r()), { rows, fold: 0.2 + 0.3 * r(), curl: 0.1 + 0.3 * r(), wave: 0.02, col, open: op, thin: 1, shape: elliptic, twist: (r() - 0.5) * 0.8 });
  }
  return B;
}
export function pine(seed) {
  const r = rng(seed), B = new Blades(), L = 0.13 + r() * 0.04, at = axis(r, L, 0.05); B.stem(line(at), 0.005, 0.003, [0.2, 0.16, 0.1]);
  for (let i = 0; i < 120; i++) {
    const t = i / 119, a = i * GA + r(), e = 1.6 - 1.25 * t + (r() - 0.5) * 0.5, o = V3(Math.cos(a), 0, Math.sin(a)), dir = o.clone().multiplyScalar(Math.sin(e)).addScaledVector(Y, Math.cos(e)), k = (0.7 + 0.5 * r()) * (0.72 + 0.4 * t), dry = r() < 0.03;
    B.strip(at(0.12 + 0.88 * t), dir, 0.085 + 0.045 * r(), 0.0026, dry ? [0.26, 0.19, 0.08] : [(0.185 + 0.06 * t) * k, (0.235 + 0.05 * t) * k, 0.115 * k], { bend: V3(0, 0.16, -0.16), open: 0.45 + 0.55 * t, up: Y, steps: 2 });
  }
  return B;
}
// a cypress spray: a rising plume of thin scaly twigs, each with shorter ones to its sides
export function cypress(seed) {
  const r = rng(seed), B = new Blades(), L = 0.3 + r() * 0.06, at = axis(r, L, 0.1); B.stem(line(at), 0.004, 0.002, [0.15, 0.13, 0.08]);
  for (let i = 0; i < 24; i++) {
    const t = i / 23, a = i * GA + r() * 0.8, e = 0.95 - 0.5 * t + (r() - 0.5) * 0.5, o = V3(Math.cos(a), 0, Math.sin(a)), dir = o.clone().multiplyScalar(Math.sin(e)).addScaledVector(Y, Math.cos(e)).normalize(), l = (0.085 + 0.06 * r()) * (1 - 0.45 * t), p = at(0.1 + 0.9 * t), dry = r() < 0.05, side = dir.clone().cross(V3(r() - 0.5, r() - 0.5, r() - 0.5)).normalize();
    const col = (g) => { const k = (0.7 + 0.55 * r()) * (0.75 + 0.35 * g); return dry ? [0.22 * k, 0.17 * k, 0.1 * k] : [0.185 * k, 0.215 * k, 0.142 * k]; }, op = 0.25 + 0.75 * t;
    B.strip(p, dir, l, 0.0042, col(0.5), { open: op, thin: 0.3, steps: 2, bend: V3(0, 0.12, -0.05) });
    for (let j = 0; j < 7; j++) { const g = 0.12 + 0.85 * j / 7, s = j % 2 ? 1 : -1, q = p.clone().addScaledVector(dir, l * g), c = dir.clone().addScaledVector(side, s * (0.75 + 0.3 * r())).add(V3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.5)); B.strip(q, c, l * (0.55 - 0.3 * g) * (0.8 + 0.5 * r()), 0.0046, col(g), { open: op * (0.7 + 0.3 * g), thin: 0.3 }); }
  }
  return B;
}
export function mulberry(seed, rows = 5) {
  const r = rng(seed), B = new Blades(), L = 0.34, at = axis(r, L, 0.12), n = 11; B.stem(line(at), 0.004, 0.0016, [0.16, 0.14, 0.07]);
  for (let i = 0; i < n; i++) { const t = i / (n - 1), a = i * 2.7 + r() * 0.6, o = V3(Math.cos(a), 0, Math.sin(a)), dir = o.clone().addScaledVector(Y, 0.25 + 0.9 * t); dir.z -= 0.5; dir.normalize(); const p = at(0.08 + 0.92 * t), k = 0.75 + 0.5 * r(), col = r() < 0.05 ? [0.3, 0.26, 0.04] : [0.115 * k, 0.175 * k, 0.065 * k], len = 0.1 + 0.035 * r(), f = p.clone().addScaledVector(dir, 0.03); B.stem([p, f], 0.0016, 0.001, [0.14, 0.18, 0.06]); B.leaf(f, dir, V3(0, 0.6, 0.8).add(V3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.6)), len, len * 0.72, { rows, fold: 0.22, curl: 0.25, wave: 0.03, col, open: 0.5 + 0.5 * t, shape: ovate, twist: (r() - 0.5) * 0.5 }); }
  return B;
}
export function locust(seed, rows = 3) {
  const r = rng(seed), B = new Blades(), L = 0.24, at = axis(r, L, 0.1), n = 7; B.stem(line(at), 0.004, 0.0018, [0.14, 0.12, 0.06]);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = i * GA + r(), o = V3(Math.cos(a), 0, Math.sin(a)), dir = o.clone().addScaledVector(Y, 0.2 + 1.1 * t); dir.z -= 0.25; dir.normalize(); const p = at(0.1 + 0.9 * t), l = 0.15 + 0.05 * r(), up = V3(0, 0.6, 0.8), sag = (g) => p.clone().addScaledVector(dir, l * g).add(V3(0, 0, -0.05 * g * g)), side = dir.clone().cross(up).normalize(), k0 = 0.8 + 0.4 * r(); B.stem([sag(0), sag(0.5), sag(1)], 0.0012, 0.0006, [0.16, 0.2, 0.06]);
    for (let j = 0; j < 15; j++) { const g = 0.18 + 0.82 * Math.floor(j / 2) / 7, s = j === 14 ? 0 : j % 2 ? 1 : -1, k = k0 * (0.8 + 0.35 * r()); B.leaf(sag(g), side.clone().multiplyScalar(s).addScaledVector(dir, s ? 0.35 : 1), up.clone().add(V3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.5)), 0.036 + 0.008 * r(), 0.017, { rows, fold: 0.15, curl: 0.1, col: [0.15 * k, 0.215 * k, 0.083 * k], open: 0.5 + 0.5 * t, shape: elliptic }); }
  }
  return B;
}
// an Oriental plane's twig: big leaves cut into five long lobes, 12 to 17 cm across, on stalks, alternate, their faces turned to the light
export function plane(seed, rows = 4) {
  const r = rng(seed), B = new Blades(), L = 0.36, at = axis(r, L, 0.14), n = 8; B.stem(line(at), 0.0042, 0.0018, [0.17, 0.14, 0.08]);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = i * 2.6 + r() * 0.7, o = V3(Math.cos(a), 0, Math.sin(a)), dir = o.clone().addScaledVector(Y, 0.15 + 0.95 * t); dir.z -= 0.45; dir.normalize(); const p = at(0.06 + 0.94 * t), f = p.clone().addScaledVector(dir, 0.05), len = 0.115 + 0.04 * r(), k = 0.75 + 0.5 * r(), col = r() < 0.05 ? [0.27, 0.23, 0.06] : [0.118 * k, 0.168 * k, 0.082 * k], up = V3(0, 0.6, 0.8).add(V3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.6)).normalize(), side = dir.clone().cross(up).normalize(), op = 0.5 + 0.5 * t;
    B.stem([p, f], 0.0016, 0.0012, [0.16, 0.18, 0.07]); const lobe = (g, l, w) => B.leaf(f, dir.clone().multiplyScalar(Math.cos(g)).addScaledVector(side, Math.sin(g)), up, len * l, len * w, { rows, fold: 0.14, curl: 0.16 + 0.15 * r(), wave: 0.015, col, open: op, shape: (q) => (q <= 0 || q >= 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(q, 0.72)), 0.75) * (0.82 + 0.18 * Math.abs(Math.sin(q * 9)))) });
    lobe(0, 1, 0.44); for (const s of [-1, 1]) { lobe(s * 0.72, 0.86, 0.36); lobe(s * 1.42, 0.55, 0.26); }
  }
  return B;
}
// a pomegranate's twig: thin and angular, narrow shining leaves of 4 to 6 cm in pairs and tufts, the youngest coppery
export function pomegranate(seed, rows = 4) {
  const r = rng(seed), B = new Blades(), L = 0.3, at = axis(r, L, 0.16); B.stem(line(at), 0.003, 0.0012, [0.2, 0.14, 0.09]);
  for (let i = 0; i < 30; i++) { const t = i / 29, a = Math.floor(i / 2) * 1.57 + (i % 2) * Math.PI + (r() - 0.5) * 0.7, o = V3(Math.cos(a), 0, Math.sin(a)), dir = o.clone().addScaledVector(Y, 0.45 + 0.8 * t).add(V3(0, 0, -0.25)).normalize(), k = 0.72 + 0.55 * r(), col = t > 0.9 && r() < 0.5 ? [0.2 * k, 0.12 * k, 0.05 * k] : [0.11 * k, 0.165 * k, 0.068 * k]; B.leaf(at(0.05 + 0.95 * t), dir, V3(0, 0.6, 0.7).add(V3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.8)), (0.042 + 0.022 * r()) * (t > 0.92 ? 0.7 : 1), 0.0135 + 0.004 * r(), { rows, fold: 0.3, curl: 0.12, wave: 0.02, col, open: 0.42 + 0.58 * t, shape: lance, twist: (r() - 0.5) * 0.8 }); }
  return B;
}
// a loose strand: a thin weeping stem of 1.2 m, single narrow leaves along it on stalks, each hanging its own way, two short strands leaving it
export function eucalyptus(seed, rows = 4) {
  const r = rng(seed), B = new Blades(), L = 1.2, at = axis(r, L, 0.34), leaf = (p, side, k, t) => { const f = p.clone().addScaledVector(side, 0.02).addScaledVector(Y, 0.012), g = 0.75 + 0.5 * r(); B.stem([p, f], 0.0014, 0.001, [0.22, 0.19, 0.08]); B.leaf(f, side.clone().multiplyScalar(k).addScaledVector(Y, 1), V3(r() - 0.5, r() - 0.5, r() - 0.5), 0.12 + 0.06 * r(), 0.017 + 0.006 * r(), { rows, fold: 0.12, curl: (r() - 0.5) * 0.7, col: [0.2 * g, 0.245 * g, 0.115 * g], open: 0.6 + 0.4 * t, thin: 0.9, shape: lance }); };
  B.stem(line(at, 8), 0.0036, 0.001, [0.24, 0.17, 0.08]); for (let i = 0; i < 25; i++) { const t = 0.06 + 0.92 * (i + 0.5 * r()) / 25, a = i * 2.7 + r() * 1.5; leaf(at(t), V3(Math.cos(a), 0, Math.sin(a)), 0.15 + 0.55 * r(), t); }
  for (const [t0, a] of [[0.22, r() * 6], [0.48, r() * 6]]) { const o = V3(Math.cos(a), 0, Math.sin(a)), l = 0.42 + 0.15 * r(), q = (t) => at(t0).addScaledVector(o, 0.17 * Math.sin(Math.min(1, t * 1.6) * 1.57)).addScaledVector(Y, l * t); B.stem(line(q, 5), 0.002, 0.0008, [0.24, 0.17, 0.08]); for (let i = 0; i < 9; i++) { const t = 0.12 + 0.86 * i / 8, b = i * 2.5 + r(); leaf(q(t), V3(Math.cos(b), 0, Math.sin(b)), 0.15 + 0.5 * r(), t); } }
  return B;
}
// a small branch of n twigs about an axis of L metres: what a picture of a whole bough shows
export function bough(make, seed, { n = 11, L = 0.62, spread = 1.05, size = 1, col = [0.12, 0.1, 0.07], tip = 0.35 }) {
  const r = rng(seed), B = new Blades(), at = axis(r, L, 0.14), kinds = [0, 1, 2].map((k) => make(seed + k)), q = new Quaternion(); B.stem(line(at), 0.012, 0.005, col, 4);
  for (let i = 0; i < n; i++) { const t = i / (n - 1), a = i * GA + r() * 0.8, e = spread * (1 - (1 - tip) * t) + (r() - 0.5) * 0.4, dir = V3(Math.cos(a) * Math.sin(e), Math.cos(e), Math.sin(a) * Math.sin(e)).normalize(), p = at(0.12 + 0.88 * t), s = size * (0.85 + 0.35 * r()); q.setFromUnitVectors(Y, dir); const f = dir.clone().multiplyScalar(0.16 * (1 - t) * size).add(p); B.stem([p, f], 0.004, 0.003, col); B.add(kinds[i % 3], new Matrix4().compose(f, q, V3(s, s, s)), 0.5 + 0.5 * t, 0.85 + 0.3 * r()); }
  return B;
}
// the twenty variants of the leaf pictures: [maker of the full model, the half width it covers, from y0 to y1]
export const VARIANTS = {
  orange: [() => orange(11), () => orange(23), () => orange(37)], orangeBough: [() => bough((s) => orange(s, 3), 51, { n: 24, L: 0.62, size: 0.72 }), () => bough((s) => orange(s, 3), 67, { n: 22, L: 0.62, size: 0.72 })],
  pine: [() => pine(5), () => pine(17)], pineBough: [() => bough(pine, 71, { n: 27, L: 0.75, spread: 1.15, size: 0.72 }), () => bough(pine, 83, { n: 25, L: 0.75, spread: 1.1, size: 0.72 })],
  cypress: [() => cypress(7), () => cypress(19)], cypressBough: [() => bough(cypress, 91, { n: 46, L: 0.8, spread: 0.85, size: 0.52 })],
  mulberry: [() => mulberry(29)], locust: [() => locust(31)], leafBough: [() => bough((s) => locust(s, 2), 101, { n: 20, L: 0.66, size: 0.78 })], eucalyptus: [() => eucalyptus(41)],
  plane: [() => plane(43)], planeBough: [() => bough((s) => plane(s, 3), 111, { n: 15, L: 0.8, size: 0.8 })], pomegranate: [() => pomegranate(47)], pomegranateBough: [() => bough((s) => pomegranate(s, 2), 121, { n: 24, L: 0.62, size: 0.72 })],
};
export const INDEX = {}; { let i = 0; for (const [k, L] of Object.entries(VARIANTS)) INDEX[k] = L.map(() => i++); }
const made = new Map();
// the model of variant i, made when first asked for and kept for both states of the garden
export function twig(i) { if (!made.has(i)) { const f = Object.values(VARIANTS).flat()[i], B = f(), box = { w: 0, y0: 1e9, y1: -1e9, r: 0 }; for (let k = 0; k < B.p.length; k += 3) { box.w = Math.max(box.w, Math.hypot(B.p[k], B.p[k + 2])); box.y0 = Math.min(box.y0, B.p[k + 1]); box.y1 = Math.max(box.y1, B.p[k + 1]); } made.set(i, { geometry: B.geometry(), mean: B.mean(), ...box }); } return made.get(i); }
// all the models side by side, for the part viewer
export function build() { const G = new Group(), m = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), n = Object.values(VARIANTS).flat().length; for (let i = 0; i < n; i++) { const t = new Mesh(twig(i).geometry, m); t.position.x = (i - (n - 1) / 2) * 0.48; t.castShadow = true; G.add(t); } return G; }
