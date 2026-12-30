// The trees outside the front court: those of the east court and the Fatimiyya tent's ring, the stone yard, the car parks, the back grounds, the rows along
// Sheikh Ruzbehan street and before the square, and four date palms. Places by the satellite pictures (winter and summer); kinds by
// the crown's look there and in v-kwn93s7-107, v-209IE-102 (broadleaves of the street taken as ash and locust). Drawn with the forest of the
// plant library (src/lib/plants, until 31 Dec 2026 the Nazar Garden's own copy of it: modelled twigs, four grades, real twigs beside the eye).
import { sliced } from './slices.js';
import { Group } from 'three';
import { rng } from '../../tex.js';
import { trees3d } from '../pishkuh/trees.js';
import { Forest, season } from '../../lib/plants/forest.js';
import { shared as garden } from '../../lib/plants/stage.js';
import * as broadleaf from '../../lib/plants/broadleaf.js';
import * as pine from '../../lib/plants/pine.js';
import * as orange from '../../lib/plants/orange.js';
import { trees } from './city.js';
import { dim } from './palms.js';
import { grown } from './grown.js';
import { YARD_LAMPS } from './night-pools.js';
import { shared, SUN_DIR } from './context.js';
import { Bag, box } from './kit.js';
import { canvas, tex } from './sheets.js';
import { datePalms } from './palms.js';
import { along, shift } from './yard-kit.js';
import { DATES, KERB_E, KERB_W, TREES } from './precinct-plan.js';
import { HOSSEINI } from './streets.js';
import { KERB } from './shops-plan.js';
import { SOUTH_ST } from './lanes-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/yard-trees', name: { fa: 'درختان صحن شرقی و خیابان‌ها', en: 'Trees of the east court and the streets' },
  kind: 'plant', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 180, d: 230, h: 11 },
  sources: ['src/scenes/alaeddin-hossein-shrine/precinct-plan.js'],
  budget: { tris: 600000 },
};
// bark of old ash and locust: long upright furrows that part and meet, no bands across
let BARK = null;
function bark() {
  if (BARK) return BARK; const W = 128, H = 512, [c, g] = canvas(W, H), r = rng(41); g.fillStyle = '#b9b0a2'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 230; i++) { const x = r() * W, y = r() * H, l = 40 + r() * 120, b = (r() - 0.5) * 12, dark = r() < 0.55; g.strokeStyle = dark ? `rgba(62,52,42,${0.2 + r() * 0.3})` : `rgba(222,214,198,${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 3.4; for (const [u, v] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) { g.beginPath(); g.moveTo(x + u, y + v); g.quadraticCurveTo(x + b + u, y + l / 2 + v, x + b * 0.3 + u, y + l + v); g.stroke(); } }
  BARK = tex(c); return BARK;
}
// the trees between the shopping building and Hosseini street, off the satellite picture
// (the two that rise beside the clock tower, 15 m: mh-16 and mh-01, their height by the sight lines from the court; NOTES.md P26-6)
const WEST = [[-54.5, 62.8, 9, 'pine'], [-47.4, 60.4, 8, 'ash'], [-43.4, 71.4, 15.4, 'ash'], [-54.3, 81, 9.6, 'ash'], [-48, 88.8, 9.2, 'pine'], [-53.6, 94, 8.6, 'pine'], [-42.6, 95, 8.8, 'ash'], [-51.4, 102, 9, 'pine'], [-54.8, 73, 8, 'ash'], [-53.9, 25.4, 15, 'ash'], [-49.3, 30.3, 10.5, 'locust'], [-46, 81, 7.8, 'locust']];
// the seminary's garden (ap-seminary-1, ap-seminary-2): one great dark broadleaf tree west of the pool, evergreens like orange trees in both beds
const GARDEN = [[-52.4, -1.2, 9.6, 'ash', 1.2], [-52.6, -9.2, 5.8, 'orange', 1], [-43.75, -5.6, 7.0, 'orange', 0.86], [-43.8, 0.4, 6.4, 'orange', 0.9]];
export const build = sliced(function* (ctx) {
  const { M, U, phone } = shared(ctx), S = garden(ctx), F = new Forest(S), G = new Group(), r = rng(58), R = (a, b) => a + (b - a) * r(), low = [], B = new Bag('tree-pits'), L = { b: [], p: [], c: [], o: [] }; G.name = 'yard-trees'; season(S, '2026-10-10'); S.sunDir = SUN_DIR.clone(); S.sparse = false;   // (the square's one orange tree asks for thin crowns afar to be left out: not for 250)
 
  // broad crowns: the mulberry-like form for ash, the two feathered ones for locust; each scaled to its height
  const Hb = [10.6, 11.6, 9], Hp = [14.2, 12.2, 15], add = (x, z, h, kind, wide = 1, y = 0) => { if (kind === 'bush') { low.push({ kind, x, y, z, h, tint: [R(0.1, 0.16), R(0.15, 0.2), 0.06], nk: phone ? 0.5 : 0.95 }); return; } const k = kind === 'orange' ? 'o' : kind === 'pine' ? 'p' : kind === 'cypress' ? 'c' : 'b', f = k === 'b' ? (kind === 'ash' ? 0 : r() < 0.5 ? 1 : 2) : Math.floor(r() * 3), t = { x, z, y: y - 0.05, kind: f, s: h / (k === 'b' ? Hb[f] : k === 'p' ? Hp[f] : k === 'o' ? [4.9, 5.3, 4.5][f] : 9), w: wide }; L[k].push(t); };
  for (const [x, z, h, k] of [...TREES, ...WEST]) add(x, z, h, k, h > 6 && k !== 'pine' ? 1.15 : 1, 0);
  for (const [x, z, h, k, w] of GARDEN) add(x, z, h, k, w, 0.5);
  for (const [x, z, h] of [[50.6, -29.4, 0.8], [51.3, -27.5, 0.7], [62.2, -26.8, 0.8], [61.7, -24.4, 0.7]]) add(x, z, h, 'bush');   // roses at the oranges' feet
  for (const [x, z] of [[51, -58], [58, -96], [62, -88], [63, -70], [50.4, -80]]) add(x, z, 1.4, 'bush');
  // the street's rows: on the west pavement near the kerb, between the kerb and the court; a sparser one across the street and on Hosseini street
  const row = (line, step, h0, h1, from, skip = 0.06) => along(line, step, (x, z) => { if (r() < skip) return; add(x + R(-0.3, 0.3), z + R(-0.6, 0.6), R(h0, h1), r() < 0.62 ? 'ash' : 'locust'); B.add(M.soil, box(x - 0.6, x + 0.6, 0.02, 0.07, z - 0.6, z + 0.6)); }, from);
  row(shift(KERB_W, -1.3), 7.6, 7.2, 10.4, 4); row(shift(KERB_E, 1.1), 17, 6, 8.6, 9, 0.2); row(shift(HOSSEINI, 7.4), 9, 7, 9.4, 26, 0.15);
  row(KERB.map(([x, z]) => [x, z + 1.1]).slice(0, 7), 12.5, 6, 8.8, 20, 0.25);   // before the shops (v-209IE-117)
  // in the houses' courts and yards (houses.js)
  for (const [x, z, h] of trees()) add(x, z, h, r() < 0.16 ? 'pine' : r() < 0.5 ? 'ash' : 'locust', 1.1);
  row(shift(SOUTH_ST.slice(1, 6), 8), 11, 6, 8.4, 16, 0.2); row(shift(SOUTH_ST.slice(1, 6), -8), 11, 6, 8.4, 21, 0.2); for (const [x, z, h, k] of [[-46.5, 114.6, 12.6, 'pine'], [-49.6, 113.9, 11, 'pine'], [-41.6, 113.4, 8.4, 'ash']]) add(x, z, h, k);   // Hosseini street going south; the pine and the leaning tree at the lane's mouth (v-209IE-117, -112.5)
  yield; F.add({ kinds: grown('broadleaf', broadleaf), looks: broadleaf.looks }, L.b, 6); yield; F.add({ kinds: grown('pine', pine), looks: pine.looks }, L.p, 4); yield; if (L.o.length) F.add({ kinds: grown('orange', orange), looks: { ...orange.looks, fruits: 'garden' } }, L.o, 4);
  for (const [x, z, a, b, , k] of YARD_LAMPS) S.lamps.push({ x, z, r: Math.max(a, b), k: k * 0.8 }); yield; S.drawPlan(); yield;
  const T = trees3d(undefined, false), T2 = new Group(); T2.name = 'bushes'; T.woodMat.map = bark(); T.plant(T2, low, SUN_DIR.clone()); yield; F.group.name = 'forest'; dim(F.group, { value: 1 });   // (as the square's orange tree, so that both share their shaders)
  const dates = datePalms(ctx, DATES); yield; G.add(F.group, T2, dates, B.group(false));
  G.traverse((o) => { if (o.isInstancedMesh) o.userData.noCollide = true; }); G.userData.posts = [...F.posts.filter(([x, z]) => x > -66 && x < 124 && z > -140 && z < 126).map(([x, z, k]) => [x, z, Math.max(0.2, k * 0.7)]), ...DATES.map(([x, z]) => [x, z, 0.3])];
  G.userData.applyColors = (col, night, sky) => { dates.userData.applyColors(col, night, sky); const l = U.uLamp.value; S.U.uNight.value = night; S.U.uLamp.value = l * 0.75; if (col?.sky2) S.U.uSky.value.copy(col.sky2); for (const o of T2.children) if (o.material?.isMeshLambertMaterial) { o.material.emissive.set('#8a7038'); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = 0.07 * l; } };
  G.userData.shadows = (x, z, k) => { S.U.uShadow.value.set(x, z, k); F.shadows(x, z, k); }; G.userData.forest = F;
  G.userData.update = (t, dt, camera) => { dates.userData.update(t, dt, camera); if (!ctx.STILL) S.U.uTime.value = T.uniforms.uTime.value = t; if (camera) F.update(camera); }; return G;
});
