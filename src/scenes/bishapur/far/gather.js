// The same shape set out in many small sets (the gorge's trees and shrubs: a few copies in each square, near and far ones shown by turns) costs a call to the graphics card for each: over a
// thousand there. Here all sets of one shape and one material are drawn as one: each stays what it was, shows and hides itself as before, and only its copies are laid into a common buffer.
import { InstancedMesh, Matrix4, Sphere } from 'three';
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
    this.view = new SetView({ like, mats, cols, cells, shapes: [{ g, size: 0 }], root }); this.sets = sets; this.g = g; this.mat = L.material; this.mask = L.layers.mask; this.seen = sets.map((m) => [m.instanceMatrix.version, m.count, m.instanceColor?.version]); this.up = new Map();
    for (const m of sets) { m.layers.mask = 0; m.dispose(); }      // (the sets themselves are drawn no more; walk, rays and parts find them as before)
    const S = shapesOf(g, soft); if (S.then) S.then((L) => { if (!this.dead) this.view.levels(L); }); else this.view.levels(S);
  }
  // which of them show themselves now; false: one was changed since, all of it is to be gathered anew
  look(shown) {
    const { sets, seen, up, cellsOf } = this; up.clear(); let any = false;
    for (let i = 0; i < sets.length; i++) {
      const m = sets[i]; let on = m.visible; if (on) { const s = seen[i]; if (m.geometry !== this.g || m.material !== this.mat || m.instanceMatrix.version !== s[0] || m.count !== s[1] || m.instanceColor?.version !== s[2]) return false; let u = up.get(m.parent); if (u === undefined) up.set(m.parent, u = !!m.parent && shown(m.parent)); on = u; }
      for (const c of cellsOf[i]) c.on = on; any = any || on;
    }
    this.any = any; return true;
  }
  gone() { this.dead = true; for (const m of this.sets) m.layers.mask = this.mask; this.view.gone(); }
}
