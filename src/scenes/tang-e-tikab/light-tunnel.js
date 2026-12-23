// The tunnel of lights behind the gate: white tube arches over the walk of hexagon flags, strung with small lamps of one calm
// colour that changes slowly by night (tange-tikab-of-kazerun-3.jpg, entrance-of-taleghani-park-1 to -3.jpg).
import { Group, InstancedMesh, IcosahedronGeometry, MeshBasicMaterial, Matrix4, Color } from 'three';
import { Kit, plain, groundY } from './kit.js';
import { stone } from './stone-material.js';
import { TUNNEL } from './site.js';
import { U } from './light.js';
export const meta = {
  id: 'tang-e-tikab/light-tunnel', name: { fa: 'تونل نور', en: 'Tunnel of lights' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 94.5, d: 49.4, h: 12.6 }, sources: ['places/tang-e-tikab/NOTES.md#gate-and-tunnel'], budget: { tris: 20000 },
};
const { a, b, w, h } = TUNNEL, L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, Y0 = TUNNEL.y0, Y1 = TUNNEL.y1;
export const tunnelY = (t) => Y0 + (Y1 - Y0) * t;
// place along the tunnel: [part of the way, metres to its side] of a point
export const inTunnel = (x, z) => { const s = (x - a[0]) * dx + (z - a[1]) * dz, d = -(x - a[0]) * dz + (z - a[1]) * dx; return s > -9 && s < L + 6 && Math.abs(d) < w / 2 + 0.6 ? tunnelY(s / L) : null; };
export const GLOW = new Color('#3f7dff');
export function build(ctx) {
  const g = new Group(), k = new Kit(), p = new Kit(), at = (s, d, y) => [a[0] + dx * s - dz * d, tunnelY(s / L) + y, a[1] + dz * s + dx * d], N = Math.round(L / 2.35), bulbs = [], up = [0, 1, 0];
  p.of(3).color('#c4bcab'); for (let s = -9; s < L + 6; s += 3) { const e = Math.min(L + 6, s + 3), A = at(s, -w / 2 - 0.4, 0), B = at(s, w / 2 + 0.4, 0), C = at(e, w / 2 + 0.4, 0), D = at(e, -w / 2 - 0.4, 0); p.tri(A, B, C, up, [s, -w / 2], [s, w / 2], [e, w / 2]); p.tri(A, C, D, up, [s, -w / 2], [e, w / 2], [e, -w / 2]); }
  p.of(5); for (const d of [-w / 2 - 0.5, w / 2 + 0.5]) for (let s = -9; s < L + 6; s += 3) { const e = s + 3, o = 0.1; p.quad(at(s, d - o, 0.12), at(e, d - o, 0.12), at(e, d + o, 0.12), at(s, d + o, 0.12)); p.quad(at(s, d - o, -0.4), at(e, d - o, -0.4), at(e, d - o, 0.12), at(s, d - o, 0.12)); p.quad(at(e, d + o, -0.4), at(s, d + o, -0.4), at(s, d + o, 0.12), at(e, d + o, 0.12)); }
  k.color('#e9e9e4'); const M = 12;
  for (let i = 0; i <= N; i++) { const s = L * i / N, P = [at(s, -w / 2, -0.2)]; for (let j = 0; j <= M; j++) { const t = -1 + 2 * j / M; P.push(at(s, t * w / 2, 2.05 + (h - 2.05) * Math.sqrt(Math.max(0, 1 - t * t * 0.96)))); } P.push(at(s, w / 2, -0.2)); k.tube(P.map((q) => [...q, 0.028]), 5); for (let j = 0; j <= 20; j++) { const t = -1 + 2 * j / 20; bulbs.push(at(s + 0.05, t * w / 2, 2.0 + (h - 2.05) * Math.sqrt(Math.max(0, 1 - t * t * 0.96)))); } for (const d of [-w / 2, w / 2]) for (let j = 0; j < 4; j++) bulbs.push(at(s + 0.05, d * 0.985, 0.35 + j * 0.45)); }
  for (const d of [-w / 2, w / 2]) k.tube([[...at(0, d, 2.05), 0.022], [...at(L, d, 2.05), 0.022]], 5); k.tube([[...at(0, 0, h + 0.02), 0.022], [...at(L, 0, h + 0.02), 0.022]], 5);
  g.add(p.mesh(stone(ctx), 'tunnel-paving'), k.mesh(plain(ctx), 'tunnel'));
  const mat = new MeshBasicMaterial({ color: 0xffffff }), m = new InstancedMesh(new IcosahedronGeometry(0.024, 0), mat, bulbs.length), X = new Matrix4(); bulbs.forEach((q, i) => { X.makeTranslation(...q); m.setMatrixAt(i, X); }); g.add(m);
  const off = new Color('#c9ccd0'), c = new Color(), dark = new Color('#20242c'); g.userData.update = (t) => { const hue = 0.6 + 0.12 * Math.sin(t * 0.035) + 0.06 * Math.sin(t * 0.013 + 1); GLOW.setHSL(hue % 1, 0.8, 0.6); const on = U.uLampOn.value; c.copy(GLOW).lerp(new Color(1, 1, 1), 0.25).multiplyScalar(1.6); mat.color.copy(off).lerp(dark, U.uNight.value).lerp(c, on); };
  return g;
}
