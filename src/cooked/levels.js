// Which levels of the cooked sheets are on the card: by the size a sheet has on the screen, the middle of the view and the nearest first; the next level when one point of the
// picture would cover more than one of the screen. At most BUDGET bytes: what has not been seen longest goes back to its small levels. Within reach, standing, the
// code's own drawing takes the place of the blocks (near.js). A few ms a frame, between two pictures.
import { Matrix4, Vector3 } from 'three';
import { levelsBytes, plainBytes, at, bytes, inflate } from './pack.js';
import { drawer } from './near.js';

export const BUDGET = 64 * 1048576;
const PLAIN = 0.7, reach = (r) => (r.e.poor ? 3.5 : 1.5);   // plain levels may fill so much of it (the rest for what comes next and the code's own); metres: where the blocks show even at full size they are replaced from farther
const STAND = 600, SLICE = 2, ASKS = 4, MIDDLE = 256;   // metres; ms without a move; ms a frame for looking round; sheets on their way at once; points: a sheet comes first at this size

export function follow(view, pack) {
  const { renderer, scene, fit } = view, { recs, stat } = pack, known = new WeakSet(), items = [], queue = [], mats = new WeakMap(); let camera = null, dead = false;
  Object.assign(stat, { fetched: 0, bytes: 0, puts: 0, evicted: 0, own: 0, bias: 0 });
  const was = scene.onBeforeRender; scene.onBeforeRender = function (r, s, c, t) { if (!t) camera = c; was.call(this, r, s, c, t); };   // (not renderer.render: the loading bar puts its own back, src/pages/loading.js)

  // ---- where a sheet lies: each mesh as some boxes, with the points of the picture in a metre there
  const recsOf = (m) => { let L = mats.get(m); if (!L) { L = new Set(); for (const k in m) { const t = m[k]; if (t?.isTexture && t.userData.rec) L.add(t); } mats.set(m, L = [...L].map((t) => ({ rec: t.userData.rec, k: Math.sqrt(t.userData.full[0] * Math.abs(t.repeat.x) * t.userData.full[1] * Math.abs(t.repeat.y)) }))); } return L; };
  let next = 0; function scan(now) { if (now < next || queue.length) return; next = now + 1000; scene.traverse((o) => { if (o.isMesh && !known.has(o)) { known.add(o); queue.push(o); } }); }
  const v = new Vector3(), w = [new Vector3(), new Vector3(), new Vector3()], M = new Matrix4();
  function learn(o) {
    const L = [].concat(o.material || []).flatMap(recsOf), g = o.geometry, P = g?.attributes.position, U = g?.attributes.uv; if (!L.length || !P || !U) return;
    const I = g.index, N = Math.floor((I ? I.count : P.count) / 3), st = Math.max(1, Math.floor(N / 600)), T = []; o.updateWorldMatrix(true, false); if (!N) return;
    if (!g.boundingBox) g.computeBoundingBox(); const size = Math.max(1.5, g.boundingBox.getSize(v).length() * (o.isInstancedMesh ? 1 : o.matrixWorld.getMaxScaleOnAxis()) / 10), cells = new Map(), mx = o.isInstancedMesh ? M.identity() : o.matrixWorld;
    for (let t = 0; t < N; t += st) {
      const u = []; for (let k = 0; k < 3; k++) { const i = I ? I.getX(t * 3 + k) : t * 3 + k; w[k].fromBufferAttribute(P, i).applyMatrix4(mx); u.push(U.getX(i), U.getY(i)); }
      const ax = w[1].x - w[0].x, ay = w[1].y - w[0].y, az = w[1].z - w[0].z, bx = w[2].x - w[0].x, by = w[2].y - w[0].y, bz = w[2].z - w[0].z, A = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx), B = Math.abs((u[2] - u[0]) * (u[5] - u[1]) - (u[4] - u[0]) * (u[3] - u[1])); if (A < 1e-9) continue;
      const key = [0, 1, 2].map((q) => Math.floor((w[0].getComponent(q) + w[1].getComponent(q) + w[2].getComponent(q)) / 3 / size)).join(); let c = cells.get(key); if (!c) cells.set(key, c = { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], A: 0, B: 0 });
      c.A += A; c.B += B; for (const p of w) for (let q = 0; q < 3; q++) { const x = p.getComponent(q); if (x < c.lo[q]) c.lo[q] = x; if (x > c.hi[q]) c.hi[q] = x; }
    }
    for (const c of cells.values()) if (c.B > 0) T.push([...c.lo, ...c.hi, Math.sqrt(c.B / c.A)]); if (!T.length) return;
    if (o.isInstancedMesh) {   // every instance as one box (at most 300 of them, evenly picked)
      const d = Math.min(...T.map((b) => b[6])), lo = g.boundingBox.min, hi = g.boundingBox.max, step = Math.max(1, Math.ceil(o.count / 300)), r = lo.distanceTo(hi) / 2, mid = lo.clone().add(hi).multiplyScalar(0.5); T.length = 0;
      for (let i = 0; i < o.count; i += step) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); const s = M.getMaxScaleOnAxis(); v.copy(mid).applyMatrix4(M); T.push([v.x - r * s, v.y - r * s, v.z - r * s, v.x + r * s, v.y + r * s, v.z + r * s, d / (s || 1)]); }
    }
    items.push({ o, L, n: T.length, b: new Float32Array(T.flat()) });
  }

  // ---- one round over all of them, some ms a frame
  const E = new Float32Array(24), eye = new Vector3(), gaze = new Vector3(), had = new Vector3(), hadWay = new Vector3(); let i = 0, stood = 0, lens = 1, round = 0;
  function look() {   // the six sides of the view, once a round
    camera.updateMatrixWorld(); const e = M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements; let k = 0;
    for (const [r, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) for (let c = 0; c < 4; c++) E[k++] = e[c * 4 + 3] + s * e[c * 4 + r];
    eye.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(gaze); lens = view.canvas.height * (view.zoomNow?.().z || 1) / (2 * Math.tan(camera.fov * Math.PI / 360));
    for (const r of recs) { r.w = 99; r.d = Infinity; r.mid = -1; }
  }
  const seen = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  function weigh({ o, L, n, b }) {
    if (!seen(o)) return; let m = Infinity, near = Infinity, mid = -1;
    boxes: for (let j = 0; j < n * 7; j += 7) {
      for (let k = 0; k < 24; k += 4) if (E[k] * (E[k] > 0 ? b[j + 3] : b[j]) + E[k + 1] * (E[k + 1] > 0 ? b[j + 4] : b[j + 1]) + E[k + 2] * (E[k + 2] > 0 ? b[j + 5] : b[j + 2]) + E[k + 3] < 0) continue boxes;
      const x = Math.max(b[j] - eye.x, 0, eye.x - b[j + 3]), y = Math.max(b[j + 1] - eye.y, 0, eye.y - b[j + 4]), z = Math.max(b[j + 2] - eye.z, 0, eye.z - b[j + 5]), d = Math.max(0.2, Math.sqrt(x * x + y * y + z * z)); if (d < near) near = d;
      if (d * b[j + 6] < m) { m = d * b[j + 6]; const cx = (b[j] + b[j + 3]) / 2 - eye.x, cy = (b[j + 1] + b[j + 4]) / 2 - eye.y, cz = (b[j + 2] + b[j + 5]) / 2 - eye.z; mid = (cx * gaze.x + cy * gaze.y + cz * gaze.z) / (Math.hypot(cx, cy, cz) || 1); }
    }
    if (m === Infinity) return; for (const { rec, k } of L) { const l = Math.max(0, Math.min(rec.e.base, Math.floor(Math.log2(Math.max(1e-6, m * k / lens))))); if (l < rec.w) rec.w = l; if (near < rec.d) rec.d = near; if (mid > rec.mid) rec.mid = mid; }
  }

  // ---- what to fetch, what to let go
  const total = () => recs.reduce((s, r) => s + Math.max(r.bytes, r.due || 0), 0),   // due: what is on its way counts already
     bare = (r, l) => !r.rough && !!r.e.plain?.[l],   // (packed plain, and there is room for it)
     size = (r, l) => (bare(r, l) ? plainBytes(r.e, l) : levelsBytes(r.e, l)), short = (r, l) => r.at > l || (r.at === l && !r.plain && bare(r, l)), put = []; let asked = 0;
  const base = (r) => { pack.put(renderer, r, r.e.base, []); stat.evicted++; };
  function room(more, now, not) {   // true when `more` bytes fit; what has not been seen longest goes first, then what is finer than it need be
    let t = total(); if (t + more <= BUDGET) return true;
    for (const r of recs.filter((r) => r !== not && !r.busy && (r.at < r.e.base || r.plain) && r.seen < round).sort((a, b) => a.seen - b.seen)) { t -= r.bytes; base(r); t += r.bytes; if (t + more <= BUDGET) return true; }
    for (const r of recs.filter((r) => r !== not && !r.busy && r.own && r.d > reach(r))) { t -= r.bytes; base(r); t += r.bytes; if (t + more <= BUDGET) return true; }
    for (const r of recs.filter((r) => r !== not && !r.busy && r.rough && r.plain)) { t -= r.bytes; base(r); t += r.bytes; if (t + more <= BUDGET) return true; } return false;
  }
  function plan(now) {
    round = now; const S = []; for (const r of recs) if (r.w < 99) { r.want = r.w; r.seen = now; S.push(r); }
    for (const r of S) r.rough = false;   // plain where the blocks show, as long as all that is seen fits; else blocks again, where plain costs most and the farther first, those with numbers in the fourth channel (poor: 2) last
    let bias = 0; const all = () => S.reduce((s, r) => s + size(r, r.want), 0), dear = (r) => (r.e.plain?.[r.want] ? (plainBytes(r.e, r.want) - levelsBytes(r.e, r.want)) * (1 + r.d / 4) / (r.e.poor === 2 ? 20 : 1) : 0); let sum = all();
    if (sum > BUDGET * PLAIN) for (const r of S.filter((r) => dear(r) > 0).sort((a, b) => dear(b) - dear(a))) { sum -= size(r, r.want); r.rough = true; sum += size(r, r.want); if (sum <= BUDGET * PLAIN) break; }
    const need = (b) => S.reduce((s, r) => s + size(r, Math.min(r.e.base, r.want + b)), 0); while (bias < 4 && need(bias) > BUDGET * 0.95) bias++; stat.bias = bias;
    const miss = S.filter((r) => !r.own && !r.busy && !r.broken && short(r, Math.min(r.e.base, r.want + bias))).sort((a, b) => (b.at - b.want + b.mid * 2 - Math.log2(b.d + 1) / 2) - (a.at - a.want + a.mid * 2 - Math.log2(a.d + 1) / 2));
    for (const r of miss) { if (asked >= ASKS) break; let l = Math.min(r.e.base, r.want + bias); const m = Math.max(0, Math.ceil(Math.log2(Math.max(r.e.w, r.e.h) / MIDDLE))); if (l < m && m < r.at) l = m; if (room(size(r, l) - r.bytes, now, r)) { r.due = size(r, l); get(r, l); } }
    if (total() > BUDGET) room(0, now, null); stat.missing = miss.length; stat.total = total(); stat.most = Math.max(stat.most || 0, stat.total);
  }
  pack.sent = (o) => { if (o?.__fit) fit.pics?.all.delete(o.__fit); };   // (these have their own budget: the light layer, src/fit/pictures.js, does not make blocks of them again)
  const store = globalThis.caches?.open(`iran-scenes-cooked-${pack.id}-${pack.table.rest}`).catch(() => null), url = pack.dir + pack.table.rest;
  if (store) caches.keys().then((K) => { for (const k of K) if (k.startsWith(`iran-scenes-cooked-${pack.id}-`) && !k.endsWith(pack.table.rest)) caches.delete(k); }).catch(() => {});
  // the large file may lie in several (`cuts`: where the second and the later ones begin; one file in the repo may have 100 MB)
  const cuts = [0, ...(pack.table.cuts || []), Infinity];
  // a server without byte ranges (Cloudflare's files) has every level as a file of its own, named by its place: rest-<hash>/<place>.bin (cloudflare/ready.mjs). It says so with low.bin (pack.js); L: the levels wanted, [place, length] each
  async function part(a, e, L) {
    if (pack.pieces) { const all = new Uint8Array(e - a), B = await Promise.all(L.map(([at, n]) => whole(at, n))); B.forEach((b, i) => all.set(new Uint8Array(b), L[i][0] - a)); return all.buffer; }
    return ranged(a, e).catch((x) => { if (!x.none) throw x; pack.pieces = true; return part(a, e, L); });
  }
  async function whole(at, n) { const x = await fetch(url.replace(/\.bin$/, `/${at}.bin`)); if (!x.ok) { x.body?.cancel(); throw new Error(`cooked: ${x.status}`); } const b = await x.arrayBuffer(); if (b.byteLength !== n) throw new Error('cooked: cut off'); stat.bytes += n; stat.fetched++; return b; }
  async function ranged(a, e) {
    const i = cuts.findLastIndex((c) => c <= a), m = Math.min(e, cuts[i + 1]), one = await piece(i ? url.replace(/\.bin$/, `-${i + 1}.bin`) : url, a - cuts[i], m - cuts[i]); if (m === e) return one;
    const two = await ranged(m, e), all = new Uint8Array(e - a); all.set(new Uint8Array(one)); all.set(new Uint8Array(two), m - a); return all.buffer;
  }
  async function piece(url, a, e) {
    const x = await fetch(url, { headers: { range: `bytes=${a}-${e - 1}` } }); if (x.status !== 206) { x.body?.cancel(); throw Object.assign(new Error(`cooked: ${x.status}`), { none: x.status === 200 || x.status === 404 }); }
    const b = await x.arrayBuffer(); if (b.byteLength !== e - a) throw new Error('cooked: cut off'); stat.bytes += b.byteLength; stat.fetched++; return b;
  }
  async function get(r, l) {
    r.busy = true; asked++; const { hi, base: B } = r.e, got = [], C = await store, one = bare(r, l) && r.e.plain[l];
    try {
      if (one) {   // the plain ones, in one piece
        const k = `${url}?${one[0]}`, x = await C?.match(k); let b = x ? await x.arrayBuffer() : null;
        if (!b) { b = await part(one[0], one[0] + one[1], [one]); C?.put(k, new Response(b)).catch(() => {}); } const d = await inflate(b); if (d.length !== plainBytes(r.e, l)) throw new Error('cooked: not a level'); put.push([r, l, d]); return;
      }
      const key = (q) => `${url}?${hi[q][0]}`; for (let q = l; q < B; q++) { const x = await C?.match(key(q)); got[q] = x ? await x.arrayBuffer() : null; }
      for (let q = l; q < B; q++) if (!got[q]) {   // neighbours missing too: one request
        let z = q; while (z + 1 < B && !got[z + 1]) z++; const a = hi[q][0], e = hi[z][0] + hi[z][1]; const b = await part(a, e, hi.slice(q, z + 1));
        for (; q <= z; q++) { got[q] = b.slice(hi[q][0] - a, hi[q][0] - a + hi[q][1]); C?.put(key(q), new Response(got[q])).catch(() => {}); } q--;
      }
      const big = []; for (let q = l; q < B; q++) { const d = await inflate(got[q]); if (d.length !== bytes(at(r.e.w, q), at(r.e.h, q))) throw new Error('cooked: not a level'); big.push(d); } put.push([r, l, big]);
    } catch (e) { r.busy = false; r.due = 0; r.fails = (r.fails || 0) + 1; if (r.fails > 2) r.broken = true; stat.error = String(e.message || e); } finally { asked--; }
  }

  // ---- the code's own sheet
  let D = null, drawing = false;
  async function own(r) {
    drawing = true; D ??= drawer(pack.id); const G = pack.group(r.name); const p = await D.draw(r.name).catch((e) => { stat.error = `own: ${e.message}`; return null; });
    if (!p) { for (const q of G) q.noOwn = true; drawing = false; return; } hand = { G, p, r };
  }
  let hand = null;  // a drawn one waiting for a calm moment
  function near(now, standing) {
    if (hand) { const { G, p, r } = hand; if (!standing && !r.broken) { if (now - r.seen > 4000 || r.d > reach(r) * 3) { for (const b of Object.values(p)) b.close(); hand = null; drawing = false; } return false; }
      const more = Object.values(p).reduce((s, b) => s + b.width * b.height * 16 / 3, 0); if (G.some((q) => q.busy)) return false; if (room(more, now, r)) { for (const q of G) if (p[q.key]) pack.draw(renderer, q, p[q.key]); stat.own++; } else { for (const b of Object.values(p)) b.close(); for (const q of G) q.after = now + 15000; }   // (no room: perhaps later)
      hand = null; drawing = false; return true; }
    if (drawing || !D && globalThis.Worker === undefined) return false; const ok = (r) => !r.own && !r.noOwn && !(now < r.after) && !r.busy && pack.near(r.name) && r.w !== undefined && r.seen === round;
    const r = recs.filter((r) => ok(r) && (r.broken || standing && r.d <= reach(r) && r.want === 0 && r.at === 0)).sort((a, b) => a.d - b.d || b.mid - a.mid)[0]; if (r) own(r); return false;
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let once = false, waiting = 0;
  const frame = fit.frame; fit.frame = function () {
    frame.call(this); if (dead || !camera) return; const now = performance.now(); let did = false;
    if (put.length) { const [r, l, big] = put.shift(); r.busy = false; r.due = 0; if (short(r, l) && !r.own) { if (big instanceof Uint8Array) pack.plain(renderer, r, l, big); else pack.put(renderer, r, l, big); stat.puts++; did = true; } }
    if (still && !waiting) {   // a page that draws only when something changes: on until all levels are there and the near ones are drawn
      const soon = !once || queue.length || i || put.length || asked || hand || now - stood < STAND * 2, later = drawing || stat.missing; if (soon || later) waiting = setTimeout(() => { waiting = 0; if (!dead) view.frame(); }, soon ? 33 : 500);
    }
    scan(now); while (queue.length && performance.now() - now < SLICE * 1.5) learn(queue.shift());
    if (i === 0) look(); while (i < items.length && (i % 8 || performance.now() - now < SLICE * 2)) weigh(items[i++]); if (i % 8 === 0 && i < items.length) { if (performance.now() - now < SLICE * 2) weigh(items[i++]); }
    if (i >= items.length) { once = true;
      i = 0; if (eye.distanceTo(had) > 0.03 || gaze.angleTo(hadWay) > 0.02) stood = now; had.copy(eye); hadWay.copy(gaze); plan(now); if (!did) did = near(now, now - stood > STAND);
    }
  };
  const gone = view.destroy; view.destroy = () => { dead = true; D?.stop(); gone(); };
  if (view.fit) globalThis.__cooked = { pack, stat, items, recs };
}
