// The lake's rim: a shelf of travertine laid down by the spring itself, 1.2-1.5 m over the water all the way round: a
// raised, pitted crust along the edge (its land side a small broken scarp), an overhanging lip, layered ledges eaten
// back under it, a pale foot at the waterline with a dark wet band, then the shaft going straight down.
import { Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, DoubleSide } from 'three';
import { simplex2, fbm2, smooth } from './noise.js';
import { shared } from './context.js';
import { addUniforms, hazeFrag, HEAD, U } from './shade.js';
import { groundY, lakeR, CAM_SITE } from './geo.js';

export const meta = { id: 'takht-e-soleyman/lake-rim', name: { fa: 'لبهٔ تراورتنی دریاچه', en: 'Travertine rim of the lake' }, kind: 'terrain', place: 'takht-e-soleyman', made: 'code',
  size: { w: 98, d: 117, h: 4 }, sources: ['places/takht-e-soleyman/NOTES.md#lake'], budget: { tris: 50000 } };

const n1 = simplex2(1201), n2 = simplex2(1202), n3 = simplex2(1203);
// how wide the raised crust is at an angle, and how high it stands over the ground behind
export const crustW = (x, z) => 1.9 + 1.1 * fbm2(n1, x * 0.11, z * 0.11, 2);
export function rimGeometry() {
  // finer near the viewpoint
  const th = []; for (let a = 0; a < Math.PI * 2;) { th.push(a); const r = lakeR(a), d = Math.hypot(Math.cos(a) * r - CAM_SITE.x, Math.sin(a) * r - CAM_SITE.z); a += (d < 34 ? 0.15 : d < 60 ? 0.32 : 0.6) / r; }
  const N = th.length, TOP = [4.2, 3.6, 3.15, 2.85, 2.6, 2.35, 2.1, 1.85, 1.6, 1.35, 1.1, 0.85, 0.6, 0.35, 0.1], FACE = 12, M = TOP.length + FACE;
  const pos = new Float32Array((N + 1) * M * 3), arc = new Float32Array((N + 1) * M * 2), idx = []; let s = 0;
  for (let i = 0; i <= N; i++) {
    const a = th[i % N], c = Math.cos(a), n = Math.sin(a), r = lakeR(a), ex = c * r, ez = n * r; if (i) s += (i === N ? Math.PI * 2 - th[N - 1] : a - th[i - 1]) * r;
    const cw = crustW(ex, ez), lip = 0.12 + 0.2 * (0.5 + 0.5 * fbm2(n2, ex * 0.2, ez * 0.2, 2)), bite = Math.max(0, n3(ex * 0.16, ez * 0.16) - 0.45) * 1.1;
    let yEdge = 0;
    for (let j = 0; j < M; j++) {
      let d, y;
      if (j < TOP.length) {
        d = TOP[j]; const x = c * (r + d), z = n * (r + d);
        // the crust: up a small scarp from the trodden ground, lumpy and pitted on top
        const up = smooth(cw + 0.14, cw - 0.12, d + 0.35 * fbm2(n3, x * 0.9, z * 0.9, 2));
        const pl = fbm2(n1, x * 0.33, z * 0.33, 2); y = groundY(x, z) - 0.10 + up * (0.15 + lip + 0.1 * smooth(0.02, 0.12, pl) - 0.12 * smooth(0.0, 0.12, -pl - 0.15)) + 0.05 * up * fbm2(n1, x * 1.1, z * 1.1, 2) + 0.022 * up * n2(x * 3.1, z * 3.1) - bite * 0.4 * smooth(1.6, 0, d) - 0.07 * smooth(0.5, 0, d);
        yEdge = y;
      } else {
        const f = (j - TOP.length + 1) / FACE, yy = f < 0.72 ? yEdge * (1 - f / 0.72) - 0.02 : -(f - 0.72) / 0.28 * 2.6; y = yy;
        // layers: hard beds stand out, soft ones are eaten back; the foot runs out at the water
        const bed = n1(yy * 5.2 + 3, ex * 0.05 + ez * 0.05), soft = 0.32 * smooth(-0.2, 0.7, bed) + 0.28 * smooth(0, 0.4, f) * (1 - smooth(0.5, 0.68, f)) * (0.5 + 0.7 * fbm2(n2, ex * 0.3, ez * 0.3 + yy, 2));
        d = soft - 0.05 + 0.13 * fbm2(n3, ex * 0.8 + yy, ez * 0.8 - yy * 2, 2) - 0.42 * smooth(0.52, 0.72, f) * (0.3 + 0.7 * smooth(-0.2, 0.4, n2(ex * 0.12, ez * 0.12))) + (f > 0.76 ? (f - 0.76) * 3 : 0);
      }
      const k = (i * M + j) * 3; pos[k] = c * (r + d); pos[k + 1] = y; pos[k + 2] = n * (r + d); arc[(i * M + j) * 2] = s; arc[(i * M + j) * 2 + 1] = j < TOP.length ? 0 : 1;
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; idx.push(a, a + 1, b + 1, a, b + 1, b); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aArc', new Float32BufferAttribute(arc, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function rimMaterial(tex) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh, { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aArc; varying vec2 vA; varying vec3 vP; varying vec3 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = aArc; vP = position; vN = normal;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${HEAD}\nuniform sampler2D uDetail, uDetailN; varying vec2 vA; varying vec3 vP; varying vec3 vN; vec3 gN; float gR;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 N = normalize(vN); float face = smoothstep(0.75, 0.4, N.y) * smoothstep(0.0, 0.4, vA.y), dist = length(vViewPosition);
          vec2 p = face > 0.5 ? vec2(vA.x, vP.y * 1.4) : N.y > 0.72 ? vP.xz : abs(N.x) > abs(N.z) ? vP.zy : vP.xy;
          float near = 1.0 - smoothstep(12.0, 70.0, dist);
          vec4 A = texture2D(uDetail, p * 0.045), B = texture2D(uDetail, p * 0.19 + 0.3), C = texture2D(uDetail, p * 0.62 + 0.1), D = texture2D(uDetail, p * 1.9);
          // the crust: grey-buff, paler where it is dry and fresh, brown where feet have rubbed soil into it
          vec3 c = mix(vec3(0.635, 0.58, 0.495), vec3(0.545, 0.475, 0.395), smoothstep(0.35, 0.7, A.a));
          c = mix(c, vec3(0.69, 0.635, 0.55), smoothstep(0.52, 0.75, B.a) * 0.7);
          c = mix(c, vec3(0.47, 0.455, 0.42), smoothstep(0.5, 0.8, B.r) * 0.45);       // lichen-grey
          float pit = smoothstep(0.52, 0.80, C.a) * 0.7 + smoothstep(0.35, 0.85, D.b) * 0.7 + smoothstep(0.6, 0.85, D.a) * 0.4;
          c *= 1.0 - 0.42 * clamp(pit, 0.0, 1.0) * (0.35 + 0.65 * near);
          c *= 0.86 + 0.24 * C.r;
          // the face: darker beds, shaded under the lip, moss and rust where it seeps
          float bed = texture2D(uDetail, vec2(vA.x * 0.03, vP.y * 0.55)).a;
          c = mix(c, c * mix(vec3(0.72, 0.69, 0.65), vec3(0.98, 0.95, 0.90), bed), face);
          c = mix(c, vec3(dot(c, vec3(0.34, 0.5, 0.16))) * vec3(1.03, 0.98, 0.92), face * 0.55);
          c = mix(c, vec3(0.30, 0.33, 0.16), face * smoothstep(0.66, 0.85, B.a) * smoothstep(1.0, 0.4, vP.y) * 0.65);
          c = mix(c, vec3(0.48, 0.36, 0.24), face * smoothstep(0.62, 0.8, B.g) * 0.35);
          float wet = 1.0 - smoothstep(0.06, 0.24 + 0.08 * B.r, vP.y);
          c = mix(c, c * vec3(0.42, 0.40, 0.36), wet);
          c *= mix(1.0, 0.72, face * smoothstep(0.2, 0.9, vP.y) * step(N.y, 0.1));
          diffuseColor.rgb = lin(c); gR = mix(1.0, 0.45, wet);
          vec2 s = (texture2D(uDetailN, p * 0.62 + 0.1).xy - 0.5) * 0.9 + (texture2D(uDetailN, p * 1.9).xy - 0.5) * 0.9 * near + (texture2D(uDetailN, p * 0.19).xy - 0.5) * 1.1;
          vec3 T = normalize(cross(vec3(0.0, 1.0, 0.001), N) + vec3(1e-4, 0.0, 0.0)), Bt = cross(N, T);
          if (face < 0.5) { T = vec3(1.0, 0.0, 0.0); Bt = vec3(0.0, 0.0, 1.0); }
          gN = normalize(N + (T * s.x + Bt * s.y) * 1.25);
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = gR;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(mat3(viewMatrix) * (uRotM * gN)) * faceDirection;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse += diffuseColor.rgb * uLampCol * lampLight(vP, vec3(0.0, 1.0, 0.0)) * 0.6;'));
  };
  m.customProgramCacheKey = () => 'takht-rim';
  return m;
}
export function build(ctx) { const m = new Mesh(rimGeometry(), rimMaterial(shared(ctx).tex)); m.name = 'rim'; m.castShadow = m.receiveShadow = true; return m; }
export { U };
