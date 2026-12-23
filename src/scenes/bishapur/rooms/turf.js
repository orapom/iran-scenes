// What grows and lies on the ground of the digs today: a low mat of grass and weeds in patches on the trodden court, thicker by the walls and on
// the rooms' floors, none on the way people walk (b023: from the stepped lane past the columns' N side; b010, f339), and small stones and grit
// off the walls. growth() is asked by the ground's colour too (landscape.js), so that the green in the ground and the blades on it agree.
import { Group, InstancedMesh, Matrix4, Quaternion, Euler, Vector3, Color } from 'three';
import { fbm } from '../site.js';
import { xz } from './plan.js';
import { dugLook } from '../dig.js';
import { tuftGeometry, swayMat } from '../landscape.js';
import { cobble } from './walls.js';
import { plain } from './assemble.js';

export const meta = { id: 'bishapur/rooms-turf', name: { fa: 'سبزه و خرده‌سنگ کف کاوش', en: 'Grass and grit on the floor of the digs' }, kind: 'plant', place: 'bishapur', made: 'code', size: { w: 60, d: 60, h: 0.15 }, sources: ['b023', 'b010', 'f339'], budget: { tris: 420000 } };
// the trodden way: from the ramp past the columns to the stepped lane, and down the S lane
const WAY = [[[930, 300], [960, 430], [930, 520], [980, 620], [1090, 684]], [[930, 520], [780, 540], [700, 620], [715, 760], [745, 900], [860, 985]], [[930, 430], [1200, 300]]].map((L) => L.map((p) => xz(...p)));
export function wayDist(x, z) { let b = 99; for (const P of WAY) for (let k = 1; k < P.length; k++) { const [ax, az] = P[k - 1], dx = P[k][0] - ax, dz = P[k][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return b; }
const cl = (v) => Math.min(1, Math.max(0, v));
// how thick the green stands at (x, z), 0-1; k: dugLook there
export function growth(x, z, k = dugLook(x, z)) {
  const n = fbm(x * 0.21 + 8, z * 0.21 + 3, 3), f = fbm(x * 0.9 + 1, z * 0.9, 2), w = cl((wayDist(x, z) - 0.7 - f * 0.8) / 1.4);
  if (k > 0.5) return cl((n - 0.465 + (f - 0.5) * 0.6 + (1 - k) * 0.35) * 6) * w * cl((Math.hypot(x, z) - 2.6) / 1.5);
  return cl((n - 0.3 + (f - 0.5) * 0.4) * 3.2);
}
export function turf(rnd, ground, stone) {
  const G = new Group(), cells = [[], [], [], []], grit = [[], [], [], []], M = new Matrix4(), q = new Quaternion(), e = new Euler(), P = new Vector3(), S = new Vector3(), c = new Color(), green = new Color(0.33, 0.4, 0.12);
  for (let k = 0; k < 30000; k++) { const x = -30 + rnd() * 62, z = -32 + rnd() * 62, d = Math.hypot(x, z); if (d > 34 || rnd() > 1.15 - d / 45) continue; const l = dugLook(x, z), g = growth(x, z, l); if (rnd() > g * (l > 0 ? 0.62 : 0.5)) continue; cells[(x > 0) * 1 + (z > -2) * 2].push([x, z, 0.7 + g * 0.5 + rnd() * 0.4, l]); }
  for (let k = 0; k < 9000; k++) { const x = -26 + rnd() * 54, z = -28 + rnd() * 54, l = dugLook(x, z); if (l <= 0 || Math.hypot(x, z) < 2.6 || rnd() > (l < 1 ? 0.75 : 0.22) || (rnd() < 0.8 && wayDist(x, z) < 0.8)) continue; grit[(x > 0) * 1 + (z > -2) * 2].push([x, z, 0.025 + Math.pow(rnd(), 3) * (l < 1 ? 0.15 : 0.08)]); }
  const tg = tuftGeometry(rnd, 15, 0.035, 0.125, 0.0055, 0.36), sm = swayMat();
  for (const L of cells) { if (!L.length) continue; const m = new InstancedMesh(tg, sm, L.length); L.forEach(([x, z, s, l], i) => { M.compose(P.set(x, ground(x, z) - 0.012, z), q.setFromEuler(e.set(0, rnd() * 6.3, 0)), S.set(s, s * (l > 0.5 ? 0.75 : 1.15), s)); m.setMatrixAt(i, M); c.setRGB(0.78, 0.66, 0.36).lerp(green, rnd() < 0.72 ? 0.85 : 0.15).multiplyScalar(0.75 + rnd() * 0.4); m.setColorAt(i, c); }); m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'rooms-turf'; m.userData.noCollide = true; G.add(m); }
  const sg = [cobble(21, 0), cobble(22, 0), cobble(23, 0), cobble(24, 0)];
  grit.forEach((L, v) => { if (!L.length) return; const m = new InstancedMesh(sg[v], stone, L.length); L.forEach(([x, z, s], i) => { M.compose(P.set(x, ground(x, z) + s * 0.12, z), q.setFromEuler(e.set((rnd() - 0.5) * 0.6, rnd() * 6.3, (rnd() - 0.5) * 0.6)), S.set(s * 1.3, s * 0.8, s)); m.setMatrixAt(i, M); const t = 0.6 + rnd() * 0.4; m.setColorAt(i, c.setRGB(t, t * 0.88, t * 0.72)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'rooms-grit'; m.userData.noCollide = true; G.add(m); });
  return G;
}
export function build(ctx = {}) { return turf(ctx.rng ? ctx.rng(31) : Math.random, () => 0, ctx.stone || plain()); }
