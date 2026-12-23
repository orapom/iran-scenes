// The playground at the far end of the avenue: a field of worn blue-green rubber tiles in a broad pale rim (aerial view: 10.3 x 18.8 m, turned 3.5 degrees),
// the towers with their slides (play/tower.js) and the lesser toys (play/small.js), two seats of concrete at its edge.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { PLAY as P } from './layout.js';
import { build as tower } from './play/tower.js';
import { build as small } from './play/small.js';

export const meta = {
  id: 'bagh-e-nazar/playground', name: { fa: 'زمین بازی', en: 'Playground' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 10.3, d: 18.8, h: 3.9 }, sources: ['places/bagh-e-nazar/NOTES.md#playground'], budget: { tris: 30000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), F = new Mould(), K = new Mould();
  F.poly([[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1], [P.x0, P.z1]], 0.03, [1, 1, 1], (x, z) => [x + 20.6, z + 109]); for (const [a, b, c, d] of [[P.x0 - 0.12, P.x1 + 0.12, P.z0 - 0.12, P.z0], [P.x0 - 0.12, P.x1 + 0.12, P.z1, P.z1 + 0.12], [P.x0 - 0.12, P.x0, P.z0, P.z1], [P.x1, P.x1 + 0.12, P.z0, P.z1]]) K.box(a, b, -0.1, 0.045, c, d, '#b8b1a1');
  // tiles of half a metre with toothed joints; the ground worn dark where feet land
  const f = F.mesh(matt(S, 'rubber', { grain: 0.22, size: 1.5, map: `{ vec2 pp = vUv2; vec2 q = pp * 2.0 + 0.045 * sign(sin(pp.yx * 62.8)); vec2 id = floor(q), e = abs(fract(q) - 0.5); float fw = fwidth(pp.x) + fwidth(pp.y), j = smoothstep(0.468 - fw, 0.49 + fw * 0.5, max(e.x, e.y)) / (1.0 + fw * 30.0), h = fract(sin(dot(id, vec2(12.99, 78.23))) * 43758.5), sp = texture2D(uNoise, vWp.xz * 7.3).a, w = texture2D(uNoise, vWp.xz * 0.23).r;
      vec2 c = (id + 0.5) * 0.5; vec3 col = mix(vec3(0.085, 0.165, 0.155), vec3(0.12, 0.2, 0.19), h); col = mix(col, vec3(0.17, 0.135, 0.095), 0.75 * smoothstep(1.0, 0.35, length((pp - vec2(23.2, 111.0)) / vec2(2.6, 3.6)) + (w - 0.5) * 0.9));   // browner in the middle of its south-east half (aerial)
      float foot = max(max(1.0 - length((pp - vec2(16.9, 106.4)) / vec2(1.2, 0.8)), 1.0 - length((pp - vec2(18.8, 113.2)) / vec2(1.3, 1.1))), 0.8 * (1.0 - length((pp - vec2(20.8, 101.4)) / vec2(1.9, 0.8))));
      col = mix(col, vec3(0.15, 0.14, 0.125), clamp(smoothstep(0.45, 0.72, w) * 0.55 + smoothstep(0.0, 0.6, foot) * 0.75, 0.0, 0.85)); col *= 0.8 + 0.4 * sp; diffuseColor.rgb = mix(col, vec3(0.05), j * 0.6 * exp(-fwidth(pp.x + pp.y) * 9.0)); }` }, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -2 }), { cast: false, name: 'rubber' });
  const k = K.mesh(matt(S, 'kerb', { grain: 0.4, size: 1.4, stain: 0.35 }), { cast: false, name: 'rim' }), t = tower(ctx), s = small(ctx); t.position.set(0.8, 0.03, -0.15); t.scale.z = -1;   // the winding yellow slide by the northern tower (aerial: yellow at u -103, pink at -105 and -112)
  s.position.set(-0.2, 0.03, -5.5); G.position.set(P.x, 0, P.z); G.rotation.y = P.turn; G.add(f, k, t, s);
  G.userData.floors = [f]; G.userData.solids = [...t.userData.solids, ...s.userData.solids];
  return G;
}
