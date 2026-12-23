// The playground at the far end of the avenue: a field of worn blue-green rubber tiles in a broad pale rim (aerial view: 10.4 x 20.4 m, the set in its middle),
// the towers with their slides (play/tower.js) and the lesser toys (play/small.js), two seats of concrete at its edge.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { PLAY as P } from './layout.js';
import { build as tower } from './play/tower.js';
import { build as small } from './play/small.js';

export const meta = {
  id: 'bagh-e-nazar/playground', name: { fa: 'زمین بازی', en: 'Playground' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 10.4, d: 20.4, h: 3.9 }, sources: ['places/bagh-e-nazar/NOTES.md#playground'], budget: { tris: 30000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), F = new Mould(), K = new Mould();
  F.poly([[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1], [P.x0, P.z1]], 0.03, [1, 1, 1]); for (const [a, b, c, d] of [[P.x0 - 0.12, P.x1 + 0.12, P.z0 - 0.12, P.z0], [P.x0 - 0.12, P.x1 + 0.12, P.z1, P.z1 + 0.12], [P.x0 - 0.12, P.x0, P.z0, P.z1], [P.x1, P.x1 + 0.12, P.z0, P.z1]]) K.box(a, b, -0.1, 0.045, c, d, '#b8b1a1');
  // tiles of half a metre with toothed joints; round islands of red and yellow ones; the ground worn dark where feet land
  const f = F.mesh(matt(S, 'rubber', { grain: 0.22, size: 1.5, map: `{ vec2 q = vWp.xz * 2.0 + 0.045 * sign(sin(vWp.zx * 62.8)); vec2 id = floor(q), e = abs(fract(q) - 0.5); float j = smoothstep(0.468, 0.49, max(e.x, e.y)), h = fract(sin(dot(id, vec2(12.99, 78.23))) * 43758.5), sp = texture2D(uNoise, vWp.xz * 7.3).a, w = texture2D(uNoise, vWp.xz * 0.23).r;
      vec2 c = (id + 0.5) * 0.5; float isl = min(length(c - vec2(20.4, 101.5)) - 1.9, length(c - vec2(19.0, 116.4)) - 1.7); vec3 col = mix(vec3(0.085, 0.165, 0.155), vec3(0.12, 0.2, 0.19), h); if (isl < 0.0) col = mix(vec3(0.33, 0.085, 0.06), vec3(0.4, 0.12, 0.075), h); if (abs(isl) < 0.26) col = vec3(0.46, 0.31, 0.06);
      float foot = max(max(1.0 - length((vWp.xz - vec2(16.9, 106.4)) / vec2(1.2, 0.8)), 1.0 - length((vWp.xz - vec2(18.8, 113.2)) / vec2(1.3, 1.1))), 0.8 * (1.0 - length((vWp.xz - vec2(20.8, 101.4)) / vec2(1.9, 0.8))));
      col = mix(col, vec3(0.15, 0.14, 0.125), clamp(smoothstep(0.45, 0.72, w) * 0.55 + smoothstep(0.0, 0.6, foot) * 0.75, 0.0, 0.85)); col *= 0.8 + 0.4 * sp; diffuseColor.rgb = mix(col, vec3(0.05), j * 0.6); }` }, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -2 }), { cast: false, name: 'rubber' });
  const k = K.mesh(matt(S, 'kerb', { grain: 0.4, size: 1.4, stain: 0.35 }), { cast: false, name: 'rim' }), t = tower(ctx), s = small(ctx); t.position.set(20.9, 0.03, 109); s.position.set(20.4, 0.03, 103.5); G.add(f, k, t, s);
  G.userData.floors = [f]; G.userData.solids = [...t.userData.solids, ...s.userData.solids];
  return G;
}
