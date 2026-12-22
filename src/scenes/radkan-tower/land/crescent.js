// The kerbed crescent inside the roadside fence: a low bench of brick round a strip of sandy earth, open where the path passes
// (satellite view; the long low bench of photo c05).
import { Mesh } from 'three';
import { CRESCENT } from '../frame.js';
import { along, lengthOf } from './plan.js';
import { Boxes } from './boxes.js';
import { landMaterial } from './shade.js';

export const meta = {
  id: 'radkan-tower/crescent', name: { fa: 'سکوی هلالی', en: 'Crescent bench' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 63, d: 36, h: 0.45 }, sources: ['places/radkan-tower/NOTES.md#the-enclosure', 'photo c05'], budget: { tris: 3000 },
};
export function build() {
  const B = new Boxes(), L = lengthOf(CRESCENT), n = 90; let prev = null;
  // the outline smoothed: between the traced corners the bench curves
  const at = (s) => { const a = along(CRESCENT, Math.max(0, s - 3.5)), b = along(CRESCENT, s), c = along(CRESCENT, Math.min(L, s + 3.5)); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; };
  for (let i = 0; i <= n; i++) {
    const s = L * i / n, p = at(s), q = at(Math.min(L, s + 0.3)), r = at(Math.max(0, s - 0.3)), dx = q[0] - r[0], dz = q[1] - r[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, gap = Math.hypot(p[0] - 25.5, p[1] + 47.5) < 2.4, S = [-1.25, -0.95, 0.95, 1.3].map((o) => [p[0] + nx * o, p[1] + nz * o]);
    if (prev && !gap && !prev.gap) { const T = prev.S, v = (k, y, A) => [A[k][0], y, A[k][1]], c = (h) => B.k.set(h).clone(), up = [0, 1, 0], brick = c(i % 2 ? 0x9a7a60 : 0x8f7058), soil = c(0x9d8567), e = [nx, 0, nz], f = [-nx, 0, -nz];
      B.quad(v(0, 0.3, S), v(0, 0.3, T), v(1, 0.3, T), v(1, 0.3, S), up, brick); B.quad(v(1, 0.2, S), v(1, 0.2, T), v(2, 0.24, T), v(2, 0.24, S), up, soil); B.quad(v(2, 0.42, S), v(2, 0.42, T), v(3, 0.42, T), v(3, 0.42, S), up, brick);
      B.quad(v(0, -0.05, T), v(0, -0.05, S), v(0, 0.3, S), v(0, 0.3, T), f, brick); B.quad(v(3, -0.05, S), v(3, -0.05, T), v(3, 0.42, T), v(3, 0.42, S), e, brick); B.quad(v(1, 0.3, T), v(1, 0.3, S), v(1, 0.18, S), v(1, 0.18, T), e, brick); B.quad(v(2, 0.42, S), v(2, 0.42, T), v(2, 0.2, T), v(2, 0.2, S), f, brick); }
    prev = { S, gap };
  }
  const o = new Mesh(B.geometry(), landMaterial({ key: 'crescent', wrap: 0.05, color: '{ vec4 n = texture2D(uNoise, vP.xz * 0.6), f = texture2D(uNoise, vP.xz * 0.11); diffuseColor.rgb *= 0.62 + 0.4 * n.g + 0.3 * f.r; }' }, { vertexColors: true })); o.name = 'crescent'; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; return o;
}
