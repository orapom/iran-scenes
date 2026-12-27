// What stands still is not gone over again for every picture. three.js walks through all the place's objects (2900) twice a picture, once for their places and once to ask each whether it is in view: on a phone more than the drawing.
//   - places: a part keeps them until something is hung into it (a text that arrives); one part a picture is gone over all the same, in turn. A part in which something moves by its own matrix is found by that round and is never kept again;
//   - in view: groups carry one ball round all their meshes' own balls (the very ones three.js asks): a group whose ball is outside the picture is passed over whole. So exactly the same meshes are drawn, and the same hooks called.
// Only while the picture on the screen is drawn: shadows, mirrors, the walk's floors and rays see everything as it is.
import { Object3D, Sphere, Vector3, Matrix4, Frustum } from 'three';

const MANY = 8;   // objects from which a group is worth a ball of its own
export function calm(scene, roots) {
  const parts = [], M = new Matrix4(), sight = new Frustum(), hid = [], v = new Vector3(), s = new Sphere(); let turn = 0, until = 0; const state = { on: true, parts, hidden: 0, moving: [] };
  // ------------------------------------------------------------------ the balls
  const ball = (o) => { const g = o.geometry; if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); return o.boundingSphere; } if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere; };
  // a group's things: null where one of them must always be asked (it is never left out by three, it is a light, or a kind not known here)
  const own = (o, list) => { if (o.isLight || o.isSprite || o.isSkinnedMesh || ((o.isMesh || o.isLine || o.isPoints) && !o.frustumCulled)) return false; if ((o.isMesh || o.isLine || o.isPoints) && o.geometry) list.push(o); for (const c of o.children) if (!own(c, list)) return false; return true; };
  const measure = (n) => { n.old = false; n.sph = null; const L = []; if (!own(n.o, L) || !L.length) return; const S = n.sph = new Sphere(); S.makeEmpty();
    for (const m of L) { m.updateWorldMatrix(true, false); s.copy(ball(m)).applyMatrix4(m.matrixWorld); if (!(s.radius >= 0)) continue; S.isEmpty() ? S.copy(s) : S.union(s); }
    n.sets = L.filter((m) => m.isInstancedMesh).map((m) => [m, m.boundingSphere]); n.shapes = L.map((m) => [m, m.userData.full || m.geometry]); S.radius *= 1.0001; };
  const tree = (o) => { let n = 0; o.traverse(() => n++); if (n < MANY) return null; const e = { o, old: true, sph: null, kids: [] }; for (const c of o.children) { const k = tree(c); if (k) e.kids.push(k); } return e; };
  // (a set of copies whose ball was made anew, a shape that was changed for another: the ball no longer holds)
  const holds = (n) => { for (const [m, b] of n.sets) if (m.boundingSphere !== b) return false; for (const [m, g] of n.shapes) if (m.geometry !== g && m.userData.full !== g) return false; return true; };
  const pass = (n) => { if (!n.o.visible) return; if (n.old && performance.now() < until) measure(n); if (!n.old && n.sph && !n.sph.isEmpty() && !sight.intersectsSphere(n.sph)) { if (holds(n)) { n.o.visible = false; hid.push(n.o); return; } n.old = true; } for (const k of n.kids) pass(k); };
  // ------------------------------------------------------------------ the places
  const watch = (o, wake) => o.traverse((c) => { if (c.userData.calm) return; Object.defineProperty(c.userData, 'calm', { value: true }); c.addEventListener('childadded', (e) => { wake(); watch(e.child, wake); }); c.addEventListener('childremoved', wake); });
  state.add = (more) => { for (const o of more) { if (!o || parts.some((p) => p.o === o)) continue; const p = { o, due: 2, moves: false, tree: tree(o) }, up = o.updateMatrixWorld; parts.push(p);
    watch(o, () => { p.due = 2; p.fresh = true; p.tree = null; });
    o.updateMatrixWorld = function (force) { if (p.due <= 0 && !p.moves && state.on) return; p.due--; up.call(this, p.moves ? force : true); }; } }; state.add(roots);   // (more may be hung in later)
  const round = () => { const p = parts[turn++ % parts.length]; if (!p) return; if (p.fresh) { p.fresh = false; p.tree = p.moves ? null : tree(p.o); }
    if (!p.moves && p.due <= 0) { const was = p.o.children.length ? sum(p.o) : 0; p.o.updateMatrixWorld.call(p.o, (p.due = 1, true)); if (was && Math.abs(sum(p.o) - was) > 1e-6 * (1 + Math.abs(was))) { p.moves = true; p.tree = null; state.moving.push(p.o.name); } } };
  const sum = (o) => { let t = 0, k = 1; o.traverse((c) => { const e = c.matrixWorld.elements; k = (k * 1.37) % 7; t += k * (e[12] + e[13] * 1.7 + e[14] * 2.3 + e[0] + e[2] * 1.3 + e[5]); }); return t; };
  const before = scene.onBeforeRender, after = scene.onAfterRender;
  scene.onBeforeRender = function (renderer, sc, camera, rt) { before.call(this, renderer, sc, camera, rt); if (!state.on) return; if (!rt) round(); if (rt || !camera.isPerspectiveCamera || (renderer.shadowMap.needsUpdate && !sc.userData.split) || renderer.shadowMap.autoUpdate) return;
    sight.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); until = performance.now() + 4; for (const p of parts) if (p.tree) pass(p.tree); state.hidden = hid.length; };
  const back = () => { for (const o of hid) o.visible = true; hid.length = 0; }; (scene.userData.back ||= []).push(back);   // (also between the picture's list and the shadows: roofs.js)
  scene.onAfterRender = function (...a) { back(); after.apply(this, a); };
  return state;
}
// the solids of the walk without the signs of the texts: they lie flat in walls that are there already, and come while one walks; each one that came had the whole walking ground read again (a minute of work on a phone)
export function noSigns(list) {
  const out = [], has = (o) => { let r = false; o.traverse((c) => { r ||= c.name.endsWith('-signs'); }); return r; };
  const take = (o) => { if (o.name.endsWith('-signs')) return; if (o.isMesh || !has(o)) out.push(o); else o.children.forEach(take); }; for (const o of list) take(o); return out;
}
export const meta = {
  id: 'persepolis-site/calm', name: { fa: 'آرامِ آنچه ایستاده است', en: 'What stands still is left alone' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new Object3D(); }
