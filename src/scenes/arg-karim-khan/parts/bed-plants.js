// The plants of the square's beds, all into one mesh of cards: flower carpets of uneven height, taller loose flowers, rounded red-leaved and
// green shrubs, clipped hedges, clipped ball trees, small conifers, and a climbing rose for the lantern posts (003, 051, 071, 075, 001).
import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { CELL, plantingAtlas } from '../materials/planting-atlas.js';

export const meta = {
  id: 'arg-karim-khan/bed-plants', name: { fa: 'گل و بوتهٔ باغچه‌ها', en: 'Plants of the beds' },
  kind: 'plant', place: 'arg-karim-khan', made: 'code', size: { w: 3, d: 3, h: 1.6 },
  sources: ['pass 2 photos 003 (red shrubs, marigolds), 051 (pansies, climbing rose), 071 (ball tree), 075 (tall flowers), 001 (hedges, conifers)'], budget: { tris: 60000 },
};
export const TINT = { yellow: 0xe2b112, orange: 0xd9661a, purple: 0x6d3660, violet: 0x7c6cab, white: 0xe9e2d2, red: 0xb3211c, green: 0x5b7a2c, low: 0x55752b, dark: 0x3a5428, wine: 0x60232c, hedge: 0x64882f, conifer: 0x4b6a35, rose: 0xb01e22 };
export function plants(seed = 1) {
  const r = rng(seed), xyz = [], nor = [], uv = [], col = [], idx = [], wood = [], posts = [], up = new Vector3(0, 1, 0), c = new Color(), N = new Vector3(), U = new Vector3(), V = new Vector3();
  // one card: middle, facing, half sizes, atlas cell, colour, light and the normal it is lit with
  function card(x, y, z, face, w, h, cell, tint, light = 1, lit = up, spin = true) {
    N.copy(face).normalize(); U.crossVectors(Math.abs(N.y) > .95 ? V.set(1, 0, 0) : up, N).normalize(); if (spin) U.applyAxisAngle(N, r() * 6.283); V.crossVectors(N, U); const i = xyz.length / 3, [ci, cj] = cell; c.set(tint).multiplyScalar(light);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { xyz.push(x + U.x * a * w + V.x * b * h, y + U.y * a * w + V.y * b * h, z + U.z * a * w + V.z * b * h); nor.push(lit.x, lit.y, lit.z); uv.push((ci + .5 + a * .49) / 2, (1.5 - cj + b * .49) / 2); const k = spin ? 1 : .82 + .18 * b; col.push(c.r * k, c.g * k, c.b * k); }
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const lean = (k) => new Vector3((r() - .5) * k, 1, (r() - .5) * k);
  // a closed dark heart (ellipsoid), so that nobody sees through a clipped plant
  function heart(x, y, z, rx, ry, rz, tint, light = .42) {
    const m = 7, n = 12, at = xyz.length / 3; c.set(tint).multiplyScalar(light);
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const a = i / m * Math.PI, b = j / n * 6.283, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; xyz.push(x + d[0] * rx, y + d[1] * ry, z + d[2] * rz); nor.push(...d); uv.push(.75, .25); col.push(c.r, c.g, c.b); }
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const p = at + i * (n + 1) + j; idx.push(p, p + n + 1, p + 1, p + 1, p + n + 1, p + n + 2); }
  }
  const P = {
    // a carpet in an ellipse (or, `square`, a band with ragged ends); `h`: height of the blossoms; `mix`: tints
    carpet(x, z, rx, rz, h, mix, { square = false, turn = 0, dense = 1 } = {}) {
      const area = (square ? 4 : Math.PI) * rx * rz, C = Math.cos(turn), S = Math.sin(turn), spot = () => { for (;;) { const a = 2 * r() - 1, b = 2 * r() - 1; if (square ? Math.abs(a) < 1 - .12 * r() : a * a + b * b < 1 - .15 * r()) return [x + a * rx * C + b * rz * S, z - a * rx * S + b * rz * C]; } };
      const wave = (px, pz) => .8 + .28 * Math.sin(px * 2.1 + pz * 1.3) * Math.sin(pz * 2.7 - px) + .3 * (r() - .5);
      for (let k = 0, n = area * 17 * dense; k < n; k++) { const [px, pz] = spot(), t = h * wave(px, pz); card(px, .09 + t * .5, pz, lean(1.6), .17, .17, CELL.leaf, TINT.green, .62 + .4 * r(), up); }
      for (let k = 0, n = area * 32 * dense; k < n; k++) { const [px, pz] = spot(), t = h * wave(px, pz), s = .1 + .06 * r(); card(px, .1 + t, pz, lean(1.1), s, s, CELL.bloom, mix[Math.floor(r() * mix.length)], .74 + .42 * r(), up); }
    },
    // loose tall flowers on stems, 45-80 cm (075)
    tall(x, z, rx, rz, mix) {
      for (let k = 0, n = Math.PI * rx * rz * 17; k < n; k++) { const a = r() * 6.283, d = Math.sqrt(r()), px = x + rx * d * Math.cos(a), pz = z + rz * d * Math.sin(a), h = .38 + .42 * r() * r(), side = new Vector3(Math.cos(a * 7), .25, Math.sin(a * 7));
        card(px, .1 + h * .42, pz, side, .15, h * .46, CELL.leaf, TINT.green, .75 + .4 * r(), up, false); card(px + .04 * (r() - .5), .07 + h * .9, pz, lean(1.3), .085, .085, CELL.bloom, mix[Math.floor(r() * mix.length)], .8 + .4 * r(), up); }
    },
    // a rounded shrub
    mound(x, z, rx, h, rz, tint, cell = CELL.leaf) {
      heart(x, .08, z, rx * .84, h * .82, rz * .84, tint, .36);
      const n = Math.ceil((rx * rz * 3.2 + (rx + rz) * h * 2.6) * 15); for (let k = 0; k < n; k++) { const t = r(), a = r() * 6.283, q = Math.sqrt(1 - t * t), d = new Vector3(q * Math.cos(a), t, q * Math.sin(a)), b = 1 + .13 * Math.sin(a * 3 + rx * 5) * q + .1 * (r() - .5), s = .13 + .08 * r(); card(x + d.x * rx * b * .93, .1 + d.y * h * b * .95, z + d.z * rz * b * .93, d.clone().add(new Vector3((r() - .5) * 1.1, .2 + (r() - .5) * .9, (r() - .5) * 1.1)), s, s, cell, tint, (.62 + .5 * r()) * (.66 + .5 * t), d.clone().add(new Vector3(0, .35, 0)).normalize()); }
    },
    // a clipped hedge from (x0,z0) to (x1,z1)
    hedge(x0, z0, x1, z1, w = .6, h = .55, tint = TINT.hedge) {
      const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L, nx = -dz, nz = dx, at = (u, v, y) => [x0 + dx * u + nx * v, y, z0 + dz * u + nz * v], q = w / 2 - .06, i = xyz.length / 3; c.set(tint).multiplyScalar(.36);
      for (const [u, v, y] of [[.05, -q, .06], [L - .05, -q, .06], [L - .05, q, .06], [.05, q, .06], [.05, -q, h - .05], [L - .05, -q, h - .05], [L - .05, q, h - .05], [.05, q, h - .05]]) { xyz.push(...at(u, v, y)); nor.push(0, 1, 0); uv.push(.75, .25); col.push(c.r, c.g, c.b); }
      for (const [a, b, d, e] of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]]) idx.push(i + a, i + b, i + d, i + a, i + d, i + e);
      const put = (u, v, y, face, lit, k) => { const s = .12 + .06 * r(); card(...at(u, v, y), face.clone().add(new Vector3((r() - .5) * .9, (r() - .5) * .9 + .15, (r() - .5) * .9)), s, s, CELL.leaf, tint, (.7 + .5 * r()) * k, lit); };
      for (let k = 0, n = L * w * 20; k < n; k++) put(r() * L, (r() - .5) * w, h + .05 * (r() - .5), up, up, 1);
      for (const s of [-1, 1]) { const f = new Vector3(nx * s, 0, nz * s), lit = new Vector3(nx * s * .8, .6, nz * s * .8); for (let k = 0, n = L * h * 17; k < n; k++) { const y = .1 + r() * (h - .1); put(r() * L, s * w / 2, y, f, lit, .55 + .5 * y / h); } const e = new Vector3(dx * s, 0, dz * s); for (let k = 0; k < w * h * 20; k++) put(s > 0 ? L : 0, (r() - .5) * w, .1 + r() * (h - .1), e, up, .8); }
    },
    // a tree clipped to a ball on a short stem (071, 016)
    ball(x, z, h, R, tint = TINT.dark, cell = CELL.leaf) {
      const y = h - R * .9; wood.push(new CylinderGeometry(.045, .07, y, 7, 1, true).translate(x, y / 2, z)); posts.push([x, z, .12]); heart(x, y, z, R * .82, R * .76, R * .82, tint, .34);
      const n = Math.ceil(R * R * 150); for (let k = 0; k < n; k++) { const t = 1 - 1.94 * (k + .5) / n, a = k * 2.39996, q = Math.sqrt(1 - t * t), d = new Vector3(q * Math.cos(a), t, q * Math.sin(a)), b = .95 + .09 * Math.sin(a * 2 + t * 5) + .1 * (r() - .5), s = .17 + .09 * r(); card(x + d.x * R * b, y + d.y * R * .92 * b, z + d.z * R * b, d.clone().add(new Vector3((r() - .5) * 1.2, (r() - .5) * 1.2, (r() - .5) * 1.2)), s, s, cell, tint, (.7 + .55 * r()) * (.8 + .35 * t), d.clone().add(new Vector3(0, .2, 0)).normalize()); }
    },
    // a small conical conifer (001)
    cone(x, z, h, R, tint = TINT.conifer) {
      posts.push([x, z, .16]); heart(x, h * .42, z, R * .62, h * .42, R * .62, tint, .4);
      const n = Math.ceil(h * R * 130); for (let k = 0; k < n; k++) { const t = Math.pow(r(), 1.35), a = k * 2.39996, q = R * (1 - t) * (.93 + .14 * r()) + .02, d = new Vector3(Math.cos(a), .35, Math.sin(a)), s = (.12 + .07 * r()) * (1.1 - .45 * t); card(x + Math.cos(a) * q, .12 + t * (h - .14), z + Math.sin(a) * q, d.clone().add(new Vector3((r() - .5) * .8, (r() - .5) * .8, (r() - .5) * .8)), s, s * 1.25, CELL.fine, tint, .72 + .5 * r() + .15 * t, d.clone().normalize()); }
    },
    // a rose climbing a lantern post to about 2.6 m, loose and one-sided (051, 003)
    climber(x, z, h = 2.6) {
      const a0 = r() * 6.283; for (let k = 0, n = h * 46; k < n; k++) { const t = r(), a = a0 + t * 9 + (r() - .5) * 2, d = (.1 + .3 * Math.sin(Math.PI * Math.min(1, t * 1.05)) * r()) * (t < .16 ? 1.5 : 1), s = .1 + .07 * r(), f = new Vector3(Math.cos(a), .3, Math.sin(a)); card(x + d * Math.cos(a), .15 + t * h, z + d * Math.sin(a), f.clone().add(new Vector3((r() - .5), (r() - .5), (r() - .5))), s, s, CELL.leaf, TINT.green, .6 + .5 * r(), f.normalize()); if (r() < .3 && t > .25) card(x + (d + .05) * Math.cos(a), .15 + t * h, z + (d + .05) * Math.sin(a), f, .05, .05, CELL.bloom, TINT.rose, .85 + .3 * r(), f); }
    },
    posts, wood,
    geometry() { const g = new BufferGeometry(); for (const [k, a, s] of [['position', xyz, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new Float32BufferAttribute(a, s)); g.setIndex(idx); return g; },
  };
  return P;
}
// one of each, for the part viewer
export function build() {
  const B = plants(3), { yellow, orange, purple, violet, red, wine } = TINT, root = new Group(); B.carpet(-3, 1.6, 1.2, .7, .16, [purple, violet]); B.carpet(-3, 0, 1.2, .7, .22, [yellow, orange]); B.tall(-3, -1.7, 1, .6, [red, orange, yellow]); B.mound(0, 1, 1.1, .7, .9, wine); B.hedge(-1.2, -1.4, 1.4, -1.4); B.ball(2.6, .8, 2.1, .85); B.cone(2.7, -1.6, 1.6, .45); B.climber(4.4, 0);
  root.add(new Mesh(B.geometry(), plantingAtlas()), new Mesh(mergeGeometries(B.wood), new MeshStandardMaterial({ color: 0x6a5c4e }))); return root;
}
