// What shiny things mirror: a small made-up surround (pale sky, warm walls with dark doorways, tiled ground), blurred once.
import { PMREMGenerator, Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide } from 'three';
const wide = new WeakMap(), sharp = new WeakMap();
// for spun aluminium and copper: a lane's mouth and lamps as narrow bright streaks among dark walls
const LANE = `varying vec3 d; void main(){ vec3 n = normalize(d); float a = atan(n.x, n.z) / 6.2832 + 0.5, s = 0.0;
  s += smoothstep(0.045, 0.02, abs(a - 0.13)) * 1.0 + smoothstep(0.02, 0.008, abs(a - 0.31)) * 0.8 + smoothstep(0.07, 0.03, abs(a - 0.52)) * 1.0 + smoothstep(0.018, 0.006, abs(a - 0.68)) * 0.7 + smoothstep(0.05, 0.02, abs(a - 0.86)) * 0.9;
  float up = smoothstep(0.15, 0.75, n.y), lo = smoothstep(-0.05, -0.4, n.y); vec3 c = mix(vec3(0.15, 0.135, 0.12), vec3(1.9, 1.92, 1.95), s * (1.0 - lo * 0.75)); c = mix(c, vec3(0.95, 1.0, 1.08), up * 0.75); c = mix(c, vec3(0.3, 0.26, 0.23), lo * 0.7); gl_FragColor = vec4(c, 1.0); }`;
export function envOf(renderer, lane = false) {
  const cache = lane ? sharp : wide; if (!renderer) return null; if (cache.has(renderer)) return cache.get(renderer);
  const s = new Scene(), m = new ShaderMaterial({ side: BackSide, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: lane ? LANE : `varying vec3 d; void main(){ vec3 n = normalize(d); float a = atan(n.x, n.z), door = step(0.35, fract(a * 1.9)) * step(-0.12, n.y) * step(n.y, 0.16);
      vec3 c = n.y > 0.32 ? mix(vec3(1.5, 1.52, 1.55), vec3(0.45, 0.58, 0.85), smoothstep(0.32, 1.0, n.y)) : n.y > -0.14 ? mix(vec3(0.66, 0.6, 0.52), vec3(0.02, 0.018, 0.016), door) : vec3(0.24, 0.2, 0.18); gl_FragColor = vec4(c, 1.0); }` });
  s.add(new Mesh(new SphereGeometry(5, 32, 16), m)); const g = new PMREMGenerator(renderer), t = g.fromScene(s, 0.02).texture; g.dispose(); cache.set(renderer, t); return t;
}
