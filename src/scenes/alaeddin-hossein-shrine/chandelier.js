// The chandelier in the great iwan (photo bl09, lit in c2018 and nd15): a long tent of crystal strings falling from a small
// crown to a wide gilt ring, a basket of shorter strings below it, a second ring and a last tassel, on a long chain.
import { CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { Bag } from './kit.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/chandelier', name: { fa: 'لوستر ایوان', en: "The iwan's chandelier" },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1.5, d: 1.5, h: 2.9 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#front', 'reference photos bl09, c2018 (SOURCES.md)'],
  budget: { tris: 5000 },
};
// upright strings of small beads with gaps between them (cut out)
export function strandSheet() { const [c, g] = canvas(128, 128), R = rng(94); for (let x = 0; x < 8; x++) { g.fillStyle = 'rgba(214,206,190,1)'; g.fillRect(x * 16 + 6, 0, 4, 128); for (let y = 0; y < 8; y++) { const v = R(); g.fillStyle = v < 0.2 ? '#a89a7c' : v < 0.65 ? '#efe8d8' : '#ffffff'; g.beginPath(); g.ellipse(x * 16 + 8, y * 16 + 8, 5.2, 7, 0, 0, 7); g.fill(); } } return tex(c); }
const strings = (P, n, per = 0.22) => { const g = new LatheGeometry(P.map(([r, y]) => new Vector2(r, y)), 32), u = g.attributes.uv, len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * n / 8, len[i % P.length] / per); return g; };
export function iwanChandelier(B, M, x, y, z, top) {   // y: the tassel's tip
  const ring = (r, h, t) => B.add(M.brass, new TorusGeometry(r, t, 6, 40).rotateX(Math.PI / 2).translate(x, y + h, z)), put = (P, n) => B.add(M.strands, strings(P, n).translate(x, y, z));
  put([[0.74, 1.12], [0.52, 1.5], [0.32, 2.0], [0.18, 2.45], [0.1, 2.75]], 88); put([[0.56, 1.14], [0.36, 1.55], [0.2, 2.05], [0.09, 2.6]], 56);   // the tent, two skins
  put([[0.74, 0.9], [0.74, 1.1]], 88); put([[0.27, 0.36], [0.5, 0.42], [0.67, 0.62], [0.72, 0.9]], 72); put([[0.2, 0.42], [0.44, 0.6], [0.5, 0.95]], 48); put([[0.03, 0], [0.16, 0.12], [0.22, 0.34]], 32);
  ring(0.75, 1.11, 0.03); ring(0.735, 0.9, 0.016); ring(0.27, 0.36, 0.022); ring(0.11, 2.76, 0.025); B.add(M.brass, new SphereGeometry(0.08, 12, 8).translate(x, y + 2.84, z)); B.add(M.brass, new CylinderGeometry(0.012, 0.012, top - y - 2.84, 5).translate(x, (top + y + 2.84) / 2, z));
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; B.add(M.led, new SphereGeometry(0.028, 6, 5).translate(x + Math.sin(a) * 0.42, y + 1.0, z + Math.cos(a) * 0.42)); }
}
// the chandelier of the side iwans (hel-52450721102, 2777348): clear glass, a tall tent of strings to a broad ring, a basket below it, fourteen arms with tall cups; it does not burn on the night photo. Two white lamps do:
// a bulb that hangs under its tassel, and a white globe on a cord of its own nearer the front (hel-52451514619; os1183). y: the bulb's middle, front: the globe's place
export function sideChandelier(B, M, x, y, z, top, front) {
  const ring = (r, h, t) => B.add(M.brass, new TorusGeometry(r, t, 6, 32).rotateX(Math.PI / 2).translate(x, y + h, z)), put = (P, n) => B.add(M.strandsClear, strings(P, n).translate(x, y, z));
  put([[0.43, 1.02], [0.3, 1.5], [0.17, 2.1], [0.08, 2.66]], 56); put([[0.3, 1.04], [0.17, 1.6], [0.06, 2.6]], 36); put([[0.5, 0.72], [0.52, 0.86], [0.44, 1.02]], 64); put([[0.2, 0.36], [0.36, 0.46], [0.5, 0.72]], 48); put([[0.03, 0.16], [0.1, 0.24], [0.17, 0.4]], 24); ring(0.52, 0.87, 0.018); ring(0.2, 0.37, 0.014); ring(0.09, 2.67, 0.018);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, s = Math.sin(a), c = Math.cos(a), cup = (P) => B.add(M.cupGlass, new LatheGeometry(P.map(([r, h]) => new Vector2(r, h)), 10).translate(x + s * 0.7, y + 0.98, z + c * 0.7)); B.add(M.brass, new CylinderGeometry(0.009, 0.009, 0.24, 5).rotateX(Math.PI / 2).translate(0, 0, 0.6).rotateY(a).translate(x, y + 0.9, z)); cup([[0.012, -0.08], [0.036, -0.03], [0.034, 0.08], [0.05, 0.2]]); }
  B.add(M.brass, new CylinderGeometry(0.008, 0.008, top - y - 2.66, 5).translate(x, (top + y + 2.66) / 2, z)); B.add(M.globe, new SphereGeometry(0.055, 12, 8).scale(1, 1.25, 1).translate(x, y, z)); B.add(M.iron, new CylinderGeometry(0.03, 0.03, 0.06, 8).translate(x, y + 0.09, z)); B.add(M.iron, new CylinderGeometry(0.005, 0.005, 0.12, 4).translate(x, y + 0.17, z));
  B.add(M.globe, new SphereGeometry(0.11, 14, 10).scale(1, 1.05, 1).translate(x + 0.12, 6.02, front)); B.add(M.led, new CylinderGeometry(0.075, 0.075, 0.07, 12).translate(x + 0.12, 6.14, front)); B.add(M.iron, new CylinderGeometry(0.006, 0.006, 3.72, 4).translate(x + 0.12, 8.03, front));
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('chandelier'); iwanChandelier(B, M, 0, 0, 0, 4); return B.group(false); }
