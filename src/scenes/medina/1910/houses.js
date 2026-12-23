// The town inside the wall and its suburbs: blocks of different size and direction with bent lanes between them, houses back to back in each,
// a yard left open here and there; the makes are house-kinds.js. No plan of these quarters is known: that houses stood there, their
// kind and height is documented, the lanes, blocks and every single house are a GUESS (kept: two or three streets the texts name).
import { InstancedMesh, Group, Object3D } from 'three';
import { TOWN, TOWN_GATE, SUBURBS, WAYS, WALL, within, lineDist } from './plan.js';
import { shared } from './materials.js';
import { HOUSES, house } from './house-kinds.js';
import { whole } from '../slices.js';
import { rng } from '../../../tex.js';
export const meta = {
  id: 'baqi/old-houses', name: { fa: 'خانه‌های شهر در حدود ۱۹۱۰', en: 'The town about 1910' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 1210, d: 680, h: 18 },
  sources: ['src/scenes/medina/PLAN-1910.md#2-the-town-between-the-mosque-and-al-baqi'], budget: { tris: 420000 },
};
const STREETS = [[2.6, [[50, -60], [82, -57], [118, -44], [160, -38], [214, -27]]], [1.9, [[46, -14], [84, -2], [128, 8], [170, 0], [208, 6]]], [1.8, [[-44, -31], [-120, -28], [-190, -52], [-250, -60], [-392, -90]]], [1.7, [[4, -166], [10, -205], [-8, -250], [-40, -340]]], [1.6, [[10, -14], [24, 30], [14, 84], [16, 170]]]];
const SIGHT = [[346, 19], [38, -36]];   // from the opening view to the Green Dome and the main minaret: only low houses here, a choice of ours among guesses
export function build(ctx) { return whole(steps(ctx)); }
export function* steps(ctx, part = 'town') {
  const r = rng(47), N = HOUSES.length, near = HOUSES.map(() => []), inner = HOUSES.map(() => []), far = [0, 1, 2, 3, 4, 5].map(() => HOUSES.map(() => [])), o = new Object3D(), G = new Group(), back = []; G.userData.yards = [];
  // where a house may stand: inside a region, clear of its edge, the streets, the roads, the cemetery and the mosque
  const clear = (P, ring, m, x, z, h) => within(P, x, z) && lineDist(x, z, ring) > m + h && Math.hypot(x - TOWN_GATE.x, z - TOWN_GATE.z) > 13 && STREETS.every(([w, l]) => lineDist(x, z, l) > w + h) && WAYS.every(([w, l]) => lineDist(x, z, l) > w + h + 1) && !(x > -52 && x < 58 && z > -170 && z < -14) && (x < 230 || (!within(WALL, x, z) && lineDist(x, z, WALL) > h + 5));
  function* fill(P, pitch, m, kinds, town, at = 0) {
    const xs = P.map((p) => p[0]), zs = P.map((p) => p[1]), S = [], ring = [...P, P[0]]; for (let x = Math.min(...xs); x < Math.max(...xs) + pitch; x += pitch) for (let z = Math.min(...zs); z < Math.max(...zs) + pitch; z += pitch) S.push([x + (r() - 0.5) * pitch * 0.85, z + (r() - 0.5) * pitch * 0.85, (r() - 0.5) * 1.5]);
    let n = 0; for (const s of S) { if (++n % 14 === 0) yield; const by = S.filter((t) => t !== s && Math.hypot(t[0] - s[0], t[1] - s[1]) < pitch * 2.6), c = Math.cos(s[2]), q = Math.sin(s[2]); let v = -pitch;
      const mine = (x, z, g) => by.every((t) => { const l = Math.hypot(t[0] - s[0], t[1] - s[1]); return ((x - t[0]) ** 2 + (z - t[1]) ** 2 - (x - s[0]) ** 2 - (z - s[1]) ** 2) / (2 * l) > g; });
      for (let k = 0; v < pitch; k++) { const D = 7.5 + r() * 3.5; for (let u = -pitch + r() * 5; u < pitch;) { let i = kinds[Math.floor(r() * kinds.length)], set = false, low = 1.2; { const x = s[0] + u * c + v * q, z = s[1] - u * q + v * c; if (!within(P, x, z) && !within(P, x + 8 * c, z - 8 * q)) { u += 4; continue; } if (town && x > 60 && lineDist(x, z, SIGHT) < 30) { i = [0, 2, 6, 8][i % 4]; low = 0.96; } } const [w, d] = HOUSES[i];
        for (const f of [0.95 + r() * 0.25, 0.72]) { const sx = f, W = w * sx, cu = u + W / 2, cv = v + D / 2, x = s[0] + cu * c + cv * q, z = s[1] - cu * q + cv * c, h = Math.max(W, D) / 2;
          if (!mine(x, z, 2) || ![[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([a, b]) => mine(s[0] + (cu + a * W / 2) * c + (cv + b * D / 2) * q, s[1] - (cu + a * W / 2) * q + (cv + b * D / 2) * c, town ? 0.85 : 1.6)) || !clear(P, ring, m, x, z, h * 0.86)) continue;
          set = true; u += W + (r() < 0.1 ? 1.6 : 0.03); if (r() < (town ? 0.07 : 0.24)) { G.userData.yards.push([x, z]); break; }
          const A = town && ((x > 100 && z > -190) || (x > -84 && x < 92 && z > -200 && z < 24)), l = A ? (x > 100 ? near : inner) : far[town ? (x < -95 ? 0 : 1) + (z < -85 ? 0 : 2) : at]; l[i].push([x, z, s[2] + (k % 2 ? Math.PI : 0), sx, Math.min(low, 0.84 + r() * 0.36), D / d]); break; }
        if (!set) u += 1.5; } v += D + 0.04; } }
  }
  if (part === 'town') yield* fill(TOWN, 41, 3.2, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 3, 8, 10, 12], true); else for (let i = 0; i < 2; i++) yield* fill(SUBURBS[i], 46, 2, [11, 12, 11, 12, 2, 6], false, 4 + i);
  G.userData.count = [near, inner, ...far].map((l) => l.reduce((s, q) => s + q.length, 0));
  for (const [fine, set] of [[true, near], [true, inner], ...far.map((l) => [false, l])]) for (let i = 0; i < N; i++) { const list = set[i]; if (i % 4 === 0) yield; if (!list.length) continue; const m = new InstancedMesh(G.userData[`g${i}${fine}`] ??= house(HOUSES[i], i, fine), shared(ctx).build, list.length); list.forEach(([x, z, a, sx, sy, sz], j) => { o.position.set(x, 0, z); o.rotation.y = a; o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(j, o.matrix); }); m.computeBoundingSphere(); m.receiveShadow = m.castShadow = fine; m.userData.noCollide = !fine; G.add(m); if (set !== near && set !== far[5]) back.push(m); }
  // from the ground outside the wall only the rows behind it are seen over it
  if (back.length) G.userData.update = (t, dt, cam) => { const on = cam.position.y > 9 || cam.position.x < 222 || cam.position.x > 500; if (back[0].visible !== on) for (const m of back) m.visible = on; };
  return G;
}
export function* suburbs(ctx) { return yield* steps(ctx, 'suburbs'); }
