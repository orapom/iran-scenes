// The one material of everything the mason builds (mason.js gives each face a material id): fired brick, mud plaster,
// sun-dried brick, brick paving, blue and green glaze, gypsum, wood, bitumen, metal, torn brickwork, reed mats, the glazed
// plaques, and stone. `age` 1: as it stands today (worn, stained, salted at the foot); 0: new. Lit by night from the foot
// of the walls where a face says so (aM.w): floodlights today, fires in the old city.
import { MeshStandardMaterial, Color } from 'three';
import { U, HEAD, addUniforms, hazeFrag } from './shade.js';
import { brickTextures, TILE } from './brick-texture.js';
import { detailTextures } from './textures.js';

export const meta = {
  id: 'chogha-zanbil/masonry', name: { fa: 'آجر، کاه‌گل و لعاب', en: 'Brick, mud plaster and glaze' }, kind: 'material',
  place: 'chogha-zanbil', made: 'code', sources: ['NOTES.md#materials'],
};

let tex = null;
const bricks = [];
const detail = () => (tex ||= detailTextures(512));
export const textures = () => ({ ...detail(), brick: brickOf(1) });
const brickOf = (age) => (bricks[age > 0.5 ? 1 : 0] ||= brickTextures(1024, age < 0.5));   // (the ruin's worn sheet, the new city's whole one)

export function masonry({ age = 1 } = {}) {
  const T = { ...detail(), brick: brickOf(age) }, mat = new MeshStandardMaterial({ shadowSide: 2, color: 0xffffff, roughness: 1, metalness: 0 });
  const u = { uD: { value: T.detail }, uDN: { value: T.normal }, uB: { value: T.brick.map }, uBN: { value: T.brick.normal }, uAge: { value: age }, uLampC: { value: new Color().setRGB(1.0, age > 0.5 ? 0.68 : 0.61, age > 0.5 ? 0.36 : 0.30) } };
  mat.userData.uniforms = u;
  mat.onBeforeCompile = (sh) => {
    addUniforms(sh, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n attribute vec4 aM; varying vec3 vW; varying vec2 vT; varying vec3 vG; flat varying float vId; varying vec3 vA;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n vG = normalize(mat3(modelMatrix) * objectNormal);')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vW = (modelMatrix * vec4(transformed, 1.0)).xyz; vT = uv; vId = aM.x; vA = aM.yzw;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        ${HEAD}
        uniform sampler2D uD, uDN, uB, uBN; uniform float uAge; uniform vec3 uLampC; uniform vec4 uLamp[6];
        varying vec3 vW; varying vec2 vT; varying vec3 vG; flat varying float vId; varying vec3 vA;
        float mRough, mMetal, mBump, mCav; vec2 mNuv; int mId; float mDist;
        const vec2 TL = vec2(${TILE[0].toFixed(3)}, ${TILE[1].toFixed(3)});
        // square bricks laid flat on a terrace, a tread or a wall's crest, as they lie today: askew, corners gone, open joints (photos f73, w37). x: 1 on a brick, y its tone
        vec2 flags(vec2 p, float s) { vec2 q = p / s; q.x += 0.5 * mod(floor(q.y), 2.0) * step(0.6, hash12(vec2(floor(q.y), 4.0))); vec2 c = floor(q); float h1 = hash12(c + 3.0), h2 = hash12(c + 29.0), h3 = hash12(c + 47.0), an = (h1 - 0.5) * 0.16;
          vec2 l = mat2(cos(an), -sin(an), sin(an), cos(an)) * (fract(q) - 0.5) + (vec2(h2, h3) - 0.5) * 0.06; l += (texture2D(uD, p * 1.9).ra - 0.5) * 0.045; vec2 e = 0.495 - 0.035 * vec2(h2, h3) - abs(l); float w = fwidth(q.x) + fwidth(q.y), d = min(e.x, e.y); d = min(d, 0.95 - 0.34 * h3 * step(0.72, h2) - dot(abs(l), vec2(1.0)) + 0.02);
          float ca = h1 * 6.283, cb = ca + 1.2 + h3; vec2 lj = l + (texture2D(uD, p * 0.8 + h2).gr - 0.5) * 0.12; float k1 = abs(dot(lj, vec2(cos(ca), sin(ca))) - (h2 - 0.5) * 0.3), k2 = dot(lj, vec2(cos(ca), sin(ca))) > 0.0 ? abs(dot(lj, vec2(cos(cb), sin(cb))) - (h3 - 0.5) * 0.3) : 1.0; d = min(d, mix(1.0, min(k1, k2) + 0.012, step(0.3, h3)));   // (most are cracked into two or three pieces: f73, w37)
          return vec2(mix(smoothstep(-0.01, 0.04 + w * 0.7, d) * step(h2 * h3, 0.80), 0.72, smoothstep(0.35, 1.1, w)), mix(h1, 0.5, smoothstep(0.35, 1.1, w))); }
        // square tiles s metres: x the joint (1 in it), y a tone per tile
        vec2 tiles(vec2 p, float s, float j) { vec2 q = p / s, c = floor(q), f = abs(fract(q) - 0.5); float w = fwidth(q.x) + fwidth(q.y); float d = 0.5 - max(f.x, f.y);
          return vec2((1.0 - smoothstep(j, j + 0.03 + w, d)) * (1.0 - smoothstep(0.3, 1.0, w)), hash12(c)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        mId = int(vId + 0.5); mDist = length(vW - cameraPosition); mRough = 0.95; mMetal = 0.0; mBump = 1.0; mCav = 1.0; mNuv = vT;
        bool up = vG.y > 0.6;
        vec2 wp = up ? vW.xz : mId == 1 || mId == 14 ? vec2(vT.x + 17.0 * floor(vW.x * 0.02), vW.y) : vec2(dot(vW.xz, vec2(-vG.z, vG.x)), vW.y);   // (earth walls are rounded: along them, not along their normal, or the stains run aslant)
        vec4 A = texture2D(uD, wp * 0.017), B = texture2D(uD, wp * 0.11 + 0.31), C = texture2D(uD, wp * 0.7 + 0.13), S = texture2D(uD, vec2(wp.x * 0.09, wp.y * 0.02));
        float near = 1.0 - smoothstep(18.0, 80.0, mDist), foot = clamp(vW.y - vA.y, 0.0, 99.0);
        vec3 c = vec3(0.5);
        if (mId == 0 || mId == 10) {                       // fired brick; 10: the torn core of a wall
          vec2 bu = vec2(vT.x, vT.y + uAge * 0.11 * (texture2D(uD, vec2(vT.x * 0.012, vT.y * 0.004 + 0.3)).a - 0.5)) / TL; bu.x += floor(bu.y) * 0.37;   // (the sheet shifted at each repeat, so that it does not show)
          vec4 b = texture2D(uB, bu, vA.x < 0.75 ? -1.4 : uAge < 0.5 ? -0.6 : 0.0); mNuv = bu; mCav = smoothstep(0.12, 0.62, b.r);
          vec3 lo = mix(vec3(0.43, 0.245, 0.15), vec3(0.36, 0.195, 0.115), uAge), hi = mix(vec3(0.60, 0.39, 0.25), vec3(0.68, 0.455, 0.295), uAge);
          c = mix(lo, hi, mix(0.5, b.g, mix(0.62, 1.0, near * uAge)) * 0.62 + 0.38 * (0.55 * A.a + 0.45 * texture2D(uD, wp * 0.006 + 0.21).a));   // (brick differs little from its neighbour; the change comes in stains metres wide: photos r40, w39)
          c = mix(c, vec3(0.67, 0.475, 0.30), smoothstep(0.72, 0.95, b.g) * 0.32 * uAge); c = mix(c, vec3(0.44, 0.20, 0.115), smoothstep(0.28, 0.08, b.g) * 0.32 * uAge);     // yellow and dark red ones among them (photo r42)
          c = mix(c, c * vec3(1.10, 0.86, 0.76), smoothstep(mix(0.3, 0.55, uAge), 0.85, texture2D(uD, wp * 0.045 + 0.7).a) * mix(0.2, 0.55, uAge));     // redder stretches
          c = mix(c, vec3(0.56, 0.47, 0.26), smoothstep(0.80, 0.97, b.g) * 0.4 * uAge);                                  // a yellow-green overfired brick here and there
          c *= 0.88 + 0.24 * b.b; c = mix(c, c * 1.2, b.a * 0.3); { float sn = texture2D(uD, wp * vec2(0.028, 0.041) + 0.55).a; c *= mix(vec3(1.0), mix(vec3(0.80, 0.75, 0.72), vec3(1.10, 1.07, 1.02), smoothstep(mix(0.2, 0.36, uAge), mix(0.8, 0.62, uAge), sn)), mix(0.55, 0.5, uAge)); }
          c = mix(mix(vec3(0.44, 0.30, 0.20), vec3(0.34, 0.225, 0.15), uAge) * (0.75 + 0.5 * b.b), c, mCav);                                                 // mud in the joints
          float far = smoothstep(40.0, 160.0, mDist); c *= mix(1.0, 0.90, far);
          if (uAge > 0.5 && !up && mId == 0) { float bt = hash12(vec2(floor(vT.x / 3.8 + 0.5), floor(vA.y * 0.5) + step(0.5, abs(vG.x)) * 13.0)); c *= mix(vec3(0.93, 0.90, 0.87), vec3(1.08, 1.09, 1.10), bt);
            // single bricks and whole courses paler or darker, for as long as a brick is more than a pixel (r27)
            vec2 bc = vec2(floor(vT.x / 0.38 + 0.5 * mod(floor(vT.y / 0.105), 2.0)), floor(vT.y / 0.105)); float fx = fwidth(vT.x) / 0.38, fv = fwidth(vT.y) / 0.105, hq = hash12(bc + 11.0);
            c *= mix(vec3(1.0), vec3(0.80) + vec3(0.42, 0.40, 0.38) * hq, (1.0 - smoothstep(0.7, 2.0, max(fx, fv))) * 0.8); c *= 1.0 + 0.20 * (hash12(vec2(floor(vT.y / 0.21), 5.0)) - 0.5) * (1.0 - smoothstep(0.6, 1.8, fv * 0.5)) * far; }   // bay by bay a little paler or browner (r27)
          // courses that weathered back or were relaid: level bands, seen from afar as in the photographs
          float cr = floor(vT.y / 0.105); float aw = (1.0 - uAge) * smoothstep(18.0, 90.0, mDist); c *= mix(0.97 + 0.06 * hash12(vec2(cr, 3.0)), 1.0, max(aw * 0.6, smoothstep(12.0, 60.0, mDist)));
          float ins = step(10.5, mod(cr, 11.0)); c = mix(c, c * vec3(1.13, 1.10, 1.04), ins * (1.0 - uAge) * mix(0.9, 0.7, aw)); c *= 1.0 - ins * mix(0.22, 0.10, uAge) * smoothstep(0.35, 0.65, texture2D(uD, vT * vec2(2.3, 9.0)).r) * near;   // every eleventh course was inscribed: faint wear, no signs drawn
          float st = smoothstep(0.52, 0.80, S.g) * uAge * (up ? 0.0 : 1.0);
          c = mix(c, vec3(0.50, 0.36, 0.25) * (0.8 + 0.4 * B.r), st * 0.45);                                             // mud washed down the face
          c = mix(c, c * vec3(0.62, 0.56, 0.52), smoothstep(0.62, 0.9, texture2D(uD, vec2(wp.x * 0.21 + 0.4, wp.y * 0.035)).g) * 0.45 * mix(0.9, 0.55, uAge));
          c = mix(c, vec3(0.63, 0.51, 0.385) * (0.85 + 0.3 * B.r), (1.0 - smoothstep(0.05, 0.5 + 0.7 * A.a, foot)) * 0.45 * mix(0.5, 1.0, uAge));  // dust and salt at the foot
          if (uAge < 0.5 && !up && mId == 0 && vA.x > 0.75 && max(abs(vW.x), abs(vW.z)) < 54.0) {   // the finished ziggurat, some decades in use: bays laid and mended at different times, damp feet, long streaks (inferred)
            float bay = hash12(vec2(floor(wp.x / 3.8), floor(vW.y / 5.8) + step(0.5, abs(vG.x)) * 17.0)); c *= 0.94 + 0.12 * bay;
            c *= mix(vec3(0.94, 0.925, 0.915), vec3(1.05, 1.04, 1.025), smoothstep(0.30, 0.70, texture2D(uD, wp * vec2(0.017, 0.023) + 0.21).a));
            vec2 pc = vec2(floor(vT.x / 0.38 + 0.5 * mod(floor(vT.y / 0.105), 2.0)), floor(vT.y / 0.105)); float hb = hash12(pc + 11.0), rl = smoothstep(0.50, 0.66, texture2D(uD, vT * vec2(0.055, 0.075) + 0.7).a * 0.72 + 0.28 * hb); c *= mix(vec3(1.0), vec3(1.10, 1.08, 1.045), rl * 0.7) * mix(1.0, 0.84 + 0.32 * hb, max(near, uAge * 0.85 * (1.0 - smoothstep(0.5, 1.6, fwidth(vT.x) / 0.38 + fwidth(vT.y) / 0.21))));                 // stretches relaid in newer, paler brick
            { vec2 rq = vT / vec2(2.66, 1.155) + vec2(0.34 * hash12(vec2(floor(vT.y / 0.21), 9.0)), 0.18 * hash12(vec2(floor(vT.x / 0.38), 5.0))), rc = floor(rq + vec2(0.5 * mod(floor(rq.y), 2.0), 0.0)); float rh = hash12(rc + 71.0), tp = vW.y < 8.0 ? 8.0 : vW.y < 19.55 ? 19.55 : vW.y < 31.1 ? 31.1 : 42.65; c *= 1.0 + 0.10 * step(0.90, rh) - 0.09 * step(rh, 0.07);   // squares of facing taken out and laid again
              c *= 1.0 - 0.30 * smoothstep(0.50, 0.70, texture2D(uD, vec2(wp.x * 0.23, wp.y * 0.012 + 0.3)).a) * exp(-(tp - vW.y) * 0.38); }   // rain from the terrace's edge
            c *= 1.0 - 0.13 * smoothstep(0.54, 0.80, texture2D(uD, vec2(wp.x * 0.11, wp.y * 0.011 + 0.6)).a) * smoothstep(0.8, 4.0, foot);
            c *= mix(vec3(0.70, 0.67, 0.66), vec3(1.0), smoothstep(0.1, 1.0 + 1.9 * texture2D(uD, vec2(wp.x * 0.05, 0.3)).a, foot)); }
          if (up && mId == 0) {
            if (uAge > 0.5) { vec2 fl = flags(vW.xz + 0.19, 0.38); float dirt = smoothstep(0.38, 0.62, texture2D(uD, vW.xz * 0.05 + 0.2).a * 0.65 + 0.35 * B.a); vec3 er = vec3(0.50, 0.37, 0.255) * (0.72 + 0.45 * B.r), sl = mix(vec3(0.56, 0.39, 0.265), vec3(0.70, 0.53, 0.385), fl.y * 0.75 + 0.25 * A.a) * (0.78 + 0.42 * C.r);
              c = mix(mix(er * 0.93, er, dirt), mix(sl, er * 1.15, dirt * 0.65), fl.x); mCav = mix(0.7, 1.0, max(fl.x, dirt)); mBump = 0.22; mNuv = vT * 0.7; }
            else { vec2 fl = tiles(vW.xz + 0.19, 0.38, 0.016); c = mix(vec3(0.47, 0.30, 0.19), vec3(0.62, 0.435, 0.29), fl.y * 0.6 + 0.4 * A.a) * (0.84 + 0.32 * B.r); c = mix(c, vec3(0.40, 0.29, 0.20), fl.x * 0.7); c = mix(c, vec3(0.53, 0.40, 0.28) * (0.85 + 0.3 * B.r), 0.35 * smoothstep(0.4, 0.7, B.a)); mBump = 0.3; mCav = 1.0; mNuv = vT * 0.7; } }
          if (mId == 10) { float r1 = texture2D(uD, vT * vec2(0.9, 2.6)).r; c *= 0.55 + 0.75 * r1; c = mix(c, vec3(0.45, 0.32, 0.22), 0.45 * C.r); mBump = 2.4; }
          c *= mix(vec3(1.03, 0.95, 0.89), up ? vec3(1.03, 0.97, 0.91) : mix(vec3(1.05, 0.945, 0.90), vec3(1.00, 0.935, 0.905), near), uAge);   // (as red as in r27, r34 and r40: compared channel by channel)
          mBump *= mix(1.0, 1.35, uAge);
        } else if (mId == 1) {                             // mud plaster with chopped straw
          c = mix(vec3(0.46, 0.295, 0.195), vec3(0.62, 0.455, 0.325), 0.25 + 0.6 * A.a) * (0.84 + 0.3 * B.r) * (0.92 + 0.16 * C.r);
          c = mix(c, vec3(0.70, 0.575, 0.42), smoothstep(0.62, 0.85, C.b) * 0.35 * near);
          c *= 1.0 - 0.16 * smoothstep(0.5, 0.8, S.g) * uAge; mNuv = vT * 0.8; mBump = mix(0.35, 0.2, uAge);
          float cr = 1.0 - smoothstep(0.006, 0.03, abs(texture2D(uD, vT * 0.24).a - 0.5)); c *= 1.0 - cr * 0.22 * near * uAge * smoothstep(0.55, 0.75, texture2D(uD, vT * 0.05 + 0.6).r);
          if (up) { c = mix(c, vec3(0.57, 0.43, 0.30), 0.4); if (uAge > 0.5 && vW.y < 19.0) { vec2 fl = flags(vT, 0.38); float sh = smoothstep(0.40, 0.56, texture2D(uD, vT * 0.10 + vW.xz * 0.013).a); c = mix(c, mix(c * 0.82, mix(vec3(0.44, 0.29, 0.19), vec3(0.62, 0.45, 0.32), fl.y) * (0.8 + 0.4 * C.r), fl.x), sh * 0.85); } }   // (a crest laid with brick, its coat mostly gone: f73)
          else if (uAge < 0.5 && vA.x > 0.75) {            // a city in use: plastered at different times, patched, damp at the foot, streaked under its crenels (inferred)
            float t0 = texture2D(uD, vW.xz * 0.0045 + 0.3).a, pt = texture2D(uD, floor(vT / vec2(2.3, 1.15)) * 0.137 + 0.05).r, pe = smoothstep(0.60, 0.64, texture2D(uD, vT * 0.075 + 0.2).a * 0.8 + 0.2 * B.g);
            c *= mix(vec3(0.86, 0.83, 0.80), vec3(1.13, 1.09, 1.04), smoothstep(0.36, 0.64, t0)); c *= mix(1.0, 0.82 + 0.36 * pt, pe * 0.8);
            float dm = (1.0 - smoothstep(0.1, 0.55 + 1.1 * texture2D(uD, vec2(vT.x * 0.09, 0.4)).a, foot)); c = mix(c, vec3(0.37, 0.265, 0.185) * (0.8 + 0.4 * B.r), dm * 0.55); c = mix(c, vec3(0.70, 0.60, 0.48), smoothstep(0.55, 0.8, C.g) * smoothstep(1.6, 0.6, foot) * (1.0 - dm) * 0.3);
            c *= 1.0 - 0.15 * smoothstep(0.60, 0.84, texture2D(uD, vec2(vT.x * 0.13, vT.y * 0.03)).a) * smoothstep(1.0, 4.5, foot);
            float ck = 1.0 - smoothstep(0.004, 0.022, abs(texture2D(uD, vT * vec2(0.21, 0.13)).a - 0.5)); c *= 1.0 - ck * 0.15 * near;                                 // hair cracks of the drying coat
            float hd = texture2D(uD, vec2(vT.x * 0.31, floor(vT.y / 0.9) * 0.17)).b; c *= 0.93 + 0.14 * hd;                                                              // laid on by hand, a lift at a time
            float off = smoothstep(0.72, 0.755, texture2D(uD, vT * 0.11 + 0.31).a * 0.75 + texture2D(uD, vT * 0.9).a * 0.25 + 0.05 * smoothstep(1.4, 0.2, foot) - 0.06 * smoothstep(2.0, 5.0, foot)) * (up ? 0.0 : 1.0);   // here and there it has dropped off, most of it low down, where the rain splashes: the mud brick shows (inferred)
            if (off > 0.0) { vec2 bu = vT / (TL * 1.25); vec4 b = texture2D(uB, bu); c = mix(c, mix(vec3(0.40, 0.27, 0.18), vec3(0.55, 0.39, 0.27), 0.5 * b.g + 0.5 * A.a) * (0.8 + 0.4 * B.r) * mix(0.62, 1.0, b.r), off); mCav = mix(1.0, 0.5 + 0.5 * b.r, off); mBump = mix(mBump, 0.4, off); mNuv = mix(mNuv, bu, step(0.5, off)); } }
          else if (uAge > 0.5 && vW.y > 19.0) c = mix(vec3(0.455, 0.265, 0.165), vec3(0.535, 0.325, 0.205), A.a) * (0.88 + 0.24 * B.r) * (0.94 + 0.12 * C.r);   // the restorers' block over the south-west stair: plain, as brown as the brick (w39)
          else if (uAge > 0.5) {                           // fallen off in patches, lowest down first: the coursed brick under it
            float off = smoothstep(0.50, 0.545, 0.42 * (texture2D(uD, vT * vec2(0.021, 0.05) + 0.4).a - 0.5) + texture2D(uD, vT * 0.13 + 0.31).a * 0.75 + texture2D(uD, vT * 0.9).a * 0.25 - 0.10 * smoothstep(0.2, 1.3, foot));
            vec2 bu = vT / (TL * 1.25); vec4 b = texture2D(uB, bu); vec3 rw = mix(vec3(0.42, 0.28, 0.19), vec3(0.57, 0.41, 0.285), 0.5 * b.g + 0.5 * A.a) * (0.8 + 0.4 * B.r) * mix(0.62, 1.0, b.r);
            c = mix(c, rw, off); mCav = mix(1.0, 0.5 + 0.5 * b.r, off); mBump = mix(0.2, 0.6, off); mNuv = mix(mNuv, bu, step(0.5, off));
          }
          if (uAge > 0.5 && vW.y < 19.0) c *= mix(vec3(0.93, 0.78, 0.65), vec3(1.10, 0.96, 0.82), smoothstep(110.0, 150.0, length(vW.xz)));   // (nearly the brown of the brick: r27, w35)
        } else if (mId == 2) {                             // sun-dried brick
          vec2 bu = vT / (TL * 1.25); vec4 b = texture2D(uB, bu); mNuv = bu; mCav = 0.7 + 0.3 * b.r;
          c = mix(vec3(0.42, 0.30, 0.20), vec3(0.58, 0.44, 0.31), 0.5 * b.g + 0.5 * A.a) * (0.8 + 0.4 * B.r) * mix(0.8, 1.0, b.r); mBump = 0.55;
        } else if (mId == 14) {                            // the mud core, slumped and washed by rain
          vec3 w3 = pow(abs(vG), vec3(4.0)); w3 /= w3.x + w3.y + w3.z;
          vec4 X = texture2D(uD, vW.zy * vec2(0.23, 0.11)), Y = texture2D(uD, vW.xz * 0.21), Z = texture2D(uD, vW.xy * vec2(0.23, 0.11)), t1 = X * w3.x + Y * w3.y + Z * w3.z;
          vec4 t2 = texture2D(uD, vW.zy * 1.1) * w3.x + texture2D(uD, vW.xz * 1.1) * w3.y + texture2D(uD, vW.xy * 1.1) * w3.z;
          c = mix(vec3(0.40, 0.275, 0.18), vec3(0.58, 0.43, 0.30), 0.2 + 0.2 * t1.r + 0.5 * A.a) * (0.84 + 0.3 * t2.r);
          c = mix(c, vec3(0.42, 0.235, 0.15) * (0.7 + 0.6 * t2.r), smoothstep(0.55, 0.8, t2.b) * 0.5 * near);                     // brick crumbs
          c = mix(c, vec3(0.36, 0.30, 0.17), smoothstep(0.5, 0.75, A.a * 0.6 + t1.b * 0.4) * vG.y * 0.35);                       // a skin of dry grass
          c *= vec3(1.09, 1.0, 0.92);
          { float hi = smoothstep(9.0, 14.0, vW.y), fl = smoothstep(0.62, 0.93, vG.y + 0.10 * (t2.r - 0.5)), br = texture2D(uD, vW.xz * 0.045 + 0.3).a;   // the mound: a pale crust where it lies flat, brown broken soil where it is steep (w36)
            c = mix(c, mix(vec3(0.43, 0.295, 0.20), vec3(0.62, 0.475, 0.35), fl) * (0.86 + 0.28 * br) * (0.90 + 0.20 * t2.r), hi * 0.82); c *= 1.0 + hi * near * 0.62 * (texture2D(uD, vW.xz * 2.3 + vW.y * 0.7).r - 0.5); c *= mix(vec3(1.0), vec3(1.05, 0.965, 0.89), hi); }
          float ck = abs(texture2D(uD, vW.xz * 0.16 + vW.y * 0.05).r - 0.5), cg = smoothstep(0.32, 0.5, A.a * 0.5 + 0.5 * texture2D(uD, vW.xz * 0.05 + 0.4).b);
          c *= mix(1.0, 0.5 + 0.5 * smoothstep(0.004, 0.022, ck), cg * (1.0 - smoothstep(10.0, 45.0, mDist)));                    // drying cracks
          float face = smoothstep(0.80, 0.52, vG.y); vec2 fu = vec2(abs(vG.x) > abs(vG.z) ? vW.z : vW.x, vW.y) / (TL * 1.25); vec4 fb = texture2D(uB, fu);
          c = mix(c, mix(vec3(0.33, 0.205, 0.13), vec3(0.50, 0.345, 0.235), fb.g) * (0.7 + 0.5 * t2.r) * mix(0.75, 1.0, fb.r), face * smoothstep(0.35, 0.6, t1.b * 0.6 + t2.g * 0.4) * 0.8);   // broken faces: the courses of the core
          c *= 1.0 - 0.14 * smoothstep(0.45, 0.75, t1.g) * (1.0 - vG.y); c *= vA.x; c *= 0.82 + 0.36 * smoothstep(0.25, 0.75, texture2D(uD, vW.xz * 0.07 + vW.y * 0.04).a); mNuv = vG.y > 0.72 ? vW.xz * 0.38 : vec2(abs(vG.x) > abs(vG.z) ? vW.z : vW.x, vW.y) * 0.38; mBump = mix(mix(0.42, 0.2, smoothstep(0.80, 0.97, vG.y)), 0.40, smoothstep(9.0, 14.0, vW.y));
        } else if (mId == 3) {                             // paving: square bricks
          vec2 t = tiles(vT, 0.38, 0.012); c = mix(vec3(0.47, 0.30, 0.19), vec3(0.62, 0.44, 0.30), t.y * 0.7 + 0.3 * A.a) * (0.82 + 0.36 * B.r) * (0.9 + 0.2 * C.r);
          c = mix(c, vec3(0.42, 0.30, 0.21), t.x * 0.75);
          float dust = smoothstep(0.40, 0.66, texture2D(uD, wp * 0.043 + 0.2).a * 0.7 + 0.3 * B.a) * mix(0.35, 0.95, uAge);
          c = mix(c, vec3(0.50, 0.375, 0.265) * (0.86 + 0.25 * B.r) * (0.9 + 0.2 * C.r), dust); mNuv = vT * 0.7; mBump = 0.3;
          if (uAge > 0.5) {                                // most of the court is trodden earth; the slabs show in patches, cracked and with some gone (photos r31, w32)
            // every slab lies a little askew, sunk or raised, with broken corners; earth covers them by its own height, not slab by slab
            vec2 cl = floor(vT / 0.38); float h1 = hash12(cl + 7.0), h2 = hash12(cl + 31.0), h3 = hash12(cl + 53.0), fw = fwidth(vT.x) + fwidth(vT.y), nearB = 1.0 - smoothstep(0.10, 0.34, fw);
            float broad = texture2D(uD, vT * 0.021 + 0.4).a * 0.8 + texture2D(uD, vT * 0.085).a * 0.2, fine = texture2D(uD, vT * 0.31 + 0.13).a * 0.6 + texture2D(uD, vT * 1.3).a * 0.4;
            vec2 lp = fract(vT / 0.38) - 0.5; float an = (h1 - 0.5) * 0.11; lp = mat2(cos(an), -sin(an), sin(an), cos(an)) * lp + (vec2(h2, h3) - 0.5) * 0.05; vec2 lq = lp + (texture2D(uD, vT * 2.1).ra - 0.5) * 0.055;
            vec2 hs = 0.47 - vec2(h2 * h2, h3 * h3) * 0.07, ed = hs - abs(lq); float inn = min(ed.x, ed.y);
            float cut = 0.80 - 0.34 * h3 * step(0.45, h2); inn = min(inn, cut - (h1 > 0.5 ? lq.x : -lq.x) - (h2 > 0.72 ? lq.y : -lq.y));                    // a corner gone
            float slabH = 0.34 + 0.5 * h1 + 0.12 * dot(lp, vec2(h2 - 0.5, h3 - 0.5)) - step(0.93, h3), gd = min(min(length(vW.xz - vec2(0.0, 54.0)), length(vW.xz - vec2(0.0, -54.0))), min(length(vW.xz - vec2(54.0, 0.0)), length(vW.xz - vec2(-54.0, 0.0)))), earthH = (0.60 - broad) * mix(3.4, 5.2, smoothstep(12.0, 22.0, gd)) + (fine - 0.5) * 1.7 + 0.98 - 0.85 * smoothstep(22.0, 10.0, gd) - 0.7 * step(0.5, vW.y);   // before the gates and on the plinth most slabs are still there (w37)
           
            float slab = smoothstep(0.0, 0.055 + fw * 0.6, inn) * smoothstep(-0.10, 0.12, slabH - earthH); slab = mix(smoothstep(-0.7, 0.8, 0.55 - earthH) * 0.75, slab, nearB);
            vec2 cv = vec2(cos(h2 * 6.28), sin(h2 * 6.28)); float ck = h3 > 0.62 ? 1.0 - smoothstep(0.004, 0.016 + fw, abs(dot(lp, cv) - (h1 - 0.5) * 0.3 + (texture2D(uD, vT * 0.6 + h1).a - 0.5) * 0.5)) : 0.0; ck *= nearB;
            vec3 earth = mix(vec3(0.52, 0.395, 0.285), vec3(0.67, 0.535, 0.405), 0.3 * A.a + 0.45 * texture2D(uD, wp * 0.034 + 0.7).a + 0.25 * B.r) * (0.88 + 0.24 * C.r);
            { float sa = texture2D(uD, wp * 0.052 + 0.13).a, sb = texture2D(uD, mat2(0.8, -0.6, 0.6, 0.8) * wp * 0.15 + 0.6).a; earth *= mix(vec3(0.86, 0.80, 0.74), vec3(1.04, 1.02, 1.0), smoothstep(0.22, 0.74, sa * 0.6 + sb * 0.4)); earth = mix(earth, vec3(0.50, 0.29, 0.19), smoothstep(0.70, 0.86, texture2D(uD, wp * 1.7).g) * 0.4 * nearB * smoothstep(0.35, 0.6, sb)); }   // damp and trodden stains, red brick grit (r39)
            vec3 sl = mix(vec3(0.46, 0.285, 0.19), vec3(0.67, 0.47, 0.33), h1) * mix(vec3(1.0), h2 > 0.8 ? vec3(1.03, 0.92, 0.84) : vec3(0.98, 1.0, 0.99), 0.8) * (0.8 + 0.4 * C.r) * (1.0 - 0.45 * ck);
            float film = smoothstep(-0.25, 0.75, earthH - slabH + 0.55) * 0.70 + 0.20; sl = mix(sl, earth, film);                                             // dust that thins towards the slab's middle
            float lip = nearB * (1.0 - slab) * (1.0 - smoothstep(0.0, 0.055, -inn)) * smoothstep(0.0, 0.5, slabH - earthH); earth *= 1.0 - 0.16 * lip;            // the narrow shade under an edge that stands up
            c = mix(earth, sl, slab); mCav = 1.0 - 0.12 * lip; mBump = mix(0.2, 0.26, slab); }
        } else if (mId == 15 || mId == 16) {               // one glazed figure: crazed glaze, worn to the clay on its edges
          c = mix(mId == 15 ? vec3(0.09, 0.25, 0.19) : vec3(0.05, 0.16, 0.28), mId == 15 ? vec3(0.24, 0.42, 0.31) : vec3(0.15, 0.32, 0.42), B.r * 0.6 + C.r * 0.4);
          float wr = smoothstep(0.62, 0.82, C.a * 0.6 + B.g * 0.5); c = mix(c, vec3(0.44, 0.33, 0.23), wr); mRough = mix(0.52, 0.95, wr); mNuv = vT * 0.6; mBump = 0.12;
        } else if (mId == 4 || mId == 5 || mId == 12) {    // glazed brick
          vec2 bu = vT / TL; vec4 b = texture2D(uB, bu); mNuv = bu; mCav = smoothstep(0.1, 0.5, b.r); mBump = 0.35;
          vec3 g = mId == 5 ? mix(vec3(0.07, 0.17, 0.115), vec3(0.20, 0.35, 0.24), b.g) : mix(vec3(0.045, 0.12, 0.22), vec3(0.13, 0.27, 0.38), b.g);
          if (mId == 12) {                                 // square plaques: a boss in the middle, lozenges and rings round it
            vec2 q = vT / 0.45, f = fract(q) - 0.5; float r = length(f), lz = abs(f.x) + abs(f.y), h = hash12(floor(q)), w = fwidth(q.x) * 1.5 + 0.01;
            g = mix(vec3(0.05, 0.20, 0.38), vec3(0.09, 0.33, 0.24), step(0.5, h));
            g = mix(g, vec3(0.72, 0.66, 0.50), (1.0 - smoothstep(0.02, 0.02 + w, abs(lz - 0.42))) * 0.9);
            g = mix(g, vec3(0.70, 0.62, 0.42), 1.0 - smoothstep(0.12, 0.12 + w, r)); g = mix(g, vec3(0.05, 0.05, 0.06), (1.0 - smoothstep(0.015, 0.015 + w, abs(r - 0.17))) * 0.8);
            mCav = 1.0 - (1.0 - smoothstep(0.0, 0.02 + w, 0.5 - max(abs(f.x), abs(f.y)))) * 0.7; mBump = 0.12; }
          c = g * (0.8 + 0.4 * B.r); c = mix(vec3(0.45, 0.35, 0.25), c, mCav); mRough = mix(0.9, 0.24, mCav);
        } else if (mId == 6) {                             // gypsum wash, laid on by hand: trowel marks, hairline cracks, grime at the foot and where hands touch it
          c = vec3(0.74, 0.69, 0.60) * (0.84 + 0.22 * B.r) * (0.92 + 0.14 * A.a) * (0.95 + 0.1 * texture2D(uD, vT * vec2(0.5, 1.7)).g);
          if (!up) { float gr = texture2D(uD, vT * vec2(0.6, 0.3) + 0.2).a, dr = texture2D(uD, vec2(vT.x * 0.21, vT.y * 0.24)).g;
            c = mix(c, vec3(0.46, 0.36, 0.26), (1.0 - smoothstep(0.08, 0.45 + 0.5 * gr, foot)) * 0.6); c = mix(c, c * vec3(0.86, 0.80, 0.72), smoothstep(0.45, 0.7, gr) * smoothstep(1.9, 0.9, foot) * 0.7);
            c = mix(c, c * vec3(0.84, 0.79, 0.73), smoothstep(0.58, 0.85, dr) * 0.6);
            } mNuv = vT * 1.7; mBump = 0.12; mRough = 0.85; }
        else if (mId == 7) { float g = texture2D(uD, vec2(vT.x * 0.35, vT.y * 3.0)).g; c = mix(vec3(0.16, 0.09, 0.05), vec3(0.34, 0.21, 0.12), g) * (0.8 + 0.4 * C.r); mNuv = vT; mBump = 0.12; mRough = 0.8; }
        else if (mId == 8) { c = vec3(0.045, 0.04, 0.036) * (0.7 + 0.8 * B.r); mNuv = vT; mBump = 0.1; mRough = 0.55; }
        else if (mId == 9) { c = vec3(0.86, 0.62, 0.26) * (0.8 + 0.3 * B.r); mNuv = vT; mBump = 0.08; mRough = 0.34; mMetal = 0.35; }
        else if (mId == 11) { float g = 0.5 + 0.5 * sin(vT.x * 160.0) * near, k = 0.5 + 0.5 * sin(vT.y * 9.0); c = mix(vec3(0.40, 0.31, 0.17), vec3(0.62, 0.51, 0.31), g * 0.5 + 0.5 * B.r) * (0.8 + 0.2 * k); mNuv = vT; mBump = 0.2; }
        else if (mId == 17) {                              // fired clay turned on a wheel: rings, buff and red patches from the kiln
          float rg = texture2D(uD, vec2(vT.x * 0.12, vT.y * 3.4)).g; c = mix(vec3(0.47, 0.28, 0.175), vec3(0.66, 0.47, 0.32), 0.45 * rg + 0.55 * texture2D(uD, vT * 0.5 + vW.xz * 0.31).a) * (0.86 + 0.24 * C.r); mNuv = vT * vec2(0.4, 2.2); mBump = 0.22; mRough = 0.9; }
        else if (mId == 18) {                              // dyed wool hanging in folds, a woven border at its foot
          float fd = 0.5 + 0.5 * sin(vT.x * 34.0 + 1.5 * texture2D(uD, vT * vec2(0.3, 0.06)).r); c = mix(vec3(0.19, 0.045, 0.05), vec3(0.42, 0.115, 0.10), fd) * (0.9 + 0.2 * C.r); mNuv = vT * 1.4; mBump = 0.15; mRough = 0.95; }
        else if (mId == 19) {                              // goat hair woven in strips a hand and a half wide, sewn side by side, some lighter, faded along the ridge
          float sp = vT.y / 0.62, sw = abs(fract(sp) - 0.5) * 2.0, th = 0.5 + 0.5 * sin(vT.y * 900.0) * near; c = mix(vec3(0.055, 0.040, 0.032), vec3(0.135, 0.098, 0.074), 0.25 + 0.45 * hash12(vec2(floor(sp), 5.0)) + 0.3 * B.r) * (0.86 + 0.2 * th) * (0.85 + 0.3 * C.r);
          c = mix(c, vec3(0.34, 0.27, 0.19), smoothstep(0.90, 0.94, sw) * (1.0 - smoothstep(0.97, 0.99, sw)) * 0.55); c = mix(c, vec3(0.36, 0.285, 0.205), smoothstep(0.5, 0.8, A.a * 0.6 + 0.4 * B.a) * 0.3); mNuv = vT * 2.6; mBump = 0.3; mRough = 1.0; }
        else { c = mix(vec3(0.40, 0.37, 0.33), vec3(0.56, 0.52, 0.46), B.r) * (0.85 + 0.3 * C.r); mNuv = vT * 0.6; mBump = 0.25; }
        if (vA.x < 0.75 && (mId == 0 || mId == 2)) c *= mix(0.55, 1.0, mCav);                              // (joints stay dark where no light rakes them)
        if (uAge < 0.5 && vA.x < 0.75 && !up) for (int i = 0; i < 6; i++) { vec3 d = vW - uLamp[i].xyz; if (uLamp[i].w > 8.5 || d.y < 0.0 || d.y > 2.0) continue;   // soot on the wall over a lamp (inferred)
          c *= 1.0 - 0.62 * smoothstep(0.30 + 0.16 * d.y, 0.08, length(d.xz) + 0.10 * (C.r - 0.5)) * smoothstep(0.02, 0.35, d.y) * smoothstep(2.0, 0.5, d.y); }
        if (vA.x < 0.75 && mId != 0 && mId != 10) mBump *= 0.45;   // (a lamp close to a wall rakes over every grain)
        // shade: rooms, deep doorways, the ground's contact
        float occ = vA.x * mix(1.0, smoothstep(-0.3, 1.1, foot) * 0.32 + 0.68, up ? 0.0 : 1.0) * mix(1.0, 0.45 + 0.55 * mCav, near);
        diffuseColor.rgb = c * mix(1.0, occ, 0.6);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mMetal;')
      .replace('#include <normal_fragment_maps>', `
        { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vT), s1 = dFdy(vT);
          vec3 q1p = cross(q1, normal), q0p = cross(normal, q0); vec3 Tn = q1p * s0.x + q0p * s1.x, Bn = q1p * s0.y + q0p * s1.y; float dt = max(dot(Tn, Tn), dot(Bn, Bn)), sc = dt == 0.0 ? 0.0 : inversesqrt(dt);
          bool bk = (mId == 0 && vG.y <= 0.6) || mId == 10 || mId == 2 || mId == 4 || mId == 5; vec3 nt = (bk ? texture2D(uBN, mNuv) : texture2D(uDN, mNuv)).xyz * 2.0 - 1.0;
          float k = mBump * (1.0 - smoothstep(30.0, 130.0, mDist)); if (mId == 14 && uAge > 0.5 && vW.y > 6.5) { vec3 fn = normalize(cross(q0, q1)); fn *= dot(fn, normal) < 0.0 ? -1.0 : 1.0; normal = normalize(mix(normal, fn, 0.30 * smoothstep(0.97, 0.80, vG.y) * (1.0 - smoothstep(60.0, 160.0, mDist)))); }   // broken clods have edges, no wax (w36)
          normal = normalize(Tn * sc * nt.x * k + Bn * sc * nt.y * k + normal * nt.z); }`)
      .replace('#include <emissivemap_fragment>', `
        // by day the light that comes in at doors and is thrown about a room
        totalEmissiveRadiance += diffuseColor.rgb * vec3(0.98, 0.80, 0.62) * mix(0.62, 1.0, uAge) * (0.86 + 0.22 * A.r) * (0.80 + 0.30 * abs((vec4(normal, 0.0) * viewMatrix).x) + 0.14 * (vec4(normal, 0.0) * viewMatrix).y) * smoothstep(0.75, 0.35, vA.x) * mix(0.6, 1.0, occ) * (1.0 - uNight);
        // the oil lamps nearest to the visitor (lamps.js): only indoors, falling off with distance, a little unsteady
        if (uAge < 0.5 && (vA.x < 0.75 || uNight > 0.01)) { vec3 wn = normalize(mix((vec4(normal, 0.0) * viewMatrix).xyz, vG, mId == 0 ? 0.3 : 0.6)); for (int i = 0; i < 6; i++) { vec3 d = uLamp[i].xyz - vW; float r2 = dot(d, d), R = uLamp[i].w; if (r2 > R * R || (R < 8.5) != (vA.x < 0.75)) continue; float r = sqrt(r2);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.60, 0.27) * (0.25 + 0.75 * max(0.0, dot(wn, d / r))) * (1.0 - r / R) * (1.0 - r / R) * (R > 8.5 ? 4.5 * uNight : 3.0) / (0.35 + r) * (0.93 + 0.07 * sin(uTime * 9.0 + float(i) * 2.0 + sin(uTime * 4.0))); } }
        // what light the lit walls and the fires give back to everything about them, indoors and out
        if (uNight > 0.01) totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(0.068, 0.062, 0.064), vec3(0.046, 0.041, 0.040), uAge) * mix(0.55, 1.0, vA.x) * uNight;
        totalEmissiveRadiance += diffuseColor.rgb * vec3(0.115, 0.095, 0.075) * (1.0 - abs(vG.y)) * exp(-max(foot, 0.0) * 0.05) * smoothstep(0.7, 0.8, vA.x) * (1.0 - uNight);   // the sunlit ground lights the walls in shade (r27)
        if (uAge > 0.5 && uNight > 0.01) { vec2 zq = abs(vW.xz); float zd = max(zq.x, zq.y);   // today's floodlights spill on what lies about the lit brick: the mud of the terraces, steps and plinth
          totalEmissiveRadiance += diffuseColor.rgb * uLampC * 0.34 * (1.0 - vA.z) * smoothstep(57.0, 51.0, zd) * exp(-max(vW.y - 1.0, 0.0) * 0.062) * (0.55 + 0.45 * (1.0 - vG.y)) * (0.6 + 0.8 * texture2D(uD, vW.xz * 0.045 + 0.1).a) * uNight; }
        if (vA.z > 0.0 && uNight > 0.01) {
          float fy = foot, bay = 0.5 + 0.5 * cos(6.28318 * vT.x / 7.6), fl = uAge > 0.5 ? 1.0 : 0.86 + 0.14 * sin(uTime * 7.0 + floor(vT.x / 3.8) * 2.3 + sin(uTime * 3.1 + vT.x * 0.3));
          float la = vT.x / 7.6, li = floor(la), sd = floor(vA.y * 0.5) * 3.7 + step(0.5, abs(vG.x)) * 17.0 + step(0.0, vG.x + vG.z) * 31.0, ls = mix(hash12(vec2(li, sd)), hash12(vec2(li + 1.0, sd)), smoothstep(0.0, 1.0, la - li)); ls = mix(0.12 + 1.45 * ls * ls, 0.35 + 0.95 * ls, uAge);   // no two burn alike
          float wash = exp(-fy * mix(0.30, 0.21, uAge)) * mix(0.07 + 0.93 * bay * bay, 0.05 + 0.95 * mix(bay * bay, 0.5, smoothstep(0.5, 5.5, fy)), uAge) * (0.5 + 0.5 * smoothstep(0.0, 0.7, fy));
          float ny = 0.72 + 0.55 * clamp(-(vec4(normal, 0.0) * viewMatrix).y, -0.5, 1.0);
          totalEmissiveRadiance += diffuseColor.rgb * uLampC * wash * ny * fl * ls * vA.z * mix(mix(1.0, 0.30, smoothstep(7.5, 10.0, vW.y)) * (0.45 + 0.75 * smoothstep(0.3, 0.7, texture2D(uD, vW.xz * 0.021 + vW.y * 0.004 + 0.3).a)), 1.0, uAge) * uNight * mix(2.5, 2.3, uAge); }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        reflectedLight.indirectDiffuse *= occ * mix(0.55, 1.0, vA.x);
        { float roofed = smoothstep(0.76, 0.6, vA.x), l = dot(reflectedLight.indirectDiffuse, vec3(0.33)), a = dot(diffuseColor.rgb, vec3(0.33)) + 1e-3; reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, diffuseColor.rgb / a * l * vec3(1.06, 0.98, 0.88) * (up ? 0.62 : 1.0), roofed); }   // (under a roof there is no blue sky overhead) reflectedLight.indirectSpecular *= occ; if (mRough > 0.7) reflectedLight.directSpecular *= 0.12;`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader);
  };
  mat.customProgramCacheKey = () => 'cz-masonry-33';
  return mat;
}
export function build() { return masonry({ age: 1 }); }
export { U };
