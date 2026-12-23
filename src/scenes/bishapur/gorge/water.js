// The Shapur river in Tang-e Chogan: a clear shallow thread over the gravel, falling over the weir (today), and the stream of the spring
// under its trees along the N cliff (satellite picture; f156, f138, f312). Ripples and the sky in the water are worked out in the shader.
import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Mesh, Group, Color } from 'three';
import { WIND } from '../landscape.js';
import { noiseTex } from '../tex.js';
import { THREAD, STREAM, bedY, floorY, mix } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-water', name: { fa: 'آب رود شاپور و جوی چشمه در تنگ چوگان', en: 'Shapur river and spring stream' },
  kind: 'water', place: 'bishapur', made: 'code', size: { w: 660, d: 280, h: 5 },
  sources: ['satellite picture z18', 'f156', 'f138', 'f312'], budget: { tris: 12000 },
};
export function waterMat(noise) {
  const m = new MeshStandardMaterial({ color: 0x4a5546, roughness: 0.12, metalness: 0, transparent: true, depthWrite: false }); m.userData.sky = { value: new Color(0.5, 0.6, 0.7) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNz = { value: noise }; sh.uniforms.uT = WIND; sh.uniforms.uSky = m.userData.sky;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aF; varying vec3 vF; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vF = aF; vP = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNz; uniform float uT; uniform vec3 uSky; varying vec3 vF; varying vec3 vP; vec3 gN;')
      .replace('#include <normal_fragment_maps>', `
        vec2 q = vec2(vF.x, vF.y * 1.5); vec4 w0 = texture2D(uNz, q * 0.11 + vec2(uT * 0.045, 0.0)), w1 = texture2D(uNz, q * 0.047 + vec2(uT * 0.028, 0.3)), w2 = texture2D(uNz, q * 0.31 + vec2(uT * 0.11, uT * 0.02));
        vec2 rp = (vec2(w0.r + w1.g, w0.g + w1.r) - 1.0) * 0.16 + (vec2(w2.r, w2.g) - 0.5) * 0.14; float far = smoothstep(12.0, 90.0, length(vViewPosition)); rp *= (1.0 + 2.5 * vF.z) * (1.0 - 0.75 * far); gN = normalize(vec3(rp.x, 1.0, rp.y)); normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);
        vec3 vd = normalize(cameraPosition - vP); float fr = 0.03 + 0.97 * pow(1.0 - clamp(dot(vd, gN), 0.0, 1.0), 5.0);
        vec3 rf = reflect(-vd, gN); vec3 mir = mix(uSky * vec3(0.2, 0.21, 0.13), uSky, smoothstep(0.22, 0.75, rf.y)); fr *= 1.0 - 0.25 * far;
        float foam = smoothstep(0.55, 0.8, w2.g + 0.6 * vF.z) * vF.z;`)
      .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight * 0.5, mir, fr * 0.9) + foam * vec3(0.98, 1.0, 1.0) * (uSky + 0.02); diffuseColor.a = clamp(0.5 + fr * 0.5 + foam * 0.5, 0.0, 1.0) * smoothstep(1.0, 0.8, abs(vF.y) / 8.0);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'bsp-gorge-water'; return m;
}
export function ribbon(P, half, level, x0, x1, mat) {
  const L = []; let s = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 1.5); for (let k = 0; k < n; k++) L.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n), s + l * k / n]); s += l; }
  const U = L.filter((p) => p[0] > x0 && p[0] < x1), pos = [], F = [], I = [], M = 6;
  U.forEach(([x, z, d], i) => {
    const a = U[Math.max(0, i - 5)], b = U[Math.min(U.length - 1, i + 5)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
    for (let k = 0; k <= M; k++) { const e = (k / M * 2 - 1) * half, px = x + nx * e, pz = z + nz * e, y = level(px, pz), y2 = level(px + 1, pz); pos.push(px, y, pz); F.push(d, e / half * 8, Math.min(1, Math.abs(y2 - y) * 5)); if (i && k) { const q = i * (M + 1) + k; I.push(q - M - 2, q - 1, q - M - 1, q - M - 1, q - 1, q); } }
  });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new Float32BufferAttribute(F, 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(8) < 0) { g.setIndex(I.reverse()); g.computeVertexNormals(); }
  const m = new Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 2; return m;
}
export function build(ctx = {}) {
  const noise = ctx.noise || noiseTex(512), m = waterMat(noise), G = new Group(); G.name = 'gorge-water';
  G.add(ribbon(THREAD, 7.5, (x, z) => bedY(x, z) - 0.06, 566, 1418, m), ribbon(STREAM, 2.3, (x) => floorY(x) - 1.02, 886, 1418, m));
  G.userData.applyColors = (col, night) => { m.userData.sky.value.copy(col.sky3).lerp(new Color(0.62, 0.72, 0.82), 0.35 * (1 - night)).multiplyScalar(1 - 0.35 * night); }; return G;
}
