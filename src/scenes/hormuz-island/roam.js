// What lies on the ground wherever you walk: bushes and acacias where the soil carries scrub, broken stones where it is rock.
// The island is cut into cells; those near the eye get their plants and stones once, from the cell's own seed, a few cells a
// frame, and the instances are filled again when the eye has moved on.
import { InstancedMesh, Object3D, Color, Group, Matrix4 } from 'three';
import { acacia, bush, mangrove, plantMaterial } from './plants.js';
import { stoneGeo, stoneMaterial } from './rocks.js';
import { AREAS } from './island-data.js';
import { inPoly } from './castle/site.js';

const pairs = (p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
const LAGOON = pairs(AREAS.find((a) => a.id === '1174102834').p);
const CELL = 48, PLANTS = 330, STONES = 85;
export function makeRoam(K, paint, U, tex, taken) {
  const group = new Group(), pm = plantMaterial(), rm = stoneMaterial(U, tex);
  const T = {   // geometry, how many at most, how far
    acacia: [acacia(5), 260, PLANTS], acacia2: [acacia(12), 260, PLANTS], bush: [bush(3), 1500, 190], bush2: [bush(8, 220, '#8a7f5a', '#66623f'), 1500, 190], mangrove: [mangrove(4), 380, 180], mangrove2: [mangrove(9), 380, 180],
    rock: [stoneGeo(71, 2, { cuts: 11, worn: 0.05, crack: 0.08 }), 900, STONES * 2.4], stone: [stoneGeo(151, 1, { cuts: 9, worn: 0.08, crack: 0, facets: true }), 3600, STONES],
  };
  const M = {}; for (const k in T) { const [g, n] = T[k], m = M[k] = new InstancedMesh(g, k === 'rock' || k === 'stone' ? rm : pm, n); m.count = 0; m.frustumCulled = false; m.castShadow = k !== 'stone' && !k.startsWith('bush'); m.receiveShadow = true; m.setColorAt(0, new Color(1, 1, 1)); group.add(m); }
  const cells = new Map(), o = {}, c = new Color(), mt = [0, 0, 0, 0], O = new Object3D(); let last = null, queue = [], dirty = false;
  const RR = Math.ceil(PLANTS / CELL), ORDER = []; for (let a = -RR; a <= RR; a++) for (let b = -RR; b <= RR; b++) ORDER.push([a, b]); ORDER.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));   // nearest first, so a full pool loses only the farthest
  const RED = new Color('#8f6a5e');
  function fill(i, j, full) {
    let s = ((i * 73856093) ^ (j * 19349663) ^ 77) >>> 0; s = s % 2147483646 + 1; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, L = {}; for (const k in T) L[k] = [];
    const x0 = i * CELL, z0 = j * CELL;
    const put = (k, x, y, z, sc, tint, tilt = 0.12, flat = 1) => { O.position.set(x, y, z); O.rotation.set((r() - 0.5) * tilt, r() * 6.28, (r() - 0.5) * tilt); O.scale.set(sc * (0.85 + 0.3 * r()), sc * flat, sc * (0.85 + 0.3 * r())); O.updateMatrix(); L[k].push([O.matrix.clone(), tint.clone(), x, z]); };
    for (let q = 0; q < 34; q++) {
      const x = x0 + r() * CELL, z = z0 + r() * CELL, y = K.land(x, z, o, 0.5), big = r(), h = r(), v = 0.75 + 0.5 * r(); if (o.d < 3 || o.road || o.rd < 1.5 || taken(-z, -x)) continue;
      if (inPoly(LAGOON, -z, -x)) { if (h < 0.85) put(big < 0.5 ? 'mangrove' : 'mangrove2', x, y, z, 0.75 + 0.75 * r(), c.setRGB(v, v, v)); continue; }
      paint(o, y, 0.95, c, mt); if (mt[0] > 0.45) continue;
      if (h < mt[2] * 0.9) { c.setRGB(v, v, v * 0.95); if (big < 0.3) put(big < 0.15 ? 'acacia' : 'acacia2', x, y, z, 0.55 + 0.6 * r(), c); else put(big < 0.65 ? 'bush' : 'bush2', x, y, z, 0.5 + 0.9 * r(), c); }
    }
    if (full) for (let q = 0; q < 330; q++) {
      const x = x0 + r() * CELL, z = z0 + r() * CELL, h = r(), sz = Math.pow(r(), 3.2), y = K.land(x, z, o, 0.5); if (o.d < 4 || o.road || taken(-z, -x)) continue;
      paint(o, y, 0.8, c, mt); if (h > 0.15 + 0.85 * mt[1]) continue;
      const v = 0.62 + 0.4 * r(); c.lerp(RED, 0.25).multiplyScalar(v); const big = sz > 0.35 && mt[1] > 0.5;
      put(big ? 'rock' : 'stone', x, y - (big ? 0.12 : 0.01), z, big ? 0.25 + sz * 1.3 : 0.05 + sz * 0.6, c, 0.7, 0.65);
    }
    return { L, full };
  }
  function update(x, z) {
    const i0 = Math.floor(x / CELL), j0 = Math.floor(z / CELL), key = i0 + ':' + j0;
    if (key !== last) {
      last = key; dirty = true; queue = []; const R = Math.ceil(PLANTS / CELL);
      for (let i = i0 - R; i <= i0 + R; i++) for (let j = j0 - R; j <= j0 + R; j++) { const d = Math.hypot(i - i0, j - j0); if (d > R + 0.5) continue; const k = i + ':' + j, full = d <= STONES / CELL + 1, have = cells.get(k); if (!have || (full && !have.full)) queue.push([d, i, j, full]); }
      queue.sort((a, b) => a[0] - b[0]);
      if (cells.size > 900) for (const [k] of cells) { const [a, b] = k.split(':').map(Number); if (Math.hypot(a - i0, b - j0) > R + 3) cells.delete(k); }
    }
    const t = performance.now(); while (queue.length && performance.now() - t < 3) { const [, i, j, full] = queue.shift(); cells.set(i + ':' + j, fill(i, j, full)); dirty = true; }
    if (dirty && (!queue.length || queue.length % 12 === 0)) {
      dirty = queue.length > 0; const n = {}; for (const k in T) n[k] = 0;
      for (const [a, b] of ORDER) { const cl = cells.get((i0 + a) + ':' + (j0 + b)); if (!cl) continue; for (const k in T) { const [, max, far] = T[k]; for (const [m, t2, px, pz] of cl.L[k]) { if (n[k] >= max) break; if (Math.hypot(px - x, pz - z) > far) continue; M[k].setMatrixAt(n[k], m); M[k].setColorAt(n[k]++, t2); } } }
      for (const k in T) { M[k].count = n[k]; M[k].instanceMatrix.needsUpdate = true; M[k].instanceColor.needsUpdate = true; } return !queue.length;
    }
    return false;
  }
  // big stones and trunks stop a walker
  const blocked = (x, z) => { const cl = cells.get(Math.floor(x / CELL) + ':' + Math.floor(z / CELL)); if (!cl) return false; for (const k of ['rock', 'acacia', 'acacia2', 'mangrove', 'mangrove2']) for (const [m, , px, pz] of cl.L[k]) { const q = k === 'rock' ? m.elements[5] * 1.1 : 0.3; if ((k !== 'rock' || q > 0.5) && Math.hypot(px - x, pz - z) < q) return true; } return false; };
  return { group, update, blocked, stats: () => Object.fromEntries(Object.entries(M).map(([k, m]) => [k, m.count])) };
}
