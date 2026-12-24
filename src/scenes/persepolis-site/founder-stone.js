// The founder's stone in the terrace's southern wall: one block 7.20 x 2.05 m at the wall's upper edge, with four texts side by side: two in Old Persian, then one in Elamite, one in
// Babylonian (the report of 1953, pp. 62 f., fig. 24, plate 7). The two Old Persian ones and the Elamite are cut here sign by sign (cuneiform/text-dpd.js, text-dpe.js, text-dpf.js; NOTES.md "Inscriptions"); the Babylonian is ruled only,
// until it is read sign by sign too. Its place along the bastion: measured off fig. 24, within a metre or two. Today's roof on poles before it: courtyard photographs of 2008.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { textPanel, textCtx, open } from './cuneiform/panel.js';
import { ruledField } from './gate-texts.js';
import { DPD } from './cuneiform/text-dpd.js';
import { DPE } from './cuneiform/text-dpe.js';
import { DPF } from './cuneiform/text-dpf.js';
import { taStone } from './tachara-stone.js';

const A = [77.5, 361.5], B = [139, 362], L = 7.2, H = 2.05, AT = 14.7, TOP = -4.585;   // the bastion's front, west to east; the stone's length, height, its distance from the western corner; the wall's top there (the southern terrace lies 7 m lower: persepolis-site.js sinks it)
const ELAMITE_CRACK = [[230, 2400, 9], [330, 2240, 6], [560, 2060, 7], [640, 1820, 5], [690, 1650, 3]];
const thin = (p) => open(p.map(([x, y, w]) => [x, y, w * 0.4]));   // no more than a dark line
export const FOUNDER = { x: A[0] + AT + L / 2, z: A[1] + (B[1] - A[1]) * (AT + L / 2) / (B[0] - A[0]) };
// in the terrace's own frame: the scene adds it to the terrace's group
export function founderStone(complete = false) {
  const site = new Group(); site.name = 'founder-stone';   // the wall under the fortress was dressed, not polished: the same plain stone in both states
  const d = Math.hypot(B[0] - A[0], B[1] - A[1]), T = [(B[0] - A[0]) / d, 0, (B[1] - A[1]) / d], N = [-T[2], 0, T[0]], y1 = TOP - 0.25, out = 0.02;
  const P = (a, y, o) => [A[0] + T[0] * (AT + a) + N[0] * o, y, A[1] + T[2] * (AT + a) + N[2] * o], stone = () => taStone({ tone: [0.25, complete ? 0.25 : 0.7, 0.35], seed: 5.1 });
  const p = [], n = [], s = [], q = (a, b, c, e, m) => { for (const v of [a, b, c, a, c, e]) { p.push(...v); n.push(...m); s.push(0.45, 0); } }, y0 = y1 - H;
  q(P(0, y0, out), P(L, y0, out), P(L, y1, out), P(0, y1, out), N); q(P(0, y1, out), P(L, y1, out), P(L, y1, -0.2), P(0, y1, -0.2), [0, 1, 0]);
  q(P(L, y0, out), P(L, y0, -0.2), P(L, y1, -0.2), P(L, y1, out), T); q(P(0, y0, -0.2), P(0, y0, out), P(0, y1, out), P(0, y1, -0.2), [-T[0], 0, -T[2]]);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('aS', new Float32BufferAttribute(s, 2));
  const m = new Mesh(g, stone()); m.name = 'founder-stone-block'; m.receiveShadow = true; m.userData.noCollide = true; site.add(m);
  // four fields in one row, their widths as on the plate
  const w = [DPD.w * 0.955, DPE.w * 0.955, DPF.w * 0.955, 1.72], gap = (L - w.reduce((a, b) => a + b, 0)) / 5, small = (t) => ({ ...t, w: t.w * 0.955, h: t.h * 0.99, unit: t.unit / 0.955 }); let a = gap;
  const crack = [[60, 2010, 10], [260, 2090, 14], [420, 2180, 16], [560, 2300, 18], [760, 2440, 22]], o = { complete, shadow: true, grey: 0.45, ochre: 0.35, dark: 0.6, from: 60 };
  [small(DPD), small(DPE), small(DPF), ruledField(small(DPE), w[3])].forEach((t, i) => { site.add(textPanel(['dpd', 'dpe', 'dpf', 'dpg'][i], t, { O: P(a, y1 - 0.09, out), T, N }, { ...o, cracks: i === 0 ? [thin(crack)] : i === 2 ? [thin(ELAMITE_CRACK)] : [], ...(i > 2 ? { dark: 0 } : {}) })); a += w[i] + gap; });
  return site;
}
export const meta = {
  id: 'persepolis-site/founder-stone', name: { fa: 'سنگ‌نوشتهٔ بنیاد', en: 'The founder\'s stone' }, kind: 'inscription', place: 'persepolis-site', made: 'code', generator: 'src/scenes/persepolis-site/cuneiform/tools/read.py',
  size: { w: 7.2, d: 0.22, h: 2.05 }, sources: ['places/persepolis-site/NOTES.md#inscriptions'], budget: { tris: 110000 },
};
export function build(ctx = {}) { textCtx(ctx); return founderStone(ctx.era === 'complete'); }
