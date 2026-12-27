// The same shape set out in many small sets (the gorge's trees and shrubs: a few copies in each square, near and far ones shown by turns) costs a call to the graphics card for each: over a
// thousand there. Here all sets of one shape and one material are drawn as one: each stays what it was, shows and hides itself as before, and only its copies are laid into a common buffer.
import { InstancedMesh, Matrix4, Object3D, Sphere } from 'three';
import { SetView, shapesOf } from './set-cells.js';

const M = new Matrix4(), ball = new Sphere();
export const alike = (m) => [m.geometry.id, m.material.id, +m.castShadow, +m.receiveShadow, m.renderOrder, m.layers.mask, m.instanceColor ? 1 : 0, m.customDepthMaterial?.id ?? ''].join('|');

export class Gathered {
  constructor(sets, root, soft) {
    const L = sets[0], g = L.geometry, n = sets.reduce((s, m) => s + m.count, 0), mats = new Float32Array(n * 16), cols = L.instanceColor ? new Float32Array(n * 3) : null, cells = []; let a = 0; if (!g.boundingSphere) g.computeBoundingSphere();
    this.cellsOf = [];
    for (const m of sets) {      // (large and small copies of a set apart, as in set-cells.js)
      m.updateWorldMatrix(true, false); m.computeBoundingSphere(); ball.copy(m.boundingSphere).applyMatrix4(m.matrixWorld); const K = [[], [], [], []], sc = new Float32Array(m.count), mine = []; let big = 0;
      for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); big = Math.max(big, sc[i] = M.getMaxScaleOnAxis()); } const up1 = m.matrixWorld.getMaxScaleOnAxis();
      for (let i = 0; i < m.count; i++) if (sc[i]) K[m.count < 12 ? 0 : Math.min(3, Math.max(0, Math.floor(Math.log2(big / sc[i]) * 1.25)))].push(i);
      for (const L of K) { if (!L.length) continue; let s = 0; for (const i of L) { m.getMatrixAt(i, M); M.premultiply(m.matrixWorld); M.toArray(mats, a * 16); if (cols) cols.set(m.instanceColor.array.subarray(i * 3, i * 3 + 3), a * 3); s = Math.max(s, sc[i]); a++; }
        const c = { a: a - L.length, n: L.length, on: false, x: ball.center.x, y: ball.center.y, z: ball.center.z, r: ball.radius, s: s * up1 }; cells.push(c); mine.push(c); }
      this.cellsOf.push(mine);
    }
    const like = new InstancedMesh(g, L.material, 1); for (const k of ['name', 'castShadow', 'receiveShadow', 'renderOrder', 'customDepthMaterial']) if (L[k] !== undefined) like[k] = L[k]; like.layers.mask = L.layers.mask;
    this.view = new SetView({ like, mats, cols, cells, shapes: [{ g, size: 0 }], root }); this.sets = sets; this.g = g; this.mat = L.material; this.mask = L.layers.mask; this.seen = sets.map((m) => [m.instanceMatrix.version, m.count, m.instanceColor?.version]);
    for (const P of new Set(sets.map((m) => m.parent))) if (P) Gathered.short(P);
    this.on = new Uint8Array(sets.length); this.turn = 0; this.auto = sets.map((m) => m.matrixAutoUpdate);
    for (const m of sets) { m.layers.mask = 0; m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.dispose(); }      // (where they stand is laid down here: 8,000 of them had their matrices worked out anew in every picture, 27 Dec 2026)
         // (the sets themselves are drawn no more; walk, rays and parts find them as before)
    const S = shapesOf(g, soft); if (S.then) S.then((L) => { if (!this.dead) this.view.levels(L); }); else this.view.levels(S);
  }
  // (and nobody walks through them for it: a group asks only those of its children that may move)
  static short(P) {
    if (P.userData.short || P.updateMatrixWorld !== Object3D.prototype.updateMatrixWorld) { if (P.userData.short) P.userData.short.n = -1; return; } const S = P.userData.short = { n: -1, L: [] };
    P.updateMatrixWorld = function (force) {
      if (this.matrixAutoUpdate) this.updateMatrix(); if (this.matrixWorldNeedsUpdate || force) { if (this.matrixWorldAutoUpdate) { if (this.parent) this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); else this.matrixWorld.copy(this.matrix); } this.matrixWorldNeedsUpdate = false; force = true; }
      if (S.n !== this.children.length) { S.n = this.children.length; S.L = this.children.filter((c) => c.matrixWorldAutoUpdate || c.children.length); } for (const c of S.L) c.updateMatrixWorld(force);
    };
  }
  // which of them show themselves now (shown(parent), asked once for each parent: `up`); false: one was changed since, all of it is to be gathered anew (looked at as it appears, then in every eighth picture)
  look(shown, up) {
    const { sets, seen, cellsOf, on: was } = this, turn = this.turn++; let any = false;
    for (let i = 0; i < sets.length; i++) {
      const m = sets[i]; let on = m.visible; if (on) { let u = up.get(m.parent); if (u === undefined) up.set(m.parent, u = !!m.parent && shown(m.parent)); on = u; } if (on && (!was[i] || !((i + turn) & 7))) { const s = seen[i]; if (m.geometry !== this.g || m.material !== this.mat || m.instanceMatrix.version !== s[0] || m.count !== s[1] || m.instanceColor?.version !== s[2]) return false; }
      if (+on !== was[i]) { was[i] = +on; for (const c of cellsOf[i]) c.on = on; } any = any || on;
    }
    this.any = any; return true;
  }
  gone() { this.dead = true; this.sets.forEach((m, i) => { m.layers.mask = this.mask; m.matrixAutoUpdate = this.auto[i]; m.matrixWorldAutoUpdate = true; if (m.parent?.userData.short) m.parent.userData.short.n = -1; }); this.view.gone(); }
}
