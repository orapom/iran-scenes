// What makes a drawn chart a carpet: knots one sees at arm's length and not from three metres, a pile that lies one way (pale when one looks along it, deep when one looks against it), dye that differs from row to row,
// a soft gleam at a low angle, bound edges, and paths where feet have worn it. Goes into any lit or unlit three.js material, so a room's own light (../shrine/room-light.js) still works.
//   carpetSurface(material, { map, knots: [2100, 2800], size: [3, 4], quarter: true, ... })      the mesh gives: position (its top at y = thick), uv in metres from the carpet's corner, x across, y along; the pile lies towards +z (instances turn with it)
import { Color, DataTexture, LinearFilter, RedFormat, RepeatWrapping, Vector2, Vector4 } from 'three';
const c3 = (c) => new Color(c);
let NZ = null; const chances = () => { if (!NZ) { const d = new Uint8Array(4096); let n = 11; for (let i = 0; i < 4096; i++) { n = (n * 48271) % 2147483647; d[i] = n / 2147483647 * 256; } NZ = new DataTexture(d, 64, 64, RedFormat); NZ.wrapS = NZ.wrapT = RepeatWrapping; NZ.minFilter = NZ.magFilter = LinearFilter; NZ.needsUpdate = true; } return NZ; };
export function carpetSurface(m, o) {
  const { size: [W, L] } = o, paths = (o.paths ?? []).slice(0, 8), U = {
    cpMap: { value: o.map }, cpNz: { value: chances() }, cpN: { value: new Vector2(...o.knots) }, cpS: { value: new Vector2(W, L) }, cpQ: { value: o.quarter ? 1 : 0 }, cpW: { value: o.tape ?? 0 }, cpB: { value: c3(o.edge ?? '#1c1f2b') }, cpB2: { value: c3(o.edge2 ?? o.edge ?? '#1c1f2b') }, cpT: { value: new Vector4(o.lay ?? 1, o.abrash ?? 0, o.wear ?? 0.3, o.relief ?? 1) }, cpP: { value: paths.map((p) => new Vector4(...p)) }, cpG: { value: o.gleam ?? 1 },
  };
  const was = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => {
    was?.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cpEdge;\nvarying vec2 vCp; varying vec3 vCw; varying vec3 vCl; varying float vCh;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.0); vec4 d = vec4(0.0, 0.0, 1.0, 0.0); float s = 0.0;
      #ifdef USE_INSTANCING
      q = instanceMatrix * q; d = instanceMatrix * d; s = fract(instanceMatrix[3].x * 0.317 + instanceMatrix[3].z * 0.713);
      #endif
      vCw = (modelMatrix * q).xyz; vCl = vec3(normalize((modelMatrix * d).xz), s); vCp = uv; vCh = cpEdge.x; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vCp; varying vec3 vCw; varying vec3 vCl; varying float vCh; uniform sampler2D cpMap, cpNz; uniform vec2 cpN, cpS; uniform float cpQ, cpG, cpW; uniform vec3 cpB, cpB2; uniform vec4 cpT;${paths.length ? ` uniform vec4 cpP[${paths.length}];` : ''}
      vec3 cpBump = vec3(0.0);
      float cpH(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 17.17); }
      float cpNo(vec2 p) { vec2 i = floor(p), f = fract(p); return textureLod(cpNz, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 64.0, 0.0).r; }                       // (one look into a table of 64 x 64 chances: four times lighter than reckoning them)
      vec2 cpUv(vec2 k) { vec2 u = k / cpN; return cpQ > 0.5 ? 1.0 - abs(1.0 - u * 2.0) : u; }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec2 p = vCp, k = p / cpS * cpN, fw = vec2(length(vec2(dFdx(k.x), dFdy(k.x))), length(vec2(dFdx(k.y), dFdy(k.y)))); float F = max(fw.x, fw.y), near = 1.0 - smoothstep(0.22, 0.85, F), seed = vCl.z * 61.0;
        vec3 V = normalize(cameraPosition - vCw), c; float up = clamp(V.y, 0.0, 1.0);
        vec2 gx = dFdx(k) / cpN * 1.2, gy = dFdy(k) / cpN * 1.2; if (cpQ > 0.5) { gx *= 2.0; gy *= 2.0; }
        c = textureGrad(cpMap, cpUv(k), gx, gy).rgb;                                               // from afar: the chart, averaged
        float mm = cpS.x / cpN.x * 1000.0, tuft = 1.0;
        if (near > 0.0) {                                                                         // near by: each knot a tuft of its own, leaning, its edge not quite straight
          vec2 j = vec2(cpNo(k * 1.9 + 7.0), cpNo(k * 1.9 + 31.0)) - 0.5 + (vec2(cpNo(k * 5.3), cpNo(k * 5.3 + 11.0)) - 0.5) * 0.5, q = k + j * 0.7 + (vec2(cpNo(k * vec2(0.09, 0.31) + seed), cpNo(k * vec2(0.27, 0.08) + seed + 9.0)) - 0.5) * 1.5 * cpT.w, i = floor(q), g = q - i - 0.5; float h = cpH(i + seed), e = cpNo(k * vec2(7.0, 4.0) + h * 9.0);
          vec3 n = textureLod(cpMap, cpUv(i + 0.5), 0.0).rgb; float d = dot(g * vec2(0.95, 1.1), g * vec2(0.95, 1.1)) * 4.0;
          tuft = (1.14 - 0.46 * d * cpT.w) * (0.86 + 0.28 * h) * (0.80 + 0.40 * e); c = mix(c, n, near); cpBump.xz = (g * 1.1 + (vec2(e, cpH(i + 3.0)) - 0.5) * 0.7) * near * 0.55 * cpT.w; tuft = mix(1.0, tuft, near);
        }
        // wool is never one colour: speckles a centimetre wide, clouds a hand wide, and no two carpets quite alike
        { float A = cpNo(vCp * 95.0 + seed * 3.0), B = cpNo(vCp * vec2(31.0, 47.0) + seed), C = cpNo(vCp * vec2(3.1, 4.3) + seed * 1.7); c *= 1.0 + ((A - 0.5) * 0.30 * (1.0 - smoothstep(0.35, 1.0, F * mm * 0.095)) + (B - 0.5) * 0.17 * (1.0 - smoothstep(0.35, 1.0, F * mm * 0.045)) + (C - 0.5) * 0.26) * cpT.w; float t = vCl.z - 0.5; c *= vec3(1.0 + t * 0.22, 1.0 + t * 0.26, 1.0 + t * 0.36); }
        // the dye: bands of rows from different dyeings, streaks along a row (hand-dyed wool), nearly none on a machine's
        float rows = cpNo(vec2(3.0 + seed, k.y / 9.0)) * 0.5 + cpNo(vec2(9.0 + seed, k.y / 41.0)) * 0.5, streak = cpNo(vec2(k.x / 46.0 + seed, floor(k.y / 1.6) * 0.71)); c *= mix(vec3(1.0), mix(vec3(0.74, 0.62, 0.74), vec3(1.26, 1.42, 1.14), smoothstep(0.15, 0.85, rows)), min(1.0, cpT.y)); c *= 1.0 + cpT.y * ( (streak - 0.5) * 0.62 * (1.0 - smoothstep(0.6, 2.4, fw.y)));
        // which way the pile lies: by the weave, and by hands, feet and brooms in patches
        vec2 w = vCw.xz; float a = smoothstep(0.25, 0.75, cpNo(w * vec2(1.9, 2.7) + seed + (cpNo(w * 4.7) - 0.5) * 1.1)), b = smoothstep(0.2, 0.8, cpNo(w * vec2(7.3, 5.1) + 5.0)), s = cpNo(w * vec2(17.0, 13.0)); float lay = dot(normalize(V.xz + 1e-4), vCl.xy) * 0.75 + (a - 0.5) * 1.0 + (b - 0.5) * 0.7 + (s - 0.5) * 0.28 * (1.0 - smoothstep(0.02, 0.10, F * mm * 0.001 * 8.0));
        float low = 1.0 - up, gl = cpT.x * lay * (0.24 + 0.26 * low); float lum = dot(c, vec3(0.30, 0.59, 0.11));
        // wear
        float wr = 0.0;${paths.length ? ` for (int i = 0; i < ${paths.length}; i++) { vec2 A = cpP[i].xy, D = cpP[i].zw - A; float t = clamp(dot(w - A, D) / max(dot(D, D), 1e-4), 0.0, 1.0); wr = max(wr, exp(-pow(length(w - A - D * t) / 0.42, 2.0))); }` : ''} wr = clamp((wr * 0.9 + 0.5 * smoothstep(0.45, 0.9, cpNo(w * 0.7 + 3.0))) * (0.55 + 0.9 * cpNo(w * 9.0)), 0.0, 1.0) * cpT.z;
        c = mix(c, vec3(lum) * vec3(1.06, 1.0, 0.92) * 1.06 + 0.012, 0.42 * wr); tuft = mix(tuft, 1.0, wr * 0.5);
        c *= (1.0 + gl) * tuft; c = mix(c, vec3(lum), clamp(gl * 0.5, 0.0, 0.25)); c += cpG * (0.018 + lum * 0.16) * pow(low, 3.0) * (0.6 + 0.5 * lay);                       // light caught in the ends of the pile
        // the bound edge, softened by what a pixel covers, so that a joint stays one calm line from afar
        vec2 o = max(-p, p - cpS), ow = fw / cpN * cpS + 1e-5, oc = clamp(o / ow + 0.5, 0.0, 1.0); float edge = max(oc.x, oc.y); if (edge > 0.0) { float out1 = max(max(o.x, o.y), 0.0), al = o.x > o.y ? p.y : p.x, F2 = length(vec2(dFdx(al), dFdy(al))), r = abs(fract((al + out1 * 0.35) / 0.0042) - 0.5) * 2.0, v = 1.0 - smoothstep(0.0006, 0.0021, F2), fo = cpNo(vec2(al * 3.0 + seed, out1 * 130.0 + cpNo(vec2(al * 5.0, seed)) * 3.0));
          vec3 e = mix(cpB, cpB2, smoothstep(0.35, 0.65, cpNo(vec2(al * 31.0, 2.0)))) * (0.75 + 0.9 * fo * fo) * (0.84 + 0.32 * cpNo(vec2(al * 90.0, out1 * 400.0))) * mix(1.0, 0.62 + 0.62 * r, v) * (1.0 + 0.5 * gl) + vec3(0.10, 0.10, 0.09) * smoothstep(0.93, 0.985, cpNo(vec2(al * 26.0 + seed, out1 * 210.0))) * (1.0 - smoothstep(0.0012, 0.004, F2)); if (cpW > 0.0) { float ln = clamp(1.0 - abs(out1 - cpW + 0.0045) / max(0.0016, F2 * 0.7), 0.0, 1.0) * min(1.0, 0.0032 / max(F2, 1e-4)) * (0.35 + 0.65 * smoothstep(0.35, 0.6, cpNo(vec2(al * 9.0 + seed, 3.0)))); e = mix(e, vec3(0.42, 0.40, 0.36), ln * 0.7); }       // the tape's pale edge, seen where two meet
          c = mix(c, e, edge); cpBump.xz *= 1.0 - 0.7 * edge; }
        c = c * 0.95 + vec3(0.023, 0.020, 0.019);                                                 // loose fibres stand over everything and catch white light: wool is never quite black nor quite pure in colour
        c *= mix(1.0, 0.5, vCh);                                                                  // the shade under its edge
        diffuseColor.rgb = c;
      }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 b = vec3(cpBump.x, 0.0, cpBump.z), g = vec3(cpNo(vCw.xz * 21.0) - 0.5, 0.0, cpNo(vCw.xz * 21.0 + 40.0) - 0.5) * 0.10; normal = normalize(normal + (viewMatrix * vec4(b + g, 0.0)).xyz); }`);
  };
  m.customProgramCacheKey = () => `${key()}-carpet${paths.length}`; m.userData.carpet = U; return m;
}
