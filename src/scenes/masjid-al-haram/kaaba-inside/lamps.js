// The rail between the columns, its ends in the south-east and north-west walls, and what hangs from it on thin chains:
// some forty old gifts, lamps, flasks, jugs, bowls and incense burners of brass, copper and silver, in no strict order.
import { Group, LatheGeometry, Vector2, CylinderGeometry, TorusGeometry, Color } from 'three';
import { ROOM as R } from './dims.js';
import { asEnv } from './context.js';
import { merge, mat, instances } from './geo.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'masjid-al-haram/kaaba-lamps', name: { fa: 'قندیل‌های درون کعبه', en: 'The hanging lamps of the Kaaba' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 0.6, d: 10.15, h: 1.1 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#lamps'], budget: { tris: 30000 },
};
// profiles [radius, height], the top (where the chains meet the rim) at y = 0
const FORMS = [
  [[0, -0.36], [0.055, -0.36], [0.06, -0.345], [0.025, -0.32], [0.03, -0.3], [0.1, -0.24], [0.115, -0.19], [0.095, -0.13], [0.035, -0.09], [0.035, -0.07], [0.085, 0], [0.08, 0], [0.028, -0.07]],   // a mosque lamp: belly and flared neck
  [[0, -0.34], [0.03, -0.335], [0.09, -0.29], [0.125, -0.22], [0.115, -0.15], [0.06, -0.09], [0.025, -0.07], [0.02, -0.03], [0.045, 0], [0.04, 0], [0.016, -0.03]],                                  // a round flask
  [[0, -0.2], [0.07, -0.2], [0.1, -0.17], [0.115, -0.1], [0.11, -0.01], [0.12, 0], [0.105, 0], [0.1, -0.1], [0, -0.18]],                                                                              // a deep bowl
  [[0, -0.13], [0.03, -0.13], [0.035, -0.11], [0.02, -0.09], [0.12, -0.04], [0.19, -0.005], [0.2, 0], [0.185, 0.002], [0, -0.05]],                                                                    // a wide dish on a foot
  [[0, -0.3], [0.05, -0.3], [0.04, -0.28], [0.07, -0.24], [0.075, -0.14], [0.05, -0.1], [0.07, -0.08], [0.06, -0.05], [0.02, 0.0], [0.008, 0.05], [0, 0.06]],                                       // a covered burner
];
const TINT = [0xd8a94a, 0xc98f58, 0xbfc0c0, 0xb98a4a, 0xa9744c, 0xe0bd6a];

export function build(env) {
  env = asEnv(env);
  const { mats: m } = env, G = new Group(), r = rng(1397); G.name = 'kaaba-lamps';
  const y = R.y0 + R.rail, z0 = -R.hz + 0.02, L = R.hz * 2 - 0.04, x = 0.27;
  G.add(instances(new CylinderGeometry(0.014, 0.014, L, 10).rotateX(Math.PI / 2), m.gold, [mat(x, y, 0)]));
  // its brackets at the columns and the walls
  const br = [-1, 0, 1].map((k) => mat(0.245, y, k * R.col.dz)); G.add(instances(new TorusGeometry(0.03, 0.01, 6, 14), m.gold, [...br, mat(x, y, z0 + 0.03), mat(x, y, -z0 - 0.03)]));
  const lists = FORMS.map(() => []), tints = FORMS.map(() => []), chains = [], hooks = [];
  for (let z = z0 + 0.35, i = 0; z < -z0 - 0.3; i++) {
    const near = [-1, 0, 1].some((k) => Math.abs(z - k * R.col.dz) < 0.34); if (near) { z += 0.12; continue; }
    const f = [0, 1, 2, 0, 4, 1, 3, 0, 2, 1][Math.floor(r() * 10)], s = 0.72 + r() * 0.5, d = 0.2 + r() * 0.42, px = x + (r() - 0.5) * 0.02;
    lists[f].push(mat(px, y - d, z, r() * 6, s)); tints[f].push(TINT[Math.floor(r() * TINT.length)]); hooks.push(mat(px, y - 0.028, z, r() * 3));
    const rim = [0.075, 0.035, 0.11, 0.18, 0.02][f] * s, top = [0, 0, 0, 0, 0.05][f] * s;
    for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + i, l = Math.hypot(rim, d - 0.04 - top), t = Math.asin(rim / l); chains.push(mat(px + Math.cos(a) * rim / 2, y - 0.04 - (d - 0.04 - top) / 2, z - Math.sin(a) * rim / 2, a, [1, l, 1], 0, t)); }
    z += 0.17 + r() * 0.12 + (f === 3 ? 0.08 : 0);
  }
  FORMS.forEach((p, f) => { if (!lists[f].length) return; const o = instances(new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)), 22), m.vessel, lists[f]), c = new Color(); tints[f].forEach((t, i) => o.setColorAt(i, c.setHex(t))); G.add(o); });
  G.add(instances(new CylinderGeometry(0.0028, 0.0028, 1, 4, 1, true), m.gold, chains), instances(new TorusGeometry(0.014, 0.003, 4, 10), m.gold, hooks));
  return G;
}
