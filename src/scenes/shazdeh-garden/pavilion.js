// The upper pavilion of Shazdeh Garden, the residence (r35-r42, r57-r60, plan and elevations r46): lime-plastered, on a
// basement 1.8 m high. The central block, 11.5 m wide, two storeys: below the great arched door, above it the orsi, each
// between two deep arched niches; its middle bay stands 0.5 m higher. The wings, 21 m either side, one storey: next to the
// block an open alcove with three arched doors, plain panelled walls, a doorway with its own stair, a loggia of three
// arches, an end doorway, both with a plaster half-dome over them; on the roofs a half dome each side and wooden balustrades.
// Inside, by the plan: a hall through the block on each floor, small rooms beside it, the stair in the right-hand one, a
// long room and further rooms in each wing. The upper floor is a floor of its own in explore mode (userData.upper).
import { Group, Mesh, MeshStandardMaterial, Vector2, SphereGeometry, PlaneGeometry, ConeGeometry, BoxGeometry, InstancedMesh, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { plasterTextures, KAH_M, BRK_M } from './tex.js';
import { PAV, COURT } from './layout.js';
import { shared, stonework } from './context.js';
import { wall, gather, leaf, frame, column, rail, planar } from './walls.js';
import { joinery, lightJoinery } from './joinery.js';
import { indoor, clayTiles } from './indoors.js';
import { furnishing } from './furniture.js';

export const meta = {
  id: 'shazdeh-garden/pavilion', name: { fa: 'عمارت بالای باغ', en: 'The pavilion' }, kind: 'building', place: 'shazdeh-garden', made: 'code',
  size: { w: 53.8, d: 13, h: 11.6 }, sources: ['places/shazdeh-garden/NOTES.md#plan', 'places/shazdeh-garden/NOTES.md#rooms'], budget: { tris: 60000 },
};
// the front of the block, of the wings, the back; heights over the main floor
export const Z = { c: PAV.z - 2.6, w: PAV.z - 3.5, b: PAV.z - 12.6 }, HB = 9.1, HW = 4.25, FL2 = 4.55, EDGE = 26.6;

export function plasterMaterial(S) {
  if (S.plaster) return S.plaster;
  const pt = plasterTextures(512); S.plasterMaps = pt; for (const t of [pt.map, pt.normalMap]) t.repeat.set(1 / KAH_M, 1 / KAH_M);
  const m = new MeshStandardMaterial({ map: pt.map, normalMap: pt.normalMap, roughness: 0.92, metalness: 0, color: 0xfff1e0, normalScale: new Vector2(0.5, 0.5) });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = S.U.uLamp; sh.uniforms.uLampCol = S.U.uLampCol; sh.uniforms.uDay = S.U.uDay;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uLamp, uDay; uniform vec3 uLampCol;\nfloat hP(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float hg = vWp.y - ${COURT.y.toFixed(2)};
        float st = mix(hP(vec2(floor(vWp.x * 2.3), 1.0)), hP(vec2(floor(vWp.x * 2.3) + 1.0, 1.0)), smoothstep(0.0, 1.0, fract(vWp.x * 2.3)));
        diffuseColor.rgb = min(vec3(1.0), diffuseColor.rgb * vec3(1.42, 1.38, 1.33));
        diffuseColor.rgb *= 1.0 - smoothstep(0.9, 0.0, hg) * vec3(0.16, 0.2, 0.26) - st * st * 0.10 * smoothstep(1.5, 0.0, abs(hg - 5.2)) - st * 0.09 * smoothstep(2.5, 0.0, abs(hg - 11.0));`)
      // small lamps at the wall's foot, one between each two openings (r42), and the flood from the terrace below (r25)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uDay * diffuseColor.rgb * vec3(0.30, 0.285, 0.275);   // light thrown back by the pale court and the pool
        if (uLamp > 0.001) { float dx = mod(vWp.x + 2.45, 4.9) - 2.45, w = 0.5 + 0.35 * hg;
          totalEmissiveRadiance += uLamp * uLampCol * diffuseColor.rgb * (0.26 + 0.95 * exp(-hg * 0.42) * exp(-dx * dx / (w * w)) + 0.25 * exp(-hg * 0.25)); }`);
  };
  m.customProgramCacheKey = () => 'shz-plaster2'; return S.plaster = m;
}

export function build(ctx) {
  const S = shared(ctx), group = new Group(), W = gather(), y0 = PAV.y, F = furnishing(S);
  const pl = plasterMaterial(S), pt = S.plasterMaps, stone = stonework(S);
  const mats = {
    out: pl, in: indoor(S, { color: 0xf3e6d2 }, { key: 'pl', day: 1.75, night: 0.72, floors: [[y0, FL2 - 0.3], [y0 + FL2, 4.3]] }), nook: indoor(S, { map: pt.map, color: 0xffecd4 }, { key: 'nook', day: 1.3, night: 1.05, floors: [[y0, 3.6], [y0 + FL2, 4.3]] }),
    ceil: indoor(S, { color: 0xf6ecdc, side: 2 }, { key: 'ceil', day: 2.3, night: 0.6 }), field: indoor(S, { map: pt.map, color: 0xffeeda }, { key: 'field', day: 1.5, night: 0.3 }), brick: new MeshStandardMaterial({ map: stone.tread.map, color: 0xb98a68, roughness: 0.95, metalness: 0 }),
    wood: new MeshStandardMaterial({ color: 0x4a2c1a, roughness: 0.75, metalness: 0 }), roof: new MeshStandardMaterial({ map: pt.map, color: 0xd6b594, roughness: 1, metalness: 0 }), dark2: indoor(S, { color: 0xa39480 }, { key: 'dk2', day: 1.2, night: 0.15 }), dark: new MeshStandardMaterial({ color: 0x17120e, roughness: 1, metalness: 0 }),
  };
  const y = (h) => y0 + h, doors = [];
  const put = (o, w, d, kind, hinge) => { const H = o.top - (o.y0 ?? 0), J = joinery(S, +o.w.toFixed(2), +H.toFixed(2), kind); doors.push([leaf(o, w, d), J.out]); if (hinge !== false) { const g = leaf(o, w, d + 0.05); doors.push([g, J.ins, true]); } };

  // ------------------------------------------------------------------ the central block: front
  const mid = [{ c: 2.7, w: 3.55, y0: 0, top: 3.9 }, { c: 2.7, w: 3.55, y0: 4.75, top: 8.65 }];
  const wm = W.add(wall({ a: [-2.7, Z.c], b: [2.7, Z.c], y0, h: HB + 0.5, t: 0.7, holes: mid, u0: 3 }), 'out', 'in', 'out');
  put(mid[0], wm, 0.34, 'door'); put(mid[1], wm, 0.34, 'orsi'); for (const o of mid) W.put('out', ...frame(o, wm, 0.14, 0.05));
  for (const s of [1, -1]) {
    const o = [{ c: 1.25, w: 1.42, y0: 0, top: 3.15 }, { c: 1.25, w: 1.42, y0: 4.9, top: 7.95 }].map((q) => ({ ...q, c: s > 0 ? q.c : 3.03 - q.c }));
    const [xa, xb] = s > 0 ? [2.7, 5.73] : [-5.73, -2.7], w = W.add(wall({ a: [xa, Z.c + 0.12], b: [xb, Z.c + 0.12], y0, h: HB, t: 0.55, holes: o, u0: xa + 40 }), 'out', 'nook', 'nook');
    // the niches: back wall with its door, on each floor
    for (const [f, h, yy] of [[0, FL2 - 0.25, y(0)], [1, 4.3, y(FL2)]]) {
      const d = { c: 1.25, w: 0.92, y0: 0, top: 2.35 }, q = { ...d, c: s > 0 ? 1.2 : 1.35 };
      const bw = W.add(wall({ a: [s > 0 ? 2.75 : -5.3, Z.c - 1.8], b: [s > 0 ? 5.3 : -2.75, Z.c - 1.8], y0: yy, h, t: 0.3, holes: [q], u0: 7 }), 'nook', 'in', 'in'); if (f === 1 || s < 0) put(q, bw, 0.12, 'glazed'); else put(q, bw, 0.12, 'glazed');
      W.box('ceil', s > 0 ? 2.75 : -5.3, s > 0 ? 5.3 : -2.75, yy + h, yy + h + 0.05, Z.c - 0.4, Z.c - 1.8);
    }
    for (const g of rail([s * 3.24, Z.c], [s * 4.66, Z.c], y(4.9), 0.62, 0.14)) W.put('wood', g);
    // the block's side walls; toward the wing's room on the ground floor a door
    const hole = { c: s > 0 ? Z.c - 5 - Z.b : 5.12, w: 1.0, y0: 0, top: 2.2 }, A = s > 0 ? [5.73, Z.c + 0.12] : [-5.73, Z.b], B = s > 0 ? [5.73, Z.b] : [-5.73, Z.c + 0.12], L = Math.abs(A[1] - B[1]);
    hole.c = s > 0 ? 5.12 : L - 5.12;
    W.add(wall({ a: A, b: B, y0, h: HW - 0.02, t: 0.43, holes: [hole] }), 'in', 'in', 'in'); W.add(wall({ a: A, b: B, y0: y(HW - 0.02), h: HB - HW + 0.02, t: 0.43, holes: [2.4, 5.2, 8].map((c) => ({ c: s > 0 ? c : L - c, w: 0.9, y0: 1.35, top: 3.6 })) }), 'out', 'in', 'out');
    W.box('brick', ...(s > 0 ? [2.7, 5.85] : [-5.85, -2.7]), y(HB), y(HB + 0.13), Z.c + 0.24, Z.b - 0.1);
    // inside: the walls between the hall and the side rooms, a door each floor; an arch between the upper hall and its arms
    const P = (yy, h, holes) => { const a = [s * 2.35, s > 0 ? Z.b + 0.5 : Z.c - 0.6], b = [s * 2.35, s > 0 ? Z.c - 0.6 : Z.b + 0.5], l = Math.abs(a[1] - b[1]); W.add(wall({ a: s > 0 ? b : b, b: s > 0 ? a : a, y0: yy, h, t: 0.4, holes: holes.map((o) => ({ ...o, c: s > 0 ? Z.c - 0.6 - o.z : o.z - (Z.b + 0.5) })) }), 'in', 'in', 'in'); void l; };
    P(y(0), FL2 - 0.25, [{ z: Z.c - 2.85, w: 0.95, y0: 0, top: 2.2 }, { z: Z.c - 8.3, w: 0.95, y0: 0, top: 2.2 }].slice(0, s > 0 ? 1 : 2));
    P(y(FL2), 4.45, s > 0 ? [{ z: Z.c - 2.85, w: 0.95, y0: 0, top: 2.2 }] : [{ z: Z.c - 2.85, w: 0.95, y0: 0, top: 2.2 }, { z: Z.c - 6.2, w: 2.6, y0: 0, top: 3.4 }]);
  }
  W.box('brick', -2.8, 2.8, y(HB + 0.5), y(HB + 0.63), Z.c + 0.1, Z.c - 0.8); W.box('roof', -5.73, 5.73, y(HB - 0.2), y(HB + 0.02), Z.c - 0.3, Z.b); W.box('out', -2.7, 2.7, y(HB), y(HB + 0.5), Z.c - 0.69, Z.c - 0.75);
  W.box('out', -5.75, 5.75, y(4.42), y(4.56), Z.c + 0.2, Z.c - 0.02); for (const g of rail([-1.77, Z.c - 0.06], [1.77, Z.c - 0.06], y(4.75), 0.66, 0.14)) W.put('wood', g);
  // the block's back, with a door and an arched window over it
  { const o = [{ c: 5.73, w: 2.0, y0: 0, top: 3.1 }, { c: 5.73, w: 2.4, y0: 5.4, top: 8.2 }, ...[1.8, 9.66].flatMap((c) => [{ c, w: 1.0, y0: 0.9, top: 2.7 }, { c, w: 1.0, y0: 5.4, top: 7.4 }])], w = W.add(wall({ a: [5.73, Z.b], b: [-5.73, Z.b], y0, h: HB, t: 0.5, holes: o }), 'out', 'in', 'out'); put(o[0], w, 0.2, 'door'); put(o[1], w, 0.2, 'orsi'); for (const q of o.slice(2)) put(q, w, 0.2, 'glazed'); }
  // ceilings: the halls' coved (a low curve along both sides), the side rooms' flat
  const cove = (xa, xb, za, zb, yt, r) => { const n = 6, P = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; P.push([xa + r * (1 - Math.cos(a)), yt - r + r * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = i / n * Math.PI / 2; P.push([xb - r * (1 - Math.cos(a)), yt - r + r * Math.sin(a)]); }
    for (let i = 0; i + 1 < P.length; i++) { const [x0, y0_] = P[i], [x1, y1_] = P[i + 1], l = Math.hypot(x1 - x0, y1_ - y0_), g = new PlaneGeometry(l, za - zb); g.rotateX(Math.PI / 2); g.rotateZ(Math.atan2(y1_ - y0_, x1 - x0)); g.translate((x0 + x1) / 2, (y0_ + y1_) / 2, (za + zb) / 2); W.put('ceil', planar(g.toNonIndexed())); } };
  cove(-2.35, 2.35, Z.c - 0.6, Z.b + 0.4, y(FL2 - 0.32), 0.6); cove(-2.35, 2.35, Z.c - 0.6, Z.b + 0.4, y(HB - 0.36), 0.8);
  W.box('ceil', -5.3, -2.75, y(FL2 - 0.26), y(FL2 - 0.2), Z.c - 2.1, Z.b + 0.4); for (const s of [1, -1]) W.box('ceil', s > 0 ? 2.75 : -5.3, s > 0 ? 5.3 : -2.75, y(HB - 0.26), y(HB - 0.21), Z.c - 2.1, Z.b + 0.4);

  // ------------------------------------------------------------------ the wings
  for (const s of [1, -1]) {
    const L = EDGE - 5.73, C = (x) => (s > 0 ? x - 5.73 : EDGE - x);   // from |x| to the wall's own u
    const O = { alc: { c: C(7.65), w: 3.7, y0: 0, top: 3.55, rise: 1.6 }, door: { c: C(16.8), w: 1.1, y0: 0, top: 2.45, kind: 'flat' }, log: { c: C(20.6), w: 3.5, y0: 0, top: 3.25, kind: 'flat' }, end: { c: C(24.7), w: 0.95, y0: 0, top: 2.35, kind: 'flat' } };
    const f = W.add(wall({ a: s > 0 ? [5.73, Z.w] : [-EDGE, Z.w], b: s > 0 ? [EDGE, Z.w] : [-5.73, Z.w], y0, h: HW, t: 0.6, holes: Object.values(O), u0: s > 0 ? 60 : 90 }), 'out', 'in', 'nook');
    W.put('out', ...frame(O.alc, f, 0.12, 0.045));
    for (const [c, w] of [[11.35, 1.9], [13.95, 1.9]]) { const o = { c: C(c), w, y0: 0.55, top: 3.45, kind: 'flat' }; W.put('out', ...frame(o, f, 0.07, 0.06)); W.put('field', planar(leaf(o, f, -0.006).toNonIndexed(), KAH_M)); W.put('dark2', leaf({ ...o, y0: 3.36 }, f, -0.01).toNonIndexed(), leaf({ ...o, c: C(c) - w / 2 + 0.03, w: 0.06 }, f, -0.01).toNonIndexed()); }
    // the plaster half-dome with its little cells over the two doorways
    for (const o of [O.door, O.end]) { for (let j = 0; j < 4; j++) { const n = 7 - j, r = (o.w / 2 + 0.1) * (1 - j * 0.23); for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * Math.PI, g = new ConeGeometry(0.15 - j * 0.015, 0.3, 5, 1); g.rotateX(Math.PI); g.translate(o.c + Math.cos(a) * r * 0.9, o.top + 0.34 + j * 0.24, 0.03 + Math.sin(a) * 0.08); g.applyMatrix4(f.M); W.put('out', g.toNonIndexed()); } } const q = { c: o.c, w: o.w + 0.3, y0: o.top + 0.12, top: o.top + 1.42, kind: 'point', rise: 0.8 }; W.put('out', ...frame(q, f, 0.07, 0.06)); W.put('dark2', leaf(q, f, -0.008).toNonIndexed()); }
    const X2 = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    // the alcove: three arched doors at its back
    const al = [-1.17, 0, 1.17].map((d) => ({ c: 1.87 + d, w: 0.86, y0: 0, top: 2.3 })), ab = W.add(wall({ a: [X2(5.78, 9.52)[0], Z.w - 1.9], b: [X2(5.78, 9.52)[1], Z.w - 1.9], y0, h: 3.7, t: 0.3, holes: al }), 'nook', 'in', 'in'); al.forEach((o, i) => { if (i !== 1) put(o, ab, 0.1, 'glazed'); });
    W.box('nook', ...X2(9.5, 9.75), y(0), y(3.7), Z.w - 0.6, Z.w - 1.95); W.box('ceil', ...X2(5.73, 9.6), y(3.62), y(3.7), Z.w - 0.55, Z.w - 2.0);
    // the loggia: three arches on two columns, doors behind
    const lw = 3.5, lg = [0, 1, 2].map((k) => ({ c: lw * (k + 0.5) / 3, w: lw / 3 - 0.22, y0: 0, top: 3.02 })); W.add(wall({ a: [X2(18.85, 22.35)[0], Z.w - 0.15], b: [X2(18.85, 22.35)[1], Z.w - 0.15], y0: y(0), h: 3.26, t: 0.2, holes: lg.map((o) => ({ ...o, y0: 1.98, w: o.w })) }), null, null, null);
    { const w = wall({ a: [X2(18.85, 22.35)[0], Z.w - 0.12], b: [X2(18.85, 22.35)[1], Z.w - 0.12], y0: y(1.98), h: 1.28, t: 0.24, holes: lg.map((o) => ({ c: o.c, w: o.w, y0: 0, top: 1.06, rise: 0.47 })) }); W.add(w, 'out', 'nook', 'nook'); for (const k of [1, 2]) { const c = column(0.085, 1.99, 10); c.translate(X2(18.85, 22.35)[0] + lw * k / 3, y0, Z.w - 0.24); W.put('out', planar(c.toNonIndexed())); } }
    const lb = [0.85, 2.65].map((c) => ({ c, w: 0.9, y0: 0, top: 2.3 })), lk = W.add(wall({ a: [X2(18.6, 22.6)[0], Z.w - 2.2], b: [X2(18.6, 22.6)[1], Z.w - 2.2], y0, h: 3.7, t: 0.3, holes: lb.map((o) => ({ ...o, c: o.c + 0.2 })) }), 'nook', 'in', 'in'); put({ ...lb[s > 0 ? 1 : 0], c: lb[s > 0 ? 1 : 0].c + 0.2 }, lk, 0.1, 'glazed');
    for (const x of [18.4, 22.55]) W.box('nook', ...X2(x, x + 0.25), y(0), y(3.7), Z.w - 0.6, Z.w - 2.25); W.box('ceil', ...X2(18.5, 22.7), y(3.62), y(3.7), Z.w - 0.55, Z.w - 2.3);
    // the rooms' cross walls with their doors, the outer end, the back with its windows
    for (const [x, z] of [[12.6, Z.w - 5.2], [18.1, Z.w - 5.2]]) { const w0 = { a: s > 0 ? [x, Z.w - 0.6] : [-x, Z.b + 0.5], b: s > 0 ? [x, Z.b + 0.5] : [-x, Z.w - 0.6] }, l = Math.abs(w0.a[1] - w0.b[1]), c = Math.abs(z - w0.a[1]); W.add(wall({ ...w0, y0, h: 3.7, t: 0.4, holes: [{ c, w: 1.0, y0: 0, top: 2.2 }] }), 'in', 'in', 'in'); void l; }
    W.add(wall({ a: s > 0 ? [EDGE, Z.w] : [-EDGE, Z.b], b: s > 0 ? [EDGE, Z.b] : [-EDGE, Z.w], y0, h: HW, t: 0.5, holes: [3, 6.4].map((c) => ({ c, w: 1.0, y0: 0.8, top: 2.8 })) }), 'out', 'in', 'out');
    { const o = [8.9, 15.4, 20.4, 24.2].map((x) => ({ c: s > 0 ? EDGE - x : x - 5.73, w: 1.05, y0: 0.7, top: 2.8 })), w = W.add(wall({ a: s > 0 ? [EDGE, Z.b] : [-5.73, Z.b], b: s > 0 ? [5.73, Z.b] : [-EDGE, Z.b], y0, h: HW, t: 0.5, holes: o }), 'out', 'in', 'out'); for (const q of o) put(q, w, 0.2, 'glazed'); }
    W.box('ceil', ...X2(5.73, EDGE), y(3.7), y(3.75), Z.w - 0.3, Z.b + 0.3); W.box('roof', ...X2(5.73, EDGE), y(HW - 0.3), y(HW), Z.w - 0.2, Z.b); W.box('brick', ...X2(5.73, EDGE + 0.1), y(HW), y(HW + 0.13), Z.w + 0.1, Z.w - 0.35); W.box('brick', ...X2(EDGE - 0.35, EDGE + 0.1), y(HW), y(HW + 0.13), Z.w, Z.b - 0.1); W.box('brick', ...X2(5.73, EDGE), y(HW), y(HW + 0.13), Z.b + 0.3, Z.b - 0.1);
    // the half dome on the roof, its little finials, the roof terrace's balustrade
    { const g = new SphereGeometry(1.5, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 1, 1.15); g.translate(s * 10.75, y(HW + 0.1), Z.w - 1.9); W.put('out', planar(g.toNonIndexed()));
      for (const x of [12.45, 9.05, 14.9, 23.2]) { const c = new ConeGeometry(0.15, 0.55, 8); c.translate(s * x, y(HW + 0.62), Z.w - 0.25); W.put('out', planar(c.toNonIndexed())); W.box('out', s * x - 0.17, s * x + 0.17, y(HW + 0.1), y(HW + 0.42), Z.w - 0.08, Z.w - 0.42); } }
    for (const g of rail([s * 5.8, Z.w - 0.2], [s * 9.3, Z.w - 0.2], y(HW + 0.13), 0.78, 0.17)) W.put('wood', g); for (const g of rail([s * 7.15, Z.w - 0.08], [s * 9.45, Z.w - 0.08], y(0), 0.75, 0.16)) W.put('wood', g); for (const g of rail([s * 18.9, Z.w - 0.05], [s * 22.3, Z.w - 0.05], y(0), 0.75, 0.16)) W.put('wood', g);
    // the basement under the wing: low arched openings in its face
    const bo = [8.7, 11.4, 20.6].map((x) => ({ c: C(x), w: 0.95, y0: 0, top: 1.35, rise: 0.4 })), bw = W.add(wall({ a: s > 0 ? [5.73, Z.w] : [-EDGE, Z.w], b: s > 0 ? [EDGE, Z.w] : [-5.73, Z.w], y0: COURT.y, h: PAV.plinth, t: 0.5, holes: bo, u0: 20 }), 'out', null, 'nook'); W.box('dark', ...X2(5.73, EDGE), COURT.y, y(-0.12), Z.w - 0.5, Z.w - 0.6); void bw;
    W.box('out', ...X2(EDGE - 0.3, EDGE), COURT.y, y(0), Z.w, Z.b); W.box('out', ...X2(5.73, EDGE), COURT.y, y(0), Z.b + 0.3, Z.b);
  }
  W.box('out', -5.73, 5.73, COURT.y, y(0), Z.b + 0.3, Z.b);

  // ------------------------------------------------------------------ floors (walked on), the porch, stairs
  const G = gather(), U = gather();
  G.box('tile', -EDGE + 0.1, EDGE - 0.1, y(-0.1), y(0), Z.w - 0.02, Z.b + 0.1); G.box('tile', -5.7, 5.7, y(-0.1), y(0), Z.c + 0.1, Z.w - 0.02);
  G.box('porch', -5.85, 5.85, COURT.y - 0.1, y(0), PAV.z, Z.c + 0.1); W.box('out', -5.87, 5.87, COURT.y, y(-0.08), PAV.z + 0.03, PAV.z - 0.1); W.box('brick', -5.92, 5.92, y(-0.08), y(0.005), PAV.z + 0.06, PAV.z - 0.24);
  for (const s of [1, -1]) {
    const X2 = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    G.box('porch', ...X2(5.85, 7.1), COURT.y - 0.1, y(0), Z.w + 0.9, Z.w); for (let j = 0; j < 9; j++) G.box('step', ...X2(5.9, 7.1), COURT.y - 0.1, y(-0.2 * j), Z.w + 0.9 + (j + 1) * 0.3, Z.w + 0.9 + j * 0.3 - 0.01, BRK_M);
    W.box('out', ...X2(7.1, 7.3), COURT.y, y(0.02), Z.w + 0.9, Z.w);
    for (const g of rail([s * 1.6, PAV.z - 0.12], [s * 5.75, PAV.z - 0.12], y(0), 0.8, 0.15)) W.put('wood', g); for (const g of rail([s * 5.75, PAV.z - 0.12], [s * 5.75, Z.w + 0.95], y(0), 0.8, 0.15)) W.put('wood', g);
    // the stair to the wing's doorway, along the wall
    G.box('porch', ...X2(16.1, 17.5), COURT.y - 0.1, y(0), Z.w + 1.15, Z.w); for (let j = 1; j < 9; j++) G.box('step', ...X2(16.1 - j * 0.3, 16.1 - (j - 1) * 0.3 + 0.01), COURT.y - 0.1, y(-0.2 * j), Z.w + 1.15, Z.w, BRK_M);
    W.box('out', ...X2(16.12, 17.52), COURT.y, y(-0.01), Z.w + 1.18, Z.w + 1.1); W.box('out', s * 5.87 - 0.02, s * 5.87 + 0.02, COURT.y, y(-0.08), PAV.z, Z.w + 0.9);
    W.box('out', ...X2(23.9, 25.5), COURT.y, y(-0.02), Z.w + 0.5, Z.w);
  }
  for (const g of rail([-1.6, PAV.z - 0.12], [1.6, PAV.z - 0.12], y(0), 0.8, 0.15)) W.put('wood', g);
  // the inner stair, in the right-hand side room: up away from the garden, a landing, back toward it
  const ST = gather(), rise = FL2 / 22;
  for (let j = 0; j < 11; j++) ST.box('step', 4.1, 5.28, y(j ? (j - 1) * rise : 0), y((j + 1) * rise), Z.c - 3.4 - j * 0.28, Z.c - 3.4 - (j + 1) * 0.28 - 0.01, BRK_M);
  ST.box('step', 2.77, 5.28, y(11 * rise - 0.2), y(11 * rise), Z.c - 6.47, Z.c - 7.7, BRK_M);
  for (let j = 0; j < 11; j++) ST.box('step', 2.77, 3.95, y((10 + j) * rise), y((12 + j) * rise), Z.c - 6.48 + j * 0.28, Z.c - 6.48 + (j + 1) * 0.28 + 0.01, BRK_M);
  for (const g of rail([4.02, Z.c - 3.4], [4.02, Z.c - 6.4], y(FL2), 0.8, 0.16)) W.put('wood', g); for (const g of rail([4.05, Z.c - 3.38], [5.28, Z.c - 3.38], y(FL2), 0.8, 0.16)) W.put('wood', g);
  // the upper floor: the hall, the left-hand rooms, the niches, the stair head
  U.box('tile', -5.3, 2.74, y(FL2 - 0.2), y(FL2), Z.c - 0.05, Z.b + 0.4); U.box('tile', 2.72, 5.3, y(FL2 - 0.2), y(FL2), Z.c - 0.05, Z.c - 3.41); U.box('tile', 2.72, 5.3, y(FL2 - 0.2), y(FL2), Z.c - 7.72, Z.b + 0.4);
  const tiles = clayTiles(), fm = { tile: indoor(S, { map: tiles, roughness: 0.6 }, { key: 'tile', day: 0.9, night: 0.6 }), porch: stone.pave, step: stone.tread };
  const ground = G.meshes(fm, new Group(), { cast: false }), stair = ST.meshes({ step: indoor(S, { map: stone.tread.map }, { key: 'st', day: 0.9, night: 0.6 }) }, new Group(), { cast: false }), upper = U.meshes(fm, new Group(), { cast: false });
  ground.getObjectByName('porch').geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v / 6; }); stone.pave.needsUpdate = false;

  const shell = W.meshes(mats, new Group(), { cast: false });
  // the leaves of the doors and windows, one draw per design
  { const by = new Map(); for (const [g, m] of doors) by.set(m, [...(by.get(m) || []), g.index ? g.toNonIndexed() : g]); for (const [m, L] of by) { const q = new Mesh(mergeGeometries(L), m); if (m.isMeshBasicMaterial) m.side = 1; shell.add(q); } }

  // ------------------------------------------------------------------ furnishings
  const room = new Group(), A = F.at;
  room.add(A(F.rug(3.2, 4.6), 0, y(0), Z.c - 4.2), A(F.seat(4), 0, y(0), Z.c - 1.45, Math.PI), A(F.table(), 0, y(0), Z.c - 2.9), A(F.seat(1), -1.6, y(0), Z.c - 3.6, 1.35), A(F.seat(1), 1.6, y(0), Z.c - 4.2, -1.35), A(F.jar(), -1.9, y(0), Z.c - 1.2), A(F.jar('blue', 0.8), 1.95, y(0), Z.c - 1.2),
    A(F.rug(3.4, 4.8, 2), 0, y(FL2), Z.c - 3.3), A(F.cushions(4), -2.3, y(FL2), Z.c - 5.2, Math.PI / 2), A(F.cushions(3), 2.3, y(FL2), Z.c - 5.4, -Math.PI / 2), A(F.rug(2.4, 3.4, 1), 0, y(FL2), Z.c - 7.4));
  for (const s of [1, -1]) {
    for (const [yy, z] of [[0, Z.c - 1.5], [0, Z.c - 6], [FL2, Z.c - 1.5], [FL2, Z.c - 7.4]]) room.add(A(F.lamp(), s * 2.33, y(yy + 1.75), z, -s * Math.PI / 2));
    room.add(A(F.rug(4.6, 3.2, 1), s * 9.0, y(0), Z.w - 5.4, Math.PI / 2 * 0), A(F.cushions(5), s * 9.0, y(0), Z.b + 0.62), A(F.table(), s * 9.0, y(0), Z.w - 5.2), A(F.seat(1), s * 7.2, y(0), Z.w - 5, s * 1.4), A(F.seat(1), s * 11, y(0), Z.w - 5, -s * 1.4));
    room.add(A(F.rug(3.2, 4.4, 0), s * 15.4, y(0), Z.w - 4.6), A(F.seat(3), s * 15.4, y(0), Z.b + 1.0), A(F.table(), s * 15.4, y(0), Z.w - 5.8)); room.add(A(F.rug(3.2, 4.4, 2), s * 22.5, y(0), Z.w - 5.6, Math.PI / 2), A(F.cushions(5), s * 22.4, y(0), Z.b + 0.62), A(F.jar('blue'), s * 25.6, y(0), Z.b + 1));
    for (const x of [7, 11.5, 14, 17, 20, 25]) room.add(A(F.lamp(), s * x, y(1.8), Z.b + 0.53));
  }
  room.traverse((o) => { o.userData.noCollide = true; });
  // rooms are only looked into from near by: the eye is read as the frame is drawn (explore mode moves it after update)
  shell.children[0].onBeforeRender = (r, sc, cam) => { const e = cam.matrixWorld.elements; if (!cam.isOrthographicCamera) room.visible = Math.hypot(e[12], e[14] - Z.c) < 60 || !!ctx.standalone; };
  group.add(shell, ground, stair, upper, room);
  Object.assign(group.userData, { ground: [ground, stair], upper: [upper, stair], solids: [shell], applyColors: () => lightJoinery(S) });
  return group;
}
void BoxGeometry; void InstancedMesh; void Object3D;
