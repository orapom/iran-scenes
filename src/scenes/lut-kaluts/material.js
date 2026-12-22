// The one material of the land and the castles, worked out per pixel from the world position (no UVs, so walls do not
// stretch): finely bedded clay-silt walls with hairline cracks and thin pale salt seams; the crumbly pebbled crust on
// ramps and tops; dark grey-brown sand on the floors, combed into ripples, with firm pale silt showing through between
// the drifts; white salt crusts; wheel tracks. Colours from the photos n03, n05, n28, n30, c21, w5.
// aMat: x clay-silt (0 = sand floor), y ledges on land / the top on castles, z salt, w how recessed (castle walls)
import { MeshLambertMaterial, Color } from 'three';
import { detailTextures, crackTexture } from './textures.js';

export const meta = {
  id: 'lut-kaluts/material', name: { fa: 'سیلت و ماسهٔ لوت', en: 'Lut silt and sand' }, kind: 'material', place: 'lut-kaluts', made: 'code',
  size: { w: 4, d: 4, h: 0.01 }, sources: ['places/lut-kaluts/NOTES.md#colours'], budget: { tris: 2, textures: '3 of 512' },
};

export const U = { uTime: { value: 0 }, uNight: { value: 0 }, uHaze: { value: new Color() }, uHazeK: { value: 0.0002 }, uEye: { value: 2 } };
let tex = null;

export function landMaterial() {
  tex ??= { ...detailTextures(), crack: crackTexture() };
  const m = new MeshLambertMaterial({ color: 0xffffff });   // dry silt and sand: no shine at all
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uD: { value: tex.detail }, uDN: { value: tex.normal }, uCr: { value: tex.crack } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat; varying vec4 vMat; varying vec3 vW; varying vec3 vNw;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat; vW = position; vNw = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uD, uDN, uCr; uniform vec3 uHaze; uniform float uHazeK, uNight;
      varying vec4 vMat; varying vec3 vW, vNw; vec2 gG; vec2 gWall; float gWallK; float gRough;
      vec3 lin(float r, float g, float b){ return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec3 N = normalize(vNw); vec2 p = vW.xz; float dist = length(vW - cameraPosition);
        float near = 1.0 - smoothstep(10.0, 55.0, dist), mid = 1.0 - smoothstep(70.0, 420.0, dist), fine = 1.0 - smoothstep(3.0, 16.0, dist);
        vec4 a = texture2D(uD, p * 0.131), b = texture2D(uD, p * 0.0171 + 0.37), c = texture2D(uD, p * 0.0037 + 0.11), e = vec4(0.5); if (near > 0.0) e = texture2D(uD, mat2(0.8, 0.6, -0.6, 0.8) * p * 0.61);
        float rock = smoothstep(0.35, 0.65, vMat.x + (a.a - 0.5) * 0.35 + (b.a - 0.5) * 0.3);
        float wall = smoothstep(0.86, 0.60, N.y); gG = vec2(0.0); gWall = vec2(0.0); gRough = 1.0;
        vec3 fl = vec3(0.2), rc = vec3(0.2); vec2 gFl = vec2(0.0), gRc = vec2(0.0);
        // each ground is worked out only where it lies (most pixels are all floor or all silt), fine detail only near
        if (rock < 0.995) {
        // ---- the floor: grey-brown sand in ripples; firmer, paler silt shows between the drifts (n28, n30)
        // (drifts lie in streaks along the wind, and from afar they melt into one another)
        float drift = texture2D(uD, vec2(p.x * 0.026 + p.y * 0.002, p.y * 0.0075) + 0.37).a * 0.75 + texture2D(uD, vec2(p.x * 0.011, p.y * 0.0031) + 0.6).a * 0.55 + (a.a - 0.5) * 0.22 * (0.3 + 0.7 * mid);
        float sand = mix(0.72, smoothstep(0.52, 0.76, drift), 0.45 + 0.55 * near);
        fl = mix(lin(163.0, 140.0, 121.0), lin(129.0, 114.0, 103.0), sand);
        fl *= 0.90 + 0.20 * c.a; fl *= 0.90 + 0.2 * mix(0.5, a.r, mid);
        // coarse grit and small dark stones on the firm parts
        fl = mix(fl, fl * (0.55 + 0.9 * e.r), near * 0.55 * (1.0 - sand * 0.6));
        if (fine > 0.0) fl = mix(fl, lin(96.0, 76.0, 64.0), smoothstep(0.75, 0.95, texture2D(uD, p * 1.7).b) * fine * 0.55);
        {
          // the firm silt is broken into flakes and shallow plates, their hollows holding dark sand
          if (dist < 60.0) { vec4 k = texture2D(uCr, p * 0.115 + (a.xy - 0.5) * 0.03); float ln = k.r * (1.0 - sand) * (1.0 - smoothstep(15.0, 60.0, dist)) * smoothstep(0.35, 0.6, b.r);
          fl *= 1.0 - 0.28 * ln; gG += ((texture2D(uDN, p * 0.37).xy * 2.0 - 1.0) * 0.22 * near + (fine > 0.0 ? (texture2D(uDN, p * 1.6).xy * 2.0 - 1.0) * 0.35 * fine : vec2(0.0))) * (1.0 - sand * 0.8); }
          // ripples: crests across the wind, ~12 cm near us, metre waves in the drifts, merging and forking
          if (dist < 380.0) {
          float w1 = texture2D(uD, p * vec2(0.047, 0.031) + 0.2).a, wp = texture2D(uD, p * vec2(0.021, 0.013)).a * 7.0 + w1 * 3.4 + a.a * 0.55;
          float r1 = p.y * 38.0 + p.x * 3.0 + wp * 3.0, k1 = clamp(1.0 - fwidth(r1) * 0.34, 0.0, 1.0);
          float r2 = p.y * 4.3 - p.x * 0.5 + wp * 1.5, k2 = clamp(1.0 - fwidth(r2) * 0.36, 0.0, 1.0);
          float s1 = cos(r1); s1 = s1 > 0.0 ? s1 * 0.6 : s1 * 1.25; float s2 = cos(r2); s2 = s2 > 0.0 ? s2 * 0.55 : s2 * 1.2;
          float amp = sand * smoothstep(0.30, 0.66, w1 * 0.6 + b.a * 0.5) * (0.35 + 0.65 * a.a);
          gG += vec2(0.06, 1.0) * (s1 * 0.15 * k1 + s2 * 0.055 * k2) * amp;
          fl *= 1.0 + (sin(r2) * 0.05 * k2 + sin(r1) * 0.06 * k1) * amp;                      // paler grains gather on the crests
          }
          // wheel tracks of the visitors' cars, wandering up the corridor
          float tr = 0.0; if (abs(p.x) < 30.0 && dist < 260.0) { for (int i = 0; i < 3; i++) { float f = float(i); float xc = f * 5.5 - 9.0 + sin(p.y * (0.021 + f * 0.006) + f * 2.1) * (5.0 + f * 2.0); float d2 = abs(abs(p.x - xc) - 0.78);
            tr = max(tr, (1.0 - smoothstep(0.09, 0.19 + dist * 0.0016, d2)) * smoothstep(0.35, 0.6, texture2D(uD, vec2(p.y * 0.011, f * 0.29)).a)); }
          } tr *= (1.0 - smoothstep(70.0, 260.0, dist)) * step(abs(p.x), 30.0) * smoothstep(420.0, 300.0, abs(p.y + 60.0));
          fl *= 1.0 - 0.17 * tr; gG *= 1.0 - 0.7 * tr;
        }
        gFl = gG; }
        if (rock > 0.005) {
        // ---- the silt: beds level across the whole field
        float y = vW.y + (b.a - 0.5) * 0.7 + (c.a - 0.5) * 1.6;
        float b1 = texture2D(uD, vec2(y * 0.017, 0.17)).a, b2 = texture2D(uD, vec2(y * 0.071, 0.61)).r, b3 = texture2D(uD, vec2(y * 0.29, 0.83)).g;
        vec3 si = mix(lin(176.0, 140.0, 117.0), lin(192.0, 155.0, 128.0), smoothstep(0.3, 0.7, b1));
        si = mix(si, lin(180.0, 136.0, 117.0), smoothstep(0.5, 0.8, b2) * 0.5);
        vec3 crust = mix(si, mix(lin(158.0, 122.0, 98.0), lin(178.0, 142.0, 116.0), b.a), 0.65);   // ramps and tops: loose crumbs of silt
        float cr = mix(0.5, e.r, near) * 0.6 + a.r * 0.4;
        crust *= 0.80 + 0.40 * mix(0.5, cr, mid); crust *= 0.92 + 0.16 * c.a;
        if (near > 0.0) crust = mix(crust, crust * 0.62, smoothstep(0.7, 0.95, texture2D(uD, p * 0.43).b) * near * 0.45);         // clods and their shade
        crust = mix(crust, lin(206.0, 190.0, 172.0), smoothstep(0.62, 0.8, texture2D(uD, p * 0.027 + 0.7).a) * smoothstep(0.45, 0.7, a.a) * 0.35);  // salt bloom
        float axx = abs(N.x) / (abs(N.x) + abs(N.z) + 1e-4); float hc = axx > 0.5 ? vW.z : vW.x;
        vec3 wc = si;
        if (wall > 0.005) {
          float fa = 1.0 - smoothstep(0.35, 1.0, fwidth(y * 3.4)), fb = 1.0 - smoothstep(0.35, 1.0, fwidth(y * 1.1));
          float hl = p.x * 0.8 + p.y * 0.6, l1 = texture2D(uD, vec2(hl * 0.004, y * 0.29)).r, l2 = texture2D(uD, vec2(hl * 0.012, y * 0.93)).r;   // thin laminae, broken along their length
          wc *= 0.84 + 0.32 * mix(0.5, l1, fb); wc *= 0.86 + 0.28 * mix(0.5, l2, fa);
          float seam = smoothstep(0.80, 0.90, b3) * smoothstep(0.35, 0.6, texture2D(uD, vec2(hl * 0.021, y * 0.11)).a);
          wc = mix(wc, lin(216.0, 196.0, 172.0), seam * 0.42 * fb);                            // thin pale salt and gypsum seams (n28, c21)
          vec4 st = texture2D(uD, vec2(hc * 0.052, vW.y * 0.0065)), st2 = texture2D(uD, vec2(hc * 0.21, vW.y * 0.021) + 0.3);
          wc *= 0.86 + 0.28 * mix(0.5, st.g * 0.6 + st2.g * 0.4, 0.4 + 0.6 * mid);                                  // wash running down the face
          wc *= 0.88 + 0.24 * mix(0.5, texture2D(uD, vec2(hc * 0.6, vW.y * 0.55)).r, near);
          // hairline cracks, upright and wandering
          float hw = hc + (texture2D(uD, vec2(hc * 0.02, vW.y * 0.045)).a - 0.5) * 3.2, ck = abs(fract(hw * 0.19) - 0.5) * 5.26, cw = 0.035 + dist * 0.0009;
          float crk = (1.0 - smoothstep(cw * 0.4, cw, ck)) * smoothstep(0.50, 0.60, texture2D(uD, vec2(floor(hw * 0.19) * 0.377, vW.y * 0.013)).a) * (1.0 - smoothstep(60.0, 220.0, dist));
          wc *= 1.0 - 0.5 * crk;
          wc *= 1.0 - 0.42 * vMat.w;
          float d1 = texture2D(uD, vec2(hl * 0.004, y * 0.29 + 0.012)).r - l1, d2 = texture2D(uD, vec2(hl * 0.012, y * 0.93 + 0.02)).r - l2;
          vec3 wn = texture2D(uDN, vec2(hc * 0.23, vW.y * 0.21)).xyz * 2.0 - 1.0;
          gWall = vec2(wn.x * 0.34 * mid, d1 * 1.0 * fb + d2 * 0.7 * fa + wn.y * 0.26 * mid);
        }
        rc = mix(crust, wc, wall); gWallK = wall * rock;
        if (mid > 0.0 && wall < 0.99) { gRc = (texture2D(uDN, p * 0.17).xy * 2.0 - 1.0) * 0.22 * mid;
          if (near > 0.0) gRc += (texture2D(uDN, mat2(0.8, 0.6, -0.6, 0.8) * p * 0.61).xy * 2.0 - 1.0) * 0.22 * near;
          if (fine > 0.0) gRc += (texture2D(uDN, p * 1.9 + 0.3).xy * 2.0 - 1.0) * 0.26 * fine; gRc *= 1.0 - wall; }
        }
        gG = mix(gFl, gRc, rock);
        vec3 col = mix(fl, rc, rock);
        // ---- salt: white crust on the flats, rough and dirty at its edges
        float sl = smoothstep(0.30, 0.75, vMat.z + (a.a - 0.5) * 0.9 + (b.a - 0.5) * 0.5) * (1.0 - wall);
        col = mix(col, lin(208.0, 194.0, 178.0) * (0.84 + 0.3 * a.r), sl * 0.72);
        float lum = dot(col, vec3(0.3, 0.55, 0.15)); col = mix(col, vec3(lum) * vec3(0.98, 0.99, 1.03), 0.50 * uNight);
        diffuseColor.rgb = col;
      }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        vec3 N = normalize(vNw), T = normalize(cross(vec3(0.0, 1.0, 0.0), N) + vec3(1e-4, 0.0, 0.0));
        vec3 Nn = normalize(N + (T * gWall.x + vec3(0.0, 1.0, 0.0) * gWall.y) * gWallK - vec3(gG.x, 0.0, gG.y) * (1.0 - gWallK));
        normal = normalize((viewMatrix * vec4(Nn, 0.0)).xyz);
      }`)
      .replace('#include <fog_fragment>', `
      #ifdef USE_FOG
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, 1.0 - exp(-uHazeK * vFogDepth));
      #endif`);
  };
  m.customProgramCacheKey = () => 'lut-land-4';
  return m;
}
export function build() { return landMaterial(); }
