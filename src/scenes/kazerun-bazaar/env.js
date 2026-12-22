// What shiny things mirror: a small made-up surround (pale sky, warm walls with dark doorways, tiled ground), blurred once.
import { PMREMGenerator, Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide } from 'three';
const cache = new WeakMap();
export function envOf(renderer) {
  if (!renderer) return null; if (cache.has(renderer)) return cache.get(renderer);
  const s = new Scene(), m = new ShaderMaterial({ side: BackSide, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 d; void main(){ vec3 n = normalize(d); float a = atan(n.x, n.z), door = step(0.35, fract(a * 1.9)) * step(-0.12, n.y) * step(n.y, 0.16);
      vec3 c = n.y > 0.32 ? mix(vec3(1.5, 1.52, 1.55), vec3(0.45, 0.58, 0.85), smoothstep(0.32, 1.0, n.y)) : n.y > -0.14 ? mix(vec3(0.66, 0.6, 0.52), vec3(0.02, 0.018, 0.016), door) : vec3(0.24, 0.2, 0.18); gl_FragColor = vec4(c, 1.0); }` });
  s.add(new Mesh(new SphereGeometry(5, 32, 16), m)); const g = new PMREMGenerator(renderer), t = g.fromScene(s, 0.02).texture; g.dispose(); cache.set(renderer, t); return t;
}
