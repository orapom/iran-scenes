// The ten columns of the great hall on the plain, 105 m south of the terrace's south-western corner (south-houses-plan.js, GREAT). The base is its own, unlike any on the terrace (Sami 1960, p. 226: M) and was measured in 1840 (Flandin and Coste,
// pl. 168: M): a bell 1.00 m high on a ring of 10 cm, 1.95 m across the foot, 1.22 m the seat; 28 long leaves hollowed to a V, round at the foot, their points over the shoulder, between them small leaves in three nested Vs. Capitals: double LIONS, of one
// a breast, jaw and tongue lay there; the southern portico's two with a human head on a beast's body like the Tripylon's (Sami p. 226: M). One fluted column stood whole until about 1805. Ours: the lions without horns (none told of); the ring over the
// bell, the flutes' number, the height of 13.4 m to the beams (by the Hadish's proportions; "about, or near, the height of the Apadana" in Tajvidi's opinion, p. 65). Today: slabs of 3 m, on some the broken foot of the bell, a few fragments.
import { Float32BufferAttribute, InstancedMesh, Mesh, Object3D } from 'three';
import { SB, rnd, vn } from './tachara-geo.js';
import { SOUTH } from './edge-light.js';
import { put } from './mudworks.js';
import { sculpt } from './gate-sculpt.js';
import { griffinUnit, UNIT_BOUNDS, SADDLE } from './apadana-capital.js';
import { manBullUnit, MAN_BOUNDS } from './manbull-capital.js';
import { GREAT } from './south-houses-plan.js';

const UNIT = 1.05, FOOT = GREAT.h - SADDLE * UNIT, LEAVES = 28, T = Math.PI * 2;
const PROFILE = [[0.1, 0.965], [0.14, 0.93], [0.18, 0.9], [0.295, 0.843], [0.49, 0.805], [0.67, 0.782], [0.786, 0.77], [0.84, 0.76], [0.91, 0.728], [0.965, 0.674], [1, 0.611]];
const radius = (y) => { for (let i = 1; i < PROFILE.length; i++) if (y <= PROFILE[i][0]) { const [a, r] = PROFILE[i - 1], [b, q] = PROFILE[i]; return r + (q - r) * Math.max(0, (y - a) / (b - a)); } return 0.611; };
// the bell's surface: leaf by leaf, w -1..1 across one
export function bell(y, a) {
  if (y < 0.1) return 0.975; const q = a / T * LEAVES, w = Math.abs(2 * (q - Math.floor(q)) - 1), R = radius(y), end = 0.105 + 0.075 * (1 - Math.sqrt(Math.max(0, 1 - w * w))), wide = y < 0.786 ? 1 : Math.max(0, 1 - (y - 0.786) / 0.175);
  if (y < end) return R - 0.022; if (w > wide) { const u = Math.min(3, (w - wide) / 0.16); return R - 0.012 + 0.012 * (1 - Math.abs(2 * (u - Math.floor(u)) - 1)) * (y < 0.975 ? 1 : 0); }
  const deep = 0.03 + 0.03 * Math.min(1, Math.max(0, (y - 0.4) / 0.4)), fade = Math.min(1, (y - end) * 14) * Math.min(1, Math.max(0, (0.965 - y) * 9)); return R - deep * fade * (1 - w / Math.max(0.05, wide)) * wide;
}
// h: the height left standing (today), else the whole column up to the beasts' foot; metres
export function columnGeo({ h = 99, whole = true, seed = 1 } = {}) {
  const b = new SB(), S = LEAVES * 8, am = Math.min(0.2, h * 0.28), H = Math.min(h, FOOT), rag = (a) => (whole ? 0 : am * vn(Math.cos(a) * 1.4 + seed, Math.sin(a) * 1.4, 2)), wear = whole ? 0 : 1;
  const turn = (y0, y1, R, seg, n, id, up = 0) => b.grid((s, t) => { const a = -s * T, y = y0 + (Math.min(y1, H - rag(a)) - y0) * t, r = R(Math.min(y, H), a) - wear * 0.05 * Math.max(0, vn(Math.cos(a) * 3 + seed, y * 4, Math.sin(a) * 3) - 0.6); return [Math.cos(a) * r, y, Math.sin(a) * r]; }, seg, n, [0, up, 0], id, wear * 0.7);
  turn(0, 0.1, () => 0.975, 56, 1, 0.4); b.grid((s, t) => { const a = -s * T, r = 0.975 - 0.05 * t; return [Math.cos(a) * r, Math.min(0.1, H), Math.sin(a) * r]; }, 56, 1, [0, 1, 0], 0.4, wear * 0.7); turn(0.1, 1, bell, S, whole ? 34 : Math.max(4, Math.round(H * 34)), 0.4);
  if (H > 1.05) { turn(0.99, 1.24, (y) => { const t = (y - 0.99) / 0.25; return t < 0.02 ? 0.55 : t < 0.8 ? 0.6 + 0.085 * Math.sin(Math.min(1, t / 0.8) * Math.PI) ** 0.7 : 0.6; }, 56, 8, 0.55);
    const FL = 40, fl = (y, a) => { const r = 0.57 - 0.055 * (y - 1.2) / (FOOT - 1.2), q = 2 * ((((a / T * FL) % 1) + 1) % 1) - 1; return r - 0.034 * Math.sqrt(Math.max(0, 1 - q * q)) * Math.max(0, Math.min(1, (y - 1.24) * 6)) * Math.min(1, (FOOT - y) * 6 + 0.05); }; for (const [a, c, n] of [[1.2, 1.44, 2], [1.44, FOOT - 0.18, 2], [FOOT - 0.18, FOOT, 2]]) turn(a, c, fl, FL * 4, n, 0.45); }
  if (!whole) for (let i = 0; i < 56; i++) { const a = -i / 56 * T, c = -(i + 1) / 56 * T, y = H - am * 0.45, P = (q, k) => { const r = bell(H - rag(q), q) * k; return [Math.cos(q) * r, H - rag(q) * k - am * 0.45 * (1 - k) + 0.04 * (vn(Math.cos(q) * k * 4 + seed, 1, Math.sin(q) * k * 4) - 0.5) * (k < 1 ? 1 : 0), Math.sin(q) * r]; }; b.q(P(a, 1), P(c, 1), P(c, 0.5), P(a, 0.5), [0, 1, 0], 0.5, 1.6); b.q(P(a, 0.5), P(c, 0.5), [0, y, 0], [0, y, 0], [0, 1, 0], 0.5, 1.6); }
  return b.build();
}
export function greatColumns(site, C, Y) {
  const st = new SB(), r = rnd(16.4), mat = SOUTH.stone({ fresh: C, coat: true, seed: 4.6, tint: [1.08, 1.04, 0.98] }), o = new Object3D(), out = [];
  const slab = (x, z, y) => { const a = 1.45 + 0.12 * r(), b = 1.4 + 0.15 * r(); C ? st.box(x - a, x + a, y - 0.25, y + 0.05, z - b, z + b, { id: r(), skip: '-y' }) : st.rock(x - a, x + a, y - 0.25, y + 0.1 + 0.05 * r(), z - b, z + b, { id: r(), fin: 0.6, amp: 0.05, wear: 0.06, step: 0.4, seed: x + z }); };
  if (C) { const { lions, lionsW, men } = GREAT, all = [...lions, ...lionsW, ...men]; for (const [x, z] of all) { slab(x, z, Y(x, z)); out.push([x, z, GREAT.h, 0.95]); }
    // the beasts look out across the beam that lies between their necks: north and south, on the western porch east and west
    const inst = (geo, L, dy, s, name) => { const m = new InstancedMesh(geo, mat, L.length); L.forEach(([x, z], i) => { o.position.set(x, Y(x, z) + 0.04 + dy, z); o.rotation.y = s !== 1 && !lionsW.includes(L[i]) ? Math.PI / 2 : 0; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.computeBoundingSphere(); m.castShadow = true; SOUTH.casts(m); SOUTH.hook(m); m.userData.noCollide = true; site.add(m); return m; };
    inst(columnGeo(), all, 0, 1, 'south-great-shafts'); const beasts = (prims, bounds, L, name) => sculpt({ prims, cell: 0.055, bounds, noise: 0 }).then((geo) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) s[i * 2] = 0.4; geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); inst(geo, L, FOOT - 0.04, UNIT, name); });
    site.userData.ready = Promise.all([beasts(griffinUnit(false), UNIT_BOUNDS, [...lions, ...lionsW], 'south-great-lions'), beasts(manBullUnit(), MAN_BOUNDS, men, 'south-great-manbulls')]);
  } else { GREAT.today.forEach(([x, z, h], i) => { const y = Y(x, z); slab(x, z, y); out.push([x, z, h ? h * 1.8 : 0.1, 1.0]); if (!h) return; const m = new Mesh(columnGeo({ h: h * 1.8, whole: false, seed: i * 2.1 + 3 }), mat); m.position.set(x, y + 0.1, z); m.rotation.y = i * 1.9; m.name = 'south-great-base'; SOUTH.casts(m); SOUTH.hook(m); m.userData.noCollide = true; site.add(m); });
    GREAT.drums.forEach(([x, z], i) => { const a = 0.45 + 0.35 * r(), y = Y(x, z); st.rock(x - a, x + a, y - 0.12, y + 0.35 + 0.4 * r(), z - a * 0.8, z + a * 0.8, { id: r(), fin: 1.1, amp: 0.14, wear: 0.1, step: 0.25, seed: i * 3.3 }); }); }
  put(site, SOUTH, st, mat, 'south-great-slabs', { noCollide: true }); return out;
}
export const meta = {
  id: 'persepolis-site/south-great-hall', name: { fa: 'ستون‌های تالار بزرگ دشت', en: 'The columns of the great hall on the plain' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 26, d: 45, h: 15 }, sources: ['places/persepolis-site/NOTES.md#from-the-library'], budget: { tris: 700000 },
};
export async function build(ctx = {}) { const { Group } = await import('three'), g = new Group(), q = new Group(); greatColumns(q, ctx.era !== 'today', () => 0); q.position.set(72.8, 0, -451.8); g.add(q); await q.userData.ready; return g; }
