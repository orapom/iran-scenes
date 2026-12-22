// The lamps of the village by night, as seen: a small bright core with a soft halo for each street lamp and door lamp.
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Group, Points, ShaderMaterial } from 'three';
import { nightU } from './mats.js';

export const meta = {
  id: 'kandovan/lamps', name: { fa: 'چراغ‌های شب', en: 'Night lamps' }, kind: 'prop', place: 'kandovan', made: 'code',
  size: { w: 540, d: 200, h: 60 }, sources: ['places/kandovan/NOTES.md#night'], budget: { tris: 1 },
};
export function build(ctx, env = { lamps: [] }) {
  const L = env.lamps.filter((l) => l.bulb), g = new BufferGeometry(), px = { value: 1 };
  g.setAttribute('position', new Float32BufferAttribute(L.flatMap((l) => [l.x, l.y, l.z]), 3)); g.setAttribute('aCol', new Float32BufferAttribute(L.flatMap((l) => l.c), 3)); g.setAttribute('aS', new Float32BufferAttribute(L.map((l) => l.bulb), 1));
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false, uniforms: { uLamp: nightU.uLamp, uPx: px },
    vertexShader: 'attribute vec3 aCol; attribute float aS; uniform float uPx, uLamp; varying vec3 vC; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.z += 0.35; gl_Position = projectionMatrix * mv; vC = aCol; gl_PointSize = uLamp < 0.01 ? 0.0 : clamp(uPx * 1500.0 * aS / -mv.z, 5.0 * uPx, 190.0 * uPx); }',
    fragmentShader: 'uniform float uLamp; varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; vec3 c = mix(vec3(1.0), vC, 0.3) * exp(-d * d * 90.0) * 1.7 + vC * exp(-d * 5.5) * (1.0 - d) * 0.55; gl_FragColor = vec4(c * uLamp, 1.0); }' });
  const p = new Points(g, m); p.frustumCulled = false; p.renderOrder = 3; const G = new Group(); G.add(p);
  G.userData.update = () => { px.value = ctx.renderer.domElement.height / 900; };
  return G;
}
