// The fumaroles under the summit: vents crusted with sulphur on the crater's southern rim, blowing white steam that the
// wind tears away down the slope.
import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, Group, InstancedMesh, MeshStandardMaterial, Object3D, Color, NormalBlending } from 'three';
import { rng } from '../../tex.js';
import { boulderGeometry } from './props.js';
import { U, addUniforms, hazeFrag } from './shade.js';

export const meta = {
  id: 'damavand/fumaroles', name: { fa: 'دودخان‌های گوگردی قله', en: 'Summit fumaroles' }, kind: 'terrain', place: 'damavand', made: 'code',
  size: { w: 12, d: 12, h: 25 }, sources: ['SOURCES.md fumarole.jpg', 'SOURCES.md crater-2.jpg'], budget: { tris: 9000 },
};
export const VENTS = [[2388, -11962], [2420, -11975], [2318, -11968], [2441, -12018]];   // on the southern rim, by the mapped paths

export function build({ height = () => 0 } = {}) {
  const g = new Group(), r = rng(5609), pos = [], a = [], N = 46;
  VENTS.forEach(([x, z], v) => { for (let i = 0; i < N; i++) { pos.push(x + (r() - 0.5) * 0.8, height(x, z), z + (r() - 0.5) * 0.8); a.push(r(), 0.7 + r() * 0.6, r() * 6.28, v === 0 ? 1 : 0.45 + r() * 0.1); } });
  const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('aS', new Float32BufferAttribute(a, 4));
  const px = { value: 1000 };
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: NormalBlending, uniforms: { uTime: U.uTime, uNight: U.uNight, uHaze: U.uHaze, uPx: px },
    vertexShader: `attribute vec4 aS; uniform float uTime, uPx; varying float vA, vR; void main() { float t = fract(aS.x + uTime * 0.085 * aS.y), d = t * 24.0 * aS.w; vec3 p = position;
      p += vec3(0.75, 0.0, 0.5) * d * (0.35 + t) + vec3(sin(aS.z + t * 5.0), 0.0, cos(aS.z * 1.7 + t * 4.0)) * t * 2.6 * aS.w; p.y += (1.0 - exp(-t * 3.0)) * 9.0 * aS.w + 0.2;
      vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = min(uPx * (0.5 + t * 7.0) * aS.w / max(0.5, -mv.z), 900.0); vA = smoothstep(0.0, 0.06, t) * pow(1.0 - t, 1.6) * smoothstep(1.0, 6.0, -mv.z); vR = aS.z; }`,
    fragmentShader: `uniform float uNight; varying float vA, vR; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float n = 0.12 * sin(q.x * 5.0 + vR) * sin(q.y * 6.0 + vR * 2.0) + 0.06 * sin(q.x * 13.0 - vR) * sin(q.y * 11.0 + vR), a = smoothstep(1.0, 0.1, length(q) + n * 1.6) * vA * 0.42;
      vec3 c = mix(vec3(0.9, 0.92, 0.94) * (0.86 - 0.14 * q.y + n), vec3(0.1, 0.12, 0.17), uNight); gl_FragColor = vec4(c, a); #include <colorspace_fragment>
      }`.replace('; #include', ';\n #include') });
  const steam = new Points(geo, m); steam.frustumCulled = false; steam.renderOrder = 3; g.add(steam);
  // the crust round each vent
  const rm = new MeshStandardMaterial({ roughness: 1 }); rm.onBeforeCompile = (sh) => { addUniforms(sh); sh.fragmentShader = hazeFrag(sh.fragmentShader); };
  const K = new InstancedMesh(boulderGeometry(41, 1), rm, VENTS.length * 26), o = new Object3D(), c = new Color(); let n = 0;
  for (const [x, z] of VENTS) for (let i = 0; i < 26; i++) { const t = r() * 6.28, d = 0.5 + r() ** 1.5 * 4.2, s = 0.12 + r() ** 2.5 * 0.45, X = x + Math.cos(t) * d, Z = z + Math.sin(t) * d; o.position.set(X, height(X, Z) - s * 0.15, Z); o.rotation.set(r() - 0.5, r() * 6, r() - 0.5); o.scale.set(s, s * 0.7, s); o.updateMatrix(); K.setMatrixAt(n, o.matrix); K.setColorAt(n++, c.set(['#b3ae84', '#a8a48a', '#9c9582', '#bdb98c', '#857f74'][Math.floor(r() * 5)])); }
  K.computeBoundingSphere(); g.add(K);
  return Object.assign(g, { userData: { size(h, fov) { px.value = h / Math.tan(fov * Math.PI / 360); } } });
}
