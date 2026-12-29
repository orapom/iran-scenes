// What lies outside the picture is not sent to the card. three.js asks that of the BALL round each mesh; ours are long and flat (a street 150 m long, a wall of the halls, a row of parked cars), and such a ball reaches into
// nearly every picture: beside the side iwans 129 of 343 draws and 409k of 895k triangles were wholly outside it (29 Dec 2026). Here the boxes a mesh really fills (sub-boxes.js) are asked, in the world, before each picture.
// Left out: what moves by itself in a way the box does not know (birds, passing cars, plants that change with the distance) and what its maker told never to drop (`frustumCulled = false`); of people and parked cars the
// ground their group keeps to is asked (cull.js, `takes`). What passes is asked about once more: does it stand behind something (ask-cull.js)? A thing is dropped through its layers, not through `visible`, which other rules of the scene set too.
import { Box3, Frustum, Matrix4 } from 'three';
import { ofCopies, ofPlaces, ofShape } from './sub-boxes.js';

const M = new Matrix4(), F = new Frustum(), SKIP = new Set(['pigeons']), MOVING = new Set(['traffic', 'visitors', 'pilgrims']), LEAVES = new Set(['yard-trees', 'palms']), WIDE = 0.4;   // metres added all round: leaves and cloth that stir (walls do not)
const has = (b) => b && !b.isEmpty() && Number.isFinite(b.min.x);
// the boxes of a mesh as it stands now, its copies counted; null: nobody can tell
function boxesOf(o) {
  const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!has(g.boundingBox)) return null; let L, still = false;
  if (o.isInstancedMesh) { if (!o.count) return null; L = ofCopies(o, g.boundingBox); }
  else { L = g.userData.boxes; if (L) still = true; else { const p = g.attributes.position, d = Object.getOwnPropertyDescriptor(p, 'array'); if (g.index && p.isBufferAttribute && !p.normalized && p.itemSize === 3 && d?.value && d.value.length > 900 && g.boundingBox.min.distanceTo(g.boundingBox.max) > 8) L = g.userData.boxes = ofShape(d.value, g.index.array); } if (!L?.length) L = [g.boundingBox]; }
  return L.map((b) => b.clone().applyMatrix4(o.matrixWorld).expandByScalar(still ? 0.05 : WIDE));
}
export function framer(ask = null) {   // ask: ask-cull.js, which knows what stands behind other things
  const parts = new Map(), off = [], back = () => { for (const q of off) q.o.layers.mask = q.mask; off.length = 0; }, drop = (o) => { if (o.layers.mask) { off.push({ o, mask: o.layers.mask }); o.layers.mask = 0; } };
  const DARK = /shad(e|ow)|pool|glow/, held = (o) => { const { w, h, y } = o.userData.takes || { w: 6, h: 2.5, y: -0.05 }, b = ofPlaces(o.userData.stands, w + 0.4, y - 0.3, y + h + 0.3); return b.length ? b : null; };
  const add = (id, part) => {
    const L = []; if (SKIP.has(id)) return; const walk = (o) => {
      if (o.userData.stands) { L.push({ o, all: [], boxes: held(o), sets: null, fixed: true, due: 0 }); return; }   // (a group of people or cars is one thing: its meshes come and go with the distance)
      if (o.userData.grades) return; if (o.isMesh && o.frustumCulled && !o.isSkinnedMesh && !MOVING.has(id)) L.push({ o, all: null, boxes: null, sets: null, fixed: false, at: null, n: -1, v: -1, mask: 1 });
      for (const c of o.children) walk(c);
    }; walk(part); if (ask && (MOVING.has(id) || LEAVES.has(id))) ask.last(part); parts.set(id, { part, L });
  };
  // the meshes of such a group as they are now (not the shadows at their feet and the light before the cars, which reach beyond its ground)
  const members = (q) => { if (q.due-- > 0) return; q.due = 20 + (parts.size + q.boxes.length) % 7; q.all.length = 0; q.o.traverse((m) => { if (m.isMesh && !DARK.test(m.name)) q.all.push(m); }); ask?.last(q.o); };
  // the boxes made anew when the mesh or its copies have moved; one that keeps moving is let be
  const fresh = (q) => {
    const { o } = q, e = o.matrixWorld.elements, n = o.isInstancedMesh ? o.count : 0, v = o.isInstancedMesh ? o.instanceMatrix.version : 0; if (q.at && n === q.n && v === q.v && q.at[0] === e[12] && q.at[1] === e[13] && q.at[2] === e[14] && q.at[3] === e[0] && q.at[4] === e[8] && q.g === o.geometry) return;
    if (q.at && (n !== q.n || v !== q.v) && ++q.moves > 3) q.never = true; q.moves ??= 0; q.g = o.geometry; q.boxes = q.never ? null : boxesOf(o); q.sets = null; q.at = [e[12], e[13], e[14], e[0], e[8]]; q.n = n; q.v = v;
  };
  // is anything of it to be seen? One box in the picture that nothing is known to hide is enough
  const seen = (q, asks) => { if (asks && q.sets) { for (const c of q.sets) if (ask.shows(c)) return true; return false; } if (ask && !q.sets) q.sets = [...new Set(q.boxes.map(ask.setOf))]; return q.boxes.some((b) => F.intersectsBox(b)); };
  return {
    back, off, add, parts,
    // right before the picture is drawn; `whole`: it draws the shadow map too, which needs what stands outside
    see(cam, whole) {
      back(); if (whole) return; let shown = ''; for (const [id, { part }] of parts) { shown += part.visible ? id[0] : '.'; if (id === 'rooms' || id === 'library') for (const c of part.children) shown += c.visible ? 1 : 0; } const asks = ask?.begin(cam, shown); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      for (const { part, L } of parts.values()) { if (!part.visible) continue; for (const q of L) { if (!q.o.visible) continue; if (!q.fixed) { fresh(q); if (q.never) continue; }
        if (!q.boxes) continue; if (q.all) members(q); if (seen(q, asks)) continue; if (q.all) for (const o of q.all) drop(o); else drop(q.o); } }
    },
  };
}
