// What is the Shah Hamzeh lane's own: over its middle part a flat ceiling of close-set peeled round poles under matting, with a low gable on timber trusses over it, on walls raised to 5.7 m with a row of
// oblong openings below it (irib-2017-07b); in its last part a long blank grey plaster wall, a rusty post let into its corner (irib-2022); the paving of
// 2022, cream sawn stone in courses across the lane with one strip along it (chtn-2022-12); and the light that falls through the vaults' round holes.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, ShaderMaterial, AdditiveBlending, DoubleSide } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { LANES, bays } from '../layout.js';
import { STYLE } from '../vault.js';
import { rng } from '../../../tex.js';
export const meta = {
  id: 'kazerun-bazaar/hamzeh-lane', name: { fa: 'راستهٔ شاه‌حمزه: سقف چوبی، سنگ‌فرش و نور روزن‌ها', en: 'Shah Hamzeh lane: pole ceiling, paving, light of the roof holes' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 5.2, d: 40, h: 5.9 }, sources: ['places/kazerun-bazaar/NOTES.md#hamzeh-lane'], budget: { tris: 14000 },
};
export const POLES = 5.7;
const at3 = (q) => (s, t, y) => { const a = q.at(Math.min(q.len, Math.max(0, s)), t); return [a[0], y, a[1]]; };
export function poleLane(B, lane, { r = rng(9) } = {}) {
  const q = lane.path, L = q.len, hw = lane.w / 2, P = at3(q), w = B.of('wood'), W = B.of('limed'), Y = POLES - 0.08;
  for (let s = 0.06; s < L; s += 0.125 + r() * 0.03) { const y = Y + (r() - 0.5) * 0.035, c = 0.82 + r() * 0.5, k = 0.085 + r() * 0.035; const b = B.of('paint'), y1 = y + (r() - 0.5) * 0.04, ds = (r() - 0.5) * 0.09, R = k / 2, tone = r() < 0.12 ? 0.7 : 1; for (let j = 0; j < 4; j++) { const f = Math.PI * j / 4, g = Math.PI * (j + 1) / 4, a = [Math.cos(f) * R, -Math.sin(f) * R], e = [Math.cos(g) * R, -Math.sin(g) * R], v = c * tone * [0.62, 1, 1, 0.62][j]; b.quad(P(s + a[0], -hw - 0.22, y + a[1]), P(s + ds + a[0], hw + 0.22, y1 + a[1]), P(s + ds + e[0], hw + 0.22, y1 + e[1]), P(s + e[0], -hw - 0.22, y + e[1]), { col: [0.6 * v, 0.47 * v, 0.31 * v], sky: 0.52, lamp: 0.34 }); } }
  B.of('mat').sheet(Math.ceil(L), 2, (u, v) => ({ p: P(u * L, (v * 2 - 1) * (hw + 0.25), Y + 0.075), uv: [u * L, v * 4], sky: 0.42, lamp: 0.25 }), { col: [0.95, 0.92, 0.8], flip: true }); B.of('mat').sheet(Math.ceil(L), 2, (u, v) => ({ p: P(u * L, (v * 2 - 1) * (hw + 0.55), Y + 0.13), uv: [u * L, v * 4], sky: 1, lamp: 0 }), { col: [0.86, 0.8, 0.68], flip: false });
  for (const e of [-1, 1]) {
    const put = (m, s0, s1, y0, y1, d, o) => { const T = e * (hw - d), k = [P(s0, T, y0), P(s1, T, y0), P(s1, T, y1), P(s0, T, y1)], uv = o.uv || [[s0, y0], [s1, y0], [s1, y1], [s0, y1]]; if (e < 0) { k.reverse(); uv.reverse(); } B.of(m).quad(...k, { ...o, uv }); };
    for (let s = 1; s < L - 1.4; s += 2.05) {   // the openings under the ceiling, their sills in light; a sunk panel below each
      if (r() < 0.12) continue; const a = s + r() * 0.14, b = a + 1.08 + r() * 0.12; put('eye', a, b, 4.92, 5.42, 0.012, {}); put('white', a - 0.05, b + 0.05, 4.84, 4.92, 0.03, { col: [1, 0.98, 0.92], sky: 0.95, lamp: 0.3 }); for (const x of [a, b]) put('white', x - 0.03, x + 0.03, 4.92, 5.42, 0.02, { col: [0.95, 0.92, 0.86], sky: 0.8, lamp: 0.3 }); put('paint', a + (b - a) / 2 - 0.015, a + (b - a) / 2 + 0.015, 4.92, 5.42, 0.022, { col: [0.16, 0.1, 0.07], sky: 0.5, lamp: 0.2 });
      put('limed', a - 0.2, b + 0.2, 3.35, 4.62, 0.008, { col: [0.93, 0.87, 0.75], sky: 0.4, lamp: 0.34 }); for (const [y0, y1, c] of [[4.58, 4.62, 0.45], [3.35, 3.375, 1.2]]) put('paint', a - 0.2, b + 0.2, y0, y1, 0.012, { col: [0.6 * c, 0.55 * c, 0.46 * c], sky: 0.4, lamp: 0.3 });
    }
    put('paint', 0, L, 3.0, 3.03, 0.02, { col: [0.05, 0.05, 0.05], sky: 0.3, lamp: 0.3 });
  }
  // the second layer: sawn boards on the poles, and on them low timber trusses under pale sheet (film of 22 July 2017); seen from the roofs only
  { const E = Y + 0.22, H = hw * 0.62 + 0.25, T = hw + 0.75, n = Math.round(L / 3); for (const e of [-1, 1]) { const k = [P(-0.1, e * T, E), P(L, e * T, E), P(L, 0, E + H), P(-0.1, 0, E + H)], uv = [[0, 0], [L, 0], [L, T], [0, T]]; if (e < 0) { k.reverse(); uv.reverse(); } B.of('metal').quad(...k, { col: [0.56, 0.56, 0.5], sky: 1, lamp: 0, uv }); }
    for (let i = 0; i <= n; i++) { const s = Math.min(L - 0.05, Math.max(0.05, i * L / n)), o = { col: [0.95, 0.8, 0.6], sky: 0.8 }; w.bar(P(s, -hw - 0.5, E), P(s, hw + 0.5, E), 0.1, o); w.bar(P(s, 0, E), P(s, 0, E + H - 0.06), 0.1, o); for (const e of [-1, 1]) { w.bar(P(s, e * (hw + 0.6), E), P(s, 0, E + H - 0.07), 0.1, o); w.bar(P(s, 0, E + 0.05), P(s, e * hw * 0.5, E + H * 0.48), 0.08, o); } } }
  const g = B.of('glow'); for (let s = 2.5; s < L; s += 5.5) { const c = P(s, 0.15, 0); w.bar([c[0], 4.3, c[2]], [c[0], Y, c[2]], 0.012, { col: [0.03, 0.03, 0.03], sky: 0.3 }); g.lathe(c[0], 4.16, c[2], [[0.005, 0], [0.04, 0.04], [0.045, 0.08], [0.02, 0.14]], 8, { col: [1, 1, 1] }); } void W;
}
// the blank wall of the last part, on the prayer hall's side: rough grey render to the eaves, stained low down, a rusty steel post at each end
export function blankWall(B, lane, side, H = 5.05, light = () => 0.6) {
  const q = lane.path, L = q.len, P = at3(q), T = side * (lane.w / 2 - 0.03), n = Math.ceil(L * 1.5);
  B.of('limed').sheet(n, 6, (u, v) => { const s = u * L, y = v * H, k = 0.92 + 0.1 * Math.sin(s * 0.9 + y) * Math.sin(y * 2.1 + s * 0.37) - (y < 0.7 ? 0.16 * (1 - y / 0.7) : 0); return { p: P(s, T - side * 0.02 * Math.sin(s * 1.3 + y * 1.7), y), uv: [s, y], sky: light(s) * (0.55 + 0.05 * y), lamp: 0.42, col: [0.7 * k, 0.71 * k, 0.65 * k] }; }, { flip: side > 0 });
  for (const s of [0.15, L - 0.15]) { const a = P(s, T - side * 0.05, 0); B.of('paint').bar(a, [a[0], H, a[2]], 0.16, { col: [0.13, 0.085, 0.07], sky: light(s) * 0.6, lamp: 0.35 }); }
}
// cream sawn stones in courses across the lane, joints broken, one strip along it off the middle; every eighth course finely punched
// sawn slabs: each takes a little calm piece of the stone's sheet, so no veins run on from slab to slab
const slab = (t, s, w, d) => { const a = (t * 7.31 + s * 3.77) % 1, b = (t * 2.93 + s * 5.19) % 1, k = 0.045; return [[a, b], [a + w * k, b], [a + w * k, b + d * k], [a, b + d * k]]; };
export function stoneFloor(B, lane, light, { r = rng(21) } = {}) {
  const q = lane.path, L = q.len, hw = lane.w / 2 + 0.05, P = at3(q), b = B.of('sill'), strip = [0.42, 0.68]; let k = 0;
  for (let s = 0; s < L; k++) {
    const d = Math.min(L - s, k % 3 === 1 ? 0.3 : 0.4); if (d < 0.02) break; const g = 0.006;
    for (const [t0, t1] of [[-hw, strip[0]], [strip[1], hw]]) { let t = t0; while (t < t1 - 0.01) { const w = Math.min(t1 - t, t === t0 ? 0.35 + r() * 0.75 : 0.8 + r() * 0.45), c = 0.9 + r() * 0.24, l = light(s + d / 2), wide = t + w > t1 - 0.12 ? t1 - t : w; b.quad(P(s + g, t + g, 0), P(s + g, t + wide - g, 0), P(s + d - g, t + wide - g, 0), P(s + d - g, t + g, 0), { col: [1.24 * c, 1.19 * c, 1.08 * c], sky: l, lamp: 0.55, uv: slab(t, s, wide, d) }); t += wide; } }
    s += d;
  }
  for (let s = 0; s < L; s += 0.9) { const e = Math.min(L, s + 0.894), c = 0.95 + r() * 0.15; b.quad(P(s, strip[0] + 0.006, 0), P(s, strip[1] - 0.006, 0), P(e, strip[1] - 0.006, 0), P(e, strip[0] + 0.006, 0), { col: [1.4 * c, 1.32 * c, 1.14 * c], sky: light(s), lamp: 0.55, uv: slab(0.4, s, 0.26, e - s) }); }
  B.of('earth').sheet(Math.ceil(L), 1, (u, v) => ({ p: P(u * L, (v * 2 - 1) * hw, -0.006), uv: [u * L, v * 4], sky: light(u * L) * 0.5, lamp: 0.3 }), { col: [0.5, 0.47, 0.42] });
}
// the dusty light under each round hole of the vaults: a leaning soft column and the bright patch it makes; by day only
export function shafts(ids, roofFor, old) {
  const p = [], a = [], nn = [], ix = [];
  for (const l of LANES) { if (!ids.includes(l.id) || !roofFor(l, old).startsWith('vault')) continue; const st = STYLE[roofFor(l, old)], { n, p: step } = bays(l), top = st.spring + st.rise + 0.1;
    for (let i = 0; i < n; i++) { const c = l.path.at((i + 0.5) * step, 0), dx = 0.5, dz = 0.62, N = 18, k = 0.75 + 0.25 * Math.sin(i * 2.7), b0 = p.length / 3;
      for (let j = 0; j <= N; j++) { const t = j / N * 6.2832; for (const [y, R, f, al] of [[top, 0.24, 0, 0.5], [1.4, 0.36, 0.7, 0.22], [0.02, 0.44, 1, 0]]) { p.push(c[0] + dx * f + Math.cos(t) * R, y, c[1] + dz * f + Math.sin(t) * R); a.push(al * k); nn.push(Math.cos(t), 0, Math.sin(t)); } }
      for (let j = 0; j < N; j++) for (let m = 0; m < 2; m++) { const A = b0 + j * 3 + m, D = A + 3; ix.push(A, D, A + 1, D, D + 1, A + 1); }
      const m0 = p.length / 3; p.push(c[0] + dx, 0.03, c[1] + dz); a.push(1.5 * k); nn.push(0, 0, 0); for (let j = 0; j <= 16; j++) { const t = j / 16 * 6.2832; p.push(c[0] + dx + Math.cos(t) * 0.52, 0.03, c[1] + dz + Math.sin(t) * 0.46); a.push(0); nn.push(0, 0, 0); } for (let j = 0; j < 16; j++) ix.push(m0, m0 + 2 + j, m0 + 1 + j); } }
  const G = new BufferGeometry(); G.setAttribute('position', new Float32BufferAttribute(p, 3)); G.setAttribute('a', new Float32BufferAttribute(a, 1)); G.setAttribute('n', new Float32BufferAttribute(nn, 3)); G.setIndex(ix);
  const M = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'attribute float a; attribute vec3 n; varying float v; varying vec3 N; varying vec3 E; void main(){ v = a; N = n; E = cameraPosition - (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float v; varying vec3 N; varying vec3 E; uniform float k; void main(){ float l = length(N), d = length(E), f = l < .1 ? 1. : pow(abs(dot(N / l, normalize(vec3(E.x, 0., E.z)))), 2.6) * smoothstep(.4, 3., d) * .8; gl_FragColor = vec4(vec3(1., .93, .78) * v * k * f, 1.); }' });
  const m = new Mesh(G, M); m.name = 'light of the roof holes'; m.renderOrder = 5; m.userData.noCollide = true; m.userData.day = (d) => { M.uniforms.k.value = 0.2 * d; m.visible = d > 0.05; }; return m;
}
export function build(ctx) { const g = new Group(), B = new Bufs(), l = LANES.find((x) => x.id === 'hamzeh-2'); poleLane(B, l); stoneFloor(B, l, () => 0.6); B.meshes(mats(ctx), g); g.position.set(-100, 0, -155); const o = new Group(); o.add(g); return o; }
