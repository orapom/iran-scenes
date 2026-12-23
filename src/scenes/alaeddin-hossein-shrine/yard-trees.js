// The trees outside the front court: those of the east court and its round bed, the stone yard, the car parks, the back grounds, the rows along
// Sheikh Ruzbehan street and before the square, and four date palms. Places by the satellite pictures (winter and summer); kinds by
// the crown's look there and in v-kwn93s7-107, v-209IE-102 (broadleaves of the street taken as ash and locust).
import { CylinderGeometry, Group } from 'three';
import { rng } from '../../tex.js';
import { trees3d } from '../pishkuh/trees.js';
import { shared, SUN_DIR } from './context.js';
import { Bag, box } from './kit.js';
import { datePalms } from './palms.js';
import { along, shift } from './yard-kit.js';
import { DATES, KERB_E, KERB_W, TREES } from './precinct-plan.js';
import { HOSSEINI } from './streets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/yard-trees', name: { fa: 'درختان صحن شرقی و خیابان‌ها', en: 'Trees of the east court and the streets' },
  kind: 'plant', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 180, d: 230, h: 11 },
  sources: ['src/scenes/alaeddin-hossein-shrine/precinct-plan.js'],
  budget: { tris: 220000 },
};
export function build(ctx) {
  const { M, U, phone } = shared(ctx), G = new Group(), r = rng(58), R = (a, b) => a + (b - a) * r(), near = [], leaf = [], B = new Bag('tree-pits'); G.name = 'yard-trees';
  const add = (x, z, h, kind, tint) => (kind === 'pine' || kind === 'cypress' ? near : leaf).push({ kind, x, y: x > 47 && x < 64.4 && z > -31 && z < -14.6 ? 0.4 : 0, z, h, tint: tint || (kind === 'pine' ? [0.105, 0.135, 0.06] : [R(0.13, 0.19), R(0.18, 0.24), 0.07]), nk: phone ? 0.5 : 0.95 });
  for (const [x, z, h, k] of TREES) { const wide = h > 6 && k !== 'pine', dark = x < 52 && z > -16 && z < 12; add(x, z, h, k, dark ? [0.1, 0.15, 0.05] : null); if (wide) for (const [a, b, c] of [[0.5, 0.35, 0.94], [-0.45, -0.4, 0.88]]) add(x + a, z + b, h * c, k, dark ? [0.09, 0.14, 0.045] : null); } for (let i = 0; i < 7; i++) add(49.4 + i * 1.8, -30.2 + Math.sin(i * 2) * 0.8, 1.2, 'bush'); for (const [x, z] of [[51, -58], [58, -96], [62, -88], [63, -70], [50.4, -80]]) add(x, z, 1.4, 'bush');
  // the street's rows: on the west pavement near the kerb, between the kerb and the court; a sparser one across the street and on Hosseini street
  const row = (L, step, h0, h1, from, skip = 0.06) => along(L, step, (x, z) => { if (r() < skip) return; add(x + R(-0.3, 0.3), z + R(-0.6, 0.6), R(h0, h1), r() < 0.62 ? 'ash' : 'locust'); B.add(M.soil, box(x - 0.6, x + 0.6, 0.02, 0.07, z - 0.6, z + 0.6)); }, from);
  row(shift(KERB_W, 1.3), 7.6, 7.2, 10.4, 4); row(shift(KERB_E, -2.6), 17, 6, 8.6, 9, 0.2); row(shift(HOSSEINI, 7.4), 9, 7, 9.4, 26, 0.15);
  const N = trees3d(undefined, true), T = trees3d(undefined, false), sun = SUN_DIR.clone(); N.plant(G, near, sun); T.plant(G, leaf, sun); G.add(datePalms(ctx, DATES), B.group(false)); void CylinderGeometry;
  G.traverse((o) => { if (o.isInstancedMesh) o.userData.noCollide = true; }); G.userData.posts = [...TREES.filter((t) => t[3] !== 'bush').map(([x, z]) => [x, z, 0.24]), ...DATES.map(([x, z]) => [x, z, 0.3])];
  const crowns = new Set(); G.traverse((o) => { if (o.material?.isMeshLambertMaterial) crowns.add(o.material); }); G.userData.applyColors = () => { const l = U.uLamp.value; for (const m of crowns) { m.emissive.set('#8a7038'); m.emissiveMap = m.map; m.emissiveIntensity = 0.07 * l; } };
  G.userData.update = (t) => { if (!ctx.STILL) N.uniforms.uTime.value = T.uniforms.uTime.value = t; }; return G;
}
