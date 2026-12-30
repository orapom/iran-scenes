// What is outside the picture, or wholly behind something else, is not sent to the graphics card: for a whole scene, without its parts knowing. The picture stays the same (a faint point apart, now and then: ./cull/README.md).
//   import { withCull } from './lib/cull.js';   withCull(sceneDef, options)      a scene's definition, wrapped (src/view.js does it for the scenes in its list CULL)
//   import { culler } from './lib/cull.js';     const C = culler(scene, renderer, options); ... C.gone()       the same by hand, once the scene stands
// Three things three.js does not do by itself:
//   1. a merged mesh is asked about by the boxes it really fills (./cull/boxes.js), not by one ball round it;
//   2. while one stands and looks round, what stands behind walls is left out (./cull/ask.js asks the card);
//   3. for the shadow map and for mirrors all is there again: only the list of things for THIS picture is shorter.
// It is decided in scene.onBeforeRender, so for the very camera and the very state the picture is drawn with, and undone before the shadows are drawn. What moves is found out by itself. Options, dangers, figures and how to
// check a scene: ./cull/README.md. First made for the shrine of Alaeddin (frame-cull.js, sub-boxes.js, ask-cull.js there).
import { Box3, Frustum, Material, Matrix4, Object3D, Vector4 } from 'three';
import { now, ofCopies, ofPlaces, ofShape, placed } from './cull/boxes.js';
import { asker } from './cull/ask.js';

export const meta = { id: 'shared/cull', name: { fa: 'کنار گذاشتن آنچه دیده نمی‌شود', en: 'Leaving out what is not seen' }, kind: 'prop', place: 'shared', made: 'code' };

const PAD = 0.05, WIDE = 0.4, BIG = 8, FEW = 300, MANY = 40000, AGAIN = 4000, MS = 2, HOT = 4, QUICK = 3, REST = 60;
// metres round a wall; round what may stir (leaves, cloth, copies); metres across: smaller shapes have one box; triangles: likewise; copies: larger sets are left to three.js; copies: sets that change are gone through anew up to this;
// ms a picture for finding boxes; changes in quick succession: such a thing is let be for a while; the same: it counts as moving; until it has stood still for so many pictures
const M = new Matrix4(), F = new Frustum(), V = new Vector4(), NONE = Object3D.prototype.onBeforeRender, PLAIN = Material.prototype.onBeforeCompile;
const test = (w) => (!w ? () => false : typeof w === 'function' ? w : (L => (o) => L.has(o.name))(new Set(w)));

// options (all may be left out): skip, moves, leaves, wide: names of objects, or (object) => true; they hold for all below it.
//   skip: never left out    moves: moves in its shader or often: never left out, and nothing counts as hidden behind it    leaves: stirs or has holes: nothing counts as hidden behind it    wide: metres added round its boxes, { name: metres }
//   behind: false: only what is outside the picture is left out, the card is not asked    mirrors: false: what is drawn into a texture (a mirror's picture) is left to three.js
export function culler(scene, renderer, { skip, moves, leaves, wide = {}, behind = true, mirrors = true } = {}) {
  const isSkip = test(skip), isMoving = test(moves), isLeaves = test(leaves), ask = behind ? asker(renderer) : null, shapes = new WeakMap(), off = [], jobs = [], recs = new Set(), size = V.clone();
  let n = 0, fronts = 0, had = 0, kept = 0, dirty = 0, planted = -999, asks = false, layers = 1, dead = false;
  const C = { off: false, mirrors, ask, recs, jobs, dropped: 0, get left() { return off; } };   // off: true: everything as three.js does it, 'all': nothing left out, but in this file's order (to compare)

  const mats = (o, f) => (Array.isArray(o.material) ? o.material.some(f) : f(o.material));
  const holes = (m) => !m || m.transparent || !m.depthWrite || !m.colorWrite || m.alphaTest > 0 || m.alphaHash || m.alphaToCoverage || m.visible === false;
  function kind(q) {   // front: solid and still, so it can hide others; last: drawn after the card was asked, so that it does not count as standing in front
    const { o } = q, was = q.front; q.m = o.material; q.front = !q.loose && !q.leafy && !o.isSkinnedMesh && !o.isBatchedMesh && (o.frustumCulled || !mats(o, (m) => m?.isShaderMaterial || m?.onBeforeCompile !== PLAIN)) && !mats(o, holes); q.last = !q.front && !mats(o, (m) => !m?.depthWrite); if (was && !q.front) ask?.forget();
  }
  function known(o) {
    const q = { o, m: null, g: null, all: null, boxes: null, sets: null, at: new Float64Array(6), n: -1, v: -1, pv: -1, changes: 0, heat: 0, hot: 0, till: 0, shown: -9, job: false, never: false, loose: false, moves: false, leafy: false, front: false, last: false, pad: 0, fixed: null };
    for (let p = o; p; p = p.parent) { if (isSkip(p)) q.never = true; if (isMoving(p)) q.never = q.loose = q.moves = true; if (isLeaves(p) || p.userData.stirs) q.leafy = true; q.pad = Math.max(q.pad, wide[p.name] || 0); }
    if (!o.frustumCulled || o.isSkinnedMesh || o.isBatchedMesh || Object.keys(o.geometry.morphAttributes).length) q.never = true;
    recs.add(q); kind(q); return (o.__cull = q);
  }
  // ---- the boxes
  const held = (a) => { const d = a && Object.getOwnPropertyDescriptor(a, 'array'); return a?.isBufferAttribute && a.itemSize === 3 && !a.normalized && d && 'value' in d ? d.value : null; };   // (on phones the page's copy may have been let go: src/fit/arrays.js; it is not fetched back for this)
  function* boxesOf(q) {
    const { o } = q, g = o.geometry, e = o.matrixWorld.elements, p = g.attributes.position; if (!p) return null;
    if (!g.boundingBox) { if (!held(p) && Object.getOwnPropertyDescriptor(p, 'array')?.get) return null; g.computeBoundingBox(); yield; } const b = g.boundingBox; if (b.isEmpty() || !Number.isFinite(b.min.x + b.max.x)) return null;
    let L, more = 0, pad = PAD;   // (a ball its maker drew larger than it need be: things that leave their place)
    if (o.isInstancedMesh) {
      if (!o.count || o.count > MANY) return null; pad = WIDE; if (o.boundingSphere) { const t = Object.create(o, { boundingSphere: { value: null, writable: true } }); t.computeBoundingSphere(); more = o.boundingSphere.radius - t.boundingSphere.radius; } L = yield* ofCopies(o, b); if (!L.length) return null;
    } else {
      if (g.boundingSphere) more = g.boundingSphere.radius - b.min.distanceTo(b.max) / 2; L = shapes.get(g); if (L?.v !== p.version) L = null;
      if (!L) { const s = Math.hypot(e[0], e[1], e[2]), P = held(p), I = g.index ? (Object.getOwnPropertyDescriptor(g.index, 'array') || {}).value : null, tris = (g.index ? g.index.count : p.count) / 3; L = P && (I || !g.index) && tris > FEW && b.min.distanceTo(b.max) * s > BIG ? yield* ofShape(P, I, b, s) : [b]; if (!L.length) L = [b]; L.v = p.version; shapes.set(g, L); }
      if (o.castShadow === false && mats(o, (m) => m.side === 2 && m.alphaTest > 0)) pad = WIDE;
    }
    if (mats(o, (m) => m.alphaTest > 0 || m.alphaHash)) pad = WIDE; if (more > 6) return null; return placed(L, o.matrixWorld, Math.max(pad, q.pad, more > 0.02 ? more + PAD : 0));
  }
  function lay(q, L) {
    q.boxes = L; q.all = null; q.sets = null; if (!L) return; q.all = L.reduce((a, b) => a.union(b), new Box3()); if (!ask || q.loose || q.leafy && q.changes) return;
    q.sets = [...new Set(L.map(ask.setOf))]; dirty ||= n;
  }
  function work() { const t = performance.now(); while (jobs.length && performance.now() - t < MS) { const j = jobs[0], r = j.it.next(); if (!r.done) continue; jobs.shift(); j.q.job = false; if (j.turn === j.q.changes) lay(j.q, r.value); } }
  // where it stands, its copies and its shape as they are now; true when something has changed
  function fresh(q) {
    const { o } = q, e = o.matrixWorld.elements, a = q.at, c = o.isInstancedMesh ? o.count : 0, v = o.isInstancedMesh ? o.instanceMatrix.version : 0, pv = o.geometry.attributes.position?.version;
    if (q.g === o.geometry && c === q.n && v === q.v && pv === q.pv && a[0] === e[12] && a[1] === e[13] && a[2] === e[14] && a[3] === e[0] && a[4] === e[8] && a[5] === e[5]) { if (q.loose && !q.moves && n - q.hot > REST) { q.loose = false; q.heat = 0; kind(q); if (q.boxes) lay(q, q.boxes); } if (q.till && n > q.till) { q.till = 0; q.heat = 0; start(q); } return; }
    const first = !q.g; q.g = o.geometry; q.n = c; q.v = v; q.pv = pv; a[0] = e[12]; a[1] = e[13]; a[2] = e[14]; a[3] = e[0]; a[4] = e[8]; a[5] = e[5]; q.boxes = q.all = q.sets = null;
    if (first) { start(q); return; }
    q.changes++; q.heat = q.heat * 0.97 ** (n - q.hot) + 1; q.hot = n; if (q.front) ask?.forget(); if (q.heat > QUICK && !q.loose) { q.loose = true; kind(q); }
    if (q.never) return; if (q.heat > HOT || c > AGAIN) { q.till = n + 120; return; } q.till = 0; if (o.isInstancedMesh || shapes.has(o.geometry)) lay(q, now(boxesOf(q))); else start(q);
  }
  function start(q) { if (q.never) return; if (q.job) { for (const j of jobs) if (j.q === q) { j.it = boxesOf(q); j.turn = q.changes; } return; } q.job = true; jobs.push({ q, it: boxesOf(q), turn: q.changes }); }

  // ---- the picture
  const back = () => { for (let i = 0; i < off.length; i += 2) off[i].layers.mask = off[i + 1]; off.length = 0; };
  const drop = (o) => { off.push(o, o.layers.mask); o.layers.mask = 0; C.dropped++; };
  // is anything of it to be seen? One box in the picture that nothing is known to hide is enough
  function seen(q) {
    if (!F.intersectsBox(q.all)) return false; if (asks && q.sets) { for (const c of q.sets) if (ask.shows(c)) return true; return false; }
    if (q.boxes.length < 2) return true; for (const b of q.boxes) if (F.intersectsBox(b)) return true; return false;
  }
  // a group of people or cars whose meshes come and go is one thing: `userData.stands` = [[x, z], ...] where they stand, `userData.takes` = { w, h, y } the room each takes
  function crowd(o) { const s = o.userData.stands, { w = 6, h = 2.5, y = -0.05 } = o.userData.takes || {}, L = ofPlaces(s, w + WIDE, y - 0.3, y + h + 0.3); return { s, L, all: L.reduce((a, b) => a.union(b), new Box3()) }; }
  function group(o) { let k = o.__crowd; if (k?.s !== o.userData.stands) k = o.__crowd = crowd(o); if (!k.L.length || k.L.some((b) => F.intersectsBox(b))) return false; o.traverseVisible((m) => { if (m.isMesh && m.frustumCulled && m.layers.mask) drop(m); }); return true; }
  function walk(o, main) {
    if (!o.visible) return;
    if (o.isMesh) {
      if (o.layers.mask & layers) {
        const q = o.__cull || known(o); if (q.m !== o.material) kind(q); if (main && q.front) { fronts++; if (q.shown === n - 1) kept++; q.shown = n; }
        if (main && (!q.never || q.front)) fresh(q); if (!q.never) { if (q.all && (o.onBeforeRender === NONE || o.isReflector) && !seen(q)) drop(o); }   // (what does work of its own as it is drawn, a far level chosen by the eye, goes on doing it: left out it would be a picture late when it is seen again)
      }
    } else if (o.userData.stands && group(o)) return;
    const c = o.children; for (let i = 0; i < c.length; i++) walk(c[i], main);
  }
  function see(cam, target) {
    back(); if (C.off || dead || !cam.isPerspectiveCamera || (target && !C.mirrors)) return; const main = !target; layers = cam.layers.mask; C.dropped = 0;
    if (main) { n++; work(); if (ask && dirty && !jobs.length && n - planted > 40 || ask && dirty && n - planted > 240) { planted = n; dirty = 0; const L = new Set(); for (const q of recs) { if (q.sets && !inScene(q.o)) { recs.delete(q); q.o.__cull = null; continue; } if (q.sets) for (const c of q.sets) L.add(c); } ask.plant(L); } asks = ask ? ask.begin(cam, renderer.getCurrentViewport(size).z) : false; } else asks = false;
    F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth);
    if (main) fronts = kept = 0; const f = ask?.forgot; walk(scene, main); if (!main) return;
    if (kept < had) ask?.forget(); if (asks && ask.forgot !== f) again(); had = fronts;   // (something that stood in front has gone: in this very picture what it hid is shown)
  }
  function again() { const L = off.slice(); back(); asks = false; for (let i = 0; i < L.length; i += 2) { const q = L[i].__cull; if (!q?.all || q.never || !seen(q)) drop(L[i]); } }
  const inScene = (o) => { for (; o; o = o.parent) if (o === scene) return true; return false; };

  // ---- hung in
  const before = scene.onBeforeRender, after = scene.onAfterRender, sm = renderer.shadowMap, shade = sm.render;
  scene.onBeforeRender = function (r, s, cam, target, ...a) { before.call(this, r, s, cam, target, ...a); see(cam, target); };
  scene.onAfterRender = function (...a) { back(); after.apply(this, a); };
  sm.render = function (...a) { back(); return shade.apply(this, a); };   // (three.js has made its list by now; the shadows and the mirrors after them see all)
  const rank = (o) => { if (o === ask.speck) return 1; const q = o.__cull; return q ? (q.last ? 2 : 0) : o.isMesh ? 0 : 2; };
  const usual = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.material.id - b.material.id || a.materialVariant - b.materialVariant || a.z - b.z || a.id - b.id;   // (three.js's own order)
  if (ask) { scene.add(ask.speck); renderer.setOpaqueSort((a, b) => (C.off === true ? 0 : rank(a.object) - rank(b.object)) || usual(a, b)); }
  C.see = see; C.back = back;
  C.gone = () => { if (dead) return; back(); dead = true; ask?.gone(); sm.render = shade; for (const q of recs) q.o.__cull = null; recs.clear(); jobs.length = 0; };
  return C;
}

export function withCull(def, opts = {}) {
  return { ...def, *build(ctx) {
    let r = def.build(ctx); if (typeof r?.next === 'function') r = yield* r; if (!r) return r;
    let C = null, over = false; const gone = r.gone; r.gone = () => { over = true; C?.gone(); gone?.(); };
    Promise.resolve(ctx.shown).then(() => { if (over) return; C = culler(ctx.scene, ctx.renderer, typeof opts === 'object' ? opts : {}); if (new URLSearchParams(location.search).get('debug') === '1') window.__cull = C; });   // (after the first picture: its two small shaders and the finding of boxes must not make that later)
    return r;
  } };
}
