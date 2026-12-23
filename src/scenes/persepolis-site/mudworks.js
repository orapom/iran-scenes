// Mud-brick buildings from their plan, for the parts of the terrace beside the great palaces (the garrison, the fortifications, the Apadana's towers and storerooms): solid outlines less what is open in
// them (treasury-mass.js), set into the scene in both states from the one plan. Today: the restorers' low footings under their rounded caps, a lighter mesh from 110 m on, and an unseen plain copy that
// stops a visitor. As built: the same walls whole, a timber ceiling and an earth roof over every room that has one, stepped merlons. The light is given by the caller (hundred-stone.js, makeLight).
import { Mesh, Group, LOD, MeshBasicMaterial } from 'three';
import { SB } from './tachara-geo.js';
import { cells, capped, shell } from './treasury-mass.js';
import { lid, merlons } from './treasury-timber.js';
import { taGround } from './tachara-ground.js';

export const add = (r, y0 = 0, y1 = 1) => ({ r, y0, y1 }), cut = (r, y0 = -1, y1 = 99) => ({ r, y0, y1 });
// the three-stepped niches of an outer face: cuts along ax ('u' along x, 'v' along z) from a0 to a1 at the face c, going in toward s (+1 or -1); p their spacing, w the niche's width, d its depth
export function niches(ax, a0, a1, c, s, { p = 6.23, w = 3.1, d = 0.5, y0 = -1, y1 = 99, steps = 2 } = {}) {
  const n = Math.max(1, Math.floor((a1 - a0 - 1) / p)), o = (a1 - a0 - (n - 1) * p) / 2, L = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < steps; k++) { const m = a0 + o + i * p, h = w / 2 - k * 0.42, e = d * (k + 1) / steps, r = [Math.min(c - s * 0.1, c + s * e), Math.max(c - s * 0.1, c + s * e)]; L.push(cut(ax === 'u' ? [m - h, m + h, ...r] : [...r, m - h, m + h], y0, y1)); }
  return L;
}
const floorOf = (y) => (typeof y === 'function' ? y : () => y);
// today's footings: grid from cells(); y the ground, h the height over it
export function footings(g, L, mat, grid, { name, y = 0, h = 0.62, seed = 1, rise = 0.3, half = 0.7, step = 0.85, far = 110, top = 0.8, tall = null }) {
  const lod = new LOD(), fl = floorOf(y), X = grid.xs, Z = grid.zs, c = [(X[0] + X[X.length - 1]) / 2, 0, (Z[0] + Z[Z.length - 1]) / 2]; c[1] = fl(c[0], c[2]); let n = 0;
  [[step, 0.17, 0], [3.4, 9, far]].forEach(([st, inset, d], k) => { const b = new SB(); capped(b, grid, { h, tall, floor: fl, seed, rise, half, step: st, inset }); const m = new Mesh(b.build(), mat); m.name = name + (k ? '-far' : ''); m.userData.noCollide = true; if (!k) { L.casts(m); n = b.tris; } L.hook(m); const q = new Group(); m.position.set(-c[0], -c[1], -c[2]); q.add(m); lod.addLevel(q, d); });
  lod.position.set(...c); g.add(lod);
  // what the walk meets: the cells' plain sides, each at its own ground
  const b = new SB(), low = { ...grid, L: grid.L.map((l) => (l.length ? [-0.5, top] : [])) }; shell(b, low, { skipUnder: 9 }); for (let i = 0; i < b.p.length; i += 3) b.p[i + 1] += fl(b.p[i], b.p[i + 2]);
  const q = new Mesh(b.build(), new MeshBasicMaterial({ visible: false })); q.name = name + '-solid'; g.add(q); return n;
}
// the rooms' floors: a little over the ground, following it
export function floors(b, rects, y, { up = 0.025, s = 1.5, e = 0.06 } = {}) {
  const fl = floorOf(y); for (const [x0, x1, z0, z1] of rects) b.grid((a, c) => { const x = x0 - e + (x1 - x0 + 2 * e) * a, z = z0 - e + (z1 - z0 + 2 * e) * c; return [x, fl(x, z) + up, z]; }, Math.max(1, Math.ceil((x1 - x0) / s)), Math.max(1, Math.ceil((z1 - z0) / s)), [0, 1, 0], 0.5, 0);
}
// a roof over the room r: joists' underside at y, earth up to top; beams [z...] along x under the joists where columns or piers carry them
export const roof = (B, r, y, top, beams = null) => lid(B.wood, B.earth, r, y, top + 0.03, { over: 0.02, p: 0.62, ...(beams?.length ? { ax: 'u', beams } : {}) });
export const ring = (b, [a, c, d, e], y, o = {}, sides = 'nswe') => { const q = { p: 1.15, h: 0.85, cope: 0.2, th: 0.5, ...o }; if (sides.includes('n')) merlons(b, a, d, c, d, y, [0, 1], q); if (sides.includes('s')) merlons(b, a, e, c, e, y, [0, -1], q); if (sides.includes('w')) merlons(b, a, d, a, e, y, [1, 0], q); if (sides.includes('e')) merlons(b, c, d, c, e, y, [-1, 0], q); };
export const whole = (b, grid, y = -0.4) => shell(b, grid, { skipUnder: y });
export const put = (g, L, b, m, name, o = {}) => { if (!b.tris) return null; const q = new Mesh(b.build(), m); q.name = name; if (o.casts !== false) L.casts(q); L.hook(q); if (o.noCollide) q.userData.noCollide = true; g.add(q); return q; };
// the ground inside today's footings and before them: reddish trodden earth with dry straw-coloured grass (the satellite, photographs): grass 0..1, red 0..1
export function dryEarth(L, { grass = 0.5, red = 0.6, gravel = 0 } = {}) {
  const m = L.adopt(taGround('floor')), prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.polygonOffset = false; const f = (x) => Number(x).toFixed(3);
  m.onBeforeCompile = (sh, r) => { prev(sh, r); const a = sh.fragmentShader, b = a.replace(' * 0.7, bl = ', ' * 0.12, bl = ').replace('diffuseColor.rgb *= c;', `c = mix(c, vec3(0.45, 0.335, 0.255) * (0.86 + 0.26 * a.r + 0.16 * (d.g - 0.5)), ${f(red)} * (0.75 + 0.25 * smoothstep(0.35, 0.65, b.b))); c = mix(c, vec3(0.61, 0.52, 0.32) * (0.72 + 0.5 * d.r + 0.25 * (m2.b - 0.5)), ${f(grass)} * smoothstep(0.42, 0.68, a.g * 0.55 + b.r * 0.45)); c = mix(c, vec3(0.63, 0.61, 0.565) * (0.9 + 0.2 * d.g), ${f(gravel)}); diffuseColor.rgb *= c;`);
    if (a === b) throw new Error('mudworks: the shared ground has changed its shape'); sh.fragmentShader = b; };
  m.customProgramCacheKey = () => ck.call(m) + `-dry${f(grass)}${f(red)}${f(gravel)}`; return m;
}
export const meta = {
  id: 'persepolis-site/mudworks', name: { fa: 'سازندهٔ بناهای خشتی از روی پلان', en: 'Mud-brick buildings from their plan' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 8, d: 6, h: 1.2 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 6000 },
};
// one room of it, for the part viewer
export async function build(ctx = {}) {
  const { HALL } = await import('./hundred-stone.js'), g = new Group(), C = ctx.era === 'complete', b = new SB(), grid = cells([add([-4, 4, -3, 3], -0.3, 4)], [cut([-3, 3, -2, 2], 0, C ? 3.4 : 9), cut([-0.6, 0.6, 1.5, 3.2], 0, 2.4)]);
  if (C) { whole(b, grid); put(g, HALL, b, HALL.ground('plaster', { foot: 0, top: 4 }), 'room'); } else footings(g, HALL, HALL.ground('mud'), grid, { name: 'room' }); return g;
}
