// The garden's lamps (r14, r22, r28, r34): little lights set on the side walls' copings every 3 m, and thin posts with a
// small lantern among the hedges. By night their glow; what they light is in the materials (context.js, trees.js).
import { Group, InstancedMesh, CylinderGeometry, SphereGeometry, BoxGeometry, MeshStandardMaterial, Object3D, Points, BufferGeometry, Float32BufferAttribute, ShaderMaterial, AdditiveBlending } from 'three';
import { shared } from './context.js';
import { X, WALLS, NB, COURT, bayAt, sideX, sideY, WALL_H } from './layout.js';

export const meta = {
  id: 'shazdeh-garden/lamps', name: { fa: 'چراغ‌های باغ', en: 'Garden lamps' }, kind: 'prop', place: 'shazdeh-garden', made: 'code',
  size: { w: 36, d: 310, h: 20 }, sources: ['places/shazdeh-garden/NOTES.md#night'], budget: { tris: 20000 },
};
export const POSTS = [];
for (let z = -14, i = 0; z > -300; z -= 21, i++) for (const s of [1, -1]) { const k = bayAt(z); POSTS.push([s * (sideX(k) + 2.0), sideY(z), z - s * 3]); }

export function build(ctx) {
  const S = shared(ctx), group = new Group(), o = new Object3D(), low = [];
  for (let z = -4.5; z > COURT.z + 2; z -= 3) for (const s of [1, -1]) {
    const k = bayAt(z), t = k === 1 || k === NB ? k * WALL_H + 0.8 : sideY(z) + 0.15;
    if (Math.abs(z - WALLS[Math.min(k, NB - 1)]) > 0.2) low.push([s * (sideX(k) + 0.12), t + 0.09, z]);
  }
  const metal = new MeshStandardMaterial({ color: 0x3b3f3c, roughness: 0.6, metalness: 0.3 }), glass = new MeshStandardMaterial({ color: 0xe8e2d0, emissive: 0xffc070, emissiveIntensity: 0, roughness: 0.5 });
  const a = new InstancedMesh(new BoxGeometry(0.14, 0.1, 0.14), glass, low.length), b = new InstancedMesh(new CylinderGeometry(0.025, 0.035, 2.3, 6), metal, POSTS.length), c = new InstancedMesh(new SphereGeometry(0.11, 10, 8), glass, POSTS.length);
  low.forEach((p, i) => { o.position.set(p[0], p[1] + 0.04, p[2]); o.updateMatrix(); a.setMatrixAt(i, o.matrix); });
  POSTS.forEach((p, i) => { o.position.set(p[0], p[1] + 1.15, p[2]); o.updateMatrix(); b.setMatrixAt(i, o.matrix); o.position.y = p[1] + 2.35; o.updateMatrix(); c.setMatrixAt(i, o.matrix); });
  group.add(a, b, c);
  // the glare round each lamp
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute([...low.flatMap((p) => [p[0] * 0.995, p[1] + 0.1, p[2] + 0.1]), ...POSTS.flatMap((p) => [p[0], p[1] + 2.35, p[2]])], 3));
  pg.setAttribute('aS', new Float32BufferAttribute([...low.map(() => 0.55), ...POSTS.map(() => 1.5)], 1));
  const pm = new ShaderMaterial({ uniforms: { uLamp: S.U.uLamp, uCol: S.U.uLampCol, uPx: { value: 800 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: 'attribute float aS; uniform float uPx; varying float vK; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; float s = aS * uPx / max(1.0, -p.z); vK = min(1.0, s / 3.0); gl_PointSize = clamp(s, 3.0, 220.0); }',
    fragmentShader: 'uniform float uLamp; uniform vec3 uCol; varying float vK; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float g = exp(-d * d * 5.0) * 0.35 + exp(-d * d * 60.0) * 1.2; gl_FragColor = vec4(uCol * g * uLamp * vK * (1.0 - smoothstep(0.8, 1.0, d)), 1.0); }' });
  const pts = new Points(pg, pm); pts.frustumCulled = false; pts.renderOrder = 4; group.add(pts);
  group.traverse((q) => { q.userData.noCollide = true; });
  group.userData.update = (t, dt, cam) => { if (ctx.renderer?.domElement && cam) pm.uniforms.uPx.value = ctx.renderer.domElement.height * 0.5 * cam.projectionMatrix.elements[5]; };
  group.userData.applyColors = () => { glass.emissiveIntensity = S.env.lamp * 3; pts.visible = S.env.lamp > 0.01; };
  return group;
}
void X;
