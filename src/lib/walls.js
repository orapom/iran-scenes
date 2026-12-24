// Old walls from near: laid stone by stone, brick by brick, with mortar, plaster, broken tops and corners. README: walls/README.md.
//   const w = wall(ctx, 'rubble', { line: [[0, 0], [30, 0], [30, 12]], height: 3, thick: 1.1 });  scene.add(w);   // kinds: rubble, brick, mud
//   update(t, dt, camera): w.userData.update(t, dt, camera)      explore: solids: () => [w.userData.solid]
import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, Vector3, Vector4 } from 'three';
import { bodies, bodyDepth, bodyMaterial, pack, reliefs, STRIDE, trisOf } from './walls/body.js';
import { jointMap, sheet, sheetMaterial } from './walls/sheet.js';
import { farAt, farMap, farMaterial, farSheet, paint, stains } from './walls/far.js';
import { BAY, Bodies, cl, wave } from './walls/layout.js';
import { later } from './ready.js';
import { tufts, tuftMaterial } from './walls/tufts.js';
import { KINDS } from './walls/kinds.js';
export { KINDS };
export const meta = {
  id: 'shared/walls', name: { fa: 'دیوار کهنه، سنگ به سنگ', en: 'Old wall, laid stone by stone' }, kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 8.1, d: 1.2, h: 3.1 }, sources: ['src/lib/walls/README.md', 'src/lib/walls/SOURCES.md'], budget: { tris: 700000 },
};
const LOOK = { rubble: { dirt: '#8b7a62', lichen: '#a39c8e', smear: '#a08f7a', damp: 0.55, grey: 0.94 }, brick: { dirt: '#4f4435', lichen: '#7d7666', smear: '#a39a86', damp: 0.62 }, mud: { dirt: '#6f5c43', lichen: '#8d7d66', smear: '#a59373', damp: 0.36, grey: 0.9 } };

// a line of points as something one can walk along: at(s) -> [x, z, nx, nz]
function track(P, open = true) {
  const S = [0], N = []; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const nn = (i) => { const a = P[i], b = P[i + 1], l = S[i + 1] - S[i]; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }; for (let i = 0; i < P.length; i++) { const a = nn(Math.max(0, i - 1)), b = nn(Math.min(P.length - 2, i)), l = Math.hypot(a[0] + b[0], a[1] + b[1]); N.push([(a[0] + b[0]) / l, (a[1] + b[1]) / l]); }
  return { len: S[S.length - 1], N, at: (s) => { let i = 0; while (i < P.length - 2 && s > S[i + 1]) i++; const t = (s - S[i]) / (S[i + 1] - S[i]), k = cl(t), nx = N[i][0] + (N[i + 1][0] - N[i][0]) * k, nz = N[i][1] + (N[i + 1][1] - N[i][1]) * k, l = Math.hypot(nx, nz); return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t, nx / l, nz / l]; } };
}
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
// All walls of a scene share 3 ms of work a frame (forty of them once took forty times that): the one whose waiting bay is nearest has it; it is
// found out in one round of updates and works in the next (a round ends when a wall comes by again). A wall with `ms` of its own keeps to that.
const LINES = new WeakMap(), alone = {};
export function turnOf(renderer) {
  const key = renderer ?? alone; if (LINES.has(key)) return LINES.get(key);
  let seen = new Set(), given = false, lead = null, next = null, nd = Infinity;
  const share = (me, d) => {
    if (seen.has(me)) { seen = new Set(); lead = next; next = null; nd = Infinity; given = false; } seen.add(me);
    if (d < nd) { nd = d; next = me; } if (!(d < Infinity) || given || (lead && lead !== me)) return 0; given = true; return 3;
  };
  LINES.set(key, share); return share;
}
export function wall(ctx, name, o = {}) {
  const look = { ...LOOK[name], ...o.look }, seed = o.seed ?? 1, thick = o.thick ?? 1, line = o.line || [[0, 0], [8, 0]], phone = o.phone ?? (typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 500);
  const H = typeof o.height === 'function' ? o.height : Array.isArray(o.height) ? (s) => { const h = o.height; if (s <= h[0][0]) return h[0][1]; for (let i = 1; i < h.length; i++) if (s <= h[i][0]) return h[i - 1][1] + (h[i][1] - h[i - 1][1]) * (s - h[i - 1][0]) / (h[i][0] - h[i - 1][0]); return h[h.length - 1][1]; } : (s) => (o.height ?? 3) - (o.broken ?? 0.5) * cl(0.35 + 0.9 * wave(seed + 90, s / 3.3, 0.5, 4)) , ground = o.ground || (() => 0), base = o.at || [0, 0, 0];
  const root = new Group(); root.position.set(...base); root.name = 'wall-' + name;
  const st = { uniforms: { uRelief: { value: reliefs() }, uDirt: { value: new Color(look.dirt) }, uLichen: { value: new Color(look.lichen) }, uSmear: { value: new Color(look.smear) }, uFine: { value: o.fine ?? 1 }, uGrey: { value: look.grey ?? 1 }, uDamp: { value: look.damp } } };
  // the line is cut into faces at its sharp corners; the back runs the other way
  const cuts = [0]; for (let i = 1; i < line.length - 1; i++) { const a = [line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]], b = [line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]]; if (Math.abs(Math.atan2(cross(a, b), a[0] * b[0] + a[1] * b[1])) > 0.45) cuts.push(i); } cuts.push(line.length - 1);
  const whole = track(line), miter = whole.N.map((n, i) => { const j = Math.min(line.length - 2, i), dx = line[j + 1][0] - line[j][0], dz = line[j + 1][1] - line[j][1], l = Math.hypot(dx, dz), c = Math.max(0.35, n[0] * -dz / l + n[1] * dx / l); return [line[i][0] - n[0] * thick / c, line[i][1] - n[1] * thick / c]; });
  const along = [0]; for (let i = 1; i < line.length; i++) along.push(along[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const faces = [], add = (P, from, to, wide, ends, k) => { const t = track(P); if (t.len < 0.15) return; const f = { nr: o.main === faces.length ? 0 : faces.length || (o.main ? 99 : 0), len: t.len, bay: t.len / Math.max(1, Math.round(t.len / BAY)), at: t.at, seed: seed * 101 + k * 13, wide, ends, water: k === 0 ? o.water : null, top: (s) => H(from + (to - from) * cl(s / t.len)), foot: (s) => { const p = t.at(cl(s, 0, t.len)); return ground(p[0] + base[0], p[1] + base[2]) - base[1]; } };
    let lo = 1e9, hi = -1e9; for (let s = 0; s <= f.len; s += 0.25) { lo = Math.min(lo, f.foot(s)); hi = Math.max(hi, f.top(s)); } f.low = lo - (o.sink ?? 0.12); f.high = hi; faces.push(f); };
  for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i], b = cuts[i + 1], turn = (k) => (k === 0 || k === line.length - 1 ? 'corner' : 'corner'); add(line.slice(a, b + 1), along[a], along[b], thick, [turn(a), turn(b)], faces.length); if (o.back !== false) add(miter.slice(a, b + 1).reverse(), along[b], along[a], 0, ['corner', 'corner'], faces.length); }
  if (o.ends !== false) { const n = line.length - 1; add([miter[0], line[0]], 0, 0, 0, ['corner', 'corner'], faces.length); add([line[n], miter[n]], along[n], along[n], 0, ['corner', 'corner'], faces.length); }
  // all faces of one wall share their course lines, so that corners bond
  const low = Math.min(...faces.map((f) => f.low)), high = Math.max(...faces.map((f) => f.high)); faces.forEach((f) => { f.low = low; f.high = high; });
  const depth = bodyDepth(st), grass = tuftMaterial(), bays = [], near = o.near ?? 7, mid = o.mid ?? 24; let made = 0, tris = 0;
  const kindOf = KINDS[name]; let shared = null;
  for (const f of faces) {
    const kind = kindOf(f, o); f.kind = kind; f.stain = stains(f, kind);
    if (shared) f.lines = shared; else { kind.lay(1e6, new Bodies(4)); shared = f.lines || null; }
    const n = Math.round(f.len / f.bay); f.map = farMap(n, high - low); const mat = farMaterial(st, f.map.tex);
    for (let i = 0; i < n; i++) {
      const a = i * f.bay, b = a + f.bay, at = farAt(f.map, f, i, low), p = f.at((a + b) / 2);
      const B = { f, i, a, b, at, c: new Vector3(p[0], (low + high) / 2, p[1]), r: Math.hypot(b - a, high - low) / 2 + 0.3, level: 'far', k: bays.length, painted: false }; bays.push(B);
    }
    f.bays = bays.slice(-n); f.far = new Mesh(farSheet(f, f.map, f.bays), mat); f.far.castShadow = f.far.receiveShadow = true; root.add(f.far);
  }
  const core = (f, s, d) => f.top(s) - f.kind.topDrop + 0.05 * wave(f.seed + 41, s * 1.7, d * 1.7);   // the top of the core, under the stones that lie on it
  function crest(f, a, b) {                                                    // the core seen from above, between the stones that lie on it
    if (!f.wide) return null; const nx = Math.ceil((b - a) / 0.2), nz = Math.ceil(f.wide / 0.2), P = [], Q = [], L = [], C = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const s = a + (b - a) * i / nx, d = f.wide * j / nz, y = core(f, s, d), [x, z, nX, nZ] = f.at(s), e = j ? d : -f.kind.bed.z(s, y); P.push(x - nX * e, y, z - nZ * e); Q.push(0, 1, 0); L.push(s, y, -e, Math.atan2(nX, nZ)); C.push(...f.kind.bed.col(s, y), 1); if (i && j) { const k = j * (nx + 1) + i; I.push(k - nx - 2, k - nx - 1, k, k - nx - 2, k, k - 1); } }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(Q, 3)); g.setAttribute('aL', new Float32BufferAttribute(L, 4)); g.setAttribute('aC', new Float32BufferAttribute(C, 4)); g.setIndex(I); return g;
  }
  // the bodies of a bay; `round`: with those of its neighbours that reach over the joint (for the painted sheet and the joint map)
  const laid = new Map(), lay = (B) => { let L = laid.get(B); if (!L) { L = new Bodies(500); B.f.kind.lay(B.i, L); laid.set(B, L); if (laid.size > 12) laid.delete(laid.keys().next().value); } return L; };
  function round(B) { const L = lay(B), G = new Bodies(L.n + 80); G.a.set(L.a.subarray(0, L.n * STRIDE)); G.n = L.n; for (const d of [-1, 1]) { const O = bays[B.k + d]; if (!O || O.f !== B.f) continue; const M = lay(O); for (let i = 0; i < M.n; i++) { const s = M.a[i * STRIDE + 30]; if (s > B.a - 0.7 && s < B.b + 0.7) G.add(M.a, i); } } return G; }
  function* build(B) {                                                          // the bay's bodies and sheets; the far picture comes from the same list
    const f = B.f, k = f.kind, L = lay(B), G = round(B); yield; if (!B.painted) { yield* paint(f.map, f, k, B.i, G.a, G.n, f.stain); B.painted = true; }
    B.buffer = pack(L.a, L.n); B.n = L.n; B.joint = yield* jointMap(G.a, G.n, B.a - 0.05, B.b + 0.05, low, high + 0.05, k.cracks(B.a - 0.3, B.b + 0.3)); const set = new Group(); B.meshes = {}; B.own = { uStain: { value: f.map.tex }, uStainAt: { value: new Vector4(...B.at) }, uJoint: { value: B.joint.tex }, uJointAt: { value: new Vector4(...B.joint.at) } }; B.mats = {};
    B.sheets = []; B.light = false; const put = (g, t, s) => { if (!g) return; const e = new Mesh(g, t ? matOf(B, t, s) : grass); if (t) B.sheets.push([e, t, s]); e.castShadow = e.receiveShadow = true; set.add(e); };
    const step = phone ? 0.09 : k.fineBed || 0.05; put(yield* sheet(f, B.a, B.b, low, high, { step, inside: (s, y) => core(f, s, 0) - y, z: k.bed.z, col: k.bed.col, flush: k.bed.flush }), 'bed', k.bed.skin); put(crest(f, B.a, B.b), 'bed', k.bed.skin);
    for (const c of k.coats) put(yield* sheet(f, B.a, B.b, low, high, phone ? { ...c, step: c.step * 1.6 } : c), 'coat', c.skin); if (k.plants && o.plants !== 0) put(tufts(f, k.plants(B.i, o.plants ?? 1))); B.set = set; root.add(set); set.visible = false; made++;
  }
  const matOf = (B, t, s, light = false) => (B.mats[t + s + light] ||= sheetMaterial(st, B.own, t, s, light));
  function body(B, l) { if (!B.meshes[l]) { const g = bodies(B.buffer, l); g.boundingSphere.set(B.c, B.r + 0.6); g.boundingBox = B.set.children[0].geometry.boundingBox || (B.set.children[0].geometry.computeBoundingBox(), B.set.children[0].geometry.boundingBox); const m = new Mesh(g, l === 'near' ? B.mats.body ||= bodyMaterial(st, B.own) : B.mats.light ||= bodyMaterial(st, B.own, true)); m.customDepthMaterial = depth; m.castShadow = !!o.shadows; m.receiveShadow = true; B.set.add(m); B.meshes[l] = m; } return B.meshes[l]; }
  // the work is done in slices: `ms` a frame, one bay after another, the nearest first
  let job = null; const done = (g) => { while (!g.next().done); };
  function* picture(B) { const L = round(B); yield; yield* paint(B.f.map, B.f, B.f.kind, B.i, L.a, L.n, B.f.stain); B.painted = true; }
  function drop(B) { if (!B.set) return; root.remove(B.set); B.set.traverse((e) => e.geometry?.dispose()); B.joint.tex.dispose(); for (const m in B.mats) B.mats[m].dispose(); B.set = B.buffer = B.joint = B.meshes = null; }
  function show(B, level) { if ((B.level === 'far') !== (level === 'far')) { const x = B.f.far.geometry.index; for (let i = 0; i < B.idx.length; i++) x.array[B.from + i] = level === 'far' ? B.idx[i] : 0; x.needsUpdate = true; } B.level = level; if (B.set) { B.set.visible = level !== 'far'; if (level !== 'far') { body(B, level); for (const l in B.meshes) B.meshes[l].visible = l === level; const light = level !== 'near'; if (B.light !== light) { B.light = light; for (const [e, t, s] of B.sheets) e.material = matOf(B, t, s, light); } } } }
  const local = new Vector3(), dist = (B) => { const f = B.f, m = (B.a + B.b) / 2, p = f.at(m), dx = local.x - p[0], dz = local.z - p[1], n = dx * p[2] + dz * p[3], t = Math.max(0, Math.abs(dx * p[3] - dz * p[2]) - (B.b - B.a) / 2), y = Math.max(0, local.y - high, low - local.y); return { d: Math.hypot(n, t, y), front: n > -0.3 || f.wide > 0 && local.y > high - 1 }; };
  let first = true, arrived; const awaited = new Set(), ready = new Promise((r) => { arrived = r; }); if (!o.still && typeof performance !== 'undefined') later(ready, 'wall');   // what stands within 10 m of the first view is asked for at once and waited for
  const share = turnOf(ctx?.renderer), me = {};
  const update = (t, dt, camera) => {
    root.updateWorldMatrix(true, false); local.copy(camera.position); if (camera.parent) camera.getWorldPosition(local); root.worldToLocal(local); const scale = o.reach ?? 1, order = [], t0 = performance.now(); let busy = null;
    for (const B of bays) { const q = dist(B); B.d = q.d; B.want = !q.front ? 'far' : q.d < near * scale ? (phone ? 'mid' : 'near') : q.d < mid * scale ? (q.d < 13 ? 'mid' : 'low') : 'far'; order.push(B); } order.sort((a, b) => a.d - b.d);
    for (const B of order) {
      if (B.want !== 'far' && !B.set) { if (o.still) { done(build(B)); show(B, B.want); } else busy ||= B; } else if (B.want !== B.level && (B.set || B.want === 'far')) { const edge = B.level !== 'far' && B.want === 'far' && B.d < mid * scale * 1.06 && B.d >= mid * scale; if (!edge) show(B, B.want); }
      if (B.set && B.d > mid * scale * 1.3 + 4) drop(B);
    }
    if (o.still) for (const B of order) { if (!B.painted) done(picture(B)); }
    else {
      if (first) for (const B of order) if (B.want !== 'far' && B.d < 10) awaited.add(B);
      busy ||= order.find((B) => !B.painted); if (!job && busy) job = { B: busy, g: busy.want !== 'far' ? build(busy) : picture(busy) };
      const ms = o.ms ?? share(me, job ? job.B.d : Infinity);
      while (job && performance.now() - t0 < (awaited.size ? Math.max(ms, 12) : ms)) if (job.g.next().done) { const B = job.B; if (B.set) show(B, B.want); awaited.delete(B); job = null; if (!awaited.size) arrived(); }
      if (!awaited.size) arrived();
    }
    first = false; tris = 0; for (const B of bays) if (B.level !== 'far') tris += B.n * trisOf(B.level);
  };
  const solid = new Mesh(solidOf(faces, low), new MeshBasicMaterial({ visible: false })); solid.name = 'wall-solid';   // never drawn (its material is off), but there for explore mode
  root.add(solid);
  root.userData = { update, ready, solid, faces, bays, dispose: () => { bays.forEach((B) => { drop(B); }); faces.forEach((f) => { f.far.geometry.dispose(); f.far.material.dispose(); }); faces.forEach((f) => f.map.tex.dispose()); }, info: () => ({ bays: bays.length, made, tris, bodies: bays.reduce((a, B) => a + (B.n || 0), 0), painted: bays.filter((B) => B.painted).length }) };
  return root;
}
function solidOf(faces, low) { const P = [], I = []; for (const f of faces) { const n = Math.max(1, Math.round(f.len / 0.5)), b = P.length / 3; for (let i = 0; i <= n; i++) { const s = f.len * i / n, [x, z] = f.at(s); P.push(x, low, z, x, f.top(s), z); if (i) { const k = b + i * 2; I.push(k - 2, k, k + 1, k - 2, k + 1, k - 1); } } } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
export function build(ctx) { const w = wall(ctx, 'rubble', { line: [[-4, 0], [4, 0]], height: 3, thick: 1.1, still: true }), c = { position: new Vector3(0, 1.6, 4) }; w.userData.update(0, 0, c); return w; }
