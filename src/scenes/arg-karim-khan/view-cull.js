// What is not in sight is not drawn. The scene's big meshes are merged by material over the whole place, so the card used to work through
// 1.5 million triangles in every view, wherever one stood. Nothing here changes the picture:
//   - corners stored once per triangle are joined where every value of them is the same (weld);
//   - the triangles of a big mesh are put in order by place, in cells of CELL metres, and only the cells in the frame are asked for (chunk);
//     repeated things (InstancedMesh) are split into one mesh per cell (split);
//   - leaves, which the card cannot leave out behind other leaves by itself, are drawn nearest cell first;
//   - the 12 m walls hide the court from the square and the town from the court: see `hides`, and `gateway` for what shows through the open gate.
// It is settled in scene.onBeforeRender, so for the very camera the frame is drawn with, whoever moved it. For the shadow map and for the
// height field of explore mode everything is there.
import { BufferAttribute, Box3, Frustum, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Plane, Sphere, Vector3 } from 'three';

const CELL = 15, LEAST = 1500, GAP = 500;   // m; triangles of the smallest mesh worth it, and of the hidden stretch worth another draw call
const WALL = { x: 44, z: 59.6, X: 47.2, Z: 62.8 };   // the inner and the outer face of the outer wall
// Sight over the wall: from outside, at eye heights under 9 m, nothing lower than 10.8 m within; from within, under 6 m, nothing lower than 8.5 m outside
// (the town's houses are lower, seen from the court, than the wall's top edge: 14 m at 100 m).
const LOW = { eyeOut: 9, within: 10.8, eyeIn: 6, outside: 8.5 };
export function hides({ x, y, z }) {
  if (Math.abs(x) < 14 && z > 40 && z < 66) return 0;   // in the gate's range or on its threshold: one can look through
  if (Math.abs(x) > WALL.X || Math.abs(z) > WALL.Z) return y < LOW.eyeOut ? 1 : 0;                 // 1: what stands within the walls is hidden
  return Math.abs(x) < WALL.x && Math.abs(z) < WALL.z && y < LOW.eyeIn ? 2 : 0;                     // 2: what stands outside is hidden
}
// Through the open gate one sees in, and out: the pyramid from the eye through the gateway (as four planes) says what may show in it.
const GATE = [[-2, -1], [2, -1], [2, 5], [-2, 5]].map(([x, y]) => new Vector3(x, y, 62.4)), HEART = new Vector3(0, 2, 62.4), OPENING = new Box3().setFromPoints(GATE);
const gateway = GATE.map(() => new Plane());
const aim = (eye) => GATE.forEach((a, i) => { gateway[i].setFromCoplanarPoints(eye, a, GATE[(i + 1) % 4]); if (gateway[i].distanceToPoint(HEART) < 0) gateway[i].negate(); });
const through = (s) => gateway.every((p) => p.distanceToPoint(s.center) >= -s.radius);
const zoneOf = (b) => (b.min.x > -WALL.x && b.max.x < WALL.x && b.min.z > -WALL.z && b.max.z < WALL.z && b.max.y < LOW.within ? 1
  : (b.min.x > WALL.X || b.max.x < -WALL.X || b.min.z > WALL.Z || b.max.z < -WALL.Z) && b.max.y < LOW.outside ? 2 : 0);

// Join corners that are the same in every value.
function weld(g) {
  if (g.index || Object.values(g.attributes).some((a) => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || a.array.BYTES_PER_ELEMENT !== 4)) return;
  const A = Object.values(g.attributes), n = A[0].count, V = A.map((a) => [new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length), a.itemSize]);
  let size = 1; while (size < n * 1.5) size *= 2;
  const table = new Int32Array(size).fill(-1), idx = new Uint32Array(n), kept = new Uint32Array(n); let m = 0;
  for (let i = 0; i < n; i++) {
    let h = 0; for (const [v, k] of V) for (let c = i * k; c < i * k + k; c++) h = Math.imul(h ^ v[c], 0x9e3779b1) ^ (h >>> 15);
    h = (h ^ (h >>> 13)) & (size - 1);
    for (;; h = (h + 1) & (size - 1)) {
      const j = table[h]; if (j < 0) { table[h] = m; kept[m] = i; idx[i] = m++; break; }
      const o = kept[j]; let same = true;
      for (const [v, k] of V) { for (let c = 0; c < k; c++) if (v[o * k + c] !== v[i * k + c]) { same = false; break; } if (!same) break; }
      if (same) { idx[i] = j; break; }
    }
  }
  if (m > n * .85) return;
  for (const [key, a] of Object.entries(g.attributes)) {
    const k = a.itemSize, out = new a.array.constructor(m * k);
    for (let i = 0; i < m; i++) { const o = kept[i] * k; for (let c = 0; c < k; c++) out[i * k + c] = a.array[o + c]; }
    g.setAttribute(key, new BufferAttribute(out, k, a.normalized));
  }
  g.setIndex(new BufferAttribute(m > 65535 ? idx : Uint16Array.from(idx), 1));
}

const cellKey = (x, z) => { const i = Math.floor((x + 750) / CELL), j = Math.floor((z + 750) / CELL); return i * 128 + (i & 1 ? 127 - j : j); };   // to and fro, so that neighbours follow each other

// Sort a mesh's triangles by zone and cell; one entry { start, count, zone, sphere } for each stretch.
function chunk(mesh) {
  const g = mesh.geometry, I = g.index.array, P = g.attributes.position, M = mesh.matrixWorld, n = I.length / 3, v = new Vector3(), key = new Float64Array(n), nv = P.count;
  const W = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
  const box = new Box3(), corner = (t, c) => { const i = I[t * 3 + c] * 3; return v.set(W[i], W[i + 1], W[i + 2]); };
  const boxOf = (t) => { box.makeEmpty(); for (let c = 0; c < 3; c++) box.expandByPoint(corner(t, c)); return box; };
  for (let t = 0; t < n; t++) { const b = boxOf(t); key[t] = zoneOf(b) * 1e6 + cellKey((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2); }
  const order = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => key[a] - key[b] || a - b), out = new I.constructor(I.length), pieces = [], whole = new Box3(); let last = null;
  order.forEach((t, i) => {
    out[i * 3] = I[t * 3]; out[i * 3 + 1] = I[t * 3 + 1]; out[i * 3 + 2] = I[t * 3 + 2];
    if (!last || last.key !== key[t]) { if (last) whole.getBoundingSphere(last.sphere = new Sphere()); pieces.push(last = { key: key[t], start: i * 3, count: 0, zone: Math.floor(key[t] / 1e6) }); whole.makeEmpty(); }
    last.count += 3; whole.union(boxOf(t));
  });
  whole.getBoundingSphere(last.sphere = new Sphere());
  g.setIndex(new BufferAttribute(out, 1)); return pieces;
}

// One InstancedMesh for each zone and cell (twice as wide here) of a scattered one.
function split(mesh) {
  const g = mesh.geometry, cells = new Map(), m = new Matrix4(), b = new Box3(); if (!g.boundingBox) g.computeBoundingBox();
  for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); b.copy(g.boundingBox).applyMatrix4(m.premultiply(mesh.matrixWorld)); const k = zoneOf(b) * 1e6 + cellKey((b.min.x + b.max.x) / 4, (b.min.z + b.max.z) / 4); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); }
  if (cells.size < 2) return null;
  const root = new Group(); root.name = mesh.name; root.userData = mesh.userData; root.matrix.copy(mesh.matrix); root.matrix.decompose(root.position, root.quaternion, root.scale);
  const pick = (a, list) => { const k = a.itemSize, o = new a.array.constructor(list.length * k); list.forEach((i, j) => o.set(a.array.subarray(i * k, i * k + k), j * k)); return new InstancedBufferAttribute(o, k, a.normalized, a.meshPerAttribute); };
  for (const list of cells.values()) {
    let geo = g; if (Object.values(g.attributes).some((a) => a.isInstancedBufferAttribute)) { geo = g.clone(); for (const [k, a] of Object.entries(g.attributes)) geo.setAttribute(k, a.isInstancedBufferAttribute ? pick(a, list) : a); if (g.index) geo.setIndex(g.index); }
    const part = new InstancedMesh(geo, mesh.material, list.length); part.instanceMatrix = pick(mesh.instanceMatrix, list); if (mesh.instanceColor) part.instanceColor = pick(mesh.instanceColor, list);
    part.name = mesh.name; part.castShadow = mesh.castShadow; part.receiveShadow = mesh.receiveShadow; part.renderOrder = mesh.renderOrder; part.userData = mesh.userData; part.customDepthMaterial = mesh.customDepthMaterial; root.add(part);
  }
  mesh.parent.add(root); mesh.removeFromParent(); return root;
}

// keep: objects left whole (what moves or is switched by its own part); all of them stand outside the walls or, like the display, see to themselves
// near: { name of an object: metres }: what is inside the rooms is drawn only from that near (from farther off none of it shows through windows and doors)
export function viewCull(scene, renderer, root, { keep = [], outside = [], near = {} } = {}) {
  scene.updateMatrixWorld(true);
  const meshes = [], seen = new Set(), shared = new Set(), reach = new Map();
  (function walk(o, far) { if (keep.includes(o)) return; far = near[o.name] ?? far; if (o.isMesh) { meshes.push(o); reach.set(o, far); } o.children.forEach((c) => walk(c, far)); })(root, Infinity);
  for (const { geometry: g } of meshes) (seen.has(g) ? shared : seen).add(g);
  for (const g of seen) if (g.attributes.position.count >= LEAST * 3) weld(g);
  const cut = [], whole = [], b = new Box3(), size = new Vector3();
  for (const o of meshes) {
    const g = o.geometry, tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
    if (o.isInstancedMesh) { if (tris * o.count >= LEAST && o.count > 3 && !Array.isArray(o.material)) { const s = split(o); if (s) { s.updateMatrixWorld(true); for (const c of s.children) { c.computeBoundingBox(); whole.push([c, zoneOf(b.copy(c.boundingBox).applyMatrix4(c.matrixWorld)), b.getBoundingSphere(new Sphere()), reach.get(o)]); } continue; } } o.computeBoundingBox(); b.copy(o.boundingBox); }
    else { if (!g.boundingBox) g.computeBoundingBox(); b.copy(g.boundingBox); }
    b.applyMatrix4(o.matrixWorld);
    const zone = zoneOf(b); b.getSize(size);
    if (!o.isInstancedMesh && tris >= LEAST && g.index && !shared.has(g) && Math.max(size.x, size.z) > CELL && !Array.isArray(o.material) && !o.material.transparent && !g.groups.length) {
      const pieces = chunk(o); if (pieces.length > 1) { o.material = [o.material]; cut.push({ g, pieces, state: '', far: reach.get(o), leaves: o.material[0].alphaTest > 0 }); continue; }
    }
    if (zone || reach.get(o) < Infinity) whole.push([o, zone, b.getBoundingSphere(new Sphere()), reach.get(o)]);
  }
  const frustum = new Frustum(), M = new Matrix4(), eye = new Vector3();
  const api = { on: true, pieces: cut.reduce((n, c) => n + c.pieces.length, 0) };
  scene.onBeforeRender = (r, s, camera) => {
    const all = !api.on || !camera.isPerspectiveCamera || (renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate), hidden = hides(eye.setFromMatrixPosition(camera.matrixWorld)) * !all;
    frustum.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (hidden) aim(eye);
    const lens = Math.max(1, camera.projectionMatrix.elements[5] / 2.2);   // a zoomed frame sees farther into the rooms
    for (const [o, zone, ball, far] of whole) if (!all && (eye.distanceTo(ball.center) - ball.radius > far * lens || (hidden && zone === hidden && !through(ball)))) o.layers.disable(0); else o.layers.enable(0);
    const seen = frustum.intersectsBox(OPENING);
    for (const o of outside) o.traverse((m) => { if (hidden === 2 && !seen) m.layers.disable(0); else m.layers.enable(0); });
    for (const c of cut) {
      let state = ''; const runs = [];
      const near = c.leaves && eye.y < 15;   // (from above no crown stands behind another)
      if (near) for (const p of c.pieces) p.away = eye.distanceToSquared(p.sphere.center);
      for (const p of near ? c.pieces.sort((a, b) => a.away - b.away) : c.leaves ? c.pieces.sort((a, b) => a.start - b.start) : c.pieces) if (all || frustum.intersectsSphere(p.sphere) && eye.distanceTo(p.sphere.center) - p.sphere.radius < c.far * lens && !(hidden && p.zone === hidden && !through(p.sphere))) {
        const e = runs.at(-1); if (e && p.start >= e.start + e.count && p.start - e.start - e.count <= (near ? 0 : GAP * 3)) e.count = p.start + p.count - e.start; else runs.push({ start: p.start, count: p.count, materialIndex: 0 });
      }
      for (const e of runs) state += e.start + ':' + e.count + ' ';
      if (state !== c.state || c.g.groups.length !== runs.length) { c.g.groups = runs; c.state = state; }
    }
  };
  return api;
}
