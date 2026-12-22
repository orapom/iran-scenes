// The town round the garden today, simple and low (aerial view, shapur-1): the streets of OpenStreetMap in asphalt with pale pavements and
// arm lamps; along them flat-roofed houses of buff brick, one to three storeys, each a little different, with parapets, windows, steel
// doors, stair heads and water tanks; the open ground north-west of the garden left open; the taller blocks behind the painted wall.
import { Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { cv, done, speck } from './tex.js';
import { OUTLINE, distToLine, inside } from './layout.js';
import { STREETS } from './streets.js';

export const meta = {
  id: 'bagh-e-nazar/town', name: { fa: 'خیابان‌ها و خانه‌های پیرامون', en: 'Streets and houses around' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 640, d: 640, h: 14 }, sources: ['places/bagh-e-nazar/SOURCES.md#other-sources'], budget: { tris: 60000 },
};
// one storey of wall, 4 m wide and 3.2 m high: a window, courses, a floor line
function facade() {
  const N = 256, [c, g] = cv(N, N, '#e6e6e6'), r = rng(66); speck(g, r, N, N, 3000, 0.12); g.fillStyle = 'rgba(90,75,55,.13)'; for (let y = 0; y < N; y += 5) g.fillRect(0, y, N, 1.4); g.fillStyle = '#c9c4ba'; g.fillRect(0, 0, N, 12); g.fillStyle = 'rgba(60,50,40,.4)'; g.fillRect(0, 12, N, 4);
  g.fillStyle = '#f2efe8'; g.fillRect(70, 62, 116, 108); g.fillStyle = '#2b353a'; g.fillRect(78, 70, 100, 92); g.fillStyle = '#4e5f68'; g.fillRect(80, 72, 46, 40); g.fillStyle = '#e9e6de'; g.fillRect(126, 70, 5, 92); g.fillRect(78, 108, 100, 4); g.fillStyle = 'rgba(70,60,50,.35)'; g.fillRect(70, 170, 116, 5); return done(c);
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), r = rng(1150), W = new Mould(), T = new Mould(), A = new Mould(), brick = ['#d6c4a0', '#ddcfb2', '#cdbb9a', '#d8ccb6', '#cbb18f', '#e2d8c4', '#bd9f8a', '#d0c6b2'];
  const lots = [], free = (x, z, R) => !inside(x, z, OUTLINE) && !OUTLINE.some((a, i) => distToLine(x, z, [a, OUTLINE[(i + 1) % OUTLINE.length]]) < R * 0.9 + 0.6) && !(x < -76 && x > -152 && z > -84 && z < 120) && !STREETS.some((s) => distToLine(x, z, s.line) < s.w / 2 + R * 0.86) && !lots.some((l) => Math.hypot(l[0] - x, l[1] - z) < (l[2] + R) * 0.92);
  const house = (x, z, rot, w, d, n, col, own = 0) => {
    const h = n * 3.2, c = Math.cos(rot), s = Math.sin(rot), at = (a, b) => [x + a * c - b * s, z + a * s + b * c], P = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]].map(([a, b]) => at(a, b)); lots.push([x, z, Math.min(w, d) / 2 + 0.6]);
    for (let i = 0; i < 4; i++) { const [a, b] = [P[i], P[(i + 1) % 4]], L = Math.hypot(a[0] - b[0], a[1] - b[1]), u = Math.max(1, Math.round(L / 4)), blind = i % 2 && !own ? 0.13 : 0; W.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], col, blind ? [[0, 0], [0.02, 0], [0.02, n], [0, n]] : [[0, 0], [u, 0], [u, n], [0, n]]); }
    for (let i = 0; i < 4; i++) { const [a, b] = [P[i], P[(i + 1) % 4]], L = Math.hypot(a[0] - b[0], a[1] - b[1]); T.turned((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]), L + 0.1, 0.24, h - 0.1, h + 0.75, '#c3b59c'); }
    T.quad([P[0][0], h, P[0][1]], [P[1][0], h, P[1][1]], [P[2][0], h, P[2][1]], [P[3][0], h, P[3][1]], ['#a39a8a', '#b5ab99', '#8f8879', '#6f6c66'][Math.floor(r() * 4)]);
    const [hx, hz] = at((r() - 0.5) * w * 0.4, (r() - 0.5) * d * 0.4); T.turned(hx, hz, rot, 3, 3.4, h, h + 2.4, col); const [tx, tz] = at(w * 0.3, -d * 0.3); T.lathe(tx, tz, [[0.55, h + 0.3], [0.55, h + 1.5], [0.001, h + 1.7]], r() < 0.5 ? '#c9cdd0' : '#5f7f9a', 8); const [gx, gz] = at(-w * 0.28, d / 2 + 0.03); T.turned(gx, gz, rot, 2.6, 0.08, -0.1, 2.4, ['#5a6b5a', '#6e5440', '#4a5663', '#8a8a84'][Math.floor(r() * 4)]);
  };
  // the blocks behind the painted wall: buff with a strip of navy tiles, a red one, a pale one
  house(121, -79, Math.PI / 2, 17, 13, 3, '#dfca9e', 1); T.turned(114.35, -74.6, Math.PI / 2, 2.6, 0.3, 0, 9.8, '#18283f'); for (let k = 0; k < 3; k++) T.turned(114.18, -74.6, Math.PI / 2, 1.3, 0.1, 1.1 + k * 3.2, 2.7 + k * 3.2, '#b9c3c8'); house(124, -57, Math.PI / 2, 13, 14, 3, '#a98a80', 1); house(133, -112, 1.3, 20, 15, 4, '#cfc2ab', 1);
  for (const st of STREETS) for (let i = 0; i + 1 < st.line.length; i++) { const [a, b] = [st.line[i], st.line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    for (const s of [-1, 1]) for (let row = 0; row < 2; row++) for (let t = 5; t < L; ) { const w = 9 + r() * 5, d = 10 + r() * 5, o = st.w / 2 + 2 + d / 2 + row * 15, x = a[0] + dx * (t + w / 2) - dz * s * o, z = a[1] + dz * (t + w / 2) + dx * s * o; t += w + (r() < 0.15 ? 9 : 0.4); if (Math.hypot(x, z) > 310 || !free(x, z, Math.min(w, d) / 2 + 0.4)) continue; house(x, z, Math.atan2(dz, dx) + (s > 0 ? Math.PI : 0), w, d, r() < 0.45 ? 1 : r() < 0.8 ? 2 : 3, brick[Math.floor(r() * 8)]); } }
  // streets, pavements, lamps
  STREETS.forEach((s, i) => { T.strip(s.line, s.w + 3, -0.07 + i * 0.0006, '#a79f92'); A.strip(s.line, s.w, 0.0 + i * 0.0006, [1, 1, 1]); if (s.w > 7) for (let j = 0; j + 1 < s.line.length; j++) { const [a, b] = [s.line[j], s.line[j + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (let t = 10; t < L; t += 30) { const x = a[0] + dx * t - dz * (s.w / 2 + 0.5), z = a[1] + dz * t + dx * (s.w / 2 + 0.5); if (Math.hypot(x, z) > 260) continue; T.tube([[x, 0, z, 0.07], [x, 6, z, 0.05], [x + dz * 1.5, 6.6, z - dx * 1.5, 0.035]], 5, '#a9acaa').turned(x + dz * 1.7, z - dx * 1.7, Math.atan2(-dx, dz), 0.6, 0.2, 6.55, 6.66, '#d8d6cc'); S.lamps.push({ x: x + dz * 1.7, z: z - dx * 1.7, r: 16, k: 0.7 }); } } });
  // parked cars along the garden's street, plain
  for (const [z, c] of [[-95.2, '#d9dadb'], [-95.2, '#8f2f2a'], [-95.2, '#cfd3d6'], [-95.2, '#4b5d70']].map((q, i) => [q[0], [q[1], -46 + i * 27]])) { const [k, x] = c, y = 0.02; T.turned(x, z, 0, 4.1, 1.62, y + 0.28, y + 0.82, k).turned(x - 0.15, z, 0, 2.1, 1.42, y + 0.82, y + 1.36, '#2c353b').turned(x - 0.15, z, 0, 1.8, 1.36, y + 1.36, y + 1.41, k); for (const a of [-1.25, 1.25]) for (const b of [-0.72, 0.72]) T.turned(x + a, z + b, 0, 0.6, 0.2, y, y + 0.58, '#1b1c1d'); }
  const wm = W.mesh(matt(S, 'houses', { grain: 0.16, size: 9, stain: 0.18, map: `{ vec2 id = floor(vUv2) + floor(vWp.xz * 0.08); float on = step(0.66, fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5)); float gl = step(0.31, fract(vUv2.x)) * step(fract(vUv2.x), 0.69) * step(0.37, fract(vUv2.y)) * step(fract(vUv2.y), 0.72); winGlow = vec3(1.0, 0.7, 0.36) * on * gl * uNight * 0.75; }`, head: 'vec3 winGlow = vec3(0.0);' }, { map: facade() }), { cast: false, name: 'houses' }), k = wm.material.onBeforeCompile; wm.material.onBeforeCompile = (sh, q) => { k(sh, q); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += winGlow;\n#include <opaque_fragment>'); };
  G.add(wm, T.mesh(matt(S, 'towntrim', { grain: 0.18, size: 4 }), { cast: false, name: 'trim' }), A.mesh(matt(S, 'asphalt', { grain: 0.3, size: 5, map: 'diffuseColor.rgb *= vec3(0.215, 0.215, 0.22) * (1.0 + 2.4 * step(abs(vUv2.x), 0.06) * step(fract(vUv2.y / 6.0), 0.5));' }), { cast: false, name: 'asphalt' })); G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
