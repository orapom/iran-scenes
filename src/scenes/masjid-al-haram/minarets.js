// The thirteen minarets of the Masjid al-Haram, each one closed body from its foot to the crescent (r08, gates-01, 12, 21, 32,
// f03-178096, r23): an octagonal tower of grey marble, a flaring corbel with pierced triangles, a gallery behind posts under a
// green-edged roof, a long pale shaft with a ring of small arches at its head, a second corbel, gallery and roof, and a
// ribbed bulb with a gilded crescent. At night the galleries glow, the upper one green. Places, and the height of every
// stage, from the surveyed plan (OpenStreetMap): nine of 89 m at the older gates and the Safa end, four of 137.5 m at
// the third expansion; table and sources in places/masjid-al-haram/notes/gates.md#minarets.
import { Group, TorusGeometry, SphereGeometry, MeshStandardMaterial, Color } from 'three';
import { BEARING_X } from './plan.js';
import { Kit, onWall, arch } from './gates/kit.js';
import { gateMaterials, siteMats, hookNight } from './gates/materials.js';
import { through } from '../../through.js';

export const meta = {
  id: 'masjid-al-haram/minarets', name: { fa: 'مناره‌ها', en: 'The minarets' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 14.4, d: 14.4, h: 89 }, sources: ['places/masjid-al-haram/notes/gates.md#minarets'], budget: { tris: 60000 },
};

// [x, z, the way its gate faces (degrees: 0 = local +z, 90 = +x)]
export const LOW = [[-257.5, 11.5, -90], [-257.5, -22.5, -90], [-102.5, 123.5, -45], [-127.5, 97.5, -45], [103, -126.5, 135], [127.5, -101.5, 135], [-101, -128.5, -135], [-126.5, -104.5, -135], [35.5, 145, 0]];
export const HIGH = [[-227, -297, -145], [231, -293, 145], [27.5, -370, 180], [-23.5, -370.5, 180]];
export const toLocal = (b, d) => { const a = (b - BEARING_X) * Math.PI / 180; return [d * Math.cos(a), d * Math.sin(a)]; };

const W = '#ece6d8', S = '#dccdb4', D = '#a2988a', TRI = '#4a443c', PIERCE = '#776d5e';
// stage heights and radii (corner to centre): base tower to `t`, first corbel, gallery, roof, shaft, second set, bulb, tip
const A = { foot: 5.9, mid: 21, t: 39, top: 4.5, g0: 43, R1: 6.0, c1: 3.6, p1: 47.5, e0: 49.7, e1: 51.2, E1: 7.2, sh: 3.5, s1: 71.2, R2: 4.3, c2: 2.4, p2: 75.9, f0: 76.9, f1: 78.8, E2: 4.95, d: 2.3, tip: 89, q: 1, bands: [[2.2, 3.5], [15.2, 17.1]] };
const B = { foot: 8.6, mid: 35.5, t: 55.4, top: 5.6, g0: 60, R1: 7.6, c1: 4.9, p1: 68.7, e0: 70.9, e1: 74.3, E1: 9.2, sh: 4.6, s1: 106.4, R2: 5.4, c2: 3.4, p2: 114.1, f0: 115.1, f1: 118.9, E2: 6.2, d: 2.9, tip: 137.5, q: 1.45, bands: [[3, 4.6], [28.8, 30.4]] };

export function minaret(kit, s) {
  const r8 = Math.PI / 8, o = { rot: r8 }, q = s.q, ap = Math.cos(r8);   // ap: middle of a side against its corner
  const ring = (prof, col) => kit.turn('trim', prof, 8, { ...o, col });
  const sides = (fn) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, m = kit.m; kit.m = onWall(0, 0, Math.sin(a), Math.cos(a)); fn(i); kit.m = m; } };
  // the core: one unbroken body inside everything, so no stage can float
  kit.turn('trim', [[s.top * 0.9, s.t - 2], [s.c1, s.g0], [s.c1, s.e1], [s.sh * 0.97, s.e1], [s.sh * 0.97, s.s1], [s.c2, s.s1 + 1], [s.c2, s.f1], [s.d * 0.9, s.f1 + 1]], 8, { ...o, col: S });
  // the grey tower: its foot, a set-off, the tapering upper part with a tall blind window on every other side
  kit.turn('stone', [[s.foot, 0], [s.foot, s.mid]], 8, o); ring([[s.foot + 0.3, 0], [s.foot + 0.3, 1.2 * q], [s.foot, 1.35 * q]], '#1d1e20');
  for (const [y0, y1] of s.bands) { const r = s.foot + 0.13, h = y1 - y0; kit.turn('trim', [[s.foot, y0 - 0.15], [r + 0.1, y0], [r, y0 + 0.05]], 8, { ...o, col: W }); kit.turn('trim', [[r, y1 - 0.05], [r + 0.1, y1], [s.foot, y1 + 0.15]], 8, { ...o, col: W });
    sides(() => { const w = r * 0.3827, z = r * ap + 0.01; kit.quad('band', [-w, y0, z], [w, y0, z], [w, y1, z], [-w, y1, z], '#fff', [[0, 0], [2 * w * 1.9 / h, 0], [2 * w * 1.9 / h, 1], [0, 1]]); }); }
  ring([[s.foot, s.mid], [s.foot + 0.35 * q, s.mid + 0.3], [s.foot + 0.35 * q, s.mid + 1.1 * q], [s.foot - 0.3 * q, s.mid + 1.6 * q]], W);
  kit.turn('stone', [[s.foot - 0.3 * q, s.mid + 1.6 * q], [s.top, s.t]], 8, o);
  sides((i) => { if (i % 2) return; const y = s.mid + 3.5 * q, z = (s.foot * 0.88) * ap, w = 1.5 * q; kit.box('trim', -w * 0.85, w * 0.85, y - 0.5, y + 7.2 * q, z - 1.2, z + 0.3, W, 'b'); kit.plate('grille', arch(w * 0.8, y, y + 4 * q, y + 5.6 * q, 5), z + 0.32); });
  // the first corbel: a collar, then the flare with its pierced triangles, and the gallery's parapet
  ring([[s.top, s.t], [s.top + 0.35, s.t + 0.2], [s.top + 0.35, s.t + 0.9], [s.top + 0.1, s.t + 1.1], [s.R1 * 0.97, s.g0 - 0.4], [s.R1 + 0.15, s.g0 - 0.2], [s.R1 + 0.15, s.g0 + 0.15], [s.R1, s.g0 + 0.2], [s.R1, s.g0 + 1.35 * q], [s.R1 + 0.2, s.g0 + 1.45 * q], [s.R1 + 0.2, s.g0 + 1.7 * q], [s.c1, s.g0 + 1.7 * q]], [W, W, W, W, W, W, W, W, D, W, W]);
  const flare = (y0, y1, r0, r1, n) => sides(() => { const at = (t, x) => [x, y0 + (y1 - y0) * t, ((r0 + (r1 - r0) * t) * ap) + 0.05]; const w0 = r0 * 0.383, w1 = r1 * 0.383; for (let j = 0; j < n; j++) { const c = (j + 0.5) / n * 2 - 1, e = 0.62 / n; kit.quad('trim', at(0.18, w0 * c), at(0.82, w1 * (c + e)), at(0.82, w1 * (c - e)), at(0.18, w0 * c), PIERCE); } });
  // the parapet's sunk panels, three to a side between narrow posts
  sides(() => { const z = s.R1 * ap + 0.02, w = s.R1 * 0.383, y0 = s.g0 + 0.42, y1 = s.g0 + 1.15 * q; for (let j = 0; j < 3; j++) { const a = -w + w * 2 * (j + 0.09) / 3, b = -w + w * 2 * (j + 0.91) / 3; kit.quad('trim', [a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], '#cbbfa9'); } });
  flare(s.t + 1.1, s.g0 - 0.4, s.top + 0.1, s.R1 * 0.97, 5);
  // a gallery: posts at the corners and mid-sides, small arches, an entablature, the green-edged roof
  const gallery = (y0, y1, R, e0, e1, E, inner, glow) => {
    kit.turn(glow, [[inner + 0.12, y0], [inner + 0.12, y1 + 0.2]], 8, o);
    for (let i = 0; i < 16; i++) { const a = i * r8, r = (i % 2 ? R * 0.95 : R * 0.95 * ap), w = 0.2 * q; kit.turn('trim', [[w, y0 - 0.1], [w * 0.8, y0 + 0.3], [w * 0.8, y1 - 0.6 * q], [w * 1.7, y1]], 5, { cx: Math.sin(a) * r, cz: Math.cos(a) * r, col: W }); }
    ring([[inner, y1 - 0.05], [R - 0.35, y1 - 0.05], [R - 0.35, y1 - 0.3 * q], [R, y1 - 0.3 * q], [R, e0 - 0.3], [R + 0.25, e0 - 0.1], [E - 0.35, e0], [E, e0 + 0.04], [E, e0 + 0.32 * q]], [D, D, W, W, W, W, W, W]);
    kit.turn('trim', [[E, e0 + 0.32 * q], [E + 0.04, e0 + 0.5 * q], [inner * 0.98 + (E - inner) * 0.12, e1]], 8, { ...o, col: '#5d8271' });
  };
  gallery(s.g0 + 1.7 * q, s.p1, s.R1, s.e0, s.e1, s.E1, s.c1, 'gallery');
  // the pale shaft: slim ribs on its corners, a collar, small windows and a ring of arches at its head
  const y2 = s.s1 - 5.4 * q; ring([[s.sh, s.e1 - 0.6], [s.sh + 0.3, s.e1 + 0.2], [s.sh + 0.3, s.e1 + 1.0], [s.sh, s.e1 + 1.2], [s.sh, y2 - 0.6], [s.sh + 0.28, y2 - 0.4], [s.sh + 0.28, y2], [s.sh, y2 + 0.2], [s.sh, s.s1 - 1.0]], [W, W, W, S, W, W, W, S]);
  sides((i) => { const z = s.sh * ap, w = s.sh * 0.383; kit.box('trim', w - 0.09 * q, w + 0.09 * q, s.e1 + 1.2, y2 - 0.6, z - 0.2, z + 0.1, W, 'bdt'); for (let j = 1; j < 9; j++) { const y = s.e1 + 1.2 + (y2 - s.e1 - 1.8) * j / 9; kit.quad('trim', [-w, y, z + 0.015], [w, y, z + 0.015], [w, y + 0.07 * q, z + 0.015], [-w, y + 0.07 * q, z + 0.015], '#b9aa90'); }
    if (i % 2 === 0) kit.plate('trim', arch(0.75 * q, y2 - 4.2 * q, y2 - 2.6 * q, y2 - 1.9 * q, 4), z + 0.03, TRI);
    kit.plate('trim', arch(1.45 * q, y2 + 0.6 * q, y2 + 2.4 * q, y2 + 3.3 * q, 5), z + 0.03, D); kit.plate('trim', arch(0.8 * q, y2 + 0.8 * q, y2 + 2.1 * q, y2 + 2.7 * q, 4), z + 0.05, TRI); });
  ring([[s.sh, s.s1 - 1.0], [s.sh + 0.2, s.s1 - 0.8], [s.sh + 0.1, s.s1 - 0.6], [s.R2 * 0.98, s.s1 + 1.3 * q], [s.R2 + 0.12, s.s1 + 1.45 * q], [s.R2 + 0.12, s.s1 + 1.7 * q], [s.R2, s.s1 + 1.75 * q], [s.R2, s.s1 + 2.5 * q], [s.c2, s.s1 + 2.5 * q]], [W, W, W, W, W, W, D, W]);
  flare(s.s1 - 0.6, s.s1 + 1.3 * q, s.sh + 0.1, s.R2 * 0.98, 4);
  gallery(s.s1 + 2.5 * q, s.p2, s.R2, s.f0, s.f1, s.E2, s.c2, 'green');
  // drum, bulb and the gilded finial
  const L = s.tip - s.f1, y = (t) => s.f1 + L * t, d = s.d;
  kit.turn('trim', [[d * 1.15, y(-0.09)], [d * 1.15, y(0.02)], [d * 0.92, y(0.06)], [d * 0.8, y(0.12)], [d * 0.74, y(0.2)], [d * 0.98, y(0.23)], [d * 1.0, y(0.25)], [d * 0.95, y(0.27)], [d * 0.98, y(0.33)], [d * 0.92, y(0.39)], [d * 0.7, y(0.45)], [d * 0.4, y(0.5)], [d * 0.18, y(0.54)], [d * 0.1, y(0.57)]], 16, { flat: false, col: W });
  kit.turn('gold', [[d * 0.1, y(0.55)], [d * 0.2, y(0.57)], [d * 0.1, y(0.6)], [d * 0.07, y(0.62)], [d * 0.07, y(0.86)]], 8, { flat: false });
  for (const [t, r] of [[0.65, 0.2], [0.72, 0.15], [0.78, 0.11]]) kit.geo('gold', new SphereGeometry(d * r, 8, 6), '#fff', 0, y(t), 0);
  kit.geo('gold', new TorusGeometry(L * 0.058, L * 0.013, 5, 16, Math.PI * 1.55).rotateZ(Math.PI * 0.725), '#fff', 0, y(0.928), 0);
}

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const M = siteMats(ctx); yield;
  const G = new Group(); yield; G.name = 'minarets'; yield;
  // the green of the upper galleries' glazing: grey-green by day, glowing green-white at night
  const green = new MeshStandardMaterial({ color: 0x5f8a72, roughness: 0.35, metalness: 0.2, envMap: M.env.day, emissive: new Color(0.25, 1.0, 0.5), emissiveIntensity: 0 }); yield;
  M.envMats.push(green); yield; G.userData.green = green; yield;
  const mats = { ...gateMaterials(M), green }; yield;
  for (const [stage, list, name] of [[A, LOW, 'minaret'], [B, HIGH, 'minaret-high']]) {
    const k = new Kit(); minaret(k, stage);
    k.into(G, mats, { name, list: list.map(([x, z, a]) => { const t = a * Math.PI / 180; return onWall(x, z, Math.sin(t), Math.cos(t)); }) });
   yield; } yield;
  if (ctx !== M) G.userData.applyColors = (col, night) => { green.emissiveIntensity = 1.4 * night; };
  return hookNight(G, ctx);
}
