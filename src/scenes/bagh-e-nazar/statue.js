// The statue of Shapur I in the pool of the east corner (shapur-1 to -4): cast and painted a pale cream now peeling to grey, standing on two
// concrete blocks inside a tall concrete frame splayed inwards. Crown with a great fluted globe, waved hair to both sides, short beard,
// crossed straps, two belts with tabs, one hand on the hip, the other on the hilt.
import { BufferGeometry, Group, Mesh } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { figure, figureSteps } from './statue-form.js';

export const meta = {
  id: 'bagh-e-nazar/statue', name: { fa: 'تندیس شاپور', en: 'Statue of Shapur' }, kind: 'statue', place: 'bagh-e-nazar', made: 'code',
  size: { w: 2.9, d: 2.2, h: 4.75 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 90000 },
};
// stands at the origin, facing +z, the pool's water at y = 0.27
export function build(ctx) {
  const S = shared(ctx), G = new Group(), F = new Mould(), con = '#9d9685', y0 = 1.32, s = 1;
  const fig = new Mesh(ctx.slow ? new BufferGeometry() : figure(S.phone ? 0.024 : 0.0165), matt(S, 'statue', { grain: 0.1, size: 0.5, map: `{ float k = texture2D(uNoise, vec2(vWp.x + vWp.z, vWp.y) * 0.55).r + (texture2D(uNoise, vec2(vWp.x - vWp.z, vWp.y) * 3.1).g - 0.5) * 0.35, run = texture2D(uNoise, vec2((vWp.x + vWp.z) * 2.3, vWp.y * 0.12)).b; vec3 c = mix(vec3(0.66, 0.59, 0.42), vec3(0.50, 0.45, 0.315), run); c = mix(c, vec3(0.36, 0.345, 0.29), smoothstep(0.7, 0.76, k)); diffuseColor.rgb = c * vColor.rgb * (1.0 + 0.2 * (run - 0.5)); }` })); fig.position.y = y0 + 0.03; fig.scale.setScalar(s); fig.castShadow = fig.receiveShadow = true; fig.name = 'figure';
  // in the scene (ctx.slow) the figure is made after the opening, a few milliseconds a frame
  if (ctx.slow) { fig.visible = false; const w = figureSteps(S.phone ? 0.024 : 0.0165); G.userData.work = () => { const t = performance.now(); let q; do q = w.next(); while (!q.done && performance.now() - t < 5); if (q.done) { fig.geometry = q.value; fig.visible = true; S.shadowDirty = true; } return q.done; }; }
  // two blocks, a slab under them in the water
  F.box(-1.5, 1.5, 0, 0.3, -1.0, 1.35, '#5f5d52').box(-1.12, 1.12, 0.28, 0.82, -0.72, 0.98, con).box(-0.72, 0.72, 0.8, y0, -0.45, 0.66, '#a19b8b');
  // the frame: outer 2.6 x 4.6, its front face splayed in to an opening 1.24 wide
  const A = 1.3, H = 4.72, a = 0.74, h = 4.22, zf = 0.55, zb = -0.5, zi = 0.12, y = 0.28, col = '#a89a83', lit = '#b5a791';
  for (const q of [-1, 1]) { const P = (u, v, w) => [q * u, v, w], Q = (p, k) => (q > 0 ? F.quad(p[0], p[1], p[2], p[3], k) : F.quad(p[1], p[0], p[3], p[2], k));
    Q([P(a, y, zi), P(A - 0.12, y, zf), P(A - 0.12, H - 0.12, zf), P(a, h, zi)], col); Q([P(A - 0.12, y, zf), P(A, y, zf), P(A, H, zf), P(A - 0.12, H - 0.12, zf)], lit); Q([P(A, y, zf), P(A, y, zb), P(A, H, zb), P(A, H, zf)], col); Q([P(A, y, zb), P(a, y, zb), P(a, h, zb), P(A, H, zb)], col); Q([P(a, y, zb), P(a, y, zi), P(a, h, zi), P(a, h, zb)], '#c2a98c'); }
  F.quad([-a, h, zi], [a, h, zi], [A - 0.12, H - 0.12, zf], [-A + 0.12, H - 0.12, zf], '#8d8270').quad([-A + 0.12, H - 0.12, zf], [A - 0.12, H - 0.12, zf], [A, H, zf], [-A, H, zf], lit).quad([-A, H, zf], [A, H, zf], [A, H, zb], [-A, H, zb], lit).quad([a, h, zi], [-a, h, zi], [-a, h, zb], [a, h, zb], '#8d8270').quad([a, h, zb], [-a, h, zb], [-A, H, zb], [A, H, zb], col);
  const f = F.mesh(matt(S, 'concrete', { grain: 0.26, size: 0.9, stain: 0.35 }), { name: 'frame' }); G.add(f, fig); G.userData.solids = [f]; return G;
}
