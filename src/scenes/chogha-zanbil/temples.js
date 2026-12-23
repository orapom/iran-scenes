// The temples of Dur-Untash, raised from their plans (temple-plans.js): beside the ziggurat Napirisha, Kiririsha and
// Ishnikarab; in the holy quarter the row in the east corner, Hishmitik and Ruhuratir, the two small ones; outside it Nusku.
// Today plastered stumps a step or two high (r43); whole, with flat or vaulted roofs, doors and crenels (heights inferred).
import { Group } from 'three';
import { Mason, M } from './mason.js';
import { raise, blockPlan } from './blocks.js';
import { place, frame } from './footing.js';
import { SITES } from './plan.js';
import * as T from './temple-plans.js';
import { solo } from './solo.js';
import { furnishRooms, leaves, stoops } from './furnish.js';

export const meta = {
  id: 'chogha-zanbil/temples', name: { fa: 'نیایشگاه‌های شهر مقدس', en: 'The temples of the holy city' }, kind: 'building', place: 'chogha-zanbil', made: 'code',
  size: { w: 92, d: 34, h: 6.8 }, sources: ['NOTES.md#plan', 'NOTES.md#temples'], budget: { tris: 120000 },
};
// id, plan, site, height whole, height today, its fa/en name for the map
export const TEMPLES = [
  ['napirisha', T.NAPIRISHA, 'napirisha', 6.6, 1.7, 'نیایشگاه نپیریشه', 'Temple of Napirisha'], ['kiririsha', T.KIRIRISHA, 'kiririsha', 6.8, 2.2, 'نیایشگاه کیریریشا', 'Temple of Kiririsha'], ['ishnikarab', T.ISHNIKARAB, 'kiririsha', 6.8, 2.0, 'نیایشگاه ایشنی‌کرب', 'Temple of Ishnikarab'],
  ['east', T.EAST, 'east', 5.8, 0.9, 'نیایشگاه‌های گوشهٔ شرقی', 'Temples of the east corner'], ['hishmitik', T.HISHMITIK, 'hishmitik', 5.8, 0.9, 'نیایشگاه‌های هیشمیتیک و روهوراتیر', 'Temples of Hishmitik and Ruhuratir'],
  ['small-se', T.SMALL_SE, 'royalTemple', 5.4, 0.7, 'نیایشگاه کوچک جلوی دروازهٔ شاهی', 'Small temple before the Royal Gate'], ['west', T.WEST, 'west', 5.6, 0.8, 'نیایشگاه چهارگوش', 'Square temple'],
  ['nusku', T.NUSKU, 'nusku', 7.0, 1.3, 'نیایشگاه نوسکو', 'Temple of Nusku'], ['nur-kiprat', T.NUR_KIPRAT, 'nurKiprat', 11.5, 1.4, 'برج نور کیپرَت', 'Tower of Nur-kiprat'],
  ['east-house', T.EAST_HOUSE, 'eastHouse', 4.2, 0.6, 'بنای اتاق‌دار کنار حصار', 'Building with rooms by the wall'],
];
const HOLLOWED = new Set(['napirisha', 'kiririsha', 'ishnikarab']);   // these stand on the level of the courts
export const siteFrame = (k) => frame(SITES[k].at[0], SITES[k].at[1], SITES[k].rot);
// the floor of a building: over the highest ground it stands on; the ruins lie as deep as the ground about them
export function levelOf(L, site, plan) { const f = siteFrame(site); let y = -1e9, sum = 0, n = 0; for (const [a, b, c, d] of plan.outer) for (const u of [0, 0.5, 1]) for (const v of [0, 0.5, 1]) { const h = L.level(...place(f, a + (c - a) * u, b + (d - b) * v)); y = Math.max(y, h); sum += h; n++; } return L.era === 'today' ? sum / n - 0.1 : y; }

// what stood in a cella: a low podium for the god's image against the far wall, a bench, an offering table of brick, jars
function furnish(m, P, now) {
  for (const r of P.rooms) {
    if (!r.name) continue; const [x0, z0, x1, z1] = r.r, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, w = Math.min(x1 - x0, z1 - z0);
    if (r.open) { m.turned(xc, zc + (z1 - z0) * 0.12, now ? [[0.95, 0.02], [0.95, 0.35], [0, 0.36]] : [[1.0, 0.02], [1.0, 0.45], [0.78, 0.45], [0.78, 1.0], [0, 1.0]], { mat: M.brick, seg: 20, hard: true }); continue; }
    const lx = x1 - x0 > z1 - z0; if (w < 1.6) continue;
    const y = now ? 0.3 : 0.55, shut = (a, b, c, d) => P.doors.some((q) => q[0] < c + 0.3 && q[2] > a - 0.3 && q[1] < d + 0.3 && q[3] > b - 0.3); if (!lx && shut(x0, zc - 0.9, x0 + 0.8, zc + 0.9)) { m.box(x1 - 0.8, x1, 0, y, zc - 0.9, zc + 0.9, { mat: now ? M.brick : M.gypsum }); if (!now) m.turned(x1 - 0.42, zc, IMAGE, { mat: M.gold, seg: 14 }); continue; }
    const side = lx && shut(xc - 0.9, z0, xc + 0.9, z0 + 0.8) ? x0 + 1 : xc; if (lx) m.box(side - 0.9, side + 0.9, 0, y, z0, z0 + 0.8, { mat: now ? M.brick : M.gypsum }); else m.box(x0, x0 + 0.8, 0, y, zc - 0.9, zc + 0.9, { mat: now ? M.brick : M.gypsum });
    if (!now) { if (lx) { m.turned(side, z0 + 0.42, IMAGE, { mat: M.gold, seg: 14, lamp: 0 }); if (!shut(x0 + 0.1, z1 - 0.6, x0 + 1.3, z1)) m.box(x0 + 0.1, x0 + 1.3, 0, 0.42, z1 - 0.6, z1 - 0.05, { mat: M.gypsum }); } else m.turned(x0 + 0.42, zc, IMAGE, { mat: M.gold, seg: 14 }); }
  }
}
const IMAGE = [[0.2, 0.55], [0.22, 0.62], [0.17, 0.9], [0.15, 1.05], [0.17, 1.2], [0.06, 1.27], [0.085, 1.36], [0.06, 1.46], [0, 1.5]];   // a small veiled figure: no image of these gods is known, so no more than a shape

export function makeTemples(c) {
  const { feet, L, brick, era } = c, now = era === 'today', G = new Group(); G.name = 'temples';
  const group = (ids) => {
    const m = new Mason(feet, 300 + ids.length);
    for (const [id, plan, site, h, low] of TEMPLES) if (ids.includes(id)) {
      const s = SITES[site]; m.dy = HOLLOWED.has(id) ? 0 : levelOf(L, site, plan) + 0.12; m.at(s.at[0], s.at[1], s.rot);
      const B = blockPlan(plan); raise(m, B, { era, h, low, base: -1.4, inner: M.gypsum, lamp: 0.35, inLamp: 0.5, crenIn: id === 'nusku' }); if (id !== 'nur-kiprat') furnish(m, plan, now); if (!now) { furnishRooms(m, plan, { kind: id === 'east-house' ? 'palace' : 'temple', seed: id.length }); leaves(m, plan, B.solid); stoops(m, B, feet.g); }
      if (!now && id === 'nur-kiprat') for (const [y0, y1, t] of [[7.4, 8.6, M.plaque], [8.6, 9.6, M.blue], [9.6, 10.6, M.green]]) m.box(-4.46, 4.46, y0, y1, -5.56, 5.56, { mat: t, faces: 'EWSN', solid: false });
      if (!now && id !== 'nur-kiprat' && id !== 'east-house') for (const [x0, z0, x1, z1] of plan.outer.slice(0, 4)) m.box(x0 - 0.03, x1 + 0.03, h - 1.05, h - 0.75, z0 - 0.03, z1 + 0.03, { mat: M.blue, faces: 'EWSN', solid: false });
      m.back();
    }
    m.dy = 0; c.lamps?.push(...(m.lamps || [])); G.add(m.mesh(brick, `temples-${ids[0]}`));
  };
  group(['napirisha', 'kiririsha', 'ishnikarab']); group(['east']); group(['hishmitik']); group(['small-se', 'west', 'nur-kiprat', 'east-house']); group(['nusku']);
  return G;
}
export function build() { return makeTemples(solo('complete')); }
