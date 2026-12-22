// The garden's own works in 1891 (kitlv-81839, -81838): trodden earth and river cobbles along the avenues, the low paved platform at their
// crossing with squat tapering white stones at its corners, an open water channel, the high earthen wall with a white doorway at each end
// of the long avenue. Inferred (D): the channel's line, the wall's height, the doorway at the street end.
import { Group, MeshLambertMaterial } from 'three';
import { rng } from '../../tex.js';
import { shared, matt, dress } from './context.js';
import { Mould, resample } from './geom.js';
import { cobble } from './tex.js';
import { lanterns } from './lantern.js';
import { CROSS, HOUSE_PATH, LAWN, MANSION, OUTLINE, PATHS } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/old-garden', name: { fa: 'خیابان‌ها و دیوار باغ در ۱۲۷۰', en: 'Avenues and wall of 1891' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 185, d: 238, h: 4.2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-orange-avenue-in-1891-kitlv-81839'], budget: { tris: 20000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), C = new Mould(), A = new Mould(), M = new Mould(), r = rng(1891), y = LAWN + 0.075, t = cobble();
  const wob = (l, s) => 0.28 * Math.sin(l * 0.9 + s * 2) + 0.16 * Math.sin(l * 2.7 + s) + 0.1 * Math.sin(l * 7.1), run = (line, w, k) => C.strip(line, w, y + k * 0.006, '#ffffff', { wob, seg: 0.5 });
  run([[0, -89], [0, 0], [3.3, 43.6], [10.4, 141]], 2.5, 0); run(PATHS.find((p) => p.id === 'cross-avenue').line, 2.1, 1); run([...HOUSE_PATH, [45, 113.4]], 1.7, 2);
  const cm = dress(S, new MeshLambertMaterial({ map: t, bumpMap: t, bumpScale: 3, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { key: 'cobbles', map: '{ vec4 n = texture2D(uNoise, vWp.xz * 0.16), k = texture2D(uNoise, vWp.xz * 1.3); vec3 e = vec3(0.36, 0.285, 0.195) * (0.8 + 0.4 * k.r); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(1.0, 0.95, 0.86), e, smoothstep(0.4, 0.62, n.r + (k.g - 0.5) * 0.35)); float far = smoothstep(uShadow.z * 0.72, uShadow.z * 0.98, distance(vWp.xz, uShadow.xy)); diffuseColor.rgb *= 1.0 - far * 0.5 * (1.0 - uNight); }' });
  cm.map.repeat.set(0.5, 0.5); cm.bumpMap = cm.map; G.add(C.mesh(cm, { cast: false, name: 'cobbles' }));
  // the platform and its stones
  const { x, z } = CROSS; M.turned(x, z, -0.06, 7.2, 6.4, LAWN - 0.2, 0.03, '#b7aa90'); for (let i = 0; i < 90; i++) { const a = (r() - 0.5) * 6.9, b = (r() - 0.5) * 6.1; M.turned(x + a, z + b, r() * 0.3, 0.5 + r() * 0.35, 0.4 + r() * 0.3, 0.02, 0.035 + r() * 0.012, ['#c2b69e', '#ada085', '#bcae93', '#a39679'][Math.floor(r() * 4)]); }
  for (const [a, b] of [[-2.9, -2.5], [2.9, -2.5], [-2.9, 2.5], [2.9, 2.5], [-1.9, -2.7], [2.0, 2.7]]) M.lathe(x + a, z + b, [[0.31, 0], [0.3, 0.06], [0.225, 0.5], [0.2, 0.53], [0.001, 0.54]], '#ddd6c4', 9 + Math.floor(r() * 3));
  // the channel along the south-eastern side of the long avenue
  const ch = resample([[3.0, -86], [3.0, -6], [6.2, 40]], 2); for (let i = 0; i + 1 < ch.length; i++) { const [a, b] = [ch[i], ch[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const s of [-0.27, 0.27]) if (r() < 0.9) M.turned((a[0] + b[0]) / 2 - Math.sin(q) * s, (a[1] + b[1]) / 2 + Math.cos(q) * s, q + (r() - 0.5) * 0.04, L * 0.97, 0.16 + r() * 0.06, LAWN - 0.2, LAWN + 0.07 + r() * 0.03, '#a59a83'); A.turned((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, q, L + 0.02, 0.4, LAWN - 0.2, LAWN + 0.035, '#34362a'); }
  // the earthen wall, in lifts, its top rounded by rain; the doorways
  const W = new Mould(), doors = [[0, -91], [10.7, 141]]; OUTLINE.forEach((a, i) => { const L = resample([a, OUTLINE[(i + 1) % OUTLINE.length]], 3); for (let k = 0; k + 1 < L.length; k++) { const [p, q] = [L[k], L[k + 1]], c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (doors.some((d) => Math.hypot(d[0] - c[0], d[1] - c[1]) < 2.4)) continue; const ro = Math.atan2(q[1] - p[1], q[0] - p[0]), h = 3.1 + 0.16 * Math.sin(k * 0.9 + i) + 0.1 * Math.sin(k * 2.3), col = ['#a98f69', '#b0966f', '#a38963', '#ac9270'][(k * 5 + i) % 4]; W.turned(c[0], c[1], ro, l + 0.03, 0.72, LAWN - 0.3, 1.1, col).turned(c[0], c[1], ro, l + 0.03, 0.62, 1.1, h - 0.18, col).turned(c[0], c[1], ro, l + 0.03, 0.42, h - 0.18, h, '#b89e78'); } });
  for (const [dx, dz] of doors) { const s = dz < 0 ? 1 : -1, z0 = dz; W.box(dx - 2.6, dx - 0.85, -0.3, 4, z0 - 0.5, z0 + 0.5, '#d8cfb8').box(dx + 0.85, dx + 2.6, -0.3, 4, z0 - 0.5, z0 + 0.5, '#d8cfb8').box(dx - 0.86, dx + 0.86, 2.6, 4, z0 - 0.5, z0 + 0.5, '#d8cfb8', { bottom: true }).box(dx - 2.75, dx + 2.75, 4, 4.15, z0 - 0.62, z0 + 0.62, '#b9a27c', { bottom: true }).box(dx - 0.85, dx + 0.85, -0.2, 2.6, z0 - 0.06, z0 + 0.06, '#e3ddcb'); W.box(dx - 0.015, dx + 0.015, 0, 2.6, z0 + s * 0.06 - 0.01, z0 + s * 0.06 + 0.01, '#5b4a35'); }
  const m = M.mesh(matt(S, 'oldstone', { grain: 0.35, size: 1.1, stain: 0.3 }), { name: 'platform' }), w = W.mesh(matt(S, 'earthwall', { grain: 0.4, size: 3.4, stain: 0.35 }), { name: 'earth-wall' }); // the channel's water gives back the sky, and at night the moonlit one, broken by small ripples
  const am = matt(S, 'channel', { grain: 0.4, size: 0.8 }), k = am.onBeforeCompile; am.onBeforeCompile = (s, q) => { k(s, q); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 e = normalize(cameraPosition - vWp); float f = 0.05 + 0.95 * pow(1.0 - max(e.y, 0.0), 4.0), rp = texture2D(uNoise, vec2(vWp.x * 0.9, vWp.z * 0.35 - uTime * 0.05)).b; outgoingLight += mix(uSky * 0.4, vec3(0.155, 0.17, 0.205), uNight) * f * smoothstep(0.1, 0.85, rp); }\n#include <opaque_fragment>`); };
  G.add(m, w, A.mesh(am, { cast: false, name: 'channel' }), lanterns(ctx, [[CROSS.x + 1.5, 0.04, CROSS.z + 0.7], [MANSION.x + 1.75, 0, MANSION.z - 3.6]])); G.userData.floors = [G.children[0], m]; G.userData.solids = [w]; return G;
}
