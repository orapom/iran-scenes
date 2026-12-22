// The houses of the old quarter round the Nasir al-Mulk Mosque: the outlines are OpenStreetMap's (./quarter-data.js); what stands on
// them is not mapped and is made up plainly: one or two storeys, mud plaster or brick in several tones, a darker foot, a parapet
// with a coping, a few with a stair head or an air cooler on the roof; near the mosque also doors in brick frames, small barred
// windows, down pipes and eaves spouts on the alleys. East of the mosque the shrine's outline with a plain dome.
import { Group, MeshStandardMaterial, Shape, ExtrudeGeometry, SphereGeometry, CylinderGeometry } from 'three';
import { box, Parts } from './arch.js';
import { rimGeos } from './roof-cupolas.js';
import * as brick from './mat/brick.js';
import * as roof from './mat/roof.js';
import { woodDoorMat } from './door.js';
import { glassPatch, lightUniforms } from './light.js';
import { BLOCKS } from './quarter-data.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/houses', name: { fa: 'خانه‌های محله', en: 'Houses of the quarter' }, kind: 'building', place: 'nasir-al-mulk', made: 'code',
  size: { w: 160, d: 160, h: 9 }, sources: ['NOTES.md#site', 'SOURCES.md o01'], budget: { tris: 26000 },
};
export const SHRINE = '836745690';
const prism = (pts, y0, y1) => { const s = new Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z))); s.closePath(); return new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0); };
const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const inside = (p, [x, z]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
let mats = null;
export function build() {
  const U = lightUniforms(), flat = (color, key) => glassPatch(new MeshStandardMaterial({ color, roughness: 0.95 }), U, { key: 'house', out: true, sky: 0.95 });
  mats ||= { walls: [0xc9baa0, 0xbfae92, 0xd3c7b2, 0xb8a78e].map((c) => flat(c)), foot: flat(0x8f8676), dark: flat(0x2b2825), metal: flat(0x9b9a94), blue: flat(0x4f6f7c) };
  const P = new Parts(), mB = brick.build(), mR = roof.build(), mD = woodDoorMat(), y0 = SITE.CY.y, cx = -2, cz = -19;
  BLOCKS.forEach(([id, p], n) => {
    const shrine = id === SHRINE, r = rnd(n + 1), h = shrine ? 5.2 : r < 0.62 ? 3.4 + r * 1.6 : 6.2 + (r - 0.62) * 4, m = shrine || rnd(n + 60) < 0.45 ? mB : mats.walls[n % 4];
    P.add(m, prism(p, y0, h)); P.add(mR, prism(p, h, h + 0.06)); P.add(shrine ? mB : m, ...rimGeos(p, h, { h: 0.3 + 0.35 * rnd(n + 9), t: 0.2 }));
    const mid = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), near = Math.hypot(mid[0] - cx, mid[1] - cz) < 62;
    if (shrine) { P.add(mR, new CylinderGeometry(3.1, 3.2, 1.9, 24).translate(-37, h + 0.9, -40.5), new SphereGeometry(3.0, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.15, 1).translate(-37, h + 1.8, -40.5)); }
    else if (inside(p, mid)) {   // on the roof: a stair head or a cooler
      if (rnd(n + 21) < 0.5) { P.add(m, box(2.2, 2.3, 2.6, mid[0], h, mid[1])); P.add(mR, box(2.5, 0.1, 2.9, mid[0], h + 2.3, mid[1])); P.add(mD, box(0.85, 1.9, 0.05, mid[0], h + 0.06, mid[1] + 1.31)); }
      else { P.add(mats.metal, box(0.9, 0.9, 0.9, mid[0], h + 0.35, mid[1]), box(0.5, 0.4, 1.4, mid[0], h + 0.35, mid[1] + 1)); P.add(mats.dark, box(0.7, 0.6, 0.92, mid[0], h + 0.5, mid[1])); }
    }
    if (!near) return;
    let area = 0; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; area += a * d - c * b; });
    p.forEach((a, i) => {   // the walls on the alleys: not those that stand against another house or the mosque
      const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = n * 31 + i * 7, e = area > 0 ? -1 : 1; if (L < 3) return;
      const nx = e * -(b[1] - a[1]) / L, nz = e * (b[0] - a[0]) / L, q = [(a[0] + b[0]) / 2 + nx * 1.0, (a[1] + b[1]) / 2 + nz * 1.0];
      if (BLOCKS.some(([, o]) => o !== p && inside(o, q)) || (q[0] > -31 && q[0] < 18 && q[1] > -48 && q[1] < 6.4)) return;
      const rot = -Math.atan2(b[1] - a[1], b[0] - a[0]), put = (g) => g.rotateY(rot).translate(a[0], 0, a[1]), at = (w, hh, d, u, y, o = 0) => put(box(w, hh, d, u, y, e * (d / 2 + o - 0.02)));
      P.add(mats.foot, at(L, 0.45 + 0.3 * rnd(k), 0.05, L / 2, y0));
      if (rnd(k + 1) < 0.75) { const u = L * (0.25 + 0.5 * rnd(k + 2)), w = 1.05 + 0.5 * rnd(k + 3); P.add(rnd(k + 4) < 0.6 ? mD : mats.blue, at(w, 2.15, 0.05, u, y0, 0.05));   /* before the wall's dark foot, never in its plane */ P.add(mB, at(0.2, 2.35, 0.12, u - w / 2 - 0.1, y0), at(0.2, 2.35, 0.12, u + w / 2 + 0.1, y0), at(w + 0.4, 0.2, 0.14, u, y0 + 2.15)); P.add(mats.foot, at(w + 0.5, 0.12, 0.34, u, y0)); }
      for (let u = 1.4, j = 0; u < L - 1.2; u += 2.7, j++) for (const fl of h > 6 ? [2.35, 4.5] : [2.35]) if (rnd(k + j * 3 + fl) < 0.4) { const y = y0 + fl + 0.1; P.add(mats.dark, at(0.8, 0.95, 0.03, u, y)); P.add(mats.metal, ...[-0.3, -0.1, 0.1, 0.3].map((o) => at(0.025, 0.95, 0.04, u + o, y, 0.03)), at(0.95, 0.06, 0.12, u, y - 0.06)); }
      if (rnd(k + 5) < 0.6) P.add(mats.metal, at(0.09, h - y0, 0.09, 0.4, y0, 0.03)); else P.add(mD, at(0.1, 0.1, 0.6, L * 0.8, h - 0.08));
    });
  });
  const g = P.build('houses', { cast: false }); return g;
}
