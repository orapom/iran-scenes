// Relief II as it was cut, about AD 260-270: the carving modelled whole by script after photos laid flat on the panel (../reliefs/sculpt/: figures), without colour, as no source for paint was found.
// It is a reconstruction: faces, dress of the upper right men and the lower riders are ours (NOTES.md "Relief II"). Today's face is another thing, measured in photos (relief-2.js). Tried and left on
// 25 Dec 2026: this state made out of the measured face, its losses filled: worn stone smoothed does not look freshly cut.
import { unpack, carved } from '../reliefs/relief-mesh.js';

export const meta = {
  id: 'bishapur/relief-2-whole', name: { fa: 'نقش‌برجستهٔ دوم در سال ۲۷۰ (بازسازی)', en: 'Relief II in 270 (reconstruction)' }, kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/sculpt/build.py', size: { w: 12.46, d: 0.4, h: 4.52 },
  sources: ['places/bishapur/NOTES.md#relief-ii', 'b083', 'b091', 'b095', 'b038', 'f159', 'f163', 'r01-r13'], budget: { tris: 440000 },
};
let DATA = null;
export const DEEP = 0.62;   // the sculpt stands out up to 0.35 m; the measured face and the report's 13 cm say less: set flatter here
export async function whole(r, at, right, ctx = {}, pause) {
  const D = await (DATA ??= import('../reliefs/relief-2-complete.js').then((M) => unpack(M, pause)));
  return carved(D, { w: r.w, h: r.h, place: (u, v, d) => at(u, v, -0.03 + d * DEEP), T: [right[0], 0, right[1]], N: [r.n[0], 0, r.n[1]], detail: ctx.detail, noise: ctx.noise, whole: true, name: 'relief-2-whole' });
}
export async function build(ctx = {}) {   // by itself, for the part viewer
  const { stoneDetail, noiseTex } = await import('../tex.js'), r = { w: 12.46, h: 4.52, n: [0, 1] }; return whole(r, (u, v, d) => [u - r.w / 2, v, d], [1, 0], { detail: ctx.detail || stoneDetail(512), noise: ctx.noise || noiseTex(512) });
}
