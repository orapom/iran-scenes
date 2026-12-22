// The statue of Shapur I in the pool of the east corner (shapur-1 to -4): cast and painted a pale cream now peeling to grey, standing on two
// concrete blocks inside a tall concrete frame splayed inwards. Crown with a great fluted globe, waved hair to both sides, short beard,
// crossed straps, two belts with tabs, one hand on the hip, the other on the hilt.
import { BufferGeometry, Group, Mesh } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { figure, figureSteps } from './statue-form.js';

export const meta = {
  id: 'bagh-e-nazar/statue', name: { fa: 'تندیس شاپور', en: 'Statue of Shapur' }, kind: 'statue', place: 'bagh-e-nazar', made: 'code',
  size: { w: 2.34, d: 2.3, h: 4.62 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 90000 },
};
// stands at the origin, facing +z, the pool's water at y = 0.27
export function build(ctx) {
  const S = shared(ctx), G = new Group(), F = new Mould(), con = '#9d9685', y0 = 1.32, s = 1;
  const fig = new Mesh(ctx.slow ? new BufferGeometry() : figure(S.phone ? 0.024 : 0.0165), matt(S, 'statue', { grain: 0.1, size: 0.5, map: `{ float k = texture2D(uNoise, vec2(vWp.x + vWp.z, vWp.y) * 0.55).r + (texture2D(uNoise, vec2(vWp.x - vWp.z, vWp.y) * 3.1).g - 0.5) * 0.35, run = texture2D(uNoise, vec2((vWp.x + vWp.z) * 2.3, vWp.y * 0.12)).b; vec3 c = mix(vec3(0.66, 0.59, 0.42), vec3(0.50, 0.45, 0.315), run); c = mix(c, vec3(0.36, 0.345, 0.29), smoothstep(0.7, 0.76, k)); diffuseColor.rgb = c * vColor.rgb * (1.0 + 0.2 * (run - 0.5)); }` })); fig.position.y = y0 + 0.03; fig.scale.setScalar(s); fig.castShadow = fig.receiveShadow = true; fig.name = 'figure';
  // in the scene (ctx.slow) the figure is made after the opening, a few milliseconds a frame
  if (ctx.slow) { fig.visible = false; const w = figureSteps(S.phone ? 0.024 : 0.0165); G.userData.work = () => { const t = performance.now(); let q; do q = w.next(); while (!q.done && performance.now() - t < 5); if (q.done) { fig.geometry = q.value; fig.visible = true; S.shadowDirty = true; } return q.done; }; }
  // two blocks, a slab under them in the water
  F.box(-1.17, 1.17, 0, 0.3, -0.95, 1.35, '#5f5d52').box(-0.88, 0.88, 0.28, 0.82, -0.5, 0.93, con).box(-0.61, 0.61, 0.8, y0, -0.4, 0.65, '#a19b8b'); for (const q of [-1, 1]) F.box(q * 0.52 - 0.035, q * 0.52 + 0.035, y0 - 0.02, y0 + 0.13, -0.17, -0.06, '#a59a86');
  // the frame: 1.87 wide, its front level with the figure's back, splayed in to an opening 1 m wide (measured on shapur-2 and -3, NOTES.md)
  const A = 0.935, H = 4.62, a = 0.5, h = 4.2, L = 0.05, zf = -0.1, zb = -0.6, zi = -0.18, y = 0.28, col = '#a89a83', lit = '#b5a791';
  for (const q of [-1, 1]) { const P = (u, v, w) => [q * u, v, w], Q = (p, k) => (q > 0 ? F.quad(p[0], p[1], p[2], p[3], k) : F.quad(p[1], p[0], p[3], p[2], k));
    Q([P(a, y, zi), P(A - L, y, zf), P(A - L, H - L, zf), P(a, h, zi)], col); Q([P(A - L, y, zf), P(A, y, zf), P(A, H, zf), P(A - L, H - L, zf)], lit); Q([P(A, y, zf), P(A, y, zb), P(A, H, zb), P(A, H, zf)], col); Q([P(A, y, zb), P(a, y, zb), P(a, h, zb), P(A, H, zb)], col); Q([P(a, y, zb), P(a, y, zi), P(a, h, zi), P(a, h, zb)], '#c2a98c'); }
  F.quad([-a, h, zi], [a, h, zi], [A - L, H - L, zf], [-A + L, H - L, zf], '#8d8270').quad([-A + L, H - L, zf], [A - L, H - L, zf], [A, H, zf], [-A, H, zf], lit).quad([-A, H, zf], [A, H, zf], [A, H, zb], [-A, H, zb], lit).quad([a, h, zi], [-a, h, zi], [-a, h, zb], [a, h, zb], '#8d8270').quad([a, h, zb], [-a, h, zb], [-A, H, zb], [A, H, zb], col);
  const f = F.mesh(matt(S, 'concrete', { grain: 0.26, size: 0.9, stain: 0.35 }), { name: 'frame' }); G.add(f, fig); G.userData.solids = [f]; return G;
}
