// Flowstone as the water made it: columns and curtains drawn in many upright flutes and drips, no cones. 'bank': what stands on the bank behind the two
// cisterns (films of 2019 and 2020); 'jamb': the tall fluted wall the third basin leans on (films of 2018 and 2023). Places by the films, sizes by eye.
import { BufferAttribute, BufferGeometry, IcosahedronGeometry, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm, noise2 } from '../../tex.js';
import { build as rock } from './rock.js';
export const meta = {
  id: 'shapur-cave/dripstone', name: { fa: 'ستون‌ها و پرده‌های آهکی', en: 'Dripstone columns and curtains' }, kind: 'terrain', place: 'shapur-cave', made: 'code',
  size: { w: 6, d: 10, h: 12 }, sources: ['places/shapur-cave/NOTES.md#cisterns-built'], budget: { tris: 20000 },
};
const lerp = (a, b, t) => a + (b - a) * t, cl = (t) => Math.min(1, Math.max(0, t));
// a standing mass: middle (x, z), foot y, height h, half sizes rx, rz; foot and head: how far it spreads there; top: it ends in a rounded head below the roof
export function mass({ x, y, z, h, rx, rz = rx, seed = 1, nu = 72, nv = 48, foot = 0.5, head = 0.4, top = false, flute = 0.2, tint = 0, dull = 1, steps = 0, fade = 0 }) {
  const n = noise2(seed, 64), P = new Float32Array((nu + 1) * (nv + 1) * 3), C = new Float32Array(P.length), I = [], size = Math.sqrt(rx * rz), pipes = Math.max(5, Math.round(size * 9));
  for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) {
    const a = (i % nu) / nu * Math.PI * 2, v = j / nv, c = Math.cos(a), s = Math.sin(a), Y = v * h, qx = c * 2.2 + 20, qz = s * 2.2 + 20, wander = 5.5 * n(qx * 0.9 + Y * 0.05, qz * 0.9 + 7) + 0.9 * n(qx * 3 + Y * 0.25, qz * 3), big = fbm(n, qx * 0.8, qz * 0.8 + Y * 0.22 / Math.max(0.5, size), 3) - 0.5;
    const len = n(c * pipes * 0.5 + 9, s * pipes * 0.5 + 9), stop = cl((Y / h - len * 0.8 + 0.25) * 6), f1 = Math.abs(Math.sin(a * pipes / 2 + wander)), f2 = Math.abs(Math.sin(a * pipes * 1.35 + wander * 2.3 + 1.3)), knob = fbm(n, a * 4 * size + 30, Y * 2.4 + 5, 3) - 0.5;      // pipes that hang down and end at different heights
    const calm = fade ? 1 - cl((Y - fade) / 5) : 1; let r = 1 + (fade ? 0.35 * cl((Y - fade) / 9) ** 1.5 : 0) + foot * (1 - cl(v * 4.5)) ** 2 + head * cl((v - 0.72) / 0.28) ** 2 + 0.55 * big + calm * flute * (0.3 + 1.1 * n(qx * 1.3 + 5, qz * 1.3 + Y * 0.35)) * ((f1 - 0.6) * (0.4 + 0.7 * stop) + 0.6 * (f2 - 0.6)) + (0.30 * knob + 0.13 * (n(a * 9 * size + 8, Y * 5) - 0.5)) / Math.max(0.8, size * 0.75); const t = top ? cl((v - 0.35) / 0.65) * Math.PI / 2 : 0, shut = Math.cos(t); if (steps) { const e = Y / steps + 1.3 * n(qx * 0.7 + 4, qz * 0.7), q = e - Math.floor(e); r += 0.16 * (Math.min(1, (1 - q) * 5) * q - 0.4); } if (top) r = (r * 0.6 + 0.4 + (r - 1) * 0.4 * shut) * shut;
    P.set([x + c * r * rx, y + (top ? h * (t ? 0.35 + 0.65 * Math.sin(t) : v) * (1 + 0.22 * shut * (n(qx + 3, qz + 3) - 0.5)) : Y), z + s * r * rz], k * 3);
    const p = cl(0.5 + 1.3 * knob + 0.7 * big), white = cl(0.15 + 1.1 * n(a * 2.6 * size + 3, Y * 0.18) - 0.25 + 0.45 * (f1 - 0.4)), run = cl(2.6 * n(a * 5 * size + 40, Y * 0.12 + 9) - 1.75), low = cl(1 - Y / 1.1), g = lerp(0.72, 1.08, f1 * 0.6 + 0.4 * p);
    C.set([0, 1, 2].map((q) => { let w = lerp([0.30, 0.255, 0.205][q], [0.56, 0.52, 0.45][q], white); w = lerp(w, [0.42, 0.29, 0.16][q], tint * cl(1.4 * big + 0.55)); w = lerp(w, [0.13, 0.115, 0.10][q], run * 0.6); w = lerp(w, [0.235, 0.20, 0.155][q], low * 0.6); return Math.sqrt(w * g * dull); }), k * 3);
    if (j < nv && i < nu) I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('color', new BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const p = j * (nu + 1), q = p + nu, t = [N.getX(p) + N.getX(q), N.getY(p) + N.getY(q), N.getZ(p) + N.getZ(q)], l = Math.hypot(...t) || 1; for (const e of [p, q]) N.setXYZ(e, ...t.map((v) => v / l)); } return g;
}
// a fallen stone: a ball cut by a handful of planes, so that it has faces and edges
export function stone({ x, y, z, k, seed = 1 }) {
  let q = seed * 7919 % 2147483647; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, g = new IcosahedronGeometry(1, 2), p = g.attributes.position, F = Array.from({ length: 9 }, () => { const a = rnd() * 6.283, h = rnd() * 2 - 1, r = Math.sqrt(1 - h * h); return [r * Math.cos(a), h, r * Math.sin(a), 0.45 + 0.35 * rnd()]; }), C = new Float32Array(p.count * 3), t = 0.7 + 0.5 * rnd(), s = [1 + 0.5 * rnd(), 0.6 + 0.3 * rnd(), 0.8 + 0.4 * rnd()];
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; for (const f of F) { const d = v[0] * f[0] + v[1] * f[1] + v[2] * f[2] - f[3]; if (d > 0) for (let j = 0; j < 3; j++) v[j] -= d * f[j]; } p.setXYZ(i, x + v[0] * k * s[0], y + v[1] * k * s[1], z + v[2] * k * s[2]); C.set([0.30, 0.265, 0.215].map((w) => Math.sqrt(w * t)), i * 3); }
  g.deleteAttribute('uv'); g.setAttribute('color', new BufferAttribute(C, 3)); g.setIndex([...Array(p.count).keys()]); g.computeVertexNormals(); return g;
}
export function build(ctx, kind = 'bank', at = (u, w) => [u, -w], ground = () => 0) {
  const L = [], put = (u, w, o) => { const [x, z] = at(u, w); L.push(mass({ x, z, y: ground(u, w) - 0.25, ...o })); };
  if (kind === 'bank') {
    put(-1.15, 5.7, { h: 8.5, rx: 0.42, seed: 5, nu: 60, nv: 56, foot: 0.8, head: 1.6 }); put(-3.7, 5.0, { h: 8.5, rx: 0.95, rz: 0.7, seed: 9, nu: 84, nv: 56, head: 1.0, tint: 0.5 }); put(3.5, 4.3, { h: 8.5, rx: 0.62, seed: 13, nu: 72, nv: 56, foot: 0.7, head: 1.2 });
    put(1.0, 6.1, { h: 1.7, rx: 0.85, rz: 0.6, seed: 17, nu: 56, nv: 26, top: true, foot: 0.4, head: 0, flute: 0.07, steps: 0.4 }); put(0.1, 6.6, { h: 0.9, rx: 0.5, seed: 19, nu: 36, nv: 16, top: true, foot: 0.4, head: 0 });
  } else L.push(mass({ x: -5.9, y: -12, z: -90.0, h: 34, rx: 5.5, rz: 4.5, seed: 23, nu: 230, nv: 96, foot: 0.12, head: 0, fade: 10.5, flute: 0.042, tint: 0.9 }));
  const m = new Mesh(mergeGeometries(L), rock(ctx, { kind: 'stone', vertexColors: true, bump: 0.8 })); m.name = 'dripstone-' + kind; return m;
}
