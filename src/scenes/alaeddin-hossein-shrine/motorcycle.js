// The small motorcycles that visitors park by the fence (photos nd15, nd22, bl08): the common 125 cc roadster of Iran's streets: spoked
// wheels under round mudguards, an engine block with its fins, a rounded tank, a long flat seat, round lamp, rack and side stand.
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { Bag } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/motorcycle', name: { fa: 'موتورسیکلت', en: 'Motorcycle' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 0.75, d: 1.95, h: 1.08 },
  sources: ['reference photos nd15, nd22, bl08 (SOURCES.md)'],
  budget: { tris: 1900 },
};
// built along +z (its front wheel), leaning on its side stand; `paint`: the tank's and side panels' material
export function motorcycle(B, M, paint) {
  const U = new Bag(), rod = (m, [x0, y0, z0], [x1, y1, z1], r, n = 6) => { const l = Math.hypot(x1 - x0, y1 - y0, z1 - z0), g = new CylinderGeometry(r, r, l, n).translate(0, l / 2, 0); g.rotateX(Math.acos((y1 - y0) / l)).rotateY(Math.atan2(x1 - x0, z1 - z0)); U.add(m, g.translate(x0, y0, z0)); };
  for (const [z, w] of [[0.62, 0.045], [-0.62, 0.055]]) {
    U.add(M.tyre, new TorusGeometry(0.255, w, 7, 26).rotateY(Math.PI / 2).translate(0, 0.3, z)); U.add(M.iron, new TorusGeometry(0.205, 0.014, 4, 22).rotateY(Math.PI / 2).translate(0, 0.3, z)); U.add(M.iron, new CylinderGeometry(0.05, 0.05, 0.1, 10).rotateZ(Math.PI / 2).translate(0, 0.3, z));
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; rod(M.iron, [i % 2 ? 0.03 : -0.03, 0.3, z], [0, 0.3 + Math.sin(a) * 0.205, z + Math.cos(a) * 0.205], 0.003, 3); }
    U.add(paint, new TorusGeometry(0.33, 0.052, 5, 14, z > 0 ? 1.7 : 2.1).scale(1, 1, 0.9).rotateZ(z > 0 ? 0.55 : 0.4).rotateY(-Math.PI / 2).translate(0, 0.3, z)); }
  for (const s of [-1, 1]) { rod(M.iron, [s * 0.075, 0.3, 0.62], [s * 0.075, 0.86, 0.4], 0.018); rod(M.tyre, [s * 0.09, 0.3, -0.62], [s * 0.1, 0.68, -0.48], 0.026); rod(M.tyre, [s * 0.03, 0.98, 0.36], [s * 0.33, 1.02, 0.26], 0.014); rod(M.dark, [s * 0.25, 1.02, 0.27], [s * 0.37, 1.02, 0.24], 0.02); rod(M.tyre, [s * 0.24, 1.0, 0.3], [s * 0.27, 1.17, 0.3], 0.006, 4); U.add(M.dark, new BoxGeometry(0.11, 0.07, 0.012).translate(s * 0.29, 1.2, 0.3)); U.add(paint, new BoxGeometry(0.02, 0.17, 0.26).rotateX(0.2).translate(s * 0.12, 0.62, -0.18)); }
  rod(M.tyre, [0, 0.86, 0.38], [0, 0.42, 0.24], 0.022); rod(M.tyre, [0, 0.8, 0.3], [0, 0.72, -0.55], 0.024); rod(M.tyre, [0, 0.42, 0.24], [0, 0.32, -0.2], 0.024); rod(M.tyre, [0, 0.72, -0.2], [0, 0.32, -0.2], 0.024);
  U.add(M.steel, new BoxGeometry(0.24, 0.2, 0.3).translate(0, 0.38, 0.0)); for (let i = 0; i < 5; i++) U.add(M.steel, new BoxGeometry(0.17, 0.014, 0.17).translate(0, 0.5 + i * 0.03, 0.09)); U.add(M.steel, new CylinderGeometry(0.085, 0.085, 0.27, 12).rotateZ(Math.PI / 2).translate(0, 0.37, 0.0));
  rod(M.steel, [0.1, 0.45, 0.18], [0.12, 0.28, 0.12], 0.02); rod(M.steel, [0.12, 0.28, 0.12], [0.14, 0.34, -0.3], 0.022); rod(M.steel, [0.14, 0.34, -0.3], [0.15, 0.4, -0.85], 0.038, 8);
  U.add(paint, new CapsuleGeometry(0.125, 0.22, 4, 10).rotateX(Math.PI / 2).scale(0.95, 0.86, 1).translate(0, 0.82, 0.12)); U.add(M.tyre, new CapsuleGeometry(0.115, 0.5, 3, 8).rotateX(Math.PI / 2).scale(1, 0.48, 1).translate(0, 0.8, -0.38));
  U.add(M.dark, new SphereGeometry(0.095, 12, 8).translate(0, 0.9, 0.5)); U.add(M.cabin, new CylinderGeometry(0.082, 0.082, 0.02, 14).rotateX(Math.PI / 2).translate(0, 0.9, 0.585)); U.add(M.redTube, new BoxGeometry(0.1, 0.06, 0.03).translate(0, 0.72, -0.86)); U.add(M.sign2, new BoxGeometry(0.2, 0.14, 0.008).rotateX(-0.25).translate(0, 0.56, -0.93));
  for (const s of [-1, 1]) rod(M.iron, [s * 0.1, 0.8, -0.55], [s * 0.1, 0.84, -0.92], 0.009, 5); for (const z of [-0.65, -0.78, -0.91]) rod(M.iron, [-0.1, 0.83, z], [0.1, 0.83, z], 0.008, 5); rod(M.iron, [-0.08, 0.34, -0.05], [-0.3, 0.01, -0.02], 0.012, 5);
  for (const [m, L] of U.m) for (const g of L) B.add(m, g.rotateZ(0.13)); return B;
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('motorcycle'); motorcycle(B, M, M.tyre); return B.group(); }
