// The city wall, both states from one outline: a rubble wall set with half-round towers. N side, by the palace: the rampart,
// its towers touching (OpenStreetMap's outline, the published site plan b061: ~11 m from tower to tower); round the rest
// of the city the towers stand apart. Complete: ~10 m high (Livius), a walk behind stepped merlons. Today: only the N
// rampart is dug and stands, 1.5-5.5 m high, its top broken down in heaps (b021, f182, b069).
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Color, InstancedMesh, BoxGeometry, Object3D, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rubbleTex, RUBBLE_TILE } from '../city-tex.js';
import { groundY, fbm } from '../site.js';
import { RAMPART, WALL, GATES, EAST, xz } from '../outline.js';

export const meta = {
  id: 'bishapur/city-wall', name: { fa: 'باروی شهر با برج‌های نیم‌گرد', en: 'City wall with half-round towers' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 270, d: 60, h: 10 },
  sources: ['OpenStreetMap ways 1346191142, 1346191143', 'b061', 'b021', 'f182', 'places/bishapur/NOTES.md#the-complete-city'],
  budget: { tris: 60000 },
};
export const HIGH = 8.7;   // the walk on top; the merlons end ~10 m up
const KIND = { rampart: { half: 3.4, r: 4.7, pitch: 11.2 }, wall: { half: 2.3, r: 5, pitch: 36 } };

// the outline of one stretch in plan: [outer point, inner point, length along, tower number or -1]
function outline(line, K, skip) {
  const o = [];
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i], [bx, by] = line[i + 1], L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, nx = dy, ny = -dx, n = Math.max(1, Math.round(L / K.pitch)), p = L / n;
    const put = (s, e, k) => { const u = ax + dx * s, v = ay + dy * s; o.push({ out: [u + nx * (K.half + e), v + ny * (K.half + e)], in: [u - nx * K.half, v - ny * K.half], s: (o.length ? 0 : 0) + s + i * 1000, k, cut: skip(u, v) }); };
    put(i ? 0.01 : 0, 0, -1);
    for (let k = 0; k < n; k++) { const c = p * (k + 0.5), r = Math.min(K.r, p / 2 - 0.25); if (c - r > 2.5) { const m = Math.ceil((p - 2 * r) / 4); for (let q = 1; q < m; q++) { const at = p * k - (p / 2 - r) + (p - 2 * r) * q / m; if (at > 0.5) put(at, 0, -1); } } for (let q = 0; q <= 12; q++) { const a = Math.PI * (1 - q / 12); put(c + r * Math.cos(a), r * Math.sin(a), i * 100 + k); o[o.length - 1].sc = c + i * 1000; } }
    { const r = Math.min(K.r, p / 2 - 0.25), g = p / 2 - r, m = Math.ceil(g / 4); for (let q = 1; q < m; q++) put(L - g + g * q / m, 0, -1); }   // (the last stretch too, or a gate in it was walled up)
    put(L - 0.01, 0, -1);
  }
  for (let i = 1; i < o.length; i++) if (o[i].s < o[i - 1].s) o[i].s = o[i - 1].s;
  return o;
}
// the towers' middles round the whole wall, as outline() sets them: [u, v, radius] (explore mode: they are in the way)
export const towers = () => [[RAMPART, KIND.rampart], [WALL, KIND.wall], [EAST.line, KIND.wall]].flatMap(([line, K]) => line.slice(1).flatMap(([bx, by], i) => { const [ax, ay] = line[i], L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, n = Math.max(1, Math.round(L / K.pitch)), p = L / n; return Array.from({ length: n }, (_, k) => [ax + dx * p * (k + 0.5) + dy * K.half, ay + dy * p * (k + 0.5) - dx * K.half, Math.min(K.r, p / 2 - 0.25)]); }));
export function cityWall(era) {
  const complete = era === 'complete', G = new Group(); G.name = 'city-wall';
  const rt = rubbleTex(512), mat = new MeshStandardMaterial({ color: new Color(complete ? '#fff1da' : '#fff4e0').multiplyScalar(complete ? 1.42 : 1.25), map: rt.map, normalMap: rt.normalMap, roughness: 0.96, vertexColors: true });
  if (complete) {   // the one square of masonry must not repeat to the eye: a second lay of it at another scale and place takes over in drifting patches, broad tones over both
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 q = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n q = instanceMatrix * q;\n#endif\n vWq = q.xyz; }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWq; float wH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float wN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wH(i), wH(i + vec2(1.0, 0.0)), f.x), mix(wH(i + vec2(0.0, 1.0)), wH(i + vec2(1.0, 1.0)), f.x), f.y); }`)
        .replace('#include <map_fragment>', `{ vec2 q = vec2(vWq.x * 0.8 - vWq.z * 0.6, vWq.y * 1.7); float a = smoothstep(0.42, 0.58, wN(q * 0.31) * 0.7 + wN(q * 1.3) * 0.3);
          vec3 m = mix(texture2D(map, vMapUv).rgb, texture2D(map, vMapUv * 0.73 + vec2(0.37, 0.61)).rgb, a); float g = dot(m, vec3(0.3, 0.6, 0.1));
          diffuseColor.rgb *= mix(m, g * vec3(1.05, 0.99, 0.87), 0.45) * (0.8 + 0.22 * wN(q * 0.09) + 0.2 * wN(q * 0.45 + 7.0)); }`);
    }; mat.customProgramCacheKey = () => 'bsp-wall-whole';
  }
  const nearGate = (u, v) => [...GATES, EAST.gate].some((g) => Math.hypot(u - g.at[0], v - g.at[1]) < (g.id === 'ne' ? 4.75 : complete ? (g.id === 'nw' ? 6.4 : 8.6) : 0)), merl = [];
  for (const [line, K, id] of complete ? [[RAMPART, KIND.rampart, 'rampart'], [WALL, KIND.wall, 'wall'], [EAST.line, KIND.wall, 'wall-e']] : [[RAMPART, KIND.rampart, 'rampart']]) {
    const O = outline(line, K, nearGate), P = [], U = [], C = [];
    const W = O.map((q) => ({ o: xz(...q.out), i: xz(...q.in) }));
    const gy = O.map((q, k) => { const g = Math.min(groundY(...W[k].o), groundY(...W[k].i)); q.gi = groundY(...W[k].i); return g; });
    const f = (a, b) => fbm(a, b, 3);
    // today's top: the towers stand higher or lower one by one, the wall between them slumped; ragged by the stone
    const by = GATES.find((g) => g.id === 'ne').at, topAt = (k, inner) => { if (complete) return HIGH + 0; const near = Math.hypot(O[k].out[0] - by[0], O[k].out[1] - by[1]), post = Math.max(0, Math.min(1, (17 - near) / 6));   // (beside the postern the wall stands nearly as high as its tower: f006)
      const q = O[k], s = inner && q.k >= 0 ? q.sc : q.s, t = q.k >= 0 ? f(q.k * 7.3, 2.1) : 0.4, h = 1.2 + 4.4 * Math.max(0, f(s * 0.021 + 3, 5) * 1.5 - 0.35) + (q.k >= 0 ? (t - 0.45) * 5 : 0); return Math.max(0.5, Math.min(5.6, h) * (1 - post) + 3.4 * post + (f(s * (inner ? 0.12 : 0.55) + (inner ? 40 : 0), 8) - 0.5) * (inner ? 0.8 : 1.3)); };
    const v = (p, y, u, w, c) => { P.push(p[0], y, p[1]); U.push(u / RUBBLE_TILE, w / RUBBLE_TILE); C.push(c, c * 0.965, c * (complete ? 0.9 : 0.93)); };
    const base = (h) => (0.9 + 0.1 * Math.min(1, h / 3)) * (h < 0.6 ? 0.86 : 1);
    let arc = 0;
    for (let k = 0; k < O.length - 1; k++) {
      const a = W[k], b = W[k + 1], L = Math.hypot(b.o[0] - a.o[0], b.o[1] - a.o[1]), a1 = arc + L; if (O[k].cut && O[k + 1].cut || L < 0.02) { arc = a1; continue; }
      const y0 = Math.min(gy[k], gy[k + 1]), ta = topAt(k, 0), tb = topAt(k + 1, 0), ia = topAt(k, 1) * (complete ? 1 : 0.85), ib = topAt(k + 1, 1) * (complete ? 1 : 0.85), lean = complete ? 0.03 : 0.045, out = (q, h, m) => { const x = W[q].o, n = W[q].i, l = Math.hypot(x[0] - n[0], x[1] - n[1]); return [x[0] - (x[0] - n[0]) / l * h * lean, x[1] - (x[1] - n[1]) / l * h * lean]; };
      const lay = complete ? y0 : 0;   // (270: the courses run level from facet to facet, whatever the ground under each does)
      const M = complete ? 3 : 2; for (let m = 0; m < M; m++) { const h = (t, q) => -1.6 + (t + 1.6) * q / M, p1 = h(ta, m), p2 = h(tb, m), q1 = h(ta, m + 1), q2 = h(tb, m + 1); const A = out(k, p1), B = out(k + 1, p2), D = out(k, q1), E = out(k + 1, q2); v(A, y0 + p1, arc, p1 + lay, base(p1)); v(E, y0 + q2, a1, q2 + lay, base(q2)); v(B, y0 + p2, a1, p2 + lay, base(p2)); v(A, y0 + p1, arc, p1 + lay, base(p1)); v(D, y0 + q1, arc, q1 + lay, base(q1)); v(E, y0 + q2, a1, q2 + lay, base(q2)); }
      const Do = out(k, ta), Eo = out(k + 1, tb), cT = complete ? 0.95 : 0.84; v(Do, y0 + ta, Do[0], Do[1], cT); v(a.i, y0 + ia, a.i[0], a.i[1], cT); v(Eo, y0 + tb, Eo[0], Eo[1], cT); v(a.i, y0 + ia, a.i[0], a.i[1], cT); v(b.i, y0 + ib, b.i[0], b.i[1], cT); v(Eo, y0 + tb, Eo[0], Eo[1], cT);
      const si = O[k].s; v(a.i, y0 - 1.6, si, -1.6, 0.8); v(b.i, y0 - 1.6, O[k + 1].s, -1.6, 0.8); v(b.i, y0 + ib, O[k + 1].s, ib, 1); v(a.i, y0 - 1.6, si, -1.6, 0.8); v(b.i, y0 + ib, O[k + 1].s, ib, 1); v(a.i, y0 + ia, si, ia, 1);
      // the ends at the gates
      for (const [e, sg] of [[k, 1], [k + 1, -1]]) if (O[e].cut || (e === 0 && k === 0) || (e === O.length - 1)) { const w = W[e], T = y0 + (complete ? HIGH : topAt(e, 0)), B0 = y0 - 1.6, q = [[w.o, B0, 0, 0], [w.i, B0, 7, 0], [w.i, T, 7, 9], [w.o, B0, 0, 0], [w.i, T, 7, 9], [w.o, T, 0, 9]]; for (const [p, y, u, h] of sg > 0 ? q : [q[0], q[2], q[1], q[3], q[5], q[4]]) v(p, y, u, h, 0.9); }
      if (complete) { for (let s = Math.ceil(arc / 1.9) * 1.9; s < a1; s += 1.9) { const t = (s - arc) / L, x = Do[0] + (Eo[0] - Do[0]) * t, z = Do[1] + (Eo[1] - Do[1]) * t; merl.push([x, y0 + HIGH, z, Math.atan2(-(Eo[1] - Do[1]), Eo[0] - Do[0])]); } }
      arc = a1;
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals();
    const m = new Mesh(g, mat); m.name = 'city-' + id; m.castShadow = m.receiveShadow = true; G.add(m);
  }
  if (merl.length) { const im = new InstancedMesh(merlon(), mat, merl.length), o = new Object3D(); merl.forEach(([x, y, z, r], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.name = 'city-merlons'; im.castShadow = true; im.computeBoundingSphere(); G.add(im); }
  return G;
}
// a parapet stone with its stepped merlon, 1.9 m of wall
export function merlon() { const b = (w, h, y) => { const g = new BoxGeometry(w, h, 0.5); g.translate(0, y + h / 2, -0.26); const p = g.attributes.position, n = g.attributes.normal, U = g.attributes.uv, c = new Float32Array(p.count * 3).fill(1); for (let i = 0; i < p.count; i++) U.setXY(i, (Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i)) / RUBBLE_TILE, (Math.abs(n.getY(i)) > 0.5 ? p.getZ(i) : p.getY(i)) / RUBBLE_TILE); g.setAttribute('color', new Float32BufferAttribute(c, 3)); return g; }; return mergeGeometries([b(1.96, 0.55, -0.1), b(1.3, 0.3, 0.45), b(0.86, 0.3, 0.75), b(0.44, 0.3, 1.05)]); }
export function build(ctx = {}) { const g = cityWall(ctx.era || 'today'); const o = new Group(); g.position.set(-540, -6, 290); o.add(g); return o; }
