// The city round the palace about 500 BC, all inferred but for its places: the walled citadel on the Acropolis, the houses and
// great courts of the Royal City to the east, hamlets and palm groves on the plain (NOTES.md#city).
import { Mesh, Group, InstancedMesh, Matrix4, Color } from 'three';
import { Geo } from './geo.js';
import { hash } from './tex.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/city', name: { fa: 'شهر شاهی و ارگ', en: 'The Royal City and the citadel' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 1600, d: 1700, h: 14 }, sources: ['NOTES.md#city'], budget: { tris: 60000 } };
export const CITADEL = [[-205, 345], [-170, 318], [-60, 330], [0, 400], [30, 520], [20, 650], [-60, 690], [-190, 685], [-215, 560]];
export function build(env) {
  env = standalone(env, 'complete');
  const G = new Group(), g = new Geo(), y = env.ground, u = env.u, mer = []; G.name = 'city'; g.tint(1, 0.97, 0.92);
  // the citadel's wall, 5-11 m thick by excavation, without towers; its height is inferred
  const n = CITADEL.length, cx = -95, cz = 505, sc = (p, k) => { const dx = p[0] - cx, dz = p[1] - cz, l = Math.hypot(dx, dz); return [p[0] + dx / l * k, p[1] + dz / l * k]; };
  const O = CITADEL.map((p) => sc(p, 5)), T = CITADEL.map((p) => sc(p, 3)), I = CITADEL.map((p) => sc(p, -3)), Y = 17.5; for (let k = 0; k < n; k++) { const j = (k + 1) % n, a = O[k], b = O[j], c = T[j], d = T[k], e = I[j], f = I[k]; g.quad([a[0], -9, a[1]], [d[0], Y, d[1]], [c[0], Y, c[1]], [b[0], -9, b[1]]); g.quad([b[0], -9, b[1]], [c[0], Y, c[1]], [d[0], Y, d[1]], [a[0], -9, a[1]]); g.quad([d[0], Y - 1, d[1]], [f[0], Y - 1, f[1]], [e[0], Y - 1, e[1]], [c[0], Y - 1, c[1]]); g.quad([f[0], 0, f[1]], [f[0], Y, f[1]], [e[0], Y, e[1]], [e[0], 0, e[1]]); g.quad([e[0], 0, e[1]], [e[0], Y, e[1]], [f[0], Y, f[1]], [f[0], 0, f[1]]); const L = Math.hypot(c[0] - d[0], c[1] - d[1]), m = Math.round(L / 2.6); for (let s = 0; s < m; s++) { const t = (s + 0.5) / m; mer.push([d[0] + (c[0] - d[0]) * t, Y, d[1] + (c[1] - d[1]) * t, Math.atan2(-(c[1] - d[1]), c[0] - d[0])]); } }
  const wm = surf(u, { tex: 'plaster', tile: [4, 4], color: 0xe6d3b2, stain: 0.45, far: true }), w = new Mesh(g.build(), wm); w.castShadow = w.receiveShadow = true; w.name = 'citadel'; G.add(w);
  const m = new Geo(); m.tint(1, 1, 1); for (let k = 0; k < 3; k++) m.box(-0.95 + k * 0.3, k * 0.5, -0.35, 0.95 - k * 0.3, (k + 1) * 0.5, 0.35); const M = new Matrix4(), im = new InstancedMesh(m.build(), wm, mer.length); mer.forEach(([a, b, c, r], k) => im.setMatrixAt(k, M.makeRotationY(r).setPosition(a, b, c))); im.computeBoundingSphere(); im.userData.noCollide = true; G.add(im);
  // houses: walls round a court, a taller block on one side; one shared shape at many sizes
  const h = new Geo(); h.tint(1, 1, 1); const wing = (x0, z0, x1, z1, H) => { h.box(x0, -0.5, z0, x1, H, z1); h.tint(0.92, 0.86, 0.78); h.box(x0 + 0.03, H - 0.09, z0 + 0.03, x1 - 0.03, H - 0.05, z1 - 0.03); h.tint(1, 1, 1); }; wing(-0.5, -0.5, 0.5, -0.18, 1); wing(-0.5, -0.18, -0.24, 0.5, 0.72); wing(0.24, -0.18, 0.5, 0.5, 0.72); wing(-0.24, 0.34, 0.24, 0.5, 0.62); h.tint(0.2, 0.17, 0.15); h.box(-0.05, 0, 0.5, 0.05, 0.5, 0.503); h.box(-0.05, 0, -0.183, 0.05, 0.5, -0.176);
  const L = [], ok = (x, z) => !(x > 180 && x < 300 && z > 100 && z < 215), put = (x, z, a, W, D, H, t) => L.push([x, z, a, W, D, H, t]);
  // blocks of two rows of houses, wall to wall, between lanes; the whole turned 18 degrees, the way the excavated streets run
  const TA = 0.314, ca = Math.cos(TA), sa = Math.sin(TA); for (let i = -2; i < 13; i++) for (let j = -3; j < 34; j++) { const r = (k) => hash(i, j, 300 + k); let u = i * 39 + (j % 3) * 5, W = 0; const v = j * 41 + (i % 2) * 7; if (r(1) < 0.07) continue;   // an open place here and there
    for (let row = 0; row < 2; row++) { u = i * 39; const n = 2 + (hash(i, j, 310 + row) > 0.72 ? 1 : 0); for (let q = 0; q < n; q++) { W = 34 / n; const D2 = 17 + (hash(i * 4 + q, j, 320 + row) - 0.5) * 3, a = u + W * (q + 0.5), b = v + (row ? 1 : -1) * (D2 / 2 + 0.2), x = 300 + a * ca + b * sa, z = -20 + b * ca - a * sa, d = y(x, z); if (x < 283 || x > 640 || z > 900 || !ok(x, z) || d < -7) continue; put(x, z, TA + (row ? 0 : Math.PI), W, D2, 3.2 + hash(i * 4 + q, j, 330 + row) * 3, hash(i * 4 + q, j, 335 + row)); } } }
  for (let k = 0; k < 60; k++) { const r = (q) => hash(k, q, 340), a = r(1) * 6.28, q = Math.sqrt(r(2)) * 0.74, x = cx + Math.cos(a) * 105 * q, z = cz + Math.sin(a) * 165 * q; if (L.some((p) => Math.hypot(p[0] - x, p[1] - z) < 26) || (Math.abs(x + 82) < 58 && Math.abs(z - 562) < 54)) continue; put(x, z, r(3) > 0.5 ? 0 : Math.PI / 2, 18 + r(4) * 8, 16 + r(5) * 8, 5 + r(6) * 3, r(7)); }
  for (const [hx, hz, q] of [[-330, -40, 26], [-520, 260, 30], [-120, -330, 24], [160, -380, 18], [760, -120, 20], [-600, 640, 28], [-340, 820, 22]]) for (let k = 0; k < q; k++) { const r = (o) => hash(k, o, hx + 900), a = k * 2.4, d = 9 * Math.sqrt(k + 0.5) * 1.35, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d; put(x, z, r(1) * 0.5, 9 + r(2) * 4, 9 + r(3) * 4, 2.8 + r(4), r(5)); }
  const H = new InstancedMesh(h.build(), surf(u, { tex: 'plaster', tile: [3, 3], color: 0xe8d4b4, stain: 0.5, far: true }), L.length), c = new Color(); L.forEach(([x, z, a, W, D, T2, t], k) => { M.makeRotationY(a).scale({ x: W, y: T2, z: D }).setPosition(x, y(x, z) - 0.15, z); H.setMatrixAt(k, M); H.setColorAt(k, c.setRGB(0.86 + t * 0.2, 0.84 + t * 0.18, 0.8 + t * 0.18)); }); H.castShadow = H.receiveShadow = true; H.computeBoundingSphere(); H.name = 'houses'; G.add(H);
  // evening lamps in the doors of the city
  const lg = new Geo(); lg.tint(1, 1, 1); lg.box(-0.05, 0, 0.503, 0.05, 0.5, 0.507, ''); return G;
}
/** palms, tamarisks and garden trees: groves along the river and on the plain, a planted court, the terrace's own gardens */
export function plants() {
  const L = [], r = (k, m) => hash(k, m, 501), put = (kind, x, z, s) => L.push({ kind, x, z, s });
  for (const [gx, gz, n, w, d] of [[-300, -120, 44, 90, 70], [-330, 120, 40, 60, 120], [-330, 420, 46, 60, 160], [-60, -260, 46, 160, 50], [190, -250, 30, 120, 60], [-420, 700, 30, 80, 100], [660, 60, 26, 60, 120]]) for (let k = 0; k < n; k++) put(k % 6 === 5 ? 'tamarisk' : 'palm', gx + (r(k, gx) - 0.5) * 2 * w, gz + (r(k, gz + 1) - 0.5) * 2 * d, 0.8 + r(k, 3) * 0.45);
  for (const [gx, gz, n, w, d] of [[-122, -92, 26, 22, 46], [30, -132, 16, 70, 12], [-60, 188, 14, 70, 9], [128, -20, 14, 16, 52], [70, 186, 8, 30, 8]]) for (let k = 0; k < n; k++) { const q = hash(k, gx, 504); put(q < 0.45 ? 'palm' : q < 0.7 ? 'cypress' : q < 0.88 ? 'konar' : 'tamarisk', gx + (r(k, gx + 31) - 0.5) * 2 * w, gz + (r(k, gz + 37) - 0.5) * 2 * d, 0.6 + r(k, 5) * 0.4); }
  for (let k = 0; k < 40; k++) put('palm', 300 + r(k, 21) * 300, r(k, 22) * 620, 0.7 + r(k, 23) * 0.3); return L.filter((t) => !(t.x > 250 && t.x < 300 && t.z > 120 && t.z < 215));
}
