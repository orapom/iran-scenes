// Things set up many times (stones, tufts, crowns) drawn cell by cell: the copies of the cells in sight are laid one after another into the buffers of a few meshes of our own, one for each level of
// detail, and only when the eye has turned or moved out of what was laid down last. The set itself (an InstancedMesh of the scene) stays as it was made, for the walk, the rays and its own part.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, Sphere, Vector3 } from 'three';
import { ask } from './jobs.js';

const ball = new Sphere(), M = new Matrix4(), v = new Vector3(), AWAY = 0.8, SPARE = 1.5, MIXED = 100;   // (AWAY: a level is laid down a little before it is allowed; SPARE: how many times too much may lie there)
const scaleOf = (A, o) => Math.sqrt(Math.max(A[o] ** 2 + A[o + 1] ** 2 + A[o + 2] ** 2, A[o + 4] ** 2 + A[o + 5] ** 2 + A[o + 6] ** 2, A[o + 8] ** 2 + A[o + 9] ** 2 + A[o + 10] ** 2));
const tris = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;

// mats, cols: 16 and 3 numbers a copy. cells: [{ a: first copy, n, x, y, z, r, s: its largest copy's scale }], in the world. shapes: [{ g, size }]: a level serves where `size` metres (at scale 1) are less than a pixel (the first: 0)
// least: what is smaller than that (metres at scale 1) is not drawn at all once it is under a pixel
export class SetView {
  constructor({ like, mats, cols, cells, shapes, least = 0, root }) {
    Object.assign(this, { like, mats, cols, cells, shapes, least, root, dirty: true, tris: 0, laid: new Int8Array(cells.length).fill(-1), need: new Int8Array(cells.length), wait: 0, eye: new Vector3(), dir: new Vector3(), shaded: false, tiny: 1, px: 0, slack: new Float32Array(cells.length), cost: new Float64Array(cells.length), lv: null, sc: null, still: [], edits: 0, mask: 0, seenEdits: 0, rtris: 0, of: null, stands: -1, knows: -1, uses: false, ons: 0, ready: -1, cone: null, ball: null, wide: 0 });
    this.views = shapes.map(() => null); this.weights = shapes.map((s) => tris(s.g));
  }
  levels(shapes) { this.shapes = shapes; this.views.length = shapes.length; for (let l = 1; l < shapes.length; l++) this.views[l] ??= null; this.weights = shapes.map((s) => tris(s.g)); this.dirty = true; this.wait = 0; }
  // all copies laid out anew (./patches.js): sc, their sizes
  anew(mats, cols, cells, sc) { const n = cells.length; Object.assign(this, { mats, cols, cells, sc, lv: this.lv?.length === sc.length ? this.lv : new Int8Array(sc.length), laid: new Int8Array(n).fill(-1), need: new Int8Array(n), slack: new Float32Array(n), cost: new Float64Array(n), hid: null, hidRun: null, box: [], dirty: true, wait: 0, cone: null, turn: (this.turn || 0) + 1 }); this.edits++; }
  changed(i) { this.edits++; if (this.hid) this.hid[i] = 0; this.dirty = true; this.laid[i] = -2; if (!this.sc) return; const { a, n } = this.cells[i], A = this.mats; for (let j = a, o = a * 16; j < a + n; j++, o += 16) this.sc[j] = scaleOf(A, o); }   // (a cell planted anew: laid down with the next ones, a few pictures later)
  // the sizes of the copies, worked out when they are first asked for
  sizes() { if (this.sc) return this.sc; const { mats: A } = this, n = A.length / 16, r = (this.sc = new Float32Array(n)); this.lv = new Int8Array(n); for (let i = 0, o = 0; i < n; i++, o += 16) r[i] = scaleOf(A, o); return r; }
  // a cell that reaches from the visitor's feet to 30 m off: each copy at the level of its own distance. How far the eye may go before one of them would need more is kept (`slack`)
  mix(i, S, count, cone = null) {
    const sc = this.sizes(), c = this.cells[i], { mats: A, shapes, lv, least } = this, L = shapes.length; let slack = 1e9, cost = 0;
    for (let j = c.a, o = j * 16 + 12; j < c.a + c.n; j++, o += 16) {
      if (cone && !this.near(o - 12, sc[j], cone)) { lv[j] = -1; this.cone = cone; continue; }
      const d = Math.sqrt((A[o] - S.eye.x) ** 2 + (A[o + 1] - S.eye.y) ** 2 + (A[o + 2] - S.eye.z) ** 2), e = S.px * Math.max(0, d - Math.max(2, d * (1 - AWAY))) / (sc[j] || 1e-9); let l = 0; while (l + 1 < L && shapes[l + 1].size < e) l++;
      if (l) slack = Math.min(slack, d - shapes[l].size * sc[j] / S.px); if (least && least < e * S.tiny) { slack = Math.min(slack, d - least * sc[j] / (S.px * S.tiny)); lv[j] = -1; continue; } lv[j] = l; count[l]++; cost += this.weights[l];
    }
    this.slack[i] = slack; this.cost[i] = cost;
  }
  // may a copy at o (its place in the numbers) stand in the picture before all is laid anew? (S.cone, ./index.js: the picture made wider, and `pad` metres for the steps taken meanwhile)
  near(o, s, C) { const A = this.mats, q = this.ball, x = A[o] * q.x + A[o + 4] * q.y + A[o + 8] * q.z + A[o + 12], y = A[o + 1] * q.x + A[o + 5] * q.y + A[o + 9] * q.z + A[o + 13], z = A[o + 2] * q.x + A[o + 6] * q.y + A[o + 10] * q.z + A[o + 14], r = -(this.wide * s + C.pad); for (const { normal: n, constant: k } of C.sides) if (n.x * x + n.y * y + n.z * z + k < r) return false; return true; }
  level(p, d, s = 1) { const e = p * d / s; if (this.least && this.least < e * this.tiny) return -1; let l = 0; while (l + 1 < this.shapes.length && this.shapes[l + 1].size < e) l++; return l; }
  settle(S) {
    if (S.rest?.on && !(S.shade && this.like.castShadow) && this.quiet(S)) { if (S.prep > 0 && this.ready !== S.rest.stand) { S.prep--; this.ready = S.rest.stand; this.move(S); } return this.rtris; } this.uses = false; return this.move(S);
  }
  move(S) {
    this.tiny = S.tiny;   // (left out only when under a pixel, on a phone as well: a row of battlements is many small things)
    const { cells, laid, need } = this, cast = S.shade && this.like.castShadow; let short = this.dirty && --this.wait <= 0, want = 0, have = 0; const gone = this.eye.distanceTo(S.eye), finer = S.px < this.px * 0.93;
    const old = this.cone ? this.cone.age(S) : 0; if (old > 1) short = true;   // (single copies were left out for a picture that looked elsewhere)
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]; let l = -1; if (c.on === false) { if (laid[i] >= 0) short = true; } else if (c.n) { ball.center.set(c.x, c.y, c.z); ball.radius = c.r; if (S.sight.intersectsSphere(ball) || (cast && S.shade.intersectsSphere(ball))) l = this.level(S.px, Math.max(0, Math.hypot(c.x - S.eye.x, c.y - S.eye.y, c.z - S.eye.z) - c.r), c.s); }
      need[i] = l; if (l >= 0) { want += laid[i] === MIXED ? Math.min(this.cost[i], c.n * this.weights[l]) : c.n * this.weights[l]; if (laid[i] === -1 || (laid[i] === MIXED ? gone > this.slack[i] || (finer && S.px < this.px * 0.8) : laid[i] > l)) short = true; } if (laid[i] >= 0) have += laid[i] === MIXED ? this.cost[i] : c.n * this.weights[laid[i]];
    }
    // (too much lies there: one set a picture is laid anew, and only if the eye has gone on or turned since, or it was laid for the shadows as well)
    if (short || (old && S.turns > 0 && S.turns--) || (this.shaded && !S.shade && S.cone && S.turns > 0 && S.turns--) || (have > want * SPARE + 5000 && S.free > 0 && ((this.shaded && !S.shade) || this.eye.distanceToSquared(S.eye) > 9 || this.dir.dot(S.dir) < 0.95))) { if (!short) S.free--; this.lay(S); have = this.tris; this.eye.copy(S.eye); this.dir.copy(S.dir); this.shaded = !!cast; } return want ? have : 0;
  }
  // what is in sight now and a little round it
  lay(S) {
    const { cells, laid, need, shapes } = this, cast = S.shade && this.like.castShadow, count = shapes.map(() => 0), at = shapes.map(() => 0), cone = cast ? null : S.cone; this.cone = null; if (cone && !this.ball) { const g = shapes[0].g; if (!g.boundingSphere) g.computeBoundingSphere(); this.ball = g.boundingSphere.center; this.wide = g.boundingSphere.radius * 1.15; } this.tris = 0; this.dirty = false; this.wait = 8; this.px = S.px;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]; let l = -1; if (c.n && c.on !== false) { ball.center.set(c.x, c.y, c.z); ball.radius = c.r + 1; if (need[i] >= 0 || S.wide.intersectsSphere(ball) || (cast && S.shade.intersectsSphere(ball))) { l = this.level(S.px, Math.max(0, Math.hypot(c.x - S.eye.x, c.y - S.eye.y, c.z - S.eye.z) - c.r) * AWAY, c.s); if (l < 0 && need[i] >= 0) l = need[i];
        if (l >= 0 && cone && c.n > 3 && c.n * this.weights[l] > 200 && !cone.holds(c)) { laid[i] = MIXED; this.mix(i, S, count, cone); this.tris += this.cost[i]; continue; }
        if (l >= 0 && l < shapes.length - 1 && c.n > 3 && this.level(S.px, (Math.hypot(c.x - S.eye.x, c.y - S.eye.y, c.z - S.eye.z) + c.r) * AWAY, c.s * 0.5) !== l) { laid[i] = MIXED; this.mix(i, S, count); this.tris += this.cost[i]; continue; } } }
      laid[i] = l; if (l >= 0) { count[l] += c.n; this.tris += c.n * this.weights[l]; }
    }
    const up = shapes.map((_, l) => l); for (let l = shapes.length - 1; l > 0; l--) if (count[l] && count[l] * (this.weights[l - 1] - this.weights[l]) < 1500) { count[l - 1] += count[l]; count[l] = 0; up[l] = l - 1; }   // (a few copies go with the next finer ones: a draw costs more than they save)
    for (let l = 1; l < up.length; l++) up[l] = up[up[l]];
    const O = shapes.map((_, l) => (count[l] ? this.room(l, count[l]) : null)), { mats: X, cols: Y, lv } = this, put = (q, a, n) => { const l = up[q], o = O[l], k = at[l]; o.instanceMatrix.array.set(X.subarray(a * 16, (a + n) * 16), k * 16); if (o.instanceColor) o.instanceColor.array.set(Y.subarray(a * 3, (a + n) * 3), k * 3); at[l] += n; };
    for (let i = 0; i < cells.length; i++) {
      const l = laid[i]; if (l < 0) continue; let { a, n } = cells[i]; if (l !== MIXED) { while (i + 1 < cells.length && laid[i + 1] === l && cells[i + 1].a === a + n) n += cells[++i].n; put(l, a, n); continue; }
      for (let j = a; j < a + n;) { const q = lv[j]; let e = j + 1; while (e < a + n && lv[e] === q) e++; if (q >= 0) put(q, j, e - j); j = e; }
    }
    for (let l = 0; l < shapes.length; l++) {
      const o = O[l], k = at[l]; if (!o) { if (this.views[l]) this.views[l].count = 0; continue; }
      o.count = k; for (const [t, s] of [[o.instanceMatrix, 16], [o.instanceColor, 3]]) if (t) { t.clearUpdateRanges(); t.addUpdateRange(0, k * s); t.needsUpdate = true; }
    }
  }
  // the eye stands still (./rest.js): exactly the copies that stand in the picture, in buffers of their own. What one moves with (above) is made ready in the pictures after that, a set at a time, and kept
  quiet(S) {
    const R = S.rest, { cells } = this; let ons = 0; for (let i = 0; i < cells.length; i++) if (cells[i].on !== false) ons = (Math.imul(ons, 31) + i + 1) | 0;
    if (this.stands !== R.stand || this.knows !== R.id || this.ons !== ons || this.edits !== this.seenEdits || this.of !== this.shapes) {
      if (R.free > 0) { R.free--; this.layStill(S); this.stands = R.stand; this.knows = R.id; this.ons = ons; this.seenEdits = this.edits; this.of = this.shapes; } else if (this.stands !== R.stand || this.ons !== ons || this.edits !== this.seenEdits) return false; }
    if (this.mask && this.mask !== R.mask && this.knows !== R.id) return false;   // (what hid some of it has gone)
    this.uses = true; return true;
  }
  layStill(S) {
    const { cells, shapes, least, mats: A, cols: Y } = this, sc = this.sizes(), R = S.rest, hid = this.hidAt === R.mask ? this.hid : null, L = shapes.length, g = shapes[0].g; if (!g.boundingSphere) g.computeBoundingSphere(); const { center: q, radius } = g.boundingSphere, count = shapes.map(() => 0), take = []; this.mask = 0;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]; if (!c.n || c.on === false ) continue; if (hid && hid[i]) { this.mask = R.mask; continue; } ball.center.set(c.x, c.y, c.z); ball.radius = c.r + 0.5; if (!R.frame.intersectsSphere(ball)) continue;
      for (let j = c.a, o = j * 16; j < c.a + c.n; j++, o += 16) {
        const s = sc[j]; if (!s) continue; const x = A[o + 12], y = A[o + 13], z = A[o + 14]; ball.center.set(A[o] * q.x + A[o + 4] * q.y + A[o + 8] * q.z + x, A[o + 1] * q.x + A[o + 5] * q.y + A[o + 9] * q.z + y, A[o + 2] * q.x + A[o + 6] * q.y + A[o + 10] * q.z + z); ball.radius = radius * s * 1.15 + 0.25; if (!R.frame.intersectsSphere(ball)) continue;
        const d = Math.sqrt((x - S.eye.x) ** 2 + (y - S.eye.y) ** 2 + (z - S.eye.z) ** 2), e = S.px * Math.max(0, d - Math.max(2, d * (1 - AWAY))) / s; if (least && least < e * S.tiny) continue; let l = 0; while (l + 1 < L && shapes[l + 1].size < e) l++; count[l]++; take.push(j, l);
      }
    }
    const up = shapes.map((_, l) => l); for (let l = L - 1; l > 0; l--) if (count[l] && count[l] * (this.weights[l - 1] - this.weights[l]) < 1500) { count[l - 1] += count[l]; count[l] = 0; up[l] = l - 1; } for (let l = 1; l < L; l++) up[l] = up[up[l]];
    const at = shapes.map(() => 0), O = shapes.map((_, l) => (count[l] ? this.room(l, count[l], this.still) : null)); this.rtris = 0;
    for (let t = 0; t < take.length; t += 2) { const j = take[t], l = up[take[t + 1]], o = O[l], k = at[l]++; o.instanceMatrix.array.set(A.subarray(j * 16, j * 16 + 16), k * 16); if (o.instanceColor) o.instanceColor.array.set(Y.subarray(j * 3, j * 3 + 3), k * 3); }
    this.still.length = L; for (let l = 0; l < L; l++) { const o = O[l], k = at[l]; if (!o) { if (this.still[l]) this.still[l].count = 0; continue; } o.count = k; this.rtris += k * this.weights[l]; for (const [t, s] of [[o.instanceMatrix, 16], [o.instanceColor, 3]]) if (t) { t.clearUpdateRanges(); t.addUpdateRange(0, k * s); t.needsUpdate = true; } }
  }
  // the boxes of the cells in sight, for ./rest.js
  boxes(list, frame) {
    const { cells, mats: A } = this, sc = this.sizes(), g = this.shapes[0].g, r = g.boundingSphere ? g.boundingSphere.center.length() + g.boundingSphere.radius : 0; if (!r) return; this.box ??= [];
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]; if (!c.n || c.on === false || c.n * this.weights[0] < 150) continue; ball.center.set(c.x, c.y, c.z); ball.radius = c.r; if (!frame.intersectsSphere(ball)) continue; let b = this.box[i];
      if (!b || b.e !== this.edits) { b = this.box[i] = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; b.e = this.edits; for (let j = c.a, o = j * 16 + 12; j < c.a + c.n; j++, o += 16) { const s = sc[j] * r * 1.1; if (s) for (let k = 0; k < 3; k++) { const x = A[o + k]; if (x - s < b[k]) b[k] = x - s; if (x + s > b[k + 3]) b[k + 3] = x + s; } } }
      list.push({ view: this, i, turn: this.turn, box: b, q: null, hid: false });
    }
  }
  room(l, n, views = this.views) {
    let o = views[l]; if (o && o.instanceMatrix.count >= n) return o; if (o) { this.root.remove(o); o.dispose(); }
    const total = this.mats.length / 16, cap = Math.min(total, views === this.still ? n + 16 : Math.ceil(n * 1.4) + 8), L = this.like; o = new InstancedMesh(this.shapes[l].g, L.material, 0); o.instanceMatrix = new InstancedBufferAttribute(new Float32Array(cap * 16), 16).setUsage(DynamicDrawUsage); if (this.cols) o.instanceColor = new InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(DynamicDrawUsage);
    o.name = L.name; o.userData.noCollide = o.userData.far = true; o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; o.castShadow = L.castShadow; o.receiveShadow = L.receiveShadow; o.renderOrder = L.renderOrder; if (L.customDepthMaterial) o.customDepthMaterial = L.customDepthMaterial;
    this.root.add(o); views[l] = o; return o;
  }
  show(on) { for (const o of on && this.uses ? this.still : on ? this.views : [...this.views, ...this.still]) if (o) { o.visible = on && o.count > 0; if (on) { o.layers.mask = this.like.layers.mask; if (o.material !== this.like.material) o.material = this.like.material; } } }
  gone() { for (const o of [...this.views, ...this.still]) if (o) { this.root.remove(o); o.dispose(); } for (const s of this.shapes.slice(1)) { for (const k of Object.keys(s.g.attributes)) if (s.g.attributes[k] === this.shapes[0].g.attributes[k]) s.g.deleteAttribute(k); s.g.dispose(); } }   // (what a level shares with the shape itself stays)
}

const READY = new WeakMap();   // made before the scene stood (./ahead.js), taken once
export const prepareShape = (g, soft) => { const p = makeShapes(g, soft).then((S) => { if (READY.get(g) === p) READY.set(g, S); return S; }); READY.set(g, p); return p; };
// levels of one small shape, its sizes at scale 1. soft: how much more than other things grass may be simplified (what it covers stays the same). -> [{ g, size }]
export function shapesOf(g, soft = 1) { const S = READY.get(g); READY.delete(g); return S || makeShapes(g, soft); }   // (ready: at once; else a promise)
async function makeShapes(g, soft) {
  const out = [{ g, size: 0 }]; if (tris(g) < 16) return out;
  if (g.userData.lighter) return [...out, ...g.userData.lighter()];   // (its own maker knows best how)
  if (g.attributes.uv && g.attributes.aT) {      // (a crown of cards with a twig on each)
    const T = {}; for (const [k, a] of Object.entries(g.attributes)) T[k] = [a.array, a.itemSize]; if (!g.index || !(T.position[0] instanceof Float32Array)) return out;
    const r = await ask('thinCards', { A: T, I: g.index.array, ks: [1, 2, 4] }); let last = tris(g);
    for (const t of r?.list || []) { const m = t.index.length / 3; if (m > last * 0.8) continue; const q = new BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) q.setAttribute(k, k === 'position' ? new BufferAttribute(t.position, 3) : a); q.setIndex(new BufferAttribute(t.index, 1)); out.push({ g: q, size: t.size }); last = m; } return out; }
  if (g.attributes.aT) {
    const T = g.attributes, r = [T.position, T.normal, T.aT].every((a) => a?.array instanceof Float32Array && !a.isInterleavedBufferAttribute) ? await ask('thinBlades', { pos: T.position.array, nor: T.normal.array, aT: T.aT.array, I: g.index ? g.index.array : null, ks: [1, 2, 4, 8] }) : null; let last = tris(g);
    for (const [i, t] of (r?.list || []).entries()) { const k = 1 << i, n = t.aT.length / 3; if (n < 4 || n > last * 0.75) continue; const q = new BufferGeometry(); for (const [name, a, s] of [['position', t.pos, 3], ['normal', t.nor, 3], ['aT', t.aT, 1]]) q.setAttribute(name, new BufferAttribute(a, s)); out.push({ g: q, size: Math.max(t.bend, k > 1 ? t.wide * k : 0) / soft }); last = n; } return out; }
  if (!g.boundingBox) g.computeBoundingBox(); const e = g.boundingBox.getSize(v).length(), A = {}; for (const [k, a] of Object.entries(g.attributes)) { if (!(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute) return out; A[k] = [a.array, a.itemSize]; }
  if (!g.attributes.uv && (!g.attributes.color || g.userData.stone) && tris(g) <= 700) {   // (stones, clods: edges drawn together, shrink.js; not where the corners carry a shade that runs out, as under the shrubs)
    const r = await ask('shrinkShape', { A, I: g.index ? g.index.array : null, parts: [0.5, 0.27, 0.14] }); let last = tris(g);
    for (const t of r?.list || []) { const n = t.index.length / 3; if (n > last * 0.75) continue; const q = new BufferGeometry(); for (const [k, [a, s]] of Object.entries(t.A)) q.setAttribute(k, new BufferAttribute(a, s)); q.setIndex(new BufferAttribute(t.index, 1)); out.push({ g: q, size: Math.max(t.stray * 1.2, e * 0.01) / soft }); last = n; }
    return out;
  }
  let last = tris(g); for (const f of [0.035, 0.08, 0.16, 0.3]) {
    const r = await ask('lightShape', { A, I: g.index ? g.index.array : null, c: e * f, keep: 0.7 * last / tris(g) }); if (!r) continue;
    const q = new BufferGeometry(); for (const [k, [a, s]] of Object.entries(r.A)) q.setAttribute(k, new BufferAttribute(a, s)); q.setIndex(new BufferAttribute(r.index, 1)); out.push({ g: q, size: e * f / soft }); last = r.index.length / 3; if (last < 12) break;
  }
  return out;
}

// an InstancedMesh of the scene, its copies sorted by cells of the ground, large and small ones apart (each size gives way at its own distance: one big stone does not hold a thousand pebbles in full)
export function setCells(m, root, soft) { const g = m.geometry, n = m.count, S = shapesOf(g, soft), go = (shapes) => (m.geometry !== g || m.count !== n ? null : spread(m, root, shapes)); return S.then ? S.then(go) : go(S); }
function spread(m, root, shapes, wish = 90) {
  const g = m.geometry, n = m.count, W = m.matrixWorld; if (!g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere, X = new Float32Array(n * 4); let big = 0, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < n; i++) { m.getMatrixAt(i, M); M.premultiply(W); const s = M.getMaxScaleOnAxis(); v.copy(bs.center).applyMatrix4(M); X[i * 4] = v.x; X[i * 4 + 1] = v.y; X[i * 4 + 2] = v.z; X[i * 4 + 3] = bs.radius * s; big = Math.max(big, s); if (s > 0) { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); } }
  const side = Math.max(4, Math.sqrt(Math.max(1, (x1 - x0) * (z1 - z0)) / Math.max(1, n / wish)), Math.max(x1 - x0, z1 - z0) / 60), nx = Math.floor((x1 - x0) / side) + 1, box = new Map();
  for (let i = 0; i < n; i++) { if (!X[i * 4 + 3]) continue; const a = Math.floor((X[i * 4] - x0) / side), b = Math.floor((X[i * 4 + 2] - z0) / side), k = (b * nx + (b & 1 ? nx - 1 - a : a)) * 4 + Math.min(3, Math.max(0, Math.floor(Math.log2(big / (X[i * 4 + 3] / bs.radius)) * 1.25))); if (!box.has(k)) box.set(k, []); box.get(k).push(i); }
  const mats = new Float32Array(n * 16), cols = m.instanceColor ? new Float32Array(n * 3) : null, cells = []; let a = 0;
  for (const k of [...box.keys()].sort((p, q) => p - q)) {
    const L = box.get(k), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of L) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], X[i * 4 + c]); hi[c] = Math.max(hi[c], X[i * 4 + c]); } const x = (lo[0] + hi[0]) / 2, y = (lo[1] + hi[1]) / 2, z = (lo[2] + hi[2]) / 2; let r = 0, s = 0;
    L.forEach((i, j) => { m.getMatrixAt(i, M); M.premultiply(W); M.toArray(mats, (a + j) * 16); if (cols) cols.set(m.instanceColor.array.subarray(i * 3, i * 3 + 3), (a + j) * 3); r = Math.max(r, Math.hypot(X[i * 4] - x, X[i * 4 + 1] - y, X[i * 4 + 2] - z) + X[i * 4 + 3]); s = Math.max(s, X[i * 4 + 3] / bs.radius); }); cells.push({ a, n: L.length, x, y, z, r, s }); a += L.length;
  }
  return new SetView({ like: m, mats, cols, cells, shapes, least: bs.radius * 1.6, root });
}
