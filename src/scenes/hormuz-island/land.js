// The ground of the whole island, drawn as a quadtree of tiles: fine (a quarter metre) round the eye, coarser with
// distance, made as they are needed from terrain.js (heights) and geology.js (colours). The material works out the rest per
// pixel: grain, grit, clods and joints, salt crusts with ragged edges, thin beds on the steep faces, the beach with its
// black iron sand and shingle, the wet band and the swash that runs up and back (by night with the sea's sparkle).
import { BufferGeometry, BufferAttribute, Mesh, MeshStandardMaterial, Color, Vector3, Group, Sphere } from 'three';
import { smooth } from './noise.js';
import { makeTerrain } from './terrain.js';
import { makeGeology } from './geology.js';
import { detailTextures } from './textures.js';

export const meta = {
  id: 'hormuz-island/land', name: { fa: 'زمین جزیره', en: 'The island\'s ground: rock, soil and sand' }, kind: 'terrain', place: 'hormuz-island', made: 'code',
  size: { w: 320, d: 320, h: 48 }, sources: ['places/hormuz-island/NOTES.md#terrain', 'places/hormuz-island/NOTES.md#ground', 'src/scenes/hormuz-island/gen/make-island.py'], budget: { tris: 120000 },
};
// on its own (the part viewer): the 320 m of the red beach round the opening view
export function build() {
  const land = makeLand(makeTerrain(), makeGeology(), landMaterial(detailTextures()));
  land.patch(320, -190, -320); return land.group;
}

export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uGlow: { value: 0 },
  uHaze: { value: new Color() }, uHazeK: { value: 0.0011 }, uSunDir: { value: new Vector3(0, 1, 0) }, uSunCol: { value: new Color() },
};

export function landMaterial(tex) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aGeo; attribute vec4 aMat; varying vec4 vGeo; varying vec4 vMat; varying vec3 vW; varying vec3 vN; varying float vDist;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vColor.rgb *= vColor.rgb;   // stored as square roots, for finer steps in the darks
        vGeo = aGeo; vMat = aMat; vW = position; vN = normal; vDist = length(position - cameraPosition);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uDetail; uniform sampler2D uDetailN;
        uniform vec3 uHaze; uniform float uHazeK; uniform float uNight; uniform float uTime; uniform float uGlow; uniform vec3 uSunDir; uniform vec3 uSunCol;
        varying vec4 vGeo; varying vec4 vMat; varying vec3 vW; varying vec3 vN; varying float vDist;
        vec3 gBio; float gWet; float gFilm; vec3 gBump; float gGlint;
        // where the swash reaches (inland distance, m) at this spot along the shore and this moment: the waves come
        // every ~7 s, run up a few metres and slide back; each part of the shore is a little out of step
        float swash(float s, float t) {
          float ph = t * 0.88 - s * 0.045 + texture2D(uDetail, vec2(s * 0.004, 0.31)).a * 6.0;
          float w = 0.5 + 0.5 * sin(ph);
          float big = 0.6 + 0.6 * texture2D(uDetail, vec2(s * 0.002 + floor(ph / 6.2832) * 0.137, 0.71)).a;
          return 0.3 + 3.2 * big * w * w;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 wn = normalize(vN); vec2 wp = vW.xz;
        float d = vGeo.x, bw = vGeo.y, gu = vGeo.z, road = vGeo.w, salt = vMat.x, rock = vMat.y, scrub = vMat.z, beach = vMat.w;
        float near = 1.0 - smoothstep(6.0, 45.0, vDist), mid = 1.0 - smoothstep(60.0, 420.0, vDist), far = 1.0 - smoothstep(300.0, 1600.0, vDist);
        gBio = vec3(0.0); gWet = 0.0; gFilm = 0.0; gGlint = 0.0; gBump = vec3(0.0);
        vec3 c = diffuseColor.rgb;
        // the ground plane or, on a steep face, the face's own plane, so nothing is drawn out down the cliffs: one or the
        // other at each point, along a wandering line, so every texture is read once
        vec4 tL = texture2D(uDetail, wp * 0.017 + 0.13);
        vec2 sideUV = abs(wn.x) > abs(wn.z) ? vW.zy : vW.xy;
        vec2 gx0 = dFdx(wp), gy0 = dFdy(wp), gx1 = dFdx(sideUV), gy1 = dFdy(sideUV);
        float wy = step(0.64, wn.y + (tL.r - 0.5) * 0.35); vec2 P = mix(sideUV, wp, wy), gx = mix(gx1, gx0, wy), gy = mix(gy1, gy0, wy);
        #define BI(sc, off) textureGrad(uDetail, P * sc + off, gx * sc, gy * sc)
        #define BN(sc, off) (textureGrad(uDetailN, P * sc + off, gx * sc, gy * sc).xyz * 2.0 - 1.0)
        vec4 tA = BI(0.11, 0.0), tB = BI(0.42, 0.3), tC = vec4(0.5), tP = vec4(0.0), tG = vec4(0.0), tH = vec4(0.0); vec3 b3 = vec3(0.0);
        if (beach < 0.99 && vDist < 420.0) { tC = BI(1.7, 0.7); tG = BI(0.9, 0.61); }
        if (beach < 0.99 && vDist < 45.0) { tP = BI(3.3, 0.19); tH = BI(1.9, 0.33); b3 = BN(4.1, 0.17); }
        float land = 1.0 - beach;
        if (land > 0.01) {
          vec3 r = c; r = mix(vec3(dot(r, vec3(0.3, 0.55, 0.15))), r, 0.86);
          // soil and weathered rock: broad drifts, blotches, grain
          r *= 0.8 + 0.22 * tL.a + 0.2 * tA.a + 0.2 * (tB.r - 0.5) * mid + 0.18 * (tC.r - 0.5) * near;
          float hue = smoothstep(0.35, 0.7, tA.a * 0.55 + tL.r * 0.45);
          r = mix(r, r * vec3(0.82, 0.8, 0.88), hue * 0.55 * rock);                         // purple-grey rock among the soil
          r = mix(r, r * vec3(1.16, 0.98, 0.86), smoothstep(0.55, 0.8, tA.g) * 0.4);          // rustier washes
          // thin beds on the steeper faces: buff, gypsum white, dark maroon, dipping gently and wavering
          float bandK = smoothstep(0.86, 0.6, wn.y) * rock * far;
          if (bandK > 0.01) {
            float lay = vW.y * 0.3 + vW.z * 0.02 + vW.x * 0.03 + (tA.a - 0.5) * 0.5;
            vec4 bb = texture2D(uDetail, vec2(lay * 0.07, 0.21 + vW.z * 0.0005));
            r = mix(r, r * 1.3 + vec3(0.03), smoothstep(0.6, 0.72, bb.r) * 0.6 * bandK);
            r = mix(r, r * 0.62, smoothstep(0.42, 0.3, bb.a) * 0.7 * bandK);
          }
          // gullies: darker floors, a pale runnel of salt down the deep ones
          r *= 1.0 - 0.22 * smoothstep(0.3, 1.2, gu);
          // the dusty bloom of salt over the maroon, in drifts and flecks (x62), and the crusts themselves: broad, ragged
          float fl = tC.g * 0.5 + tB.b * 0.2 + tA.g * 0.45;
          r = mix(r, vec3(0.63, 0.5, 0.47), smoothstep(0.52, 0.78, fl) * 0.42 * smoothstep(0.02, 0.2, salt) * mid);
          float cf = salt + ((tA.a - 0.5) * 0.7 + (tL.a - 0.5) * 0.9 + (tB.r - 0.5) * 0.28 * mid) * smoothstep(0.0, 0.2, salt) + gu * 0.1 * salt;
          float crust = smoothstep(0.56, 0.64, cf);
          r *= 1.0 - 0.25 * smoothstep(0.44, 0.56, cf) * (1.0 - crust) * mid;
          vec3 cr = mix(vec3(0.72, 0.68, 0.61), vec3(0.84, 0.82, 0.78), tA.r) * (0.82 + 0.16 * tB.g + 0.12 * (tC.r - 0.5));
          r = mix(r, cr, crust * 0.92);
          // grit and pebbles: dark iron grit in the pits, pale flecks (n18)
          float pit = smoothstep(0.55, 0.72, tP.b) * near * (1.0 - crust);
          r = mix(r, r * 0.5, pit * 0.55);
          r = mix(r, vec3(0.66, 0.55, 0.5), smoothstep(0.72, 0.8, tP.g) * near * 0.4);
          float st1 = smoothstep(0.4, 0.62, tG.b) * mid, st2 = smoothstep(0.45, 0.65, tH.b) * near;
          vec3 sc1 = mix(vec3(0.2, 0.13, 0.12), vec3(0.58, 0.42, 0.37), smoothstep(0.42, 0.58, tH.a)), sc2 = mix(vec3(0.17, 0.12, 0.11), vec3(0.62, 0.48, 0.43), smoothstep(0.45, 0.55, tG.a));
          r = mix(r, sc1, st1 * 0.6 * (1.0 - crust) * (1.0 - 0.8 * road)); r = mix(r, sc2, st2 * 0.55 * (1.0 - crust));
          gGlint = pit * 0.5 + smoothstep(0.62, 0.72, tP.r) * 0.35 * near;
          // scrub on the plains: dry tufts, olive-brown, from a little way off (near ones are plants of their own)
          float tuft = smoothstep(0.55, 0.7, tB.b * 0.5 + tA.g * 0.5 + (scrub - 0.5) * 0.3);
          r = mix(r, vec3(0.2, 0.19, 0.11), tuft * scrub * 0.6 * (1.0 - crust));
          // relief of clods, blocks and runnels, and the shade held in the hollows
          vec3 b1 = vec3(0.0), b2 = vec3(0.0); if (vDist < 420.0) { b1 = BN(0.23, 0.41); b2 = BN(0.9, 0.5); }
          float rough = (0.45 + 0.75 * rock) * (1.0 - 0.5 * crust) * (1.0 - 0.75 * road);
          gBump = vec3(b1.xy * 0.7 * mid + b2.xy * (0.55 * mid + 0.35 * near) + b3.xy * 0.34 * near, 0.0) * rough;
          r *= 1.0 - rough * (0.2 * smoothstep(0.25, 0.8, length(b2.xy)) * mid + 0.13 * smoothstep(0.25, 0.8, length(b3.xy)) * near + 0.2 * smoothstep(0.3, 0.8, length(b1.xy)) * mid);
          c = r;
        }
        if (beach > 0.01) {
          vec4 dC = vec4(0.5), dD = vec4(0.5); if (vDist < 160.0) { dC = textureGrad(uDetail, wp * 1.1 + 0.11, gx0 * 1.1, gy0 * 1.1); dD = textureGrad(uDetail, wp * 4.0 + 0.53, gx0 * 4.0, gy0 * 4.0); }
          vec3 b = diffuseColor.rgb * (0.9 + 0.14 * tL.a + 0.08 * (tA.r - 0.5) * mid) * mix(1.0, 0.92 + 0.16 * dC.r, near);
          float sp = smoothstep(0.55, 0.85, dC.b) * near;
          b = mix(b, mix(vec3(0.62, 0.55, 0.5), vec3(0.17, 0.13, 0.12), step(0.5, dD.g)), sp * 0.45);
          // black iron sand, sorted by wind and water into long drifts along the shore (x62, x39)
          float ln = texture2D(uDetail, vec2(d * 0.05 + tL.a * 0.5, vW.z * 0.006)).g, dr = texture2D(uDetail, vec2(d * 0.02 + 0.3, vW.z * 0.0035 + 0.6)).a;
          float blk = smoothstep(0.5, 0.72, ln * 0.45 + dr * 0.6 + (tA.r - 0.5) * 0.22) * smoothstep(7.0, 11.0, d);
          blk = max(blk, smoothstep(5.0, 0.0, abs(d - bw + 3.0 + (tA.r - 0.5) * 5.0)) * 0.8);     // the grey gravel at the slope's foot
          b = mix(b, vec3(0.2, 0.165, 0.155) * (0.8 + 0.5 * dC.r), blk * 0.62);
          gGlint = max(gGlint, blk * 0.8 + sp * 0.4);
          float redK = smoothstep(260.0, 60.0, vW.z) * smoothstep(-1150.0, -620.0, vW.z) * smoothstep(-60.0, 0.0, vW.x);   // only here the soil stains the water
          float s = -vW.z, sh = 0.0;
          if (d < 15.0) {
          float t = uTime, sw = swash(s, t), reach = 0.3 + 4.0 * (0.6 + 0.6 * texture2D(uDetail, vec2(s * 0.002, 0.71)).a);
          gWet = smoothstep(reach + 1.2, reach - 0.6, d + (tA.r - 0.5) * 0.8);
          gFilm = smoothstep(sw + 0.05, sw - 0.25, d + (tA.r - 0.5) * 0.4);
          b = mix(b, b * mix(vec3(0.5, 0.47, 0.45), vec3(0.55, 0.36, 0.33), redK), gWet);
          // the shingle: dark cobbles and grit along the top of the swash, wide by the rocks, thinning ahead
          sh = smoothstep(0.6, 1.4, d) * (1.0 - smoothstep(8.0, 11.5, d + (tL.r - 0.5) * 5.0));
          b = mix(b, mix(vec3(0.15, 0.115, 0.1), vec3(0.3, 0.21, 0.17), dC.r * dD.r * 2.0), sh * 0.9 * (0.65 + 0.35 * tA.a));
          gGlint += sh * 0.6;
          vec3 film = mix(mix(vec3(0.26, 0.27, 0.24), vec3(0.42, 0.17, 0.11), redK), vec3(0.32, 0.34, 0.36), smoothstep(0.0, -1.0, d) * 0.4);
          b = mix(b, film * mix(1.0, 0.4, uNight), gFilm * (0.45 + 0.35 * smoothstep(sw, 0.0, d)));
          float edge = smoothstep(0.35, 0.0, abs(d - sw + 0.12)) * gFilm;
          float lace = smoothstep(0.55, 0.75, texture2D(uDetail, wp * 0.6 + vec2(t * 0.02, 0.0)).r) * smoothstep(sw - 1.5, sw, d) * gFilm;
          b = mix(b, vec3(0.88, 0.8, 0.77), clamp(edge * 0.75 + lace * 0.25, 0.0, 1.0) * (1.0 - 0.8 * uGlow));
          // by night the sea sparkle: the leading edge of each swash a broken blue line as it runs up, a glow in the
          // film behind it, then sparks stranded in the wet sand as the water drains back, fading out
          if (uGlow > 0.001 && d < 9.0) {
            float ph = t * 0.88 - s * 0.045 + texture2D(uDetail, vec2(s * 0.004, 0.31)).a * 6.0;
            float wave = floor((ph - 1.5708) / 6.2832), tS = (ph - 1.5708 - wave * 6.2832) / 0.88;
            float up = smoothstep(-0.1, 0.5, cos(ph));
            float pat = smoothstep(0.35, 0.75, texture2D(uDetail, vec2(s * 0.06 + wave * 0.31, wave * 0.17)).g)
              * (0.25 + smoothstep(0.35, 0.75, texture2D(uDetail, wp * vec2(2.5, 1.2) + wave * 0.41).r));
            float lineL = smoothstep(0.22, 0.0, abs(d - sw + 0.08)) * gFilm * (0.4 + 1.2 * up);
            float laceL = smoothstep(0.5, 0.72, texture2D(uDetail, wp * vec2(0.9, 0.5) + wave * 0.13).r) * gFilm * smoothstep(sw - 2.5, sw, d);
            vec2 cl2 = floor(wp * 22.0);
            float hc = fract(sin(dot(cl2, vec2(127.1, 311.7)) + wave * 7.7) * 43758.5);
            float strand = step(0.93, hc) * smoothstep(0.4, 0.1, length(fract(wp * 22.0) - 0.5)) * gWet * (1.0 - gFilm)
              * smoothstep(sw + 2.0, sw + 0.1, d) * exp(-max(0.0, tS - 3.5) / 1.4) * (0.6 + 0.4 * sin(t * 9.0 + hc * 40.0));
            lineL *= mix(0.04, 1.0, smoothstep(0.45, 0.62, texture2D(uDetail, vec2(s * 0.045 + wave * 0.53, 0.13 + wave * 0.29)).b + 0.35 * texture2D(uDetail, vec2(s * 0.2, wave * 0.37)).r));
            float gl = ((lineL * 1.3 + laceL * 0.55 * (0.4 + up)) * pat * 1.9 + strand * 1.3) * (0.5 + 1.0 * exp(-max(0.0, tS - 0.6) / 1.2));
            gBio = mix(vec3(0.03, 0.3, 1.0), vec3(0.16, 0.62, 1.0), clamp(gl * 0.45 - 0.2, 0.0, 1.0)) * gl * 2.6 * uGlow;
            gBio += vec3(0.02, 0.09, 0.22) * uGlow * gWet * (0.25 + 0.75 * exp(-tS / 1.5)) * smoothstep(sw + 3.0, sw, d) * 0.6;
          }
          }
          // footprints: trails of walkers along the strand; a ball and toes, a narrower arch, a round heel (x44)
          vec2 pg = vec2(0.0); float pr = 0.0;
          if (vDist < 40.0 && d > 7.0 && beach > 0.9) for (int k = 0; k < 3; k++) {
            float fk = float(k), st = 0.72 + 0.06 * fk, i = floor(s / st), side = mod(i, 2.0) * 2.0 - 1.0, hh = fract(sin(i * 12.9898 + fk * 7.1) * 43758.5);
            float sc = (i + 0.5) * st + (fract(hh * 5.3) - 0.5) * 0.12, dc = 13.0 + fk * 5.5 + 1.6 * sin(sc * 0.045 + fk * 2.0) + 0.7 * sin(sc * 0.13 + fk) + side * (0.12 + 0.05 * fract(hh * 9.1));
            float ang = side * (0.12 + 0.18 * fract(hh * 3.7)) + 0.1 * sin(sc * 0.3); vec2 q0 = vec2(d - dc, s - sc);
            q0 = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q0;
            float r0 = min(min(length(vec2(q0.x / 0.052, (q0.y - 0.06) / 0.075)), length(vec2(q0.x / 0.04, (q0.y + 0.085) / 0.045)) * 1.05), length(vec2((q0.x - side * 0.012) / 0.03, q0.y / 0.1)) * 1.25);
            float sf = 0.25 + 0.6 * fract(hh * 17.3), dp = (0.35 + 0.65 * fract(hh * 23.1)) * step(0.3, hh), p1 = (1.0 - smoothstep(1.0 - sf, 1.0, r0)) * dp, rm = smoothstep(0.95, 1.1, r0) * (1.0 - smoothstep(1.1, 1.1 + sf * 1.2, r0)) * dp;
            pr += p1 - rm * 0.35; pg += q0 / 0.08 * (p1 * 0.9 - rm * 0.5) * 0.4;
          }
          b *= 1.0 - 0.2 * max(pr, 0.0) + 0.07 * max(-pr, 0.0);
          vec3 s1 = texture2D(uDetailN, wp * 0.15).xyz * 2.0 - 1.0, s2 = texture2D(uDetailN, wp * 1.1 + 0.11).xyz * 2.0 - 1.0;
          vec3 sB = vec3(s1.xy * 0.12 * mid + s2.xy * (0.22 + 0.6 * sh) * near, 0.0); sB.xy += pg * 1.6; sB *= 1.0 - 0.85 * gFilm;
          c = mix(c, b, beach); gBump = mix(gBump, sB, beach); gWet *= beach; gFilm *= beach; gBio *= beach;
        }
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum) * vec3(0.98, 0.97, 1.0), 0.65 * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.7, gWet);
        roughnessFactor = mix(roughnessFactor, mix(0.5, 0.75, uGlow), gFilm);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 Nw = normalize(vN);
          vec3 fl_ = vec3(gBump.x, 0.0, gBump.y), wl_ = abs(Nw.x) > abs(Nw.z) ? vec3(0.0, gBump.y, gBump.x) : vec3(gBump.x, gBump.y, 0.0);
          Nw = normalize(Nw + mix(wl_, fl_, wy) * 0.85);
          normal = normalize((viewMatrix * vec4(Nw, 0.0)).xyz);
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // glints: iron sand and mica catch the sun (or the moon) in sparks that come and go as the eye moves
        {
          vec3 vv = normalize(cameraPosition - vW);
          if (gGlint > 0.05 && vDist < 30.0) {
            vec2 cell = floor(vW.xz * 60.0); float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
            vec3 fn = normalize(vec3(fract(h * 7.13) - 0.5, 1.2, fract(h * 3.71) - 0.5));
            float sp = pow(max(0.0, dot(fn, normalize(uSunDir + vv))), 600.0) * step(0.82, h) * gGlint * (1.0 - smoothstep(4.0, 30.0, vDist));
            reflectedLight.directSpecular += uSunCol * sp * smoothstep(0.32, 0.12, length(fract(vW.xz * 60.0) - 0.5)) * 3.0 * (1.0 - gFilm);
          }
          // the wet sand and the film of the swash mirror the sky, and by night carry a sheen of moonlight
          float wf = max(gWet * 0.6, gFilm), fr = 0.04 + 0.96 * pow(1.0 - max(0.0, vv.y), 5.0); vec3 rv = vec3(-vv.x, vv.y, -vv.z);
          float ms = pow(max(0.0, dot(normalize(rv), normalize(uSunDir * vec3(1.0, 0.25, 1.0)))), 6.0);
          reflectedLight.indirectSpecular += (uHaze * fr * 0.25 * (1.0 - uNight) + uHaze * fr * 0.08 + uSunCol * ms * mix(0.0, 0.5, uNight) * (1.0 - 0.6 * uGlow)) * wf;
          totalEmissiveRadiance += gBio * (1.0 - smoothstep(150.0, 450.0, vDist));
        }`)
      .replace('#include <fog_fragment>', `
        #ifdef USE_FOG
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, clamp(1.0 - exp(-uHazeK * vFogDepth), 0.0, 0.92));
        #endif`);
  };
  m.customProgramCacheKey = () => 'hormuz-land4';
  return m;
}

// ---- the tiles
const Q = 40, W = Q + 1, ROOT = 10240, MIN = 10, FINE = 2.0;   // quads a side; the root's and the smallest tile's side, m; how eagerly to split
let INDEX = null;
function index() {   // the grid and a skirt round it, shared by every tile
  if (INDEX) return INDEX; const a = [], S = W * W;
  for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const p = j * W + i, q = p + 1, r = p + W, s = r + 1; a.push(p, r, q, q, r, s); }
  const edge = []; for (let i = 0; i < Q; i++) edge.push(i); for (let j = 0; j < Q; j++) edge.push(j * W + Q); for (let i = Q; i > 0; i--) edge.push(Q * W + i); for (let j = Q; j > 0; j--) edge.push(j * W);
  for (let k = 0; k < edge.length; k++) { const p = edge[k], q = edge[(k + 1) % edge.length], u = S + k, v = S + (k + 1) % edge.length; a.push(p, q, u, q, v, u); }
  INDEX = { idx: new BufferAttribute(new Uint16Array(a), 1), edge }; return INDEX;
}
const c = new Color(), mt = [0, 0, 0, 0];
const X0 = -9000, Z0 = -5600;   // the root tile's corner (x south, z west): the island lies inside it

export function makeLand(K, paint, mat) {
  const group = new Group(), cache = new Map(), o = {};
  const { idx, edge } = index(), M = W + 2, H = new Float32Array(M * M);
  function make(size, x0, z0) {
    const st = size / Q, V = W * W + edge.length, res = st * 0.9;
    const pos = new Float32Array(V * 3), nor = new Int8Array(V * 4), col = new Uint8Array(V * 4), geo = new Float32Array(V * 4), ma = new Uint8Array(V * 4), O = new Array(W * W);
    let lo = 1e9, hi = -1e9, wet = true;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      const y = H[j * M + i] = K.land(x0 + (i - 1) * st, z0 + (j - 1) * st, o, res);
      if (i > 0 && j > 0 && i <= W && j <= W) { const k = (j - 1) * W + i - 1; O[k] = { ...o }; if (y < lo) lo = y; if (y > hi) hi = y; if (y > -1.5) wet = false; }
    }
    if (wet) return null;   // open sea
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i, h = (j + 1) * M + i + 1, y = H[h];
      const dx = (H[h - 1] - H[h + 1]) / (2 * st), dz = (H[h - M] - H[h + M]) / (2 * st), l = 1 / Math.hypot(dx, 1, dz);
      pos[k * 3] = i * st; pos[k * 3 + 1] = y; pos[k * 3 + 2] = j * st;
      nor[k * 4] = dx * l * 127; nor[k * 4 + 1] = l * 127; nor[k * 4 + 2] = dz * l * 127;
      const q = O[k]; paint(q, y, l, c, mt);
      col[k * 4] = Math.min(1, c.r) ** 0.5 * 255; col[k * 4 + 1] = Math.min(1, c.g) ** 0.5 * 255; col[k * 4 + 2] = Math.min(1, c.b) ** 0.5 * 255; col[k * 4 + 3] = 255;
      geo[k * 4] = q.d; geo[k * 4 + 1] = q.bw; geo[k * 4 + 2] = q.gully; geo[k * 4 + 3] = q.road ? smooth(0.8, -0.3, q.rd) : 0;
      for (let a = 0; a < 4; a++) ma[k * 4 + a] = Math.max(0, Math.min(1, mt[a])) * 255;
    }
    edge.forEach((p, i) => { const k = W * W + i; for (let a = 0; a < 3; a++) pos[k * 3 + a] = pos[p * 3 + a]; pos[k * 3 + 1] -= 0.3 + size * 0.05; for (const [A] of [[nor], [col], [geo], [ma]]) for (let a = 0; a < 4; a++) A[k * 4 + a] = A[p * 4 + a]; });
    for (let k = 0; k < V; k++) { pos[k * 3] += x0; pos[k * 3 + 2] += z0; }
    const g = new BufferGeometry(); g.setIndex(idx);
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(nor, 4, true)); g.setAttribute('color', new BufferAttribute(col, 4, true));
    g.setAttribute('aGeo', new BufferAttribute(geo, 4)); g.setAttribute('aMat', new BufferAttribute(ma, 4, true));
    g.boundingSphere = new Sphere(new Vector3(x0 + size / 2, (lo + hi) / 2, z0 + size / 2), Math.hypot(size * 0.71, (hi - lo) / 2 + 1));
    const mesh = new Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.visible = false; group.add(mesh);
    return mesh;
  }
  const get = (size, i, j) => { const key = `${size}:${i}:${j}`; let t = cache.get(key); if (!t) cache.set(key, t = { m: undefined, used: 0, size, i, j }); return t; };
  let tick = 0, queue = [], shown = [];
  // choose the tiles for an eye at (x, y, z); view: only tiles within this cone [yaw, half angle] (the set view needs no others)
  function choose(x, y, z, view) {
    tick++; queue = []; const pick = [];
    const visit = (size, i, j) => {
      const x0 = X0 + i * size, z0 = Z0 + j * size, cx = x0 + size / 2, cz = z0 + size / 2, r = size * 0.71;
      if (cx + r < -7760 || cx - r > 900 || cz - r > 4400 || cz + r < -4300) return true;             // beyond the island
      const D = Math.hypot(Math.max(0, Math.abs(x - cx) - size / 2), Math.max(0, Math.abs(z - cz) - size / 2), Math.max(0, y - 30));
      if (view && D > 0) { const L = Math.hypot(cx - x, cz - z), a = Math.atan2(cx - x, z - cz) - view[0]; if (L > r && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > view[1] + Math.asin(r / L)) return true; }
      const t = get(size, i, j); t.used = tick;
      const split = size > MIN && (size > 1280 || D < size * (view ? FINE : 1.9));
      if (split) {
        const n0 = pick.length; let ok = true;
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) ok = visit(size / 2, i * 2 + a, j * 2 + b) && ok;
        if (ok) return true;
        if (t.m) { pick.length = n0; pick.push(t); return true; }     // not all children ready: the parent stands in
        return size > 1280 ? true : (queue.push([D / size, t]), false);
      }
      if (t.m === undefined) { queue.push([D / size, t]); return false; }
      if (t.m) pick.push(t); return true;
    };
    visit(ROOT, 0, 0);
    for (const t of shown) t.m.visible = false; shown = pick; for (const t of pick) t.m.visible = true;
    queue.sort((a, b) => a[0] - b[0]);
    return queue.length;
  }
  const build = (n) => { let k = 0; while (k < n && queue.length) { const t = queue.shift()[1]; if (t.m === undefined) { t.m = make(t.size, X0 + t.i * t.size, Z0 + t.j * t.size); k++; } } return k; };
  function prune(max = 420) { if (cache.size < max * 2) return; for (const [k, t] of cache) if (!t.m && t.used < tick - 2) cache.delete(k); const L = [...cache.entries()].filter(([, t]) => t.m && !t.m.visible).sort((a, b) => a[1].used - b[1].used); let n = L.length - max; for (const [k, t] of L) { if (n-- <= 0) break; group.remove(t.m); t.m.geometry.dispose(); cache.delete(k); } }
  function patch(size, x0, z0) { const k = 4, q = size / k; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const m = make(q, x0 + i * q, z0 + j * q); if (m) m.visible = true; } }
  return { group, patch, choose, build, prune, get pending() { return queue.length; }, stats: () => ({ shown: shown.length, cached: cache.size, tris: shown.length * idx.count / 3 }) };
}
