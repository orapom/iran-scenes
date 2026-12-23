// The playground in the grove: a dark mat, turned as in the satellite picture, on a pale paved apron, and on it red equipment: a tower with
// a roof and slide, swings, a seesaw, a climbing arch. That the equipment is red and stands in the mat's middle is seen from above; its kinds are inference.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { drape, kerb, closed } from './drape.js';
import { floorY } from './field.js';
import { MAT, APRON, PLAY_Y, PLAY_CURB } from './west-plan.js';
export const meta = {
  id: 'tang-e-tikab/playground', name: { fa: 'زمین بازی', en: 'Playground' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 23, d: 29, h: 3.6 }, sources: ['places/tang-e-tikab/NOTES.md#west-and-south'], budget: { tris: 12000 },
};
export const PLAY = { tower: [-183.4, 4.6], swing: [-187.6, 1.6], seesaw: [-179.6, 4.4], arch: [-182.4, 9.6] };
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(), t0 = 0.98, y = PLAY_Y, red = '#b5291f', yel = '#e0a92a', blu = '#2f6f9f';
  s.of(5).color('#ece2cc'); drape(s, APRON, () => y - 0.01, 4, 0.5); kerb(k, closed(MAT), () => y, { plain: true, h: 0.07, w: 0.14 }); kerb(k, PLAY_CURB, floorY, { plain: true, h: 0.35, w: 0.5 });
  k.of(2).color('#30353a'); drape(k, MAT, () => y + 0.03, 1); for (let i = 0; i < k.p.length; i += 3) if (Math.abs(k.p[i + 1] - y - 0.03) < 1e-6 && k.n[i + 1] > 0.9) { const v = 0.88 + 0.24 * ((Math.floor(k.p[i]) * 7 + Math.floor(k.p[i + 2]) * 13 & 3) / 3); for (let e = 0; e < 3; e++) k.c[i + e] *= v; }
  { const [x, z] = PLAY.tower; k.at(x, y, z, t0).of(0); for (const a of [-0.7, 0.7]) for (const b of [-0.7, 0.7]) k.color(red).tube([[a, 0, b, 0.055], [a, 2.75, b, 0.055]], 9); k.color(yel).box(0, 1.35, 0, 1.45, 0.07, 1.45); for (const [a, b, w, d] of [[0, -0.7, 1.4, 0.05], [-0.7, 0, 0.05, 1.4]]) { k.color(blu).box(a, 1.75, b, w, 0.62, d); }
    const T = [0, 3.6, 0], C = [[-0.95, -0.95], [0.95, -0.95], [0.95, 0.95], [-0.95, 0.95]].map(([a, b]) => [a, 2.7, b]); k.color(red); C.forEach((c, i) => { const d = C[(i + 1) % 4], n = [(c[0] + d[0]) / 2, 0.95, (c[2] + d[2]) / 2], l = Math.hypot(...n); k.tri(c, d, T, n.map((q) => q / l)); k.tri(c, d, T, n.map((q) => -q / l)); });
    k.color(yel); let p = null; for (let i = 0; i <= 9; i++) { const u = i / 9, a = 0.75 + u * 2.5, h = 1.38 - 1.16 * (u * u * (3 - 2 * u)) - 0.06 * Math.sin(u * 3.1); if (p) { k.quad([p[0], p[1], 0.26], [a, h, 0.26], [a, h, -0.26], [p[0], p[1], -0.26]); k.quad([p[0], p[1] - 0.03, -0.26], [a, h - 0.03, -0.26], [a, h - 0.03, 0.26], [p[0], p[1] - 0.03, 0.26]); for (const e of [-0.27, 0.27]) { k.quad([p[0], p[1] - 0.04, e], [a, h - 0.04, e], [a, h + 0.16, e], [p[0], p[1] + 0.16, e]); k.quad([a, h - 0.04, e], [p[0], p[1] - 0.04, e], [p[0], p[1] + 0.16, e], [a, h + 0.16, e]); } } p = [a, h]; } k.tube([[3.05, 0, 0.2, 0.03], [3.05, 0.22, 0.2, 0.03]], 6);
    k.color(red); for (const e of [-0.28, 0.28]) k.tube([[e, 0, 1.55, 0.028], [e, 1.4, 0.75, 0.028], [e, 2.0, 0.72, 0.028]], 7); for (let i = 1; i < 6; i++) k.tube([[-0.28, i * 0.235, 1.55 - i * 0.134, 0.02], [0.28, i * 0.235, 1.55 - i * 0.134, 0.02]], 6); }
  { const [x, z] = PLAY.swing; k.at(x, y, z, t0 - Math.PI / 2); for (const e of [-1.7, 1.7]) for (const f of [-0.8, 0.8]) k.color(red).tube([[e, 0, f, 0.04], [e, 2.3, 0, 0.04]], 8); k.tube([[-1.75, 2.3, 0, 0.045], [1.75, 2.3, 0, 0.045]], 9); for (const c of [-0.75, 0.75]) { k.color('#7e8285'); for (const f of [-0.22, 0.22]) k.tube([[c + f, 2.28, 0, 0.008], [c + f, 0.5, 0.05, 0.008]], 4); k.color('#1c1d1f').box(c, 0.48, 0.05, 0.5, 0.04, 0.2); } }
  { const [x, z] = PLAY.seesaw; k.at(x, y, z, t0 + 0.5).color(blu).tube([[0, 0, -0.25, 0.05], [0, 0.55, 0, 0.05], [0, 0, 0.25, 0.05]], 8); k.color(red).tube([[-1.4, 0.32, 0, 0.045], [1.4, 0.8, 0, 0.045]], 8); for (const e of [-1, 1]) { const h = 0.56 + e * 0.23; k.color(yel).box(e * 1.25, h + 0.05, 0, 0.36, 0.04, 0.26); k.color('#7e8285').tube([[e * 0.98, h, -0.16, 0.014], [e * 0.98, h + 0.32, -0.14, 0.014], [e * 0.98, h + 0.32, 0.14, 0.014], [e * 0.98, h, 0.16, 0.014]], 5); } }
  { const [x, z] = PLAY.arch; k.at(x, y, z, t0).color(red); for (const e of [-0.45, 0.45]) k.tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [-Math.cos(a) * 1.15, Math.sin(a) * 1.55, e, 0.03]; }), 7); k.color(yel); for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI; k.tube([[-Math.cos(a) * 1.15, Math.sin(a) * 1.55, -0.45, 0.02], [-Math.cos(a) * 1.15, Math.sin(a) * 1.55, 0.45, 0.02]], 6); } }
  g.add(s.mesh(stone(ctx), 'playground-apron'), k.mesh(plain(ctx), 'playground')); return g;
}
