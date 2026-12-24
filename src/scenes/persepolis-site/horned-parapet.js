// The horned parapet on the terrace's south-western corner, today only: stones found in the digging and set up again there by the Italian restorers (G. and A. B. Tilia, 1960s). Great and small stones by turns: on each a blind
// slot (an arrow's head over a cross on the great ones, a plain slit on the small), a row of dentils, a ledge, two tall tapering horns. Eight stand along the south, six along the west, then broken blocks. Read off the base's picture
// from the air and one from the foot of the wall (refs official/tour-air/17-horned-parapet, base-gallery/livius-horns): their order and proportions seen (M), their size in metres ours (great ones about 1.8 m with their horns).
// Their own building and date are not known to us, so the complete state does not have them.
import { terraceGroup, topH } from './frame.js';
import { SB, rnd } from './tachara-geo.js';
import { put } from './mudworks.js';
import { stone, casts, hook } from './hadish-stone.js';

const LIGHT = { casts, hook };
// one stone at s (its middle), looking out toward +d
function horned(b, s, y, r, { great = true, horns = [1, 1], top = true } = {}) {
  const w = great ? 0.8 : 0.58, h = great ? 0.74 : 0.54, d = 0.42, cap = great ? 1.0 : 0.8, id = r(), F = 0.35, o = (e) => ({ id, fin: F, ...e });
  b.box(s - w / 2, s + w / 2, y, y + h, -d, 0, o({ skip: '-y +d' }));
  // the outer face with its blind slot: strips round a cross (and the arrow's barbs), its bottom 5 cm back
  const cy = y + h * 0.52, k = great ? 1 : 0.8, S = great ? [[-0.05, 0.05, -0.2, 0.2], [-0.15, 0.15, -0.045, 0.045]] : [[-0.032, 0.032, -0.2, 0.2]], xs = [...new Set([-w / 2, w / 2, ...S.flatMap((q) => [q[0] * k, q[1] * k])])].sort((a, c) => a - c), ys = [...new Set([y, y + h, ...S.flatMap((q) => [cy + q[2] * k, cy + q[3] * k])])].sort((a, c) => a - c), inn = (x, v) => S.some((q) => x > q[0] * k && x < q[1] * k && v > cy + q[2] * k && v < cy + q[3] * k);
  for (let i = 1; i < xs.length; i++) for (let j = 1; j < ys.length; j++) { const a = xs[i - 1], c = xs[i], e = ys[j - 1], f = ys[j], hole = inn((a + c) / 2, (e + f) / 2), z = hole ? -0.05 : 0; b.q([s + a, e, z], [s + c, e, z], [s + c, f, z], [s + a, f, z], [0, 0, 1], id, F); if (hole) { if (!inn(a - 0.01, (e + f) / 2)) b.q([s + a, e, 0], [s + a, f, 0], [s + a, f, z], [s + a, e, z], [1, 0, 0], id, F); if (!inn(c + 0.01, (e + f) / 2)) b.q([s + c, e, 0], [s + c, f, 0], [s + c, f, z], [s + c, e, z], [-1, 0, 0], id, F); if (!inn((a + c) / 2, f + 0.01)) b.q([s + a, f, 0], [s + c, f, 0], [s + c, f, z], [s + a, f, z], [0, -1, 0], id, F); if (!inn((a + c) / 2, e - 0.01)) b.q([s + a, e, 0], [s + c, e, 0], [s + c, e, z], [s + a, e, z], [0, 1, 0], id, F); } }
  if (!top) return;
  // dentils between two thin bands, the ledge, its upper block set back
  const y1 = y + h, dh = great ? 0.1 : 0.08; b.box(s - cap / 2 + 0.06, s + cap / 2 - 0.06, y1, y1 + 0.03, -d - 0.03, 0.05, o()); const n = great ? 7 : 5, p = (cap - 0.16) / n; for (let i = 0; i < n; i++) b.box(s - cap / 2 + 0.08 + (i + 0.2) * p, s - cap / 2 + 0.08 + (i + 0.8) * p, y1 + 0.03, y1 + 0.03 + dh, 0, 0.085, o()); b.box(s - cap / 2 + 0.08, s + cap / 2 - 0.08, y1 + 0.03, y1 + 0.03 + dh, -d - 0.04, 0.03, o());
  const y2 = y1 + 0.03 + dh, lh = great ? 0.2 : 0.16; b.box(s - cap / 2, s + cap / 2, y2, y2 + 0.07, -d - 0.08, 0.13, o()); b.box(s - cap / 2 + 0.03, s + cap / 2 - 0.03, y2 + 0.07, y2 + lh, -d - 0.05, 0.1, o());
  // the horns: four-sided at the foot, rounding and leaning a little together toward the tip
  [-1, 1].forEach((e, i) => { const k9 = horns[i]; if (!k9) return; const H = (great ? 0.72 : 0.5) * k9, R = great ? 0.115 : 0.095, x = s + e * (cap / 2 - R - 0.035), yb = y2 + lh, full = great ? 0.72 : 0.5; b.grid((t, v) => { const a = t * 6.2832 + 0.785, f = v * H / full, q = R * (1 - 0.8 * f) * (1 + 0.16 * (1 - f) * Math.cos(4 * (a - 0.785) + Math.PI) ), top9 = v > 0.97 ? 0 : 1; return [x + Math.cos(a) * q * top9 - e * 0.03 * f, yb + v * H, -d / 2 + 0.02 + Math.sin(a) * q * top9]; }, 14, 9, [0, 0.2, 1], id, F); });
}
export const CORNER = [-14.95, 296.7];   // the upper hill's own corner (hadish-south.js), not the low ledge before it
export function hornedParapet(era = 'today') {
  const site = terraceGroup('court-horns'); if (era === 'complete') return site; const b = new SB(), r = rnd(17.3), y = topH(-14, 290) + 0.01;
  // along the south from the corner eastward (s east, d south), a low sill between the stones
  b.at((s, h, d) => [CORNER[0] + s, h, CORNER[1] - 0.12 + d]); let s = 0.52; for (let i = 0; i < 8; i++) { const great = i % 2 === 0; horned(b, s, y, r, { great, horns: [[1, 1], [1, 1], [0.92, 1], [1, 0.95], [1, 1], [1, 0.9], [1, 1], [0.8, 1]][i] }); if (i < 7) b.box(s + (great ? 0.4 : 0.29), s + (great ? 0.45 : 0.55) + 0.2, y, y + 0.13, -0.4, -0.06, { id: r(), fin: 0.5 }); s += 0.86; }
  // along the west from the corner northward (s north, d west)
  b.at((q, h, d) => [CORNER[0] + 0.12 - d, h, CORNER[1] - q]); s = 1.05;
  [[false, [1, 1]], [true, [1, 1]], [false, [0.35, 1]], [true, [1, 1]], [false, [0, 1]]].forEach(([great, horns], i) => { horned(b, s, y, r, { great, horns }); if (i < 4) b.box(s + 0.38, s + 0.62, y, y + 0.13, -0.4, -0.06, { id: r(), fin: 0.5 }); s += 0.95; });
  // the broken ones farther north
  s += 0.25; for (const [w, h, k] of [[0.95, 0.78, 1], [0.6, 0.4, 0], [0.9, 0.95, 1], [0.85, 0.8, 0], [0.8, 0.62, 0]]) { if (k) horned(b, s, y, r, { great: true, top: false }); b.rock(s - w / 2, s + w / 2, y + (k ? 0.7 : 0), y + h, -0.46, k ? 0.06 : -0.02, { id: r(), fin: 0.9, amp: 0.07, wear: 0.06, step: 0.18, seed: s, skip: '' }); s += w + 0.5 + r() * 0.5; }
  put(site, LIGHT, b, stone({ seed: 12.2, tint: [1.42, 1.42, 1.42] }), 'court-horns-stones'); return site;
}
export const meta = {
  id: 'persepolis-site/horned-parapet', name: { fa: 'جان‌پناه شاخ‌دار گوشهٔ جنوب غربی', en: 'The horned parapet of the south-western corner' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 7, d: 12, h: 1.8 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 16000 },
};
export function build(ctx = {}) { return hornedParapet(ctx.era); }
