// The ground of the plain as built, over ground.js's soil: the gardens' plots with what lies under the trees and between the beds, the damp banks of the ditches, the trodden earth round the houses, the wet hollow in the south
// (plain-plan.js has where). The trees' shade is laid here too, by the rule they are planted by, turning with the sun (stone.js, keyT). What grows is a guess (NOTES.md, "The plain as built").
import { lampU } from './stone.js';
import { XS, ZS, NX, NZ, KIND, HAMLETS, HOLLOW, WAY, STEP, NORTHHOUSE, DITCHES } from './plain-plan.js';

const f = (x) => Number(x).toFixed(2), arr = (n, t, L, g = f) => `const ${t} ${n}[${L.length}] = ${t}[${L.length}](${L.map(g).join(', ')});`;
export function plainSoil(m) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
  const S = DITCHES.slice(-3).flatMap(([w, ...P]) => P.slice(1).map((q, i) => [...P[i], ...q, w]));
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); const a = sh.fragmentShader.replace('void main() {', `${arr('GX', 'float', XS)} ${arr('GZ', 'float', ZS)} ${arr('GK', 'float', KIND)}
      ${arr('GH', 'vec3', HAMLETS, (h) => `vec3(${h.map(f).join(', ')})`)}
      float segP(vec2 p, vec4 s) { vec2 d = s.zw - s.xy, q = p - s.xy; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
      void main() {`).replace('diffuseColor.rgb = col;', `
      if (tp.x < 270.0 && tp.x > -1620.0 && abs(tp.y + 300.0) < 1000.0) {
        float g0 = (tp.x - ${f(XS[0])}) , mk = 1.0 - smoothstep(0.05, 0.4, fw), wet = 0.0, tree = 0.0; vec4 n3 = texture2D(nTex, tp * 0.17 + 0.2), n4 = texture2D(nTex, tp * 0.031 + 0.6), n5 = mix(texture2D(nTex, tp * mat2(0.8, 0.6, -0.6, 0.8) * 0.93), texture2D(nTex, tp * mat2(0.28, -0.96, 0.96, 0.28) * 0.57 + 0.4), 0.3 + 0.4 * n3.a); n5 = clamp((n5 - 0.5) * 1.35 + 0.5, 0.0, 1.0); float gp0 = n3.b * 0.55 + n5.a * 0.45; vec3 grass = mix(vec3(0.225, 0.228, 0.11), vec3(0.37, 0.315, 0.185), smoothstep(0.35, 0.65, n4.r * 0.5 + n3.g * 0.5)) * (0.78 + 0.44 * n5.r); grass = mix(grass, vec3(0.36, 0.275, 0.19) * (0.82 + 0.36 * n5.g), 0.8 * smoothstep(0.5, 0.68, gp0));
        vec3 damp = vec3(0.225, 0.17, 0.115) * (0.8 + 0.4 * n5.g), bare = vec3(0.47, 0.385, 0.28) * (0.86 + 0.28 * n3.r);
        float ham = 0.0; if (tp.x < -190.0) for (int i = 0; i < ${HAMLETS.length}; i++) ham = max(ham, 1.0 - smoothstep(GH[i].z * 0.8, GH[i].z * 1.12, length(tp - GH[i].xy) + (n4.g - 0.5) * 50.0));
        if (tp.y < -555.0) { vec2 q = max(vec2(${f(NORTHHOUSE[0])}, ${f(NORTHHOUSE[2])}) - tp, tp - vec2(${f(NORTHHOUSE[1])}, ${f(NORTHHOUSE[3])})); ham = max(ham, 1.0 - smoothstep(4.0, 16.0, max(q.x, q.y) + (n4.g - 0.5) * 14.0)); }
        if (tp.x > ${f(XS[0])} && tp.x < ${f(XS[NX])} && tp.y > ${f(ZS[0])} && tp.y < ${f(ZS[NZ])}) {
          int i = 0, j = 0; for (int k = 1; k < ${NX}; k++) if (tp.x > GX[k]) i = k; for (int k = 1; k < ${NZ}; k++) if (tp.y > GZ[k]) j = k;
          float kd = GK[j * ${NX} + i]; vec2 A = vec2(GX[i], GZ[j]), B = vec2(GX[i + 1], GZ[j + 1]); float ex = min(tp.x - A.x, B.x - tp.x), ez = min(tp.y - A.y, B.y - tp.y), e = min(ex, ez) + (n3.b - 0.5) * 0.9;
          vec3 pc = grass; float id = h2(vec2(float(i), float(j)) + 3.7);
          if (kd > 1.5 && kd < 2.5) { float across = id < 0.5 ? tp.y : tp.x, bed = floor(across / 5.2), rw = abs(fract(across / 0.65) - 0.5) * 2.0, gp = abs(fract(across / 5.2) - 0.5) * 5.2; float gr = h2(vec2(bed, id * 9.0)); vec3 leaf = mix(vec3(0.16, 0.225, 0.085), vec3(0.3, 0.3, 0.14), gr) * (0.7 + 0.6 * n5.b); float cover = smoothstep(0.25, 0.75, rw + (n3.r - 0.5) * 0.9 + (gr - 0.5) * 0.7); pc = mix(vec3(0.33, 0.245, 0.17) * (0.85 + 0.3 * n5.r), leaf, mix(0.55, cover, 1.0 - smoothstep(0.08, 0.35, fw)) * step(0.16, gr)); pc = mix(pc, bare * 0.86, smoothstep(2.2, 2.45, gp) * mk * 0.7); }
          else if (kd > 2.5 && kd < 3.5) { float fur = sin(tp.x * 8.0 + n3.g * 3.0); pc = vec3(0.335, 0.24, 0.165) * (0.84 + 0.3 * n5.r + 0.1 * fur * mk); }
          else if (kd < 0.5) pc = mix(grass, vec3(0.36, 0.275, 0.18) * (0.85 + 0.3 * n5.g), 0.42 + 0.3 * smoothstep(0.4, 0.6, n3.a));
          // the shade of the trees in their rows
          if ((kd < 1.5 || kd > 3.5 && kd < 4.5) && !(tp.x > -98.0 && abs(tp.y) < 72.0)) { vec2 w = B - A - 6.0, n = floor(w / ${f(STEP)} + 0.5), s = w / n; float up = max(keyT.y, 0.0), kL = length(keyT); if (kL > 0.05) { vec3 sd = keyT / kL; float hc = kd < 0.5 ? 2.7 : 2.4; vec2 q = tp + sd.xz / max(sd.y, 0.16) * hc - A - 3.0, c0 = floor(q / s), d = q - (c0 + 0.5) * s; vec2 dir = normalize(sd.xz + 1e-4), dn = vec2(dot(d, dir) * max(sd.y, 0.3), dot(d, vec2(-dir.y, dir.x)));
              float on = step(0.0, min(c0.x, c0.y)) * step(c0.x, n.x - 0.5) * step(c0.y, n.y - 0.5); if (kd > 3.5) on *= step(h2(c0 + A * 0.37), 0.12); float R = kd < 0.5 ? 2.3 : 2.1; tree = on * (1.0 - smoothstep(R * 0.45, R, length(dn) + (n5.r - 0.5) * 1.1)) * (kd < 0.5 ? 0.42 : 0.62) * min(1.0, kL); } }
          pc = mix(pc, mix(grass * 0.85, damp, 0.35), 1.0 - smoothstep(1.6, 3.6, e)); wet = (1.0 - smoothstep(0.5, 1.7, e)) * step(ex, 90.0);
          float open = max(max(smoothstep(400.0, 408.0, tp.y), 1.0 - smoothstep(${f(WAY)}, ${f(WAY + 3)}, abs(tp.y) + (n3.g - 0.5) * 3.0)), smoothstep(-34.0, -30.0, tp.x)); if (kd > 4.5) { pc = mix(grass, bare, max(open, smoothstep(0.35, 0.6, n4.b))); wet *= 1.0 - open; }
          col = mix(col, pc, 0.94 * (1.0 - ham)); col = mix(col, damp, wet * 0.75);
        }
        if (tp.y > 345.0 && tp.x > -60.0) { float sd9 = 99.0; ${S.map((s) => `sd9 = min(sd9, segP(tp, vec4(${s.slice(0, 4).map(f).join(', ')})) - ${f(s[4])});`).join(' ')} col = mix(col, mix(grass * 0.9, damp, 1.0 - smoothstep(0.6, 1.6, sd9)), (1.0 - smoothstep(2.0, 5.0, sd9 + (n3.b - 0.5) * 3.0)) * 0.9 * (1.0 - rock)); float h9 = length((tp - vec2(${f(HOLLOW.x)}, ${f(HOLLOW.z)})) / vec2(${f(HOLLOW.rx)}, ${f(HOLLOW.rz)})) + (n3.r - 0.5) * 0.3; col = mix(col, grass * 0.92, 0.8 * (1.0 - smoothstep(1.0, 1.7, h9))); col = mix(col, damp * 0.8, 0.9 * (1.0 - smoothstep(0.75, 1.08, h9))); }
        col = mix(col, bare, ham * 0.85 * (1.0 - 0.4 * smoothstep(0.5, 0.65, n3.g))); col *= 1.0 - tree * (1.0 - ham);
      }
      diffuseColor.rgb = col;`); if (!a.includes('segP(tp')) throw new Error('plain-soil: the ground shader has changed its shape'); sh.fragmentShader = a; };
  m.customProgramCacheKey = () => ck.call(m) + '-gardens'; return m;
}
export const meta = {
  id: 'persepolis-site/plain-soil', name: { fa: 'خاک باغ‌های دشت', en: 'The earth of the plain\'s gardens' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#the-plain-as-built'],
};
export async function build() { const { groundMaterial } = await import('./ground.js'); return plainSoil(groundMaterial('soil', true)); }
