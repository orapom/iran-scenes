// The ground of the Khuzestan plain at Dur-Untash: stony, crusted clay, buff and brown, with pebbles and brick crumbs, rain
// runnels, green shoots in the hollows (photo r51), and what people made on it: the trodden path from the car park today, the
// paved ways and trampled yards of the old city. Ways and paths are painted once into a mask over the holy city, from the
// west courts to the royal quarter.
import { FLOOR } from './basin.js';
import { MeshStandardMaterial, CanvasTexture, NoColorSpace, LinearMipmapLinearFilter } from 'three';
import { addUniforms, HEAD, hazeFrag } from './shade.js';
import { textures } from './masonry-material.js';
import { crackTexture } from './textures.js';
import { WAYS, TRACK, RING, TEMENOS, SITES, TEMENOS_GATES, RING_GATES, OUTER_GATES } from './plan.js';
import { GRASS } from './grass.js';
import { doorPaths } from './door-paths.js';
import { PALACES } from './palaces.js';
import { siteFrame } from './temples.js';
import { place } from './footing.js';

export const meta = { id: 'chogha-zanbil/ground', name: { fa: 'خاک دشت', en: 'The ground of the plain' }, kind: 'material', place: 'chogha-zanbil', made: 'code', sources: ['NOTES.md#terrain'] };

const HALF = 500, S = 2048, CX = 240, CZ = -150;
function mask(era) {   // R trodden earth, G paving, B brick rubble about ruins
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / (2 * HALF);
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
  const line = (P, w, col, blur = 0, close) => { g.filter = blur ? `blur(${blur}px)` : 'none'; g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); const q = P.map(([x, z]) => [(x - CX + HALF) * k, (z - CZ + HALF) * k]), n = q.length; g.moveTo(...q[0]); if (close || n < 3 || !blur) q.forEach((v) => g.lineTo(...v)); else { for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); g.lineTo(...q[n - 1]); } if (close) g.closePath(); g.stroke(); };
  g.filter = 'blur(9px)'; g.fillStyle = era === 'today' ? '#a00000' : '#480000'; g.beginPath(); FLOOR.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x - CX + HALF) * k, (z - CZ + HALF) * k)); g.fill();   // the pale silt of the basin
  if (era === 'today') {
    // the trodden paths of the photograph from the mound (w36): from the sunken court north to the gap by the ravine, and a fork
    line([[-70, -95], [-40, -120], [-8, -150], [12, -182], [26, -206], [34, -240]], 4.2, '#900000', 2); line([[12, -182], [24, -160], [50, -140], [72, -108], [84, -80]], 3.2, '#800000', 2); line([[26, -206], [70, -196], [130, -178]], 2, '#600000', 2); line([[-200, -70], [-120, -96], [-70, -95]], 2.6, '#600000', 3);
    line(TRACK, 5.2, '#0000d8', 1.2);   // (gravelled: photo r28)
    line([[112, 62], [140, 120], [170, 172]], 2, '#600000', 2); line([[165, -150], [150, -60], [112, 0], [96, 24]], 2.6, '#700000', 3); line([[-82, 105], [-40, 92], [12, 88]], 2, '#600000', 2);
    line(TEMENOS, 16, '#000070', 8, true); line(RING, 7, '#000040', 4);
    for (const s of ['east', 'hishmitik', 'royalTemple', 'west']) { const [x, z] = SITES[s].at; g.filter = 'blur(12px)'; g.fillStyle = '#000060'; g.fillRect((x - CX + HALF - 6) * k, (z - CZ + HALF - 6) * k, 50 * k, 40 * k); }
  } else {
    for (const w of WAYS) { line(w.line, w.w + 7, '#700000', 6); line(w.line, w.w, '#00ff00', 0.6); }
    line(TEMENOS, 26, '#400000', 12, true); line(RING, 22, '#700000', 8); line([[90, 23.5], [118, 60], [90, 120], [30, 150], [10, 185]], 8, '#500000', 6);
    for (const z of [116, 131, 147]) line([[38, z], [80, z + 2], [z > 140 ? 110 : 122, z]], 24, '#8c0000', 9);   // the camp's ground
    for (const x of [44, 66, 88, 110]) line([[x, 98], [x + 6, 128], [x - 4, 160]], 5, '#500000', 4); line(TEMENOS, 120, '#160000', 30, true);
    for (const { at: [x, z] } of [...TEMENOS_GATES, ...RING_GATES, ...OUTER_GATES]) line([[x - 3, z - 3], [x + 3, z + 3]], 22, '#8c0000', 9);   // worn bare before every gate
    // bare, trodden ground about the palaces and the temples, thinning out into the grass (inferred)
    for (const [id, plan] of PALACES) { const f = siteFrame(id); for (const [a, b, d, e] of plan.outer) line([[a, b], [d, b], [d, e], [a, e]].map(([x, z]) => place(f, x, z)), 12, '#3c0000', 11, true); }
    for (const w of WAYS) line(w.line, w.w + 16, '#260000', 14);
    for (const P of doorPaths()) { line(P, 2.4, '#900000', 2.5); line(P, 7, '#300000', 7); }
  }
  const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.flipY = false; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

export function groundMaterial({ era = 'today' } = {}) {
  const T = textures(), mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  const u = { uD: { value: T.detail }, uDN: { value: T.normal }, uCk: { value: crackTexture(512, 14) }, uMask: { value: mask(era) }, uOld: { value: era === 'today' ? 0 : 1 } };
  mat.onBeforeCompile = (sh) => {
    addUniforms(sh, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n attribute float aBank; varying float vBank; varying vec3 vW; varying vec3 vG;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vW = (modelMatrix * vec4(transformed, 1.0)).xyz; vG = objectNormal; vBank = aBank;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        ${HEAD}
        uniform sampler2D uD, uDN, uCk, uMask; uniform float uOld; varying float vBank; varying vec3 vW; varying vec3 vG; float gNear, gStone, gPave; vec2 gPb; ${GRASS}
        // loose stones, one at most in each cell of s metres: (how much, slope x, slope z, tone); the shade round its foot comes back in sh
        vec4 pebble(vec2 p, float s, float dens, inout float sh) {
          vec2 q = p / s, i = floor(q), f = fract(q) - 0.5; float w = fwidth(q.x) + fwidth(q.y), h = hash12(i + s * 91.0); float vis = 1.0 - smoothstep(0.25, 0.8, w); if (h >= dens || dens <= 0.0 || vis <= 0.0) return vec4(0.0);
          float h2 = hash12(i.yx + 7.3), h3 = hash12(i + 31.7), a = h3 * 6.28, r = mix(0.13, 0.33, h2 * h2); vec2 o = (vec2(h3, hash12(i.yx + 53.1)) - 0.5) * (0.9 - 2.0 * r), d = f - o; vec2 e = vec2(cos(a) * d.x + sin(a) * d.y, cos(a) * d.y - sin(a) * d.x) * vec2(1.0, 1.35 + 0.5 * h2);
          float ang = atan(e.y, e.x), l = length(e) / (r * (1.0 + 0.13 * sin(ang * 3.0 + a * 5.0) + 0.08 * sin(ang * 5.0 + a))), m = (1.0 - smoothstep(1.0 - min(0.5, 0.12 + 2.0 * w), 1.0, l)) * vis;
          sh = max(sh, (1.0 - smoothstep(0.8, 1.55, l)) * vis * (1.0 - m)); return vec4(m, normalize(d + 1e-5) * l * l * 0.9 * m, h2 * 0.4 + 0.6 * h / dens); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 p = vW.xz; float dist = length(vW - cameraPosition), near = 1.0 - smoothstep(30.0, 150.0, dist), close = 1.0 - smoothstep(5.0, 34.0, dist); gNear = near;
        vec4 A = texture2D(uD, p * 0.0093), A2 = texture2D(uD, p * 0.031 + 0.4), B = texture2D(uD, p * 0.09 + 0.37), C = texture2D(uD, p * 0.55), D = texture2D(uD, p * 2.1 + 0.11), F = texture2D(uD, p * 0.0017 + 0.2);
        vec2 mp = p - vec2(${CX.toFixed(1)}, ${CZ.toFixed(1)}); vec4 mk = max(abs(mp.x), abs(mp.y)) < ${(HALF - 2).toFixed(1)} ? texture2D(uMask, mp / ${(2 * HALF).toFixed(1)} + 0.5) : vec4(0.0);
        vec4 A3 = texture2D(uD, p * 0.0041 + 0.6), E = texture2D(uD, p * 0.0231 + vec2(0.13, 0.77)); vec3 soil = mix(vec3(0.30, 0.20, 0.13), vec3(0.455, 0.335, 0.235), smoothstep(0.2, 0.8, A.a * 0.35 + A2.a * 0.2 + A3.r * 0.25 + E.r * 0.2));
        soil = mix(soil, vec3(0.335, 0.205, 0.13), smoothstep(0.46, 0.80, A3.a * 0.45 + A2.r * 0.25 + B.a * 0.3) * 0.5);           // redder, stonier stretches
        soil = mix(soil, vec3(0.52, 0.40, 0.29), smoothstep(0.55, 0.8, F.a) * 0.4);
        soil *= 0.80 + 0.40 * B.r; soil *= mix(1.0, 0.84 + 0.32 * C.r, near); { float cl2 = 1.0 - smoothstep(3.0, 16.0, dist); soil *= mix(1.0, 0.86 + 0.28 * D.r, close); soil *= mix(1.0, 0.74 + 0.52 * texture2D(uD, p.yx * 6.7 + 0.2).r, cl2); }
        float steep = smoothstep(0.96, 0.80, normalize(vG).y); soil = mix(soil, vec3(0.47, 0.355, 0.255) * (0.75 + 0.5 * B.g), steep * 0.6); soil *= 1.0 - 0.30 * smoothstep(0.90, 0.70, normalize(vG).y);   // the ravines' sides are damp and darker
        float bare = smoothstep(-60.0, 60.0, p.x + p.y) * (1.0 - smoothstep(230.0, 330.0, length(p))), city = uOld * (1.0 - smoothstep(220.0, 300.0, length(p - vec2(-5.0, -8.0))));   // south and east of the ziggurat hardly anything grows (r27, r41, f70); in the old city the ground is trodden (inferred)
        soil *= mix(vec3(1.0), vec3(1.03, 0.965, 0.90) * (0.74 + 0.52 * texture2D(uD, p * 0.27 + 0.6).r), bare * (1.0 - uOld) * near);
        // pebbles and crumbs of brick, thicker in some stretches
        float st = 0.35 * bare * (1.0 - uOld) + smoothstep(0.45, 0.7, A2.r * 0.6 + B.a * 0.5) * 0.75 + 0.25 + mk.b; gStone = st;
        float pb = smoothstep(0.50, 0.85, C.b) * st, gr = smoothstep(0.45, 0.85, D.b) * st;
        soil = mix(soil, mix(vec3(0.27, 0.19, 0.135), vec3(0.46, 0.30, 0.20), D.r), clamp(pb, 0.0, 1.0) * 0.5 * near);
        soil = mix(soil, vec3(0.52, 0.30, 0.20) * (0.7 + 0.6 * C.r), clamp(gr * 0.6 + mk.b * 0.35 * B.r, 0.0, 1.0) * close);
        float rg = texture2D(uD, vec2(p.x * 0.03 + B.g * 0.06, p.y * 0.17 + A2.r * 0.12)).g, run = (1.0 - smoothstep(0.008, 0.04, abs(rg - 0.5))) * smoothstep(0.42, 0.6, A.r) * near; soil *= 1.0 - run * 0.25;
        vec4 ck = texture2D(uCk, p * 0.29 + (vec2(B.r, A2.a) - 0.5) * 0.3); float crust = smoothstep(0.50, 0.68, A2.a) * near * (1.0 - clamp(st - 0.4, 0.0, 1.0));
        soil *= 1.0 - ck.r * crust * 0.45; soil *= 1.0 + (ck.g - 0.5) * crust * 0.16;
        // green: shoots in the damp hollows
        soil = mix(soil, mix(vec3(0.47, 0.36, 0.265), vec3(0.60, 0.47, 0.35), C.r) * (0.85 + 0.3 * B.r), clamp(vBank * 1.3 - 0.15 + (B.a - 0.5) * 0.5, 0.0, 1.0) * step(0.02, vBank) * 0.8); gStone += vBank * 0.6;
        float gn = smoothstep(0.60, 0.80, A2.r * 0.55 + F.r * 0.3 + B.r * 0.25) * (1.0 - mk.r) * mix(0.6, 0.7, uOld) * (1.0 - 0.8 * max(bare, city));
        soil = mix(soil, vec3(0.20, 0.235, 0.085) * (0.6 + 0.8 * C.r), gn * 0.5 * smoothstep(0.35, 0.62, C.a * 0.5 + D.a * 0.5));
        soil = mix(soil, vec3(0.31, 0.27, 0.165), smoothstep(400.0, 2600.0, dist) * 0.45);
        // spring grass: long yellow drifts gone dry, green where water stands (photo w36), none of it on the bare pale crust
        vec2 dp = vec2(p.x * 0.88 + p.y * 0.47, p.y * 0.88 - p.x * 0.47) + (vec2(A2.r, A2.a) - 0.5) * 26.0; vec4 Dr = texture2D(uD, dp * vec2(0.0048, 0.0085)), Dp = texture2D(uD, p * 0.0026 + 0.15);   // long drifts, and broad stretches with more or less of it
        float veg = Dr.a * 0.36 + A.a * 0.14 + A2.a * 0.2 + E.a * 0.12 + Dp.r * 0.18, tx = mix(0.55, smoothstep(0.25, 0.7, C.a * 0.35 + C.r * 0.25 + D.b * 0.4), near), keep = (1.0 - 0.75 * vBank) * (1.0 - mk.r) * (1.0 - smoothstep(0.992, 0.93, normalize(vG).y)) * (1.0 - mk.g) * (1.0 - 0.8 * max(bare, city)) * mix(1.0, 0.75, uOld);
        soil = mix(soil, vec3(0.50, 0.42, 0.335) * (0.86 + 0.28 * B.r), smoothstep(0.57, 0.33, veg) * 0.5);
        soil = mix(soil, vec3(0.50, 0.375, 0.155) * (0.70 + 0.5 * C.r), smoothstep(0.42, 0.66, veg) * keep * (0.42 + 0.5 * tx) * 0.62);
        soil = mix(soil, vec3(0.165, 0.215, 0.07) * (0.65 + 0.7 * C.r), smoothstep(0.55, 0.76, veg + (B.a - 0.5) * 0.2) * 0.6 * keep * (0.4 + 0.45 * tx));
        if (keep > 0.02) { float md = meadow(p) + (B.r - 0.5) * 0.7 + (A2.r - 0.5) * 0.5 + (C.r - 0.5) * 0.35 + (texture2D(uD, p * 0.019 + 0.3).a - 0.5) * 1.5 + (texture2D(uD, p * 0.057 + 0.6).r - 0.5) * 0.9; soil = mix(soil, vec3(0.50, 0.39, 0.175) * (0.7 + 0.5 * C.r), smoothstep(0.05, 0.62, md) * keep * 0.72);
          soil = mix(soil, mix(vec3(0.15, 0.175, 0.06), vec3(0.34, 0.295, 0.135), clamp(0.6 * B.a + 1.6 * (texture2D(uD, p * 0.033).g - 0.35), 0.0, 1.0)) * (0.6 + 0.75 * C.r), smoothstep(0.50, 1.05, md) * keep * (0.58 + 0.3 * tx)); }
        // stones and crumbs lying on it (r50, w36)
        gPb = vec2(0.0); if (dist < 45.0) { float sh = 0.0, few = (1.0 - 0.75 * mk.r) * (1.0 - mk.g), dn = mix(0.25, 1.0, smoothstep(0.35, 0.65, A2.r * 0.6 + B.a * 0.4)) * few; dn *= 1.0 + 1.3 * (1.0 - uOld) * smoothstep(210.0, 120.0, length(p));
          vec4 s1 = pebble(p, 0.05, 0.62 * dn, sh), s2 = pebble(p * mat2(0.8, 0.6, -0.6, 0.8), 0.13, 0.42 * dn, sh), s3 = pebble(p * mat2(0.6, -0.8, 0.8, 0.6), 0.38, 0.16 * dn, sh); s2.yz = s2.yz * mat2(0.8, -0.6, 0.6, 0.8); s3.yz = s3.yz * mat2(0.6, 0.8, -0.8, 0.6);
          vec4 S = s3.x > 0.3 ? s3 : s2.x > 0.3 ? s2 : s1; soil *= 1.0 - 0.42 * sh; vec3 sc = mix(vec3(0.33, 0.25, 0.185), vec3(0.60, 0.49, 0.375), S.w); sc = mix(sc, vec3(0.50, 0.28, 0.185), step(mix(0.46, 0.80, uOld), fract(S.w * 7.3)) * 0.8);
          soil = mix(soil, sc * (0.82 + 0.36 * D.r), S.x * 0.92); gPb = S.yz; }
        // trodden ways: paler and smooth
        float tr = clamp(mk.r * 1.5 + (B.r - 0.5) * 0.4 * mk.r, 0.0, 1.0); soil = mix(soil, vec3(0.58, 0.455, 0.335) * (0.86 + 0.2 * B.r) * (0.9 + 0.2 * D.r), tr * 0.9); gStone *= 1.0 - tr;
        // the visitors' way: grey gravel, spilling over its ragged edges
        { float gv = smoothstep(0.42, 0.66, mk.b + (B.r - 0.5) * 0.35 + (C.b - 0.3) * 0.12); vec4 K1 = texture2D(uD, p * 3.7), K2 = texture2D(uD, p.yx * 2.3 + 0.3); float chip = mix(0.5, max(K1.b, K2.b * 0.9), close); soil = mix(soil, mix(vec3(0.47, 0.375, 0.285), vec3(0.80, 0.665, 0.525), chip * 0.8 + 0.25 * K2.r) * (0.9 + 0.2 * A2.r), gv * (0.72 + 0.28 * chip)); gStone = mix(gStone, -0.3, gv); { float m1 = texture2D(uD, p * 1.35 + 0.2).r, m2 = texture2D(uD, p.yx * 0.62).b, m3 = texture2D(uD, p * 0.11 + 0.5).a; soil *= 1.0 + gv * ((m1 - 0.5) * 0.75 + (m2 - 0.4) * 0.45 + (m3 - 0.5) * 0.35); }
          if (gv > 0.02 && dist < 40.0) { float sg = 0.0; vec4 g1 = pebble(p * mat2(0.92, 0.39, -0.39, 0.92), 0.035, 0.94, sg), g2 = pebble(p * mat2(0.5, 0.866, -0.866, 0.5), 0.075, 0.62, sg), g3 = pebble(p * mat2(0.2, 0.98, -0.98, 0.2), 0.15, 0.4, sg), Sg = g3.x > 0.3 ? g3 : g2.x > 0.3 ? g2 : g1;   // broken stone, grey, buff and brown, lying close (r28)
            soil *= 1.0 - 0.45 * sg * gv; vec3 st = mix(vec3(0.42, 0.35, 0.28), vec3(0.80, 0.69, 0.57), fract(Sg.w * 5.7)); st = mix(st, vec3(0.50, 0.34, 0.24), step(0.86, fract(Sg.w * 11.3)) * 0.7); soil = mix(soil, st, Sg.x * gv * 0.9); gPb = mix(gPb, Sg.yz, gv); } }
        gPave = 0.0;
        if (mk.g > 0.05) { vec2 q = p / 0.38, fr = abs(fract(q) - 0.5); float w = fwidth(q.x) + fwidth(q.y), j = (1.0 - smoothstep(0.02, 0.05 + w, 0.5 - max(fr.x, fr.y))) * (1.0 - smoothstep(0.3, 1.0, w));
          vec3 b = mix(vec3(0.50, 0.32, 0.205), vec3(0.64, 0.45, 0.31), hash12(floor(q))) * (0.8 + 0.4 * B.r); b = mix(b, vec3(0.42, 0.30, 0.21), j * 0.7); b = mix(b, soil, 0.25 + 0.4 * smoothstep(0.5, 0.7, B.a));
          gPave = smoothstep(0.45, 0.55, mk.g + (C.r - 0.5) * 0.2); soil = mix(soil, b, gPave); }
        diffuseColor.rgb = soil;`)
      .replace('#include <emissivemap_fragment>', `
        if (uNight > 0.01) { float bx = max(max(abs(vW.x), abs(vW.z)) - 52.0, 0.0); totalEmissiveRadiance += diffuseColor.rgb * uNight * (vec3(0.055, 0.046, 0.040) + vec3(0.85, 0.46, 0.20) * mix(0.24, 0.52, uOld) * exp(-bx * 0.028)); }`)
      .replace('#include <normal_fragment_maps>', `
        { vec3 a = texture2D(uDN, p * 0.55).xyz * 2.0 - 1.0, b = texture2D(uDN, p * 2.1 + 0.11).xyz * 2.0 - 1.0, c2 = texture2D(uDN, p * 0.12).xyz * 2.0 - 1.0; vec2 n2 = (a.xy * 0.15 * gNear + b.xy * 0.26 * close + c2.xy * 0.2 + (texture2D(uDN, p.yx * 1.13 + 0.37).yx * 2.0 - 1.0) * 0.12 * gNear + (texture2D(uDN, p * 6.7 + 0.2).xy * 2.0 - 1.0) * 0.3 * (1.0 - smoothstep(3.0, 16.0, dist))) * (0.55 + 0.6 * gStone) * (1.0 - 0.7 * gPave) * (1.0 - smoothstep(60.0, 400.0, dist) * 0.8);
          vec3 wn = normalize(normalize(vG) + vec3(n2.x + gPb.x, 0.0, n2.y + gPb.y)); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader);
  };
  mat.customProgramCacheKey = () => 'cz-ground-21';
  return mat;
}
export function build() { return groundMaterial({ era: 'today' }); }
