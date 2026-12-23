// The mud of the old roofs: earth and chopped straw, pressed by the stone roller, with its bands, the fine net of cracks that opens as it dries, stalks laid bare by the rain. After custom in the
// province; the print shows only its edge. The drawing (2.4 m by 2.4 m) is made when somebody first comes near the roof's height, so opening the scene does not wait for it.
import { CanvasTexture, DataTexture, RepeatWrapping } from 'three';
import { rng } from '../../../tex.js';
import { shared, matt } from '../context.js';
import { LIT, lit } from './plaster.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-mud-roof', name: { fa: 'کاه‌گل بام', en: 'Mud and straw of the roof' }, kind: 'material', place: 'bagh-e-nazar', made: 'code',
  size: { w: 2.4, d: 2.4, h: 0.03 }, sources: ['places/bagh-e-nazar/NOTES.md#before-and-behind-the-mansion-round-15'], budget: { tris: 2 },
};
const N = 1024;
export function drawMud(S) {
  const u = S.U.uMud; if (!u || u.drawn) return; u.drawn = true; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = rng(1808); g.fillStyle = '#808080'; g.fillRect(0, 0, N, N);
  const wrap = (x, y, R, q) => { for (const a of [0, N, -N]) for (const b of [0, N, -N]) if (x + a > -R && x + a < N + R && y + b > -R && y + b < N + R) { g.save(); g.translate(x + a, y + b); q(); g.restore(); } };
  for (let i = 0; i < 260; i++) { const R = 12 + 70 * r() * r(), v = r() < 0.5 ? 60 : 205; wrap(r() * N, r() * N, R, () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, `rgba(${v},${v},${v - 8},.16)`); q.addColorStop(1, `rgba(${v},${v},${v - 8},0)`); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); }); }
  // crumbs and pits, each lit from one side
  for (let i = 0; i < 5200; i++) { const R = 0.7 + 2.6 * r() * r() * r(), a = 0.25 + 0.35 * r(); wrap(r() * N, r() * N, 5, () => { g.fillStyle = `rgba(48,38,28,${a})`; g.beginPath(); g.arc(0.5, 0.6, R, 0, 6.3); g.fill(); g.fillStyle = `rgba(196,180,156,${a * 0.8})`; g.beginPath(); g.arc(-0.4, -0.5, R * 0.7, 0, 6.3); g.fill(); }); }
  // the net of cracks: the borders between scattered points, wandering, some wide, most a hair
  const n = 9, P = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) P.push([(i + 0.15 + 0.7 * r()) / n * N, (j + 0.15 + 0.7 * r()) / n * N]); const at = (i, j) => { const q = P[((i + n) % n) * n + (j + n) % n]; return [q[0] + Math.floor(i / n) * N, q[1] + Math.floor(j / n) * N]; };
  const mid = (i, j, k) => { const T = k ? [at(i + 1, j + 1), at(i + 1, j), at(i, j + 1)] : [at(i, j), at(i + 1, j), at(i, j + 1)]; return [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3]; };
  const crack = (A, B, w) => { const L = [A], K = 9, d = [B[0] - A[0], B[1] - A[1]]; for (let i = 1; i < K; i++) { const o = (r() - 0.5) * 0.13; L.push([A[0] + d[0] * i / K - d[1] * o, A[1] + d[1] * i / K + d[0] * o]); } L.push(B); for (const [dx, col, e] of [[0.9, 'rgba(205,190,165,.35)', w], [0, 'rgba(34,26,18,.72)', w]]) wrap(0, 0, N * 2, () => { g.strokeStyle = col; g.lineWidth = e; g.lineJoin = 'round'; g.beginPath(); L.forEach((q, i) => (i ? g.lineTo(q[0] + dx, q[1] + dx) : g.moveTo(q[0] + dx, q[1] + dx))); g.stroke(); }); };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = mid(i, j, 0); for (const b of [mid(i, j, 1), mid(i - 1, j, 1), mid(i, j - 1, 1)]) if (r() < 0.62) crack(a, b, 0.6 + 1.5 * r() * r()); }
  // chopped straw, a finger long, lying every way, half sunk; pale ones on top
  for (let i = 0; i < 6400; i++) { const l = 5 + 15 * r() * r(), a = r() * 6.283, w = 0.7 + 1.0 * r(), k = 0.7 + 0.5 * r(), o = 0.25 + 0.6 * r() * r(); wrap(r() * N, r() * N, 24, () => { g.rotate(a); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = `rgba(40,30,20,${o * 0.6})`; g.beginPath(); g.moveTo(-l / 2, 0.9); g.lineTo(l / 2, 0.9); g.stroke(); g.strokeStyle = `rgba(${Math.round(222 * k)},${Math.round(196 * k)},${Math.round(130 * k)},${o})`; g.beginPath(); g.moveTo(-l / 2, 0); g.quadraticCurveTo(0, (a % 1 - 0.5) * 3, l / 2, 0); g.stroke(); }); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 2; u.value = t;
}
export function mudRoof(S) {
  if (!S.U.uMud) { const d = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); d.needsUpdate = true; S.U.uMud = { value: d }; }
  return lit(matt(S, 'kushk-roof', { ...LIT, head: `${LIT.head} uniform sampler2D uMud;`, grain: 0.16, size: 1.9, map: `{ vec2 q = vWp.xz; vec4 b = texture2D(uNoise, q * 0.35), a = texture2D(uNoise, q * 0.09 + 0.4); diffuseColor.rgb *= 0.84 + 0.30 * b.r;
      diffuseColor.rgb *= 2.0 * texture2D(uMud, (q + 0.16 * (a.gr - 0.5)) / 2.4).rgb;
      float w = vUv2.y + 0.07 * sin(vUv2.x * 0.7) + 0.03 * sin(vUv2.x * 2.3) + 0.05 * (b.a - 0.5), k = fract(w / 0.8), e = min(k, 1.0 - k) * 0.8, id = floor(w / 0.8), on = smoothstep(0.35, 0.55, b.b * 0.5 + a.r * 0.5 + 0.06);   // the roller's lanes, 0.8 m wide, a low lip between them
      diffuseColor.rgb *= 1.0 + on * (0.07 * sin(id * 2.4 + 1.0) - 0.10 * smoothstep(0.05, 0.0, abs(e - 0.015)) * smoothstep(0.35, 0.65, b.g) + 0.05 * smoothstep(0.05, 0.0, abs(e - 0.075)));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.30, 0.215) * (0.8 + 0.4 * b.g), 0.35 * smoothstep(0.55, 0.7, a.b + (b.r - 0.5) * 0.3)); diffuseColor.rgb *= 1.0 - 0.55 * uNight; }` }));   // its unevenness is drawn, not a relief map: it fills half the picture
}
export function build(ctx) { const S = shared(ctx), m = mudRoof(S); drawMud(S); return m; }
