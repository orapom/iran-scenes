// The guards' hut on the visitors' car park, at the head of the path (today): a prefabricated cabin of ribbed sheet, grey-brown, with one lit window,
// and on the edge of its flat roof a short pole with the flag of the Islamic Republic of Iran (photo f71, which looks from the hut to the ziggurat).
// The photo shows the end of one long wall, the window and the flag; the cabin's length, its door and the other three walls are inferred, and its
// place is right within about 20 m (NOTES.md#guard-hut).
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { iranFlag } from '../../lib/flag.js';
import { frame, place } from './footing.js';
import { solo } from './solo.js';

export const meta = {
  id: 'chogha-zanbil/guard-hut', name: { fa: 'اتاقک نگهبانی و پرچم', en: "Guards' hut with the flag" }, kind: 'building', place: 'chogha-zanbil', made: 'code',
  size: { w: 6, d: 2.5, h: 4 }, sources: ['NOTES.md#guard-hut'], budget: { tris: 5000 },
};
// the middle of the hut; it lies along the line to the ziggurat, the end by the window nearer to it, the window's wall on the north
export const HUT = { x: 314, z: -141, turn: Math.atan2(141, -314) };
const L = 6, D = 2.5, H = 2.65;
export function makeGuardHut(c) {
  const G = new Group(), y0 = Math.min(...[[-3, -1.3], [3, -1.3], [-3, 1.3], [3, 1.3]].map(([a, b]) => c.feet.g.height(HUT.x + a, HUT.z + b))) + 0.12; G.name = 'guard-hut';
  const B = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y, z), add = (l, m, n) => { const o = new Mesh(l.length > 1 ? mergeGeometries(l) : l[0], m); o.name = n; o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  const mat = (color, o = {}) => new MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
  // sheet walls: flat panels with an upright rib every 0.2 m; the window's opening is left free in the long wall with the window
  const X = [1.0, 2.0], Y = [0.95, 2.15], walls = [B(L, H, 0.06, 0, H / 2, -D / 2), B(0.06, H, D, -L / 2, H / 2, 0), B(0.06, H, D, L / 2, H / 2, 0), B(X[0] + L / 2, H, 0.06, (X[0] - L / 2) / 2, H / 2, D / 2), B(L / 2 - X[1], H, 0.06, (X[1] + L / 2) / 2, H / 2, D / 2), B(1, Y[0], 0.06, 1.5, Y[0] / 2, D / 2), B(1, H - Y[1], 0.06, 1.5, (H + Y[1]) / 2, D / 2)];
  for (let x = -L / 2 + 0.1; x < L / 2; x += 0.2) { walls.push(B(0.035, H, 0.02, x, H / 2, -D / 2 - 0.035)); if (x > X[0] - 0.05 && x < X[1] + 0.05) walls.push(B(0.035, Y[0] - 0.06, 0.02, x, Y[0] / 2 - 0.03, D / 2 + 0.035)); else walls.push(B(0.035, H, 0.02, x, H / 2, D / 2 + 0.035)); }
  for (let z = -D / 2 + 0.1; z < D / 2; z += 0.2) for (const s of [-1, 1]) walls.push(B(0.02, H, 0.035, s * (L / 2 + 0.035), H / 2, z));
  add(walls, mat(0xb9b6b0), 'hut-walls');
  add([B(L + 0.16, 0.1, D + 0.16, 0, H + 0.03, 0), B(L + 0.1, 0.22, D + 0.1, 0, -0.1, 0), B(1.08, 0.05, 0.09, 1.5, Y[0], D / 2 + 0.03), B(1.08, 0.05, 0.09, 1.5, Y[1], D / 2 + 0.03), B(0.05, 1.2, 0.09, X[0], 1.55, D / 2 + 0.03), B(0.05, 1.2, 0.09, X[1], 1.55, D / 2 + 0.03), B(0.04, 0.8, 0.07, 1.5, 1.35, D / 2 + 0.02), B(1, 0.04, 0.07, 1.5, 1.77, D / 2 + 0.02)], mat(0x8b8a87), 'hut-frame');
  add([B(0.9, 2.05, 0.05, -1.7, 1.03, D / 2 + 0.06), B(0.12, 0.03, 0.09, -1.38, 1.0, D / 2 + 0.11)], mat(0xa3a19b), 'hut-door');
  add([B(1.3, 0.16, 0.7, -1.7, 0.02, D / 2 + 0.4)], mat(0x8d857b), 'hut-step');
  const glass = add([B(0.98, 1.18, 0.01, 1.5, 1.55, D / 2 - 0.02)], mat(0x4c5148, { roughness: 0.2, emissive: 0x000000 }), 'hut-window'); glass.castShadow = false;
  // the pole at the roof's edge, a metre from the far end, and the flag, blown by the wind
  const px = 1.95, top = H + 1.55; add([new CylinderGeometry(0.018, 0.022, 1.75, 8).translate(px, H + 0.7, D / 2 - 0.05)], mat(0x77736c, { metalness: 0.4 }), 'hut-pole');
  const flag = iranFlag({ w: 1.3, wind: 0.9 }); flag.position.set(px + 0.02, top - 1.3 / 1.75 / 2, D / 2 - 0.05); G.add(flag);
  const e = new Color(0xe8c94a); G.userData.applyColors = (col, n) => { glass.material.emissive.copy(e).multiplyScalar(n * 0.8); for (const m of flag.userData.materials || []) { m.emissive?.set(0x000000); } };
  G.userData.update = (t) => flag.userData.update(t);
  G.position.set(HUT.x, y0, HUT.z); G.rotation.y = -HUT.turn;
  const deg = [1, -1].map((k) => k * HUT.turn * 180 / Math.PI).find((d) => { const [x, z] = place(frame(HUT.x, HUT.z, d), 1, 0); return Math.hypot(x - HUT.x - Math.cos(HUT.turn), z - HUT.z - Math.sin(HUT.turn)) < 0.01; });
  c.feet.g.box(frame(HUT.x, HUT.z, deg), -L / 2, L / 2, -D / 2, D / 2, y0 + H);   // closed: nobody walks in
  return G;
}
export function build() { return makeGuardHut(solo('today')); }
