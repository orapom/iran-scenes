// The city's floor for explore mode, made square by square. Explore mode's own way is one grid over all bounds, 4096 x 2023 cells for this town, made before the first step: on a phone some ten seconds
// of work in slices of 10 ms, 107 s in all (25 Dec 2026). Here the same reading (ground: the highest face over each cell; solids: src/explore-solids.js, triangle by triangle) is done in a worker, in
// squares of 25.6 m (128 cells): those round the visitor first, a ring further ahead as one walks. Given to explore mode as a floor that is a function (`terrain`).
//   const W = walkTiles({ turn, bounds, ground: () => [thunks], solids: () => [...], posts, rough(x, z), open: [[x, z, r]] });
//   blocks: () => [{ box: [x0, z0, x1, z1] in the turned frame, *steps() -> mesh }]: solids built only when a square beside them is wanted; no square is read before those that reach into it are there
//   W.terrain, W.update(eye) each frame, W.need(p) -> null (there) or a promise, W.gone()
// Until a square is there: the rough height, and no way in for one who walks up to it. Who stands in it already (a switch of state, a jump or a landing on a slow phone) stands on the rough height and may go
// on; `came()` is called when it is read at last, so that explore mode finds them a place if a wall or a step is there.
import { Box3, Matrix4, Vector3 } from 'three';
import { solidsOnGrid } from '../../../explore-solids.js';

const N = 128, STEP = 0.5, HEAD = 2;   // cells of a square; metres

// ------------------------------------------------------------------ the worker (its own source text: no names from outside)
function reader(solidsOnGrid, { CELL, N, STEP, HEAD, C, S, box, posts, open }) {
  const SIDE = CELL * N, things = [], bins = new Map(), key = (i, j) => i * 4096 + j + 2048; let mark = 1;
  const bin = (kind, t, x0, x1, z0, z1, v) => { for (let i = Math.floor(x0 / SIDE); i <= Math.floor(x1 / SIDE); i++) for (let j = Math.floor(z0 / SIDE); j <= Math.floor(z1 / SIDE); j++) { const k = key(i, j) * 2 + kind; let b = bins.get(k); if (!b) bins.set(k, b = []); const l = b[b.length - 1]; if (l && l.t === t) l.v.push(v); else b.push({ t, v: [v] }); } };
  const out = (x0, x1, z0, z1) => x1 < box[0] || x0 > box[1] || z1 < box[2] || z0 > box[3];
  function add({ solid, P, I, M, inst }) {   // corners -> the turned frame of the grid, in metres; triangles (or whole copies) sorted into the squares they touch
    const t = things.length, n = P.length / 3, kind = solid ? 1 : 0;
    const world = (E) => { const Q = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2], x = E[0] * a + E[4] * b + E[8] * c + E[12], y = E[1] * a + E[5] * b + E[9] * c + E[13], z = E[2] * a + E[6] * b + E[10] * c + E[14]; Q[i * 3] = x * C - z * S; Q[i * 3 + 1] = y; Q[i * 3 + 2] = x * S + z * C; } return Q; };
    if (!inst) {
      const Q = world(M), m = I ? I.length : n; things.push({ Q, I, n }); 
      for (let i = 0; i + 2 < m; i += 3) { const a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, c = (I ? I[i + 2] : i + 2) * 3, x0 = Math.min(Q[a], Q[b], Q[c]), x1 = Math.max(Q[a], Q[b], Q[c]), z0 = Math.min(Q[a + 2], Q[b + 2], Q[c + 2]), z1 = Math.max(Q[a + 2], Q[b + 2], Q[c + 2]); if (x1 >= x0 && !out(x0, x1, z0, z1)) bin(kind, t, x0, x1, z0, z1, i); }
      return;
    }
    let r = 0; for (let i = 0; i < n * 3; i += 3) r = Math.max(r, Math.hypot(P[i], P[i + 1], P[i + 2])); const E = [];
    for (let k = 0; k < inst.length / 16; k++) {
      const e = new Float64Array(16); for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) { let s = 0; for (let l = 0; l < 4; l++) s += M[l * 4 + q] * inst[k * 16 + c * 4 + l]; e[c * 4 + q] = s; } E.push(e);
      const s = r * Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])), x = e[12] * C - e[14] * S, z = e[12] * S + e[14] * C; if (s > 0 && !out(x - s, x + s, z - s, z + s)) bin(kind, t, x - s, x + s, z - s, z + s, k);
    }
    things.push({ world, E, I, n });
  }
  function tile(i, j) {
    const x0 = i * SIDE, z0 = j * SIDE, inv = 1 / CELL, H0 = new Float32Array(N * N).fill(NaN), blk = new Uint8Array(N * N), k = key(i, j) * 2;
    for (const { t, v } of bins.get(k) || []) { const { Q, I } = things[t]; if (!Q) continue; for (const f of v) {   // the ground: the highest face over the middle of each cell
      const a = (I ? I[f] : f) * 3, b = (I ? I[f + 1] : f + 1) * 3, c = (I ? I[f + 2] : f + 2) * 3, ax = (Q[a] - x0) * inv, az = (Q[a + 2] - z0) * inv, bx = (Q[b] - x0) * inv, bz = (Q[b + 2] - z0) * inv, cx = (Q[c] - x0) * inv, cz = (Q[c + 2] - z0) * inv, w = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(w) < 1e-9) continue;
      const u0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), u1 = Math.min(N - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), v0 = Math.max(0, Math.ceil(Math.min(az, bz, cz) - 0.5)), v1 = Math.min(N - 1, Math.floor(Math.max(az, bz, cz) - 0.5));
      for (let q = v0; q <= v1; q++) for (let p = u0; p <= u1; p++) { const px = p + 0.5, pz = q + 0.5, l1 = ((px - ax) * (cz - az) - (cx - ax) * (pz - az)) / w, l2 = ((bx - ax) * (pz - az) - (px - ax) * (bz - az)) / w; if (l1 < -1e-6 || l2 < -1e-6 || l1 + l2 > 1 + 1e-6) continue; const h = Q[a + 1] + l1 * (Q[b + 1] - Q[a + 1]) + l2 * (Q[c + 1] - Q[a + 1]), o = q * N + p; if (!(H0[o] >= h)) H0[o] = h; }
    } }
    // a slit one cell wide between two floors of about one height (the hairline where two sheets of a floor meet, just under a cell's middle) is floor as well: nobody falls into it
    const was = H0.slice(); for (let q = 0; q < N; q++) for (let p = 0; p < N; p++) { const o = q * N + p, h = was[o]; for (const d of [p && p < N - 1 ? 1 : 0, q && q < N - 1 ? N : 0]) { if (!d) continue; const l = was[o - d], r = was[o + d]; if (Math.abs(l - r) <= STEP && !(h >= Math.min(l, r) - STEP)) { H0[o] = Math.min(l, r); break; } } }
    const H = H0.slice(), tri = solidsOnGrid({ nx: N, nz: N, cell: CELL, H0, H, blk }, { step: STEP, head: HEAD });
    for (const { t, v } of bins.get(k + 1) || []) { const T = things[t], { I, n } = T, local = (Q) => { const R = new Float32Array(Q.length); for (let q = 0; q < Q.length; q += 3) { R[q] = (Q[q] - x0) * inv; R[q + 1] = Q[q + 1]; R[q + 2] = (Q[q + 2] - z0) * inv; } return R; };
      if (T.Q) { const { Q } = T, R = new Float32Array(9); for (const f of v) { for (let c = 0; c < 3; c++) { const a = (I ? I[f + c] : f + c) * 3; R[c * 3] = (Q[a] - x0) * inv; R[c * 3 + 1] = Q[a + 1]; R[c * 3 + 2] = (Q[a + 2] - z0) * inv; } tri(R, 0, 3, 6); } }
      else for (const c of v) { const R = local(T.world(T.E[c])), m = I ? I.length : n; for (let f = 0; f + 2 < m; f += 3) tri(R, (I ? I[f] : f) * 3, (I ? I[f + 1] : f + 1) * 3, (I ? I[f + 2] : f + 2) * 3); } }
    for (const [x, z, r] of posts) { const p = (x * C - z * S - x0) * inv, q = (x * S + z * C - z0) * inv, l = r * inv; if (p < -l || q < -l || p > N + l || q > N + l) continue; for (let b = Math.max(0, Math.floor(q - l)); b <= Math.min(N - 1, Math.ceil(q + l)); b++) for (let a = Math.max(0, Math.floor(p - l)); a <= Math.min(N - 1, Math.ceil(p + l)); a++) if (Math.hypot(a + 0.5 - p, b + 0.5 - q) <= l + 0.5) blk[b * N + a] ||= 1; }
    // the hollow middles of thick walls (only their faces are read): what is shut in on all sides and nowhere 1.4 m wide is no place to stand
    const W = Math.round(0.6 / CELL), seen = new Uint8Array(N * N), most = 40 / (CELL * CELL); for (let s = 0; s < N * N; s++) { if (seen[s] || blk[s]) continue; const L = [s]; seen[s] = 1; let shut = true; for (let q = 0; q < L.length; q++) { const c = L[q], a = c % N, b = (c - a) / N; if (!a || !b || a === N - 1 || b === N - 1) shut = false; else for (const e of [c - 1, c + 1, c - N, c + N]) if (!seen[e] && !blk[e]) { seen[e] = 1; L.push(e); } } if (!shut || L.length > most || L.some((c) => { const a = c % N, b = (c - a) / N; for (let q = -W; q <= W; q++) for (let o = -W; o <= W; o++) if (blk[(b + q) * N + a + o] !== 0) return false; return true; })) continue; const a = s % N, b = (s - a) / N, x = x0 + a * CELL, z = z0 + b * CELL; if (!open.some(([p, q, r]) => Math.hypot(p * C - q * S - x, p * S + q * C - z) < r)) for (const c of L) blk[c] = 1; }
    return { H, blk };
  }
  onmessage = (e) => { const d = e.data; if (d.add) { add(d.add); return; } if (d.mark) { postMessage({ mark: d.mark }); return; } const r = tile(d.i, d.j); postMessage({ i: d.i, j: d.j, turn: d.turn, H: r.H, blk: r.blk }, [r.H.buffer, r.blk.buffer]); };
}

const floats = (a) => { if (a.array instanceof Float32Array && !a.isInterleavedBufferAttribute) return a.array.length === a.count * 3 ? a.array : a.array.subarray(0, a.count * 3); const r = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { r[i * 3] = a.getX(i); r[i * 3 + 1] = a.getY(i); r[i * 3 + 2] = a.getZ(i); } return r; };
const seen = (o) => { for (let p = o; p; p = p.parent) if (!p.visible && !p.userData.walk) return false; return true; };

export function walkTiles({ turn, bounds, ground, solids, posts = [], rough, open = [], cell = 0.2, blocks = null }) {
  const CELL = cell, SIDE = CELL * N, ROUND = 1.6 * SIDE, STAY = 9 * SIDE;   // metres; how far ahead squares are asked for, and how far off they are let go
  const C = Math.cos(turn), S = Math.sin(turn), F = bounds.map(([x, z]) => [x * C - z * S, x * S + z * C]), box = [Math.min(...F.map((p) => p[0])) - 1, Math.max(...F.map((p) => p[0])) + 1, Math.min(...F.map((p) => p[1])) - 1, Math.max(...F.map((p) => p[1])) + 1];
  const tiles = new Map(), given = new WeakSet(), waits = [], key = (i, j) => i + ',' + j; let worker = null, making = null, told = false, t0 = 0, turnNo = 0, checked = 0, dead = false, rush = 0, eye = null, goal = null, bare = false;   // eye: where the visitor was last, goal: where they are about to stand, bare: on a square not read yet
  const made = () => { if (worker || dead) return; const url = URL.createObjectURL(new Blob([`(${reader.toString()})(${solidsOnGrid.toString()}, ${JSON.stringify({ CELL, N, STEP, HEAD, C, S, box, posts, open })});`], { type: 'text/javascript' })); worker = new Worker(url); URL.revokeObjectURL(url);
    worker.onmessage = ({ data: d }) => { const t = tiles.get(key(d.i, d.j)); if (!t || d.turn !== t.turn) return; t.H = d.H; t.blk = d.blk; for (let i = waits.length; i--;) if (waits[i].left.every(([a, b]) => tiles.get(key(a, b))?.H)) waits.splice(i, 1)[0].done(); };
    worker.onerror = (e) => { console.warn('walk:', e.message); for (const w of waits.splice(0)) w.done(); }; };
  function give(m, solid) {   // one mesh to the worker, as it stands
    const g = m.geometry; if (solid) given.add(m); m.updateWorldMatrix(true, false); worker.postMessage({ add: { solid, P: floats(g.attributes.position), I: g.index ? g.index.array : null, M: Array.from(m.matrixWorld.elements), inst: m.isInstancedMesh ? m.instanceMatrix.array.subarray(0, m.count * 16) : null } });
  }
  const isMesh = (m) => m.isMesh && m.geometry?.attributes.position && m.geometry.attributes.position.count > 0;
  const inside = (m) => { const b = new Box3(), v = new Vector3(); if (m.isInstancedMesh) { if (!m.boundingBox) m.computeBoundingBox(); b.copy(m.boundingBox); } else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.copy(m.geometry.boundingBox); } b.applyMatrix4(m.matrixWorld); const R = [Infinity, -Infinity, Infinity, -Infinity]; for (let c = 0; c < 4; c++) { v.set(c & 1 ? b.max.x : b.min.x, 0, c & 2 ? b.max.z : b.min.z); const x = v.x * C - v.z * S, z = v.x * S + v.z * C; R[0] = Math.min(R[0], x); R[1] = Math.max(R[1], x); R[2] = Math.min(R[2], z); R[3] = Math.max(R[3], z); } return R; };
  const hits = (R) => R[1] >= box[0] && R[0] <= box[1] && R[3] >= box[2] && R[2] <= box[3];
  const found = (o) => { const L = []; o.traverse((m) => { if (isMesh(m) && !m.userData.noCollide && !given.has(m) && seen(m)) L.push(m); }); return L; };
  function* all() {
    made(); if (!worker) return;
    for (const f of ground()) { yield; const o = f(); for (const q of [].concat(o || [])) { const L = []; q.traverse((m) => { if (isMesh(m) && [].concat(m.material).some((e) => e?.visible) && seen(m)) L.push(m); }); for (const m of L) { yield; m.updateWorldMatrix(true, false); if (hits(inside(m))) give(m, false); } } }
    for (const o of solids()) { yield; if (!o) continue; for (const m of found(o)) { m.updateWorldMatrix(true, false); if (hits(inside(m))) give(m, true); else given.add(m); yield; } }
    late = blocks ? blocks() : []; told = true;
  }
  // the solids that are built on demand: the nearest to `p` first, those farther than AHEAD not at all
  const AHEAD = 90, EDGE = 3; let late = [], doing = null; const gap = ({ box: b }, x, z) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3]));
  const clear = (i, j) => !late.some(({ box: b }) => b[2] + EDGE >= i * SIDE && b[0] - EDGE <= (i + 1) * SIDE && b[3] + EDGE >= j * SIDE && b[1] - EDGE <= (j + 1) * SIDE);
  function build(p, ms) {
    if (!late.length || !worker) return; const x = p.x * C - p.z * S, z = p.x * S + p.z * C, t = performance.now();
    do {
      if (!doing) { let q = null, d = AHEAD; for (const b of late) { const e = gap(b, x, z); if (e < d) { d = e; q = b; } } if (!q) return; doing = { q, it: q.steps() }; }
      const r = doing.it.next(); if (r.done) { late.splice(late.indexOf(doing.q), 1); doing = null; if (r.value) { give(r.value, true); } }
    } while (performance.now() - t < ms);
  }
  const ask = (i, j) => { const k = key(i, j); if (tiles.has(k)) return; if ((i + 1) * SIDE < box[0] || i * SIDE > box[1] || (j + 1) * SIDE < box[2] || j * SIDE > box[3]) return; tiles.set(k, { i, j, turn: ++turnNo, H: null, blk: null }); worker.postMessage({ i, j, turn: turnNo }); };
  const round = (x, z, r) => { const gx = x * C - z * S, gz = x * S + z * C, L = []; for (let i = Math.floor((gx - r) / SIDE); i <= Math.floor((gx + r) / SIDE); i++) for (let j = Math.floor((gz - r) / SIDE); j <= Math.floor((gz + r) / SIDE); j++) L.push([i, j, Math.hypot((i + 0.5) * SIDE - gx, (j + 0.5) * SIDE - gz)]); return L.sort((a, b) => a[2] - b[2]); };
  const work = (ms) => { if (told || dead) return; making ||= all(); const t = performance.now(); let r; do r = making.next(); while (!r.done && performance.now() - t < ms); };
  // what has been shown or built since: only its squares are read again (the old ones serve meanwhile)
  function later() {
    for (const o of solids()) if (o) for (const m of found(o)) { m.updateWorldMatrix(true, false); const R = inside(m); if (!hits(R)) { given.add(m); continue; } give(m, true); for (const t of tiles.values()) if (R[1] >= t.i * SIDE && R[0] <= (t.i + 1) * SIDE && R[3] >= t.j * SIDE && R[2] <= (t.j + 1) * SIDE) { t.turn = ++turnNo; worker.postMessage({ i: t.i, j: t.j, turn: turnNo }); } }
  }
  // a square not read yet, or not even asked for: is it one that is to come, round the visitor or where a jump leads?
  const coming = (x, z) => { const gx = x * C - z * S, gz = x * S + z * C; return gx > box[0] && gx < box[1] && gz > box[2] && gz < box[3] && (!eye || [eye, goal].some((p) => p && Math.hypot(x - p.x, z - p.z) < ROUND)); };
  const shut = (x, z) => !!eye && !bare && Math.hypot(x - eye.x, z - eye.z) < 4;   // (one who walks on read ground does not step into it)
  const at = (x, z) => { const gx = x * C - z * S, gz = x * S + z * C, i = Math.floor(gx / SIDE), j = Math.floor(gz / SIDE), t = tiles.get(key(i, j)); if (!t) return null; t.q = Math.min(N - 1, Math.floor((gz - j * SIDE) / CELL)) * N + Math.min(N - 1, Math.floor((gx - i * SIDE) / CELL)); return t; };
  const near = (x, z) => x > box0[0] && x < box0[1] && z > box0[2] && z < box0[3], box0 = [Math.min(...bounds.map((p) => p[0])) - 40, Math.max(...bounds.map((p) => p[0])) + 40, Math.min(...bounds.map((p) => p[1])) - 40, Math.max(...bounds.map((p) => p[1])) + 40];
  return {
    came: null,
    terrain: { height(x, z) { const t = at(x, z); return t?.H ? t.H[t.q] : t || coming(x, z) ? rough(x, z) : NaN; }, blocked(x, z) { const t = at(x, z); return t?.H ? t.blk[t.q] !== 0 : !(t || coming(x, z)) || shut(x, z); } },
    // p: the eye. Some seconds after the opening the meshes are handed over, a little at a time; then the squares round the eye are made
    update(p) {
      const was = bare; (eye ||= new Vector3()).copy(p); bare = near(p.x, p.z) && !at(p.x, p.z)?.H; if (was && !bare && near(p.x, p.z)) this.came?.();
      const now = performance.now(); t0 ||= now; if (dead) return; if (rush || now - t0 > 3000) work(rush ? 10 : 2); if (!told || !worker || !near(p.x, p.z)) return; if (late.length && !rush && now - t0 > 3000) build(p, 2); for (const [i, j] of round(p.x, p.z, ROUND)) if (clear(i, j)) ask(i, j);
      if (performance.now() - checked > 1500) { checked = performance.now(); later(); const gx = p.x * C - p.z * S, gz = p.x * S + p.z * C; for (const [k, t] of tiles) if (t.H && Math.hypot((t.i + 0.5) * SIDE - gx, (t.j + 0.5) * SIDE - gz) > STAY) tiles.delete(k); }
    },
    need(x, z) {   // the squares round a place one is about to stand on
      if (dead || !near(x, z)) return null; goal = { x, z }; const L = round(x, z, 14).filter(([i, j]) => !((i + 1) * SIDE < box[0] || i * SIDE > box[1] || (j + 1) * SIDE < box[2] || j * SIDE > box[3])); if (!L.length || (told && L.every(([i, j]) => tiles.get(key(i, j))?.H))) return null;
      rush++; return new Promise((done) => { const end = () => { rush--; done(); }, go = () => { if (dead) { end(); return; } work(12); if (!told) { setTimeout(go, 0); return; } if (!worker) { end(); return; } if (!L.every(([i, j]) => clear(i, j))) { build({ x, z }, 12); setTimeout(go, 0); return; } for (const [i, j] of L) ask(i, j); if (L.every(([i, j]) => tiles.get(key(i, j))?.H)) end(); else waits.push({ left: L, done: end }); }; go(); });
    },
    get told() { return told; }, tiles, gone() { dead = true; worker?.terminate(); worker = null; for (const w of waits.splice(0)) w.done(); },
  };
}
