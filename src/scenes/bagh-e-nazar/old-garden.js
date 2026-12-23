// The garden's own works in 1891 (kitlv-81839, -81838): trodden earth and river cobbles along the avenues, the low paved platform at their
// crossing with squat tapering white stones at its corners, a narrow earth ditch along the walk, a broken piece of a great jar in the grass, the high earthen wall (earth-wall.js) with the gate at the street
// end of the long avenue (old-gate.js). The ditch: the print shows a dark furrow a hand or two wide between the cobbles and the trodden strip, no stones, no water; how far it runs is not known, here along
// the whole avenue (D). Inferred (D): the wall's height.
import { Group, MeshLambertMaterial } from 'three';
import { rng } from '../../tex.js';
import { shared, matt, dress } from './context.js';
import { Mould, resample } from './geom.js';
import { build as earthWall } from './earth-wall.js';
import { build as gate } from './old-gate.js';
import { build as townSide } from './town-side.js';
import { cobble } from './tex.js';
import { lanterns } from './lantern.js';
import { AVENUE_1891, CAM, CROSS, HOUSE_PATH, LAWN, MANSION, PATHS } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/old-garden', name: { fa: 'خیابان‌ها و دیوار باغ در ۱۲۷۰', en: 'Avenues and wall of 1891' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 185, d: 238, h: 4.2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-orange-avenue-in-1891-kitlv-81839'], budget: { tris: 20000 },
};
const JAR2 = [4.4, CAM.z + 10.4, 2.5];
export function build(ctx) {
  const S = shared(ctx), G = new Group(), C = new Mould(), A = new Mould(), M = new Mould(), r = rng(1891), y = LAWN + 0.075, [t, relief] = cobble();
  // the red of the vertex colour carries half the width (over 5); the shader frays the edge and lets the stones run out into the earth
  const run = (line, w, k) => C.strip(line, w + 1.1, y + k * 0.006, [w * 0.1, 1, 1], { seg: 0.5 });
  run([[0, -89], ...AVENUE_1891.slice(1), [6.9, 85]], 2.5, 0); run(PATHS.find((p) => p.id === 'cross-avenue').line, 2.1, 1); run([...HOUSE_PATH, [9.5, 138.9]], 1.7, 2);
  const cm = dress(S, new MeshLambertMaterial({ map: t, bumpMap: relief, bumpScale: 2.6, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { key: 'cobbles', map: '{ vec4 n = texture2D(uNoise, vWp.xz * 0.16), k = texture2D(uNoise, vWp.xz * 1.3); vec3 e = vec3(0.4, 0.33, 0.24) * (0.8 + 0.4 * k.r); diffuseColor.r /= max(vColor.r, 0.01); float side = vColor.r * 5.0 - abs(vUv2.x) + (n.g - 0.5) * 1.1 + (k.r - 0.5) * 0.5; if (side < 0.0) discard; diffuseColor.rgb = mix(diffuseColor.rgb * vec3(1.0, 0.95, 0.86), e, max(smoothstep(0.36, 0.6, n.r + (k.g - 0.5) * 0.4), smoothstep(0.32, 0.04, side))); float far = smoothstep(uShadow.z * 0.72, uShadow.z * 0.98, distance(vWp.xz, uShadow.xy)); diffuseColor.rgb *= 1.0 - far * 0.5 * (1.0 - uNight); }' });
  cm.map.repeat.set(0.5, 0.5); relief.repeat.set(0.5, 0.5); G.add(C.mesh(cm, { cast: false, name: 'cobbles' }));
  // the platform and its stones
  const { x, z } = CROSS; M.turned(x, z, -0.06, 7.2, 6.4, LAWN - 0.2, 0.03, '#b7aa90'); for (let i = 0; i < 90; i++) { const a = (r() - 0.5) * 6.9, b = (r() - 0.5) * 6.1; M.turned(x + a, z + b, r() * 0.3, 0.5 + r() * 0.35, 0.4 + r() * 0.3, 0.02, 0.035 + r() * 0.012, ['#c2b69e', '#ada085', '#bcae93', '#a39679'][Math.floor(r() * 4)]); }
  // cut blocks, a little narrower at the top, their edges rounded, chipped, whitened
  for (const [a, b, w, h, q] of [[-2.9, -2.4, 0.56, 0.52, 0.1], [2.95, -2.5, 0.54, 0.5, -0.12], [-2.75, 2.55, 0.52, 0.56, 0.3], [2.9, 2.4, 0.5, 0.47, 0.2], [-2.0, -2.75, 0.5, 0.45, -0.2], [2.05, 2.75, 0.53, 0.5, 0.06]]) { const c = Math.cos(q), k = Math.sin(q), N = 20, ring = (f, y) => Array.from({ length: N }, (_, i) => { const t = i / N * 6.283, m = Math.pow(Math.abs(Math.cos(t)) ** 5 + Math.abs(Math.sin(t)) ** 5, -0.2) * w / 2 * f * (1 + 0.02 * Math.sin(i * 7 + a * 9)), u = Math.cos(t) * m, v = Math.sin(t) * m; return [x + a + u * c - v * k, y, z + b + u * k + v * c]; }), L = [[1, 0.02], [0.98, h * 0.35], [0.9, h * 0.8], [0.87, h - 0.03], [0.8, h], [0.02, h + 0.008]].map(([f, y]) => ring(f, y)); for (let j = 0; j + 1 < L.length; j++) for (let i = 0; i < N; i++) { const e = (i + 1) % N; M.quad(L[j][e], L[j][i], L[j + 1][i], L[j + 1][e], j < 1 ? '#c9c0aa' : (i * 7 + j) % 11 ? '#e4decf' : '#d3cab6'); } }
  // the broken jar or basin lying in the grass before the crossing (kitlv-81839, lower left): a pale curved shell, hollow side up
  // and another piece of it nearer the street end (its place there is inferred, D)
  for (const [X0, Z0, ry] of [[x + 5.6, z - 7.4, 0], JAR2]) { const y0 = LAWN - (ry ? 0.02 : 0.05), cr = Math.cos(ry), sr = Math.sin(ry), N = 12, at = (i, j, R) => { const t = -0.95 + 1.9 * i / N, l = j / 6, e = 0.05 * Math.sin(i * 1.9) + 0.04 * Math.sin(i * 4.3), len = 0.44 + e, p = R * (1 - 0.25 * l); const u = (l - 0.5) * len * 0.8 + 0.1 * Math.cos(t), v = p * Math.cos(t) - (l - 0.5) * 0.18; return [X0 + u * cr + v * sr, y0 + 0.2 + p * Math.sin(t) * 0.8 + l * 0.05, Z0 - u * sr + v * cr]; }; for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) { const q = (R, f) => { const v = [at(i, j, R), at(i + 1, j, R), at(i + 1, j + 1, R), at(i, j + 1, R)]; M.quad(...(f ? v : v.reverse()), f ? '#a89c84' : '#e0d8c5'); }; q(0.25, true); q(0.22, false); } for (let i = 0; i < N; i++) M.quad(at(i, 6, 0.22), at(i, 6, 0.25), at(i + 1, 6, 0.25), at(i + 1, 6, 0.22), '#efe9da').quad(at(i, 0, 0.25), at(i, 0, 0.22), at(i + 1, 0, 0.22), at(i + 1, 0, 0.25), '#efe9da'); M.turned(X0 + 1.5, Z0 - 0.3, 0.4, 0.42, 0.2, LAWN - 0.05, LAWN + 0.09, '#cfc7b3'); }
  // the ditch: a furrow 5 to 9 cm deep between two low crumbled banks of its own earth, at the very edge of the cobbles; here and there it is trodden in
  const ch = resample([[1.62, -86], [1.62, -5], [2.3, 6], [4.75, 39]], 0.22), across = [-0.3, -0.17, -0.09, -0.045, 0.045, 0.1, 0.18, 0.32], tone = ['#a39378', '#ab9b80', '#8d7d63', '#695c47', '#6e604a', '#94846a', '#a99a7f'], nz = (n, s) => { const q = Math.sin(n * 12.9898 + s * 78.233) * 43758.5453; return q - Math.floor(q) - 0.5; };
  const cut = ch.map((p, i) => { const k = 0.5 + 0.5 * Math.sin(i * 0.11) * Math.sin(i * 0.031 + 1), full = Math.min(1, Math.max(0.12, k * 1.9 - 0.1)), off = 0.05 * Math.sin(i * 0.33) + 0.03 * Math.sin(i * 0.84); return across.map((u, j) => { const lip = j === 2 || j === 5 ? 1 : j === 1 || j === 6 ? 0.62 : 0; return [p[0] + off + u * (0.75 + 0.5 * k) + nz(i, j) * (lip ? 0.05 : 0.018), LAWN + 0.084 + full * (lip * (0.062 + 0.05 * nz(i, j + 9)) + (j === 3 || j === 4 ? 0.004 : 0)) - (j % 7 ? 0 : 0.03), p[1] + nz(i, j + 20) * 0.05]; }); });
  for (let i = 0; i + 1 < cut.length; i++) for (let j = 0; j + 1 < across.length; j++) A.quad(cut[i][j], cut[i + 1][j], cut[i + 1][j + 1], cut[i][j + 1], tone[j]);
  for (let i = 0; i < 700; i++) { const p = ch[Math.floor(r() * ch.length)], s = 0.012 + 0.03 * r() * r(), u = (r() < 0.5 ? -1 : 1) * (0.08 + 0.3 * r() * r()); A.turned(p[0] + u, p[1] + r() * 0.2, r() * 3, s * 1.5, s, LAWN + 0.06, LAWN + 0.085 + s * 0.7, tone[Math.floor(r() * 2)]); }   // crumbs of earth
  const m = M.mesh(matt(S, 'oldstone', { grain: 0.35, size: 1.1, stain: 0.3 }), { name: 'platform' }), w = gate(ctx), e = earthWall(ctx);
  const am = matt(S, 'ditch', { grain: 0.7, size: 0.5 });
  G.add(m, w, e, townSide(ctx), A.mesh(am, { cast: false, name: 'ditch' }), lanterns(ctx, [[CROSS.x + 1.5, 0.04, CROSS.z + 0.7], [MANSION.x + 1.75, 0, MANSION.z - 3.6]])); G.userData.floors = [G.children[0], m]; G.userData.solids = [...w.userData.solids, e]; return G;
}
