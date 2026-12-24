// The sixteen columns of the great hall on the plain, 105 m south of the terrace's south-western corner (south-houses-plan.js, GREAT). Known: bell bases 1.00 m high and 1.95 m across (measured 1840), as big as the Gate's; fluted shafts and a
// two-beast capital straight on the shaft (one column stood whole until about 1805). So as built they are the Hadish's columns, whose bell this is, in 1.8 times their size: 13.4 m to the beams. That height is ours, by proportion; the walls,
// 3.4 to 3.8 m thick, would carry it. Today: slabs of 3 m, on some the broken foot of the bell, a few fragments.
import { Float32BufferAttribute, InstancedMesh, Mesh, Object3D } from 'three';
import { SB, rnd } from './tachara-geo.js';
import { SOUTH } from './edge-light.js';
import { columnGeo, COL } from './hadish-columns.js';
import { HD } from './hadish-plan.js';
import { put } from './mudworks.js';
import { sculpt } from './gate-sculpt.js';
import { bullUnit, UNIT_BOUNDS } from './apadana-capital.js';
import { GREAT } from './south-houses-plan.js';

export function greatColumns(site, C, Y) {
  const st = new SB(), r = rnd(16.4), mat = SOUTH.stone({ fresh: C, seed: 4.6, tint: [1.08, 1.04, 0.98] }), K = GREAT.k, o = new Object3D(), out = [];
  const slab = (x, z, y) => { const a = 1.45 + 0.12 * r(), b = 1.4 + 0.15 * r(); C ? st.box(x - a, x + a, y - 0.25, y + 0.05, z - b, z + b, { id: r(), skip: '-y' }) : st.rock(x - a, x + a, y - 0.25, y + 0.1 + 0.05 * r(), z - b, z + b, { id: r(), fin: 0.6, amp: 0.05, wear: 0.06, step: 0.4, seed: x + z }); };
  if (C) { const P = GREAT.groups, sy = GREAT.h / HD.beam; P.forEach(([x, z]) => { slab(x, z, Y(x, z)); out.push([x, z, GREAT.h, 0.95]); });
    const inst = (geo, dy, s, sv, name) => { const m = new InstancedMesh(geo, mat, P.length); P.forEach(([x, z], i) => { o.position.set(x, Y(x, z) + 0.04 + dy, z); o.scale.set(s, sv, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.computeBoundingSphere(); m.castShadow = true; SOUTH.casts(m); SOUTH.hook(m); m.userData.noCollide = true; site.add(m); return m; };
    inst(columnGeo({ fine: true }), 0, K, sy, 'south-great-shafts'); sculpt({ prims: bullUnit(), cell: 0.07, bounds: UNIT_BOUNDS, noise: 0 }).then((geo) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) s[i * 2] = 0.4; geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); inst(geo, COL.foot * sy, COL.unit * sy, COL.unit * sy, 'south-great-bulls'); });
  } else { GREAT.today.forEach(([x, z, h], i) => { const y = Y(x, z); slab(x, z, y); out.push([x, z, h ? h * K : 0.1, 1.0]); if (!h) return; const m = new Mesh(columnGeo({ h, whole: false, seed: i * 2.1 + 3 }), mat); m.position.set(x, y + 0.08, z); m.scale.setScalar(K * 1.05); m.rotation.y = i * 1.9; m.name = 'south-great-base'; SOUTH.casts(m); SOUTH.hook(m); m.userData.noCollide = true; site.add(m); });
    GREAT.drums.forEach(([x, z], i) => { const a = 0.45 + 0.35 * r(), y = Y(x, z); st.rock(x - a, x + a, y - 0.12, y + 0.35 + 0.4 * r(), z - a * 0.8, z + a * 0.8, { id: r(), fin: 1.1, amp: 0.14, wear: 0.1, step: 0.25, seed: i * 3.3 }); }); }
  put(site, SOUTH, st, mat, 'south-great-slabs', { noCollide: true }); return out;
}
export const meta = {
  id: 'persepolis-site/south-great-hall', name: { fa: 'ستون‌های تالار بزرگ دشت', en: 'The columns of the great hall on the plain' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 30, d: 52, h: 13.4 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 900000 },
};
export async function build(ctx = {}) { const { Group } = await import('three'), g = new Group(); greatColumns(g, ctx.era !== 'today', () => 0); return g; }
