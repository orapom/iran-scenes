// The clipped young thujas in the tubs beside the raised bed: small dense cones and eggs of flat upright sprays, fresh green, a little shaggy (bl08). A kind of its own for the
// shared low plants (src/lib/plants/low). In the same file the palms of the raised bed: the library's date palm in the yellower green of bl08, without fruit.
import { Body, V } from '../../lib/plants/low/body.js';
import { lowPart } from '../../lib/plants/low/part.js';
import { SHRUBS } from '../../lib/plants.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tub-thuja', name: { fa: 'سروِ خمره‌ایِ گلدان‌ها', en: 'Clipped thuja of the tubs' },
  kind: 'plant', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 0.7, d: 0.7, h: 1.2 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md (P24, tubs)', 'reference photo bl08 (SOURCES.md)'],
  budget: { tris: 60000 },
};
export const types = { wood: { stem: true, a: '#5a4a3a', b: '#75634e', grain: 0.6 }, inner: { a: '#3d5224', b: '#4f6a2c', shape: [0.6, 0.5], fold: 0.1, through: 0.1, grain: 0.3 }, leaf: { a: '#557f31', b: '#98bf55', shape: [0.62, 0.6], fold: 0.15, through: 0.25, gloss: 0.03, grow: [0.4, 0.6], grain: 0.4 } };
export const look = { d0: 9, fall: 1.1, least: 260, mid: 0.8, fine: 1.6, wind: 0.35, flutter: 0.3, foot: 0, nofoot: true, shade: 0.8 };
export const season = () => ({});
export const forms = 4;
export function grow(seed, form) {
  const B = new Body(seed, types), r = B.r, H = [0.72, 0.5, 0.86, 1.25][form], W = [0.27, 0.27, 0.34, 0.31][form], tip = [0.9, 0.6, 0.75, 1.25][form];
  const R = (t) => W * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(Math.min(1, t * 0.93 + 0.07), 0.62))), tip);   // widest low down, drawn out to a tip
  B.stem('wood', [V(0, -0.05, 0), V(0, H * 0.5, 0), V(0, H * 0.85, 0)], 0.022, 0.006, { keep: 400 });
  for (let i = 0; i < 2600; i++) { const t = Math.pow(r(), 0.85), a = r() * 6.283, deep = i < 700, q = R(t) * (deep ? 0.35 + 0.4 * r() : 0.7 + 0.36 * r() + 0.13 * Math.sin(a * 3 + t * 9 + form) + 0.1 * Math.sin(a * 5 - t * 17 + form * 2)), o = V(Math.cos(a), 0, Math.sin(a)), p = V(o.x * q, 0.04 + t * (H - 0.1), o.z * q), across = V(-o.z, 0, o.x).multiplyScalar(r() < 0.5 ? 1 : -1);
    // sprays stand up like the pages of a book, their flat side across the way out
    B.add(deep ? 'inner' : 'leaf', p, V(o.x * 0.45, 1, o.z * 0.45).add(V((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5)), across.addScaledVector(o, 0.7 + r() * 0.6), (deep ? 0.12 : 0.062 + 0.05 * r()), deep ? 0.07 : 0.022 + 0.018 * r(), { bend: -0.25 + 0.4 * r(), tint: 0.1 + 0.45 * r() + 0.35 * t, keep: deep ? 6 : 1 }); }
  return B.pack({ solid: 0.45, cells: 18 });
}
SHRUBS['tub-thuja'] ||= { types, look, season, forms, grow };
{ const P = SHRUBS['date-palm']; SHRUBS['bed-palm'] ||= { ...P, types: { ...P.types, leaf: { ...P.types.leaf, a: '#56702f', b: '#9db257' }, rib: { ...P.types.rib, a: '#9aa75a', b: '#c4c67e' } }, season: () => ({ date: { show: 0 }, strand: { show: 0 } }) }; }
export const build = (ctx) => lowPart(ctx, 'tub-thuja');
