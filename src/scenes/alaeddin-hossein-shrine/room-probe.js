// Takes a mirrored room out of the running scene as rooms-seen.js wants it (only for make-rooms-seen.mjs, on a page with ?debug=1; visitors never load it). six(): the six faces in linear light, HDR; laid(): the four octahedral pictures, blurred over a cone
import { CubeCamera, FloatType, NearestFilter, Vector3, WebGLCubeRenderTarget } from 'three';
import { HALF_H, PLACE, ROOMS, SIZES, SOFT, TOP, W } from './rooms-seen.js';

const N = 128;
export function six(renderer, scene, at, hot) {
  const rt = new WebGLCubeRenderTarget(N * 2, { type: FloatType, minFilter: NearestFilter, magFilter: NearestFilter }), cam = new CubeCamera(0.12, 90, rt), was = []; cam.position.set(...at); scene.add(cam); cam.updateMatrixWorld(true);
  for (const [m, k] of hot) if (m?.color) { was.push([m, m.color.clone()]); m.color.multiplyScalar(k); }
  const ac = renderer.autoClear; renderer.autoClear = true; try { cam.update(renderer, scene); } finally { renderer.autoClear = ac; for (const [m, c] of was) m.color.copy(c); scene.remove(cam); }
  // each face halved, so that a lamp no wider than a pixel is not lost
  const F = []; for (let i = 0; i < 6; i++) { const b = new Float32Array(4 * N * N * 4), o = new Float32Array(N * N * 3); renderer.readRenderTargetPixels(rt, 0, 0, N * 2, N * 2, b, i); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let c = 0; c < 3; c++) { let s = 0; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = b[((y * 2 + v) * N * 2 + x * 2 + u) * 4 + c]; s += Number.isFinite(q) ? Math.min(90, Math.max(0, q)) : 0; } o[(y * N + x) * 3 + c] = s / 4; } F.push(o); }
  F.ax = axes(cam); rt.dispose(); return F;
}
// each face's own axes, asked of its camera: forward, right, up as they lie in the picture
const axes = (cam) => cam.children.map((c) => { const p = (x, y) => new Vector3(x, y, 0.5).unproject(c).sub(cam.position), o = p(0, 0), l = o.length(); return [o, p(1, 0).sub(o), p(0, 1).sub(o)].map((v) => v.divideScalar(l).toArray()); }), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dirOf = ([f, r, t], x, y) => { const u = 2 * (x + 0.5) / N - 1, v = 2 * (y + 0.5) / N - 1, d = f.map((e, i) => e + r[i] * u + t[i] * v), l = Math.hypot(...d); return [d[0] / l, d[1] / l, d[2] / l, 1 / (l * l * l)]; };
const unoct = (u, v) => { let x = u * 2 - 1, z = v * 2 - 1; const y = 1 - Math.abs(x) - Math.abs(z); if (y < 0) [x, z] = [(1 - Math.abs(z)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (z >= 0 ? 1 : -1)]; const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
function look(F, d) { let i = 0, m = -2; F.ax.forEach(([f], k) => { const c = dot(f, d); if (c > m) { m = c; i = k; } }); const [, r, t] = F.ax[i], at = (e) => Math.min(N - 1, Math.max(0, Math.floor((dot(e, d) / m * 0.5 + 0.5) * N))), k = (at(t) * N + at(r)) * 3; return [F[i][k], F[i][k + 1], F[i][k + 2]]; }
export function laid(F) {   // one half of the picture, as numbers 0..255 (root of the light, so that dark tones keep their steps)
  const out = new Uint8ClampedArray(W * HALF_H * 4).fill(255), D = [], C = []; for (let i = 0; i < 6; i++) for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) { const d = dirOf(F.ax[i], x + 0.5, y + 0.5); D.push(d); const c = [0, 0, 0]; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let e = 0; e < 3; e++) c[e] += F[i][((y + v) * N + x + u) * 3 + e] / 4; C.push(c); }
  SIZES.forEach((s, l) => { const [px, py] = PLACE[l]; for (let y = -1; y <= s; y++) for (let x = -1; x <= s; x++) { let u = (x + 0.5) / s, v = (y + 0.5) / s; if (u < 0 || u > 1) { u = u < 0 ? -u : 2 - u; v = 1 - v; } if (v < 0 || v > 1) { v = v < 0 ? -v : 2 - v; u = 1 - u; }
    let c = [0, 0, 0]; if (l === 0) { for (const [a, b] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { const q = look(F, unoct(Math.min(1, Math.max(0, u + a / s)), Math.min(1, Math.max(0, v + b / s)))); c = c.map((e, i) => e + q[i] / 4); } }
    else { const d = unoct(u, v), k = 1 / (SOFT[l] * SOFT[l]), lim = 1 - 4.6 / k; let w = 0; for (let i = 0; i < D.length; i++) { const e = D[i], cs = e[0] * d[0] + e[1] * d[1] + e[2] * d[2]; if (cs < lim) continue; const g = Math.exp((cs - 1) * k) * e[3]; w += g; c[0] += C[i][0] * g; c[1] += C[i][1] * g; c[2] += C[i][2] * g; } c = c.map((e) => e / w); }
    const o = ((py + y) * W + px + x) * 4; for (let e = 0; e < 3; e++) out[o + e] = 255 * Math.sqrt(Math.min(1, c[e] / TOP)); } }); return out;
}
export function take(A, renderer, room, hot, hide) { const vis = []; for (const o of hide) { vis.push([o, o.visible]); o.visible = false; } const F = six(renderer, A.scene, ROOMS[room].at, hot), P = laid(F); for (const [o, v] of vis) o.visible = v; let m = 0; for (const f of F) for (const v of f) m += v; return { P, mean: m / (6 * N * N * 3) }; }
