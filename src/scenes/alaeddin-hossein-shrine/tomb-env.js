// What the zarih's gold and silver mirror: the tomb chamber as it stands round them (int2015-1, os1574). Dark glass walls broken by a few bright panes, the great chandelier high in front, the white lamps of the rooms
// at both sides, green light from above and behind, dark carpets below. The strong step from dark to bright is what makes beaten gold read as metal.
import { BackSide, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry } from 'three';

export const meta = {
  id: 'alaeddin-hossein-shrine/tomb-env', name: { fa: 'بازتاب حرم در زر و سیم ضریح', en: 'The room mirrored in the zarih’s metal' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1, d: 1, h: 1 },
  sources: ['reference photos int2015-1, dh-zarih-frame (SOURCES.md)'], budget: { tris: 0, textures: 1 },
};
const CACHE = new WeakMap();
export function tombEnv(renderer) {
  if (CACHE.has(renderer)) return CACHE.get(renderer);
  const m = new ShaderMaterial({ side: BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; float lamp(vec3 d, vec3 a, float k) { return exp((dot(d, normalize(a)) - 1.0) * k); }
      void main() { vec3 d = normalize(vD); float az = atan(d.x, d.z), y = d.y;
        vec3 c = mix(vec3(0.34, 0.345, 0.33), vec3(0.3, 0.44, 0.33), smoothstep(0.1, 0.8, y)); c *= 0.3 + 1.7 * pow(0.5 + 0.5 * sin(az * 11.0 + 2.0 * sin(y * 9.0)) * sin(y * 13.0 + az * 3.0), 2.0);
        c = mix(c, vec3(0.6, 0.56, 0.47) * (0.7 + 0.3 * sin(az * 6.0)), smoothstep(-0.02, -0.08, y) * smoothstep(-0.34, -0.26, y)); c = mix(c, vec3(0.16, 0.115, 0.085) * (0.6 + 0.6 * step(0.0, sin(az * 5.0))), smoothstep(-0.28, -0.36, y));
        for (int i = 0; i < 4; i++) { float s = float(i) * 1.5708; vec3 a = vec3(sin(s), 0.62, cos(s)); c += vec3(1.0, 0.86, 0.62) * (lamp(d, a, 30.0) * 9.0 + lamp(d, a, 5.0) * 0.55); vec3 b = vec3(sin(s + 0.8), 0.24, cos(s + 0.8)); c += vec3(1.0, 0.97, 0.92) * (lamp(d, b, 90.0) * 11.0 + lamp(d, b, 9.0) * 0.7); }
        c += vec3(0.25, 1.0, 0.5) * lamp(d, vec3(0.0, 1.0, -0.25), 9.0) * 0.8; gl_FragColor = vec4(c, 1.0); }` });
  const sc = new Scene(); sc.add(new Mesh(new SphereGeometry(10, 48, 32), m)); const pm = new PMREMGenerator(renderer), t = pm.fromScene(sc, 0, 0.1, 100).texture; CACHE.set(renderer, t); return t;
}
export function build() { return new ShaderMaterial(); }
