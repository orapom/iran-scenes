// The statue of Shapur I in the pool of the east corner (shapur-1 to -4): cast and painted a pale cream now peeling to grey, standing on two
// concrete blocks inside a tall concrete frame splayed inwards. Crown with a great fluted globe, waved hair to both sides, short beard,
// a slanting strap, two belts with tabs, one hand on the hip, the other on the hilt. The figure is sculpted by script (sculpt/statue.py) and shipped as a mesh.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { sculpted } from './sculpted.js';

export const meta = {
  id: 'bagh-e-nazar/statue', name: { fa: 'تندیس شاپور', en: 'Statue of Shapur' }, kind: 'statue', place: 'bagh-e-nazar', made: 'blender', generator: 'sculpt/statue.py',
  size: { w: 2.34, d: 2.3, h: 4.62 }, sources: ['places/bagh-e-nazar/NOTES.md#the-statue-read-again-23-dec-2026-c-shapur-2-at-3024-px'], budget: { tris: 70000 },
};
// cream paint, greyer on the globe, runs of dirt, flaked to dark grey in blots (breast, shoulders, strap), pale worn heads of folds
const PAINT = `{ vec2 q = vec2(vWp.x + vWp.z, vWp.y); float k = texture2D(uNoise, q * 0.75).r + (texture2D(uNoise, vec2(vWp.x - vWp.z, vWp.y) * 4.3).g - 0.5) * 0.3, run = texture2D(uNoise, vec2(q.x * 2.3, q.y * 0.12)).b, fine = texture2D(uNoise, q * vec2(9.0, 3.0)).g, band = texture2D(uNoise, q * vec2(0.21, 0.33) + 0.4).r;
  vec3 c = mix(vec3(0.76, 0.655, 0.42), vec3(0.55, 0.465, 0.285), run * 0.9 + 0.25 * (fine - 0.5)); c = mix(c, vec3(0.50, 0.49, 0.44), 0.4 * smoothstep(0.45, 0.6, band)); float up = vWp.y - 1.35; c = mix(c, vec3(0.44, 0.435, 0.40), 0.75 * smoothstep(2.24, 2.34, up)); c = mix(c, vec3(0.42, 0.40, 0.33), smoothstep(0.3, 0.05, up));
  float gone = smoothstep(0.70, 0.725, k - 0.09 * (1.0 - smoothstep(1.25, 1.45, up)) - 0.12 * smoothstep(1.86, 1.95, up)); c = mix(c, vec3(0.155, 0.165, 0.16) * (0.8 + 0.5 * fine), 0.85 * gone); diffuseColor.rgb = c * vColor.rgb; }`;
// stands at the origin, facing +z, the pool's water at y = 0.27
export function build(ctx) {
  const S = shared(ctx), G = new Group(), F = new Mould(), con = '#9d9685', y0 = 1.32;
  const fig = sculpted(S, import('./sculpt/statue-mesh.js'), matt(S, 'statue', { grain: 0, size: 0.5, map: PAINT }), (a) => { const q = 0.2 + 0.8 * a; return [q, q * (0.97 + 0.03 * a), q * (0.93 + 0.07 * a)]; }, [0, 13], { name: 'figure' }); fig.position.y = y0 + 0.03;
  // two blocks, a slab under them in the water
  F.box(-1.17, 1.17, 0, 0.3, -0.95, 1.35, '#5f5d52').box(-0.88, 0.88, 0.28, 0.82, -0.5, 0.93, con).box(-0.61, 0.61, 0.8, y0, -0.4, 0.65, '#a19b8b'); for (const q of [-1, 1]) F.box(q * 0.52 - 0.035, q * 0.52 + 0.035, y0 - 0.02, y0 + 0.13, -0.17, -0.06, '#a59a86');
  // the frame: 1.87 wide, its front level with the figure's back, splayed in to an opening 1 m wide (measured on shapur-2 and -3, NOTES.md)
  const A = 0.935, H = 4.62, a = 0.5, h = 4.2, L = 0.05, zf = -0.1, zb = -0.6, zi = -0.18, y = 0.28, col = '#a89a83', lit = '#b5a791';
  for (const q of [-1, 1]) { const P = (u, v, w) => [q * u, v, w], Q = (p, k) => (q > 0 ? F.quad(p[0], p[1], p[2], p[3], k) : F.quad(p[1], p[0], p[3], p[2], k));
    Q([P(a, y, zi), P(A - L, y, zf), P(A - L, H - L, zf), P(a, h, zi)], col); Q([P(A - L, y, zf), P(A, y, zf), P(A, H, zf), P(A - L, H - L, zf)], lit); Q([P(A, y, zf), P(A, y, zb), P(A, H, zb), P(A, H, zf)], col); Q([P(A, y, zb), P(a, y, zb), P(a, h, zb), P(A, H, zb)], col); Q([P(a, y, zb), P(a, y, zi), P(a, h, zi), P(a, h, zb)], '#c2a98c'); }
  F.quad([-a, h, zi], [a, h, zi], [A - L, H - L, zf], [-A + L, H - L, zf], '#8d8270').quad([-A + L, H - L, zf], [A - L, H - L, zf], [A, H, zf], [-A, H, zf], lit).quad([-A, H, zf], [A, H, zf], [A, H, zb], [-A, H, zb], lit).quad([a, h, zi], [-a, h, zi], [-a, h, zb], [a, h, zb], '#8d8270').quad([a, h, zb], [-a, h, zb], [-A, H, zb], [A, H, zb], col);
  const f = F.mesh(matt(S, 'concrete', { grain: 0.26, size: 0.9, stain: 0.35 }), { name: 'frame' }); G.add(f, fig); G.userData.solids = [f]; return G;
}
