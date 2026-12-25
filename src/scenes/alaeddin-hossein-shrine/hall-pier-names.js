// Names of God in blue on the piers of the great hall, four on a pier, one over the other, each in a plain field of small glass (the film of 2022, 242, 272 and 326 s; hanging-hall-mehr-006-34; dh-hall-doors): on the second pier from the middle bay «يا شافي، يا وافي، يا كافي، يا معافي»,
// on the pier by the wall of sura 87 «يا قاضي، يا هادي، يا داعي، يا راضي», the same on both long sides; the piers between bear strapwork. The matching piers of the other half are read only on the north side (-11.27); those not read stay as they were.
// The letters: letters/hall-pier-names.draw; shafi and wafi: letters/pier-shafi.draw, after os2129, os2034 and os1740
import { shared } from './context.js';
import { Group } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { rng } from '../../tex.js';
import { bayMats } from './hall-bays.js';
import { SOUTH } from './inner-plan.js';
import { Bag, face } from './kit.js';
import { GLASS } from './hall-ends.js';
import { crisp } from './mirror-glass.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-pier-names', name: { fa: 'نام‌های خدا بر ستون‌های شبستان بزرگ', en: 'Names of God on the piers of the great hall' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 0.74, d: 0.01, h: 4.3 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-south-hall'],
  budget: { tris: 200, textures: 1 },
};
const A = ['shafi', 'wafi', 'kafi', 'muafi'], B = ['qadi', 'hadi', 'dai', 'radi'], F = { w: 0.74, h: 0.6 };      // from above; a field
const OCT = [[-0.24, -0.3], [0.24, -0.3], [0.37, -0.08], [0.37, 0.12], [0.24, 0.3], [-0.24, 0.3], [-0.37, 0.12], [-0.37, -0.08]];
// side: 1 the glazed north side (its piers reach only 6.0 m here, so its names stand 1.0 m apart, not 1.23), -1 the south side; low: the lowest name over the dado
const PIERS = [{ x: 11.27, side: 1, names: A }, { x: -11.27, side: 1, names: A }, { x: 19.89, side: 1, names: B }, { x: 11.27, side: -1, names: A }, { x: 19.89, side: -1, names: B }];
const STEP = { 1: { low: 0.56, by: 1.0 }, [-1]: { low: 0.83, by: 1.23 } };
function fieldSheet(k) {
  const s = 420 * k, [c, g] = canvas(Math.round(F.w * s), Math.round(F.h * s)); g.setTransform(c.width / F.w, 0, 0, -c.height / F.h, c.width / 2, c.height / 2); g.fillStyle = '#dfe3e6'; g.fillRect(-F.w, -F.h, 2 * F.w, 2 * F.h); GLASS.pieces(g, -0.4, 0.4, -0.3, 0.3, 0.04, rng(9), 214); GLASS.poly(g, OCT, null, '#5f7086', 0.012); return tex(c, false);
}
const KEEP = new WeakMap();
const fieldMat = (ctx) => { let m = KEEP.get(ctx); if (!m) { m = crisp(ctx, 'hall', { map: fieldSheet(shared(ctx).phone ? 0.5 : 1), uvm: [F.w, F.h], cell: 'loz', piece: 0.05, tilt: 0.12, gain: 1.9, inlay: 1, tint: '#eff0f3' }); m.name = 'hall-name-field'; KEEP.set(ctx, m); } return m; };
// zN, zS: the faces of the piers of both sides, towards the hall
export function pierNames(ctx, G, zN, zS) {
  const S = new Bag('hall-name-fields'), mat = fieldMat(ctx);
  for (const { x, side, names } of PIERS) names.forEach((id, i) => {
    const y = SOUTH.dado + STEP[side].low + (names.length - 1 - i) * STEP[side].by, z = side > 0 ? zN : zS, g = face(OCT, [], { u0: -F.w / 2, su: F.w, v0: -F.h / 2, sv: F.h }); if (side < 0) g.rotateY(Math.PI); S.add(mat, g.translate(x, y, z + side * 0.005));
    const m = inscription(ctx, { from: () => (id === 'shafi' || id === 'wafi' ? import('./letters/pier-shafi.js') : import('./letters/hall-pier-names.js')), id, look: 'painted', material: bayMats(ctx).ink, ground: null, shadow: false, ink: '#17389c', width: 0.5, height: 0.51, frame: [], near: 20 }); if (side < 0) m.rotation.y = Math.PI; m.position.set(x, y, z + side * 0.009); G.add(m);
  });
  G.add(S.group(false));
}
export function build(ctx) { const G = new Group(); pierNames(ctx, G, 0, 0); return G; }
