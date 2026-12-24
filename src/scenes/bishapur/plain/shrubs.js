// The konar, wild almond and thorn bushes of the ruin field and the mountains' feet (b010, b023, b105, f212, f274): dense, upright, dark olive, no two of
// one size. Close by twig by twig (gorge/willow.js, broadleaf.js), farther off their own pictures on cards (gorge/impostor.js), all in a few
// draws; a soft dark ground under each. Where they stand is landscape.js's trees(); this takes the place of its plain crowns.
import { BufferGeometry, Color, Float32BufferAttribute, Group, InstancedMesh, MeshBasicMaterial, Object3D, Vector3 } from 'three';
import { LEAFLIT } from '../landscape.js';
import { groundY } from '../site.js';
import { mulberry } from '../palace/plan.js';
import { willowGeo, willowMat } from '../gorge/willow.js';
import { broadGeo } from '../gorge/broadleaf.js';
import { card, done, farMat, photograph } from '../gorge/impostor.js';

export const meta = {
  id: 'bishapur/field-shrubs', name: { fa: 'کُنار و بوته‌های دشت بیشاپور', en: 'Christ\'s thorn and bushes of the plain' }, kind: 'plant', place: 'bishapur', made: 'code',
  size: { w: 3.5, d: 3.5, h: 3 }, sources: ['b010', 'b023', 'b105', 'f212', 'f274', 'satellite picture z18'], budget: { tris: 260000 },
};
const NEAR = 24, STEP = 3;
// one kind: list of [x, y, z, radius, height, r, g, b]
function* kind(list, make, stretch, name) {
  const geos = [make(1)]; yield; geos.push(make(2)); yield; const shot = yield* photograph(geos, stretch), G = new Group(), o = new Object3D(), c = new Color(), nearM = willowMat(), farM = farMat(shot, LEAFLIT), was = farM.onBeforeCompile, key = farM.customProgramCacheKey(), pools = [], cells = new Map(); G.name = name;
  // a card within reach of the eye is not drawn: the twigs stand there
  farM.onBeforeCompile = (sh) => { was(sh); sh.vertexShader = sh.vertexShader.replace('vec2 ax = instanceMatrix[0].xz;', `vec2 ax = instanceMatrix[0].xz; bool gone = distance(cameraPosition, C0) < ${NEAR}.0;`).replace('transformed = wp;', 'if (gone) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); transformed = wp;'); }; farM.customProgramCacheKey = () => key + 'n';
  const put = (q, i, m) => { const [x, y, z, w, h, r, g, b] = q, j = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1; o.position.set(x, y, z); o.rotation.set(0, j * 6.283, 0); o.scale.set(w * 1.2, h, w * 1.2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(r, g, b)); };
  for (let v = 0; v < 2; v++) {
    const L = list.filter((_, i) => i % 2 === v), far = new InstancedMesh(card(v), farM, L.length), pool = new InstancedMesh(geos[v], nearM, 60); L.forEach((q, i) => { put(q, i, far); const k = Math.floor(q[0] / 32) + ',' + Math.floor(q[2] / 32); cells.has(k) ? cells.get(k).push([q, v]) : cells.set(k, [[q, v]]); });
    far.frustumCulled = pool.frustumCulled = false; far.name = name + '-far'; pool.name = name; put(list[0], 0, pool); pool.count = 0; for (const m of [far, pool]) { m.userData.noCollide = true; m.receiveShadow = true; G.add(m); } pool.castShadow = true; pools.push(pool); yield;
  }
  const at = new Vector3(1e9, 0, 0);
  G.userData.near = (cam) => {
    const p = cam.position; if (p.distanceTo(at) < STEP) return; at.copy(p); const n = [0, 0], i0 = Math.floor(p.x / 32), j0 = Math.floor(p.z / 32);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [q, v] of cells.get((i0 + i) + ',' + (j0 + j)) || []) if (n[v] < 60 && Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.z) < NEAR + STEP + 1) put(q, n[v]++, pools[v]);
    pools.forEach((m, v) => { m.count = n[v]; if (n[v]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } });
  };
  return G;
}
// the shade and litter under each: a disc on the ground, dark in the middle
function* shade(list) {
  const N = 10, P = [0, 0, 0], A = [0.62], I = []; for (let k = 0; k < N; k++) { const a = k / N * 6.283; P.push(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62, Math.cos(a) * 1.12, 0, Math.sin(a) * 1.12); A.push(0.42, 0); const u = 1 + k * 2, v = 1 + ((k + 1) % N) * 2; I.push(0, v, u, u, v, u + 1, u + 1, v, v + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(A.flatMap((a) => [0.05, 0.043, 0.03, a]), 4)); g.setIndex(I);
  const m = new InstancedMesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, fog: true }), list.length), o = new Object3D(), up = new Vector3(0, 1, 0), n = new Vector3(); let t = performance.now(), i = 0;
  for (const [x, y, z, w] of list) { n.set(groundY(x - w, z) - groundY(x + w, z), 2 * w, groundY(x, z - w) - groundY(x, z + w)).normalize(); o.position.set(x, y + 0.2, z); o.quaternion.setFromUnitVectors(up, n); o.scale.setScalar(w * 1.15); o.updateMatrix(); m.setMatrixAt(i++, o.matrix); if (performance.now() - t > 6) { yield; t = performance.now(); } }
  m.frustumCulled = false; m.userData.noCollide = true; m.name = 'field-shrub-shade'; m.renderOrder = 2; return m;
}
// list: landscape.js's { x, y, z, h, r, kind }
// lift(x, z): how far the beds move the mountains' ground there
export function* steps(list, lift = () => 0) {
  const r = mulberry(5150), G = new Group(), bush = [], tree = []; G.name = 'field-shrubs';
  for (const t of list) {
    if (t.off || t.kind === 2) continue; const thin = r(); if (thin < (t.kind === 6 ? 0.5 : t.kind === 5 ? 0.3 : 0)) continue;   // (the old crowns stood in for smaller growth too; the grass does that now)
    const b = 0.75 + r() * 0.5, q = [t.x, t.y - 0.14 + lift(t.x, t.z), t.z], olive = r();   // (gone: where a bridge or the road is; counted, so that the others stay as they are)
    if (t.gone) { if (!(t.kind < 2 && t.h > t.r * 1.45 + 1.2) && t.kind !== 3) r(); continue; }
    if (t.kind < 2 && t.h > t.r * 1.45 + 1.2) tree.push([...q, t.r * 1.05, t.h * 1.05, 0.165 * b, 0.195 * b, 0.085 * b]);
    else if (t.kind === 3) tree.push([...q, t.r * 0.8, t.h * 0.85, 0.12 * b, 0.165 * b, 0.065 * b]);
    else { const k = t.kind < 2 || t.kind === 5 ? 0.85 : 0.9, w = t.r * k; bush.push([...q, w, w * (1.25 + r() * 0.75) + 0.15, ...(olive < 0.62 ? [0.185, 0.215, 0.1] : olive < 0.88 ? [0.26, 0.26, 0.14] : [0.33, 0.27, 0.16]).map((v) => v * b)]); }
  }
  yield; const parts = [];
  if (bush.length) parts.push(yield* kind(bush, (k) => willowGeo(300 + k, { size: 0.105, twigs: 250, per: 8, stems: 9, low: 1 }), 0.8, 'field-bush'));
  if (tree.length) parts.push(yield* kind(tree, (k) => broadGeo(310 + k, 0.55, 1.3), 0.6, 'field-konar'));
  done(); for (const p of parts) G.add(p); const S = yield* shade([...bush, ...tree.filter((q) => Math.hypot(q[0] - 300, q[2]) < 900)]); G.add(S);
  G.userData = { near: (cam) => { for (const p of parts) p.userData.near(cam); const p = cam.position, k = Math.min(1, Math.max(0, (p.y - groundY(p.x, p.z) - 9) / 22)); S.material.opacity = 1 - 0.8 * k; }   /* from above the bushes are thin cards and the discs under them stood alone */, count: [bush.length, tree.length] }; return G;
}
export function build() { const L = []; for (let i = 0; i < 7; i++) L.push({ x: i * 4 - 12, y: 0, z: (i % 3) * 2, h: i % 3 ? 1.6 : 4.4, r: i % 3 ? 1.1 : 2, kind: i % 3 ? 4 : 0 }); const g = steps(L); for (;;) { const q = g.next(); if (q.done) { const m = q.value.getObjectByName('field-shrub-shade'); m.removeFromParent(); return q.value; } } }
