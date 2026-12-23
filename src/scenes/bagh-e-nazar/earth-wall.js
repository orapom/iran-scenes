// The garden's wall of 1891: rammed earth in lifts, broad at the foot and leaning in, its top rounded and gullied by rain, the foot hollowed where the damp rises, straw and pebbles in it. The
// print kitlv-81839 has a pale strip behind the trunks on both sides of the gate, most likely a wall; that it was of earth, whole and this high is a guess, and the sources contradict each
// other (NOTES.md, "What stands in which state, and why") (D). It leaves out the gate, the house by the entrance and the
// mansion, which close the garden themselves.
import { shared, matt } from './context.js';
import { ENTRANCE, HOUSE_GAP, LAWN, OUTLINE_1891 as LINE } from './layout.js';
import { Sheet } from './mansion/wall.js';

export const meta = {
  id: 'bagh-e-nazar/earth-wall', name: { fa: 'دیوار گلی باغ، حدود ۱۲۷۰', en: 'Earthen garden wall of 1891' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 196, d: 239, h: 3.3 }, sources: ['places/bagh-e-nazar/NOTES.md#the-orange-avenue-in-1891-kitlv-81839'], budget: { tris: 26000 },
};
const n1 = (v) => Math.sin(v * 0.83) * 0.5 + Math.sin(v * 2.17 + 1.3) * 0.3 + Math.sin(v * 5.3 + 0.7) * 0.2;
// half width by height: foot, hollow, lifts with their joints, the rounded crown
const PROFILE = [[0.46, 0], [0.44, 0.10], [0.385, 0.22], [0.39, 0.40], [0.405, 0.62], [0.385, 1.02], [0.365, 1.06], [0.38, 1.12], [0.355, 1.85], [0.335, 1.89], [0.35, 1.95], [0.32, 2.65], [0.30, 2.86], [0.24, 2.98], [0.13, 3.06], [0, 3.09]];
export function build(ctx) {
  const S = shared(ctx), F = new Sheet(), step = S.phone ? 1.6 : 0.85, runs = [];
  LINE.forEach((a, i) => { if (i === HOUSE_GAP) return; const b = LINE[(i + 1) % LINE.length]; if (a[1] === -91 && b[1] === -91) runs.push([a, [2.62, -91], 0], [[-2.62, -91], [ENTRANCE.x + 11.7, -91], 0], [[ENTRANCE.x - 17.6, -91], b, 0]); else runs.push([a, b, 1]); });
  let far = 0; for (const [a, b] of runs) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = Math.max(1, Math.round((L + 0.8) / step)), side = [...PROFILE.map(([w, y]) => [w, y]), ...PROFILE.slice(0, -1).reverse().map(([w, y]) => [-w, y])];
    const P = Array.from({ length: N + 1 }, (_, i) => { const l = -0.4 + (L + 0.8) * i / N, u = far + l, h = 1 + 0.045 * n1(u * 0.31) + 0.018 * n1(u * 2.9 + 4), gully = Math.max(0, n1(u * 0.9 + 9) - 0.62) * 0.5; return side.map(([w, y], j) => { const s = Math.sign(w) || 1, top = y > 2.6 ? 1 : 0, k = w * (1 - gully * top * 0.6) + s * (w ? 0.018 * n1(u * 1.7 + y * 3.1 + s) + 0.012 * n1(u * 4.1 - y * 5) : 0), q = y * h - gully * top * 0.5, c = 0.9 + 0.12 * n1(u * 0.5 + y) + (y < 0.4 ? -0.16 : 0) + (y > 2.9 ? 0.1 : 0); return { p: [a[0] + e[0] * l + e[1] * k, LAWN - 0.12 + q, a[1] + e[1] * l - e[0] * k], u: [u, y + (s < 0 ? 9 : 0)], c: [0.42 * c, 0.315 * c, 0.195 * c], up: y }; }); });
    F.grid(P, () => true, (p, n, q) => [0.62 + 0.38 * Math.min(1, q.up / 0.7), 0]); far += L;
  }
  const g = F.geometry(); { const p = g.index.array, n = g.attributes.normal, v = g.attributes.position; let out = 0; for (let i = 0; i < 300; i += 3) out += n.getY(p[i]) * (v.getY(p[i]) > 2.7 ? 1 : 0); if (out < 0) { for (let i = 0; i < p.length; i += 3) { const t = p[i]; p[i] = p[i + 1]; p[i + 1] = t; } for (let i = 0; i < n.array.length; i++) n.array[i] = -n.array[i]; } }
  const m = F.mesh(matt(S, 'earth-wall', { grain: 0.3, size: 2.6, map: `{ vec2 q = vUv2; vec4 a = texture2D(uNoise, q * vec2(0.06, 0.11)), b = texture2D(uNoise, q * vec2(0.4, 0.55)), c = texture2D(uNoise, q * 2.3), d = texture2D(uNoise, q * 7.1), r = texture2D(uNoise, vec2(q.x * 1.1, q.y * 0.06));
    vec3 k = diffuseColor.rgb * (0.80 + 0.26 * a.r + 0.2 * b.r + 0.12 * (c.g - 0.5)); float y = q.y > 8.0 ? q.y - 9.0 : q.y; k *= 1.0 - 0.28 * smoothstep(0.5, 0.75, r.g) * smoothstep(1.2, 3.0, y);
    k *= 1.0 - 0.34 * smoothstep(0.035, 0.0, abs(y - 1.06 + 0.05 * (b.g - 0.5))) - 0.3 * smoothstep(0.03, 0.0, abs(y - 1.89 + 0.05 * (b.b - 0.5)));
    k = mix(k, vec3(0.62, 0.52, 0.36), 0.5 * smoothstep(0.72, 0.8, d.g) * step(0.45, c.r)); k = mix(k, vec3(0.30, 0.27, 0.22), 0.6 * smoothstep(0.80, 0.86, texture2D(uNoise, q * 4.3 + 0.3).a));   // straw, pebbles
    k = mix(k, vec3(0.60, 0.54, 0.43), 0.35 * smoothstep(0.5, 0.1, abs(y - 0.45 + (b.r - 0.5) * 0.8)) * smoothstep(0.45, 0.65, a.b)); diffuseColor.rgb = k; }` }), { name: 'earth-wall' });
  m.geometry = g; return m;
}
