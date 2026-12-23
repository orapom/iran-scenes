// The carved figures of the Tachara, by the names its atlas (tachara-atlas.js) and the other palaces' use: the king with staff and flower, his
// attendants with whisk, bottle and censer, the hero with dagger or lion cub, the reared lion, bull and winged monster, the guard behind his wicker
// shield (relief-royal.js), the servants of the stairs (relief-people.js), the lion on the bull (relief-beasts.js: 4.35 m long there, stamped
// smaller), the portico's sphinxes and winged ring (here, as solids). A standing figure is 0.92 high, placed at its true size by the
// atlas. Drawn from the photographs (records in the work folder) and the report's plates described in its text. No names, no text.
import { personSolids } from './apadana-figures.js';
import { kingWalking, attendant, whiskBearer, bottleBearer, censerBearer, shieldGuard, hero, heroCub, rampant } from './relief-royal.js';
import { lionBull } from './relief-lionbull.js';

const cap = (a, b, ra, rb, h, k = 0.003) => ({ t: 'cap', a, b, ra, rb, h, rd: Math.max(ra, rb) * 0.95, wf: 0.45, k });
const ell = (c, r, h, k = 0.003) => ({ t: 'ell', c, r, h, rd: Math.min(r[0], r[1]) * 0.85, wf: 0.45, k });
const poly = (p, h, rd = 0.015, k = 0.002) => ({ t: 'poly', poly: p, h, rd, wf: 0.5, k });
const seg = (a, b, w, h) => ({ t: 'seg', a, b, w, h });
const ring = (c, R, w, h) => ({ t: 'ring', c, R, w, h });
const path = (P, w, h) => P.slice(1).map((p, i) => seg(P[i], p, w, h));
export const FIG = {
  guard: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear' }),
  guard2: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear', v: 1 }),
  // the same guard in four builds and poses, for the long files
  ...Object.fromEntries([...'abcd'].map((k, v) => ['guard' + k, () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear', v })])),
  shieldGuard, king: () => kingWalking(true), attendant: () => attendant(1), whisk: whiskBearer, bottle: bottleBearer, censer: censerBearer, hero, heroCub,
  servantM: (h, v) => personSolids({ hat: 'cap', dress: 'tunic', hold: h, v }), servantP: (h, v) => personSolids({ hat: 'hood', dress: 'robe', hold: h, v }),
  lion: () => rampant('lion'), bull: () => rampant('bull'), monster: () => rampant('monster'),
  lionBull, sphinx, disc,
};
// a seated sphinx (0.62 high), its near paw raised, and the winged ring they face (1.5 wide), for the portico's parapet as built
function sphinx() {
  const s = personSolids({ hat: 'fluted', dress: 'robe', hold: 'none' }), L = s.L.filter((p) => p.t === 'hf').map((p) => ({ ...p, ox: p.ox + 0.12, oy: p.oy - 0.32 })), S = [];
  L.push(poly([[-0.3, 0.02], [-0.32, 0.17], [-0.22, 0.27], [0.0, 0.33], [0.1, 0.42], [0.2, 0.4], [0.21, 0.24], [0.12, 0.14], [-0.02, 0.02]], 0.019, 0.02), ell([-0.18, 0.13], [0.11, 0.11], 0.021, 0.005), cap([0.14, 0.26], [0.15, 0.04], 0.03, 0.022, 0.02), ell([0.175, 0.018], [0.04, 0.018], 0.02), cap([0.17, 0.27], [0.3, 0.3], 0.028, 0.02, 0.0215), ell([0.32, 0.31], [0.028, 0.02], 0.022));
  L.push({ ...poly([[0.1, 0.3], [-0.06, 0.33], [-0.2, 0.46], [-0.25, 0.6], [-0.17, 0.61], [-0.04, 0.53], [0.09, 0.42]], 0.0205, 0.01), ink: 'feather' }, cap([-0.31, 0.08], [-0.39, 0.16], 0.012, 0.01, 0.017), cap([-0.39, 0.16], [-0.36, 0.3], 0.01, 0.008, 0.017));
  for (let i = 0; i < 6; i++) { const t = i / 6; S.push(...path([[0.06, 0.32 + t * 0.09], [-0.08 + t * 0.03, 0.36 + t * 0.13], [-0.22 + t * 0.08, 0.55 + t * 0.05]], 0.003, -0.003)); }
  return { L, S, ink: 'beast', box: [-0.42, -0.01, 0.36, 0.68] };
}
function disc() {
  const L = [ell([0, 0.36], [0.1, 0.1], 0.024), poly([[-0.09, 0.27], [0.09, 0.27], [0.15, 0.06], [-0.15, 0.06]], 0.02, 0.012)], S = [ring([0, 0.36], 0.068, 0.012, -0.009)];
  for (const d of [-1, 1]) { L.push(poly([[d * 0.08, 0.44], [d * 0.72, 0.47], [d * 0.75, 0.4], [d * 0.6, 0.3], [d * 0.09, 0.28]], 0.02, 0.012)); for (let i = 0; i < 3; i++) S.push(seg([d * 0.09, 0.4 - i * 0.04], [d * (0.7 - i * 0.05), 0.42 - i * 0.045], 0.004, -0.004)); for (let i = 0; i < 9; i++) S.push(seg([d * (0.15 + i * 0.065), 0.46], [d * (0.13 + i * 0.06), 0.3], 0.003, -0.0025)); }
  for (let i = 0; i < 6; i++) S.push(seg([-0.075 + i * 0.03, 0.26], [-0.12 + i * 0.048, 0.07], 0.003, -0.003));
  return { L, S, inkAt: (p) => (p.t === 'ell' ? 'ring' : 'feather'), box: [-0.78, 0, 0.78, 0.5] };
}
