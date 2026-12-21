// Pilgrims in the courtyard, from the shared people library (src/lib/people.js), kept small and far from the camera
// as the brief asks, in the mix the photos show (c2, c5, c8, itto day): women in black chadors (about one in five in
// the white prayer chador printed with small flowers), men in dark coats and jackets or light shirts, children beside
// them; most walk or stand in loose groups at different depths, some sit on the prayer carpets, a few bow in prayer.
// The layout (who stands where) is the scene's own; the people themselves are the library's. Nobody stands within
// 20 m of the camera.
import { rng } from '../../tex.js';
import { makePeople } from '../../lib/people.js';
import { SAQQA } from './saqqa.js';
import { CAM, shared } from './context.js';
import { carpetRows } from './carpets.js';

export const meta = {
  id: 'imam-reza-shrine/visitors', name: { fa: 'زائران صحن', en: 'Pilgrims in the courtyard' },
  kind: 'person', place: 'imam-reza-shrine', made: 'code',
  size: { w: 94, d: 27, h: 1.8 },
  sources: ['places/imam-reza-shrine/NOTES.md#floor-people-birds', 'reference photos c2, c5, c8, itto day (SOURCES.md)'],
  budget: { tris: 150000 },
};

// where everyone is: [{ x, z, pose, kind, ry, s, white, prayer }]
export function layout(camZ = CAM.pos.z, carpets = carpetRows()) {
  const r = rng(2024), R = (a, b) => a + r() * (b - a);
  const list = [];
  const onCarpet = (x, z) => carpets.some((c) => Math.abs(x - c.x) < c.w / 2 && Math.abs(z - c.z) < c.l / 2);
  const add = (x, z, pose) => {
    if (z > camZ - 20) return;
    if (Math.hypot(x - SAQQA.x, z - SAQQA.z) < SAQQA.R + 1.4) return;
    const kind = r() < 0.07 ? 'child' : r() < 0.7 ? 'woman' : 'man';   // c2: ~60% black chador, ~15% white, ~25% men
    list.push({ x, z, pose, kind, w: R(0.9, 1.12), h: R(0.93, 1.07), ry: pose === 'walk' ? (r() < 0.5 ? R(-0.6, 0.6) : R(2.5, 3.8)) + (r() < 0.3 ? 1.57 : 0) : R(0, 6.28), s: kind === 'child' ? R(0.55, 0.7) : R(0.94, 1.06) });
  };
  const group = (x, z, n, rad, pose) => { for (let i = 0; i < n; i++) { const t = R(0, 6.28), d = R(0.3, rad); add(x + Math.cos(t) * d, z + Math.sin(t) * d, typeof pose === 'function' ? pose() : pose); } };
  const mixed = () => (r() < 0.62 ? 'walk' : 'stand');
  // the crowd before the iwan, thinning out toward the courtyard
  for (let i = 0; i < 46; i++) add(R(-7, 7), 1.6 + Math.pow(r(), 1.6) * 10, mixed());
  // small groups and walkers along the arcade, at different depths
  for (let i = 0; i < 10; i++) group(R(-46, 46), R(1.2, 6), 2 + Math.floor(r() * 4), 1.4, mixed);
  for (let i = 0; i < 26; i++) add(R(-48, 48), R(0.8, 3.5), mixed());
  // walkers crossing the open courtyard
  for (let i = 0; i < 24; i++) add(R(-36, 34), R(6, 36), 'walk');
  // round the Saqqakhaneh, drinking and waiting
  for (let i = 0; i < 22; i++) { const t = R(0, 6.28), d = R(SAQQA.R + 1.5, SAQQA.R + 5); add(SAQQA.x + Math.cos(t) * d, SAQQA.z + Math.sin(t) * d, mixed()); }
  // on the carpets: sitting, kneeling, a few bowed in prayer
  for (const c of carpets) {
    const n = Math.round(c.w * c.l / 9);
    for (let i = 0; i < n; i++) { const x = c.x + R(-c.w / 2 + 0.4, c.w / 2 - 0.4), z = c.z + R(-c.l / 2 + 0.4, c.l / 2 - 0.4); add(x, z, r() < 0.04 ? 'pray' : 'sit'); }
  }
  for (const p of list) if (p.pose === 'walk' || p.pose === 'stand') { if (onCarpet(p.x, p.z) && r() < 0.5) p.pose = 'sit'; }
  // a row standing in prayer on the carpet nearest the iwan, shoulder to shoulder, facing the shrine
  { const c = carpets.slice().sort((a, b) => a.z - b.z)[0]; if (c) for (let x = c.x - c.w / 2 + 0.5; x < c.x + c.w / 2 - 0.5; x += R(0.62, 0.8)) if (r() < 0.75) { const n = list.length; add(x, c.z - c.l / 2 + 0.6, 'stand'); if (list.length > n) list[n].prayer = true; } }
  // children walking beside their mothers, holding a hand
  for (const p of list.slice()) if (p.pose === 'walk' && p.kind === 'woman' && r() < 0.18) { const n = list.length; add(p.x + Math.cos(p.ry) * 0.45, p.z - Math.sin(p.ry) * 0.45, 'walk'); if (list.length > n) { list[n].kind = 'child'; list[n].s = R(0.55, 0.68); list[n].ry = p.ry; } }
  for (const p of list) if (p.pose === 'pray' || p.pose === 'sit' || p.prayer) p.ry = Math.PI + R(-0.25, 0.25);   // facing the shrine
  return list;
}

const POSE = { walk: 'walk', stand: 'stand', sit: 'sitCross', pray: 'sujud' };
export function build(ctx) {
  const S = shared(ctx);
  const list = layout();
  const r = rng(77);
  const shirts = ['shirt', 'jacket', 'jacket', 'robe'];
  const points = list.map((p) => {
    const kind = p.kind;
    const outfit = kind === 'woman' ? (r() < 0.2 ? 'chadorWhite' : 'chador') : kind === 'child' ? (r() < 0.5 ? 'boy' : 'girlScarf') : shirts[Math.floor(r() * shirts.length)];
    const pose = p.prayer ? 'prayStand' : kind === 'child' && p.pose !== 'walk' ? 'stand' : POSE[p.pose];
    return { x: p.x, y: 0, z: p.z, rot: p.ry, pose, outfit };
  });
  const crowd = makePeople({ points, palette: 'shrine', seed: 2024, move: false, still: ctx.STILL, camera: CAM.pos, lod: { near: 12, far: 40 } });
  const G = crowd.group; G.name = meta.id;
  G.userData.update = (t, dt, camera) => crowd.update(t, dt, camera);
  // by night the lit paving and the gold give the figures a warm fill in their own colours (c5), as before
  G.userData.applyColors = (col, night) => { const k = S.night(night); crowd.applyColors(col, night); crowd.setFill(0.55 * k, 0.47 * k, 0.38 * k); };
  G.userData.stats = () => crowd.stats();
  return G;
}
