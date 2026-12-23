// The city round the palace about 500 BC, all inferred but for its places: the walled citadel on the Acropolis, the houses and
// great courts of the Royal City to the east, hamlets and palm groves on the plain (NOTES.md#city).
import { Mesh, Group, InstancedMesh, Matrix4, MeshBasicMaterial } from 'three';
import { Geo } from './geo.js';
import { hash } from './tex.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { house, mud } from './houses.js';
import { street } from './street.js';
import { build as gates } from './citygate.js';
import { blocks, spot, wayDist, TURN, VILLAGE } from './cityplan.js';
export const meta = { id: 'apadana-of-susa/city', name: { fa: 'شهر شاهی و ارگ', en: 'The Royal City and the citadel' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 1600, d: 1700, h: 14 }, sources: ['NOTES.md#city'], budget: { tris: 150000 } };
export const CITADEL = [[-205, 345], [-170, 318], [-60, 330], [0, 400], [30, 520], [20, 650], [-60, 690], [-190, 685], [-215, 560]];
export function build(env) {
  env = standalone(env, 'complete');
  const G = new Group(), g = new Geo(), y = env.ground, u = env.u, mer = []; G.name = 'city'; g.tint(1, 0.97, 0.92);
  // the citadel's wall, 5-11 m thick by excavation, without towers; its height is inferred
  const n = CITADEL.length, cx = -95, cz = 505, sc = (p, k) => { const dx = p[0] - cx, dz = p[1] - cz, l = Math.hypot(dx, dz); return [p[0] + dx / l * k, p[1] + dz / l * k]; };
  const O = CITADEL.map((p) => sc(p, 5)), T = CITADEL.map((p) => sc(p, 3)), I = CITADEL.map((p) => sc(p, -3)), Y = 17.5; for (let k = 0; k < n; k++) { const j = (k + 1) % n, a = O[k], b = O[j], c = T[j], d = T[k], e = I[j], f = I[k]; g.quad([a[0], -9, a[1]], [d[0], Y, d[1]], [c[0], Y, c[1]], [b[0], -9, b[1]]); g.quad([b[0], -9, b[1]], [c[0], Y, c[1]], [d[0], Y, d[1]], [a[0], -9, a[1]]); g.quad([d[0], Y - 1, d[1]], [f[0], Y - 1, f[1]], [e[0], Y - 1, e[1]], [c[0], Y - 1, c[1]]); g.quad([f[0], 0, f[1]], [f[0], Y, f[1]], [e[0], Y, e[1]], [e[0], 0, e[1]]); g.quad([e[0], 0, e[1]], [e[0], Y, e[1]], [f[0], Y, f[1]], [f[0], 0, f[1]]); const L = Math.hypot(c[0] - d[0], c[1] - d[1]), m = Math.round(L / 2.6); for (let s = 0; s < m; s++) { const t = (s + 0.5) / m; mer.push([d[0] + (c[0] - d[0]) * t, Y, d[1] + (c[1] - d[1]) * t, Math.atan2(-(c[1] - d[1]), c[0] - d[0])]); } }
  const wm = surf(u, { tex: 'plaster', tile: [4, 4], color: 0xe6d3b2, stain: 0.45, far: true }), w = new Mesh(g.build(), wm); w.castShadow = w.receiveShadow = true; w.name = 'citadel'; G.add(w);
  const m = new Geo(); m.tint(1, 1, 1); for (let k = 0; k < 3; k++) m.box(-0.95 + k * 0.3, k * 0.5, -0.35, 0.95 - k * 0.3, (k + 1) * 0.5, 0.35); const M = new Matrix4(), im = new InstancedMesh(m.build(), wm, mer.length); mer.forEach(([a, b, c, r], k) => im.setMatrixAt(k, M.makeRotationY(r).setPosition(a, b, c))); im.computeBoundingSphere(); im.userData.noCollide = true; G.add(im);
  const L = [], ok = (x, z) => !(x > 180 && x < 300 && z > 100 && z < 215), put = (x, z, a, W, D, H, t) => L.push([x, z, a, W, D, H, t]);
  // blocks of two rows of houses, wall to wall, between lanes; walled gardens and open ground among them (cityplan.js)
  const gd = new Geo(); for (const { i, j, u: u0, v, kind } of blocks()) {
    if (kind === 'open') continue;
    if (kind === 'garden') { const q = (u, w) => { const [x, z] = spot(u, w); return [x, y(x, z), z]; }, t = 0.85 + 0.2 * hash(i, j, 373); gd.tint(t, t * 0.98, t * 0.95); const P = [[u0, v - 15], [u0 + 33, v - 15], [u0 + 33, v + 15], [u0, v + 15]]; for (let k = 0; k < 4; k++) { const [a, b] = [P[k], P[(k + 1) % 4]]; for (let s = 0; s < 5; s++) { if (k === 2 && s === 2) continue; const f = (t, o, h) => { const du = (b[0] - a[0]) / 33, dv = (b[1] - a[1]) / 30, p = q(a[0] + (b[0] - a[0]) * t - dv * o, a[1] + (b[1] - a[1]) * t + du * o); p[1] += h; return p; }, s0 = s / 5, s1 = (s + 1) / 5, h = 1.9; gd.quad(f(s1, 0, -1), f(s0, 0, -1), f(s0, 0, h), f(s1, 0, h)); gd.quad(f(s0, 0.4, -1), f(s1, 0.4, -1), f(s1, 0.4, h), f(s0, 0.4, h)); gd.quad(f(s0, 0.4, h), f(s1, 0.4, h), f(s1, 0, h), f(s0, 0, h)); } } continue; }
    for (let row = 0; row < 2; row++) { const n = 2 + (hash(i, j, 310 + row) > 0.72 ? 1 : 0), W = 34 / n; for (let q = 0; q < n; q++) { const s = i * 4 + q, D2 = 17 + (hash(s, j, 320 + row) - 0.5) * 3, [x, z] = spot(u0 + W * (q + 0.5), v + (row ? 1 : -1) * (D2 / 2 + 0.2)); if (hash(s, j, 325 + row) < 0.08 || y(x, z) < -8 || !ok(x, z) || wayDist(x, z) < 3.2 + D2 / 2) continue; put(x, z, TURN + (row ? 0 : Math.PI), W, D2, 3 + hash(s, j, 330 + row) ** 1.6 * 4, hash(s, j, 335 + row)); } } }
  // the citadel: rows of houses back to back between narrow lanes, bent with its wall, a yard here and there (inferred)
  for (let i = -8; i <= 8; i++) for (let j = -5; j <= 5; j++) { const r = (q) => hash(i + 40, j + 40, q + 340), a = 0.16 + 0.10 * Math.sin(i * 0.5), v = i * 15.6 + Math.round(i / 2) * 4.6 + (r(1) - 0.5) * 1.6, u = j * 17.2 + (Math.floor(i / 2) % 2) * 7 + (r(2) - 0.5) * 2, x = cx + u * Math.cos(a) + v * Math.sin(a), z = cz + v * Math.cos(a) - u * Math.sin(a); if (r(3) < 0.10 || Math.hypot((x - cx) / 93, (z - cz) / 150) > 1 || (Math.abs(x + 82) < 58 && Math.abs(z - 562) < 54)) continue; put(x, z, a + (i % 2 ? 0 : Math.PI), 14 + r(4) * 2.8, 14 + r(5) * 1.4, 3.4 + r(6) ** 1.6 * 3.6, r(7)); }
  for (const [hx, hz, q] of [[-330, -40, 26], [-520, 260, 30], [-120, -330, 24], [160, -380, 18], [VILLAGE.x, VILLAGE.z, 34], [-600, 640, 28], [-340, 820, 22]]) for (let k = 0; k < q; k++) { const r = (o) => hash(k, o, hx + 900), a = k * 2.4, d = 9 * Math.sqrt(k + 0.5) * 1.35, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d; put(x, z, r(1) * 0.5, 9 + r(2) * 4, 9 + r(3) * 4, 2.8 + r(4), r(5)); }
  // the houses (houses.js), gathered in blocks of 170 m so that those behind the eye are not drawn
  const TL = new Map(), hm = mud(u), wd = surf(u, { tex: 'wood', tile: [1.2, 0.6] }); L.forEach(([x, z, a, W, D, H], k) => { const q = Math.floor(x / 170) + ',' + Math.floor(z / 170); let t = TL.get(q); if (!t) TL.set(q, t = { wall: new Geo(), wood: new Geo(), glow: new Geo() }); house(t, x, y(x, z) - 0.15, z, a, W, D, H, k + 1); });
  { const e = new Mesh(gd.build(), hm); e.castShadow = e.receiveShadow = true; e.name = 'garden-walls'; G.add(e, gates(env)); }
  const lane = []; G.userData.update = (c) => { for (const e of lane) e.visible = c.position.x > 215 && c.position.y < 90; };   // too small to be seen from the palace
  { const near = L.map((h, k) => [...h.slice(0, 6), k + 1]).filter(([x, z]) => x > 285 && x < 640 && z > -20 && z < 760), s = street(near, y), pm = surf(u, { tex: 'plaster', tile: [0.9, 0.9], stain: 0.25 }); for (const [q, o, nm] of [[s.mud, hm, 'benches'], [s.clay, pm, 'street-jars'], [s.wood, wd, 'street-wood']]) { const e = new Mesh(q.build(), o); e.castShadow = e.receiveShadow = true; e.name = nm; e.userData.noCollide = true; G.add(e); lane.push(e); } }
  const gm = new MeshBasicMaterial({ vertexColors: true }); env.night.push((l) => gm.color.setScalar(0.03 + 0.95 * l));   // lamplight in open doors
  for (const t of TL.values()) for (const [q, o, s] of [[t.wall, hm, true], [t.wood, wd, false], [t.glow, gm, false]]) { if (!q.p.length) continue; const e = new Mesh(q.build(), o); e.castShadow = s; e.receiveShadow = true; e.name = 'houses'; if (!s) e.userData.noCollide = true; G.add(e); }
  return G;
}
/** palms, tamarisks and garden trees: groves along the river and on the plain, a planted court, the terrace's own gardens */
export function plants() {
  const L = [], r = (k, m) => hash(k, m, 501), put = (kind, x, z, s) => L.push({ kind, x, z, s });
  for (const [gx, gz, n, w, d] of [[-300, -120, 44, 90, 70], [-330, 120, 40, 60, 120], [-330, 420, 46, 60, 160], [-60, -260, 46, 160, 50], [190, -250, 30, 120, 60], [-420, 700, 30, 80, 100], [660, 60, 26, 60, 120]]) for (let k = 0; k < n; k++) put(k % 6 === 5 ? 'tamarisk' : 'palm', gx + (r(k, gx) - 0.5) * 2 * w, gz + (r(k, gz + 1) - 0.5) * 2 * d, 0.8 + r(k, 3) * 0.45);
  for (const [gx, gz, n, w, d] of [[-122, -92, 26, 22, 46], [30, -132, 16, 70, 12], [-60, 188, 14, 70, 9], [128, -20, 14, 16, 52], [70, 186, 8, 30, 8]]) for (let k = 0; k < n; k++) { const q = hash(k, gx, 504); put(q < 0.45 ? 'palm' : q < 0.7 ? 'cypress' : q < 0.88 ? 'konar' : 'tamarisk', gx + (r(k, gx + 31) - 0.5) * 2 * w, gz + (r(k, gz + 37) - 0.5) * 2 * d, 0.6 + r(k, 5) * 0.4); }
  blocks().forEach((b, n) => { if (b.kind === 'garden') for (let k = 0; k < 7; k++) { const [x, z] = spot(b.u + 4 + r(n * 9 + k, 21) * 26, b.v - 12 + r(n * 9 + k, 22) * 24); put(k % 3 ? 'palm' : 'konar', x, z, (k % 3 ? 0.7 : 0.45) + r(n * 9 + k, 23) * 0.3); } else if (b.kind === 'houses' && r(n, 24) < 0.4) { const [x, z] = spot(b.u + 34 * (0.25 + 0.5 * (n % 2)), b.v + 10); put('palm', x, z, 0.75); } }); return L.filter((t) => !(t.x > 250 && t.x < 300 && t.z > 120 && t.z < 215));
}
