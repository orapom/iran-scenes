// A thing set up many times (InstancedMesh) or one large mesh, cut into cells that three.js leaves out by itself when they stand outside the picture (and outside the light's, for the
// shadow). Uncut it is drawn whole, however little of it is seen: an upright phone sees a fifth of a meadow. Nothing is worked out anew while one walks, and the picture is the same.
//   scene.add(inCells(grass, { cells: 32, pad: 0.5 }))   a Group in place of the mesh; pad: metres a copy may leave its place (wind) or grow in the shader
//   scene.add(cut(garden, { cells: 16 }))               every such set in a group
//   scene.add(meshInCells(land, { cells: 24 }))          the same for one mesh: the cells share its corners, only the index is cut (one without an index gets one). Give explore mode the group as `ground`: it must stand in the scene
// The cells hold about the same number of copies each; `least`: no cell with fewer triangles than that (each cell is one more draw). Do it when the set is finished: its matrices are copied.
// A set whose shader lays its copies round the eye (a tile of W metres that repeats): roamCells(), below.
import { BufferAttribute, Box3, Frustum, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, Sphere, Vector3 } from 'three';

// indices 0..n-1 in parts of about equal size, halved again and again across the longer side
function halves(n, X, Z, cells, least) {
  let parts = [Uint32Array.from({ length: n }, (_, i) => i)];
  while (parts.length * 2 <= cells && parts.some((p) => p.length >= least * 2)) {
    const next = [];
    for (const p of parts) {
      if (p.length < least * 2) { next.push(p); continue; }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const i of p) { if (X[i] < x0) x0 = X[i]; if (X[i] > x1) x1 = X[i]; if (Z[i] < z0) z0 = Z[i]; if (Z[i] > z1) z1 = Z[i]; }
      const K = x1 - x0 > z1 - z0 ? X : Z; p.sort((a, b) => K[a] - K[b] || a - b); const m = p.length >> 1; next.push(p.slice(0, m).sort(), p.slice(m).sort());   // (each half in the old order: what is drawn first stays first)
    }
    parts = next;
  }
  return parts;
}
const like = (o, m) => { o.name = m.name; o.renderOrder = m.renderOrder; o.castShadow = m.castShadow; o.receiveShadow = m.receiveShadow; o.customDepthMaterial = m.customDepthMaterial; o.customDistanceMaterial = m.customDistanceMaterial; o.layers.mask = m.layers.mask; Object.assign(o.userData, m.userData); if (Object.hasOwn(m, 'onBeforeRender')) o.onBeforeRender = m.onBeforeRender; return o; };
const pick = (a, p) => { const s = a.itemSize, out = new a.array.constructor(p.length * s); for (let k = 0; k < p.length; k++) for (let c = 0; c < s; c++) out[k * s + c] = a.array[p[k] * s + c]; return new InstancedBufferAttribute(out, s, a.normalized); }, v0 = new Vector3();
const group = (m) => { const g = new Group(); g.name = m.name; g.position.copy(m.position); g.quaternion.copy(m.quaternion); g.scale.copy(m.scale); g.visible = m.visible; Object.assign(g.userData, m.userData); return g; };

export function inCells(mesh, { cells = 32, pad = 0.5, least = 6000 } = {}) {
  const n = mesh.count, A = mesh.instanceMatrix.array, geo = mesh.geometry, tris = (geo.index?.count ?? geo.attributes.position.count) / 3, X = new Float32Array(n), Z = new Float32Array(n);
  for (let i = 0; i < n; i++) { X[i] = A[i * 16 + 12]; Z[i] = A[i * 16 + 14]; }
  const parts = halves(n, X, Z, cells, Math.max(1, Math.ceil(least / tris))); if (parts.length < 2) return mesh;
  const own = Object.entries(geo.attributes).filter(([, a]) => a.isInstancedBufferAttribute);
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  const g = group(mesh);
  for (const p of parts) {
    let gg = geo; if (own.length) { gg = geo.clone(); for (const k in geo.attributes) gg.setAttribute(k, geo.attributes[k]); if (geo.index) gg.setIndex(geo.index); for (const [k, a] of own) gg.setAttribute(k, pick(a, p)); }
    const m = like(new InstancedMesh(gg, mesh.material, p.length), mesh); m.instanceMatrix = pick(mesh.instanceMatrix, p); if (mesh.instanceColor) m.instanceColor = pick(mesh.instanceColor, p);
    m.computeBoundingSphere(); m.boundingSphere.radius += pad; g.add(m);
  }
  mesh.dispose(); return g;
}

// every finished set below `root` in cells (root itself too: use what comes back)
export function cut(root, o) {
  if (root.isInstancedMesh) return inCells(root, o);
  for (const c of [...root.children]) { const d = cut(c, o); if (d !== c) { root.remove(c); root.add(d); } }
  return root;
}

export function meshInCells(mesh, { cells = 24, pad = 0, least = 8000 } = {}) {
  const geo = mesh.geometry, P = geo.attributes.position; if (geo.groups.length || Array.isArray(mesh.material) || Object.keys(geo.morphAttributes).length) return mesh;
  const I = geo.index?.array ?? Uint32Array.from({ length: P.count }, (_, i) => i);
  const n = I.length / 3, X = new Float32Array(n), Z = new Float32Array(n); for (let t = 0; t < n; t++) { const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; X[t] = P.getX(a) + P.getX(b) + P.getX(c); Z[t] = P.getZ(a) + P.getZ(b) + P.getZ(c); }
  const parts = halves(n, X, Z, cells, least); if (parts.length < 2) return mesh;
  const g = group(mesh), v = new Vector3(), lo = new Vector3(), hi = new Vector3();
  for (const p of parts) {
    const out = new I.constructor(p.length * 3); lo.setScalar(1e9); hi.setScalar(-1e9);
    for (let k = 0; k < p.length; k++) for (let c = 0; c < 3; c++) { const i = out[k * 3 + c] = I[p[k] * 3 + c]; v.fromBufferAttribute(P, i); lo.min(v); hi.max(v); }
    const e = new geo.constructor(); for (const k in geo.attributes) e.setAttribute(k, geo.attributes[k]); e.setIndex(new BufferAttribute(out, 1));
    e.boundingSphere = new Sphere(lo.clone().add(hi).multiplyScalar(0.5), lo.distanceTo(hi) / 2 + pad); g.add(like(new Mesh(e, mesh.material), mesh));
  }
  return g;
}

// A tile of W x W metres that travels with the eye (its shader moves every copy by whole tiles to within half a tile of the eye, and nothing grows farther off than half a tile): cut into Q x Q squares.
//   const roam = roamCells(); group.add(roam.add(turf, 34, 6)); scene.onBeforeRender = (r, s, cam) => roam.look(cam)   look: before each picture, with its camera
export function roamCells() {
  const squares = [], fr = new Frustum(), M = new Matrix4(), box = new Box3();
  // where a square lies now: at one place, or across the seam at two (along each axis)
  const at = (k, e, W, w) => { const a = ((k * w - e + W / 2) % W + W) % W - W / 2; return a + w > W / 2 ? [[a, W / 2], [-W / 2, a + w - W]] : [[a, a + w]]; };
  const seen = ({ W, Q, i, j }, p) => {
    const w = W / Q;
    for (const [x0, x1] of at(i, p.x, W, w)) for (const [z0, z1] of at(j, p.z, W, w)) {
      if (Math.hypot(Math.max(x0, -x1, 0), Math.max(z0, -z1, 0)) > W / 2) continue;
      const h = 3 + 1.5 * Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1)); box.min.set(p.x + x0 - 1.5, p.y - 60 - h, p.z + z0 - 1.5); box.max.set(p.x + x1 + 1.5, p.y + h, p.z + z1 + 1.5);   // (the ground is not asked for its height: a tall box; what counts are the sides of the picture)
      if (fr.intersectsBox(box)) return true;
    }
    return false;
  };
  return {
    add(mesh, W, Q = 6) {
      const n = mesh.count, A = mesh.instanceMatrix.array, lists = Array.from({ length: Q * Q }, () => []), k = (v) => Math.min(Q - 1, Math.floor(((v % W) + W) % W / W * Q)), g = group(mesh);
      for (let i = 0; i < n; i++) lists[k(A[i * 16 + 14]) * Q + k(A[i * 16 + 12])].push(i);
      lists.forEach((p, q) => { if (!p.length) return; const m = like(new InstancedMesh(mesh.geometry, mesh.material, p.length), mesh); m.instanceMatrix = pick(mesh.instanceMatrix, p); if (mesh.instanceColor) m.instanceColor = pick(mesh.instanceColor, p); m.frustumCulled = false; g.add(m); squares.push({ m, W, Q, i: q % Q, j: Math.floor(q / Q) }); });
      mesh.dispose(); return g;
    },
    look(cam) { fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const p = v0.setFromMatrixPosition(cam.matrixWorld); for (const S of squares) S.m.visible = seen(S, p); },
  };
}
