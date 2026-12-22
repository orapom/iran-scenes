// The park's roads: asphalt draped on the levelled beds (relief.js), pale concrete on the upper lanes, painted kerbs of
// white and yellow stones on the main and west roads, the tall single-arm lamps along them, and the retaining wall of
// river stones where the main road is cut into the slope.
import { Group, BufferGeometry, Float32BufferAttribute, Mesh, InstancedMesh, BoxGeometry, Object3D, Color } from 'three';
import { Kit } from './kit.js';
import { shared } from './shared.js';
import { ROADS, CIRCLE, SQUARE, PROMENADE, SANDLOT, LOT, inPoly, axis, toAxis } from './site.js';
import { groundY, PARK } from './relief.js';
import { curve } from './grid.js';
import { lampTall } from './props.js';

export const meta = {
  id: 'pishkuh/roads', name: { fa: 'جاده‌های پارک', en: 'Park roads' }, kind: 'terrain', place: 'pishkuh', made: 'code',
  size: { w: 640, d: 870, h: 75 }, sources: ['places/pishkuh/NOTES.md#plan'], budget: { tris: 60000 },
};
export function build(ctx) {
  const { M } = shared(ctx), g = new Group(), K = new Kit(), lamps = [], ground = [], kerbs = [], gy = (x, z) => groundY(x, z) - curve(x, z); groundY(100, 0);
  for (const rd of ROADS) {
    const P = rd.path, pos = [], uv = [], col = [], idx = [], n = 6; let u = 0;
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l; if (i) u += Math.hypot(p[0] - a[0], p[1] - a[1]);
      for (let k = 0; k <= n; k++) { const s = (k / n - 0.5) * rd.w, x = p[0] + nx * s, z = p[1] + nz * s, far = x > PARK.x1 || z < PARK.z0; pos.push(x, (far ? Math.max(gy(x, z), gy(...p) - 0.2) + 0.12 : gy(x, z)) + (rd.pale ? 0.03 : 0.05), z); uv.push(x, z); const t = 1 - 0.14 * Math.abs(Math.abs(s) / rd.w * 4 - 1) - (k === 0 || k === n ? 0.08 : 0); col.push(t, t, t); if (i && k) { const q = i * (n + 1) + k, w = q - n - 1; if (!(inPoly(...p, SQUARE) && inPoly(...a, SQUARE))) idx.push(w - 1, w, q - 1, w, q, q - 1); } }
      const [au, av] = toAxis(...p), inn = inPoly(...p, SQUARE) || inPoly(...p, PROMENADE) || (au < 2 && au > -40 && Math.abs(av) < 24);
      if (rd.kerb && !inn && i) for (const s of [-1, 1]) { const x = p[0] + nx * s * (rd.w / 2 + 0.12), z = p[1] + nz * s * (rd.w / 2 + 0.12); if (!inPoly(x, z, SQUARE) && !inPoly(x, z, SANDLOT)) kerbs.push([x, gy(x, z), z, -Math.atan2(tz, tx), i]); }
      const every = rd.id === 'main' ? 14 : rd.id === 'west' ? 16 : rd.id === 'east' ? 17 : 0;
      if (every && i % every === 5 && !inn && !inPoly(...p, LOT)) for (const s of rd.id === 'main' && p[1] < -190 ? [-1, 1] : [1]) { const x = p[0] + nx * s * (rd.w / 2 + 1), z = p[1] + nz * s * (rd.w / 2 + 1); lamps.push(...lampTall(K, x, gy(x, z), z, Math.atan2(-nx * s, -nz * s), { h: 8 })); }
    });
    const G = new BufferGeometry(); G.setAttribute('position', new Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new Float32BufferAttribute(uv, 2)); G.setAttribute('color', new Float32BufferAttribute(col, 3)); G.setIndex(idx); G.computeVertexNormals();
    const m = new Mesh(G, rd.pale ? M.paleRoad : M.asphalt); m.receiveShadow = true; m.name = 'road-' + rd.id; g.add(m); ground.push(m);
  }
  const bg = new BoxGeometry(2.0, 0.3, 0.22); { const n = bg.attributes.position.count; bg.setAttribute('color', new Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); }
  const km = new InstancedMesh(bg, M.kerbWhite, kerbs.length), o = new Object3D(), W = new Color(1, 1, 1), Yl = new Color('#dba03a'); kerbs.forEach(([x, y, z, a, i], k) => { o.position.set(x, y + 0.08, z); o.rotation.set(0, a, 0); o.updateMatrix(); km.setMatrixAt(k, o.matrix); km.setColorAt(k, i % 2 ? Yl : W); }); km.receiveShadow = true; g.add(km);
  // the stone retaining wall between the water garden and the road below it
  const RW = Array.from({ length: 12 }, (_, i) => axis(4 + i * 4.6, 12.6 - i * 0.02)); K.wall('rubble', RW, 0.5, (x, z) => groundY(x, z) + 0.75, (x, z) => groundY(x, z) - 1.6);
  // the great roundabout's lawn at the park's gate
  { const [x, z] = CIRCLE.c, P = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.2832; return [x + Math.cos(a) * CIRCLE.r, z + Math.sin(a) * CIRCLE.r]; }), Q = P.map(([a, b]) => [x + (a - x) * 1.38, z + (b - z) * 1.38]); K.flat('asphalt', Q, (a, b) => gy(a, b) + 0.25); K.flat('lawn', P, (a, b) => gy(a, b) + 0.5); K.wall('kerbWhite', P, 0.3, (a, b) => gy(a, b) + 0.55, (a, b) => gy(a, b), true); }
  const b = K.group(M); g.add(b); g.userData = { ground, solids: [b], lamps }; return g;
}
