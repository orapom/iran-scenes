// What lies outside the picture is not sent to the card. three.js asks that of the BALL round each mesh; ours are long and flat (a street 150 m long, a wall of the halls, a row of parked cars), and such a ball reaches into
// nearly every picture: beside the side iwans 129 of 343 draws and 409k of 895k triangles were wholly outside it (29 Dec 2026). Here the BOX round each mesh is asked, in the world, before each picture.
// Left out: what moves by itself in a way the box does not know (birds, passing cars, plants that change with the distance) and what its maker told never to drop (`frustumCulled = false`); of people and parked cars the
// ground their group keeps to is asked (cull.js, `takes`). A thing is dropped through its layers, not through `visible`, which other rules of the scene set too.
import { Box3, Frustum, Matrix4 } from 'three';

const M = new Matrix4(), F = new Frustum(), B = new Box3(), SKIP = new Set(['pigeons']), WIDE = 0.4;   // metres added all round: leaves and cloth that stir
// the box of a mesh as it stands now, its copies counted
function boxOf(o, to) {
  const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); to.makeEmpty(); if (!g.boundingBox || g.boundingBox.isEmpty() || !Number.isFinite(g.boundingBox.min.x)) return null;
  if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); to.union(B.copy(g.boundingBox).applyMatrix4(M)); } if (to.isEmpty()) return null; } else to.copy(g.boundingBox);
  return to.applyMatrix4(o.matrixWorld).expandByScalar(WIDE);
}
export function framer() {
  const parts = new Map(), off = [], back = () => { for (const q of off) q.o.layers.mask = q.mask; off.length = 0; };
  const add = (id, part) => {
    const L = []; if (SKIP.has(id)) return; const walk = (o, held) => {
      if (o.userData.stands) { const { w, h, y } = o.userData.takes || { w: 7, h: 2.6, y: -0.05 }, b = new Box3(); for (const [x, z] of o.userData.stands) b.union(B.set({ x: x - w, y, z: z - w }, { x: x + w, y: y + h + 0.5, z: z + w })); held = b.isEmpty() ? null : b.expandByScalar(0.5); }
      else if (o.userData.grades) held = false;
      if (o.isMesh && o.frustumCulled && held !== false && !o.isSkinnedMesh && !(held === undefined && (id === 'traffic' || id === 'visitors' || id === 'pilgrims'))) L.push({ o, box: held || null, fixed: !!held, at: null, n: -1, v: -1, mask: 1 });
      for (const c of o.children) walk(c, held);
    }; walk(part, undefined); parts.set(id, { part, L });
  };
  return {
    back, off, add,
    // right before the picture is drawn; `whole`: it draws the shadow map too, which needs what stands outside
    see(cam, whole) {
      back(); if (whole) return; F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      for (const { part, L } of parts.values()) { if (!part.visible) continue; for (const q of L) { const { o } = q; if (!o.visible) continue;
        if (!q.fixed) { const e = o.matrixWorld.elements, n = o.isInstancedMesh ? o.count : 0, v = o.isInstancedMesh ? o.instanceMatrix.version : 0; if (!q.at || n !== q.n || v !== q.v || q.at[0] !== e[12] || q.at[1] !== e[13] || q.at[2] !== e[14] || q.at[3] !== e[0] || q.at[4] !== e[8] || q.g !== o.geometry) { if (q.at && (n !== q.n || v !== q.v) && ++q.moves > 3) { q.never = true; } q.moves ??= 0; q.g = o.geometry; q.box = q.never ? null : boxOf(o, q.box || new Box3()); q.at = [e[12], e[13], e[14], e[0], e[8]]; q.n = n; q.v = v; } if (q.never) continue; }
        if (q.box && !F.intersectsBox(q.box)) { q.mask = o.layers.mask; o.layers.mask = 0; off.push(q); } } }
    },
  };
}
