// The masonry of the bridge: buff Safavid brick and grey limestone, drawn in the shader from bridge coordinates, so no
// texture ever tiles. masonryMaterial(): the arcades (it knows the arches, so the courses turn round them) and the drums;
// fabricMaterial(): everything made of Fabric patches (kit.js), which bring their own brick coordinates and night light.
import { MeshStandardMaterial, DoubleSide } from 'three';
import { W, FLOOR, TOP, BODY, APEX, PIER_LEDGE, ARCH_D, CELL_D, RECESS, ARCH_Y, ARCH_RISE } from './kit.js';
const RING = 0.9;

// GLSL: longest evenly spaced run in the middle of the bridge, with individually fitted ends.
function glslNearest(name, items) {
  let start = 0, end = 0;
  for (let i = 0; i < items.length - 1;) {
    let j = i + 1;
    const step = items[i].c - items[j].c;
    while (j < items.length && Math.abs(items[j - 1].c - items[j].c - step) < 1e-4
        && Math.abs(items[i].w - items[j].w) < 1e-4 && Math.abs(items[i].spring - items[j].spring) < 1e-4) j++;
    if (j - 1 - i > end - start) { start = i; end = j - 1; }
    i = Math.max(i + 1, j - 1);
  }
  const v = it => `vec3(${(it.c - it.w / 2).toFixed(4)}, ${(it.c + it.w / 2).toFixed(4)}, ${it.spring.toFixed(4)})`;
  const first = items[start], last = items[end];
  const step = end > start ? (first.c - last.c) / (end - start) : 1;
  let source = `vec3 ${name}(float x) {
    if (x <= ${first.c.toFixed(4)} && x >= ${last.c.toFixed(4)}) {
      float c = ${first.c.toFixed(4)} - floor((${first.c.toFixed(4)} - x) / ${step.toFixed(5)} + 0.5) * ${step.toFixed(5)};
      return vec3(c - ${(first.w / 2).toFixed(4)}, c + ${(first.w / 2).toFixed(4)}, ${first.spring.toFixed(4)});
    }
    vec3 r = ${v(first)}; float bd = abs(x - (${first.c.toFixed(4)})), d;
  `;
  for (const it of [...items.slice(0, start), ...items.slice(end)]) {
    source += `d = abs(x - (${it.c.toFixed(4)})); if (d < bd) { bd = d; r = ${v(it)}; }\n`;
  }
  return source + 'return r; }';
}

const GLSL_COMMON = /* glsl */`
  const float ARCH_RISE = ${ARCH_RISE.toFixed(5)};
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  // a two-centred arch (xa, xb, spring): the distance outside its curve and the length along it from the springing
  // (below the springing: the height), with the directions of both on the wall
  vec2 arcUV(vec2 q, vec3 s, out vec3 tRad, out vec3 tAlong) {
    float w = s.y - s.x, m = 0.5 * (s.x + s.y), c = 0.22 * w, r = 0.5 * w + c;
    float sx = q.x < m ? -1.0 : 1.0;
    if (q.y <= s.z) { tRad = vec3(sx, 0.0, 0.0); tAlong = vec3(0.0, 1.0, 0.0); return vec2(abs(q.x - m) - 0.5 * w, q.y - s.z); }
    vec2 d = (q - vec2(m - sx * c, s.z)) / vec2(1.0, ${ARCH_Y}); float R = length(d), a = atan(d.y, abs(d.x));
    tRad = normalize(vec3(sx * cos(a), sin(a) / ${ARCH_Y}, 0.0)); tAlong = vec3(-sx * tRad.y, sx * tRad.x, 0.0);
    return vec2(R - r, a * r);
  }
  // the share of a pixel footprint f (centred on x) that falls on joints of width w repeating every P: the joints stay
  // as soft lines while they are wider than a pixel and fade to their average tone when they are not (no shimmer)
  float jointCover(float x, float P, float w, float f) {
    float a = x - 0.5 * f, b = x + 0.5 * f;
    float Fa = floor(a / P) * w + min(mod(a, P), w), Fb = floor(b / P) * w + min(mod(b, P), w);
    return clamp((Fb - Fa) / f, 0.0, 1.0);
  }
  // brick in running bond: u along the bricks, v across the courses (metres). Safavid bricks ~24 x 5.5 cm, 1.2 cm joints.
  // Each brick's tone comes from tTone (one texel a brick): exact up close, mipmapped far off, so the wall stays brick.
  vec3 brick(vec2 uv, float fw, out vec2 g, out float rough) {
    const float CH = 0.067, BL = 0.24, MJ = 0.012;
    const vec2 TS = vec2(512.0, 256.0);
    float row = floor(uv.y / CH);
    float x = uv.x + mod(row, 2.0) * 0.5 * BL;
    vec2 cell = vec2(x / BL, uv.y / CH);
    vec2 gx = vec2(mDx.x / BL, mDx.y / CH) / TS, gy = vec2(mDy.x / BL, mDy.y / CH) / TS;
    vec3 tone = textureGrad(tTone, cell / TS, gx, gy).rgb;
    float fx = length(vec2(mDx.x, mDy.x)) + 1e-5, fy = length(vec2(mDx.y, mDy.y)) + 1e-5;
    // far: filtered joints, recessed so a little darker than the lime itself
    float jy = jointCover(uv.y + MJ * 0.5, CH, MJ, fy), jx = jointCover(x + MJ * 0.5, BL, MJ, fx);
    float jn = 1.0 - (1.0 - jy) * (1.0 - mix(jx, MJ / BL, smoothstep(0.5 * CH, CH, fy)));
    vec3 farC = mix(tone, vec3(0.62, 0.59, 0.53), jn);
    float nearK = 1.0 - smoothstep(0.004, 0.009, fw);
    if (uCheap > 0.5 || nearK <= 0.0) { g = vec2(0.0); rough = 0.93; return farC; }
    vec2 id = floor(cell);
    vec2 f = vec2(x - id.x * BL, uv.y - row * CH);
    float h1 = h21(id), h2 = h21(id + 7.7), h3 = h21(id + 19.1);
    float rag = (texture2D(tNoise, uv * 1.9).a - 0.5) * 0.007 + (h2 - 0.5) * 0.002;
    float dx = min(f.x, BL - f.x) - MJ * 0.5 + rag, dy = min(f.y, CH - f.y) - MJ * 0.5 + rag * 0.6;
    float d = min(dx, dy);
    float m = smoothstep(-0.5 * fw, 0.003 + 0.5 * fw, d);
    vec3 c = textureLod(tTone, (id + 0.5) / TS, 0.0).rgb;
    float gr = texture2D(tNoise, uv * 7.3 + h1 * 13.0).a, gr2 = texture2D(tNoise, uv * 23.0 + h3 * 7.0).a;
    c *= (0.9 + 0.2 * gr) * (0.94 + 0.12 * gr2);
    c *= 1.0 - 0.12 * (1.0 - smoothstep(0.0, 0.004, d - 0.002)) * m;                // chipped, darker arrises
    vec3 mo = vec3(0.80, 0.77, 0.70) * (0.8 + 0.25 * texture2D(tNoise, uv * 4.1).b);
    vec3 a = mix(mo * 0.78, c, m);
    float bev = 1.0 - smoothstep(0.0, 0.008, d);
    vec2 dir = dx < dy ? vec2(f.x < BL * 0.5 ? 1.0 : -1.0, 0.0) : vec2(0.0, f.y < CH * 0.5 ? 1.0 : -1.0);
    g = dir * bev * m * 0.8 + (vec2(gr2, gr) - 0.5) * 0.35;
    rough = mix(0.98, 0.84 + 0.1 * gr, m);
    a = mix(farC, a, nearK); g *= nearK; rough = mix(0.93, rough, nearK);
    return a;
  }
  // limestone ashlar: courses ~40 cm, blocks 55-115 cm, fine joints, tooled and pitted faces
  vec3 ashlar(vec2 uv, float fw, out vec2 g, out float rough) {
    if (uCheap > 0.5 || fw > 0.06) { g = vec2(0.0); rough = 0.9; return vec3(0.76, 0.75, 0.71); }
    const float RH = 0.40;
    float row = floor(uv.y / RH);
    float bl = 0.55 + 0.6 * h21(vec2(row, 1.3));
    float x = uv.x + h21(vec2(row, 2.9)) * 3.0;
    float col = floor(x / bl); vec2 id = vec2(col, row);
    vec2 f = vec2(x - col * bl, uv.y - row * RH);
    float h1 = h21(id), h2 = h21(id + 5.1);
    float rag = (texture2D(tNoise, uv * 0.9).a - 0.5) * 0.012;
    float dx = min(f.x, bl - f.x) - 0.005 + rag, dy = min(f.y, RH - f.y) - 0.005 + rag;
    float d = min(dx, dy);
    float m = smoothstep(-0.5 * fw, 0.004 + 0.5 * fw, d);
    vec3 c = vec3(0.83, 0.82, 0.78) * (0.88 + 0.2 * h1) * mix(vec3(1.0), vec3(1.04, 1.0, 0.92), h2);
    float gr = texture2D(tNoise, uv * 2.7 + h1 * 7.0).a, gr2 = texture2D(tNoise, uv * 0.5 + h2).b, gr3 = texture2D(tNoise, uv * 11.0 + h2 * 3.0).a;
    c *= (0.86 + 0.22 * gr) * (0.86 + 0.24 * gr2) * (0.95 + 0.1 * gr3);
    float pit = smoothstep(0.64, 0.76, texture2D(tNoise, uv * 5.3 + h2 * 9.0).a);
    c *= 1.0 - 0.3 * pit;
    vec3 a = mix(vec3(0.6, 0.58, 0.54), c, m);
    float bev = 1.0 - smoothstep(0.0, 0.03, d);
    vec2 dir = dx < dy ? vec2(f.x < bl * 0.5 ? 1.0 : -1.0, 0.0) : vec2(0.0, f.y < RH * 0.5 ? 1.0 : -1.0);
    g = dir * bev * m * 0.45 + (vec2(gr3, texture2D(tNoise, uv * 11.0 + 0.5).a) - 0.5) * 0.3 - pit * 0.2;
    rough = mix(0.95, 0.78 + 0.12 * gr, m);
    float fade = smoothstep(0.015, 0.06, fw);
    a = mix(a, vec3(0.78, 0.77, 0.73) * (0.92 + 0.12 * h1), fade * 0.7); g *= 1.0 - fade;
    return a;
  }
`;

// The masonry material: MeshStandardMaterial with colour, normal and roughness made in the shader from bridge coordinates.
export function masonryMaterial(tex, U, { tower = false, towerX = [], L = null, bays = null } = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  const spanItems = L ? L.spans.map((s) => ({ c: (s.xa + s.xb) / 2, w: s.xb - s.xa, spring: s.spring })) : null;
  const bayItems = bays ? bays.map((b) => ({ c: b.c, w: b.w, spring: b.spring })) : null;
  const towerCentres = towerX.map(c => ({ c, w: 2.7, spring: 0 }));
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { tNoise: { value: tex.noise }, tTone: { value: tex.tone } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp; varying vec3 vLn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position; vLn = objectNormal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tNoise, tTone; uniform mat3 uBridgeRot; uniform float uLamp, uNight, uCheap; uniform vec3 uLampCol;
      varying vec3 vLp; varying vec3 vLn;
      vec3 mT, mB; vec2 mG, mDx, mDy; float mRough; float mAO; float mGlow; float mBounce;
      ${GLSL_COMMON}
      ${tower ? glslNearest('towerAt', towerCentres) : glslNearest('spanAt', spanItems) + glslNearest('bayAt', bayItems)}`)
      .replace('#include <map_fragment>', `
      {
        vec3 n = normalize(vLn), an = abs(n), p = vLp;
        float fw = max(length(dFdx(p)), length(dFdy(p)));
        vec2 uv; vec3 c; bool isStone;
        mAO = 1.0; mGlow = 0.0; mBounce = 0.0;
        ${tower ? `
          vec3 tower = towerAt(p.x);
          float cx = (tower.x + tower.y) * 0.5;
          float zz = p.z > -${(W / 2).toFixed(3)} ? p.z : -${W} - p.z;
          float face = p.z > -${(W / 2).toFixed(3)} ? 1.0 : -1.0;
          vec2 d = vec2(p.x - cx, zz - 0.51); float ang = atan(d.y, d.x);
          uv = vec2(ang * 1.38, p.y); mT = vec3(-sin(ang), 0.0, face * cos(ang)); mB = vec3(0.0, 1.0, 0.0);
          if (an.y > 0.9) { uv = p.xz; mT = vec3(1.0, 0.0, 0.0); mB = vec3(0.0, 0.0, 1.0); }
          c = ashlar(uv, fw, mG, mRough);
          float st = texture2D(tNoise, vec2(ang * 0.9 + cx * 0.077, p.y * 0.025)).b;
          c = mix(vec3(0.83, 0.82, 0.78), c, 0.62);
          c *= 0.85 + 0.15 * smoothstep(0.0, 0.8, p.y);
          c *= 1.0 - 0.27 * smoothstep(0.53, 0.78, st);
          // The broad arched limestone surround frames a narrower, dark opening high on the drum.
          float da = abs(atan(sin(ang - 1.24), cos(ang - 1.24))) * 1.38;
          float y = p.y - ${FLOOR.toFixed(3)};
          float hw = mix(0.36, 0.0, smoothstep(1.55, 1.91, y));
          float slit = (1.0 - smoothstep(hw, hw + fw, da)) * smoothstep(0.76, 0.79, y) * step(y, 1.91) * step(an.y, 0.9);
          float sur = (1.0 - smoothstep(hw + 0.17, hw + 0.17 + fw, da)) * smoothstep(0.62, 0.65, y) * step(y, 2.03) * (1.0 - slit);
          c = mix(c, c * 1.13, sur);
          c = mix(c, vec3(0.09, 0.085, 0.075), slit * 0.94);
          mG *= 1.0 - slit;
          mGlow = 0.055 + slit * 0.46;
          isStone = true;` : `
          float zl = p.z > -${(W / 2).toFixed(3)} ? p.z : -${W.toFixed(3)} - p.z;  // depth behind the nearer face
          vec3 tR, tA;
          if (an.z >= an.x && an.z >= an.y) { uv = p.xy; mT = vec3(1.0, 0.0, 0.0); mB = vec3(0.0, 1.0, 0.0); }
          else if (an.x >= an.y) { uv = p.zy; mT = vec3(0.0, 0.0, 1.0); mB = vec3(0.0, 1.0, 0.0); }
          else { uv = p.xz; mT = vec3(1.0, 0.0, 0.0); mB = vec3(0.0, 0.0, 1.0); }
          isStone = p.y < ${PIER_LEDGE.toFixed(2)};
          bool zFace = an.z >= an.x && an.z >= an.y;
          if (p.y < ${BODY.toFixed(2)} - 0.02 && p.y >= ${PIER_LEDGE.toFixed(2)}) {
            vec3 s = spanAt(p.x); vec2 a = arcUV(p.xy, s, tR, tA);
            if (!zFace && zl < -0.01 && a.x < 0.05 && a.x > -0.6 && an.y < 0.98) { uv = vec2(p.z, a.y); mT = vec3(0.0, 0.0, 1.0); mB = tA; }  // soffit: courses follow the vault
            else if (zFace && zl > -0.3 && p.y > s.z && a.x > -0.02 && a.x < ${(RING * 0.6 + 0.45).toFixed(2)}) { uv = vec2(a.x, a.y); mT = tR; mB = tA; } // voussoirs round the arch
            // inside the vaults: little sky reaches it; by night the floodlights fill the soffit and leave the feet dark
            float inside = step(zl, -0.27) * (zFace ? 0.0 : 1.0);
            float dIn = -zl;
            float apex = s.z + ARCH_RISE * (s.y - s.x);
            mAO = mix(1.0, mix(0.6, 0.34, smoothstep(0.5, 6.0, dIn)) * (0.75 + 0.25 * smoothstep(1.5, 4.0, p.y)), inside);
            mBounce = inside * (1.0 - smoothstep(1.0, 9.0, dIn)) * (0.5 + 0.5 * max(0.0, -n.y));   // sunlit water lights the soffit from below
            // each vault has its own lamps (r10, r12: some brighter, some warmer, a few weak), the light pools near the
            // face where the lamps stand and falls off toward the middle of the bridge, brightest high on the soffit
            float lampK = 0.7 + 0.45 * h21(vec2(floor(s.x), 3.1));
            float side = smoothstep(0.25, 0.5, abs(p.x - 0.5 * (s.x + s.y)) / (s.y - s.x));
            mGlow = inside * lampK * (0.03 + 1.5 * pow(smoothstep(s.z - 0.8, apex, p.y), 1.6) * (0.85 + 0.3 * side)) * (1.0 - 0.8 * smoothstep(0.6, 7.5, dIn));
            mGlow += (zFace && zl < -0.1 ? 1.0 : 0.0) * 0.08 * smoothstep(s.z, apex, p.y);                // the recessed arch ring catches spill
          } else if (p.y < ${PIER_LEDGE.toFixed(2)}) {
            mAO = mix(1.0, 0.5, step(zl, -0.3) * step(an.z, 0.5));
          }
          if (p.y > ${(FLOOR - 0.02).toFixed(2)} && p.y < ${(TOP - 0.01).toFixed(2)} && zl < -0.02) {
            vec3 b = bayAt(p.x);
            if (zl > -${ARCH_D.toFixed(2)} - 0.01) {          // the panel recess and the arch's reveal
              vec2 a = arcUV(p.xy, b, tR, tA);
              if (zFace && p.y > b.z && a.x > -0.02 && a.x < 0.34) { uv = a; mT = tR; mB = tA; }
              else if (!zFace && an.y < 0.98) { uv = vec2(p.z, a.y); mT = vec3(0.0, 0.0, 1.0); mB = tA; }
              mAO = 0.88; mGlow = (zFace ? 0.04 : 0.45) * smoothstep(${FLOOR.toFixed(2)}, ${APEX.toFixed(2)}, p.y);
            } else if (zl > -${CELL_D.toFixed(2)} - 0.01) {   // inside a cell: the vault follows the cell's wider arch
              float cw = b.y - b.x + 0.18, cap = b.z + ARCH_RISE * (b.y - b.x) + 0.12;
              vec3 cs = vec3(0.5 * (b.x + b.y) - 0.5 * cw, 0.5 * (b.x + b.y) + 0.5 * cw, cap - ARCH_RISE * cw);
              vec2 a = arcUV(p.xy, cs, tR, tA);
              if (!zFace && p.y > cs.z - 0.02 && a.x > -0.05 && an.y < 0.98) { uv = vec2(p.z, a.y); mT = vec3(0.0, 0.0, 1.0); mB = tA; }
              float dep = smoothstep(0.0, ${(CELL_D - ARCH_D).toFixed(2)}, -zl - ${ARCH_D.toFixed(2)});
              mAO = (0.82 - 0.22 * dep) * (0.85 + 0.15 * smoothstep(${FLOOR.toFixed(2)}, ${(FLOOR + 1.5).toFixed(2)}, p.y));
              float uplight = exp(-1.8 * max(0.0, p.y - ${FLOOR.toFixed(2)}));
              mGlow = (0.75 + 0.4 * h21(vec2(floor(b.x), 5.3))) * (0.63 + 1.50 * uplight) * (1.0 - 0.35 * dep);
            } else {                                         // the walled-up niches toward the deck, lit by a lamp on each sill (r44)
              vec2 a = arcUV(p.xy, b, tR, tA);
              bool niche = zl > -2.64;
              if (zFace && zl < -2.6 && p.y > b.z && a.x > -0.02 && a.x < 0.5) { uv = vec2(a.y, a.x); mT = tA; mB = tR; }
              mAO = niche ? 0.82 : 0.95;
              float sy = max(0.0, p.y - ${(FLOOR + 0.62).toFixed(2)}), bx = (p.x - 0.5 * (b.x + b.y)) / (b.y - b.x);
              mGlow = niche ? (0.42 + 1.5 * exp(-1.5 * sy) * (1.0 - 1.2 * abs(bx))) * step(${(FLOOR + 0.6).toFixed(2)}, p.y) * (0.8 + 0.35 * h21(vec2(floor(b.x), 9.7))) : 0.07;
              isStone = p.y < ${(FLOOR + 0.62).toFixed(2)} && zl < -2.6 && h21(vec2(floor(p.x * 0.31), 3.3)) > 0.07;
            }
          } else if (p.y >= ${(TOP - 0.01).toFixed(2)}) { mGlow = 0.02; }
          else if (zl >= -0.02 && p.y > ${PIER_LEDGE.toFixed(2)}) { mGlow = 0.05 * (1.0 - 0.6 * smoothstep(0.0, 11.0, p.y)); }
          mDx = dFdx(uv); mDy = dFdy(uv);
          if (isStone) c = ashlar(uv, fw, mG, mRough); else c = brick(uv, fw, mG, mRough);
          // weathering on the faces: broad mottling, newer patches, streaks under the ledges, lime and wet at the water
          float big = texture2D(tNoise, p.xy * 0.017 + p.z * 0.011).r, mid = texture2D(tNoise, p.xy * 0.07 + p.z * 0.05).g;
          c *= 0.8 + 0.4 * big;
          c = mix(c, c.ggg * vec3(1.02, 0.98, 0.9), 0.3 * smoothstep(0.5, 0.75, mid));
          vec2 pid = floor((p.xy + (texture2D(tNoise, p.xy * 0.2).rg - 0.5) * 0.8) / vec2(1.9, 1.3));
          float pch = step(0.86, h21(pid + floor(p.z))) * (zl > -0.3 ? 1.0 : 0.0);
          if (!isStone) c = mix(c, c * (h21(pid + 3.7) > 0.5 ? vec3(1.04, 0.99, 0.94) : vec3(0.9, 0.88, 0.86)), pch * 0.5);
          float streak = texture2D(tNoise, vec2(p.x * 0.045 + p.z * 0.045, p.y * 0.004)).g * 0.6 + texture2D(tNoise, vec2(p.x * 0.11, p.y * 0.01)).r * 0.4;
          float under = smoothstep(${(TOP - 4.0).toFixed(1)}, ${TOP.toFixed(1)}, p.y) + step(p.y, ${(BODY - 0.22).toFixed(2)}) * smoothstep(${(BODY - 3.2).toFixed(1)}, ${(BODY - 0.22).toFixed(2)}, p.y)
                      + step(p.y, ${PIER_LEDGE.toFixed(2)}) * step(0.52, p.y) * 0.6;
          c *= 1.0 - 0.3 * smoothstep(0.5, 0.82, streak) * clamp(under, 0.0, 1.0) * (zl > -0.3 ? 1.0 : 0.4);
          float lime = smoothstep(0.35, 0.8, p.y) * (1.0 - smoothstep(0.9, 1.5 + 0.5 * mid, p.y)) * smoothstep(0.35, 0.6, big);
          c = mix(c, vec3(0.86, 0.85, 0.8), 0.35 * lime);
          float wet = 1.0 - smoothstep(0.0, 0.45 + 0.35 * mid, p.y);
          c = mix(c, c * vec3(0.42, 0.45, 0.36), wet);`}
        diffuseColor.rgb *= pow(c, vec3(2.2));
      }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mRough * (1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.5, vLp.y))), 0.3, 1.0);')
      .replace('#include <normal_fragment_maps>', `{
        mat3 toView = mat3(viewMatrix) * uBridgeRot;
        vec3 T = normalize(toView * mT), Bv = normalize(toView * mB);
        normal = normalize(normal - (T * mG.x + Bv * mG.y) * 0.9);
      }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mAO; reflectedLight.indirectSpecular *= mAO;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (uLampCol * mGlow * uLamp + vec3(0.2, 0.19, 0.13) * mBounce * (1.0 - uNight));');
  };
  m.customProgramCacheKey = () => (tower ? 'sosp-tower-3' : 'sosp-brick-3');
  return m;
}
// For Fabric patches (kit.js): brick or limestone laid by the patch's own coordinates, with its own light and shade.
export function fabricMaterial(tex, U) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { tNoise: { value: tex.noise }, tTone: { value: tex.tone } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uvm; attribute vec3 fab; varying vec2 vUvm; varying vec3 vFab; varying vec3 vLp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUvm = uvm; vFab = fab; vLp = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tNoise, tTone; uniform float uLamp, uNight, uCheap; uniform vec3 uLampCol; varying vec2 vUvm; varying vec3 vFab; varying vec3 vLp;
      vec2 mG, mDx, mDy; float mRough;
      ${GLSL_COMMON}`)
      .replace('#include <map_fragment>', `{
        vec3 p = vLp; float fw = max(length(dFdx(p)), length(dFdy(p))); vec2 uv = vUvm; mDx = dFdx(uv); mDy = dFdy(uv);
        vec3 c; bool stone = vFab.x < 0.5; if (stone) c = ashlar(uv, fw, mG, mRough); else c = brick(uv, fw, mG, mRough);
        float big = texture2D(tNoise, p.xy * 0.017 + p.z * 0.011).r, mid = texture2D(tNoise, p.xy * 0.07 + p.z * 0.05).g;
        c *= 0.82 + 0.36 * big; c = mix(c, c.ggg * vec3(1.02, 0.98, 0.9), 0.3 * smoothstep(0.5, 0.75, mid));
        // soot and damp: dark drifts on the stone, a wet foot at the water
        if (stone) c *= 1.0 - 0.35 * smoothstep(0.42, 0.75, texture2D(tNoise, vec2(p.x + p.z, p.y * 0.3) * 0.13).g);
        c = mix(c, c * vec3(0.45, 0.46, 0.4), 1.0 - smoothstep(0.02, 0.4 + 0.4 * mid, p.y));
        diffuseColor.rgb *= pow(c, vec3(2.2)); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mRough * (1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.4, vLp.y))), 0.3, 1.0);')
      .replace('#include <normal_fragment_maps>', `{
        vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); float det = mDx.x * mDy.y - mDx.y * mDy.x;
        vec3 T = (q0 * mDy.y - q1 * mDx.y) * sign(det), Bv = (q1 * mDx.x - q0 * mDy.x) * sign(det);
        if (dot(T, T) > 0.0 && dot(Bv, Bv) > 0.0) normal = normalize(normal - (normalize(T) * mG.x + normalize(Bv) * mG.y) * 0.9); }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= vFab.z; reflectedLight.indirectSpecular *= vFab.z;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (uLampCol * (vFab.y + 0.045) * uLamp + vec3(0.2, 0.19, 0.13) * (1.0 - vFab.z) * 0.5 * (1.0 - uNight));');
  };
  m.customProgramCacheKey = () => 'sosp-fabric-3';
  return m;
}
