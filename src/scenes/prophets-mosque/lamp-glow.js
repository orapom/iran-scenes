// The soft bloom round each burning lantern at night, as the photos show it (night01, night04): a point sprite per lamp,
// added over the picture, sized by distance, gone by day. Colour: the lanterns' cold white.
import { Points, BufferGeometry, Float32BufferAttribute, ShaderMaterial, AdditiveBlending } from 'three';
import { LAMPS } from './plan.js';

export const meta = {
  id: 'prophets-mosque/lamp-glow', name: { fa: 'هالهٔ چراغ‌ها در شب', en: "The lanterns' glow at night" }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 9, d: 9, h: 9 }, sources: ['places/prophets-mosque/NOTES.md#lamps'], budget: { tris: 24 },
};

export function lampGlow(U, list = LAMPS.map(([x, z]) => [x, 8.4, z])) {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(list.flat(), 3));
  const m = new ShaderMaterial({
    uniforms: { uLamp: U.uLamp }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `uniform float uLamp; void main(){ vec4 q = modelViewMatrix * vec4(position, 1.0); q.z += 1.6; gl_Position = projectionMatrix * q;
      gl_PointSize = uLamp < 0.02 ? 0.0 : min(900.0, 9.0 * projectionMatrix[1][1] * 800.0 / max(-q.z, 1.0)); if (uLamp < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `uniform float uLamp; void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length(p); if (r > 1.0) discard;
      float a = pow(1.0 - r, 2.6) * 0.42 + 0.05 * pow(max(0.0, 1.0 - abs(p.x) * 14.0), 2.0) * (1.0 - r) + 0.05 * pow(max(0.0, 1.0 - abs(p.y) * 14.0), 2.0) * (1.0 - r);
      gl_FragColor = vec4(vec3(0.84, 0.93, 1.0) * a * uLamp, 1.0); }`,
  });
  const o = new Points(g, m); o.frustumCulled = false; o.userData.noReflect = true; o.renderOrder = 5; return o;
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, lampGlow(U, [[0, 4, 0]])); }
