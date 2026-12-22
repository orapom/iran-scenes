// The mountains round Medina, from elevation data (ridge-data.js, made by dem/make.py), at their true places, 1.5 to 34 km off;
// among them the two humps in the west that stand over Al-Baqi in today-wikishia-cemetery and today-commons-2021 (the photo's
// bearings 259.6 and 263.7 degrees, 3.2 degrees high; the data: 259 and 262, 2.8 and 3.0). Drawn behind everything near: their
// true distances are squeezed into the last bit of the depth range, so the camera's far limit does not cut them.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, ShaderMaterial, Color, Vector3 } from 'three';
import { RINGS, DATA } from './ridge-data.js';
export const meta = {
  id: 'medina/ridge', name: { fa: 'کوه‌های پیرامون مدینه', en: 'The mountains round Medina' }, kind: 'terrain', place: 'baqi', made: 'code', size: { w: 68000, d: 68000, h: 1100 },
  sources: ['src/scenes/medina/dem/make.py', 'places/baqi/NOTES.md#the-ridge'], budget: { tris: 40000 },
};
export function build() {
  const { x, z, na, nr, r0, r1, step } = RINGS, b = Uint8Array.from(atob(DATA), (c) => c.charCodeAt(0)), V = new Float32Array(na * nr * 3), I = []; let i = 0;
  for (let k = 0; k < nr; k++) { const r = r0 * Math.pow(r1 / r0, k / (nr - 1)); let p = 0;
    for (let a = 0; a < na; a++) { let d = 0, s = 0, c; do { c = b[i++]; d |= (c & 127) << s; s += 7; } while (c > 127); p += d & 1 ? -(d + 1) / 2 : d / 2; const t = a / na * Math.PI * 2, o = (k * na + a) * 3; V[o] = x + Math.sin(t) * r; V[o + 1] = k ? p * step : -0.8; V[o + 2] = z - Math.cos(t) * r;
      if (k) { const m = (a + 1) % na, u = (k - 1) * na, w = k * na; I.push(u + a, u + m, w + a, w + a, u + m, w + m); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals();
  const U = { uHaze: { value: new Color() }, uSun: { value: new Vector3(0, 1, 0) }, uNight: { value: 0 } };
  const mat = new ShaderMaterial({ uniforms: U, side: 2,
    vertexShader: `varying vec3 vP, vN; varying float vD;
      void main(){ vP = position; vN = normal; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = length(mv.xyz); gl_Position = projectionMatrix * mv;
        gl_Position.z = gl_Position.w * mix(0.99993, 0.99999, clamp(log(vD / 1000.0) / 3.6, 0.0, 1.0)); }`,
    fragmentShader: `uniform vec3 uHaze, uSun; uniform float uNight; varying vec3 vP, vN; varying float vD;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec3 n = normalize(vN); if (n.y < 0.0) n = -n; float rock = smoothstep(18.0, 70.0, vP.y);
        vec3 c = mix(vec3(0.36, 0.31, 0.25), vec3(0.20, 0.155, 0.13), rock) * (0.78 + 0.44 * vn(vP.xz / 170.0)) * (1.0 - 0.25 * (1.0 - rock) * vn(vP.xz / 45.0));   // the town's plain; bare dark rock
        vec3 day = c * (vec3(1.05, 0.98, 0.88) * max(dot(n, uSun), 0.0) + vec3(0.30, 0.36, 0.46));
        float air = 1.0 - exp(-vD / 10500.0); vec3 far = mix(day, uHaze * vec3(0.52, 0.68, 0.92), air);
        vec3 dark = mix(c * vec3(0.035, 0.034, 0.045), uHaze * 0.30, air * 0.55);
        gl_FragColor = vec4(mix(far, dark, uNight), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const m = new Mesh(g, mat), G = new Group(); m.frustumCulled = false; m.userData.noCollide = m.userData.noReflect = true; G.add(m);
  G.userData.applyColors = (col, night, sun) => { U.uHaze.value.copy(col.sky3); U.uNight.value = night; if (sun) U.uSun.value.copy(sun); };
  return G;
}
