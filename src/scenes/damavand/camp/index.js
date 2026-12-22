// The third camp as a whole: the new hut, the old shelter and the tents, made when the visitor first comes within 700 m;
// and the floors for walking in the hut.
import { Group } from 'three';
import * as hut from './hut.js';
import * as old from './old-shelter.js';
import * as tents from './tents.js';
import { campMaterials } from './materials.js';

export function makeCamp(H, scene) {
  let g = null, M = null; const P = hut.PLACE, c = Math.cos(P.yaw), s = Math.sin(P.yaw);
  const local = (x, z) => [(x - P.x) * c - (z - P.z) * s, (x - P.x) * s + (z - P.z) * c];
  const world = (x, z) => [P.x + x * c + z * s, P.z - x * s + z * c];
  let plan = null, y0 = 0;
  const ground = (x, z) => Math.hypot(x - P.x, z - P.z) < 21;
  function make() {
    M = campMaterials(); g = new Group();
    y0 = H.height(P.x, P.z) + P.up; const h = hut.build({ M }); h.position.set(P.x, y0, P.z); h.rotation.y = P.yaw; plan = h.userData.plan;
    const O = old.PLACE, b = old.build({ M }); b.position.set(O.x, H.height(O.x, O.z), O.z); b.rotation.y = O.yaw;
    g.add(h, b, tents.build({ height: H.height, keep: (x, z) => Math.hypot(x - O.x, z - O.z) > 9 })); scene.add(g); g.userData.hut = h;
  }
  const at = (l) => ({ height(x, z) { if (!plan || !ground(x, z)) return NaN; const [a, b] = local(x, z), h = plan[l].height(a, b); return h + y0; }, blocked(x, z) { if (!plan || !ground(x, z)) return false; const [a, b] = local(x, z); return plan[l].blocked(a, b); } });
  const G = at(0), U = at(1), O = old.PLACE, oc = Math.cos(O.yaw), os = Math.sin(O.yaw);
  return {
    height(x, z) { const h = G.height(x, z); return Number.isNaN(h) ? H.height(x, z) : h; },
    blocked(x, z) { if (!g) return false; if (G.blocked(x, z)) return true; const a = (x - O.x) * oc - (z - O.z) * os, b = (x - O.x) * os + (z - O.z) * oc; if (Math.abs(a) < 5.4 && Math.abs(b) < 3) return true; return ground(x, z) ? false : g.children[2].userData.spots.some(([p, q]) => Math.hypot(p - x, q - z) < 1.15); },
    upper: { id: 'hut-up', terrain: U, bounds: [[-7.3, -10.6], [7.3, -10.6], [7.3, 4.1], [-7.3, 4.1]].map(([a, b]) => world(a, b)) },
    // near: draw it; the rooms only from close by. Within the sight of the finest land only (the level ground is cut there)
    follow(p, night, hi) { const d = Math.hypot(p.x - P.x, p.z - P.z); if (!g && d < 700) make(); if (!g) return; g.visible = d < 6000; g.userData.hut.userData.inner.visible = d < 60; const [a, b] = local(p.x, p.z); M.light(night, hi, d < 16 && Math.abs(a) < 7.6 && b > -10.9 && b < 9.4 && p.y > y0 && p.y < y0 + 8); },
    world, local,
  };
}
