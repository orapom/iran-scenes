// What years have put on the walls of the coppersmiths' square (koj-3, ava-6): an uneven top, slack cables from hook to hook, a
// downpipe, a meter box, the one great pan hung beside the mouth, and right of the closed shutter a pier whose plaster has
// come away in crusts. In the 1920s only the uneven top.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/square-walls', name: { fa: 'فرسودگی و سیم‌کشی دیوارهای میدان', en: 'Wear and wiring of the square\'s walls' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 28, d: 0.4, h: 5 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 14000 },
};
const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), h = (p, q) => hash(i + p, j + q); return (h(0, 0) * (1 - a) + h(1, 0) * a) * (1 - b) + (h(0, 1) * (1 - a) + h(1, 1) * a) * b; };

// along the top of a wall from a to b (left to right from outside), a rounded mud-and-gypsum coping that sags and swells
export function coping(B, a, b, top) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], O = [-R[1], R[0]], n = Math.ceil(L / 0.22), U = a[0] * R[0] + a[1] * R[1];
  B.of('old').sheet(n, 6, (u, v) => { const s = u * L, w = U + s, h = 0.05 + 0.13 * noise(w * 0.9, 3) + 0.07 * noise(w * 3.1, 9), q = v * Math.PI, d = Math.cos(q) * (0.1 + 0.05 * noise(w * 1.7, 5)) - 0.06, y = top - 0.1 + Math.sin(q) * (h + 0.1); return { p: [a[0] + R[0] * s + O[0] * d, y, a[1] + R[1] * s + O[1] * d], uv: [w, y], sky: 1, lamp: 0.2 }; }, { col: [0.93, 0.9, 0.86] });
}
// a slack cable through points, held by a hook at each
export function cable(B, pts, sag = 0.18, t = 0.014) {
  const p = B.of('paint'), o = { col: [0.03, 0.03, 0.032], sky: 0.9, lamp: 0.2 };
  for (let i = 1; i < pts.length; i++) { let a = pts[i - 1]; const A = a, C = pts[i], k = 9; for (let j = 1; j <= k; j++) { const v = j / k, q = [A[0] + (C[0] - A[0]) * v, A[1] + (C[1] - A[1]) * v - sag * (0.6 + 0.8 * hash(i, 2)) * 4 * v * (1 - v), A[2] + (C[2] - A[2]) * v]; p.bar(a, q, t, o); a = q; } p.box(C[0], C[1] - 0.03, C[2], 0.05, 0.06, 0.05, { col: [0.2, 0.17, 0.14], sky: 0.9 }); }
}
// the pan: a shallow dome, its back to the wall, on a hook (x, y: its middle; z: off the wall)
export function pan(B, x, y, z, r, col) {
  B.of('metal').sheet(36, 9, (u, v) => { const a = -u * Math.PI * 2, k = v < 0.95 ? (0.02 + v / 0.9 * 0.98) * r : r * 1.07, d = v < 0.95 ? 0.11 * (1 - (v / 0.9) ** 2) : 0; return { p: [x + Math.cos(a) * k, y + Math.sin(a) * k, z + d], uv: [u * 2, v * r], sky: 0.85, lamp: 0.4 }; }, { col });
  const p = B.of('paint'), o = { col: [0.1, 0.09, 0.08], sky: 0.8 }; p.bar([x, y + r, z], [x, y + r + 0.16, 0.05], 0.012, o); p.bar([x, y + r + 0.16, 0], [x, y + r + 0.16, 0.09], 0.02, o);
}
// the pier with its crusts of plaster coming away, X its middle, w its width, H its height
export function brokenPier(B, X, w, H) {
  const nx = 44, ny = 150, sk = 0.085, W = B.of('crust'), dep = (x, y) => {
    const e = 0.5 + 0.36 * (noise(y * 1.1, 1) - 0.5) * 2, half = 0.2 + 0.34 * noise(y * 1.3, 4) + 0.12 * noise(y * 5, 7) + (y < 0.9 ? 0.14 * (0.9 - y) : 0), q = half - Math.abs(x - e) + 0.07 * (noise(x * 9, y * 7) - 0.5), t = Math.min(1, Math.max(0, q / 0.022 + 0.5)) * (y > H - 0.35 ? 0 : 1);
    return [t, t * (0.008 + 0.055 * noise(x * 13, y * 9) * noise(x * 5 + 3, y * 4) * 1.8 + 0.022 * noise(x * 37, y * 27)) + (1 - t) * (sk + 0.012 * noise(x * 3, y * 2.4))];
  };
  W.sheet(nx, ny, (u, v) => { const y = v * H, [t, d] = dep(u, y), /* broken through to rubble and lumps of gypsum */ g = 0.5 + 0.42 * Math.min(1, d / 0.05) + 0.2 * noise(u * 61, y * 57), c = [0.93, 0.9, 0.84].map((k, i) => k * (1 - t) + [0.93, 0.9, 0.84][i] * g * t); return { p: [X + (u - 0.5) * w, y, u === 0 || u === 1 ? 0 : d], uv: [X + u * w, y], col: c, sky: 0.92 - 0.25 * t, lamp: 0.35 }; }, {});
}
// a green pole leaning on the shutter
export function pole(B, x) { const p = B.of('paint'), o = (col) => ({ col, sky: 0.9, lamp: 0.3 }); p.bar([x - 0.06, 0, 0.42], [x, 1.5, 0.24], 0.035, o([0.02, 0.3, 0.24])); p.bar([x, 1.5, 0.24], [x + 0.005, 1.72, 0.21], 0.036, o([0.75, 0.75, 0.72])); }
// the fittings on the mouth's wall, in the mouth's own frame (x right, y up, z out of the wall)
export function dress(B, old) {
  const p = B.of('paint'), r = rng(9), o = (col) => ({ col, sky: 0.9, lamp: 0.3 }); void r;
  pan(B, -2.32, 1.56, 0.06, 0.34, old ? [0.4, 0.39, 0.37] : [0.62, 0.63, 0.65]); if (old) return;
  const pipe = [0.5, 0.47, 0.42]; B.of('paint').lathe(-2.93, 0.25, 0.07, [[0.045, 0], [0.045, 4.5]], 10, { col: pipe, sky: 0.9, lamp: 0.3 }); for (const y of [1.1, 2.5, 3.9]) p.box(-2.93, y, 0.05, 0.16, 0.05, 0.12, o([0.22, 0.13, 0.08])); p.bar([-2.93, 0.27, 0.07], [-2.93, 0.12, 0.2], 0.08, o(pipe));
  p.box(-5.84, 2.0, 0.07, 0.26, 0.4, 0.13, o([0.55, 0.55, 0.52])); for (const y of [2.08, 2.2, 2.32]) p.box(-5.84, y, 0.14, 0.17, 0.05, 0.02, o([0.1, 0.1, 0.1])); p.bar([-5.9, 2.4, 0.05], [-5.9, 3.7, 0.05], 0.02, o([0.04, 0.04, 0.04])); p.bar([-5.8, 2.0, 0.05], [-5.8, 0.2, 0.05], 0.025, o([0.25, 0.24, 0.22]));
  cable(B, [[-8.7, 3.6, 0.05], [-5.9, 3.72, 0.05], [-2.93, 3.35, 0.06], [-1.2, 4.35, 0.05], [2.5, 4.1, 0.05], [5.15, 4.25, 1.16], [5.4, 4.2, 1.2], [5.95, 4.1, 0.06], [7.6, 4.0, 0.05]], 0.2); cable(B, [[-5.9, 3.5, 0.05], [-2.93, 3.45, 0.06], [-1.9, 3.1, 0.05]], 0.3, 0.011); cable(B, [[2.5, 4.1, 0.05], [2.62, 2.7, 0.05]], 0.02, 0.011);
  p.box(-4.6, 3.02, 0.012, 0.3, 0.1, 0.02, o([0.05, 0.16, 0.34]));   // the small blue plate over the shop: blank
}
export function build(ctx) { const B = new Bufs(); B.of('old').quad([-9, 0, 0], [8, 0, 0], [8, 4.9, 0], [-9, 4.9, 0], {}); coping(B, [-9, 0], [8, 0], 4.9); dress(B, false); brokenPier(B, 5.65, 0.74, 4.6); return B.meshes(mats(ctx), new Group()); }
