// The floodlights of the mataf: on the roof's edge slender masts, each with a cross-bar of four small white lamps, and under
// the edge, by every pier, a bar of three more that light the front in scallops (f01-327266, g02-466514, arcades-13, -22).
// At night every cluster has its glare: a small white core, a soft halo and faint rays, one point cloud for all.
import { AdditiveBlending, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, Points, ShaderMaterial, Vector2 } from 'three';
import { RING, CAM_LOCAL } from './plan.js';
import { bake, bays, perimeter } from './arcade-path.js';
import { block, merge } from './arcade-geo.js';
import { build as arcadeMats } from './arcade-mats.js';
import { reach } from './expansion-edge.js';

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
  // the masts, 6.5 m tall, on the plinths over the piers; none right beside the set view's eye
  const h = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }, on = (p) => { const [x, z] = reach(p.x, p.z); return { ...p, x, z }; };
  const B = bays(G0, perimeter(G0) / 40), at = []; for (let k = 0; k < B.n; k++) { const p = on(B.post(k, -1.0)); if (Math.hypot(p.x - CAM_LOCAL.pos[0], p.z - CAM_LOCAL.pos[2]) > 24) at.push({ ...p, y: ROOF + 0.8, sy: k % 4 === 2 ? 1.3 : 1 }); }
  const pole = merge([new CylinderGeometry(0.07, 0.13, 6.5, 7).translate(0, 3.25, 0), new CylinderGeometry(0.22, 0.24, 0.3, 7).translate(0, 0.15, 0), block(-1.05, 1.05, 6.4, 6.5, -0.05, 0.05)]);
  const head = (x, y, z) => block(-0.21, 0.21, -0.14, 0.14, -0.13, 0.13).rotateX(0.5).translate(x, y, z);
  G.userData.poles = bake(pole, at);   // ring.js joins them to its railings (the same steel)
  const lamps = bake(merge([-0.9, -0.3, 0.3, 0.9].map((x) => head(x, 6.66, -0.14))), at);
  for (const p of at) glow.push([p.x - Math.sin(p.ry) * 0.3, p.y + 6.6 * p.sy, p.z - Math.cos(p.ry) * 0.3, 4.6 + 3.4 * h(p.k)]);
  // under the roof's edge, by every pier: a bar of three to five lamps, no two quite alike (f01-327266, arcades-22)
  for (let k = 0; k < B.n; k++) {
    const p = { ...on(B.post(k, -1.32)), y: 22.36 }, n = 3 + Math.floor(h(k + 7) * 2.7), w = 0.62, off = (h(k + 31) - 0.5) * 1.2, xs = Array.from({ length: n }, (_, i) => off + (i - (n - 1) / 2) * w), e = (n - 1) / 2 * w + 0.25;
    lamps.push(...bake(merge([...xs.map((x) => head(x, 0, 0)), block(off - e, off + e, 0.14, 0.2, -0.03, 0.03)]), [p]));
    // each lamp glares for itself; the odd one is out
    for (const x of xs) if (h(k * 5 + x * 3) > 0.1) glow.push([p.x + Math.cos(p.ry) * x - Math.sin(p.ry) * 0.2, 22.25, p.z - Math.sin(p.ry) * x - Math.cos(p.ry) * 0.2, 1.9 + 1.5 * h(k + x)]);
  }
  { const m = new Mesh(merge(lamps), A.floodHead); m.name = 'lamp-heads'; G.add(m); }
  const g = glare(M, glow); G.add(g); G.userData.glow = g; return G;
}
