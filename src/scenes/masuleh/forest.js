// The trees of Masuleh: beech, hornbeam, oak and alder forest on the slopes (the Hyrcanian forest), young scrub on the
// old pastures, walnuts and poplars in the gardens between the houses. Where they stand follows the traced land cover.
import { Group } from 'three';
import { COURT } from './plan.js';
import { inPoly } from './lines.js';

export const SETTLED = [[-49, 172], [-13, 200], [12, 162], [62, 131], [78, 142], [147, 113], [153, 128], [190, 115], [196, 102], [144, 96], [168, 52], [200, -7], [202, -34], [118, -89], [134, -119], [63, -140], [2, -138], [-20, -84], [-84, -64], [-117, -76], [-126, -103], [-103, -103], [-106, -126], [-121, -189], [-105, -195], [-118, -259], [-160, -276], [-174, -231], [-210, -214], [-279, -210], [-214, -177], [-230, -131], [-260, -150], [-251, -144], [-192, -42], [-162, -17], [-115, 8], [-118, 81], [-96, 121]];
const greens = [[0.12, 0.185, 0.055], [0.095, 0.16, 0.05], [0.14, 0.205, 0.07], [0.105, 0.17, 0.07], [0.15, 0.195, 0.055], [0.08, 0.14, 0.055], [0.12, 0.17, 0.08]];
const TALL = ['beech', 'beech', 'beech2', 'hornbeam', 'hornbeam', 'alder', 'oak'], LOW = ['hornbeam', 'oak', 'bush', 'beech2'], GARDEN = ['walnut', 'walnut', 'walnut', 'poplar', 'alder', 'bush', 'oak'];

export function* plantForest({ G, T, P, r, woods, woods3, cam, KEY, inView, group }) {
  const R = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)], tint = () => { const g = pick(greens), k = R(0.8, 1.16); return [g[0] * k, g[1] * k, g[2] * k]; };
  const near = [], far = [], nearOut = [], farOut = [], ok = (x, z, m) => { const p = G.nearPath(x, -z, 5), d = G.nearRoad(x, -z, 12), v = G.nearRiver(x, -z, 8); return !P.inside(x, z, m) && !(p && p.d < p.item.w / 2 + 0.9) && !(d && d.d < d.item.w / 2 + (d.item.cut ? 5 : 2)) && !(v && v.d < 6.5) && !G.parking(x, -z) && !(inPoly(COURT, x, -z) && r() < 0.93); };
  // the sight line from the set view to the foot of the town: nothing before it may stand taller
  const sight = (x, z) => { const t = (cam.z - z) / (cam.z - 150); return cam.y + ((x > -105 ? -9 : -22) - cam.y) * t; };
  // gardens: pockets of trees between the houses
  for (let k = 0; k < 12000; k++) {
    const x = R(-285, 210), z = R(-205, 280); if (!inPoly(SETTLED, x, -z) || !ok(x, z, 1.4)) continue;
    const d = G.fbm(G.vn, x * 0.03 + 4, z * 0.03, 3); if (r() > (d > 0.5 ? 0.6 : 0.2)) continue;
    let kind = pick(GARDEN), h = kind === 'bush' ? R(2, 4) : R(6, 13);
    const below = P.inside(x, z + 5, 0.5); if (below && h > 8) h = R(4, 8);   // a tree above a roof stays low
    if (P.inside(x, z - 4.5, 0.4) && r() < 0.65) { h = R(2, 5); kind = 'bush'; }   // not a wall of leaves before every front
    near.push({ kind, x, y: T.heightAt(x, z) - 0.3, z, h, wk: R(1.0, 1.45), far: 1, tint: tint().map((v) => v * 1.12) });
  }
  // the land around: thinner and larger with distance, as the eye takes them
  const band = (x0, x1, z0, z1, step, scale, dMin, dMax) => {
    for (let gz = z0; gz < z1; gz += step) for (let gx = x0; gx < x1; gx += step) {
      const x = gx + R(0, step), z = gz + R(0, step), dc = Math.hypot(x - cam.x, z - cam.z), dt = Math.hypot(x + 20, z);
      if (dt < dMin || dt >= dMax) continue; if (inPoly(SETTLED, x, -z)) continue;
      const w = G.wood(x, -z); if (r() > w) continue; if (!ok(x, z, 2.5)) continue;
      const tall = z > 235 || (x > 330 && z > -200) || z < -900, y = T.heightAt(x, z);
      let h = (w < 0.7 ? R(2.5, 6) : tall ? R(12, 21) : R(6, 13)) * scale;
      const seen = inView(x, y + h * 0.7, z, 0.07);
      if (z > 170) { const room = sight(x, z) - y; if (z < cam.z + 4 && room < 1.5) { if (seen) continue; } if (z < cam.z + 6) h = Math.min(h, Math.max(1.5, room)); if (dc < 26) continue; }
      const t = { kind: h < 4 ? 'bush' : pick(tall ? TALL : LOW), x, y: y - (h < 4 ? 0.3 : 0.9), z, h, tint: tint() };
      if (dc < 130) (seen ? near : nearOut).push(t); else (seen ? far : farOut).push(t);
    }
  };
  band(-560, 560, -560, 520, 6.4, 1, 0, 470); yield; band(-1100, 1250, -1250, 640, 9.2, 1.35, 470, 1080); yield; band(-1500, 2600, -2500, 640, 17, 2.2, 1080, 2500); yield;
  const t3 = woods3.plant(group, near, KEY), cn = woods.plant(group, far, cam, 420, 760);
  // what stands behind the set view is planted when one first walks
  const outer = new Group(); outer.visible = false; let done = false;
  return { t3, cn, near: near.length, far: far.length, out: farOut.length + nearOut.length, outer, explore() { this.plant(); outer.visible = true; },
    plant() { if (!done) { done = true; const c = farOut.filter((t) => Math.hypot(t.x, t.z) < 900); woods3.plant(outer, nearOut, KEY); woods.plant(outer, c, cam, 420, 760); } } };
}
