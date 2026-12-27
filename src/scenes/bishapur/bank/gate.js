// The door to the river bank: fetches and builds the near model (index.js) when the eye comes within some 330 m of the city's bank; the set
// view never pays for it. And the ground of the city's N and W outside the walked grid for explore mode, worked out, not drawn: the field, the
// bank, the gravel, over to the far side; in 270 the streets there, the wall and the bridge gate.
import { groundY, fbm } from '../site.js';
import { BOUNDS, BANK, bankAt, threadAt, edgeAt, sOf, inPoly } from './course.js';
import { nearest } from '../gorge/plan.js';
import { fineAt } from './ground.js';
import { RING, GATES, uv, edgeDist } from '../outline.js';
import { towers } from '../city/wall.js';
import { chunks } from '../city/plan.js';
import { bridgeFloor, bridgeStop } from '../bridges/plan.js';
import { patchAt, westStop, westFloor } from '../west/plan.js';
import { turn } from '../share.js';

const MUSEUM = [[378, -340], [413, -346], [418, -320], [383, -314]];
export function bank(ctx, { scene, real = scene, renderer, city, low = [] }) {
  let G = null, asked = false, on = false, last = null; const whole = ctx.era === 'complete', cells = new Map(), node = new Map(), pause = turn, put = (p) => { const k = Math.floor(p[0] / 4) + ',' + Math.floor(p[1] / 4); cells.has(k) ? cells.get(k).push(p) : cells.set(k, [p]); };
  const { mid, near: fineRing, NR } = ctx.land, midIndex = mid.geometry.index, water = []; scene.traverse((m) => { if (m.name === 'river-city' || m.name === 'river-trees-city') water.push(m); });
  async function load() {
    const m = await import('./index.js'); G = await m.build({ ...ctx, band: ctx.land.band, mid, midIndex }, pause); if (last) G.userData.applyColors(...last); G.userData.posts.forEach(put);
    try { await renderer.compileAsync(G, ctx.camera, real); } catch {} scene.add(G); G.userData.cut(); for (const w of water) w.visible = false;
  }
  // ---- the ground under foot, as it is drawn: the fine sheet, or the land's 10 m triangles, or the ring round the columns
  const N = (i, j) => { const k = i * 1000 + j; let v = node.get(k); if (v === undefined) node.set(k, v = groundY(i * 10, j * 10) - 0.3); return v; };
  const height = (x, z) => {
    let h; const edge = inPoly(city, x, z) && Math.abs(nearest(ring, x, z).d) > 8 ? -0.02 : 0.02;
    if (x > 556 || (x < -250 && z > 205 && (whole ? patchAt(x, z) === 1 : patchAt(x, z) >= 0)) || (x > NR[0] + 1 && x < NR[1] - 1 && z > NR[2] + 1 && z < NR[3] - 1)) h = groundY(x, z);
    else if (fineAt(x, z)) { const b = bankAt(x, z); h = groundY(x, z); if (b.up > 0.45 && Math.abs(b.d) < 3) { const e = edgeAt(sOf(b), fbm); if (b.d >= -e) { if (b.d < 0.7) { const q = nearest(BANK, x, z), l = Math.hypot(BANK[q.k + 1][0] - BANK[q.k][0], BANK[q.k + 1][1] - BANK[q.k][1]), d = 0.7 - b.d; h = groundY(x - (BANK[q.k + 1][1] - BANK[q.k][1]) / l * d, z + (BANK[q.k + 1][0] - BANK[q.k][0]) / l * d); } } else if (b.d > 0) h = threadAt(x, z).bed + 0.6; } }
    else { const i = Math.floor(x / 10), j = Math.floor(z / 10), u = x / 10 - i, w = z / 10 - j; h = u + w < 1 ? N(i, j) * (1 - u - w) + N(i + 1, j) * u + N(i, j + 1) * w : N(i + 1, j + 1) * (u + w - 1) + N(i, j + 1) * (1 - u) + N(i + 1, j) * (1 - w); }
    return bridgeFloor(x, z, westFloor(x, z, h, whole), whole) + edge;
  };
  const ring = city.concat([city[0]]), T = whole ? towers() : [], hit = (L, x, z) => { for (const [ax, az, bx, bz] of L) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < 0.75) return true; } return false; };
  const lows = new Map(); for (const w of low) { const n = Math.ceil(Math.hypot(w[2] - w[0], w[3] - w[1]) / 6), S = new Set(); for (let i = 0; i <= n; i++) S.add(Math.floor((w[0] + (w[2] - w[0]) * i / n) / 10) + ',' + Math.floor((w[1] + (w[3] - w[1]) * i / n) / 10)); for (const k of S) lows.has(k) ? lows.get(k).push(w) : lows.set(k, [w]); }
  const blocked = (x, z, h) => {
    const br = bridgeStop(x, z, groundY, whole); if (br !== null) return br; const ws = westStop(x, z, whole); if (ws !== null) return ws;
    if (threadAt(x, z).a < 3.6 && x < 556 && bankAt(x, z).d < 0) return true;   // too deep to wade
    if (whole) {
      const [u, v] = uv(x, z), d = edgeDist(RING, u, v);
      for (const g of GATES) if (g.n) { const du = u - g.at[0], dv = v - g.at[1], a = du * g.n[0] + dv * g.n[1], b = -du * g.n[1] + dv * g.n[0]; if (Math.abs(a) < 11 && Math.abs(b) < 11) return Math.abs(b) > 1.85 && a > -5.6 && a < 9; }
      if (d < 2.7) return true; if (d < 9) for (const t of T) if (Math.hypot(u - t[0], v - t[1]) < t[2] + 0.35) return true;
      if (d > 9 && inPoly(RING, u, v)) for (const c of chunks()) { const b = c.box; if (u < b[0] - 1 || u > b[2] + 1 || v < b[1] - 1 || v > b[3] + 1) continue; for (const p of c.plots) if (u > p.r[0] - 0.4 && u < p.r[2] + 0.4 && v > p.r[1] - 0.4 && v < p.r[3] + 0.4) return true; }
    } else { if (inPoly(MUSEUM, x, z)) return true; const i = Math.floor(x / 10), j = Math.floor(z / 10); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const L = lows.get((i + a) + ',' + (j + b)); if (L && hit(L, x, z)) return true; } }
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of cells.get((Math.floor(x / 4) + i) + ',' + (Math.floor(z / 4) + j)) || []) if (Math.hypot(p[0] - x, p[1] - z) < p[2]) return true;
    return false;
  };
  const line = BANK.filter((p) => p[0] > -820 && p[0] < 440), away = (p) => { let m = 1e18; for (const [x, z] of line) { const dx = p.x - x, dz = p.z - z, q = dx * dx + dz * dz; if (q < m) m = q; } return Math.hypot(Math.sqrt(m), Math.max(0, p.y - 120)); };
  return {
    level: { id: 'bank', bounds: BOUNDS, terrain: { height, blocked } }, get on() { return on; }, get busy() { return asked && !G?.parent; }, get model() { return G; }, get asked() { return asked; }, stand: (posts) => posts.forEach(put), ask() { if (!asked) { asked = true; load(); } },
    ground: () => (G?.parent ? G.userData.ground : []),
    update(cam) { const d = away(cam.position); if (d < 330) this.ask(); on = d < 260; if (!G?.parent) return; G.userData.plants.visible = d < 1100; G.userData.near(cam); },
    applyColors(col, night, bounce) { last = [col, night, bounce.clone()]; G?.userData.applyColors(...last); },
  };
}
