// A muqarnas capital: rows of concave hexagonal cells that carry a round shaft out to a square abacus.
// Origin at the capital's foot, on its axis. Used by the talar columns; other columns can pass their own sizes.
import { BufferGeometry, Float32BufferAttribute, BoxGeometry, LatheGeometry, Vector2, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const meta = {
  id: 'arg-karim-khan/muqarnas-capital', name: { fa: 'سرستون مقرنس', en: 'Muqarnas capital' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code',
  size: { w: .84, d: .84, h: 1.12 },
  sources: ['inventory #33: r0105 (four rows of hexagonal cells, square abacus, a row of pointed panels at the foot), r0212, r0395'],
  budget: { tris: 1200 },
};

// r0: radius at the foot; half: half width of the abacus; h: height with the abacus; cells per row; dent: cell depth
export function capitalGeometry({ r0 = .27, half = .42, h = 1.12, rows = 4, cells = 8, dent = .045, abacus = .15 } = {}) {
  const H = h - abacus, step = 2 * Math.PI / cells, pos = [], uv = [];
  // plan of the capital at height t (0..1): a circle that swells into a rounded square
  const point = (a, t, inset = 0) => {
    const e = Math.pow(t, 1.25), c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    const n = 2 + 9 * e, sq = 1 / Math.pow(Math.pow(c, n) + Math.pow(s, n), 1 / n);
    const R = (r0 + (half * .97 - r0) * e) * (1 + (sq - 1) * e) - inset;
    return [R * Math.cos(a), Math.max(0, Math.min(1, t)) * H, -R * Math.sin(a)];
  };
  const tri = (a, b, c) => { for (const p of [a, b, c]) { pos.push(...p); uv.push(Math.atan2(p[2], p[0]) / 6.2832 + .5, p[1] / 7); } };
  const pitch = 1 / rows, b = pitch * .26, tip = pitch * .5;       // half the straight side, and the tip beyond it
  for (let j = -1; j <= rows; j++) for (let i = 0; i < cells; i++) {
    const t = (j + .5) * pitch, a = (i + (j & 1 ? .5 : 0)) * step, w = step / 2;
    const cl = (v) => Math.max(0, Math.min(1, v));
    const ring = [[a, t - b - tip], [a + w, t - b], [a + w, t + b], [a, t + b + tip], [a - w, t + b], [a - w, t - b]].map(([x, y]) => point(x, cl(y)));
    if (t + b + tip <= 0 || t - b - tip >= 1) continue;
    const mid = point(a, cl(t + b * .5), dent);                      // deepest above the middle, so each cell overhangs
    for (let k = 0; k < 6; k++) { const p = ring[k], q = ring[(k + 1) % 6]; if (Math.abs(p[1] - q[1]) < 1e-6 && (p[1] < 1e-6 || p[1] > H - 1e-6) && Math.abs(mid[1] - p[1]) < 1e-6) continue; tri(mid, p, q); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const top = new BoxGeometry(half * 2, abacus, half * 2).toNonIndexed().translate(0, H + abacus / 2, 0);
  const lip = new LatheGeometry([[r0 - .03, -.05], [r0 + .025, -.045], [r0 + .035, -.02], [r0 + .025, .005], [r0 - .03, .01]].map((p) => new Vector2(...p)), 32).toNonIndexed();
  return mergeGeometries([g, top, lip]);
}

export function build(ctx, opts, material = new MeshStandardMaterial({ color: 0xded0b8, roughness: .8 })) {
  const m = new Mesh(capitalGeometry(opts), material); m.name = 'Muqarnas capital'; m.castShadow = m.receiveShadow = true;
  return m;
}
