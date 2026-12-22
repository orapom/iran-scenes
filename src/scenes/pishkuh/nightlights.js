// The park's lamps by night: a glow at each lamp's head and a pool of light on the ground beneath it, warm for the road
// and terrace lamps, white for the promenade's. Fed with the heads the other parts report (userData.lamps).
import { Group, Points, BufferGeometry, Float32BufferAttribute, ShaderMaterial, AdditiveBlending, PlaneGeometry, InstancedMesh, InstancedBufferAttribute, Object3D } from 'three';
import { shared } from './shared.js';
import { groundY } from './relief.js';

export const meta = {
  id: 'pishkuh/lamp-light', name: { fa: 'روشنایی چراغ‌های پارک', en: "The park lamps' light" }, kind: 'prop', place: 'pishkuh', made: 'code',
  size: { w: 26, d: 18, h: 8 }, sources: ['places/pishkuh/NOTES.md#night'], budget: { tris: 2000 },
};
export function build(ctx, lamps = [[0, 8, 0, 1], [8, 3.4, 0, 0]], ground = ctx.standalone ? () => 0 : groundY) {
  const { U } = shared(ctx), g = new Group(), pg = new BufferGeometry(), W = [1.0, 0.72, 0.4], C = [0.82, 0.9, 1.0], col = lamps.flatMap((l) => (l[3] ? W : C));
  pg.setAttribute('position', new Float32BufferAttribute(lamps.flatMap((l) => l.slice(0, 3)), 3)); pg.setAttribute('color', new Float32BufferAttribute(col, 3));
  const glow = new Points(pg, new ShaderMaterial({ uniforms: { uOn: U.uLamps, uPx: U.uPx }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: 'attribute vec3 color; varying vec3 vC; uniform float uPx; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * clamp(projectionMatrix[1][1] * 850.0 / -mv.z, 3.0, 60.0); }',
    fragmentShader: 'uniform float uOn; varying vec3 vC; void main(){ if (uOn < 0.01) discard; vec2 p = gl_PointCoord*2.0-1.0; float r = dot(p,p); if (r>1.0) discard; gl_FragColor = vec4((mix(vC, vec3(1.0), exp(-r*30.0)) * exp(-r*22.0) * 1.8 + vC * exp(-r*4.0)*0.22 * (1.0 - r)) * uOn, 1.0); }' })); glow.frustumCulled = false; glow.renderOrder = 6;
  const q = new PlaneGeometry(1, 1, 6, 6); q.rotateX(-Math.PI / 2);
  const pools = new InstancedMesh(q, new ShaderMaterial({ uniforms: { uOn: U.uLamps }, transparent: true, depthWrite: false, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'attribute vec3 aCol; varying vec3 vC; varying vec2 vU; attribute vec4 aS; void main(){ vU = uv; vC = aCol; vec4 w = instanceMatrix * vec4(position,1.0); w.y += (uv.x-0.5)*aS.x + (0.5-uv.y)*aS.y; gl_Position = projectionMatrix * modelViewMatrix * w; }',
    fragmentShader: 'uniform float uOn; varying vec2 vU; varying vec3 vC; void main(){ if (uOn < 0.01) discard; float r = length(vU*2.0-1.0); gl_FragColor = vec4(vC * pow(max(0.0,1.0-r),2.0) * 0.6 * uOn, 1.0); }' }), lamps.length), o = new Object3D(), sl = new Float32Array(lamps.length * 4);
  lamps.forEach(([x, y, z, w], i) => { const gy = ground(x, z), h = y - gy, D = Math.min(26, h * 3.2), e = D / 3; o.position.set(x, gy + 0.22, z); o.scale.set(D, 1, D); o.updateMatrix(); pools.setMatrixAt(i, o.matrix); sl.set([(ground(x + e, z) - ground(x - e, z)) * 1.5, (ground(x, z + e) - ground(x, z - e)) * 1.5, 0, 0], i * 4); });
  q.setAttribute('aS', new InstancedBufferAttribute(sl, 4)); q.setAttribute('aCol', new InstancedBufferAttribute(new Float32Array(col.map((v, i) => v * (i % 3 === 2 ? 0.8 : 1))), 3)); pools.renderOrder = 4; pools.frustumCulled = false;
  g.add(pools, glow); g.userData.applyColors = () => { g.visible = U.uLamps.value > 0.01; }; return g;
}
