// The far level of the whole place: what stands so far off that its small shapes fall under a pixel is drawn from a lighter mesh, and what is itself under a pixel or two is not drawn at all. Every heavy
// mesh of the place gets it, as it stands, without its part knowing: the lighter meshes are made here from the full ones, one at a time in a worker while the visitor moves about, by drawing together all the
// points that lie in one small cell (5, 14 or 38 cm; on a phone 5, 10, 20 or 38) and leaving out the triangles that shrink to nothing. A level is used only where its cell is smaller than a pixel of the picture being drawn, by the
// camera that draws it (the set view's, or the visitor's while exploring), so nothing jumps when it changes.
// The swap lasts only for the drawing of the frame: before and after it every mesh carries its full shape, so shadows, the walk's floors and walls (src/explore.js) and rays never see a light one.
import { phone } from './sheet-size.js';
import { reopen, shut } from './roofs.js';
import { BufferGeometry, BufferAttribute, Box3, Vector3, Vector2, Matrix4, Frustum, Mesh, InstancedMesh } from 'three';

const CELL = phone ? [0.05, 0.1, 0.2, 0.38] : [0.05, 0.14, 0.38], LAST = CELL.length - 1, HEAVY = 2500, KEEP = 0.72, ROOM = 60e6;   // the cells, metres; the triangles from which a mesh is worth it; a level that keeps more than this share is not worth having
const skip = (m) => /people|flame|fire|glow|glass|smoke|terrace$|^ground$|near-land|mountain|tomb-slope/i.test(m.name + ' ' + (m.parent?.name || ''));

// draw a geometry's points together by cells of size c (in its own units). Points of one cell share one place; points of different faces, blocks or places in a relief's picture stay apart in everything else,
// so the shading holds. A: { name: [array, how many numbers a point] }. It stands alone (no names from outside): it runs in a worker, from its own source text
function cluster({ A, index, c, keep }) {
  const P = A.position[0], n = P.length / 3, N = A.normal && A.normal[0], names = Object.keys(A).filter((k) => k !== 'position'), extra = names.filter((k) => k !== 'normal' && k !== 'aT').map((k) => [A[k][0], A[k][1], /uv/i.test(k) ? 24 : k === 'color' ? 6 : 3]);
  // an open table: the key's two halves beside the number it stands for
  const size = 1 << Math.ceil(Math.log2(n * 1.6 + 16)), mask = size - 1, table = () => ({ a: new Int32Array(size), b: new Int32Array(size), v: new Int32Array(size).fill(-1) }), T = table(), K = table();
  const find = (t, a, b, next) => { let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663)); h = (h ^ (h >>> 15)) & mask; while (t.v[h] >= 0) { if (t.a[h] === a && t.b[h] === b) return t.v[h]; h = (h + 1) & mask; } t.a[h] = a; t.b[h] = b; t.v[h] = next; return next; };
  const cellOf = new Int32Array(n), sum = new Float64Array(n * 3), cnt = new Int32Array(n), to = new Int32Array(n), src = new Int32Array(n); let nc = 0, ns = 0;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], q = find(T, Math.imul(Math.floor(x / c), 65536) + Math.floor(z / c) | 0, Math.floor(y / c), nc); if (q === nc) nc++; cellOf[i] = q; sum[q * 3] += x; sum[q * 3 + 1] += y; sum[q * 3 + 2] += z; cnt[q]++;
    let h = 17; if (N) h = (Math.round(N[i * 3] * 1.6) + 2) * 25 + (Math.round(N[i * 3 + 1] * 1.6) + 2) * 5 + Math.round(N[i * 3 + 2] * 1.6) + 2; for (const [a, s, f] of extra) for (let j = 0; j < s; j++) h = (Math.imul(h, 31) + Math.round(a[i * s + j] * f)) | 0;
    const t = find(K, q, h, ns); if (t === ns) src[ns++] = i; to[i] = t;
  }
  const m = index ? index.length : n, out = new Uint32Array(m); let o = 0; for (let i = 0; i + 2 < m; i += 3) { const a = index ? index[i] : i, b = index ? index[i + 1] : i + 1, d = index ? index[i + 2] : i + 2, p = cellOf[a], q = cellOf[b], r = cellOf[d]; if (p !== q && q !== r && p !== r) { out[o++] = to[a]; out[o++] = to[b]; out[o++] = to[d]; } }
  if (o > m * keep) return null;
  const R = {}, pos = new Float32Array(ns * 3); for (let t = 0; t < ns; t++) { const q = cellOf[src[t]], w = cnt[q]; pos[t * 3] = sum[q * 3] / w; pos[t * 3 + 1] = sum[q * 3 + 1] / w; pos[t * 3 + 2] = sum[q * 3 + 2] / w; } R.position = [pos, 3];
  for (const k of names) { const [a, s] = A[k], r = new Float32Array(ns * s); for (let t = 0; t < ns; t++) for (let j = 0; j < s; j++) r[t * s + j] = a[src[t] * s + j]; R[k] = [r, s]; }
  return { A: R, index: ns > 65535 ? out.slice(0, o) : new Uint16Array(out.subarray(0, o)) };
}
// numbers of an attribute as they are read by a shader (normalised ones turned to fractions)
const numbers = (a) => { if (a.array instanceof Float32Array && !a.isInterleavedBufferAttribute) return a.array; const s = a.itemSize, r = new Float32Array(a.count * s), A = a.array, f = !a.normalized ? 1 : A instanceof Int8Array ? 1 / 127 : A instanceof Uint8Array ? 1 / 255 : A instanceof Int16Array ? 1 / 32767 : A instanceof Uint16Array ? 1 / 65535 : 0; if (f && !a.isInterleavedBufferAttribute && !a.isFloat16BufferAttribute) { for (let i = 0; i < r.length; i++) { const q = A[i] * f; r[i] = q < -1 && f !== 1 ? -1 : q; } return r; } for (let i = 0; i < a.count; i++) for (let j = 0; j < s; j++) r[i * s + j] = a.getComponent(i, j); return r; };
const three = (A) => { const n = A.length / 4, r = new Float32Array(n * 3); for (let i = 0; i < n; i++) { r[i * 3] = A[i * 4]; r[i * 3 + 1] = A[i * 4 + 1]; r[i * 3 + 2] = A[i * 4 + 2]; } return r; };   // (normals in 16 bits stand by fours: lean-shapes.js)
let worker = null, views = 0; const waiting = new Map(); let turn = 0;   // views: how many scenes use the worker; the last one to go ends it
const weight = (g) => { if (g.userData.farBytes) return g.userData.farBytes; let n = g.index ? g.index.array.byteLength : 0; for (const a of Object.values(g.attributes)) n += a.array.byteLength; return g.userData.farBytes = n; };   // (counted once, while it is on the page: a shape the page has let go of would be read back from the card for it)
function lighter(g, c) {
  const A = Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, k === 'normal' && a.itemSize === 4 ? [three(numbers(a)), 3] : [numbers(a), a.itemSize]])), job = { A, index: g.index ? g.index.array : null, c, keep: phone && (g.index ? g.index.count : g.attributes.position.count) >= 45000 ? 0.45 : KEEP }   /* (a shape so heavy is parted into tiles there, and only those in view are drawn: the whole of a light one must be worth more than that: tiles.js) */;
  if (worker === null) { try { const url = URL.createObjectURL(new Blob([`const cluster = ${cluster.toString()}; onmessage = (e) => { let r = null; try { r = cluster(e.data.job); } catch (x) { r = null; } postMessage({ n: e.data.n, r }, r ? [r.index.buffer, ...Object.values(r.A).map((a) => a[0].buffer)] : []); };`], { type: 'text/javascript' })); worker = new Worker(url); URL.revokeObjectURL(url); worker.onmessage = (e) => { waiting.get(e.data.n)?.(e.data.r); waiting.delete(e.data.n); }; worker.onerror = () => { for (const f of waiting.values()) f(null); waiting.clear(); worker = false; }; } catch { worker = false; } }
  if (!worker) return Promise.resolve(null);   // no worker: everything stays in full
  return new Promise((ok) => { const n = ++turn; waiting.set(n, ok); worker.postMessage({ n, job }); }).then((r) => { if (!r) return null; const g2 = new BufferGeometry(); for (const [k, [a, s]] of Object.entries(r.A)) g2.setAttribute(k, new BufferAttribute(a, s)); g2.setIndex(new BufferAttribute(r.index, 1)); g2.boundingSphere = g.boundingSphere; g2.boundingBox = g.boundingBox; return g2; });
}
const plain = (m) => m.isMesh && !m.isSkinnedMesh && !Array.isArray(m.material) && m.geometry?.attributes.position && !m.geometry.attributes.position.isInterleavedBufferAttribute && !m.geometry.isInstancedBufferGeometry && m.geometry.drawRange.count === Infinity && !m.geometry.morphAttributes.position;

// roots: the place's parts. Hangs itself on the scene's own before/after hooks; returns its state: on (the tools turn it off to compare); still: the opening views' places, where everything is
// drawn in full (little would be gained there)
export function farLevels(scene, roots, still = []) {
  const list = [], known = new WeakSet(), eye = new Vector3(), size = new Vector2(), v = new Vector3(), M = new Matrix4(), changed = [], roofed = [], sight = new Frustum(), state = { on: true, list, made: 0, busy: 0, bytes: 0, dead: false }; let fine = 0.9, look = 0, job = null, wait = false, plan = null, age = 0; const seen = new Float64Array(33); views++;
  const free = (g) => { if (g) { state.bytes -= weight(g); g.dispose(); } }, drop = (e) => { for (const g of e.far) free(g); e.far = []; };
  // on a phone the light shapes nobody has looked at for the longest time go when they are more than ROOM together (after a tour as built they were 134 MB); they are made again when they are asked for
  const thin = () => { const old = []; for (const e of list) e.far.forEach((g, k) => { if (g && look - (g.userData.used || 0) > 240) old.push([g.userData.used || 0, e, k]); }); old.sort((a, b) => a[0] - b[0]); for (const [, e, k] of old) { if (state.bytes < 0.8 * ROOM) break; free(e.far[k]); e.far[k] = undefined; } };
  const measure = (e) => { const m = e.m, g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); m.updateWorldMatrix(true, false); e.grain = 0; const s = v.setFromMatrixScale(m.matrixWorld), sw = Math.max(s.x, s.y, s.z); e.scale = sw;
    if (m.isInstancedMesh) { e.box.makeEmpty(); let k = 0; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); if (i < 64) { const q = v.setFromMatrixScale(M); k = Math.max(k, q.x, q.y, q.z); } b1.copy(g.boundingBox).applyMatrix4(M); e.box.union(b1); } e.scale = sw * (k || 1); e.box.applyMatrix4(m.matrixWorld); e.grain = g.boundingBox.getSize(v).length() * e.scale; e.ver = m.instanceMatrix.version; e.count = m.count; }
    else e.box.copy(g.boundingBox).applyMatrix4(m.matrixWorld); e.pv = g.attributes.position.version; e.g = g; e.diag = e.box.getSize(v).length(); if (!e.grain) e.grain = e.diag; };
  const b1 = new Box3();
  const fresh = [], survey = () => { for (const r of roots) r?.traverse((m) => { if (known.has(m) || !m.isMesh) return; known.add(m); fresh.push(m); }); fresh.reverse(); };
  // (measuring all at once stopped a phone for two seconds: there a few a picture)
  const enlist = () => { const t0 = performance.now(); while (fresh.length && !(phone && performance.now() - t0 > 4)) { const m = fresh.pop(); if (!plain(m) || skip(m)) continue; const t = m.material; if (t.transparent || t.isMeshBasicMaterial || t.isShaderMaterial || m.layers.mask === 0) continue;
    if (m.userData.roof || m.userData.open != null) roofed.push(m); const e = { m, box: new Box3(), far: [], tris: (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 }; measure(e); list.push(e); } };
  // the lighter meshes, one at a time, in a worker
  const work = (want) => { if (job || !want.length) return; const e = want[0], k = e.need, g = e.g; job = e; lighter(g, CELL[k] / (e.scale || 1)).then((r) => { job = null; if (state.dead) return; if (e.g === g) { e.far[k] = r || false; if (r) { state.made++; state.bytes += weight(r); } } }); };
  // meshes of one material that are all at the farthest level are drawn as one: their light shapes set in place in a single mesh (in the same way, instanced or not, so that no shader is made anew). A set is
  // made again when its members change (a part shows or hides something); not for the reliefs whose uniforms change from mesh to mesh, nor for what carries a colour for each copy
  const sets = new Map(), alike = (m) => { if (m.instanceColor || m.userData.roof || m.userData.open != null || /relief|sculpt/i.test(m.name)) return null; for (let p = m; p; p = p.parent) if (/apadana-(east|north)-stair/.test(p.name)) return null; return [m.material.uuid, m.isInstancedMesh ? 1 : 0, m.receiveShadow ? 1 : 0, m.renderOrder, m.layers.mask, Object.keys(m.geometry.attributes).sort()].join(); };
  const shown = (m) => { for (let p = m; p; p = p.parent) if (!p.visible) return false; return true; };
  const join = (S) => { const A = {}, idx = [], names = Object.keys(S.now[0].g.attributes), W = new Matrix4(), w = new Vector3(); let n = 0; for (const k of names) A[k] = [];
    for (const e of S.now) { const g = e.far[LAST] || e.g, m = e.m, P = g.attributes.position; for (let c = 0; c < (m.isInstancedMesh ? m.count : 1); c++) { if (m.isInstancedMesh) { m.getMatrixAt(c, W); W.premultiply(m.matrixWorld); } else W.copy(m.matrixWorld); const flip = W.determinant() < 0;
        for (const k of names) { const a = g.attributes[k], s = a.itemSize, out = A[k], place = k === 'position', way = k === 'normal' || k === 'aT'; for (let i = 0; i < a.count; i++) if (place || way) { w.fromBufferAttribute(a, i); if (place) w.applyMatrix4(W); else w.transformDirection(W); out.push(w.x, w.y, w.z); } else for (let j = 0; j < s; j++) out.push(a.getComponent(i, j)); }
        const q = g.index ? g.index.count : P.count; for (let i = 0; i < q; i += 3) { const a = g.index ? g.index.getX(i) : i, b = g.index ? g.index.getX(i + 1) : i + 1, d = g.index ? g.index.getX(i + 2) : i + 2; idx.push(n + a, n + (flip ? d : b), n + (flip ? b : d)); } n += P.count; } }
    const g = new BufferGeometry(); for (const k of names) g.setAttribute(k, new BufferAttribute(new Float32Array(A[k]), k === 'normal' ? 3 : S.now[0].g.attributes[k].itemSize)); g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox();
    const t = S.now[0].m, m = t.isInstancedMesh ? new InstancedMesh(g, t.material, 1) : new Mesh(g, t.material); if (m.isInstancedMesh) { m.setMatrixAt(0, new Matrix4()); m.computeBoundingSphere(); } m.name = 'far-joined'; m.userData.noCollide = true; m.receiveShadow = t.receiveShadow; m.renderOrder = t.renderOrder; m.layers.mask = t.layers.mask; m.visible = false; m.matrixAutoUpdate = false;
    state.bytes += weight(g); if (S.mesh) { scene.remove(S.mesh); free(S.mesh.geometry); S.mesh.dispose?.(); } scene.add(m); S.mesh = m; S.sign = S.next; };
  // the sets wholly far off in this frame; what they hold is left out of the rest of the work
  const joined = (px) => { const out = new Set(); for (const e of list) { const m = e.m; if (e.set === undefined || e.sg !== m.geometry) { e.sg = m.geometry; e.set = e.diag < 0.8 || e.grain < 0.5 ? null : alike(m); } if (!e.set || !shown(m) || (m.isInstancedMesh && !m.count)) continue; let S = sets.get(e.set); if (!S) sets.set(e.set, S = { now: [], near: false, mesh: null, sign: '' }); if (S.t !== look) { S.t = look; S.now = []; S.near = false; }
      S.now.push(e); if (CELL[LAST] >= fine * px * e.box.distanceToPoint(eye)) S.near = true; }
    let one = false; for (const S of sets.values()) { if (S.t !== look || S.near || S.now.length < 3) continue; let ok = true; for (const e of S.now) if (e.far[LAST] === undefined && e.tris * (e.m.count || 1) >= HEAVY && e.tris >= 24) { ok = false; break; } if (!ok) continue;
      S.next = S.now.map((e) => e.m.id + '.' + (e.m.isInstancedMesh ? e.m.count + '.' + e.m.instanceMatrix.version : '') + '.' + e.g.id).join(); if (S.next !== S.sign) { if (S.makes > 4) continue; if (one || look % 6) { wait = true; continue; } one = true; S.makes = (S.makes || 0) + 1; join(S); }
      S.mesh.visible = true; changed.push({ m: S.mesh, off: true }, null); for (const e of S.now) { out.add(e); e.m.visible = false; changed.push(e, null); } } return out; };
  // the eye stands still: what was chosen for the last picture holds (for a quarter of a second at most), if nothing has been changed since
  const same = (camera, h) => { const a = camera.matrixWorld.elements, b = camera.projectionMatrix.elements; let ok = seen[32] === h; for (let i = 0; i < 16; i++) { if (Math.abs(seen[i] - a[i]) > (i > 11 ? 0.02 : 5e-4) || Math.abs(seen[i + 16] - b[i]) > 1e-6) ok = false; } if (!ok) { seen.set(a, 0); seen.set(b, 16); seen[32] = h; } return ok; };
  const again = () => { for (const [e, was, vis] of plan) if (was ? e.m.geometry !== was : e.m.visible !== !vis) return false; for (const [e, was, vis, now] of plan) { changed.push(e, was); if (was) { e.m.userData.full = was; e.m.geometry = now; } else e.m.visible = vis; } return true; };
  const before = scene.onBeforeRender, after = scene.onAfterRender;
  scene.onBeforeRender = function (renderer, sc, camera, rt) {
    before.call(this, renderer, sc, camera, rt); if (state.dead || !state.on || !camera.isPerspectiveCamera || rt || (renderer.shadowMap.needsUpdate && !sc.userData.split) || renderer.shadowMap.autoUpdate) return;
    eye.setFromMatrixPosition(camera.matrixWorld); if (still.some((q) => q.distanceToSquared(eye) < 36)) return;
    renderer.getDrawingBufferSize(size); const rest = same(camera, size.y); if (rest && plan && !state.busy && !fresh.length && ++age < 15 && again()) { shut(roofed, eye); return; } plan = null; age = 0;
    if (look++ % 45 === 0 && !fresh.length) survey(); enlist();
    const px = 2 / (camera.projectionMatrix.elements[5] * size.y), want = []; sight.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); fine = phone ? 0.9 + Math.min(1, Math.max(0, camera.near - 1) / 3) : 0.9; if (phone && state.bytes > ROOM && look % 30 === 0) thin();
    wait = false; const apart = joined(px); for (const e of list) { const m = e.m; if (apart.has(e) || !m.visible || (m.isInstancedMesh && !m.count)) continue; if (m.geometry !== e.g) { drop(e); measure(e); } else if (m.isInstancedMesh ? m.instanceMatrix.version !== e.ver || m.count !== e.count : m.geometry.attributes.position.version !== e.pv) { if (e.pv !== m.geometry.attributes.position.version) drop(e); measure(e); }
      const d = e.d = e.box.distanceToPoint(eye), p = d * px; if (d < 20 || !sight.intersectsBox(e.box)) continue;
      if (e.diag < 1.6 * p || e.grain < fine * p) { m.visible = false; changed.push(e, null); continue; }
      if (e.tris * (m.isInstancedMesh ? m.count : 1) < HEAVY || e.tris < 24) continue;
      let k = -1; while (k < LAST && CELL[k + 1] < fine * p) k++; if (k < 0) continue;
      let g = null, j = k; for (; j >= 0 && !g; j--) g = e.far[j]; if (g) g.userData.used = look; if (e.far[k] === undefined) { e.need = k; want.push(e); } if (g) { changed.push(e, m.geometry); m.userData.full = m.geometry; m.geometry = g; } }
    state.busy = want.length + (job ? 1 : 0); if (state.busy) work(want); if (rest && !wait) { plan = []; for (let i = 0; i < changed.length; i += 2) { const e = changed[i], g = changed[i + 1]; plan.push([e, g, e.m.visible, e.m.geometry]); } } shut(roofed, eye);
  };
  const back = () => { reopen(); for (let i = 0; i < changed.length; i += 2) { const m = changed[i].m, g = changed[i + 1]; if (g) { m.geometry = g; delete m.userData.full; } else m.visible = !changed[i].off; } changed.length = 0; }; (scene.userData.back ||= []).push(back);   // (also between the picture's list and the shadows: roofs.js)
  scene.onAfterRender = function (...a) { back(); after.apply(this, a); };
  // the view is taken down (build() returns this in `gone`): its light meshes go, and what the worker still sends back is not taken. A view asleep draws no frame, so it asks for none
  state.gone = () => { if (state.dead) return; state.dead = true; scene.onBeforeRender = before; scene.onAfterRender = after; for (const e of list) drop(e); for (const S of sets.values()) if (S.mesh) { scene.remove(S.mesh); free(S.mesh.geometry); S.mesh.dispose?.(); } sets.clear(); list.length = 0; roots = [];
    if (--views === 0 && worker) { worker.terminate(); worker = null; waiting.clear(); } };
  return state;
}
export const meta = {
  id: 'persepolis-site/far', name: { fa: 'تراز دور', en: 'The far level' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['src/scenes/persepolis-site/PLAN.md#the-far-level'],
};
