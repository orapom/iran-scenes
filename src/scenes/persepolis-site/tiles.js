// Only the part of a big shape that is in view. The plain, the pines, the south garden's hedges, the foundations each are one shape over the whole site: three.js draws all of it as soon as one corner is in view, and on a phone half to four fifths of the
// 2.3 to 2.9 million triangles of a picture stood behind the visitor or beside the picture (counted at three places, 26 Dec 2026). Here such a shape is parted into tiles (halved where most of it lies on either side, until 6000 triangles or 14 m are left);
// the numbers stay the same ones on the card, only their order in the index follows the tiles. While the picture on the screen is drawn the tiles stand in for the shape, and three.js leaves out those out of view: the same points, the same picture.
// What sways in the wind says how far (userData.sway, metres) and its tiles are asked with that much room.
// Shadows, the walk's floors, rays and the lists of parts see the whole shape as ever. A shape whose copies move, or that the far level (far.js) has changed for a lighter one, is drawn as it is.
import { BufferAttribute, BufferGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, Object3D, Sphere, Vector3 } from 'three';

const HEAVY = 15000, WIDE = 30, FEW = 6000, SMALL = 14;   // triangles and metres from which a shape is parted; triangles or metres at which a tile is small enough
// n things with their middles C (x, y, z of each) and w triangles each: their numbers in the order of the tiles, and where each tile begins
export function halves(C, n, w, FEW, SMALL) {   // (this one, middles() and around() stand alone: they run in a worker too, lean-away.js)
  const order = new Uint32Array(n).map((_, i) => i), cuts = [], tmp = new Uint32Array(n), todo = [[0, n]];
  while (todo.length) { const [a, b] = todo.pop(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = a; i < b; i++) for (let k = 0; k < 3; k++) { const v = C[order[i] * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
    const s = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], k = s[0] >= s[1] && s[0] >= s[2] ? 0 : s[2] >= s[1] ? 2 : 1; if ((b - a) * w <= FEW || s[k] < SMALL) { cuts.push([a, b]); continue; }
    // the middle one along the longest side, found by a coarse count (the order inside a side stays as it was)
    const B = new Uint32Array(256), q = 255.999 / s[k]; for (let i = a; i < b; i++) B[(C[order[i] * 3 + k] - lo[k]) * q | 0]++; let m = 0, c = 0; while (c + B[m] < (b - a) / 2) c += B[m++]; if (!c) c += B[m++]; if (c === b - a) { cuts.push([a, b]); continue; }
    let i0 = a, i1 = a + c; for (let i = a; i < b; i++) { const o = order[i]; if (((C[o * 3 + k] - lo[k]) * q | 0) < m) tmp[i0++] = o; else tmp[i1++] = o; } order.set(tmp.subarray(a, b), a); todo.push([a, a + c], [a + c, b]); }
  return { order, cuts: cuts.sort((p, q) => p[0] - q[0]) };
}
const still = (m) => m.isMesh && !m.isSkinnedMesh && !m.children.length && !Array.isArray(m.material) && !m.material.transparent && (m.frustumCulled || m.userData.sway) && m.layers.mask === 1 && !m.geometry.isInstancedBufferGeometry && !Object.keys(m.geometry.morphAttributes).length
  && m.geometry.drawRange.count === Infinity && m.geometry.drawRange.start === 0 && !m.geometry.groups.length && m.geometry.attributes.position && !m.geometry.attributes.position.isInterleavedBufferAttribute;
const c0 = new Vector3(), M = new Matrix4(), S = new Sphere();
export const around = (P, idx, a, b) => { let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = a; i < b; i++) { const j = idx[i] * 3, x = P[j], y = P[j + 1], z = P[j + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  return [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 * 1.0001 + 1e-4]; };
// a shape's triangles in the order of its tiles: the index, where each tile begins and ends, the ball round it
export const middles = (p, x, T) => { const C = new Float32Array(T * 3); for (let t = 0; t < T; t++) for (let k = 0; k < 3; k++) { const j = (x ? x[t * 3 + k] : t * 3 + k) * 3; C[t * 3] += p[j] / 3; C[t * 3 + 1] += p[j + 1] / 3; C[t * 3 + 2] += p[j + 2] / 3; } return C; };
export const sorted = (p, x, T, count, { middles, halves, around, few, small }) => { const { order, cuts } = halves(middles(p, x, T), T, 1, few, small); if (cuts.length < 2) return null; const I = count > 65535 ? new Uint32Array(T * 3) : new Uint16Array(T * 3); for (let t = 0; t < T; t++) for (let k = 0; k < 3; k++) I[t * 3 + k] = x ? x[order[t] * 3 + k] : order[t] * 3 + k; return { I, cuts, balls: cuts.map(([a, b]) => around(p, I, a * 3, b * 3)) }; };
export const TILE = { heavy: HEAVY, wide: WIDE, few: FEW, small: SMALL };
const AHEAD = new WeakMap(); export const tiledAhead = (g, r) => AHEAD.set(g, { r, x: g.index, p: g.attributes.position });   // (worked out in the worker already, for the shape as it is now)
// is it one to be parted? how many triangles, how much its place enlarges it (0: no)
export const partable = (m) => { const g = m.geometry, P = g?.attributes.position; if (!P || m.isInstancedMesh || (g.index ? g.index.count : P.count) / 3 < HEAVY || !still(m) || !(P.array instanceof Float32Array)) return 0; m.updateWorldMatrix(true, false); return m.matrixWorld.getMaxScaleOnAxis(); };

// one shape: its tiles, or null
function part(m) {
  const g = m.geometry, P = g.attributes.position, tris = P ? (g.index ? g.index.count : P.count) / 3 : 0, n = m.isInstancedMesh ? m.count : 1; if (tris * n < HEAVY || !still(m) || !(P.array instanceof Float32Array)) return null;
  m.updateWorldMatrix(true, false); const G = new Group(), put = (t, sph) => { t.geometry.boundingSphere = sph;  t.matrixAutoUpdate = t.matrixWorldAutoUpdate = false; t.matrixWorld = m.matrixWorld; t.receiveShadow = m.receiveShadow; t.renderOrder = m.renderOrder; t.userData = m.userData; t.name = 'tile'; if (Object.prototype.hasOwnProperty.call(m, 'onBeforeRender')) t.onBeforeRender = (...a) => m.onBeforeRender(...a); if (Object.prototype.hasOwnProperty.call(m, 'onAfterRender')) t.onAfterRender = (...a) => m.onAfterRender(...a); G.add(t); };
  if (!m.isInstancedMesh) {
    if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() * 2 < WIDE) return null;
    const T = Math.floor(tris), had = AHEAD.get(g), S9 = had && had.x === g.index && had.p === P ? had.r : sorted(P.array, g.index?.array, T, P.count, { middles, halves, around, few: FEW, small: SMALL }); AHEAD.delete(g); if (!S9) return null; const { I, cuts, balls } = S9;
    const index = new BufferAttribute(I, 1); cuts.forEach(([a, b], i) => { const q = new BufferGeometry(), [x, y, z, r] = balls[i]; q.attributes = g.attributes; q.index = index; q.setDrawRange(a * 3, (b - a) * 3); put(new Mesh(q, m.material), new Sphere(new Vector3(x, y, z), r)); });
    return { m, G, g, n: 1, ver: 0, bytes: I.byteLength };
  }
  const A = m.instanceMatrix.array, C = new Float32Array(n * 3); if (!g.boundingSphere) g.computeBoundingSphere(); for (let i = 0; i < n; i++) { c0.copy(g.boundingSphere.center).applyMatrix4(M.fromArray(A, i * 16)); C[i * 3] = c0.x; C[i * 3 + 1] = c0.y; C[i * 3 + 2] = c0.z; }
  const { order, cuts } = halves(C, n, tris, FEW, SMALL); if (cuts.length < 2) return null; let bytes = 0; const own = Object.entries(g.attributes).filter(([, a]) => a.isInstancedBufferAttribute); if (own.some(([, a]) => a.meshPerAttribute !== 1 || a.count < n) || m.morphTexture) return null;
  const take = (a, i, j) => { const s = a.itemSize, R = new a.array.constructor((j - i) * s); for (let k = i; k < j; k++) for (let c = 0; c < s; c++) R[(k - i) * s + c] = a.array[order[k] * s + c]; bytes += R.byteLength; return new InstancedBufferAttribute(R, s, a.normalized); };
  for (const [a, b] of cuts) { const q = new BufferGeometry(); q.attributes = { ...g.attributes }; q.index = g.index; for (const [k, at] of own) q.attributes[k] = take(at, a, b); const t = new InstancedMesh(q, m.material, 0); t.instanceMatrix = take(m.instanceMatrix, a, b); t.count = b - a; if (m.instanceColor) t.instanceColor = take(m.instanceColor, a, b);
    const sph = new Sphere(); sph.makeEmpty(); for (let k = 0; k < b - a; k++) { S.copy(g.boundingSphere).applyMatrix4(M.fromArray(t.instanceMatrix.array, k * 16)); sph.isEmpty() ? sph.copy(S) : sph.union(S); } sph.radius += m.userData.sway || 0; t.boundingSphere = sph; put(t, g.boundingSphere); }
  return { m, G, g, n, ver: m.instanceMatrix.version, col: m.instanceColor, bytes };
}

// add(roots): the parts, as they are hung in or before; a generator, one shape a step
export function tiles(scene) {
  const list = [], all = new Group(), state = { list, on: true, bytes: 0 }, shown = []; all.name = 'tiles'; all.matrixAutoUpdate = all.matrixWorldAutoUpdate = false; all.userData.noCollide = true;
  // a shape that is replaced (the stairs' reliefs, when their finer carving has come) takes its tiles with it: they stayed for good, never drawn, and the walk's check for walls read their numbers back from a buffer that was gone (27 Dec 2026)
  const quit = (e) => { const out = () => { if (e.m.geometry === e.g) return; e.g.removeEventListener('dispose', gone); const i = list.indexOf(e); if (i < 0) return; list.splice(i, 1); all.remove(e.G); state.bytes -= e.bytes; for (const t of e.G.children) { t.geometry.dispose(); t.dispose?.(); } }, gone = () => queueMicrotask(out); /* let go of only to be sent again (lean-shapes.js): the tiles stay */ e.g.addEventListener('dispose', gone); };
  state.add = function* (roots) { const todo = []; for (const r of roots) r?.traverse((m) => { if (m.isMesh && !/flame|fire|people|smoke/i.test(m.name)) todo.push(m); });
    for (const m of todo) { const t = performance.now(), e = part(m); if (e) { e.G.visible = false; e.G.matrixAutoUpdate = e.G.matrixWorldAutoUpdate = false; all.add(e.G); list.push(e); state.bytes += e.bytes; quit(e); } if (performance.now() - t > 1) yield; } };
  scene.add(all); all.visible = false; const before = scene.onBeforeRender, after = scene.onAfterRender, top = (o) => { for (let p = o.parent; p; p = p.parent) if (!p.visible) return false; return true; };
  scene.onBeforeRender = function (renderer, sc, camera, rt) { before.call(this, renderer, sc, camera, rt); if (!state.on || rt || !camera.isPerspectiveCamera || (renderer.shadowMap.needsUpdate && !sc.userData.split) || renderer.shadowMap.autoUpdate) return; all.visible = true;
    for (const e of list) { const m = e.m; if (!m.visible || m.geometry !== e.g || (m.isInstancedMesh && (m.count !== e.n || m.instanceMatrix.version !== e.ver || m.instanceColor !== e.col)) || !top(m)) continue; m.visible = false; e.G.visible = true; for (const t of e.G.children) t.material = m.material; shown.push(e); } };
  const back = () => { for (const e of shown) { e.m.visible = true; e.G.visible = false; } shown.length = 0; all.visible = false; }; (scene.userData.back ||= []).push(back);   // (also between the picture's list and the shadows: roofs.js)
  scene.onAfterRender = function (...a) { back(); after.apply(this, a); };
  return state;
}
export const meta = {
  id: 'persepolis-site/tiles', name: { fa: 'تنها آنچه در دید است', en: 'Only what is in view' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new Object3D(); }
