// What the land is made of, painted per pixel from where it lies: meadow on the Lar plain, thinning pasture dotted with
// cushion plants on the hills, bands of broken rock along the slopes, the pale eroded bluffs over the Delichai, the
// folded limestone of the western ranges, the volcano's purple-brown scree and old lava, snow lying in its gullies,
// yellow sulphur at the crater; the roads and paths; the rivers and the Lar reservoir.
import { MeshStandardMaterial, Vector3, Color } from 'three';
import { FRAME } from './data/dem.js';
import { LAND_GLSL, CRATER } from './heights.js';
import { U, addUniforms, hazeFrag } from './shade.js';

export function landMaterial(H, shadows, tex, N) {
  const m = new MeshStandardMaterial({ roughness: 1, metalness: 0 });
  m.userData.eye = { value: new Vector3() };
  const own = { uEye: m.userData.eye, uDetail: { value: tex.detail }, uDetailN: { value: tex.normal }, uSkyHi: U.uSkyHi, uSkyLo: U.uSkyLo, uSunCol: U.uSunCol, uSnow: U.uSnow };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); Object.assign(sh.uniforms, H.uniforms, shadows.uniforms, own);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aTile; varying vec3 vW; uniform vec3 uEye; ${LAND_GLSL}`)
      .replace('#include <begin_vertex>', `
        vec2 gp = aTile.xy + position.xz * aTile.z; float gd = length(vec3(gp.x - uEye.x, uEye.y, gp.y - uEye.z)), mo = clamp((gd / aTile.w - 0.84) / 0.15, 0.0, 1.0);
        vec2 gi = position.xz * ${N}.0, od = fract(gi * 0.5) * 2.0; gp -= od * aTile.z / ${N}.0 * mo;   // glide onto the next size's grid
        vec3 transformed = vec3(gp.x, landH(gp), gp.y); vW = transformed;`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('#include <common>', /* glsl */`#include <common>
      varying vec3 vW; uniform sampler2D uDetail, uDetailN, uNF, uNC, uNN, uShF, uShC, uWN, uWC, uRN, uRC, uKC; uniform float uNs, uTime, uSnow; uniform vec3 uSunDir, uSkyHi, uSkyLo, uSunCol, uEye;
      ${LAND_GLSL}
      vec4 nT(sampler2D t, vec4 b, vec2 s, vec2 p) { vec4 v = texture2D(t, (p - b.xy) / s); return uNs > 0.5 ? v * 2.0 - 1.0 : v; }
      // the distance to the nearest line (rivers, roads) in a square's map: metres; .y its half width, .z its kind (-1 none)
      vec3 lineAt(sampler2D t, vec4 b, vec2 p) {
        vec2 q = (p - b.xy) / b.z - 0.5, f = fract(q); ivec2 i = ivec2(floor(q)); vec3 r = vec3(0.0, 0.0, -1.0); float w = 0.0, d = 0.0;
        for (int k = 0; k < 4; k++) { ivec2 o = ivec2(k & 1, k >> 1); vec4 c = texelFetch(t, clamp(i + o, ivec2(0), textureSize(t, 0) - 1), 0); float a = (o.x == 1 ? f.x : 1.0 - f.x) * (o.y == 1 ? f.y : 1.0 - f.y);
          d += a * (c.a > 0.0 ? (c.r * 65280.0 + c.g * 255.0) / 65535.0 * 48.0 : 48.0); if (c.a > 0.0) { r.y = max(r.y, c.b * 24.0); r.z = floor(c.a * 8.0 + 0.5) - 1.0; } }
        r.x = d; return r;
      }
      vec3 lin(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }`)
      .replace('#include <color_fragment>', /* glsl */`
        vec2 P = vW.xz; vec2 lw = landW(P); float alt = vW.y + ${FRAME.alt}.0, dist = length(vW - cameraPosition);
        vec4 nr = lw.x >= 1.0 ? nT(uNN, uBN, uSN, P) : mix(lw.y > 0.0 ? nT(uNC, uBC, uSC, P) : vec4(0.0), nT(uNF, uBF, uSF, P), 1.0 - lw.y);
        if (lw.x > 0.0 && lw.x < 1.0) nr = mix(nr, nT(uNN, uBN, uSN, P), lw.x);
        vec3 Nw = vec3(nr.x, sqrt(max(0.0, 1.0 - dot(nr.xy, nr.xy))), nr.y); float slope = length(nr.xy) / max(Nw.y, 0.05);
        vec4 wide = lw.y > 0.5 ? nT(uNC, uBC, uSC, P) : nr;       // how hollow the ground lies at the mountain's scale
        vec4 d1 = texture2D(uDetail, P / 4.7), d2 = texture2D(uDetail, P / 31.0 + 0.3), d3 = texture2D(uDetail, P.yx / 210.0 + 0.7), d4 = texture2D(uDetail, P / 1700.0 + 0.1), d5 = texture2D(uDetail, P.yx / 640.0 + 0.4);
        float nearK = 1.0 - smoothstep(30.0, 160.0, dist);
        float sd = distance(P, vec2(${FRAME.summit[0]}.0, ${FRAME.summit[1]}.0)), volc = 1.0 - smoothstep(6200.0, 8000.0, sd + (d4.a - 0.5) * 2600.0);
        float limestone = (1.0 - volc) * smoothstep(-900.0, -2300.0, P.x + (d4.r - 0.5) * 800.0);
        // ---- plants: from the plain's fresh green to thin yellowing pasture; none on steep or high ground
        float dryness = clamp((alt - 2560.0) / 900.0 + (d3.a - 0.5) * 0.9 + (d5.r - 0.5) * 0.7 + nr.w * -0.25, 0.0, 1.0);
        vec3 green = mix(lin(88.0, 94.0, 50.0), lin(112.0, 110.0, 66.0), d2.a), pasture = mix(lin(112.0, 106.0, 68.0), lin(134.0, 121.0, 84.0), d5.a);
        vec3 col = mix(green, pasture, dryness);
        col *= 0.72 + 0.56 * mix(d2.r, d1.r, 0.5 * nearK + 0.25);
        { float ye = texture2D(uDetail, P / 118.0 + 0.41).a, y2 = texture2D(uDetail, P.yx / 23.0 + 0.13).r;   // drifts of buttercups (yellowAt below: the same, for planting)
          col = mix(col, lin(196.0, 172.0, 34.0), smoothstep(0.54, 0.7, ye) * smoothstep(0.35, 0.7, y2) * (1.0 - smoothstep(0.0, 0.2, slope)) * (1.0 - smoothstep(2520.0, 2600.0, alt)) * 0.5 * smoothstep(20.0, 60.0, dist)); }
        // soil showing between the plants, and the dark dots of thorny cushions over the hills
        vec3 soil = mix(lin(142.0, 122.0, 98.0), lin(160.0, 138.0, 112.0), d2.r);
        float bare = smoothstep(0.52, 0.8, d2.r * 0.45 + d3.r * 0.4 + d1.r * 0.15 + slope * 0.35 + dryness * 0.16 - 0.08); col = mix(col, soil, bare * 0.72);
        float hill = smoothstep(0.08, 0.25, slope); col *= 1.0 - (0.25 + 0.75 * hill) * 0.55 * max(smoothstep(0.3, 0.7, texture2D(uDetail, P / 95.0 + 0.2).b), 0.8 * smoothstep(0.3, 0.7, texture2D(uDetail, P.yx / 190.0 + 0.6).b)) * smoothstep(50.0, 120.0, dist) * (1.0 - smoothstep(1500.0, 4000.0, dist));
        col *= 1.0 - hill * 0.3 * smoothstep(0.55, 0.7, d3.r);
        float cover = 1.0 - smoothstep(0.5, 0.95, slope + (d3.r - 0.5) * 0.4 + (d2.r - 0.5) * 0.3 - max(0.0, wide.z) * 0.2);
        cover *= 1.0 - smoothstep(3050.0, 3750.0, alt + (d5.r - 0.5) * 700.0 - wide.w * 260.0);
        // ---- rock: beds and lava flows make rough bands along the slopes
        float bed = texture2D(uDetail, vec2(d4.a * 1.5 + (P.x + P.y) / 2300.0, (vW.y + d3.a * 26.0) / 150.0)).r, bed2 = texture2D(uDetail, vec2((P.x - P.y) / 700.0, (vW.y + d2.a * 7.0) / 34.0)).r;
        vec3 rockV = mix(lin(96.0, 80.0, 76.0), lin(128.0, 108.0, 98.0), d3.r); rockV = mix(rockV, lin(80.0, 72.0, 74.0), smoothstep(0.42, 0.66, d5.a) * 0.8); rockV = mix(rockV, lin(142.0, 112.0, 92.0), smoothstep(0.55, 0.75, d4.r) * 0.45);
        vec3 rockL = mix(lin(128.0, 108.0, 92.0), lin(172.0, 146.0, 124.0), bed); rockL = mix(rockL, lin(148.0, 118.0, 98.0), d3.a * 0.6);
        vec3 rock = mix(mix(lin(124.0, 104.0, 88.0), lin(160.0, 138.0, 116.0), bed), rockV, volc); rock = mix(rock, rockL, limestone);
        rock *= 0.7 + 0.35 * bed2 + 0.3 * mix(d2.r, d1.r, 0.6 * nearK);
        col = mix(rock, col, cover);
        float crag = smoothstep(0.6, 0.72, bed * 0.6 + d3.r * 0.35 + d5.r * 0.2) * smoothstep(0.16, 0.36, slope) * (1.0 - smoothstep(3300.0, 3600.0, alt)) * (1.0 - volc * 0.6);
        col = mix(col, rock * (0.62 + 0.75 * smoothstep(0.35, 0.65, d2.r)), crag * 0.8);
        // the bluffs over the Delichai: pale pinkish earth, gullied, half overgrown
        float bluff = (1.0 - smoothstep(2585.0, 2650.0, alt + (d3.r - 0.5) * 90.0)) * smoothstep(0.17, 0.34, slope + (d5.r - 0.5) * 0.22) * (1.0 - limestone) * step(-6000.0, P.y);
        float swathe = smoothstep(0.4, 0.62, d5.a * 0.6 + d3.a * 0.45 + nr.w * 0.12 + (slope - 0.4) * 0.5);
        col = mix(col, mix(lin(142.0, 118.0, 100.0), lin(182.0, 156.0, 134.0), bed2 * 0.6 + d2.r * 0.4) * (0.72 + 0.5 * d2.r), bluff * swathe * (0.55 + 0.45 * smoothstep(0.35, 0.6, d2.a)));
        // underfoot: crumbs of earth, gravel and small stones
        if (dist < 40.0) { float cl = 1.0 - smoothstep(10.0, 40.0, dist), open_ = max(1.0 - cover, bare * 0.7); vec4 e0 = texture2D(uDetail, P / 1.3), e1 = texture2D(uDetail, P.yx / 0.47 + 0.3);
          float peb = smoothstep(0.25, 0.6, e0.b) + 0.7 * smoothstep(0.3, 0.6, e1.b); col *= mix(1.0, 0.62 + 0.5 * e0.r + 0.3 * e1.r, cl); col = mix(col, col * 1.0 + rock * 0.55, min(1.0, peb) * cl * (0.25 + 0.75 * open_)); }
        // hollows gather earth and shade, ribs are pale
        col *= 1.0 - 0.28 * clamp(wide.z, -0.7, 1.0) * (1.0 - nearK); col *= 1.0 - 0.18 * clamp(nr.z, -1.0, 1.0);
        // ---- the crater and the fumaroles under it: yellow and white with sulphur
        vec2 cv = P - vec2(${CRATER.x}.0, ${CRATER.z}.0); float cr = length(cv) / ${CRATER.r}.0, su = 1.0 - smoothstep(1.0, 1.9, cr + (d3.r - 0.5) * 1.1);
        vec3 ash = mix(lin(150.0, 143.0, 128.0), lin(188.0, 182.0, 164.0), d3.r) * (0.8 + 0.4 * d2.r); ash = mix(ash, lin(182.0, 180.0, 132.0), smoothstep(0.56, 0.8, d2.a * 0.6 + d3.a * 0.4) * 0.55);
        ash = mix(ash, rockV * (0.8 + 0.5 * d2.r), smoothstep(0.6, 1.0, slope)); col = mix(col, ash, su);
        // ---- roads, tracks and footpaths
        vec3 rd = lw.x > 0.5 ? lineAt(uRN, uBN, P) : lw.y > 0.5 ? lineAt(uRC, uBC, P) : vec3(48.0, 0.0, -1.0);
        if (rd.z >= 0.0) { float e = max(0.25, fwidth(rd.x)), on = 1.0 - smoothstep(rd.y - e + (d1.r - 0.5) * 1.2, rd.y + e + (d1.r - 0.5) * 1.2, rd.x); on *= rd.z > 2.5 ? 0.7 : 1.0;
          col = mix(col, rd.z < 1.5 ? lin(104.0, 100.0, 96.0) : soil * 1.12 * (0.86 + 0.28 * d1.r), on * clamp(rd.y * 2.2 / max(e, 0.3), 0.0, 1.0)); }
        // ---- snow: whole above, then only in the gullies and lee hollows, its last tongues far down them
        float rough_ = 1.0; vec4 sW = wide;
        float line_ = (alt - uSnow) / 780.0 + sW.z * 1.5 + sW.w * 0.9 + (d3.a - 0.5) * 0.5 + (d5.r - 0.5) * 0.7 + (Nw.z < 0.0 ? 0.25 * -Nw.z : 0.0) - 0.45 * smoothstep(0.75, 1.3, slope) + (cr < 2.0 ? su * (4.2 * (1.0 - smoothstep(0.82, 1.0, cr + (d3.r - 0.5) * 0.25)) * smoothstep(-0.55, -0.15, dot(cv / ${CRATER.r}.0, vec2(0.75, -0.66)) + (d2.r - 0.5) * 0.2) - 1.8) : 0.0) ;
        float sf = 0.045 + fwidth(line_) * 0.6, snow = smoothstep(0.5 - sf, 0.5 + sf, line_ + (d2.r - 0.5) * 0.16 + (d1.r - 0.5) * 0.1 * nearK) * step(3300.0, alt);
        vec3 snowC = lin(236.0, 238.0, 242.0) * (0.9 + 0.1 * d3.r); snowC = mix(snowC, lin(206.0, 196.0, 186.0), 0.35 * smoothstep(0.75, 0.5, line_));   // the old edge is grey with dust
        col = mix(col, snowC, snow); rough_ = mix(1.0, 0.75, snow);
        // ---- the rivers and the reservoir
        vec3 wt = lw.x > 0.5 ? lineAt(uWN, uBN, P) : lw.y > 0.5 ? lineAt(uWC, uBC, P) : vec3(48.0, 0.0, -1.0);
        float lakeK = lw.y > 0.5 ? smoothstep(0.4, 0.6, texture2D(uKC, (P - uBC.xy) / uSC).a) : 0.0, wob = (d1.a - 0.5) * 2.4 * min(1.0, wt.y / 3.0) + (d2.r - 0.5) * 1.6 * step(2.0, wt.y);
        float inW = wt.y - wt.x + wob, ew = max(0.3, fwidth(wt.x)), water = wt.z >= 0.0 ? smoothstep(-ew, ew, inW) * min(1.0, wt.y / ew) : 0.0;
        if (wt.z >= 0.0 && wt.y > 2.0) {   // the gravel beside it, sorted by the floods, in tongues
          float gr = smoothstep(-9.0, -1.0, inW + (d2.a - 0.5) * 16.0 - 2.0); vec3 gv = mix(lin(138.0, 130.0, 118.0), lin(172.0, 164.0, 150.0), d1.r) * (0.75 + 0.5 * d1.b); col = mix(col, gv, gr * 0.85);
        } else if (wt.z >= 0.0) col = mix(col, lin(70.0, 98.0, 34.0) * (0.75 + 0.5 * d1.r), (1.0 - smoothstep(0.0, 5.0, wt.x - wt.y)) * 0.7 * cover * (1.0 - snow));   // a stream's green edge
        float deep = max(lakeK, smoothstep(0.2, 3.5, inW) * 0.75); water = max(water, lakeK);
        vec3 bedC = mix(lin(120.0, 112.0, 92.0) * (0.55 + 0.7 * d1.r), lin(36.0, 62.0, 64.0), deep); col = mix(col, bedC, water); rough_ = mix(rough_, 0.35, water);
        { float l = dot(col, vec3(0.3, 0.55, 0.15)); col = mix(col, vec3(l) * vec3(0.86, 0.94, 1.1), 0.5 * uNight * (1.0 - snow)); }
        diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough_;')
      .replace('#include <normal_fragment_begin>', /* glsl */`float faceDirection = 1.0;
        vec3 dn = (texture2D(uDetailN, P / 4.7).xyz * 2.0 - 1.0) * 0.5 * nearK + (texture2D(uDetailN, P / 31.0 + 0.3).xyz * 2.0 - 1.0) * 0.55 * (1.0 - smoothstep(300.0, 1500.0, dist)) + (texture2D(uDetailN, P / 260.0).xyz * 2.0 - 1.0) * 0.5 * smoothstep(0.2, 0.5, slope);
        dn *= (1.0 - 0.7 * snow) * (1.0 - water) * mix(0.55, 1.0, smoothstep(0.1, 0.4, slope));
        vec3 Wn = normalize(Nw + vec3(dn.x, 0.0, dn.y));
        vec2 rp = vec2(texture2D(uDetailN, P / 6.0 + uTime * vec2(0.05, 0.03)).x, texture2D(uDetailN, P.yx / 4.1 - uTime * vec2(0.04, 0.06)).y) - 0.5;
        Wn = normalize(mix(Wn, vec3(rp.x, 1.0 / mix(0.9, 0.12, smoothstep(30.0, 260.0, dist)), rp.y), water * 0.95));
        vec3 normal = normalize((viewMatrix * vec4(Wn, 0.0)).xyz); vec3 nonPerturbedNormal = normal;`)
      .replace('#include <emissivemap_fragment>', /* glsl */`#include <emissivemap_fragment>
        float fres = 0.0; if (water > 0.0) { vec3 vv = normalize(vW - cameraPosition), rr = reflect(vv, Wn); rr.y = abs(rr.y); fres = 0.03 + 0.97 * pow(1.0 - max(0.0, -dot(vv, Wn)), 5.0);
          float white = (1.0 - lakeK) * smoothstep(0.66, 0.84, texture2D(uDetail, P / 5.0 + uTime * vec2(0.02, 0.05)).r * 0.6 + d2.r * 0.55) * 0.35;   // riffles
          diffuseColor.rgb *= 1.0 - fres * water; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.7), white * water * (1.0 - uNight * 0.6));
          totalEmissiveRadiance += water * fres * mix(uSkyLo, uSkyHi, smoothstep(0.0, 0.3, rr.y + 0.1)); }`)
      // the sun reaches only what its shadow map leaves lit; hollows see less sky
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        { vec2 su2 = (P - uBC.xy) / uSC; float sC = texture2D(uShC, su2).r, sF = texture2D(uShF, (P - uBF.xy) / uSF).r, lit = mix(sF, sC, lw.y); lit = smoothstep(0.15, 0.85, lit);
          reflectedLight.directDiffuse *= lit; reflectedLight.directSpecular *= lit * (0.1 + 0.9 * water); }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        reflectedLight.indirectDiffuse *= clamp(1.0 - 0.45 * max(0.0, wide.w) - 0.25 * max(0.0, nr.z), 0.35, 1.1);`);
  };
  const paint = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => { paint(sh); sh.fragmentShader = sh.fragmentShader.replace('clamp(hz, 0.0, 0.92)', 'clamp(hz, 0.0, 0.92)); gl_FragColor.rgb = mix(uSkyLo, gl_FragColor.rgb, smoothstep(200.0, 9000.0, insetOf(uBF, uSF, vW.xz))'); };   // the data ends in the haze
  m.customProgramCacheKey = () => 'damavand-land' + N;
  return m;
}

// the drifts of buttercups as the shader sees them (the same texture, the same places), 0..1
export function yellowAt(tex) {
  const D = tex.detail.image.data, S = tex.detail.image.width, at = (u, v, c) => D[((Math.floor((v - Math.floor(v)) * S) % S) * S + Math.floor((u - Math.floor(u)) * S) % S) * 4 + c] / 255;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return (x, z) => sm(0.54, 0.7, at(x / 118 + 0.41, z / 118 + 0.41, 3)) * sm(0.35, 0.7, at(z / 23 + 0.13, x / 23 + 0.13, 0));
}
