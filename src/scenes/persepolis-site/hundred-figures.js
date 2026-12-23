// The carved figures of the Hall of a Hundred Columns that the other friezes do not have: the king enthroned (drawn from the report's 1:12
// plate), the bearers of the throne with their arms raised, the bird-headed monster (all three in relief-royal.js), and the censers (here, as solids
// for apadana-sculpt.js). The guards, attendants, the hero and the other beasts come from tachara-figures.js and relief-people.js. No names, no text.
import { throned, bearerUp, rampant } from './relief-royal.js';

const ell = (c, r, h, k = 0.004) => ({ t: 'ell', c, r, h, rd: Math.min(r[0], r[1]) * 0.85, wf: 0.45, k });
const poly = (p, h, rd = 0.03, k = 0.003) => ({ t: 'poly', poly: p, h, rd, wf: 0.5, k });
const seg = (a, b, w, h) => ({ t: 'seg', a, b, w, h });

export const king = throned;
// one of the two censers: a stepped foot, a ribbed conical stand, the domed lid and its knob
export function censer() {
  const L = [poly([[-0.07, 0], [0.07, 0], [0.058, 0.05], [0.03, 0.36], [-0.03, 0.36], [-0.058, 0.05]], 0.026, 0.02), ell([0, 0.38], [0.062, 0.03], 0.032), poly([[-0.05, 0.39], [0.05, 0.39], [0.014, 0.53], [-0.014, 0.53]], 0.03, 0.015), ell([0, 0.55], [0.018, 0.022], 0.03)], S = [];
  for (let i = 0; i < 9; i++) { const y = 0.03 + i * 0.037, w = 0.06 - i * 0.0036; S.push(seg([-w, y], [w, y], 0.005, -0.006)); }
  return { L, S, ink: 'metal', box: [-0.09, -0.01, 0.09, 0.59] };
}
// a bearer of the throne, both arms raised to the rail over him (0.92 to the hat's top, the hands at 0.98); the bird-headed monster of the western wall
export const bearer = (hat, dress, v) => bearerUp(hat, dress, v), griffin = () => rampant('griffin');
export const meta = {
  id: 'persepolis-site/hundred-figures', name: { fa: 'نقش‌های تالار صدستون', en: 'The carved figures of the Hall of a Hundred Columns' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 3.2, d: 0.05, h: 8.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'],
};
export async function build(ctx = {}) { const m = await import('./hundred-frames.js'); return m.build(ctx); }
