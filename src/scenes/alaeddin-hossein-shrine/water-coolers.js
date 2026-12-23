// The two drinking-water coolers (آبسردکن) of the east court, before the red and blue awnings. Told by one who knows the place: two square blocks of about 1.2 by 1.2 m,
// some 2.5 m high, 1.5 m apart, a drinking place on all four sides, disposable cups on all four corners. No picture shows them: that they are of brushed stainless
// steel, three taps a side, the sunk tray, the louvred head and the waste bin follow such coolers elsewhere (C). No words or marks on them.
import { CylinderGeometry, Group, SphereGeometry } from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { Bag, box } from './kit.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/water-coolers', name: { fa: 'دو آبسردکن صحن شرقی', en: 'The two water coolers of the east court' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.4, d: 4.1, h: 2.5 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-two-water-coolers'], budget: { tris: 16000, textures: 1 },
};
export const SIZE = 1.2, COOLERS = [[45.6, -7.25], [45.6, -4.55]];   // the middles: x, z
// brushed steel, 0.45 m a repeat: fine upright strokes, a soft lighter cloud
export function brushedSheet() {
  const [c, g] = canvas(256, 256), R = rng(77); g.fillStyle = '#b4babd'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x++) { g.fillStyle = `rgba(${R() < 0.5 ? '235,240,242' : '96,104,110'},${R() * 0.045})`; g.fillRect(x, 0, 1, 256); }
  for (let i = 0; i < 700; i++) { const x = R() * 256, y = R() * 256, h = 40 + R() * 180; g.fillStyle = `rgba(${R() < 0.5 ? '245,248,250' : '90,98,104'},${0.01 + R() * 0.012})`; for (const e of [0, -256]) g.fillRect(x, y + e, 0.7, h); }
  return tex(c);
}
const H = SIZE / 2, TRAY = 0.82, HEAD = 1.52, TOP = 2.5;
function side(M) {   // one of the four: its face at z = H, looking along +z
  const S = new Bag(), a = (m, g) => S.add(m, g), st = M.brushed;
  // the tray over the lower case: a rounded lip in front, the grate over the dark
  a(st, box(-H, H, TRAY - 0.05, TRAY, H, H + 0.07)); for (const [r, y] of [[0.026, TRAY - 0.026], [0.012, TRAY + 0.018]]) a(st, new CylinderGeometry(r, r, SIZE, 12).rotateZ(Math.PI / 2).translate(0, y, H + 0.07));
  a(M.dark, box(-H + 0.12, H - 0.12, TRAY, TRAY + 0.003, 0.28, H + 0.05)); for (let i = 0; i < 26; i++) { const x = -0.45 + i * 0.036; a(M.iron, box(x - 0.005, x + 0.005, TRAY + 0.012, TRAY + 0.02, 0.29, H + 0.05)); }
  // three push taps on the back of the niche
  for (const x of [-0.27, 0, 0.27]) { a(M.iron, new CylinderGeometry(0.018, 0.018, 0.13, 10).rotateX(Math.PI / 2).translate(x, 1.2, 0.34)); a(M.iron, new CylinderGeometry(0.013, 0.015, 0.1, 10).translate(x, 1.155, 0.4)); a(M.iron, new SphereGeometry(0.023, 10, 8).translate(x, 1.205, 0.4)); a(M.gateBlue, box(x - 0.015, x + 0.015, 1.224, 1.234, 0.37, 0.455)); }
  // seams of the panels, louvres in the head and below
  for (const y of [0.16, TRAY - 0.07, HEAD + 0.035, 1.98]) a(M.dark, box(-H + 0.03, H - 0.03, y, y + 0.004, H, H + 0.0015)); for (let i = 0; i < 7; i++) a(M.dark, box(-0.36, 0.36, 2.08 + i * 0.045, 2.097 + i * 0.045, H, H + 0.002)); for (let i = 0; i < 5; i++) a(M.dark, box(-0.3, 0.3, 0.3 + i * 0.05, 0.318 + i * 0.05, H, H + 0.002));
  return S;
}
function cups(M) {   // on the corner between +x and +z: a clear tube of paper cups, the lowest one looking out
  const S = new Bag(), q = H + 0.045, a = (m, g) => S.add(m, g.translate(q, 0, q));
  a(M.cabin, new CylinderGeometry(0.036, 0.036, 0.5, 14).translate(0, 1.5, 0)); a(M.iron, new CylinderGeometry(0.043, 0.043, 0.018, 14).translate(0, 1.76, 0)); a(M.iron, new CylinderGeometry(0.043, 0.043, 0.03, 14, 1, true).translate(0, 1.25, 0)); a(M.cabin, new CylinderGeometry(0.036, 0.026, 0.07, 14).translate(0, 1.205, 0));
  for (let i = 0; i < 9; i++) a(M.steel, new CylinderGeometry(0.0375, 0.0375, 0.004, 14).translate(0, 1.29 + i * 0.05, 0)); a(M.iron, box(-0.06, 0, 1.34, 1.36, -0.06, 0)); a(M.iron, box(-0.06, 0, 1.64, 1.66, -0.06, 0)); return S;
}
export function cooler(M) {   // standing round 0, 0
  const S = new Bag(), st = M.brushed, w = H - 0.02;
  S.add(M.dark, box(-w + 0.04, w - 0.04, 0, 0.09, -w + 0.04, w - 0.04)); S.add(st, box(-H, H, 0.09, TRAY, -H, H)); S.add(st, box(-0.28, 0.28, TRAY, HEAD, -0.28, 0.28)); S.add(st, box(-H, H, HEAD, TOP - 0.05, -H, H)); S.add(st, box(-H - 0.025, H + 0.025, TOP - 0.05, TOP, -H - 0.025, H + 0.025));
  for (const x of [-1, 1]) for (const z of [-1, 1]) S.add(st, box(x * H - (x > 0 ? 0.11 : 0), x * H + (x > 0 ? 0 : 0.11), TRAY, HEAD, z * H - (z > 0 ? 0.11 : 0), z * H + (z > 0 ? 0 : 0.11)));
  const one = [side(M), cups(M)]; for (let i = 0; i < 4; i++) for (const s of one) for (const [m, L] of s.m) for (const g of L) S.add(m, g.clone().rotateY(i * Math.PI / 2));
  return S;
}
export function coolers(M, B) {
  const one = cooler(M); for (const [x, z] of COOLERS) for (const [m, L] of one.m) for (const g of L) B.add(m, g.clone().translate(x, 0, z));
  const [bx, bz] = [46.05, (COOLERS[0][1] + COOLERS[1][1]) / 2]; B.add(M.steel, new CylinderGeometry(0.19, 0.17, 0.62, 18).translate(bx, 0.35, bz)); B.add(M.dark, new CylinderGeometry(0.165, 0.165, 0.004, 18).translate(bx, 0.662, bz)); B.add(M.iron, new CylinderGeometry(0.195, 0.195, 0.02, 18, 1, true).translate(bx, 0.655, bz));   // a bin for the cups, at the back of the gap
}
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('water-coolers'), G = new Group(); G.name = 'water-coolers'; coolers(M, B); const w = B.group(); w.position.set(-COOLERS[0][0], 0, -(COOLERS[0][1] + COOLERS[1][1]) / 2); G.add(w); G.userData.walls = [w]; return G;
}
