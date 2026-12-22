// The mountains round the plain of Kazerun from the elevation data (dem.js): the bare limestone ridge to the south-west that stands in the
// gap at the end of the avenue (commons-30, -32), the higher range behind the street in the north-east. Pale buff and pinkish rock, gullies,
// scattered scrub, washed out by the haze of the warm plain.
import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial, FrontSide } from 'three';
import { shared } from './context.js';
import { DEM } from './dem.js';

export const meta = {
  id: 'bagh-e-nazar/mountains', name: { fa: 'کوه‌های دشت کازرون', en: 'Mountains round the Kazerun plain' }, kind: 'terrain', place: 'bagh-e-nazar', made: 'code',
  size: { w: 38400, d: 38400, h: 2340 }, sources: ['places/bagh-e-nazar/SOURCES.md#other-sources'], budget: { tris: 52000 },
};
export function build(ctx) {
  const S = shared(ctx), { x0, dx, nx, z0, dz, nz } = DEM, bin = atob(DEM.b64), H = new Float32Array(nx * nz); for (let i = 0; i < H.length; i++) H[i] = (bin.charCodeAt(i * 2 + 1) << 8 | bin.charCodeAt(i * 2)) << 16 >> 16;
  const P = new Float32Array(nx * nz * 3), I = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * dx, z = z0 + j * dz, r = Math.hypot(x, z), k = Math.min(1, Math.max(0, (r - 1500) / 1500)); P.set([x, H[j * nx + i] * k - 12 * (1 - k) - 6, z], (j * nx + i) * 3); if (i && j) { const a = j * nx + i, b = a - 1, c = a - nx, d = c - 1; I.push(d, b, c, b, a, c); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(nx * nz * 2), 2)); g.setIndex(I); g.computeVertexNormals();
  const U = { uHaze: { value: new Color() }, uK: { value: 0.00006 } }, m = new MeshLambertMaterial({ fog: false, side: FrontSide }); m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uNoise: S.U.uNoise }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWm, vNm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWm = (modelMatrix * vec4(position, 1.0)).xyz; vNm = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWm, vNm; uniform vec3 uHaze; uniform float uK; uniform sampler2D uNoise;')
      .replace('#include <map_fragment>', `vec4 a = texture2D(uNoise, vWm.xz * 0.00035), b = texture2D(uNoise, vWm.xz * 0.0026), c = texture2D(uNoise, vWm.xz * 0.011); float sl = 1.0 - vNm.y;
        vec3 plain = mix(vec3(0.34, 0.31, 0.17), vec3(0.47, 0.39, 0.27), b.r), rock = mix(vec3(0.56, 0.42, 0.33), vec3(0.40, 0.33, 0.28), smoothstep(0.35, 0.65, a.g)) * (0.6 + 0.75 * b.b);
        vec3 k = mix(plain, rock, smoothstep(0.02, 0.12, sl + (b.a - 0.5) * 0.05)); k = mix(k, vec3(0.24, 0.215, 0.18), smoothstep(0.5, 0.75, c.r * 0.55 + b.g * 0.5) * smoothstep(0.05, 0.2, sl) * 0.6); k = mix(k, vec3(0.22, 0.22, 0.13), smoothstep(0.6, 0.74, c.b) * 0.4); diffuseColor.rgb = k;`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + mat3(viewMatrix) * vec3((a.b - 0.5) * 1.6 + (b.r - 0.5) * 2.2 + (c.g - 0.5) * 0.5, 0.0, (a.r - 0.5) * 1.6 + (b.b - 0.5) * 2.2 + (c.b - 0.5) * 0.5) * smoothstep(0.02, 0.15, sl));')
      .replace('#include <opaque_fragment>', 'float hz = 1.0 - exp(-length(vWm - cameraPosition) * uK); outgoingLight = mix(outgoingLight, uHaze, clamp(hz, 0.0, 0.9));\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'bnz-dem';
  const M = new Mesh(g, m); M.name = 'mountains'; M.frustumCulled = false; M.userData.noCollide = true; M.userData.applyColors = (col, night) => { U.uHaze.value.copy(col.sky3).lerp(new Color('#cfd6dc').multiplyScalar(1 - night * 0.93), 0.35); U.uK.value = 0.00006 + night * 0.00006; }; return M;
}
