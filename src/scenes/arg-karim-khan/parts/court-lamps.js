// The lamps: small floodlights at the feet of the court's piers and talar columns (r0168) and bracket lamps on the shelf at every
// rib of the wide rooms (r0261, r0255). Only the fixtures: what they light is worked out per pixel in the materials
// (courtLamps() in materials/night-glow.js, and the room light in surfaces.js), so there are no extra lights.
import { Group, InstancedMesh, BoxGeometry, SphereGeometry, CylinderGeometry, MeshStandardMaterial, Matrix4 } from 'three';
import { WINGS } from '../wing-layout.js';
import { roomBays } from './room-vault.js';
import { merge } from './window-kit.js';
import { RANGES, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/court-lamps', name: { fa: 'چراغ‌های حیاط و اتاق‌ها', en: 'Court and room lamps' },
  kind: 'prop', place: 'arg-karim-khan', made: 'code', size: { w: .2, d: .14, h: .12 }, sources: ['inventory #46, #63: r0168 (court at dusk), r0261 and r0255 (rooms)'], budget: { tris: 60 },
};
export function build(ctx, scene = false) {
  const root = new Group(); root.name = 'Lamps'; const body = new MeshStandardMaterial({ color: 0x35332f, roughness: .6 }), glow = new MeshStandardMaterial({ color: 0xd9d0ba, emissive: 0xffc04a, emissiveIntensity: 0, roughness: .4 }), bulb = new MeshStandardMaterial({ color: 0xf4efe2, emissive: 0xffdf9e, emissiveIntensity: .8 });
  const feet = [], shelf = [];
  if (!scene) { feet.push(basis({ o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] })); shelf.push(basis({ o: [.5, 0, 0], a: [1, 0, 0], n: [0, 0, 1] })); }
  else for (const [k, w] of Object.entries(WINGS)) {
    const r = RANGES[k], { ribs } = roomBays(k), seen = new Set();
    for (const s of [-1, 1]) feet.push(basis(r, s * w.column, 0, .32));
    for (const b of w.bays) for (const e of [-1, 1]) { const u = b.u + e * b.half, key = Math.round(u * 4); if (!seen.has(key)) { seen.add(key); feet.push(basis(r, u, 0, .3)); } if (b.kind === 'wide') for (const v of ribs) shelf.push(basis(r, b.u + e * (b.half - .23 - .14), 3.7, -v).multiply(new Matrix4().makeRotationY(-e * Math.PI / 2))); }
  }
  const add = (g, m, list, name) => { const im = new InstancedMesh(g, m, list.length); list.forEach((x, i) => im.setMatrixAt(i, x)); im.name = name; im.frustumCulled = false; im.userData.noCollide = true; root.add(im); };
  add(new BoxGeometry(.22, .08, .14).translate(0, .04, 0), body, feet, 'flood bodies'); add(new BoxGeometry(.18, .012, .1).translate(0, .087, 0), glow, feet, 'flood glass');
  add(merge([new CylinderGeometry(.02, .02, .1, 6).translate(0, .05, 0).toNonIndexed(), new BoxGeometry(.1, .05, .1).translate(0, .1, 0).toNonIndexed()]), body, shelf, 'shelf brackets'); add(new SphereGeometry(.045, 8, 6).translate(0, .15, 0), bulb, shelf, 'shelf bulbs');
  root.userData.applyColors = (col, n) => { glow.emissiveIntensity = 3 * n; bulb.emissiveIntensity = .8 + 1.6 * n; }; return root;
}
