// The three lanterns on the Hijr's wall, one in the middle of the curve and one by each end: a gilt stepped foot, a turned
// baluster shaft, a flaring cup and an eight-sided lantern of green glass behind gilt cusped frames, a small dome and a
// knobbed spire; about 2.2 m tall. Lit green-white at night (arcades-14, -15, -16, -24).
import { CylinderGeometry, Color, Group, Mesh, MeshStandardMaterial, Shape, ShapeGeometry, Path } from 'three';
import { turned, merge } from './arcade-geo.js';

export const meta = {
  id: 'masjid-al-haram/hijr-lantern', name: { fa: 'چراغ دیوار حجر اسماعیل', en: 'Lantern of the Hijr wall' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 0.6, d: 0.6, h: 2.2 }, sources: ['places/masjid-al-haram/notes/arcades.md#hijr'], budget: { tris: 1700 },
};
const made = new WeakMap();
function parts(M) {
  if (made.has(M)) return made.get(M);
  const oct = Math.PI / 8, y0 = 1.02, H = 0.7, r = 0.265;
  const gilt = [turned([[0, 0], [0.29, 0], [0.29, 0.1], [0.25, 0.1], [0.25, 0.16]], 8).rotateY(oct), turned([[0.24, 0.14], [0.13, 0.2], [0.12, 0.26], [0.16, 0.28], [0.1, 0.32], [0.075, 0.37], [0.1, 0.45], [0.1, 0.5], [0.07, 0.55], [0.095, 0.61], [0.095, 0.67], [0.065, 0.73], [0.1, 0.77], [0.07, 0.8]], 14),
    turned([[0.07, 0.8], [0.13, 0.85], [0.27, 0.95], [0.3, 0.97], [0.3, 1.02], [0.26, 1.04]], 8).rotateY(oct), turned([[0.26, y0 + H - 0.02], [0.3, y0 + H], [0.3, y0 + H + 0.05], [0.24, y0 + H + 0.08], [0.17, y0 + H + 0.15], [0.12, y0 + H + 0.19]], 8).rotateY(oct),
    turned([[0.11, y0 + H + 0.17], [0.12, y0 + H + 0.22], [0.09, y0 + H + 0.28], [0.03, y0 + H + 0.31], [0.05, y0 + H + 0.34], [0.02, y0 + H + 0.37], [0.035, y0 + H + 0.4], [0.012, y0 + H + 0.44], [0.022, y0 + H + 0.47], [0, y0 + H + 0.54]], 8)];
  // the frames: on each side a gilt plate pierced by a tall opening with cusped waist and round ends
  const w = r * Math.sin(oct), s = new Shape([[-w, 0], [w, 0], [w, H], [-w, H]].map(([x, y]) => ({ x, y }))), h = new Path(), a = w * 0.68;
  h.moveTo(-a, 0.14); h.quadraticCurveTo(-a, 0.05, 0, 0.05); h.quadraticCurveTo(a, 0.05, a, 0.14); h.quadraticCurveTo(a, 0.2, a * 0.72, 0.21); h.lineTo(a, 0.24); h.lineTo(a, H - 0.24); h.lineTo(a * 0.72, H - 0.21); h.quadraticCurveTo(a, H - 0.2, a, H - 0.14); h.quadraticCurveTo(a, H - 0.05, 0, H - 0.05); h.quadraticCurveTo(-a, H - 0.05, -a, H - 0.14); h.quadraticCurveTo(-a, H - 0.2, -a * 0.72, H - 0.21); h.lineTo(-a, H - 0.24); h.lineTo(-a, 0.24); h.lineTo(-a * 0.72, 0.21); h.quadraticCurveTo(-a, 0.2, -a, 0.14); s.holes.push(h);
  for (let k = 0; k < 8; k++) gilt.push(new ShapeGeometry(s, 5).translate(0, y0, r * Math.cos(oct)).rotateY(k * Math.PI / 4));
  const glass = new MeshStandardMaterial({ color: 0x0f6a3c, roughness: 0.25, envMap: M.env.day, envMapIntensity: 0.5, emissive: new Color(0.35, 1.0, 0.5), emissiveIntensity: 1 }); M.envMats.push(glass);
  glass.onBeforeCompile = (sh) => { sh.uniforms.uLamp = M.U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= uLamp * 1.5;'); };
  const P = { gilt: merge(gilt), pane: new CylinderGeometry(r * 0.95, r * 0.95, H, 8, 1, true).rotateY(oct).translate(0, y0 + H / 2, 0), glass }; made.set(M, P); return P;
}
// one lantern, or one at each of the places given
export function build(M, at = [[0, 0, 0]]) {
  const P = parts(M), G = new Group(), all = (g) => merge(at.map((p) => g.clone().translate(...p))); G.name = 'hijr-lantern'; const a = new Mesh(all(P.gilt), M.gold), b = new Mesh(all(P.pane), P.glass); a.castShadow = true; G.add(a, b); return G;
}
