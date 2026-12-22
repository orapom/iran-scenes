// The gatehouse (sardar) of Shazdeh Garden (r62, r64-r82, r84-r86, plans and elevation r46): two storeys, 21.7 m wide. The outer front
// flat: tiled below, with the portal between twin columns, two big blind arches and two small niches; above, an open
// arcade of white columns under a wooden eave. The garden side waves: two three-sided bays with the door's wall drawn back
// between them, tiled niches below, open loggias above. Inside: the passage through a square vestibule under a low plaster
// dome of folded kites, rooms either side, a stair in the left-hand front room, and upstairs verandas on all sides round
// two rooms and an open middle hall. The upper floor is a floor of its own in explore mode (userData.upper).
import { Group, Mesh, MeshStandardMaterial, MeshLambertMaterial, Shape, ExtrudeGeometry, BufferGeometry, Float32BufferAttribute, BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shared, stonework, nightGlow } from './context.js';
import { wall, gather, leaf, panel, column, rail, planar, frame } from './walls.js';
import { frontTiles, gardenTiles, lunette, brickwork, FRONT_W, GARDEN, F as FO } from './gate-tiles.js';
import { joinery, lightJoinery } from './joinery.js';
import { indoor, clayTiles } from './indoors.js';
import { furnishing } from './furniture.js';
import { mudTexture } from './boundary.js';
import { BRK_M } from './tex.js';
import { FACE } from './gate-plan.js';

export const meta = {
  id: 'shazdeh-garden/gatehouse', name: { fa: 'سردر باغ', en: 'The gatehouse' }, kind: 'building', place: 'shazdeh-garden', made: 'code',
  size: { w: 23, d: 17.9, h: 11.8 }, sources: ['places/shazdeh-garden/NOTES.md#gatehouse'], budget: { tris: 60000 },
};
export const ZF = 18.7, FLOOR2 = 5.1, HU = 5.4, HX = 0.9, HL = 4.95;
const LINE = [...FACE, ...FACE.slice().reverse().map(([x, z]) => [-x, z])];

export function build(ctx) {
  const S = shared(ctx), stone = stonework(S), W = gather(), group = new Group(), Fu = furnishing(S), y2 = FLOOR2;
  // night: small floods at the wall's foot (r81, r82, r84), the tiles between them dim
  const flood = (m, key) => { m.onBeforeCompile = (sh) => { sh.uniforms.uLamp = S.U.uLamp; sh.uniforms.uLampCol = S.U.uLampCol; sh.uniforms.uDay = S.U.uDay;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <project_vertex>', '#include <project_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq; uniform float uLamp, uDay; uniform vec3 uLampCol;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += uDay * diffuseColor.rgb * 0.30;
      if (uLamp > 0.001) { float dx = mod(vWq.x + 0.95, 1.9) - 0.95, w = 0.35 + 0.3 * vWq.y; totalEmissiveRadiance += uLamp * uLampCol * diffuseColor.rgb * (0.16 + 0.9 * exp(-max(vWq.y, 0.0) * 0.6) * exp(-dx * dx / (w * w)) + 0.3 * exp(-abs(vWq.y - 5.4) * 0.8)); }`); };
    m.customProgramCacheKey = () => 'shz-gate-' + key; return m; };
  const std = (o, key) => flood(new MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o }), key);
  const plaster = indoor(S, { color: 0xf0dfc8 }, { key: 'gw', day: 1.6, night: 1.25, floors: [[0, 4.6], [y2, 4.9]] });
  const mats = { front: std({ map: frontTiles(), roughness: 0.5 }, 'f'), garden: std({ map: gardenTiles(), roughness: 0.5 }, 'g'), brick: std({ map: brickwork(), color: 0xffffff }, 'b'), white: std({ color: 0xf0e2cc }, 'w'), in: plaster,
    ceil: indoor(S, { color: 0xefe2cc, side: 2 }, { key: 'gc', day: 1.9, night: 1.3 }), relief: indoor(S, { color: 0xe2c69c, side: 2, flatShading: true }, { key: 'rel', day: 1.45, night: 0.9, relief: true }), wood: new MeshStandardMaterial({ color: 0x5b3823, roughness: 0.8, metalness: 0 }), roof: new MeshStandardMaterial({ map: mudTexture(256, 409), color: 0xf2e8de, roughness: 1, metalness: 0 }) };
  const doors = [], put = (o, w, d, kind) => { const J = joinery(S, +o.w.toFixed(2), +(o.top - (o.y0 ?? 0)).toFixed(2), kind); doors.push([leaf(o, w, d), J.out], [leaf(o, w, d + 0.05), J.ins]); };

  // ------------------------------------------------------------------ the outer front, below
  {
    const o = [FO.door, ...[1, -1].flatMap((s) => [{ ...FO.big, c: s * FO.big.c }, { ...FO.small, c: s * FO.small.c }])].map((q) => ({ ...q, c: q.c + FRONT_W }));
    const w = W.add(wall({ a: [-FRONT_W, ZF], b: [FRONT_W, ZF], y0: 0, h: HL, t: 0.5, holes: o, u0: -FRONT_W }), 'front', 'in', 'brick'); for (const q of o.slice(1)) W.put('front', panel(q, w, 0.16, -FRONT_W));
    // the door case, open, its two leaves folded back, the lunette with the garden's name
    const L = leaf({ c: FRONT_W, w: 2.0, y0: 2.25, top: 3.25, rise: 1.0 }, w, 0.2); group.add(new Mesh(L, std({ map: lunette(), roughness: 0.4 }, 'l')));
    W.box('wood', -1.05, 1.05, 2.14, 2.27, ZF - 0.12, ZF - 0.32); for (const s of [1, -1]) { W.box('wood', s * 0.99 - 0.07, s * 0.99 + 0.07, 0, 2.2, ZF - 0.12, ZF - 0.32); W.box('wood', s * 0.93 - 0.03, s * 0.93 + 0.03, 0.02, 2.13, ZF - 0.34, ZF - 1.25); }
    for (const s of [1, -1]) {   // the twin columns on their tiled pedestals, and the block over them
      const g = new BoxGeometry(1.2, 1.0, 0.62).toNonIndexed(), p = g.attributes.position, uv = g.attributes.uv; g.translate(s * 3.37, 0.5, ZF + 0.31); for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + (Math.abs(g.attributes.normal.getX(i)) > 0.5 ? p.getZ(i) - ZF - 0.3 : 0), Math.min(0.98, p.getY(i))); W.put('front', g);
      for (const x of [2.99, 3.75]) { const c = column(0.12, 3.15, 14); c.translate(s * x, 1.0, ZF + 0.31); W.put('white', planar(c.toNonIndexed())); } W.box('white', s * 3.37 - 0.62, s * 3.37 + 0.62, 4.12, 4.24, ZF + 0.62, ZF); W.box('brick', s * 3.37 - 0.58, s * 3.37 + 0.58, 4.24, HL - 0.1, ZF + 0.56, ZF);
    }
    W.box('white', -4.1, 4.1, HL - 0.12, y2, ZF + 0.75, ZF - 0.2); W.box('white', -FRONT_W - 0.1, FRONT_W + 0.1, HL - 0.12, y2, ZF + 0.3, ZF - 0.2); for (let x = -10.6; x <= 10.61; x += 0.53) W.box('white', x - 0.05, x + 0.05, HL - 0.3, HL - 0.1, ZF + (Math.abs(x) < 4 ? 0.6 : 0.25), ZF);
  }
  // an arcade on columns: the wall over the springing, columns under its piers, a balustrade between
  const SPR = 2.35;
  const arcade = (a, b, H, arches, cols, { t = 0.42, back = 'in' } = {}) => {
    const w = W.add(wall({ a, b, y0: y2 + SPR, h: H - SPR, t, holes: arches.map((o) => ({ c: o.c, w: o.w, y0: 0, top: o.top - SPR, rise: Math.min(o.w / 2, o.top - SPR - 0.02) })).concat(arches.filter((o) => o.eye).map((o) => ({ c: o.c, w: 0.42, y0: o.eye - SPR - 0.42, top: o.eye - SPR, kind: 'circ' }))) }), 'brick', back, 'in');
    for (const o of arches) W.put('white', ...frame({ c: o.c, w: o.w, y0: 0, top: o.top - SPR, rise: Math.min(o.w / 2, o.top - SPR - 0.02) }, w, 0.09, 0.03));
    const L = w.L, at = (u, d) => [a[0] + (b[0] - a[0]) * u / L - w.M.elements[8] * d, a[1] + (b[1] - a[1]) * u / L - w.M.elements[10] * d];
    for (const u of cols) { const c = column(0.1, SPR, 12), [x, z] = at(u, t / 2); c.translate(x, y2, z); W.put('white', planar(c.toNonIndexed())); }
    for (const o of arches) for (const g of rail(at(o.c - o.w / 2, 0.12), at(o.c + o.w / 2, 0.12), y2, 0.62, 0.17, 0.035)) W.put('wood', g); return w;
  };
  // the front arcade: a tall arch in the middle, small, wide and small again on each side
  { const A = [{ c: 0, w: 3.0, top: 4.4 }], C = [1.68, -1.68]; for (const s of [1, -1]) { A.push({ c: s * 2.4, w: 1.15, top: 3.45, eye: 4.3 }, { c: s * 5.75, w: 3.05, top: 3.95 }, { c: s * 9.0, w: 1.5, top: 3.35, eye: 4.45 }); C.push(s * 3.16, s * 4.02, s * 7.46, s * 8.06, s * 9.98); }
    const inn = A.filter((o) => Math.abs(o.c) < 3.6), shift = (l, d) => l.map((o) => ({ ...o, c: o.c + d }));
    arcade([-3.6, ZF], [3.6, ZF], HU + HX, shift(inn, 3.6), C.filter((x) => Math.abs(x) < 3.6).map((x) => x + 3.6));
    for (const s of [1, -1]) { const x0 = s > 0 ? 3.6 : -FRONT_W, x1 = s > 0 ? FRONT_W : -3.6; arcade([x0, ZF], [x1, ZF], HU, shift(A.filter((o) => o.c * s > 3.6), -x0), C.filter((x) => x * s > 3.6).map((x) => x - x0)); W.box('brick', s * 10.42 - 0.43, s * 10.42 + 0.43, y2, y2 + SPR, ZF, ZF - 0.42); } }
  // ------------------------------------------------------------------ the garden face
  { let u = 0; const n = LINE.length - 1; const len = [...GARDEN.slice(0, 6), 2.7, ...GARDEN.slice(0, 6).reverse()];
    for (let i = 0; i < n; i++) {
      const a = LINE[i], b = LINE[i + 1], k = i < 6 ? i : i === 6 ? 6 : 12 - i, L = Math.hypot(b[0] - a[0], b[1] - a[1]), mid = L / 2;
      const low = k === 0 ? { c: mid, w: 1.45, y0: 0, top: 3.05 } : k === 6 ? { c: mid, w: 2.1, y0: 0, top: 4.0 } : k === 5 ? { c: mid, w: 1.02, y0: 0.92, top: 3.55, kind: 'point', rise: 0.62 } : k === 1 ? null : { c: mid, w: 1.22, y0: 0.52, top: 3.15 };
      const w = W.add(wall({ a, b, y0: 0, h: HL, t: 0.45, holes: low ? [low] : [], u0: u }), 'garden', 'in', k === 5 ? 'brick' : 'white');
      if (k === 5) W.put('garden', panel(low, w, 0.2, u)); if (k === 0 || k === 3) put(low, w, 0.36, k === 0 ? 'door' : 'glazed'); else if (k === 2 || k === 4) W.put('in', leaf(low, w, 0.38).toNonIndexed());
      if (k === 6) { W.put('white', leaf({ c: mid, w: 2.1, y0: 2.7, top: 4.0, rise: 1.05 }, w, 0.25).toNonIndexed()); W.box('wood', -1.05, 1.05, 2.58, 2.72, 4.75, 4.95); for (const s of [1, -1]) W.box('wood', s * 0.98 - 0.07, s * 0.98 + 0.07, 0, 2.6, 4.75, 4.95); }
      const up = k === 0 ? [{ c: mid, w: 2.0, top: 3.5, eye: 4.5 }] : k === 6 ? [{ c: mid, w: 2.3, top: 4.2 }] : k === 5 ? [{ c: mid, w: 1.4, top: 3.4, eye: 4.5 }] : k === 1 ? [] : [{ c: mid, w: 1.5, top: 3.35, eye: 4.4 }], H = k >= 5 ? HU + HX : HU;
      if (k === 1) W.add(wall({ a, b, y0: y2, h: HU, t: 0.4 }), 'brick', 'in', 'brick'); else arcade(a, b, H, up, k === 0 ? [0.42, L - 0.42] : k === 6 ? [0.12, L - 0.12] : k === 5 ? [0.2] : [0.13, L - 0.13], { t: 0.36 });
      u += len[i];
    } }
  // the side walls: blind below, arches above
  for (const s of [1, -1]) { const a = s > 0 ? [FRONT_W, ZF] : [-FRONT_W, 4.5], b = s > 0 ? [FRONT_W, 4.5] : [-FRONT_W, ZF]; W.add(wall({ a, b, y0: 0, h: HL, t: 0.45 }), 'brick', 'in', 'brick'); const L = ZF - 4.5; arcade(a, b, HU, [2.6, 5.6, 8.6, 11.6].map((c) => ({ c, w: 2.1, top: 3.5 })), [1.1, 4.1, 7.1, 10.1, 13.1]); W.box('brick', s * 10.64 - 0.21, s * 10.64 + 0.21, y2, y2 + SPR, ZF, ZF - 0.9); W.box('brick', s * 10.64 - 0.21, s * 10.64 + 0.21, y2, y2 + SPR, 5.2, 4.5); void L; }

  // ------------------------------------------------------------------ the roof and its wooden eaves
  const slab = (P, y, t, key) => { const sh = new Shape(); P.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); const g = new ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); W.put(key, planar(g.index ? g.toNonIndexed() : g)); };
  const off = (P, d) => P.map((p, i) => { const a = P[(i - 1 + P.length) % P.length], b = P[(i + 1) % P.length], n = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, m = n(a, p), k = n(p, b), q = 1 + m[0] * k[0] + m[1] * k[1]; return [p[0] - (m[0] + k[0]) / q * d, p[1] - (m[1] + k[1]) / q * d]; });
  const ring = [...LINE.slice().reverse(), [FRONT_W, ZF], [-FRONT_W, ZF]].reverse(), mid = [[-3.6, ZF], [3.6, ZF], [3.2, 4.05], [1.35, 4.6], [-1.35, 4.6], [-3.2, 4.05]];
  // the balcony's edge all round, a white cornice over the tiles
  { const k = ring.reduce((q, p, i) => { const n = ring[(i + 1) % ring.length]; return q + p[0] * n[1] - n[0] * p[1]; }, 0) > 0 ? 1 : -1, to = (P, S2) => { P.forEach(([x, z], i) => (i ? S2.lineTo(x, -z) : S2.moveTo(x, -z))); return S2; };
    for (const [d, y, t] of [[0.32, HL - 0.02, 0.17], [0.18, HL - 0.12, 0.1]]) { const sh = to(off(ring, d * k), new Shape()); sh.holes.push(to(off(ring, -0.3 * k), new Shape())); const g = new ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); W.put('white', planar(g.index ? g.toNonIndexed() : g)); } }
  const sgn = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1, eT = y2 + HU;
  for (const [P, y] of [[ring, eT], [mid, eT + HX]]) { const k = sgn(P); slab(off(P, 0.62 * k), y, 0.09, 'wood'); slab(off(P, 0.7 * k), y + 0.09, 0.13, 'brick'); slab(off(P, 0.2 * k), y + 0.2, 0.16, 'roof'); slab(off(P, -0.35 * k), y - 0.12, 0.1, 'in');
    const E = off(P, 0.3 * k), Q = off(P, 0.58 * k); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length, l = Math.hypot(E[j][0] - E[i][0], E[j][1] - E[i][1]), n = Math.floor(l / 0.42); if (P === mid && (i === 1 || i === 5)) continue; for (let q = 1; q < n; q++) { const f = q / n, ax = E[i][0] + (E[j][0] - E[i][0]) * f, az = E[i][1] + (E[j][1] - E[i][1]) * f, g = new BoxGeometry(0.07, 0.13, 0.6); g.rotateY(Math.atan2(Q[i][0] - E[i][0] + Q[j][0] - E[j][0], Q[i][1] - E[i][1] + Q[j][1] - E[j][1])); g.translate(ax, y - 0.07, az); W.put('wood', planar(g.toNonIndexed())); } } }
  for (const s of [1, -1]) { const w = W.add(wall({ a: s > 0 ? [3.6, ZF] : [-3.2, 4.05], b: s > 0 ? [3.2, 4.05] : [-3.6, ZF], y0: eT + 0.2, h: HX - 0.2, t: 0.3 }), 'brick', null, 'brick'); void w; }

  // ------------------------------------------------------------------ inside, below: the passage and its vestibule, the rooms
  const zc = 11.2, hw = 3.1, H0 = 4.6;
  for (const s of [1, -1]) {
    const flip = (z0, z1, x) => (s > 0 ? { a: [x, z0], b: [x, z1] } : { a: [-x, z1], b: [-x, z0] });
    W.add(wall({ ...flip(5.0, zc - hw, 1.55), y0: 0, h: H0, t: 0.3 }), 'in', 'in', 'in'); W.add(wall({ ...flip(zc + hw, ZF - 0.5, 1.55), y0: 0, h: H0, t: 0.3 }), 'in', 'in', 'in');   // passage walls (their back faces look into it)
    // the vestibule's side: a deep arch with the door into the room behind it
    W.add(wall({ ...flip(zc - hw, zc + hw, hw + 0.75), y0: 0, h: H0, t: 0.3, holes: [{ c: hw, w: 1.05, y0: 0, top: 2.3 }] }), 'in', 'in', 'in');
    W.add(wall({ ...flip(zc - hw, zc + hw, hw), y0: 0, h: H0, t: 0.02, holes: [{ c: hw, w: 2.9, y0: 0, top: 3.35, kind: 'point', rise: 1.35 }] }), null, 'in', null);
    for (const q of [-1, 1]) W.box('in', s * (hw + 0.36) - 0.38, s * (hw + 0.36) + 0.38, 0, H0, zc + q * 2.28 + 0.82, zc + q * 2.28 - 0.82);
    W.box('in', s * (hw + 0.36) - 0.38, s * (hw + 0.36) + 0.38, 3.36, H0, zc + 1.6, zc - 1.6);
    // the ends of the vestibule, either side of the passages, with their pointed arches
    for (const q of [-1, 1]) { const z = zc + q * hw; W.add(wall({ a: q < 0 ? [-hw, z] : [hw, z], b: q < 0 ? [hw, z] : [-hw, z], y0: 0, h: H0, t: 0.05, holes: [{ c: hw, w: 2.5, y0: 0, top: 3.4, kind: 'point', rise: 1.2 }] }), 'in', 'in', 'in'); W.box('in', s * 1.4 - (s > 0 ? 0 : 1.75), s * 1.4 + (s > 0 ? 1.75 : 0), 0, H0, z + 0.06, z - 0.06); }
    // the wall between the garden room and the front room
    W.add(wall({ a: s > 0 ? [hw + 1.05, 12.7] : [-10.4, 12.7], b: s > 0 ? [10.4, 12.7] : [-hw - 1.05, 12.7], y0: 0, h: H0, t: 0.3, holes: [{ c: s > 0 ? 1.4 : 10.4 - hw - 1.05 - 1.4, w: 1.0, y0: 0, top: 2.2 }] }), 'in', 'in', 'in');
    W.box('in', s * 3.85 - 0.02, s * 3.85 + 0.02, 0, H0, ZF - 0.5, 14.2); W.box('in', s * 3.85 - 0.02, s * 3.85 + 0.02, 0, H0, 8.2, 4.2);
    if (s > 0) W.box('ceil', 1.85, 10.4, H0 - 0.02, H0, ZF - 0.4, 3.0); else { W.box('ceil', -10.4, -1.85, H0 - 0.02, H0, 12.8, 3.0); W.box('ceil', -7.8, -1.85, H0 - 0.02, H0, ZF - 0.4, 12.8); }
  }
  // the passage's barrel ends and the dome: rings of folded kites closing to a whorl
  W.box('ceil', -1.6, 1.6, 3.42, 3.47, zc - hw, 4.7); W.box('ceil', -1.6, 1.6, 3.42, 3.47, ZF - 0.4, zc + hw);
  { const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c), n = 32, R = [3.12, 2.95, 2.62, 2.24, 1.86, 1.5, 1.16, 0.86, 0.0], V = [3.42, 3.62, 3.86, 4.06, 4.22, 4.34, 4.42, 4.47, 4.52];
    const pt = (i, k, lift = 0) => { const a = (k + (i % 2) * 0.5) / n * Math.PI * 2, r = R[i]; return [Math.cos(a) * r, V[i] + lift, zc + Math.sin(a) * r]; };
    for (let i = 0; i + 2 < R.length; i++) for (let k = 0; k < n; k++) { const o = i % 2, a = pt(i, k), b = pt(i + 1, k + o - 1), c = pt(i + 1, k + o), d = i + 2 < R.length - 1 ? pt(i + 2, k) : pt(i + 2, k), m = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + 0.12, (b[2] + c[2]) / 2]; tri(a, b, m); tri(a, m, c); tri(b, d, m); tri(c, m, d); }
    for (let k = 0; k < n; k++) tri(pt(0, k), pt(0, k + 1), pt(1, k));
    // the spandrels: fans of folds from each corner to the ring
    for (let k = 0; k < n; k++) { const a = pt(0, k), b = pt(0, k + 1), am = Math.atan2(a[2] + b[2] - 2 * zc, a[0] + b[0]), q = Math.floor(am / (Math.PI / 2)), ca = q * Math.PI / 2 + Math.PI / 4, C = [Math.sign(Math.cos(ca)) * 3.12, 3.0, zc + Math.sign(Math.sin(ca)) * 3.12], m = [(a[0] + b[0]) / 2 * 0.985, 3.52, zc + ((a[2] + b[2]) / 2 - zc) * 0.985]; tri(a, C, m); tri(m, C, b); }
    // the whorl in the middle
    for (let k = 0; k < 20; k++) for (let j = 0; j < 8; j++) { const f = (q, e) => { const r = 0.1 + q / 8 * 0.74, a = k / 20 * 6.283 + q * 0.16 + e * 0.11; return [Math.cos(a) * r, 4.45 - (e ? 0.0 : 0.045), zc + Math.sin(a) * r]; }; tri(f(j, 0), f(j + 1, 0), f(j + 1, 1)); tri(f(j, 0), f(j + 1, 1), f(j, 1)); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); W.put('relief', g);
    W.box('ceil', -3.3, 3.3, 4.56, 4.6, zc + 3.3, zc - 3.3); }

  // ------------------------------------------------------------------ inside, above: two rooms round the open hall
  for (const s of [1, -1]) {
    const x0 = s > 0 ? 3.6 : -7.7, x1 = s > 0 ? 7.7 : -3.6, L = 4.1, d = { c: L / 2 + s * 0.05, w: 1.05, y0: 0, top: 2.5 };
    for (const [z, dir] of [[15.6, 1], [8.4, -1]]) { const w = W.add(wall({ a: dir > 0 ? [x0, z] : [x1, z], b: dir > 0 ? [x1, z] : [x0, z], y0: y2, h: 4.85, t: 0.35, holes: [d, ...[-1.2, 1.2].map((q) => ({ c: L / 2 + q, w: 0.4, y0: 3.05, top: 3.45, kind: 'circ' }))] }), 'in', 'in', 'in'); if (dir < 0) put(d, w, 0.15, 'glazed'); }
    for (const x of [3.6, 7.7]) { const X = s * x, out = (x > 5 ? 1 : -1) * s; W.add(wall({ a: out > 0 ? [X, 15.6] : [X, 8.4], b: out > 0 ? [X, 8.4] : [X, 15.6], y0: y2, h: 4.85, t: 0.35, holes: x < 5 ? [{ c: 3.6, w: 1.2, y0: 0, top: 2.5 }] : [{ c: 1.9, w: 1.1, y0: 0.8, top: 2.7 }, { c: 5.3, w: 1.1, y0: 0.8, top: 2.7 }] }), 'in', 'in', 'in'); }
  }
  // ------------------------------------------------------------------ floors and the stair (in the left-hand front room)
  const G = gather(), U = gather(), ST = gather(), rise = y2 / 26, run = 0.27, sz = 17.35;
  { const f = [...LINE.slice().reverse(), [FRONT_W, ZF], [-FRONT_W, ZF]], sh = new Shape(); f.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
    const fl = (h, t) => { const g = new ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, h - t, 0); return planar(g.index ? g.toNonIndexed() : g); };
    G.put('pave', fl(0.01, 0.3)); const hole = new Shape(); void hole;
    const P2 = sh.clone(), h = [[-10.4, 12.95], [-7.85, 12.95], [-7.85, sz], [-10.4, sz]]; P2.holes.push((() => { const p = new Shape(); h.forEach(([x, z], i) => (i ? p.lineTo(x, -z) : p.moveTo(x, -z))); return p; })());
    const g2 = new ExtrudeGeometry(P2, { depth: 0.2, bevelEnabled: false }); g2.rotateX(-Math.PI / 2); g2.translate(0, y2 - 0.2, 0); U.put('tile', planar(g2.index ? g2.toNonIndexed() : g2)); }
  G.box('pave', -10.9, 10.9, -0.3, 0.0, 4.6, 2.65); G.box('pave', -1, 1, -0.3, 0.012, ZF + 0.02, ZF - 0.6);
  for (let j = 0; j < 13; j++) { ST.box('step', -10.38, -9.2, j ? (j - 1) * rise : 0, (j + 1) * rise, sz - j * run, sz - (j + 1) * run - 0.01, BRK_M); ST.box('step', -9.02, -7.85, (12 + j) * rise, (14 + j) * rise - (j === 12 ? rise : 0) + (j === 12 ? rise : 0), sz - 13 * run + j * run, sz - 13 * run + (j + 1) * run + 0.01, BRK_M); }
  ST.box('step', -10.38, -7.85, 13 * rise - 0.2, 13 * rise, sz - 13 * run, 12.72, BRK_M);
  for (const [a, b] of [[[-9.1, sz], [-9.1, 13.9]], [[-10.4, sz + 0.02], [-9.1, sz + 0.02]], [[-7.8, sz], [-7.8, 12.95]], [[-10.4, 12.9], [-7.8, 12.9]]]) for (const g of rail(a, b, y2, 0.85, 0.17, 0.035)) W.put('wood', g);
  const tiles = clayTiles(), fm = { pave: stone.pave, tile: indoor(S, { map: tiles, roughness: 0.7 }, { key: 'tile', day: 1.0, night: 0.7 }), step: indoor(S, { map: stone.tread.map }, { key: 'st', day: 0.9, night: 0.6 }) };
  const ground = G.meshes(fm, new Group(), { cast: false }), stair = ST.meshes(fm, new Group(), { cast: false }), upper = U.meshes(fm, new Group(), { cast: false }); { const a = ground.getObjectByName('pave').geometry.attributes.uv.array; for (let i = 0; i < a.length; i++) a[i] /= 6; }
  const shell = W.meshes(mats, new Group(), { cast: false });
  { const by = new Map(); for (const [g, m] of doors) by.set(m, [...(by.get(m) || []), g.index ? g.toNonIndexed() : g]); for (const [m, L] of by) { if (m.isMeshBasicMaterial) m.side = 1; shell.add(new Mesh(mergeGeometries(L), m)); } }

  // ------------------------------------------------------------------ furnishings: benches of cushions in the rooms, lamps
  const room = new Group(), A = Fu.at;
  for (const s of [1, -1]) {
    room.add(A(Fu.rug(3.2, 4.4, 1), s * 6.6, 0.01, 9.4), A(Fu.cushions(4), s * 6.6, 0.01, 12.35, Math.PI), A(Fu.table(), s * 6.6, 0.01, 9.4), A(Fu.jar(), s * 9.9, 0.01, 12.0)); if (s > 0) room.add(A(Fu.rug(3.2, 4.2, 2), 7.2, 0.01, 15.6), A(Fu.seat(3), 7.2, 0.01, 17.4, Math.PI), A(Fu.table(), 7.2, 0.01, 15.8));
    room.add(A(Fu.rug(2.6, 3.6, 0), s * 5.65, y2, 12), A(Fu.cushions(3), s * 7.2, y2, 12, -s * Math.PI / 2)); for (const z of [zc - 2.4, zc + 2.4]) room.add(A(Fu.lamp(), s * 2.9, 2.2, z, -s * Math.PI / 2));
  }
  room.traverse((o) => { o.userData.noCollide = true; });
  shell.children[0].onBeforeRender = (r, sc, cam) => { const e = cam.matrixWorld.elements; if (!cam.isOrthographicCamera) room.visible = Math.hypot(e[12], e[14] - 11) < 40 || !!ctx.standalone; };
  shell.children[0].frustumCulled = false;
  group.add(shell, ground, stair, upper, room);
  Object.assign(group.userData, { ground: [ground, stair], upper: [upper, stair], solids: [shell], applyColors: () => lightJoinery(S) }); void nightGlow; void MeshLambertMaterial;
  return group;
}
