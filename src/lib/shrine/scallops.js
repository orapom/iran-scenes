// Muqarnas as corbelled tiers of scoops, for any plan: tier k lies between two plan lines (the back one at its foot, the
// front one at its head) and is cut by a row of half-round scoops open below: a faceted hanging rim that catches the
// light, a hollow behind it that turns dark, a small half-dome that closes forward to the next tier's line, and between
// two scoops the pointed foot that stands forward. Seen from below this is the net of bright crescents and dark hollows of
// the gold iwan of Najaf (photo a13); on a straight line it is a tiled cornice; in mirror glass, a cornice over a door.
//
//   scallops({ lines: [t => [x, z], ...N+1], ys: [y0 .. yN], counts: [n0 .. nN-1], seg: 6, rim: 0.045 })
//     lines[k](t): plan position of the foot of tier k at t = 0..1; counts[k]: scoops in tier k (n and n + 1 by turns
//     stagger them); where two lines lie close together the wall simply runs on, plain.
//     dark, shade: how dark the hollows' depth and their edges are baked.
//     net: true: closed tiers of true pointed niches over the same lines (muqarnas-vault.js; `cells`, `depth`, `facets`, `light`; uv then 0..1 over a cell of muqSheets)
//   Returns non-indexed, flat-shaded geometry: `color` = occlusion (dark in the hollows), uv = 0..1 over each scoop.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, DoubleSide, Group, BoxGeometry } from 'three';
import { shrineShared } from './context.js';
import { muqarnasNet, muqSheets } from './muqarnas-vault.js';
import { tileMaterial } from './tiles.js';

export const meta = {
  id: 'shared/muqarnas-scoops', name: { fa: 'مقرنس طاسه‌ای', en: 'Muqarnas in tiers of scoops' },
  kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 4.06, d: 1.3, h: 3.3 },
  sources: ['src/lib/shrine/SOURCES.md', 'places/imam-ali-shrine/NOTES.md#gold-iwan'],
  budget: { tris: 24000 },
};

export function scallops(o) {
  if (o.net) return muqarnasNet(o);
  const { lines, ys, counts } = o, seg = o.seg ?? 6, rim = o.rim ?? 0.045, dark = o.dark ?? 0.08, min = o.min ?? 0.05, sh = o.shade ?? 1, P = [], C = [], U = [];
  const tri = (a, b, c) => { for (const q of [a, b, c]) { P.push(q[0], q[1], q[2]); C.push(q[3], q[3], q[3]); U.push(q[4], q[5]); } };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let k = 0; k < counts.length; k++) {
    const back = lines[k], front = lines[k + 1], y0 = ys[k], H = ys[k + 1] - y0, n = counts[k], deep = 1 - (1 - dark) * (o.fall ?? 1);
    for (let i = 0; i < n; i++) {
      let prev = null;
      for (let j = 0; j <= seg; j++) {
        const x = -Math.cos(Math.PI * j / seg), t = (i + 0.5 + x * 0.5) / n, b = back(t), f = front(t), g = Math.hypot(b[0] - f[0], b[1] - f[1]), e = Math.sqrt(Math.max(0, 1 - x * x)), u = (x + 1) / 2;
        // rows from the foot up: [height, how far back (0 front line .. 1 back line), occlusion]
        const has = g > min, r = has ? Math.min(0.3, rim / g) : 0, E = has ? e : 1, row = [[0, 1, 0.55 * sh], [0, E - r * e, 0.95], [0.2, E - r * e, 1], [0.23, E, 0.42 * sh], [0.55, E, (0.22 + (1 - E) * 0.3) * sh], [0.8, E * 0.8, deep + (1 - E) * 0.3 * sh], [0.95, E * 0.38, deep], [1, 0, 0.3]];
        const cur = row.map(([h, q, ao]) => { const p = lerp(f, b, Math.max(0, q)); return [p[0], y0 + H * h, p[1], has ? ao : 0.9, u, h]; });
        if (prev) for (let m = 0; m < cur.length - 1; m++) quad(prev[m], cur[m], cur[m + 1], prev[m + 1]);
        prev = cur;
      }
    }
  }
  const G = new BufferGeometry(); G.setAttribute('position', new Float32BufferAttribute(P, 3)); G.setAttribute('color', new Float32BufferAttribute(C, 3)); G.setAttribute('uv', new Float32BufferAttribute(U, 2)); G.computeVertexNormals(); return G;
}

// a straight cornice in the plane z = 0 from x0 to x1, `tiers` high from y0 to y1, standing `out` metres forward at its head;
// `mitre`: the ends run out at 45 degrees, for a cornice round a square
export function corniceLines(x0, x1, y0, y1, out, tiers, mitre = false) {
  const lines = [], ys = []; for (let k = 0; k <= tiers; k++) { const q = out * k / tiers, a = mitre ? q : 0; lines.push((t) => [x0 - a + (x1 - x0 + 2 * a) * t, q]); ys.push(y0 + (y1 - y0) * k / tiers); } return { lines, ys };
}

// alone in the part viewer: a tiled cornice in three tiers, as under the balcony of a minaret or the eaves of a gate
export function build(ctx) {
  const S = shrineShared(ctx), L = corniceLines(-2, 2, 0, 1.2, 0.8, 4), g = scallops({ ...L, cells: 9, net: true }), P = muqSheets({ cell: [4 / 9, 0.6], rc: 0.3, n: 8 }).cells, m = tileMaterial(S, P.texture(), null, { rough: 0.22, env: 0.7 }); m.vertexColors = true; m.side = DoubleSide;
  const h = new Mesh(g, m); h.position.y = 2; h.castShadow = h.receiveShadow = true; return shelf(h, 2, 1.2, 0.8);
}
// the wall under a cornice and the slab over it, for the part viewer
export function shelf(h, w, top, out) { const G = new Group(), s = new MeshStandardMaterial({ color: '#c9b592', roughness: 0.85 }), y = h.position.y, a = new Mesh(new BoxGeometry(2 * w, y, 0.1), s), b = new Mesh(new BoxGeometry(2 * w + 0.06, 0.1, out + 0.12), s), c = new Mesh(new BoxGeometry(2 * w, top, 0.05), s); a.position.set(0, y / 2, -0.05); b.position.set(0, y + top + 0.05, out / 2); c.position.set(0, y + top / 2, -0.35); for (const m of [a, b, c]) { m.castShadow = m.receiveShadow = true; G.add(m); } G.add(h); return G; }
