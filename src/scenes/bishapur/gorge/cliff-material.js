// The gorge's limestone close by (b101, b130, f151, f153, f162): buff to orange where the face has broken fresh, grey-brown where it has
// weathered, dark seepage running down from the ledges, pale scars, pits; thin lines between the beds; soil and dry grass on what lies
// flat. Colour and relief are worked out in the shader from one noise picture and the stone's grain, laid on from three sides.
// Geometry carries: color (a tint), aS (metres along the cliff), aB (metres across the beds), aK (0 raw rock .. 1 a dressed panel), aO (shade).
import { MeshStandardMaterial, Color } from 'three';
import { stoneDetail, noiseTex } from '../tex.js';

export const meta = {
  id: 'bishapur/gorge-rock', name: { fa: 'سنگ آهک تنگ چوگان', en: 'Limestone of Tang-e Chogan' },
  kind: 'material', place: 'bishapur', made: 'code', size: { w: 1, d: 1, h: 1 },
  sources: ['b101', 'b130', 'f151', 'f153', 'f158', 'f162'], budget: { tris: 20000 },
};

export function cliffMat(detail, noise, fresh = false) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, metalness: 0, vertexColors: true, map: detail.map });
  m.userData.bounce = { value: new Color(0, 0, 0) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNz = { value: noise }; sh.uniforms.uBounce = m.userData.bounce;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS, aB, aK, aO; varying vec4 vA; varying vec3 vP, vNW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vA = vec4(aS, aB, aK, aO); vP = (modelMatrix * vec4(position, 1.0)).xyz; vNW = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uNz; uniform vec3 uBounce; varying vec4 vA; varying vec3 vP, vNW; float gH;
      vec4 tri(vec3 p, vec3 w) { return texture2D(uNz, p.zy) * w.x + texture2D(uNz, p.xz) * w.y + texture2D(uNz, p.xy) * w.z; }`)
      .replace('#include <map_fragment>', `
      vec3 N0 = normalize(vNW), bw = pow(abs(N0), vec3(4.0)); bw /= bw.x + bw.y + bw.z; float K = vA.z, dist = length(vViewPosition);
      vec4 a = tri(vP * 0.017 + 0.3, bw), b = tri(vP * 0.071, bw), c = tri(vP * 0.31 + 0.17, bw), e = tri(vP * 1.3, bw);
      vec3 dp = vP * 0.55; vec3 grain = texture2D(map, dp.zy).rgb * bw.x + texture2D(map, dp.xz).rgb * bw.y + texture2D(map, dp.xy).rgb * bw.z;
      float up = smoothstep(0.45, 0.85, N0.y);
      // raw rock: fresh buff and orange, weathered grey-brown, pale scars
      vec3 rock = mix(vec3(0.62, 0.465, 0.315), vec3(0.74, 0.61, 0.45), smoothstep(0.35, 0.65, b.r));
      rock = mix(rock, vec3(0.36, 0.315, 0.26), smoothstep(0.40, 0.58, mix(a.g * 0.6 + b.a * 0.4, tri(vP * 0.0052 + 0.6, bw).g * 0.75 + a.r * 0.25, 0.75 * smoothstep(50.0, 170.0, dist))) * 0.85);
      rock = mix(rock, vec3(0.82, 0.71, 0.55), smoothstep(0.60, 0.72, c.g * 0.5 + b.g * 0.5) * 0.6);
      // seepage: dark runs down the face, wider under the ledges
      float wob = (b.g - 0.5) * 0.35 + (c.r - 0.5) * 0.08, r1 = texture2D(uNz, vec2(vA.x * 0.043 + wob * 0.15, vP.y * 0.012)).g, r2 = texture2D(uNz, vec2(vA.x * 0.16 + 0.4 + wob * 0.3, vP.y * 0.034)).r, zone = smoothstep(0.42, 0.62, a.r);
      float run = smoothstep(0.50, 0.70, r1 + (r2 - 0.5) * 0.5 + (c.g - 0.5) * 0.15) * smoothstep(0.75, 0.2, N0.y) * (0.25 + 0.75 * zone), runW = smoothstep(0.56, 0.72, r2 + (r1 - 0.5) * 0.3) * (1.0 - run);
      rock = mix(rock, vec3(0.2, 0.19, 0.18), run * 0.5); rock = mix(rock, vec3(0.84, 0.78, 0.68), runW * 0.3);
      // the beds: a dark line under each, broken along the way
      float bd = vA.y / 3.1 + (c.r - 0.5) * 0.16, fb = fract(bd), on = step(0.42, fract(b.b * 2.0 + floor(bd) * 0.37));
      float px = fwidth(bd) + 0.002, seam = (smoothstep(0.90 - px, 0.955, fb) * (1.0 - smoothstep(0.985, 1.0 + px, fb))) * on * (1.0 - K) * (0.35 + 0.65 * smoothstep(90.0, 25.0, dist)) * smoothstep(0.35, 0.6, c.a);
      rock *= 1.0 - 0.45 * seam;
      // the soft hollow at each bed's foot lies in its own shade, the hard lip over it is washed pale
      float hol = smoothstep(0.0, 0.05, fb) * smoothstep(0.34, 0.2, fb), lipp = smoothstep(0.72, 0.9, fb) * smoothstep(1.0, 0.97, fb); rock *= 1.0 - (1.0 - K) * (0.38 * hol - 0.14 * lipp) * smoothstep(0.38, 0.62, a.a * 0.5 + b.a * 0.5) * (1.0 - smoothstep(0.25, 0.6, px));
      float pit = smoothstep(0.70, 0.78, e.g * 0.6 + c.b * 0.4) * smoothstep(60.0, 12.0, dist) * (1.0 - 0.7 * K); rock *= 1.0 - 0.5 * pit;
      // soil and dry grass on ledges and tops
      vec3 flat1 = mix(vec3(0.44, 0.36, 0.25), vec3(0.33, 0.32, 0.16), smoothstep(0.42, 0.6, c.g * 0.6 + a.b * 0.4)); rock = mix(rock, flat1, up * smoothstep(0.3, 0.55, b.g + 0.12) * 0.75 * (1.0 - K));
      // a dressed panel: its own tint, with the same runs, thinner
      vec3 face = vec3(0.70, 0.565, 0.42) * (0.82 + 0.36 * b.r); ${fresh ? '' : 'face = mix(face, vec3(0.27, 0.265, 0.26), run * 0.42); face = mix(face, vec3(0.84, 0.77, 0.67), runW * 0.4); face *= 0.86 + 0.28 * c.g;'}
      vec3 col = mix(rock, face, K) * vColor.rgb * mix(vec3(1.0), grain * 1.3, ${fresh ? '0.35' : '0.75'});
      float ao = vA.w > 0.0 ? vA.w : 1.0; diffuseColor.rgb = col * ao;
      gH = (b.g * 0.55 + c.g * 0.22 * (1.0 - 0.6 * K) + e.g * 0.05 + grain.r * 0.03) * (1.0 - ${fresh ? '0.93' : '0.8'} * K) - 0.12 * seam - 0.05 * pit;`)
      .replace('#include <color_fragment>', '')
      .replace('#include <normal_fragment_maps>', `
      { vec3 q0 = dFdx(vP), q1 = dFdy(vP); float h0 = dFdx(gH), h1 = dFdy(gH); vec3 r0 = cross(q1, N0), r3 = cross(N0, q0); float det = dot(q0, r0);
        vec3 gr = sign(det) * (h0 * r0 + h1 * r3); float k = smoothstep(140.0, 20.0, dist); vec3 nb = normalize(abs(det) * N0 - gr * (0.18 + 0.82 * k)); normal = normalize((viewMatrix * vec4(nb, 0.0)).xyz); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directSpecular *= 0.12; reflectedLight.indirectSpecular *= 0.3;   // (dry limestone: no glints off its grain)
        reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * (0.62 - 0.38 * N0.y);`);
  };
  m.customProgramCacheKey = () => 'bsp-gorge-rock' + (fresh ? 'f' : '');
  return m;
}
export function build() { return cliffMat(stoneDetail(512), noiseTex(512)); }
