// The floodlights of the mataf: on the roof's edge slender masts, each with a cross-bar of four small white lamps, and under
// the edge, by every pier, a bar of three more that light the front in scallops (f01-327266, g02-466514, arcades-13, -22).
// At night every cluster has its glare: a small white core, a soft halo and faint rays, one point cloud for all.
import { AdditiveBlending, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, Points, ShaderMaterial, Vector2 } from 'three';
import { RING, CAM_LOCAL } from './plan.js';
import { bake, bays } from './arcade-path.js';
import { block, merge } from './arcade-geo.js';
import { build as arcadeMats } from './arcade-mats.js';

export const meta = {
  id: 'masjid-al-haram/floodlights', name: { fa: 'نورافکن‌های بام مطاف', en: 'Floodlights of the mataf roof' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 164, d: 166, h: 32 }, sources: ['places/masjid-al-haram/notes/arcades.md#floodlights'], budget: { tris: 16000 },
};
const ROOF = RING.floors[2], G0 = 11.6;

function glare(M, at) {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(at.flatMap((p) => p.slice(0, 3)), 3)); g.setAttribute('aS', new Float32BufferAttribute(at.map((p) => p[3]), 1));
  const mat = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uLamp: M.U.uLamp, uPx: { value: 800 } },
    vertexShader: 'attribute float aS; uniform float uPx, uLamp; varying float vF; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); p.xyz *= 1.0 - 0.6 / max(1.0, length(p.xyz)); gl_Position = projectionMatrix * p; vF = smoothstep(2.0, 14.0, -p.z); gl_PointSize = uLamp > 0.01 ? min(300.0, aS * uPx * projectionMatrix[1][1] / max(1.0, -p.z)) : 0.0; }',
    fragmentShader: `uniform float uLamp; varying float vF; void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length(p); if (r > 1.0) discard;
      float core = exp(-r * r * 90.0) * 1.6, halo = 0.16 * pow(1.0 - r, 3.0), a = atan(p.y, p.x), ray = pow(abs(cos(a * 3.0 + 0.5)), 60.0) * 0.16 * pow(1.0 - r, 2.0);
      gl_FragColor = vec4(vec3(0.93, 0.97, 1.0) * (core + halo + ray) * uLamp * vF, 1.0);
      #include <colorspace_fragment>
    }` });
  const o = new Points(g, mat), v = new Vector2(); o.name = 'floodlight-glare'; o.renderOrder = 5; o.onBeforeRender = (r) => { mat.uniforms.uPx.value = r.getDrawingBufferSize(v).y * 0.5; };
  return o;
}

export function build(M) {
  const G = new Group(); G.name = 'floodlights'; const A = arcadeMats(M), glow = [];
  // the masts, 6.5 m tall, one to a bay of the front; none right beside the set view's eye
  const B = bays(G0, 13.85), at = []; for (let k = 0; k < B.n; k++) { const p = B.post(k, 1.4); if (Math.hypot(p.x - CAM_LOCAL.pos[0], p.z - CAM_LOCAL.pos[2]) > 24) at.push({ ...p, y: ROOF, sy: k % 4 === 2 ? 1.35 : 1 }); }
  const pole = merge([new CylinderGeometry(0.07, 0.13, 6.5, 7).translate(0, 3.25, 0), new CylinderGeometry(0.22, 0.24, 0.3, 7).translate(0, 0.15, 0), block(-1.05, 1.05, 6.4, 6.5, -0.05, 0.05)]);
  const head = (x, y, z) => block(-0.21, 0.21, -0.14, 0.14, -0.13, 0.13).rotateX(0.5).translate(x, y, z);
  G.userData.poles = bake(pole, at);   // ring.js joins them to its railings (the same steel)
  const lamps = bake(merge([-0.9, -0.3, 0.3, 0.9].map((x) => head(x, 6.66, -0.14))), at);
  for (const p of at) glow.push([p.x - Math.sin(p.ry) * 0.3, ROOF + 6.55 * p.sy, p.z - Math.cos(p.ry) * 0.3, 7]);
  // under the roof's edge
  const F = bays(G0, RING.bay), eave = Array.from({ length: F.n }, (_, k) => ({ ...F.post(k, -1.25), y: 22.42 }));
  lamps.push(...bake(merge([-0.55, 0, 0.55].map((x) => head(x, 0, 0)).concat(block(-0.75, 0.75, 0.14, 0.2, -0.03, 0.03), block(-0.03, 0.03, 0.2, 0.45, -0.03, 0.03))), eave));
  { const m = new Mesh(merge(lamps), A.floodHead); m.name = 'lamp-heads'; G.add(m); }
  for (const p of eave) glow.push([p.x - Math.sin(p.ry) * 0.2, 22.25, p.z - Math.cos(p.ry) * 0.2, 5]);
  const g = glare(M, glow); G.add(g); G.userData.glow = g; return G;
}
