// A set that is laid out anew round the visitor every few steps (the valley's stones, brooms and trees). ./index.js looks at a set once, sorts it, and leaves alone what changes again and again: after
// the eighth step such a set was drawn whole, every copy in full, seen or not (8 to 9 million triangles in the valley on a phone, 27 Dec 2026). Here the set says itself what lies where: its copies are
// sorted by squares of the ground as they are laid, in arrays nobody looks at yet, and handed over whole when all are there.
import { Color, Object3D } from 'three';

const o = new Object3D(), c = new Color();
// like: an InstancedMesh with room for as many as there may be; far: ./index.js
export function patches(far, like, side = 32) {
  const most = like.instanceMatrix.count, g = like.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const wide = g.boundingSphere.center.length() + g.boundingSphere.radius, spare = { m: new Float32Array(most * 16), c: new Float32Array(most * 3) };
  like.userData.whole = true; const view = far?.add({ like, mats: like.instanceMatrix.array, cols: like.instanceColor.array, cells: [], least: g.boundingSphere.radius * 1.6 });
  return {
    // list: arrays that begin with x, z (what is over the room is left out); put(q, o, c): sets place, turn, size and colour of one
    *lay(list, put, ms = 3) {
      let time = performance.now(); const n = Math.min(most, list.length), box = new Map(), cells = [], sc = new Float32Array(most), X = spare.m, Y = spare.c; let a = 0;
      for (let i = 0; i < n; i++) { const q = list[i], k = Math.floor(q[0] / side) * 65536 + Math.floor(q[1] / side); const L = box.get(k); if (L) L.push(q); else box.set(k, [q]); } if (performance.now() - time > ms) { yield; time = performance.now(); }
      for (const L of box.values()) {
        const from = a, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let s = 0;
        for (const q of L) {
          put(q, o, c); o.updateMatrix(); o.matrix.toArray(X, a * 16); c.toArray(Y, a * 3); const { x, y, z } = o.position, k = sc[a++] = Math.max(o.scale.x, o.scale.y, o.scale.z), r = k * wide; s = Math.max(s, k);
          lo[0] = Math.min(lo[0], x - r); lo[1] = Math.min(lo[1], y - r); lo[2] = Math.min(lo[2], z - r); hi[0] = Math.max(hi[0], x + r); hi[1] = Math.max(hi[1], y + r); hi[2] = Math.max(hi[2], z + r); if (!(a & 63) && performance.now() - time > ms) { yield; time = performance.now(); }
        }
        cells.push({ a: from, n: a - from, x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2, z: (lo[2] + hi[2]) / 2, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, s });
      }
      spare.m = like.instanceMatrix.array; spare.c = like.instanceColor.array; like.instanceMatrix.array = X; like.instanceColor.array = Y; like.count = n; like.instanceMatrix.needsUpdate = like.instanceColor.needsUpdate = true; like.visible = n > 0; view?.anew(X, Y, cells, sc);
    },
  };
}
export const meta = { id: 'bishapur/far-patches', name: { fa: 'چیزهایی که گرد بیننده از نو چیده می‌شوند', en: 'Sets laid out anew round the visitor' }, kind: 'material', place: 'bishapur', made: 'code', sources: ['docs/methods/speed.md'] };
