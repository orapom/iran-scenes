// The Green Palace, outside, as one part: its terrace stands from the start; the building itself (walls, windows, portal, reliefs, lions, loggias, roof) is fetched and built, in slices, when the eye first
// comes within 420 m. Beyond 170 m the small carving is left undrawn. For explore mode its walls are given as plain
// upright faces from the start (never drawn), so that the walker is stopped whatever has been loaded.
import { MeshBasicMaterial } from 'three';
import { Soup } from '../white-palace/geo.js';
import { sliced, handOver } from '../slices.js';
import { placed, OUTLINE, ORIGIN, FLOOR_Y, POOL, POSTS, ZB, HX, HL, XB, XG, ZE, ZS, ZG, ZGB, toSite } from './plan.js';
import * as terrace from './terrace.js';

export const meta = {
  id: 'saadabad-palace/green-palace', name: { fa: 'کاخ سبز (شهوند)', en: 'Green Palace' },
  kind: 'building', place: 'saadabad-palace', made: 'code', size: { w: 44, d: 61, h: 15.5 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace', 'places/saadabad-palace/refs/green-palace'], budget: { tris: 420000 },
};
const LOAD = 420, FINE = 170;
export function build(env) {
  const g = terrace.build(), all = {}; g.name = 'green-palace'; let job = null, done = false;
  const w = new Soup(), wall = (a, b) => w.quad([a[0], -0.6, a[1]], [b[0], -0.6, b[1]], [b[0], 3, b[1]], [a[0], 3, a[1]]); OUTLINE.forEach((a, i) => wall(a, OUTLINE[(i + 1) % OUTLINE.length])); for (const s of [-1, 1]) wall([s * 1.5, ZB], [s * 1.5, ZB + 1.6]); for (const s of [-1, 1]) { wall([s * 2.3, ZB + 0.78], [s * 3.75, ZB + 0.78]); wall([s * 3.75, ZB], [s * 3.75, ZB + 0.78]); wall([s * 2.3, ZB], [s * 2.3, ZB + 0.78]); } for (const s of [-1, 1]) wall([s * 0.62, ZB + 1.6], [s * 1.5, ZB + 1.6]);   // the lobby's front stands open in the middle: the rooms' own level takes over there (interior.js)
  for (let i = 0; i < 20; i++) { const p = (k) => [POOL.x + Math.cos(k * 0.31416) * (POOL.r + 0.4), POOL.z + Math.sin(k * 0.31416) * (POOL.r + 0.4)]; wall(p(i), p(i + 1)); }
  const solid = w.mesh(new MeshBasicMaterial(), 'gp-solid', false); solid.layers.set(30); solid.castShadow = false; g.add(solid);
  // for the walker outside there is no ground inside the walls, only the roof: the elevation data's ground runs through the lower floor, and whoever walked there against a sofa would step over to it
  const r = new Soup(); for (const [x, z0, z1] of [[HX, ZS, ZE], [HL, ZG, ZS], [XB, ZE, ZB], [XG, ZGB, ZG]]) r.quad([-x, 9.4, z1], [x, 9.4, z1], [x, 9.4, z0], [-x, 9.4, z0]); const roof = r.mesh(new MeshBasicMaterial(), 'gp-no-ground', false); roof.layers.set(30); roof.castShadow = false; roof.userData.noCollide = true; g.add(roof); g.userData.ground = [...(g.userData.ground || []), roof];
  const load = () => job ||= import('./building.js').then(async (m) => { for (const [k, make] of Object.entries(m.PIECES)) { const o = await sliced(make()); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.visible = false; g.add(o); o.updateMatrixWorld(true); await sliced(handOver(o, env?.scene, env?.renderer)); await env?.warm?.(o); o.visible = !g.userData.hid; all[k] = o; g.userData.fresh = true; } done = true; g.userData.fresh = true; });
  g.userData.load = load; g.userData.solids = [solid]; g.userData.posts = POSTS.map(([x, z]) => { const [a, b] = toSite(x, z); return [a, b, 0.3]; });
  g.userData.indoors = (on, open) => { for (const k in all) if (k !== 'reliefs' && k !== 'lions') all[k].visible = !on; else if (on) all[k].visible = false; const dark = all.portal?.children.find((o) => /dark/.test(o.name)); if (dark) dark.visible = !open; g.userData.hid = on; };
  g.userData.update = (t, dt, cam) => { if (g.userData.hid) return false; const d = Math.hypot(cam.position.x - ORIGIN[0], (cam.position.y - FLOOR_Y) * 0.7, cam.position.z - ORIGIN[1]); g.visible = d < 900; if (d < LOAD) load(); if (!done) return false; const fine = d < FINE; let ch = g.userData.fresh; g.userData.fresh = false; for (const k of ['window', 'lions', 'reliefs']) if (all[k] && all[k].visible !== (fine || k === 'window')) { all[k].visible = fine || k === 'window'; ch = true; } return ch; };
  if (env?.standalone) load(); return g;
}
