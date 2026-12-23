// The modern town at the mounds' foot (houses on the real street plan), the site museum and the shrine of Daniel with its
// honeycombed white cone. Seen from the mounds; lit windows by night.
import { InstancedMesh, Mesh, Group, Matrix4, BoxGeometry, Color, MeshStandardMaterial, MeshBasicMaterial, PlaneGeometry } from 'three';
import { Geo } from './geo.js';
import { ROADS, BUILDINGS, RIVER } from './osm-data.js';
import { hash } from './tex.js';
import { prism, crenels } from './castle.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/town', name: { fa: 'شهر شوش امروز، موزه و آرامگاه دانیال', en: 'Modern Shush, the museum and the shrine of Daniel' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 1500, d: 2200, h: 25 }, sources: ['NOTES.md#town'], budget: { tris: 60000 } };
const segs = []; for (const [w, ...l] of ROADS) if (w >= 5) for (let k = 0; k + 3 < l.length; k += 2) segs.push([l[k], l[k + 1], l[k + 2], l[k + 3], w]);
export function build(env) {
  env = standalone(env, 'today');
  const G = new Group(), y = env.ground, H = []; G.name = 'town';
  // houses stand in rows along the streets, two deep
  const taken = new Set(), key = (x, z) => Math.round(x / 9) + ',' + Math.round(z / 9); const mound = (x, z) => x > -212 && z < 730 && !(z < -215 && x < 60) || (x > 250) || (z > 700 && z < 760 && x > -60) || (z < 860 && x > 60 && z > 0);
  const road = []; for (const [ax, az, bx, bz] of segs) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 5); for (let s = 0; s <= n; s++) road.push([ax + (bx - ax) * s / n, az + (bz - az) * s / n]); } const cell = new Map(); for (const p of road) { const k = Math.floor(p[0] / 10) + ',' + Math.floor(p[1] / 10); (cell.get(k) || cell.set(k, []).get(k)).push(p); }
  const nearRoad = (x, z, d) => { const i = Math.floor(x / 10), j = Math.floor(z / 10); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of cell.get((i + a) + ',' + (j + b)) || []) if (Math.hypot(p[0] - x, p[1] - z) < d) return true; return false; };
  const river = (x, z) => { for (let k = 0; k + 3 < RIVER.length; k += 2) { const [ax, az, bx, bz] = RIVER.slice(k, k + 4), ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); if (Math.hypot(x - ax - ux * t, z - az - uz * t) < 30) return true; } return false; };
  const box = Object.values(BUILDINGS).map((P) => [Math.min(...P.map((p) => p[0])) - 14, Math.min(...P.map((p) => p[1])) - 14, Math.max(...P.map((p) => p[0])) + 14, Math.max(...P.map((p) => p[1])) + 14]), open = [[-520, -450, -330, -150], [-700, -20, -500, 200], [-300, 180, -205, 300]];
  segs.forEach(([ax, az, bx, bz, w], q) => { if (w > 9) return; const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L; for (const side of [-1, 1]) for (const row of [0, 1]) for (let s = 6; s < L - 4; s += 11) { const o = side * (w / 2 + 7.5 + row * 12.5), x = ax + ux * s - uz * o, z = az + uz * s + ux * o, k = key(x, z); if (taken.has(k) || mound(x, z) || nearRoad(x, z, 7) || river(x, z) || box.concat(open).some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3]) || Math.hypot(x, z) > 1150 || hash(s, q, row + 5) < 0.06) continue; taken.add(k); const r = (m) => hash(Math.round(x), Math.round(z), m); H.push({ x, z, a: Math.atan2(-uz, ux), w: 9 + r(1) * 2.5, d: 9 + r(2) * 3, h: 3.4 + (r(3) > 0.45 ? 3.2 : 0) + (r(3) > 0.9 ? 3.2 : 0), t: r(4) }); } });
  const g = new BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const m = new InstancedMesh(g, surf(env.u, { tex: 'plaster', tile: [5, 5], vc: false, stain: 0.5 }), H.length * 2), M = new Matrix4(), c = new Color(), pal = [0xd8c9ab, 0xc9b594, 0xe2d8c4, 0xbfa07a, 0xcfc6b8, 0xb98f6c]; let n = 0;
  const win = new InstancedMesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: 0x20242a }), H.length * 2); let wn = 0; const W = new Matrix4();
  for (const b of H) { if (b.t * 10 % 1 > 0.7) b.h += 3.2; const yy = y(b.x, b.z); M.makeRotationY(b.a).scale({ x: b.w, y: b.h + 1.5, z: b.d }).setPosition(b.x, yy - 1.5, b.z); m.setMatrixAt(n, M); m.setColorAt(n++, c.set(pal[Math.floor(b.t * 6)])); if (b.t > 0.35) { M.makeRotationY(b.a).scale({ x: b.w * 0.4, y: 2.2, z: b.d * 0.35 }).setPosition(b.x + Math.cos(b.a) * b.w * 0.2, yy + b.h, b.z - Math.sin(b.a) * b.w * 0.2); m.setMatrixAt(n, M); m.setColorAt(n++, c.multiplyScalar(0.93)); }
    for (const s of [-1, 1]) if (hash(b.x | 0, b.z | 0, 8 + s) > 0.35) { const a = b.a + (s < 0 ? Math.PI : 0), nx = Math.sin(a), nz = Math.cos(a), t = (hash(b.x | 0, b.z | 0, 14 + s) - 0.5) * b.w * 0.5; W.makeRotationY(a).scale({ x: 1.6, y: 1.3, z: 1 }).setPosition(b.x + nx * (b.d / 2 + 0.05) + Math.cos(a) * t, yy + b.h - 1.7, b.z + nz * (b.d / 2 + 0.05) - Math.sin(a) * t); win.setMatrixAt(wn++, W); } }
  m.count = n; win.count = wn; m.computeBoundingSphere(); win.computeBoundingSphere(); m.receiveShadow = true; m.userData.noCollide = win.userData.noCollide = true; G.add(m, win); env.windows = win.material;
  // the museum: a low brick building round a court
  const q = new Geo(), rf = new Geo(), MP = BUILDINGS.museum.slice().reverse(), my = y(-185, 255); q.tint(1, 0.95, 0.88); const cw = (P) => { let s = 0; P.forEach((p, k) => { const e = P[(k + 1) % P.length]; s += (e[0] - p[0]) * (e[1] + p[1]); }); return s < 0 ? P : P.slice().reverse(); }; prism(q, cw(MP), my - 3, my + 6.2, 0, rf); crenels(q, cw(MP), my + 6.2, 0.7, 0.5, 1.1, 0.4);
  const mm = new Mesh(q.build(), surf(env.u, { tex: 'brick', tile: [2.7, 1.36], stain: 0.3, color: 0xf2dcc4 })), mr = new Mesh(rf.build(), surf(env.u, { tex: 'kahgel', tile: [2, 2], side: 2 })); mm.castShadow = true; G.add(mm, mr);
  G.add(daniel(env)); return G;
}
/** the shrine: two storeys of arcades round courts, two tiled minarets, the stepped honeycomb cone, all white and blue */
function daniel(env) {
  const G = new Group(), P = BUILDINGS.daniel, cx = -396, cz = 408, y = env.ground(cx, cz), w = new Geo(), b = new Geo(); G.name = 'daniel'; w.box(cx - 13, y - 2, cz - 15, cx + 13, y + 8, cz + 15); w.box(cx + 13, y - 2, cz - 19, cx + 46, y + 5, cz - 15); w.box(cx + 13, y - 2, cz + 15, cx + 46, y + 5, cz + 19); w.box(cx + 46, y - 2, cz - 19, cx + 50, y + 6, cz + 19);
  w.lathe(cx, cz, [[5.6, y + 8], [5.6, y + 10.5], [5.3, y + 10.6]], 24); const tiers = 25; for (let k = 0; k < tiers; k++) { const t = k / tiers, r = 5.3 * (1 - t) ** 0.92 + 0.25, y0 = y + 10.6 + t * 13.4, h = 13.4 / tiers, n = 24; w.lathe(cx, cz, [[r * 0.94, y0], [r * 1.05, y0 + h * 0.45], [r * 0.96, y0 + h]], n * 4, (a) => 1 - 0.13 * (1 - Math.abs(Math.cos(a * n / 2 + (k % 2) * 1.5708))), 0); }
  b.lathe(cx, cz, [[0.35, y + 24], [0.42, y + 24.6], [0.15, y + 25.2], [0.05, y + 26.5]], 10); for (const s of [-1, 1]) { b.lathe(cx + 13.5, cz + s * 7, [[1.25, y + 8], [1.1, y + 18], [1.55, y + 19], [1.55, y + 20], [1.0, y + 20], [0.95, y + 22.4], [1.1, y + 23], [0.05, y + 25]], 16); } b.box(cx + 13, y + 5.6, cz - 8, cx + 13.4, y + 11.4, cz + 8); for (let k = -3; k <= 3; k++) b.box(cx + 50, y + 1, cz + k * 5 - 1.6, cx + 50.1, y + 4.6, cz + k * 5 + 1.6);
  const W = new Mesh(w.build(), surf(env.u, { tex: 'plaster', tile: [3, 3], color: 0xfffaf0, stain: 0.12 })), B = new Mesh(b.build(), surf(env.u, { tex: 'plaster', tile: [1, 1], color: 0x3f8fae })); for (const m of [W, B]) { m.castShadow = true; G.add(m); } env.danielMat = W.material; return G;
}
