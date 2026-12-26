// Spring grass and small yellow flowers between the harem's clay footings (photograph treasury/cm/18, taken in spring; the satellite and later-season photographs show the same rooms bare and straw-coloured): blades in
// tufts, thick in drifts and along the walls' feet, thin where people walk; in the Treasury's trodden rooms only stray tufts at the walls. Real blades near the eye, the green of the soil (treasury-stone.js) beyond.
import { BufferGeometry, Color, Float32BufferAttribute, Group, LOD, Mesh } from 'three';
import { H_ROOMS, MUSEUM, T_AT, T_ROOMS, floorY } from './treasury-plan.js';
import { rnd, vn } from './tachara-geo.js';
import { lit, hook } from './treasury-stone.js';
import { whole } from './slices.js';
import { taPlain } from './tachara-ground.js';

const GREEN = [0x7f9143, 0x93a04e, 0x6d8238, 0xaaa262], TONE = new Map(), tone = (c) => { let t = TONE.get(c); if (!t) TONE.set(c, t = new Color().setHex(c)); return t; };
// one tuft into L: n blades h high round (x, y, z); flowers: heads on stems
export function tuft(L, r, x, y, z, h, n, flower) {
  const put = (p, c, k) => { const t = tone(c); L.p.push(p[0], p[1], p[2]); L.n.push(0, 1, 0); L.c.push(t.r * k, t.g * k, t.b * k); };
  for (let i = 0; i < n; i++) { const a = r() * 6.283, q = r() * 0.26, bx = x + Math.cos(a) * q, bz = z + Math.sin(a) * q, t = r() * 6.283, w = 0.0028 + r() * 0.0032, hh = h * (0.5 + 0.7 * r()), lean = hh * (0.15 + 0.55 * r()), dx = Math.cos(t), dz = Math.sin(t), g = GREEN[Math.floor(r() * 3.35)], k = 0.8 + r() * 0.4, mx = bx + dx * lean * 0.35, mz = bz + dz * lean * 0.35, my = y + hh * 0.62;
    const A = [bx - dz * w, y - 0.01, bz + dx * w], B = [bx + dz * w, y - 0.01, bz - dx * w], M = [mx - dz * w * 0.8, my, mz + dx * w * 0.8], N = [mx + dz * w * 0.8, my, mz - dx * w * 0.8], T = [bx + dx * lean, y + hh * 0.93, bz + dz * lean];
    put(A, g, 0.45 * k); put(B, g, 0.45 * k); put(N, g, k); put(A, g, 0.45 * k); put(N, g, k); put(M, g, k); put(M, g, k); put(N, g, k); put(T, g, 1.35 * k); }
  if (flower) for (let i = 0; i < 4; i++) { const a = r() * 6.283, q = r() * 0.15, bx = x + Math.cos(a) * q, bz = z + Math.sin(a) * q, hh = h * (0.95 + 0.5 * r()), s = 0.011 + r() * 0.008, Y = y + hh, w = 0.0025; for (const P of [[bx - w, y, bz], [bx + w, y, bz], [bx, Y, bz]]) put(P, 0x5e7030, 0.9); for (let k = 0; k < 3; k++) { const t = a + k * 1.047, dx = Math.cos(t) * s, dz = Math.sin(t) * s, e = (k - 1) * 0.006; put([bx - dx, Y + e, bz - dz], 0xd8b818, 1); put([bx + dx, Y + e, bz + dz], 0xe8cc28, 1.1); put([bx - dz * 0.9, Y + s * 0.9, bz + dx * 0.9], 0xe8cc28, 1.1); } }
}
export const treasuryGrass = whole(function* (g, era = 'today', { rooms = null, near = 34 } = {}) {
  if (era !== 'today') return; const r = rnd(7.1), cells = new Map(), S = 16;
  const field = function* (R, dense) { yield; const area = (R[1] - R[0]) * (R[3] - R[2]), n = Math.round(area * dense); for (let i = 0; i < n; i++) { const x = R[0] + 0.05 + r() * (R[1] - R[0] - 0.1), z = R[2] + 0.05 + r() * (R[3] - R[2] - 0.1), wall = Math.min(x - R[0], R[1] - x, z - R[2], R[3] - z), k = vn(x * 0.32, z * 0.32, 5) * 0.7 + vn(x * 1.4, z * 1.4, 2) * 0.3 + 0.32 * Math.exp(-wall * 3.2); if (k < (dense > 2 ? 0.42 : 0.68)) continue;
    const key = Math.floor(x / S) + ',' + Math.floor(z / S); if (!cells.has(key)) cells.set(key, { p: [], n: [], c: [], x: (Math.floor(x / S) + 0.5) * S, z: (Math.floor(z / S) + 0.5) * S, y: floorY(x, z) }); tuft(cells.get(key), r, x, floorY(x, z) + (R[1] < 129.5 && R[2] > 299 ? 0.09 : 0.02), z, 0.07 + 0.13 * k * (0.6 + 0.6 * r()), 9 + Math.floor(k * 11), dense > 2 && vn(x * 0.5 + 9, z * 0.5, 1) > 0.4 && r() < 0.6); } };
  if (rooms) for (const q of rooms) yield* field(q, 14); else { for (const q of H_ROOMS) { if (q[0] > MUSEUM[0] - 1 && q[2] > MUSEUM[2] - 1) continue; const thin = Math.min(q[1] - q[0], q[3] - q[2]); yield* field(q, thin < 3.6 && Math.max(q[1] - q[0], q[3] - q[2]) > 12 ? 6 : 12); } for (const q of T_ROOMS) yield* field([q[0] + T_AT[0], q[1] + T_AT[0], q[2] + T_AT[1], q[3] + T_AT[1]], 1.1); }
  const base = taPlain(0xffffff, 0.9); base.vertexColors = true; base.side = 2; const m = lit(base, {}, 'today');
  for (const q of cells.values()) { yield; const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(q.p.map((v, i) => v - (i % 3 === 0 ? q.x : i % 3 === 1 ? q.y : q.z)), 3)); b.setAttribute('normal', new Float32BufferAttribute(q.n, 3)); b.setAttribute('color', new Float32BufferAttribute(q.c, 3)); const o = new Mesh(b, m), lod = new LOD(); o.name = 'treasury-grass'; o.userData.noCollide = true; hook(o); lod.position.set(q.x, q.y, q.z); lod.addLevel(o, 0); lod.addLevel(new Group(), near); g.add(lod); }
});
export const meta = {
  id: 'persepolis-site/treasury-grass', name: { fa: 'سبزه و گل زرد میان پی‌ها', en: 'Spring grass and flowers between the footings' }, kind: 'plant', place: 'persepolis-site', made: 'code',
  size: { w: 4, d: 4, h: 0.3 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-harem-again-23-december-2026'], budget: { tris: 90000 },
};
export function build() { const g = new Group(); treasuryGrass(g, 'today', { rooms: [[-2, 2, -2, 2]], near: 1e4 }); return g; }
