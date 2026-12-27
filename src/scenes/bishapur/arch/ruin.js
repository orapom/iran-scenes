// The arch today: eight piers a hand to 3.4 m high, the half-round columns on both fronts, the closed room in pier D, the channels, the row of long blocks between the NE
// piers, banks of debris, the gypsum plinths. All its masonry is the shared wall library's, stone by stone near by (wall-kind.js); the work of making it is shared out here so that
// one wall at a time has it.
import { BufferGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wall } from '../../../lib/walls.js';
import { fbm } from '../site.js';
import { block } from '../neighbours/laid-block.js';
import { LOOK } from './wall-kind.js';
import { DATUM, PIERS, TOPS, STRIPS, COLUMNS, SLOTS, DROOM, LIDS, BOULDER, EDGING, at, dir, to, inside, edge } from './plan.js';
import { groundAt } from './ground.js';
import { slice, spent } from '../share.js';

export const meta = {
  id: 'bishapur/triumphal-arch-today', name: { fa: 'طاق پیروزی بیرون بارو، امروز', en: 'Triumphal arch outside the rampart, today' }, kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 22.6, d: 21.4, h: 3.6 }, sources: ['Shahmohammadpour 2021, figs. 4-12', 'u-map-60', 'b087', 'satellite picture z18', 'places/bishapur/NOTES.md#the-triumphal-arch'], budget: { tris: 1500000 },
};
const O = at(10.5, -4), loc = ([u, v]) => { const [x, z] = at(u, v); return [x - O[0], z - O[1]]; }, uvOf = (x, z) => to(x + O[0], z + O[1]), foot = (x, z) => groundAt(...to(x, z));
// the warm light that sunlit ground throws back on a wall in its own shade, and that shade's hue (as mats.js does for the scene's other stone), added to the library's materials
function warm(m, uB) {
  if (m.userData.warm) return; m.userData.warm = true; const f = m.onBeforeCompile, k = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => { f(s, r); s.uniforms.uBounceW = uB; s.fragmentShader = 'uniform vec3 uBounceW;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(0.3, 0.6, 0.1))) * diffuseColor.rgb / max(0.02, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))) * uBounceW / max(0.02, dot(uBounceW, vec3(0.3, 0.6, 0.1))), 0.7) + diffuseColor.rgb * uBounceW * 0.62;'); };
  m.customProgramCacheKey = () => k + '-warm';
}
export function* parts({ cut, lime, bounce = { value: new Color(0.3, 0.27, 0.24) } }, still = false) {
  const G = new Group(), W = []; G.name = 'triumphal-arch';
  const put = (kind, seed, o) => { const q = { at: [O[0], DATUM, O[1]], ground: foot, look: LOOK, seed, thick: 0, back: false, ends: false, sink: 0.2, still, ms: 0, near: 6.5, mid: 26, plants: 0, ...o }, w = wall({}, kind, q); w.userData.o = q; W.push(w); G.add(w); return w; };
  let n = 1; for (const [id, { p, f }] of Object.entries(PIERS)) {
    // counter-clockwise, so that each side is seen from outside with its left end first
    const q = [...p].reverse(), line = [...q, q[0]].map(loc), S = [0]; for (let i = 1; i < line.length; i++) S.push(S[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const height = (s) => { let i = 1; while (i < S.length - 1 && s > S[i]) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1]), x = line[i - 1][0] + (line[i][0] - line[i - 1][0]) * k, z = line[i - 1][1] + (line[i][1] - line[i - 1][1]) * k, [u, v] = uvOf(x, z); return TOPS[id](u, v) + 0.07 * (fbm(u * 1.3 + n * 7, v * 1.3, 2) - 0.5) * 2; };
    const sides = p.map((a, i) => ({ a: loc(p[(i + 1) % p.length]), b: loc(a), f: f[i], slots: SLOTS.filter((t) => t.pier === id && t.side === i).map((t) => ({ ...t, at: loc(t.c) })) }));
    put('bishapur-arch', 11 + n * 3, { line, height, sides }); yield;
    const keep = (x, z) => { const [u, v] = uvOf(x, z); return inside(p, u, v) && edge(p, u, v) > 0.03 && !(id === 'D' && (inside(DROOM, u, v) || edge(DROOM, u, v) < 0.06)); };
    for (const [i, [a, b, w]] of STRIPS[id].entries()) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = -(b[1] - a[1]) / L * w / 2, nv = (b[0] - a[0]) / L * w / 2, line2 = [[a[0] + nu, a[1] + nv], [b[0] + nu, b[1] + nv]].map(loc);   // the strip's SE edge, its outside to the SE
      put('bishapur-arch-top', 200 + n * 17 + i, { line: line2, height: (s) => TOPS[id](a[0] + (b[0] - a[0]) * s / L, (a[1] + b[1]) / 2), thick: w, mid: 95, keep, ground: () => DATUM + TOPS[id]((a[0] + b[0]) / 2, a[1]) - 0.8 - 0.6 * w, sink: 0 }); yield; } n++;
  }
  // the closed room in D, seen from above and through its channel
  { const l = [...DROOM, DROOM[0]].map(loc), q = DROOM.map((a, i) => ({ a: loc(a), b: loc(DROOM[(i + 1) % 4]), f: 'p' })); put('bishapur-arch', 71, { line: l, height: (s) => { let r = s, i = 0; for (; i < 3; i++) { const d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); if (r <= d) break; r -= d; } const [a, b] = [l[i], l[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), [u, v] = uvOf(a[0] + (b[0] - a[0]) * r / d, a[1] + (b[1] - a[1]) * r / d); return TOPS.D(u, i === 0 ? 3.8 : v + (i === 2 ? 0.1 : 0)); }, sides: q }); yield; }
  for (const c of COLUMNS) { const N = 14, line = []; for (let i = 0; i <= N; i++) { const a = Math.PI * (-0.09 + 1.18 * i / N); line.push(loc([c.u + c.n * Math.sin(a) * c.r, c.v + c.n * Math.cos(a) * c.r])); } put('bishapur-arch-column', 300 + n++, { line, height: (s) => c.top + 0.05 * fbm(s * 3 + n, 1, 2) - (c.kind === 'worn' ? 0.3 * Math.max(0, s / (Math.PI * c.r) - 0.55) : 0), kind: c.kind, plinth: c.plinth }); yield; }
  // ---- dressed stones: the long blocks between B and C and between C and D, the plinths, the small block by H, the edging of the path, the pavement
  const P = [], C = [], LP = [], LC = [], U = Math.atan2(dir(1, 0)[0], -dir(1, 0)[1]), V = U + Math.PI / 2, set = (B, D, u, v, l, w, h, b, y, seed, tilt = 0) => { const [x, z] = at(u, v); block(B, D, [x, z, l, w, h, b, tilt, seed], y); }, g = groundAt;
  for (const [v, l, i] of [[-6.05, 0.62, 1], [-5.25, 0.95, 2], [-4.25, 0.98, 3], [-3.4, 0.68, 4], [0.45, 0.8, 5], [1.2, 0.66, 6], [1.78, 0.42, 7]]) set(P, C, 14.22 + 0.03 * Math.sin(i * 3), v, l, 0.35, 0.34, V + 0.02 * Math.sin(i * 5), g(14.2, v) - 0.1, 500 + i);
  for (const c of COLUMNS) if (c.plinth) set(LP, LC, c.u - 0.21 - 0.1, c.v, 1.04, 0.62, 0.2, V, g(c.u, c.v) - 0.06, 520 + (c.v | 0));
  set(LP, LC, 7.33, -1.3, 2.6, 0.42, 0.16, V, g(7.3, -1.3) - 0.06, 531);                        // the low gypsum step along the NE end of G
  set(P, C, 1.72, 4.62, 0.42, 0.4, 0.3, U, g(1.7, 4.6) - 0.05, 540);
  for (const L of EDGING) for (let i = 0, k = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < d; s += 0.36, k++) { if (fbm(k * 0.7, L[0][0], 2) < 0.34) continue; const u = a[0] + (b[0] - a[0]) * s / d, v = a[1] + (b[1] - a[1]) * s / d; set(P, C, u + 0.05 * Math.sin(k * 7), v, 0.24 + 0.08 * Math.sin(k * 3), 0.16, 0.15, U + Math.atan2(b[1] - a[1], b[0] - a[0]) + 0.2 * Math.sin(k * 11), g(u, v) - 0.07, 560 + k + L[0][0] | 0); } }
  for (const [B, D, m, name] of [[P, C, cut, 'arch-blocks'], [LP, LC, lime, 'arch-plinths']]) { const e = new BufferGeometry(); e.setAttribute('position', new Float32BufferAttribute(B, 3)); e.setAttribute('color', new Float32BufferAttribute(D, 3)); e.computeVertexNormals(); const q = new Mesh(e, m); q.name = name; q.castShadow = q.receiveShadow = true; G.add(q); }
  // ---- round things: the lids of the wells, the pierced boulder
  const R = [], tint = (e, f) => { const n2 = e.attributes.position.count, c = new Float32Array(n2 * 3); for (let i = 0; i < n2; i++) { const t = f(i, e.attributes.position); c[i * 3] = t; c[i * 3 + 1] = t * 0.97; c[i * 3 + 2] = t * 0.9; } e.setAttribute('color', new Float32BufferAttribute(c, 3)); return e; };
  for (const [u, v, r, h] of LIDS) { const e = new CylinderGeometry(r, r * 1.01, 0.12, 40, 1), [x, z] = at(u, v); e.translate(x, g(u, v) + 0.05, z); R.push(tint(e, (i, p) => 0.92 + 0.12 * fbm(p.getX(i) * 4, p.getZ(i) * 4, 2))); if (h) { const k = new CylinderGeometry(0.06, 0.06, 0.02, 14).translate(x, g(u, v) + 0.105, z); R.push(tint(k, () => 0.08)); } }
  { const e = new SphereGeometry(1, 36, 24), p = e.attributes.position, [x, z] = at(...BOULDER), y = g(...BOULDER); for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 0.86 + 0.3 * fbm(a * 1.4 + 3, c * 1.4 + b, 3), sq = 1 / (Math.abs(a) ** 3 + Math.abs(b) ** 3 + Math.abs(c) ** 3) ** (1 / 3); p.setXYZ(i, a * sq * 0.66 * k + x, b * sq * 0.34 * k + y + 0.2, c * sq * 0.5 * k + z); } e.computeVertexNormals(); R.push(tint(e, (i, q) => 0.9 + 0.2 * fbm(q.getX(i) * 3, q.getZ(i) * 3, 2))); R.push(tint(new CylinderGeometry(0.07, 0.07, 0.02, 14).translate(x + 0.1, y + 0.545, z - 0.1), () => 0.1)); }
  // the broken heads of the columns: core and mortar
  for (const c of COLUMNS) { const K = 10, J = 4, e = new BufferGeometry(), p = [], q = [], h = (s) => c.top - (c.kind === 'worn' ? 0.3 * Math.max(0, s - 0.55) : 0); const pt = (k, j) => { const a = Math.PI * k / K, r = c.r * 0.97 * j / J, y = h(k / K) + (j < J ? 0.05 * fbm(k * 0.9 + c.u, j * 1.1 + c.v, 2) : 0) - (c.kind === 'worn' ? 0.26 : 0.11), [x, z] = at(c.u + c.n * (Math.sin(a) * r - 0.04 * (1 - j / J)), c.v + c.n * Math.cos(a) * r); return [x, DATUM + y, z]; }; for (let k = 0; k < K; k++) for (let j = 0; j < J; j++) for (const m of [[k, j], [k, j + 1], [k + 1, j + 1], [k, j], [k + 1, j + 1], [k + 1, j]]) { p.push(...pt(...m)); const t = 0.6 + 0.3 * fbm(m[0] * 1.7, m[1] * 1.3, 2); q.push(t, t * 0.97, t * 0.9); } e.setAttribute('position', new Float32BufferAttribute(p, 3)); e.setAttribute('color', new Float32BufferAttribute(q, 3)); e.computeVertexNormals(); if (e.attributes.normal.getY(0) < 0) { const P2 = e.attributes.position.array; for (let i = 0; i < P2.length; i += 9) for (let d = 0; d < 3; d++) [P2[i + 3 + d], P2[i + 6 + d]] = [P2[i + 6 + d], P2[i + 3 + d]]; e.computeVertexNormals(); } e.setAttribute('uv', new Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); R.push(e); }
  const lids = new Mesh(mergeGeometries(R.map((e) => { const q = e.index ? e.toNonIndexed() : e; q.deleteAttribute('uv'); return q; })), cut); lids.name = 'arch-lids'; lids.castShadow = lids.receiveShadow = true; G.add(lids);
  // one wall at a time does its work, the one whose wanting piece is nearest to the eye; until a face is painted it shows a plain stone colour
  const wants = (w) => { let d = 1e9; for (const B of w.userData.bays) if (!B.painted || (B.want !== 'far' && !B.set)) d = Math.min(d, (B.d ?? 500) + (B.want === 'far' ? 30 : 0)); return d; }; let now = null;
  G.userData.busy = true; G.userData.near = (cam, t = 0, dt = 0) => {
    let best = 1e9, next = null; for (const w of W) { w.userData.o.ms = 0; const d = wants(w) - (w === now ? 1.5 : 0); if (d < best) { best = d; next = w; } } now = best < 1e8 ? next : null; const ms = now ? slice(best < 40 ? 9 : 5) : 0, t0 = performance.now(); if (ms) now.userData.o.ms = ms; G.userData.busy = !!now;
    for (const w of W) { w.userData.update(t, dt, cam); for (const B of w.userData.bays) if (B.mats) for (const m of Object.values(B.mats)) warm(m, bounce); } if (ms) spent(t0); };
  for (const w of W) for (const f of w.userData.faces) { warm(f.far.material, bounce); f.map.tex.needsUpdate = true; }
  // the piers' inside: a dark core behind the stones where no channel runs, and each pier whole for the sun's shadow map alone (the sheets of the sides leave slits at the corners)
  { const V = [], S = [], up = (B, q, lo, hi) => { q.forEach((a, i) => { const b = q[(i + 1) % q.length], [x0, z0] = at(...a), [x1, z1] = at(...b); B.push(x0, lo, z0, x1, lo, z1, x1, hi(b), z1, x0, lo, z0, x1, hi(b), z1, x0, hi(a), z0); }); }, lid = (B, q, hi) => { for (let i = 1; i + 1 < q.length; i++) for (const p of [q[0], q[i + 1], q[i]]) { const [x, z] = at(...p); B.push(x, hi(p), z); } };
    for (const [id, { p }] of Object.entries(PIERS)) { up(S, [...p].reverse(), DATUM - 0.8, ([a, b]) => DATUM + TOPS[id](a, b) - 0.06);
      STRIPS[id].forEach(([a, b, w]) => { const cut = SLOTS.some((s) => s.pier === id && s.c[0] > a[0] - 0.2 && s.c[0] < b[0] && Math.abs(s.c[1] - a[1]) < w / 2 + 0.4), x0 = cut ? 15.3 : a[0] + 0.3, q = [[x0, a[1] - w / 2 + 0.05], [b[0] - 0.3, b[1] - w / 2 + 0.05], [b[0] - 0.3, b[1] + w / 2 - 0.05], [x0, a[1] + w / 2 - 0.05]], hi = () => DATUM + Math.min(TOPS[id](x0, a[1]), TOPS[id](b[0], b[1]), TOPS[id]((x0 + b[0]) / 2, a[1])) - 0.24, r = [...q].reverse(); up(V, r, DATUM - 0.8, hi); lid(V, r, hi); lid(S, r, (e) => DATUM + TOPS[id](...e) - 0.06); }); }
    const mesh = (B, m) => { const e = new BufferGeometry(); e.setAttribute('position', new Float32BufferAttribute(B, 3)); e.setAttribute('color', new Float32BufferAttribute(new Float32Array(B.length).fill(0.34), 3)); e.computeVertexNormals(); return new Mesh(e, m); };
    const core = mesh(V, lime); core.name = 'arch-core'; const cast = mesh(S, new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide })); cast.name = 'arch-shadow'; cast.castShadow = true; cast.renderOrder = -1; G.add(core, cast); }
  G.userData.walls = W; return G;
}
export function build(ctx = {}) { const g = parts({ cut: ctx.mat, lime: ctx.mat }, true); let s; do s = g.next(); while (!s.done); const G = s.value, c = ctx.camera; for (const w of G.userData.walls) w.userData.update(0, 0, c || { position: { x: O[0] - 12, y: DATUM + 2, z: O[1] - 12 } }); const R = new Group(); G.position.set(-O[0], -DATUM + 0.4, -O[1]); R.add(G); return R; }
