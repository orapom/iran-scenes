// Rock, cliffs and cave walls from near: pieces whose beds, joints, blocks and drip forms were read off a photo. README: rock/README.md.
//   const wall = rockPiece(ctx, 'cliff', { at: [x, y, z], turn: 0.4 });  scene.add(wall);  hooks: wall.userData.update(t, dt, camera)
import { Box3, BufferAttribute, BufferGeometry, Group, InterleavedBuffer, InterleavedBufferAttribute, Mesh, Vector3 } from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { arrived, rockMaterial, texture, detail } from './rock/material.js';
import { PIECES } from './rock/pieces.js';
export { rockMaterial, rockSkin } from './rock/material.js';
export { PIECES } from './rock/pieces.js';
export { fringe, stalagmites, column } from './rock/dripstone.js';
export const meta = {
  id: 'shared/rock', name: { fa: 'سنگ و صخره و دیوارهٔ غار از نزدیک', en: 'Rock, cliff and cave wall from near' }, kind: 'terrain', place: 'shared', made: 'code', generator: 'src/lib/rock/gen/rockgen.py',
  size: { w: 10, d: 4, h: 6 }, sources: ['src/lib/rock/README.md', 'src/lib/rock/SOURCES.md'], budget: { tris: 110000 },
};
const bytes = (s) => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const a = atob(s), b = new Uint8Array(a.length); for (let i = 0; i < b.length; i++) b[i] = a.charCodeAt(i); return b; };
const made = new Map();    // each level is unpacked once, however often it stands in the scene
async function level(name, l, half) {
  const k = name + l; if (!made.has(k)) made.set(k, (async () => {
    const [d] = await Promise.all([PIECES[name].levels[l]().then((m) => m.default), MeshoptDecoder.ready]), V = new Uint8Array(d.n * 16), I = new Uint8Array(d.i * 4);
    MeshoptDecoder.decodeVertexBuffer(V, d.n, 16, bytes(d.v)); MeshoptDecoder.decodeIndexBuffer(I, d.i, 4, bytes(d.x)); const s = new Uint16Array(V.buffer), P = new Float32Array(d.n * 3); for (let i = 0; i < d.n; i++) for (let a = 0; a < 3; a++) P[i * 3 + a] = d.lo[a] + s[i * 8 + a] * d.q;
    const g = new BufferGeometry(), a = new InterleavedBuffer(new Int8Array(V.buffer), 16), b = new InterleavedBuffer(s, 8); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new InterleavedBufferAttribute(a, 3, 8, true)); g.setAttribute('uv', new InterleavedBufferAttribute(b, 2, 6, true));
    const J = new Uint32Array(I.buffer); g.setIndex(new BufferAttribute(d.n < 65536 ? Uint16Array.from(J) : J, 1)); const [normal, colour] = await Promise.all([texture(d.normal, { half }), texture(d.colour, { colour: true, half })]); return { g, normal, colour, size: d.size };
  })()); return made.get(k);
}
// the edges led back into the rock behind, so that a neighbour or the hillside meets them along a crooked line. tuck: metres at [left, right, top, foot], over `reach` metres
function sink(g, S, tuck, reach) {
  const p = g.attributes.position, q = new Float32Array(p.count * 3), h = g.clone(), k = (e) => { const t = Math.max(0, 1 - e / reach); return t * t; };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = 1 + 0.35 * Math.sin(y * 5.1 + 1.3 * Math.sin(y * 2.3)), v = 1 + 0.35 * Math.sin(x * 4.3 + 1.7 * Math.sin(x * 1.9)); q[i * 3] = x; q[i * 3 + 1] = y; q[i * 3 + 2] = p.getZ(i) - tuck[0] * k(x / w) - tuck[1] * k((S.w - x) / w) - tuck[2] * k((S.h - y) / v) - tuck[3] * k(y / v); }
  h.setAttribute('position', new BufferAttribute(q, 3)); return h;
}
// the piece's plane laid along a line in plan: line(x) -> [X, Z, angle], angle 0 looks to +z
function bend(g, line) {
  const p = g.attributes.position, n = g.attributes.normal, P = new Float32Array(p.count * 3), N = new Float32Array(p.count * 3), T = new Float32Array(p.count * 2), h = new BufferGeometry();
  for (let i = 0; i < p.count; i++) { const [X, Z, a] = line(p.getX(i)), c = Math.cos(a), s = Math.sin(a), z = p.getZ(i), x = n.getX(i), y = n.getZ(i); P.set([X + s * z, p.getY(i), Z + c * z], i * 3); N.set([c * x + s * y, n.getY(i), c * y - s * x], i * 3); T.set([c, s], i * 2); }
  h.setAttribute('position', new BufferAttribute(P, 3)); h.setAttribute('normal', new BufferAttribute(N, 3)); h.setAttribute('uv', g.attributes.uv); h.setAttribute('aFlat', p); h.setAttribute('aTurn', new BufferAttribute(T, 2)); h.setIndex(g.index); return h;
}
/** name: a piece of PIECES. at: where its lower left corner stands; turn: about y (0: it looks to +z); line: it follows a bent line in plan instead;
 *  scale, mirror; near: metres at which the fine level comes (it is fetched a little earlier); rim: metres over which its edge dissolves into the rock it stands in;
 *  tuck: [left, right, top, foot] metres by which its edges sink back over `reach` metres: the way to join pieces (let them overlap) and to set one into a hillside;
 *  tint: to bring its colour to the scene's rock; wet: 0..1 gloss; fine: strength of the tile; solid: false leaves it out of the walls one bumps into */
export function rockPiece(ctx = {}, name = 'cliff', o = {}) {
  const { at = [0, 0, 0], turn = 0, line = null, scale = 1, mirror = false, near = 12, rim = 0, tuck = null, reach = 1, tint = 0xffffff, wet = 0, fine = PIECES[name].fine ?? 1, rough = PIECES[name].rough ?? 0.96, solid = true } = o, g = new Group(), half = o.phone ?? (typeof screen !== 'undefined' && Math.min(screen.width, screen.height) < 700), S = PIECES[name].size;
  g.name = 'rock-' + name; g.position.set(...at); g.rotation.y = turn; g.scale.set(mirror ? -scale : scale, scale, scale);
  const put = async (l) => { const d = await level(name, l, half), m = rockMaterial({ normal: d.normal, colour: d.colour, tint, wet, fine, rough, rim, bent: !!line }); m.userData.U.uSize.value.set(S.w, S.h, wet, 0); const G = tuck ? sink(d.g, S, tuck, reach) : d.g, q = new Mesh(line ? bend(G, line) : G, m); q.castShadow = q.receiveShadow = true; q.name = `rock-${name}-${l}`; g.add(q); return q; };
  const tile = (q) => detail(half).then((t) => { q.material.userData.U.tFine.value = t; q.material.userData.U.uRock.value.y = 1; arrived(ctx); });      // only once somebody comes near: far off it shows nothing
  let far = null, close = null, asked = false, mixed = 0; const box = new Box3(), eye = new Vector3();
  const first = put(1).then((m) => { far = m; if (!solid) m.userData.noCollide = true; m.geometry.computeBoundingBox(); arrived(ctx); return g; });
  ctx.later?.(first, 'rock'); g.userData.ready = o.still || ctx.standalone ? first.then(() => fetchNear()) : first;
  function fetchNear() { asked = true; tile(far); return put(0).then(async (m) => { tile(m); m.userData.noCollide = true; if (!ctx.standalone && !o.still && ctx.warm) { m.visible = false; await ctx.warm(m); } close = m; arrived(ctx); }, () => { asked = false; }); }
  // (the far level's material is hidden, not the mesh: explore mode takes its walls from it)
  // two levels, the one dissolving into the other between near and 0.8 near
  g.userData.update = (t, dt, camera) => {
    if (!far) return; g.updateWorldMatrix(true, false); box.copy(far.geometry.boundingBox); eye.setFromMatrixPosition(camera.matrixWorld); g.worldToLocal(eye); const d = box.distanceToPoint(eye) * scale;
    if (!asked && d < near * 1.6 + 3) fetchNear(); const want = close && d < near ? 1 : 0; mixed = o.still || want === mixed ? want : want > mixed ? Math.min(1, mixed + (dt || 0.016) * 2.5) : Math.max(0, mixed - (dt || 0.016) * 2.5);
    if (close) { close.visible = mixed > 0; close.material.userData.U.uRock.value.z = mixed; far.material.visible = mixed < 1; far.material.userData.U.uRock.value.z = mixed > 0 ? -mixed : 1; }
  };
  return g;
}
export const build = (ctx) => { const g = new Group(), w = rockPiece(ctx, 'cliff', { at: [-5, 0, 0], near: 1e6 }); g.add(w); g.userData.update = w.userData.update; g.userData.ready = w.userData.ready; return g; };
