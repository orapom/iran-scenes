// Pilgrims, from the shared people library (src/lib/people.js, palette 'shrine'): Iraqi and Iranian pilgrims, women
// in black abaya or chador, men in dishdasha and keffiyeh or in shirts and trousers, families, some sitting on the
// carpets of the platform, some praying toward the qibla (bearing 201.8 degrees from Najaf), most walking to and from
// the gold iwan and the gates; a few in the riwaqs. Small, modest figures; no faces up close.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { PALETTES } from '../../lib/people/palettes.js';
import { COURT, PLATFORM, BLOCK, RIWAQ, RAWDA, SIDE } from './plan.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/visitors', name: { fa: 'زائران', en: 'Pilgrims' },
  kind: 'person', place: 'imam-ali-shrine', made: 'code',
  size: { w: 78, d: 83, h: 1.8 },
  sources: ['src/lib/people/README.md', 'reference photos b02, b09, n09 (SOURCES.md)'],
  budget: { tris: 150000 },
};

// the qibla, as a rotation about y in the scene frame (bearing 201.8 deg; facing direction -z is north)
export const QIBLA = Math.PI - (201.8 - 180) * Math.PI / 180;

// people in loose rows across the qibla's line, some places empty
const CLEAR = [[48, 28], [20, 36], [42, 0], [27, 3], [36, 2], [30, 30]];   // spots from which the place is looked at: nobody sits or prays within 7.5 m of them
function rows(x0, x1, z0, z1, seed, fill) {
  const R = rng(seed), out = [], f = [Math.sin(QIBLA), Math.cos(QIBLA)], t = [f[1], -f[0]], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = Math.hypot(x1 - x0, z1 - z0) / 2;
  for (let a = -L; a < L; a += 1.35) for (let b = -L; b < L; b += 0.85) { const x = cx + f[0] * a + t[0] * b + (R() - 0.5) * 0.18, z = cz + f[1] * a + t[1] * b + (R() - 0.5) * 0.18, k = R(); if (x < x0 || x > x1 || z < z0 || z > z1 || CLEAR.some(([a, b]) => Math.hypot(x - a, z - b) < 7.5) || k > fill * (0.35 + 0.65 * Math.max(0, Math.sin(b * 0.55 + a * 0.4 + seed)))) continue; const q = R(); out.push({ x, y: 0, z, rot: QIBLA + (R() - 0.5) * 0.25, pose: q < 0.62 ? 'sitCross' : q < 0.86 ? 'prayStand' : 'sujud'   /* no ruku: from behind it is a trunk without a head */ }); }
  return out;
}

export function build(ctx) {
  const { S } = shared(ctx);
  const C = COURT, P = PLATFORM;
  const ground = (x, z) => (x > P.x0 && x < P.x1 && Math.abs(z) < SIDE.in ? P.h : 0);
  // a08, n13: half of the crowd are men, most in white, cream or pale blue, many in the long dishdasha
  const MIX = { chador: 0.36, chadorWhite: 0.05, manteau: 0.02, thobe: 0.17, shirt: 0.2, jacket: 0.06, robe: 0.05, boy: 0.04, girlScarf: 0.02, girlChador: 0.03 }, COL = PALETTES.shrine.colors, PAL = { ...PALETTES.shrine, mix: MIX, colors: { ...COL, thobe: { ...(PALETTES.haram.colors.thobe || {}), top: ['#f1efe9', '#e6e2d8', '#dfe5ea', '#cfd8e0', '#d8cfbd', '#b9b4aa', '#e9ecee'] }, shirt: { ...COL.shirt, top: [...COL.shirt.top, '#a9c0d6', '#8fa9c4', '#dfe8f0', '#7f97b2'] } } };
  const common = { palette: PAL, lod: { near: 4.5, far: 24 }, still: ctx.STILL, ground, qibla: QIBLA };
  const sets = [
    // the east court, between the platform and the clock gate (kept clear of the gate's mouth, where one starts to walk)
    makePeople({ ...common, seed: 71, count: 90, area: { poly: [[P.x1 + 1.6, C.z0 + 2], [C.x1 - 1.5, C.z0 + 2], [C.x1 - 1.5, -5], [C.x1 - 7, -5], [C.x1 - 7, 5], [C.x1 - 1.5, 5], [C.x1 - 1.5, 21], [P.x1 + 1.6, 21]] }, poses: { walk: 0.55, stand: 0.3, prayStand: 0.15 } }),
    // sitting and praying in rows on the carpets of the south and north courts (a08, n13)
    makePeople({ ...common, seed: 78, points: rows(-20, 27, 24.5, 36, 79, 0.78) }), makePeople({ ...common, seed: 80, points: rows(-20, 27, -36.5, -24.5, 81, 0.78) }),
    // and on the blue carpets either side of the axis
    makePeople({ ...common, seed: 82, points: rows(33.5, 46, -35, -8, 83, 0.5) }), makePeople({ ...common, seed: 84, points: rows(33.5, 42, 7, 22, 85, 0.42) }),
    // the platform: sitting on the carpets, praying, walking to the iwan
    makePeople({ ...common, seed: 72, count: 50, area: { x: [P.x0 + 6.6, P.x1 - 1], z: [-SIDE.in + 1, SIDE.in - 1] }, poses: { sitCross: 0.45, walk: 0.3, stand: 0.15, prayStand: 0.1 } }),
    // the north and south courts
    makePeople({ ...common, seed: 73, count: 45, area: { x: [C.x0 + 2, C.x1 - 2], z: [C.z0 + 2, BLOCK.z0 - 2] } }),
    makePeople({ ...common, seed: 74, count: 45, area: { x: [C.x0 + 2, 11], z: [BLOCK.z1 + 2, C.z1 - 2] } }),
    // the riwaqs
    makePeople({ ...common, seed: 75, count: 26, ground: () => 0, area: { x: [RAWDA.outer + 0.5, RIWAQ.x1 - 0.5], z: [RIWAQ.z0 + 0.6, 3] }, poses: { walk: 0.4, stand: 0.3, sitCross: 0.2, prayStand: 0.1 } }),
  ];
  // round the zarih, and in the north and south riwaqs
  const inside = [sets[sets.length - 1],
    makePeople({ ...common, seed: 76, count: 16, ground: () => 0, area: { x: [-5.8, 2.5], z: [-5.8, -3.6] }, poses: { stand: 0.5, prayStand: 0.35, walk: 0.15 } }),
    makePeople({ ...common, seed: 77, count: 14, ground: () => 0, area: { x: [RIWAQ.x0 + 0.6, RAWDA.outer], z: [RAWDA.outer + 0.5, RIWAQ.z1 - 0.6] }, poses: { walk: 0.4, stand: 0.3, sitCross: 0.3 } })];
  sets.push(inside[1], inside[2]);
  const G = new Group(); G.name = meta.id; G.userData.inside = inside.map((s) => s.group); G.userData.outside = sets.filter((s) => !inside.includes(s)).map((s) => s.group); for (const s of sets) G.add(s.group);
  // those who walk step aside from the visitor (userData.eye, set by the scene)
  G.userData.update = (t, dt, camera) => { const e = G.userData.eye; for (const s of sets) if (s.group.visible) { if (e && e.y < 3.5) for (const r of s.people) if (r.pose === 'walk') { const dx = r.x - e.x, dz = r.z - e.z, d = Math.hypot(dx, dz); if (d < 2.5 && d > 0.01) { const k = Math.min(1, dt * 2) * (2.5 - d) / d; r.x += dx * k; r.z += dz * k; } } s.update(t, dt, camera); } };
  G.userData.applyColors = (col, night) => { const lamp = S.U.uLamp.value; for (const s of sets) { s.applyColors(col, night); s.setFill?.(...(inside.includes(s) ? [0.42, 0.38, 0.32] : [0.46 * lamp, 0.45 * lamp, 0.42 * lamp])); } };
  return G;
}
