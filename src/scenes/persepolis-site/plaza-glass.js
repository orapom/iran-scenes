// The glass house through which one enters at the foot of the Great Stairway, and the screens of panes that close the plaza's middle before the wall, today only. Plan off the base's picture from straight above
// (refs official/tour-air/02-down: the house 7.6 x 8.1 m, z -3.5 to 4.2, its far side 23 m out; the screens 34 m along the wall, 12 m out; ±0.4 m); its frame, gable, four bays after base-gallery/entrance-staircase; heights ours.
// Beside it the found column drums behind panes of their own.
import { Mesh } from 'three';
import { SB, rnd } from './tachara-geo.js';
import { ST } from './frame.js';
import { litMaterial } from './stone.js';
import { Pipes, panes, greenGlass } from './pipework.js';

// weathered stone lit by the plaza's own lamps at night: patches, grain and dark pits over one colour
const mottle = (s) => s.replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 q9 = vec2(vWp.x + vWp.z * 0.7, vWp.y * 1.3 + vWp.z * 0.4); vec4 a9 = texture2D(nTex, q9 * 0.21), b9 = texture2D(nTex, q9 * 1.3 + 0.3), c9 = texture2D(nTex, q9 * 5.1); float n9 = 1.0 - smoothstep(0.004, 0.03, length(fwidth(q9))); diffuseColor.rgb *= 0.72 + 0.36 * a9.r + 0.24 * b9.g + 0.22 * (c9.b - 0.5) * n9; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 0.93, 0.78), smoothstep(0.5, 0.75, a9.b * 0.6 + b9.r * 0.4) * 0.6); }`);
const rough = (c) => litMaterial({ color: c, roughness: 0.95 }, mottle);
export function plazaGlass(site) {
  const y = ST.yPlain, X0 = -23.3, X1 = -15.2, Z0 = -3.5, Z1 = 4.1, zc = (Z0 + Z1) / 2, E = 2.75, RG = 3.25, wh = new Pipes(), g = [], pg = [], ks = new SB();
  // the screens: a low pale kerb, panes 1.7 m high on it, a gate of two white pillars in each short side
  const F = -19.5, W = -7.75, S = [[[W, -16.9], [-10.6, -16.9]], [[-13.4, -16.9], [F, -16.9]], [[F, -16.9], [F, Z0]], [[F, Z1], [F, 17.5]], [[F, 17.5], [-13.4, 17.5]], [[-10.6, 17.5], [W, 17.5]]];
  for (const [[a, b], [c, d]] of S) { g.push([a, b, c, d, y + 0.2, y + 1.85]); const L = Math.hypot(c - a, d - b), n = Math.round(L / 1.0); for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, x = a + (c - a) * s, z = b + (d - b) * s, al = Math.abs(c - a) > 1; ks.box(x - (al ? L / n / 2 - 0.01 : 0.17), x + (al ? L / n / 2 - 0.01 : 0.17), y - 0.05, y + 0.22, z - (al ? 0.17 : L / n / 2 - 0.01), z + (al ? 0.17 : L / n / 2 - 0.01), { id: (i * 0.37) % 1, skip: '-y' }); } }
  for (const z of [-16.9, 17.5]) for (const x of [-10.6, -13.4]) wh.box(x, y + 1.15, z, 0.3, 2.3, 0.3);
  // the house: posts, rails at knee and head, a gable along the way in, open bays in the middle of both ends
  const P = (x, z, h = E) => wh.rod([x, y, z], [x, y + h, z], 0.05, 8), bar = (a, b, r = 0.04) => wh.rod(a, b, r, 6), xs = [X0, X0 + 2.7, X0 + 5.4, X1], zs = [Z0, Z0 + 1.9, zc, Z1 - 1.9, Z1];
  for (const z of [Z0, Z1]) for (const x of xs) P(x, z); for (const x of [X0, X1]) for (const z of zs) P(x, z, E + (RG - E) * (1 - Math.abs(z - zc) / (Z1 - zc)));
  for (const z of [Z0, Z1]) for (const h of [0.08, E]) bar([X0, y + h, z], [X1, y + h, z]); for (const x of xs) { bar([x, y + E, Z0], [x, y + RG, zc]); bar([x, y + RG, zc], [x, y + E, Z1]); } for (const x of [X0, X1]) bar([x, y + 2.3, Z0], [x, y + 2.3, Z1]); bar([X0 - 0.2, y + RG, zc], [X1 + 0.2, y + RG, zc], 0.05);
  for (const z of [Z0, Z1]) g.push([X0, z, X1, z, y + 0.1, y + E]); for (const x of [X0, X1]) { g.push([x, Z0, x, zs[1], y + 0.1, y + 2.3], [x, zs[3], x, Z1, y + 0.1, y + 2.3]); pg.push([x, zs[1], x, zs[3], y + 2.35, y + E]); }
  const roof = new SB(); for (const [a, b] of [[Z0 - 0.25, zc], [Z1 + 0.25, zc]]) for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) { const x0 = X0 - 0.2 + (X1 - X0 + 0.4) * i / 6, x1 = X0 - 0.2 + (X1 - X0 + 0.4) * (i + 1) / 6 - 0.03, z0 = a + (b - a) * k / 2, z1 = a + (b - a) * ((k + 1) / 2 - 0.01), h = (z) => y + E + 0.06 + (RG - E) * (1 - Math.abs(z - zc) / (Z1 + 0.25 - zc)); roof.q([x0, h(z0), z0], [x1, h(z0), z0], [x1, h(z1), z1], [x0, h(z1), z1], [0, 1, 0]); }
  const mr = litMaterial({ color: 0xb9cdbd, roughness: 0.3, metalness: 0.05, side: 2, transparent: true, opacity: 0.7, emissive: 0x6f8a78, emissiveIntensity: 0.25 }), put = (geo, m, n, c = true) => { const o = new Mesh(geo, m); o.name = n; o.castShadow = c; o.receiveShadow = true; site.add(o); return o; };
  put(roof.build(), mr, 'plaza-glass-roof'); const gl = put(panes([...g, ...pg], { len: 1.35 }), greenGlass(), 'plaza-glass-panes', false); gl.renderOrder = 2;
  // inside: a counter along each side, the scanner's arch over the way
  const c = new Pipes(); c.box(X0 + 2.6, y + 0.5, Z0 + 0.75, 3.4, 1.0, 0.7); c.box(X0 + 5.0, y + 0.5, Z1 - 0.75, 3.8, 1.0, 0.7); for (const z of [zc - 0.55, zc + 0.55]) c.box(X0 + 4, y + 1.1, z, 0.6, 2.2, 0.14); c.box(X0 + 4, y + 2.28, zc, 0.6, 0.18, 1.24); put(c.mesh(null, '').geometry, litMaterial({ color: 0xc9cbc4, roughness: 0.6 }), 'plaza-glass-counters');
  put(wh.mesh(null, '').geometry, litMaterial({ color: 0xd3d9d8, roughness: 0.45, metalness: 0.25 }), 'plaza-glass-frame'); put(ks.build(), rough(0xc6c0b0), 'plaza-glass-kerb');
  // the drums south of the stair, each group behind its panes
  const st = new SB(), r = rnd(4.1), drum = (x, z, R, h, a = 0) => { const N = 28, q = (t, k) => { const v = t * 6.2832 + a; return [x + Math.cos(v) * R * k * (1 - 0.03 * Math.sin(v * 5)), z + Math.sin(v) * R * k * (1 - 0.03 * Math.sin(v * 5))]; }; st.grid((t, v) => { const e = q(t, 1 - 0.06 * (v > 0.99 ? 1 : 0)); return [e[0], y - 0.03 + h * v, e[1]]; }, N, 4, [0, 0, 0.01], r(), 0.6); st.grid((t, v) => { const e = q(t, 0.94 * v); return [e[0], y - 0.03 + h - 0.01 * Math.sin(v * 9 + t * 12), e[1]]; }, N, 3, [0, 1, 0], r(), 0.8); };
  drum(-10.4, 24.6, 0.95, 0.95); drum(-10.2, 27.6, 1.0, 1.1, 1); drum(-17.6, 28.6, 0.92, 1.25, 2); st.rock(-10.6, -9.0, y - 0.05, y + 0.9, 30.2, 32.0, { id: 0.3, fin: 1, amp: 0.1, wear: 0.08, step: 0.3, seed: 5 });
  put(st.build(), rough(0xb9b0a2), 'plaza-drums');
  const q = panes([[-12.4, 21.9, -12.4, 33.2, y + 0.1, y + 1.15], [W, 21.9, -12.4, 21.9, y + 0.1, y + 1.15], [-19.4, 26.6, -19.4, 30.8, y + 0.1, y + 1.15], [-15.8, 26.6, -15.8, 30.8, y + 0.1, y + 1.15], [-19.4, 26.6, -15.8, 26.6, y + 0.1, y + 1.15], [-19.4, 30.8, -15.8, 30.8, y + 0.1, y + 1.15]]); put(q, greenGlass(), 'plaza-drums-glass', false).renderOrder = 2;
}
export const meta = {
  id: 'persepolis-site/plaza-glass', name: { fa: 'اتاقک شیشه‌ای پای پلکان', en: 'The glass house at the stair\'s foot' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 16, d: 50, h: 3.3 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 9000 },
};
export async function build() { const { Group } = await import('three'), g = new Group(); plazaGlass(g); return g; }
