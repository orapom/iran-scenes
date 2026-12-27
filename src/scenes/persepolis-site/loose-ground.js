// What lies and stands loose on the open ground today, round the visitor's feet: broken stones the size of a thumb to a fist, now and then a bigger one, and dry tufts of last spring's grass with a little green
// in them. Every place on the ground always has the same ones; only those within 22 m are drawn, growing out of the ground at that distance. They stand on the ground meshes as built (their triangles are
// sorted once, a mesh at a time, while the visitor walks), under the light of the part they lie in. Which ground carries what: ZONES (the satellite and photographs hundred/cm/14, 39, treasury/cm/07, apa/cm-15).
import { Box3, BufferGeometry, Color, Float32BufferAttribute, IcosahedronGeometry, InstancedMesh, Matrix4, Quaternion, Vector3, Euler, Group, DynamicDrawUsage } from 'three';
import { litMaterial } from './stone.js';
import { taPlain } from './tachara-ground.js';
import { taLight } from './tachara-stone.js';
import { lit as hadishLit } from './hadish-stone.js';
import { lit as tripylonLit } from './tripylon-stone.js';
import { lit as treasuryLit } from './treasury-stone.js';
import { HALL, ROAD } from './hundred-stone.js';
import { EAST, NORTH, SOUTH } from './edge-light.js';
import { ROCK } from './tomb-stone.js';
import { inGravel } from './ground.js';
import { WAYS } from './terrace-soil.js';
import { toTerrace } from './frame.js';
import { vn } from './tachara-geo.js';
import { HC } from './hundred-plan.js';
import { MUSEUM } from './treasury-plan.js';
import { whenReady } from './ahead.js';

const SOON = 60, R = 22, CELL = 4, MAXS = 2600, MAXT = 2200, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const onWay = (x, z) => WAYS.some((w) => w.some((b, i) => i && seg(x, z, w[i - 1], b) < 1.1));
// [name of the mesh, its light, stones a square metre, tufts a square metre at (terrace x, z)]
const front = (m) => litMaterial({ color: 0xffffff, roughness: 1 });
const ZONES = [
  [(o) => o.parent?.name === 'near-land' && o.geometry.attributes.color, front, (x, z) => (inGravel(x, z) ? 0.35 : 1.3), (x, z) => (inGravel(x, z) ? 0 : 1.0)],
  [(o) => o.parent?.name === 'terrace' && o.geometry.attributes.color, front, (x, z) => (z < -16 && x < 134 ? 1.6 : 0.45), (x, z) => (z < -17 && x < 134 && !onWay(x, z) ? 1.7 : z > 188 ? 0.7 : 0.05)],
  [/^apadana-earth$/, front, () => 1.0, () => 1.1],
  [/^tachara-court$/, (m) => taLight(m), () => 0.6, (x, z) => (z > 210 ? 0.03 : 0.8)],
  [/^hundred-(floor-earth|street)$/, HALL.lit, () => 0.7, (x, z) => { const u = x - HC.cx, v = z - HC.cz; return Math.abs(u) < 36 && v > -61 && v < 36 ? (Math.abs(u + 12.46) < 2.4 || (Math.abs(v - 12.6) < 2.2 && u < -10) ? 0 : 1.7) : 0.12; }],
  [/^hundred-court-earth$/, ROAD.lit, () => 0.55, () => 0.05],
  [/^garrison-floors$/, EAST.lit, () => 0.9, () => 1.5],
  [/^north-fort-floors$/, NORTH.lit, () => 1.0, () => 1.3],
  [/^(hadish-(court|floor|g-mound|h-ground|south-ground))$/, hadishLit, () => 0.8, () => 0.7],
  [/^tripylon-(court|floor)/, tripylonLit, () => 0.6, (x, z) => 0.12],
  [/^treasury-(rooms|bank)$/, treasuryLit, () => 0.7, () => 0.8],
  [/^treasury-streets$/, treasuryLit, () => 0.5, () => 0.06],
  [/^south-(floor|yard)-/, SOUTH.lit, () => 1.1, () => 1.0],
  [(o) => o.name === 'tomb-slope', ROCK.N.lit, () => 1.5, () => 0.9],
];
// broken stones: one body of twenty faces, its corners pulled about; and a tuft of a dozen blades
const pebble = () => { const g = new IcosahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.74 + 0.5 * vn(x * 1.9 + 4, y * 1.9 + 7, z * 1.9); p.setXYZ(i, x * k, y * k * 0.72, z * k * 0.86); } g.computeVertexNormals(); g.deleteAttribute('uv'); return g; };
const blades = () => { const P = [], N = [], C = []; for (let i = 0; i < 24; i++) { const a = vn(i, 1.5, 0) * 40, q = 0.6 * vn(i, 5.5, 1), x = Math.cos(a) * q, z = Math.sin(a) * q, t = vn(i, 9.5, 2) * 40, h = 0.55 + 0.6 * vn(i, 2.5, 3), l = h * (0.15 + 0.7 * vn(i, 3.5, 4)), w = 0.022, dx = Math.cos(t), dz = Math.sin(t), M = [x + dx * l * 0.35, h * 0.62, z + dz * l * 0.35], T = [x + dx * l, h * 0.92, z + dz * l]; for (const [p, k] of [[[x - dz * w, 0, z + dx * w], 0.45], [[x + dz * w, 0, z - dx * w], 0.45], [M, 0.9], [[M[0] - dz * w * 0.9, M[1], M[2] + dx * w * 0.9], 0.9], [M, 0.9], [T, 1.25]]) { P.push(...p); N.push(0, 1, 0); C.push(k, k, k); } }
  for (let i = 0, n = P.length; i < n; i += 9) { P.push(...P.slice(i, i + 3), ...P.slice(i + 6, i + 9), ...P.slice(i + 3, i + 6)); C.push(...C.slice(i, i + 3), ...C.slice(i + 6, i + 9), ...C.slice(i + 3, i + 6)); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }   // both sides, each lit from the sky
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g; };
// small far off, whole near by: nothing pops up
const grow = (m, name) => { const prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n { float away = distance((modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz, cameraPosition); transformed *= 1.0 - smoothstep(${(R * 0.62).toFixed(1)}, ${(R - 2).toFixed(1)}, away); }`); }; m.customProgramCacheKey = () => ck.call(m) + '-grow' + name; return m; };

export function looseGround(roots) {
  const group = new Group(), found = [], ready = []; group.name = 'loose-ground'; const near = []; let beat = 0, looked = false, last = null, lastN = -1;
  const pg = pebble(), bg = blades(), sets = ZONES.map(() => null), cells = new Map(), v = new Vector3(), q = new Quaternion(), e = new Euler(), M = new Matrix4(), S = new Vector3(), P = new Vector3(), col = new Color(), eye = new Vector3();
  const kit = (k) => { if (sets[k]) return sets[k]; const mk = (g, m, n, name) => { const o = new InstancedMesh(g, m, n); o.instanceMatrix.setUsage(DynamicDrawUsage); o.setColorAt(0, col.set(0xffffff)); o.count = 0; o.name = name; o.frustumCulled = false; o.userData.noCollide = true; o.receiveShadow = true; o.visible = false; group.add(o); whenReady(o, () => { o.ok = true; lastN = -1; }); return o; };
    const sm = ZONES[k][1](taPlainOr(k)), gm = ZONES[k][1](taPlainOr(k)); gm.vertexColors = true; gm.side = 0; return (sets[k] = { s: mk(pg, grow(sm, 's' + k), MAXS, 'loose-stones'), g: mk(bg, grow(gm, 'g' + k), MAXT, 'loose-tufts') }); };
  const taPlainOr = (k) => (ZONES[k][1] === front ? null : taPlain(0xffffff, 1));
  // the ground meshes' triangles, in cells of 4 m on the map
  const sort = ({ o, k }) => { o.updateWorldMatrix(true, false); const g = o.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, W = new Float32Array(p.count * 3), by = new Map(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
    for (let t = 0; t < n; t += 3) { const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2, x0 = Math.min(W[a * 3], W[b * 3], W[c * 3]), x1 = Math.max(W[a * 3], W[b * 3], W[c * 3]), z0 = Math.min(W[a * 3 + 2], W[b * 3 + 2], W[c * 3 + 2]), z1 = Math.max(W[a * 3 + 2], W[b * 3 + 2], W[c * 3 + 2]); if (x1 - x0 > 60 || z1 - z0 > 60) continue;
      for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const key = i * 65536 + j; let L = by.get(key); if (!L) by.set(key, (L = [])); L.push(a, b, c); } }
    return { W, by, k }; };
  const out = [0, 0, 0, 0, 0];   // y, the ground's normal, the zone
  const at = (x, z, key) => { let hit = false; for (const { W, by, k } of ready) { const L = by.get(key); if (!L) continue; for (let i = 0; i < L.length; i += 3) { const a = L[i] * 3, b = L[i + 1] * 3, c = L[i + 2] * 3, ax = W[a], az = W[a + 2], ux = W[b] - ax, uz = W[b + 2] - az, wx = W[c] - ax, wz = W[c + 2] - az, d = ux * wz - uz * wx; if (Math.abs(d) < 1e-9) continue; const px = x - ax, pz = z - az, s = (px * wz - pz * wx) / d, t = (ux * pz - uz * px) / d; if (s < 0 || t < 0 || s + t > 1) continue; const uy = W[b + 1] - W[a + 1], wy = W[c + 1] - W[a + 1], y = W[a + 1] + s * uy + t * wy; if (hit && y <= out[0]) continue; hit = true; out[0] = y; const f = d < 0 ? 1 : -1; out[1] = (uy * wz - uz * wy) * f; out[2] = Math.abs(d); out[3] = (ux * wy - uy * wx) * f; out[4] = k; } } return hit; };
  // what lies in one cell, always the same: [zone, kind, x, y, z, turn, size, tone, lean x, lean z]
  const fill = (i, j) => { const key = i * 65536 + j, L = []; let s = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 0 || 1; const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }, A = CELL * CELL;
    for (let n = 0; n < 1.7 * A * 2; n++) { const kind = n & 1, x = (i + r()) * CELL, z = (j + r()) * CELL, u = r(), size = r(), tone = r(), turn = r() * 6.283; if (!at(x, z, key)) continue; toTerrace(x, 0, z, v); if (v.x > MUSEUM[0] && v.x < MUSEUM[1] && v.z > MUSEUM[2] - 1 && v.z < MUSEUM[3]) continue; const [y, nx, ny, nz, k] = out, l = Math.hypot(nx, ny, nz), Z = ZONES[k], patch = vn(v.x * 0.23, v.z * 0.23, 3 + kind) * 0.65 + vn(v.x * 0.9, v.z * 0.9, 8 + kind) * 0.35; if (ny / l < 0.72) continue;
      const d = Z[2 + kind](v.x, v.z) / 1.7 * (kind ? 2.6 * ss(0.44, 0.7, patch) : 0.35 + 1.5 * ss(0.4, 0.75, patch)); if (u > d) continue; L.push([k, kind, x, y, z, turn, kind ? 0.055 + 0.15 * size * size * (0.5 + patch) : 0.011 + 0.03 * size ** 3 + (size > 0.985 ? 0.07 : 0), tone, nx / l, nz / l]); }
    return L; };
  const lay = () => { const n = new Map(), ci = Math.floor(eye.x / CELL), cj = Math.floor(eye.z / CELL), c = Math.ceil(R / CELL); let made = 0, whole = true; for (const o of sets) if (o) { o.s.count = 0; o.g.count = 0; }
    for (let ring = 0; ring <= c; ring++) for (let i = ci - ring; i <= ci + ring; i++) for (let j = cj - ring; j <= cj + ring; j++) { if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== ring || Math.hypot((i + 0.5) * CELL - eye.x, (j + 0.5) * CELL - eye.z) > R + 3) continue; const key = i * 65536 + j; let L = cells.get(key); if (!L) { if (made++ > 14) { whole = false; continue; } L = fill(i, j); cells.set(key, L); }
      for (const [k, kind, x, y, z, turn, size, tone, nx, nz] of L) { const K = kit(k), o = kind ? K.g : K.s; if (o.count >= (kind ? MAXT : MAXS)) continue; P.set(x, y + (kind ? -0.005 : size * 0.12), z); if (kind) { S.set(size, size * (0.8 + 0.5 * tone), size); e.set(nz * 0.4, turn, -nx * 0.4); } else { S.set(size * (0.8 + 0.5 * tone), size * (0.6 + 0.5 * ((tone * 7) % 1)), size); e.set(nz, turn, -nx); } M.compose(P, q.setFromEuler(e), S); o.setMatrixAt(o.count, M);
        const t = (tone * 13.7) % 1; if (kind) t < 0.8 ? col.setRGB(0.62 + 0.16 * t, 0.5 + 0.12 * t, 0.27 + 0.06 * t) : col.setRGB(0.34, 0.37, 0.15); else t < 0.72 ? col.setRGB(0.36 + 0.2 * t, 0.335 + 0.19 * t, 0.3 + 0.18 * t) : col.setRGB(0.38, 0.29, 0.21); o.setColorAt(o.count, col); o.count++; } }
    for (const o of sets) if (o) for (const m of [o.s, o.g]) { m.visible = m.ok && m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    if (cells.size > 900) cells.clear(); void n; return whole; };
  // called once a frame before drawing
  const tick = (cam) => { eye.setFromMatrixPosition(cam.matrixWorld);
    if (!looked) { looked = true; for (const o0 of roots) o0?.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes.position) return; const k = ZONES.findIndex(([t]) => (typeof t === 'function' ? t(o) : t.test(o.name))); if (k >= 0) found.push({ o, k }); }); for (const f of found) near.push({ k: f.k, b: new Box3().setFromObject(f.o) }); return; }
    if (near.length && ++beat % 10 === 0) { const q = near.findIndex((n) => sets[n.k] || n.b.distanceToPoint(eye) < SOON); if (q >= 0) kit(near.splice(q, 1)[0].k); }   // (a ground's stones and grass, empty, when one is on the way there: their shaders are made before they are seen)
    if (found.length) { ready.push(sort(found.shift())); if (!found.length) cells.clear(); return; }
    const up = cam.near > 2.2; if (up !== !group.visible) { group.visible = !up; last = null; } if (up) return;   // (more than about 75 m up, by the near plane the flight sets: a patch of straws under a pixel or two that went along with the visitor)
    if (last && last.distanceToSquared(eye) < 2.2 && lastN === 1) return; lastN = lay() ? 1 : 0; last = (last || new Vector3()).copy(eye); };
  group.userData = { tick, noCollide: true, zones: ready }; return group;
}
export const meta = {
  id: 'persepolis-site/loose-ground', name: { fa: 'سنگ‌ریزه و بوته‌های خشک روی زمین', en: 'Loose stones and dry tufts on the ground' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 4, d: 3, h: 0.2 }, sources: ['places/persepolis-site/NOTES.md#the-grounds-colours'], budget: { tris: 90000 },
};
// a few of both, for the part viewer
export function build() { const g = new Group(), m = litMaterial({ color: 0xffffff, roughness: 1, side: 2 }), t = litMaterial({ color: 0xb09a5a, roughness: 1, side: 2, vertexColors: true }); for (const [q, mat, k] of [[pebble(), m, 0.05], [blades(), t, 0.16]]) { const o = new InstancedMesh(q, mat, 24), M = new Matrix4(); for (let i = 0; i < 24; i++) { const s = k * (0.5 + vn(i, 3, k)); o.setMatrixAt(i, M.makeScale(s, s, s).setPosition((vn(i, 1, k) - 0.5) * 4, 0, (vn(i, 2, k) - 0.5) * 3)); } g.add(o); } return g; }
