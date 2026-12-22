// The water of the complex, first pass: the river (the Darband / Tajrish river, layout.js RIVER) as a sheet of water
// in its cut bed, and the pools, basins and fountains (layout.js POOLS) as level water at the ground. Their stone
// rims, the river's walls and weirs, the bridges and the fountains' jets come in the grounds pass (PLAN.md).
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, Shape, ShapeGeometry } from 'three';
import { RIVER, POOLS } from './layout.js';
import { groundY, demHeight, RIVER_W, RIVER_D } from './height.js';

export const meta = {
  id: 'saadabad-palace/water', name: { fa: 'رود و حوض‌ها', en: 'The river and the pools' },
  kind: 'water', place: 'saadabad-palace', made: 'code',
  size: { w: 400, d: 1550, h: 130 },
  sources: ['places/saadabad-palace/NOTES.md#water', 'src/scenes/saadabad-palace/layout.js (RIVER, POOLS)', 'places/saadabad-palace/refs/stream-bridges', 'places/saadabad-palace/refs/pools-fountains'],
  budget: { tris: 6000 },
};

export function build() {
  const g = new Group(); g.name = 'water';
  const mat = new MeshStandardMaterial({ color: 0x3f5550, roughness: 0.12, metalness: 0.05, side: 2 });
  const pos = [], depth = 0.5;   // the water stands 0.5 m deep in the 2 m bed
  for (const r of RIVER) {
    if (r.layer === '-1') continue;
    const P = r.pts, h = RIVER_W / 2 - 0.4;
    for (let i = 0; i < P.length - 1; i++) {
      const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 3));
      const nx = -(bz - az) / L, nz = (bx - ax) / L;
      for (let k = 0; k < n; k++) {
        const t0 = k / n, t1 = (k + 1) / n;
        const x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1;
        const y0 = demHeight(x0, z0) - RIVER_D + depth, y1 = demHeight(x1, z1) - RIVER_D + depth;
        pos.push(x0 - nx * h, y0, z0 - nz * h, x0 + nx * h, y0, z0 + nz * h, x1 + nx * h, y1, z1 + nz * h,
          x0 - nx * h, y0, z0 - nz * h, x1 + nx * h, y1, z1 + nz * h, x1 - nx * h, y1, z1 - nz * h);
      }
    }
  }
  const rg = new BufferGeometry(); rg.setAttribute('position', new Float32BufferAttribute(pos, 3)); rg.computeVertexNormals();
  const river = new Mesh(rg, mat); river.name = 'river'; g.add(river);
  for (const p of POOLS) { if (p.osm === 375114119) continue;   // the Green Palace's pool: green-palace/terrace.js
    const cx = p.poly.reduce((a, q) => a + q[0], 0) / p.poly.length, cz = p.poly.reduce((a, q) => a + q[1], 0) / p.poly.length;
    const y = Math.min(...p.poly.map(([x, z]) => groundY(x, z))) + 0.05;
    const geo = new ShapeGeometry(new Shape(p.poly.map(([x, z]) => ({ x, y: -z })))); geo.rotateX(-Math.PI / 2); geo.translate(0, y, 0);
    const m = new Mesh(geo, mat); m.name = `pool-${p.osm}`; m.userData.centre = [cx, y, cz]; g.add(m);
  }
  return g;
}
