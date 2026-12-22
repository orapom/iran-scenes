// One courtyard, whole: its arcaded sides, iwans, paving, pools, sunken wells, water pavilion, carpets and lamp posts,
// all read from plan.js. userData: ground (walked on), solids (walls), posts (discs), for explore mode.
import { CylinderGeometry, Group, Mesh } from 'three';
import { mats } from './mats.js';
import { bins, box, compact, floorPlane, plate, side } from './geo.js';
import { range } from './range.js';
import { razaviRange } from './razavi-range.js';
import { iwan } from './iwan.js';
import { lamps } from './lamp-standard.js';
import { fountain } from './fountain.js';
import { strings } from './light-strings.js';
import { kiosk } from './kiosk.js';
import { kioskJomhouri } from './kiosk-jomhouri.js';
import { CARPETS, courtOf, KIOSKS, POOLS } from '../plan.js';
export const meta = {
  id: 'imam-reza-shrine/courtyard', name: { fa: 'صحن', en: 'Courtyard' }, kind: 'building', place: 'imam-reza-shrine', made: 'code',
  size: { w: 88, d: 52, h: 28 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#courtyards'], budget: { tris: 200000 },
};
const TALL = { jomhouri: 8.6, quds: 8.6, razavi: 11, goharshad: 12, kowsar: 10.5, ghadir: 10.5, mojtaba: 10.5 };
export function courtyard(ctx, C, o = {}) {
  const K = mats(ctx), G = new Group(), R = C.rect, H = TALL[C.id] || 12, D = C.depth, walls = new Group(), ground = new Group(); G.name = 'court-' + C.id; ground.name = 'ground-' + C.id;
  for (const k of ['s', 'n', 'e', 'w']) {
    if ((C.skip || []).includes(k)) continue; const T = side(R, k), iw = C.iwans.filter((i) => i.side === k).map((i) => ({ ...i, s: T.s(i.at) })).sort((a, b) => a.s - b.s), segs = []; let s = 0;
    for (const i of iw) { segs.push([s, i.s - i.w / 2 - (i.flank === true ? 4.2 : i.flank || 0)]); s = i.s + i.w / 2 + (i.flank === true ? 4.2 : i.flank || 0); } segs.push([s, T.L]);
    const g = new Group(); g.position.set(T.x, 0, T.z); g.rotation.y = T.rot; { const q = segs.filter(([a, b]) => b - a > 0.05); g.add(...(C.style === 'razavi' ? razaviRange(ctx, { segs: q, H, d: D }) : range(ctx, { segs: q, H, d: D, look: C.style, one: C.storeys === 1 }))); }
    for (const i of iw) { const q = iwan(ctx, i); q.position.x = i.s; g.add(q); if (i.open) { const f = new Mesh(floorPlane(i.s - i.w * 0.32, i.s + i.w * 0.32, -i.d - 0.6, 0.02, 0.012, 1), K.marble); f.receiveShadow = true; const h = new Group(); h.position.copy(g.position); h.rotation.copy(g.rotation); h.add(f); ground.add(h); } } walls.add(g);
  }
  const cb = bins(); for (const [x, sx] of [[R.x0, -1], [R.x1, 1]]) for (const [z, sz] of [[R.z0, -1], [R.z1, 1]]) { const kx = sx < 0 ? 'w' : 'e', kz = sz < 0 ? 's' : 'n'; if ((C.skip || []).some((q) => q === kx || q === kz)) continue; cb.add(K.brick, box(x, x + sx * D, 0, H - 0.45, z, z + sz * D)); } if (!(C.skip || []).length) walls.add(cb.mesh('corners'));
  compact(walls); G.add(walls, ground);
  const solids = [walls], posts = [];
  if (!o.noPaving) { // the paving, with the sunken wells cut out
    const holes = POOLS.filter((p) => p.kind === 'well' && inR(p, R)).map((p) => [[p.x - p.w / 2, p.z - p.d / 2], [p.x + p.w / 2, p.z - p.d / 2], [p.x + p.w / 2, p.z + p.d / 2], [p.x - p.w / 2, p.z + p.d / 2]]), m = K.paving(C.paving), P = m.userData.P || 1;
    const g = plate([[R.x0, -R.z0], [R.x0, -R.z1], [R.x1, -R.z1], [R.x1, -R.z0]].reverse(), holes.map((h) => h.map(([x, z]) => [x, -z])), 0).rotateX(-Math.PI / 2), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - (R.x0 + R.x1) / 2) / P, (p.getZ(i) - (R.z0 + R.z1) / 2) / P);
    const f = new Mesh(g, m); f.receiveShadow = true; ground.add(f);
  }
  const B = bins(), S = bins(), things = [];
  for (const p of POOLS.filter((q) => inR(q, R))) pool(K, B, S, ground, posts, p, things);
  for (const k of KIOSKS.filter((q) => inR(q, R))) (k.gold ? kiosk : kioskJomhouri)(K, S, k);
  for (const [x0, x1, z0, z1] of CARPETS) if (inR({ x: (x0 + x1) / 2, z: (z0 + z1) / 2 }, R) && !(C.id === 'enghelab' && z0 < 30)) if (C.id === 'jomhouri') { const nx = Math.round((x1 - x0) / 3.6), nz = Math.round((z1 - z0) / 2.5); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) B.add(K.medallion, rug(x0 + (x1 - x0) * i / nx + 0.03, x0 + (x1 - x0) * (i + 1) / nx - 0.03, z0 + (z1 - z0) * j / nz + 0.03, z0 + (z1 - z0) * (j + 1) / nz - 0.03)); } else for (let z = z0; z + 1.2 <= z1; z += 1.24) { const g = floorPlane(x0, x1, z, z + 1.2, 0.03, 1), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, [0, 1, 0, 1][i] * Math.round((x1 - x0) / 0.7), i < 2 ? 1 : 0); B.add(K.carpet, g); }
  // lamp posts along the sides of the large courts
  const lp = []; if (R.x1 - R.x0 > 80 && C.id !== 'enghelab') { for (let x = R.x0 + 12; x < R.x1 - 6; x += 24) for (const z of [R.z0 + 9, R.z1 - 9]) if (!POOLS.some((p) => Math.abs(p.x - x) < p.w / 2 + 2 && Math.abs(p.z - z) < p.d / 2 + 2)) lp.push([x, z]); }
  if (lp.length) lamps(K, G, lp, posts, C.id !== 'azadi');
  if (C.id === 'jomhouri' || C.id === 'quds') { const zc = (R.z0 + R.z1) / 2, L = []; for (let i = 0; i <= 12; i++) { const x = R.x0 + (R.x1 - R.x0) * (i + 0.5) / 13; L.push([x, H, R.z1]); } const i = C.iwans.find((q) => q.side === 's'); G.add(strings([i.at, i.h + 1, R.z0], L)); void zc; }
  const bm = B.mesh('flat', { cast: false }), sm = S.mesh('things'); G.add(bm, sm, ...things); solids.push(sm, ...things); for (const m of [...bm.children]) if (m.material !== K.water && m.material !== K.leaf) ground.add(m); G.userData = { ground, solids, posts }; return G;
}
const rug = (a, b, c, d) => { const g = floorPlane(a, b, c, d, 0.03, 1), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, i % 2, i < 2 ? 1 : 0); return g; };
const inR = (p, R) => p.x > R.x0 && p.x < R.x1 && p.z > R.z0 && p.z < R.z1;
function pool(K, B, S, ground, posts, p, F) {
  const { x, z, w, d } = p; if (p.kind === 'fountain') { const f = fountain(K, p); f.position.set(x, 0, z); F.push(f); return; }
  if (p.kind === 'well') { // the sunken court over the lower hall: arcaded sides 6 m down, a broad stair on the north side
    const y = -6, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2; B.add(K.marble, floorPlane(x0, x1, z0, z1, y, 1)); S.add(K.plaster, box(x0 - 0.6, x0, y, 0, z0 - 0.6, z1), box(x1, x1 + 0.6, y, 0, z0 - 0.6, z1), box(x0, x1, y, 0, z0 - 0.6, z0), box(x0, x - 5, y, 0, z1 - 0.3, z1), box(x + 5, x1, y, 0, z1 - 0.3, z1));
    S.add(K.stone, box(x0 - 0.5, x0, 0, 1, z0 - 0.5, z1 + 0.5), box(x1, x1 + 0.5, 0, 1, z0 - 0.5, z1 + 0.5), box(x0, x1, 0, 1, z0 - 0.5, z0), box(x0, x - 5, 0, 1, z1, z1 + 0.5), box(x + 5, x1, 0, 1, z1, z1 + 0.5));
    const n = 36; for (let i = 0; i < n; i++) B.add(K.stone, box(x - 5, x + 5, y, y + (n - i) * 6 / n, z1 - (i + 1) * 0.34, z1 - i * 0.34)); for (const s of [-1, 1]) S.add(K.stone, box(x + s * 5, x + s * 5.3, y, 0.6, z1 - n * 0.34, z1)); return;
  }
  const round = p.kind === 'round', seg = round ? 48 : 4, e = (r, h, y) => { const g = new CylinderGeometry(r, r, h, seg).translate(0, y, 0); if (!round) g.rotateY(Math.PI / 4).scale(Math.SQRT1_2 * 2 * 0.5 * Math.SQRT2, 1, d / w * Math.SQRT1_2 * 2 * 0.5 * Math.SQRT2); return g.translate(x, 0, z); }, R = round ? w / 2 : w / Math.SQRT2;
  S.add(K.stone, e(R, 0.55, 0.275)); if (p.kind === 'pool') S.add(K.water, e(R * 0.93, 0.04, 0.55)); else { S.add(K.leaf, e(R * 0.94, 0.1, 0.56)); S.add(K.stone, e(R * 0.55, 0.3, 0.7)); S.add(K.water, e(R * 0.5, 0.04, 0.85)); }
  S.add(K.stone, new CylinderGeometry(0.25, 0.6, 1.2, 12).translate(x, 1.1, z), new CylinderGeometry(1.1, 0.4, 0.3, 24).translate(x, 1.8, z)); void ground; void posts;
}
export function build(ctx) { const G = courtyard(ctx, courtOf('azadi')); G.name = meta.id; return G; }
