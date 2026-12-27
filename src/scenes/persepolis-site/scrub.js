// Thorn cushions on the slopes north of the terrace and at the mountain's foot: round, grey-green to straw, a hand to a metre high, thicker in the runnels (photograph lv-persepolis-terrace-northern-corner-wall; the satellite's dots, their
// density T, each one's place ours). As built the same steppe scrub, a guess from today's (NOTES.md, "The plain as built"). Terrace metres.
import { BufferAttribute, BufferGeometry, Color, InstancedMesh, LOD, MeshLambertMaterial, Object3D } from 'three';
import { inGravel } from './ground.js';
import { edgeDist, inside, terraceGroup } from './frame.js';
import { rnd, vn } from './tachara-geo.js';
import { landY } from './kit.js';
import { groundAt, overCut } from './tomb-land.js';
import { phone } from './sheet-size.js';

// [x0, x1, z0, z1, a hundred square metres carry]
const ZONES = [[10, 300, -210, -46, 2.6], [-10, 420, -420, -210, 1.0], [292, 420, -46, 330, 1.1], [262, 330, 330, 420, 0.4]];
const PLAIN = [[-118, 12, -380, -110, 0.9], [-60, 170, 366, 520, 0.7], [-82, -13, 600, 676, 6], [-90, -14, 500, 600, 1.8], [-1, 24, 560, 700, 1.6], [-90, 90, 700, 760, 1.4], [24, 200, 470, 590, 0.9]], PLAIN_C = [[-430, 12, -760, -562, 1.9], [-34, 12, -380, 420, 0.7], [12, 260, 446, 580, 1.3]];   // the plain itself, today (thick over the ruins of G: the satellite) and as built
// a cushion: stiff thin twigs out of one root, a rounded dense heap; its light is the heap's
export function cushion(seed, N = 150) {
  const r = rnd(seed), p = [], n = [], c = [], wd = Math.sqrt(150 / N); for (let i = 0; i < N; i++) {
    const a = i * 2.39996 + r() * 0.5, y = 0.04 + 0.96 * ((i + 0.5) / N), h = Math.sqrt(1 - y * y), d = [Math.cos(a) * h, y * 0.8, Math.sin(a) * h], L = 0.72 + 0.4 * r(), w = (0.055 + 0.05 * r()) * wd, t = r() * 3.14, u = [-Math.sin(a), 0, Math.cos(a)], v = [-Math.cos(a) * y, h, -Math.sin(a) * y], s = u.map((q, k) => (q * Math.cos(t) + v[k] * Math.sin(t)) * w), B = 0.32;
    for (const [q, e, f] of [[B, 1, 0.42], [B, -1, 0.42], [L, 0, 0.95 + 0.3 * r()]]) { p.push(d[0] * q + s[0] * e * 1.6, Math.max(-0.05, d[1] * q + s[1] * e * 1.6 - 0.05), d[2] * q + s[2] * e * 1.6); n.push(d[0] * 0.8, d[1] + 0.35, d[2] * 0.8); const k = f * (0.62 + 0.45 * y); c.push(k, k, k); } }
  const g = new BufferGeometry(); for (const [k, q] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new BufferAttribute(new Float32Array(q), 3)); g.normalizeNormals(); return g;
}
let mat = null;
export function thorn() {
  if (mat) return mat; mat = new MeshLambertMaterial({ vertexColors: true, side: 2 }); mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }; mat.customProgramCacheKey = () => 'pss-thorn'; return mat;
}
export function scrubOn(site, spots, name, casts = true) {   // spots: [x, y, z, size, tone 0..1]
  const o = new Object3D(), c = new Color(), S = 70, sq = new Map(); for (const t of spots) { const k = Math.floor(t[0] / S) + ',' + Math.floor(t[2] / S); (sq.get(k) || sq.set(k, []).get(k)).push(t); } let w = 0; const G = [cushion(1.7), cushion(5.2)], Q = [cushion(1.7, 26), cushion(5.2, 26)], W = phone && [cushion(1.7, 9), cushion(5.2, 9)];   // near, and from 95 m off the middle of a square on; on a phone, where one is 3 points wide, a third from 210 m
  for (const T of sq.values()) { const cx = T.reduce((s, t) => s + t[0], 0) / T.length, cy = T.reduce((s, t) => s + t[1], 0) / T.length, cz = T.reduce((s, t) => s + t[2], 0) / T.length, lod = new LOD(); lod.position.set(cx, cy, cz); site.add(lod); w++; for (const [g, d] of [[G, 0], [Q, 95], ...(W ? [[W, 210]] : [])]) { const m = new InstancedMesh(g[w % 2], thorn(), T.length); T.forEach(([x, y, z, s, q], i) => { o.position.set(x - cx, y - cy, z - cz); o.rotation.set(0, q * 50, 0); o.scale.set(s * (0.9 + 0.5 * q), s * (0.75 + 0.35 * ((q * 7) % 1)), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, q < 0.55 ? c.setRGB(0.235 + 0.05 * q, 0.225 + 0.04 * q, 0.14) : c.setRGB(0.4 + 0.14 * (q - 0.55), 0.32 + 0.1 * (q - 0.55), 0.18)); }); m.name = name; m.castShadow = casts; m.receiveShadow = true; m.userData.noCollide = true; m.computeBoundingSphere(); lod.addLevel(m, d); } }
  return site;
}
export function scrub(era = 'today') {
  const C = era === 'complete', site = terraceGroup('mount-scrub'), r = rnd(9.4), L = []; for (const [x0, x1, z0, z1, k] of [...ZONES, ...(C ? PLAIN_C : PLAIN)]) { const n = (x1 - x0) * (z1 - z0) / 100 * k * 2; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), q = r(); if (inside(x, z) || edgeDist(x, z) < (x < 12 ? 24 : 1.6) || (C ? x < 12 && Math.abs(z) < 7 : inGravel(x, z)) || vn(x * 0.045, z * 0.045, 4.4) * 0.7 + vn(x * 0.16, z * 0.16, 8.1) * 0.3 < 0.44 + 0.2 * r()) continue; if ((x > 262 && x < 292 && z > 90) || x > 292 && overCut(x, z)) continue; L.push([x, (x > 205 ? groundAt : landY)(x, z, C) - 0.06, z, 0.16 + 0.62 * r() * r() + (q > 0.97 ? 0.5 : 0), r()]); } }
  return scrubOn(site, L, 'north-scrub');
}
export const meta = {
  id: 'persepolis-site/scrub', name: { fa: 'بوته‌های خار دامنه', en: 'Thorn scrub on the slopes' }, kind: 'plant', place: 'persepolis-site', made: 'code',
  size: { w: 430, d: 840, h: 1.2 }, sources: ['places/persepolis-site/NOTES.md#the-plain-as-built'], budget: { tris: 400000 },
};
export function build(ctx = {}) { return scrub(ctx.era); }
