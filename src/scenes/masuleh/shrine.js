// The Imamzadeh of Masuleh, as the photos show it (r15, flickr029, flickr045, flickr068, page283) on its true plan: a long
// earth-roofed building, three storeys of tall timber windows on the downhill side and two on the uphill side, where a
// timber balcony hangs over the arched door on a yard paved with grave slabs. On its roof stand the green dome on a
// two-tiered drum and, side by side north of it, two plain plastered minarets with lanterns of coloured glass.
// Inside (begun): the hall under the dome with the tomb. No photo of the inside was found, so it is kept plain:
// whitewash, a dado, carpets, a timber ceiling; no pattern and no text is invented.
import { Vector3, Vector2, Color, Mesh, LatheGeometry, CylinderGeometry, SphereGeometry, Float32BufferAttribute, MeshStandardMaterial, BackSide } from 'three';
import { SHRINE } from './plan.js';
import { Geo } from './geo.js';
import { CELL } from './textures.js';
import { cellUV, writers, group, materials } from './context.js';
import { noise2, fbm } from '../../tex.js';

export const meta = {
  id: 'masuleh/shrine', name: { fa: 'امامزادهٔ ماسوله', en: 'The Imamzadeh of Masuleh' }, kind: 'building', place: 'masuleh', made: 'code',
  size: { w: 35, d: 16, h: 22 }, sources: ['places/masuleh/NOTES.md#shrine'], budget: { tris: 16000 },
};

// h: its place on the plan (place.js). Returns its extra meshes and what explore mode needs.
export function shrine(env, h, { wrap = (m) => m, wallMat, roofMat, timberMat = roofMat, bake = (g) => g } = {}) {
  const { kit, walls, roofs, wins, lampList } = env, vn = noise2(1202, 64), hw = h.w / 2, D = h.D, f0 = h.T - h.yb, top = h.topRel;
  const O = new Vector3(h.x, h.yb, h.z), Rv = new Vector3(h.rx, 0, h.rz), Fv = new Vector3(h.fx, 0, h.fz), Uv = new Vector3(0, 1, 0);
  const ochre = [0.62, 0.45, 0.24];
  kit.begin(O, Rv, Fv, { tint: ochre, seed: 0.31, back: f0 });
  const ddx = SHRINE.dome[0] - h.x, ddz = -SHRINE.dome[1] - h.z, dx = ddx * h.rx + ddz * h.rz, dz = ddx * h.fx + ddz * h.fz;   // the dome's place in the building's own axes
  const DW = 0.8, DH = 2.65, du = hw - dx;   // the arched door, below the balcony, on the dome's axis
  const holes = (k, len, out) => {
    if (k === 'f') {
      // the downhill front: a row of tall timber bays, some narrow, some wide, over small windows and store doors (page283)
      for (let u = 1.3, i = 0; u < len - 2.4; i++) { const w = [1.9, 2.3, 1.3, 2.1, 1.0, 2.2][i % 6]; if (u + w > len - 0.8) break; out.push({ kind: 'band', u0: u, u1: u + w, y0: top - 3.0, y1: top - 0.75, d: 0.16, n: w > 1.5 ? 3 : 2, cell: CELL.orsi, lit: i % 3 === 1 ? 1 : 0, seed: 0.2 + i * 0.07 }); if (i % 2 === 0 && top > 8) out.push({ kind: 'win', u0: u + 0.2, u1: u + 1.1, y0: top - 5.5, y1: top - 4.2, d: 0.3, cell: CELL.small, lit: 0, seed: 0.3 }); u += w + [1.2, 0.9, 1.5][i % 3]; }
      out.push({ kind: 'door', u0: 4, u1: 5.3, y0: 0.02, y1: 2.2, d: 0.3, cell: CELL.door, lit: 0, seed: 0.4, step: true }); out.push({ kind: 'win', u0: 12, u1: 12.8, y0: 1, y1: 1.9, d: 0.3, cell: CELL.grille, lit: 0, seed: 0.4 }, { kind: 'win', u0: 22, u1: 22.8, y0: 1, y1: 1.9, d: 0.3, cell: CELL.grille, lit: 0, seed: 0.4 });
    } else out.push({ kind: 'win', u0: len * 0.42, u1: len * 0.42 + 1, y0: top - 2.6, y1: top - 1.1, d: 0.25, cell: CELL.sash, lit: 0, seed: 0.5 });
  };
  const backHoles = () => [
    { kind: 'open', u0: du - DW, u1: du + DW, y0: f0, y1: f0 + DH, d: 0.4 },
    { kind: 'loggia', u0: du - 2.5, u1: du + 2.5, y0: f0 + 3.15, y1: f0 + 5.75, d: 1.5, lit: 1, seed: 0.62 },
    { kind: 'win', u0: du + 4.4, u1: du + 5.0, y0: f0 + 3.6, y1: f0 + 5.2, d: 0.2, cell: CELL.shut, lit: 0, seed: 0.2 }, { kind: 'win', u0: du - 5.6, u1: du - 4.9, y0: f0 + 1.1, y1: f0 + 2.3, d: 0.25, cell: CELL.arch, lit: 1, seed: 0.3 },
    { kind: 'win', u0: du - 6.0, u1: du - 5.2, y0: f0 + 3.7, y1: f0 + 5.0, d: 0.25, cell: CELL.arch, lit: 0, seed: 0.3 }, { kind: 'win', u0: du + 8.5, u1: du + 9.6, y0: f0 + 3.6, y1: f0 + 5.0, d: 0.25, cell: CELL.sash, lit: 1, seed: 0.45 },
    { kind: 'door', u0: du + 12, u1: du + 13.1, y0: f0 + 0.02, y1: f0 + 2.15, d: 0.25, cell: CELL.door, lit: 0, seed: 0.4 },
  ].filter((q) => q.u0 > 0.3 && q.u1 < h.w - 0.3);
  kit.volume({ x0: -hw, x1: hw, z0: -D, z1: 0, y0: -2.6, top }, [], { f: [], l: [], r: [] }, { holes, backHoles, roof: false });
  // the arch of the doorway, let into the square opening
  const B = kit.faceOf({ x0: -hw, x1: hw, z0: -D, z1: 0 }, 'b'), arc = (t) => f0 + DH - 0.75 + 0.75 * Math.sqrt(Math.max(0, 1 - t * t));
  for (let i = 0; i < 12; i++) { const a = -1 + i / 6, b = a + 1 / 6, y = Math.min(arc(a), arc(b)); kit.fbox(roofs, B, du + a * DW, du + b * DW, y, f0 + DH, 0.03, 0.4, [0.66, 0.5, 0.3], 'ob'); }
  for (const s of [-1, 1]) kit.fbox(roofs, B, du + s * (DW + 0.09) - 0.09, du + s * (DW + 0.09) + 0.09, f0, f0 + DH, -0.05, 0.02, [0.5, 0.34, 0.2], 'ots');
  // the roof: packed earth on wide timber eaves (a metre out over the yard), left open under the dome
  const e = 0.6, eb = 1.05, q = 2.12, earth = [0.42, 0.44, 0.34], wood = [0.16, 0.12, 0.09], ruv = kit.ruvB, th = 0.2;
  const slab = (x0, x1, z0, z1) => { const nx = Math.max(1, Math.round((x1 - x0) / 3)), nz = Math.max(1, Math.round((z1 - z0) / 3)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const k = 0.9 + 0.25 * fbm(vn, i * 0.8 + x0, j * 0.7 + z0, 2); roofs.box(x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx, top, top + th, z0 + (z1 - z0) * j / nz, z0 + (z1 - z0) * (j + 1) / nz, 'td', ruv, (f) => f === 't' ? earth.map((c) => c * k) : wood); } };
  slab(-hw - e, dx - q, -D - eb, e); slab(dx + q, hw + e, -D - eb, e); slab(dx - q, dx + q, -D - eb, dz - q); slab(dx - q, dx + q, dz + q, e);
  roofs.box(-hw - e, hw + e, top, top + th, -D - eb, e, 'fblr', ruv, () => wood);
  for (let x = -hw - 0.4; x < hw + 0.5; x += 0.62) { roofs.box(x - 0.07, x + 0.07, top - 0.16, top, -D - eb + 0.05, -D + 0.1, 'bdlr', ruv, () => [0.3, 0.24, 0.18]); roofs.box(x - 0.07, x + 0.07, top - 0.16, top, -0.1, e - 0.05, 'fdlr', ruv, () => [0.3, 0.24, 0.18]); }

  // ---- the dome on its drum, and the minarets: turned shapes with painted vertices
  const c = new Color(), casters = [], solids = [], meshes = [];
  const glaze = wrap(new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 }), 'dome'), plast = wrap(new MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }), 'min');
  const put = (g, m, x, y, z, cast = true) => { const o = new Mesh(g, m); o.position.set(...roofs.w(x, y, z)); meshes.push(o); if (cast) casters.push(o); return o; };
  const paint = (g, f) => { const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { f(c, Math.atan2(p.getZ(i), p.getX(i)), p.getY(i), Math.hypot(p.getX(i), p.getZ(i))); a.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g; };
  const Y = top + th, V2 = (a) => a.map(([x, y]) => new Vector2(x, y));
  // the drum: a pale tier with arched green niches, a cornice, then a low ochre and blue-grey band (flickr068)
  const DR = 3.75;
  put(paint(new LatheGeometry(V2([[DR, 0], [DR, 0.15], [DR, 1.55], [DR + 0.14, 1.6], [DR + 0.14, 1.75], [DR - 0.05, 1.8], [DR - 0.05, 2.15], [DR - 0.02, 2.16], [DR - 0.02, 2.5], [DR + 0.1, 2.55], [DR + 0.1, 2.68], [DR - 0.1, 2.7]]), 48), (k, a, y) => { y < 1.58 ? k.set('#c9ccc3') : y < 1.78 ? k.set('#8fa9a4') : y < 2.155 ? k.set('#7fa39b') : k.set('#a9905a'); k.multiplyScalar(0.86 + 0.2 * fbm(vn, a * 4, y * 2, 2)); }), plast, dx, Y, dz);
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2, at = (b, y, rr) => [dx + Math.sin(b) * rr, Y + y, dz + Math.cos(b) * rr], n = [Math.sin(a), 0, Math.cos(a)], w = 0.13; wins.quad(at(a - w, 0.25, DR + 0.02), at(a + w, 0.25, DR + 0.02), at(a + w, 1.45, DR + 0.02), at(a - w, 1.45, DR + 0.02), n, cellUV(CELL.arch, 0, 0, 1, 1), [0.45, 0.85, 0.72], { aLit: 0, aSeed: 0 }); }
  // the dome: weathered pale green, a soft swell over the drum, its sheets showing as faint seams, and a finial of balls
  const prof = [[3.6, 0]]; for (let i = 0; i <= 26; i++) { const t = i / 26; prof.push([Math.max(0.1, 3.66 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.15)), 0.58) * (1 + 0.085 * Math.sin(Math.min(1, t * 1.9) * Math.PI))), 0.05 + t * 4.65 + 0.4 * Math.pow(t, 9)]); }
  prof.push([0.14, 5.25], [0.27, 5.42], [0.14, 5.6], [0.08, 5.75], [0.19, 5.9], [0.07, 6.06], [0.03, 6.7], [0, 6.75]);
  const g1 = new Color('#708f80'), g2 = new Color('#9cb0a0');
  put(paint(new LatheGeometry(V2(prof), 64), (k, a, y) => { const seam = Math.pow(Math.abs(Math.cos(a * 8)), 60), st = fbm(vn, a * 3.1 + 4, y * 0.5, 3); k.copy(g1).lerp(g2, Math.min(1, Math.max(0, (st - 0.35) * 2.2))).multiplyScalar(1 - 0.2 * seam); if (y > 5.18) k.set('#6d7a55'); }), glaze, dx, Y + 2.68, dz);
  // the minarets: smooth olive-yellow plaster, hardly tapering, an eight-sided lantern of coloured panes, a flat grey cap
  const MH = 9, pane = ['#b8332c', '#dfe6e4', '#2f8f6a', '#5fb7c4'], olive = new Color('#a8914c'), dark = new Color('#7d7040');
  const MZ = dz - 4.3;
  for (const sx of [-3.95, 3.95]) {
    put(paint(new CylinderGeometry(1.05, 1.24, MH, 26, 24), (k, a, y) => { const st = fbm(vn, a * 2.4 + sx, y * 0.16, 3), t = y / MH + 0.5; k.copy(olive).lerp(dark, Math.min(1, Math.max(0, (st - 0.45) * 2.4 + 0.5 * Math.pow(t, 10) + 0.35 * Math.pow(1 - t, 6)))); }), plast, dx + sx, Y + MH / 2, MZ);
    put(paint(new CylinderGeometry(1.14, 1.08, 0.22, 26), (k) => k.set('#8b7d4c')), plast, dx + sx, Y + MH + 0.08, MZ);
    const lg = new CylinderGeometry(0.84, 0.84, 1.15, 8, 1, true).toNonIndexed(); { const p = lg.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { c.set(pane[Math.floor(i / 6) % 4]); a.set([c.r, c.g, c.b], i * 3); } lg.setAttribute('color', new Float32BufferAttribute(a, 3)); lg.computeVertexNormals(); }
    const L = put(lg, null, dx + sx, Y + MH + 0.76, MZ, false); L.userData.lantern = true;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = dx + sx + Math.sin(a) * 0.86, z = MZ + Math.cos(a) * 0.86; roofs.box(x - 0.05, x + 0.05, Y + MH + 0.18, Y + MH + 1.36, z - 0.05, z + 0.05, 'fblr', ruv, () => [0.2, 0.26, 0.24]); }
    put(paint(new LatheGeometry(V2([[0.8, 0], [1.14, 0.02], [1.12, 0.14], [0.7, 0.36], [0.1, 0.52], [0.05, 0.8], [0, 0.82]]), 8), (k) => k.set('#77817f')), plast, dx + sx, Y + MH + 1.34, MZ);
  }
  const lantern = new MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0 });
  lantern.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb;'); };
  for (const o of meshes) if (o.userData.lantern) o.material = lantern;

  // ---- inside: the hall under the dome, entered from the yard
  const iw = new Geo({ aW: 4 }), floor = new Geo(), ic = new Geo(), X0 = Math.max(-hw + 0.4, dx - 6), X1 = Math.min(hw - 0.4, dx + 6), Z0 = -D + 0.4, Z1 = -0.6, H = top - f0 - 0.2, y = (v) => f0 + v;
  for (const G of [iw, floor, ic]) G.setFrame(O, Rv, Uv, Fv);
  const white = [0.8, 0.77, 0.7], ex = { aW: [2.5, 2.5, 0.1, 0.95] }, buv = (f, x, yy, z) => [(f === 'f' || f === 'b' ? x : z) / 6, 0.2 + yy / 24], wc = () => white;
  iw.box(X0, X1, y(0), y(H), Z1, Z1 + 0.01, 'b', buv, wc, ex); iw.box(X0 - 0.01, X0, y(0), y(H), Z0, Z1, 'r', buv, wc, ex); iw.box(X1, X1 + 0.01, y(0), y(H), Z0, Z1, 'l', buv, wc, ex);
  for (const [a, b, v0, v1] of [[X0, dx - DW, 0, H], [dx + DW, X1, 0, H], [dx - DW, dx + DW, DH, H]]) iw.box(a, b, y(v0), y(v1), Z0 - 0.01, Z0, 'f', buv, wc, ex);
  const tile = [0.16, 0.34, 0.33], dd = 0.03, dado = 1.2, FU = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (const [a, b, z, n] of [[X0, X1, Z1 - dd, -1], [X0, dx - DW, Z0 + dd, 1], [dx + DW, X1, Z0 + dd, 1]]) kit.quadN(ic, [a, y(0), z], [b, y(0), z], [b, y(dado), z], [a, y(dado), z], [0, 0, n], FU, tile);
  for (const [x, n] of [[X0 + dd, 1], [X1 - dd, -1]]) kit.quadN(ic, [x, y(0), Z0], [x, y(0), Z1], [x, y(dado), Z1], [x, y(dado), Z0], [n, 0, 0], FU, tile);
  // the ceiling: boards on beams, open under the dome
  const board = [0.4, 0.28, 0.18];
  for (const [a, b, z0, z1] of [[X0, dx - q, Z0, Z1], [dx + q, X1, Z0, Z1], [dx - q, dx + q, Z0, dz - q], [dx - q, dx + q, dz + q, Z1]]) if (b > a && z1 > z0) kit.quadN(ic, [a, y(H), z0], [b, y(H), z0], [b, y(H), z1], [a, y(H), z1], [0, -1, 0], FU, board);
  for (let z = Z0 + 0.7; z < Z1 - 0.3; z += 1.15) for (const [a, b] of Math.abs(z - dz) < q + 0.15 ? [[X0, dx - q], [dx + q, X1]] : [[X0, X1]]) ic.box(a, b, y(H - 0.2), y(H), z - 0.09, z + 0.09, 'fbd', ruv, () => [0.27, 0.18, 0.11]);
  for (const [a, b, z0, z1] of [[dx - q - 0.15, dx + q + 0.15, dz - q - 0.15, dz - q], [dx - q - 0.15, dx + q + 0.15, dz + q, dz + q + 0.15], [dx - q - 0.15, dx - q, dz - q, dz + q], [dx + q, dx + q + 0.15, dz - q, dz + q]]) ic.box(a, b, y(H - 0.35), y(H + 0.6), z0, z1, 'fblrd', ruv, () => [0.3, 0.2, 0.12]);
  // four timber columns round the tomb carry the ceiling where the dome opens
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = dx + sx * (q + 0.1), z = dz + sz * (q + 0.1); ic.box(x - 0.14, x + 0.14, y(0), y(H - 0.35), z - 0.14, z + 0.14, 'fblr', ruv, () => [0.34, 0.23, 0.14]); ic.box(x - 0.3, x + 0.3, y(H - 0.6), y(H - 0.35), z - 0.3, z + 0.3, 'fblrd', ruv, () => [0.3, 0.2, 0.12]); }
  const inner = new SphereGeometry(3.05, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2); inner.scale(1, 1.25, 1);
  const shell = new Mesh(inner, new MeshStandardMaterial({ color: 0xcfd6cc, roughness: 0.9, side: BackSide })); shell.position.set(...roofs.w(dx, Y + 2.3, dz)); meshes.push(shell);
  const ring = new Mesh(new CylinderGeometry(3.05, 3.05, 2.6, 32, 1, true), shell.material); ring.position.set(...roofs.w(dx, Y + 1.0, dz)); meshes.push(ring);
  // the floor, out through the doorway, and its carpets
  floor.box(X0, X1, y(-0.1), y(0.02), Z0, Z1, 't', ruv, () => [0.34, 0.28, 0.22]); floor.box(dx - DW - 0.3, dx + DW + 0.3, y(-0.3), y(0.012), -D - 2.3, -D, 'bt', ruv, () => [0.42, 0.4, 0.36]); floor.box(dx - DW, dx + DW, y(-0.1), y(0.02), -D, Z0, 't', ruv, () => [0.42, 0.4, 0.36]);
  const reds = [[0.24, 0.05, 0.045], [0.2, 0.06, 0.06], [0.26, 0.085, 0.055], [0.075, 0.08, 0.14]];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = X0 + 0.25 + i * (X1 - X0 - 0.4) / 4, z = Z0 + 0.5 + j * (Z1 - Z0 - 0.7) / 4, w = (X1 - X0 - 0.4) / 4 - 0.12, d = (Z1 - Z0 - 0.7) / 4 - 0.12, k = reds[(i * 3 + j) % 4], k2 = reds[(i * 3 + j + 2) % 4]; floor.box(x, x + w, y(0.02), y(0.035), z, z + d, 't', ruv, () => k); floor.box(x + 0.22, x + w - 0.22, y(0.02), y(0.04), z + 0.22, z + d - 0.22, 't', ruv, () => k2.map((v) => v * 0.8 + 0.05)); floor.box(x + 0.34, x + w - 0.34, y(0.02), y(0.045), z + 0.34, z + d - 0.34, 't', ruv, () => k); }
  // the tomb under the dome: a plinth, a grille cage, a cornice, the green cloth within, and a lamp above
  const W = 1.35, L = 0.95, T = 2.15;
  floor.box(dx - W - 0.12, dx + W + 0.12, y(0), y(0.26), dz - L - 0.12, dz + L + 0.12, 'flrbt', ruv, () => [0.55, 0.53, 0.5]);
  for (const [a, b, n] of [[[-W, L], [W, L], [0, 0, 1]], [[W, -L], [-W, -L], [0, 0, -1]], [[W, L], [W, -L], [1, 0, 0]], [[-W, -L], [-W, L], [-1, 0, 0]]]) kit.quadN(wins, [dx + a[0], y(0.26), dz + a[1]], [dx + b[0], y(0.26), dz + b[1]], [dx + b[0], y(T), dz + b[1]], [dx + a[0], y(T), dz + a[1]], n, cellUV(CELL.grille, 0, 0, 1, 1), [1, 1, 1], { aLit: 0, aSeed: 0 });
  ic.box(dx - W - 0.08, dx + W + 0.08, y(T), y(T + 0.28), dz - L - 0.08, dz + L + 0.08, 'flrbtd', ruv, () => [0.12, 0.34, 0.25]);
  ic.box(dx - W + 0.3, dx + W - 0.3, y(0.26), y(1.05), dz - L + 0.25, dz + L - 0.25, 'flrbt', ruv, () => [0.1, 0.3, 0.18]);
  // windows of the hall on the valley side, seen from within
  for (let i = 0; i < 4; i++) { const x = X0 + 1.6 + i * (X1 - X0 - 4) / 3; kit.quadN(wins, [x, y(1.6), Z1 - 0.02], [x + 1.2, y(1.6), Z1 - 0.02], [x + 1.2, y(4.0), Z1 - 0.02], [x, y(4.0), Z1 - 0.02], [0, 0, -1], cellUV(CELL.orsi, 0, 0, 1, 1), [1.5, 1.5, 1.4], { aLit: 0, aSeed: 0 }); }
  lampList.push([...roofs.w(dx, y(H - 0.9), dz), 0.75, 1], [...roofs.w(dx - 4, y(3.6), dz), 0.4, 1], [...roofs.w(dx + 4, y(3.6), dz), 0.4, 1]);
  // by night the dome and its drum are washed green, the balcony and the door lit white
  lampList.push([...roofs.w(dx, Y + 2.5, dz + 5.6), 2.6, 2], [...roofs.w(dx - 5.5, Y + 2, dz), 2.0, 2], [...roofs.w(dx + 5.5, Y + 2, dz), 2.0, 2], [...roofs.w(dx, f0 + 5.4, -D - 0.5), 0.8, 1], [...roofs.w(dx + 1.4, f0 + 2.6, -D - 0.6), 0.6, 1], [...roofs.w(dx + 9, f0 + 5, -D - 1.6), 1.2, 2]);

  const bk = (g, m) => { const o = new Mesh(bake(g.build()), m); meshes.push(o); return o; };
  const inWalls = bk(iw, wallMat), inCeil = bk(ic, timberMat), inFloor = bk(floor, timberMat);
  const at = (x, z) => { const p = roofs.w(x, 0, z); return [p[0], p[2]]; };
  return {
    meshes, casters, glaze, plast, lantern, inFloor, solids: [inWalls, ...casters], tomb: [...at(dx, dz), 1.75], lights: shell.material,
    bounds: [at(X0 - 0.5, 0), at(X1 + 0.5, 0), at(X1 + 0.5, -D - 3.5), at(X0 - 0.5, -D - 3.5)], door: at(dx, -D - 2.6), inside: at(dx + 1.2, Z0 + 1.4), floorY: h.yb + f0,
  };
}

// seen alone (the part viewer)
export function build() {
  const env = writers(77), mats = materials(), h = { x: 0, z: 0, w: 33.1, D: 14, rx: 1, rz: 0, fx: 0, fz: 1, yb: 0, T: 4, topRel: 10.6 };
  const [xl, nl, xr, nr] = SHRINE.front; h.x = (xl + xr) / 2; h.z = -(nl + nr) / 2;
  const s = shrine(env, h, { wallMat: mats.wall, roofMat: mats.roof, timberMat: mats.timber }), g = group(env, mats); for (const m of s.meshes) g.add(m);
  for (const o of g.children) o.position.x -= h.x, o.position.z -= h.z;
  const up = g.userData.applyColors; g.userData.applyColors = (col, night) => { up(col, night); s.lantern.emissiveIntensity = night * 1.6; };
  return g;
}
