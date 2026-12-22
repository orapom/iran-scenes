// The roof over the court of the Abbas shrine: 34 glass tents with gold ridges, 14 small tiled domes and the 4 large ones at
// the corners (photo ab49; places read from the aerial photo ho49, where the counts of 34 and 14 in NOTES.md are met).
import { BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Object3D, Vector2 } from 'three';
import { materials } from './mats.js';
import { metres } from './tiles.js';
import { ABBAS, ABBAS_ROOF as R } from './plan.js';

export const meta = {
  id: 'bayn-al-haramayn/roof', name: { fa: 'بام صحن حرم حضرت عباس', en: 'Court roof of the Abbas shrine' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 76, d: 92, h: 10 }, sources: ['plan.js', 'NOTES.md'], budget: { tris: 30000 },
};

// a dome on a low drum, r = 1, h = 1
const domeGeo = (n, bulb) => { const P = [new Vector2(0.86, 0), new Vector2(0.86, 0.16)]; for (let i = 0; i <= 12; i++) { const a = -0.35 * bulb + (Math.PI / 2 + 0.35 * bulb) * i / 12; P.push(new Vector2(Math.max(0.001, Math.cos(a)), 0.16 + 0.84 * (Math.sin(a) + Math.sin(0.35 * bulb)) / (1 + Math.sin(0.35 * bulb)))); } return new LatheGeometry(P, n); };

// where the roof's domes and tents stand: [x, z, radius], for roof-solids.js
export function places() {
  const C = Math.cos(R.turn), S = Math.sin(R.turn), at = ([x, y]) => { const a = (x - R.from[0]) * R.m, b = (y - R.from[1]) * R.m; return [R.to[0] + a * C - b * S, R.to[1] + a * S + b * C]; };
  return [...R.large.map((q) => [...at(q), R.largeR]), ...R.small.map((q) => [...at(q), R.smallR]), ...R.tents.map((q) => [...at(q), (q[2] ?? R.tent) / 2])];
}

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(), o = new Object3D(), Y = ABBAS.court.roofH, C = Math.cos(R.turn), S = Math.sin(R.turn); g.name = 'abbas-roof';
  const at = ([x, y]) => { const a = (x - R.from[0]) * R.m, b = (y - R.from[1]) * R.m; return [R.to[0] + a * C - b * S, R.to[1] + a * S + b * C]; };
  const inst = (geo, mat, list, name, set) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { const [x, z] = at(q); o.position.set(x, Y, z); o.rotation.y = -R.turn - R.axis; set(q); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.castShadow = m.receiveShadow = true; m.userData.noCollide = true; g.add(m); };
  inst(metres(domeGeo(24, 0), 12, 4), M.roofTile, R.small, 'small-domes', () => o.scale.set(R.smallR, R.smallH, R.smallR));
  inst(metres(domeGeo(40, 1), 30, 9), M.roofTile2, R.large, 'large-domes', () => o.scale.set(R.largeR, R.largeH, R.largeR));
  // a tent: sides that sag towards the peak
  const P = [], G = [], K = 5, ht = (t) => t ** 1.5, V = (cx, cz, t) => [cx * (1 - t) / 2, 0.12 + 0.88 * ht(t), cz * (1 - t) / 2], cor = [[-1, -1], [-1, 1], [1, 1], [1, -1]];
  for (let s = 0; s < 4; s++) for (let k = 0; k < K; k++) {
    const a = cor[s], b = cor[(s + 1) % 4], p = V(...a, k / K), q = V(...b, k / K), r = V(...b, (k + 1) / K), t = V(...a, (k + 1) / K); P.push(...p, ...q, ...r, ...p, ...r, ...t);
    const w = 0.025, up = (v, d) => [v[0] + d * a[1], v[1] + 0.02, v[2] - d * a[0]]; G.push(...up(p, w), ...up(p, -w), ...up(t, -w), ...up(p, w), ...up(t, -w), ...up(t, w));
  }
  for (let s = 0; s < 4; s++) { const a = cor[s], b = cor[(s + 1) % 4], f = (c, y) => [c[0] / 2, y, c[1] / 2]; G.push(...f(a, 0), ...f(b, 0), ...f(b, 0.13), ...f(a, 0), ...f(b, 0.13), ...f(a, 0.13)); }
  const mesh = (v) => { const q = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(v, 3)); q.computeVertexNormals(); return q; };
  const size = ([, , w = R.tent, d = R.tent]) => o.scale.set(w, R.tentH, d);
  inst(mesh(P), M.glass, R.tents, 'glass-tents', size); inst(mesh(G), M.tentEdge, R.tents, 'tent-ridges', size);
  return g;
}
