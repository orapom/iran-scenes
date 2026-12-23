// The one material of the ground: gravelly crust on the mound, pale silt on the plain, white salt in the low places, raw
// brown earth in trench walls, mud-and-straw plaster over the walls, cracked mud in the rooms, gravel tracks and asphalt.
// Which of them lies where comes with the mesh (aS: plaster, salt, raw earth, way; aL: light). Colours: PLAN.md, "Colours".
import { BufferAttribute, Color, DoubleSide, MeshLambertMaterial } from 'three';
import { LIGHT } from './light.js';
import { FRAG, VERT, NO_POINTS, uniforms } from '../whole/fire-light.js';
import { plaster, gravel, soil, cracks, clouds, strokes } from './textures.js';
import { TODAY, PARS, COLOR, litterTile } from './skin-today.js';
import { landMap, farTones } from './map.js';
import { fieldTable, FIELD_GLSL } from '../whole/fields.js';
export const meta = { id: 'shahr-e-sukhteh/ground-material', name: { fa: 'خاک، نمک و کاهگل', en: 'Soil, salt and mud plaster' }, kind: 'material', place: 'shahr-e-sukhteh', made: 'code', sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#colours'] };
const C = (h) => new Color(h);
// the city of 2500 BC: greyer fresh plaster (the bricks were light grey, nomination file p. 32), each house its own tone (aS.z), less salt, crops where today has asphalt
const FRESH = { cPlaster: '#c3b397', cPlaster2: '#a39276', cCrust: '#a59277', cCrust2: '#938167', cSand: '#bcab8c', cSoil: '#b3a288', cPink: '#ad997c', cRaw: '#9c8a6e', cTorn: '#6a5c4a', cStraw: '#ae9a6c', cGreen: '#6d7450' };
const CITY = [['smoothstep(0.25, 0.6, vA.y + (so.a', '0.0 * smoothstep(0.25, 0.6, vA.y + (so.a'], ['wet = smoothstep(0.5, 0.62, vS.y', 'wet = step(vS.x, 0.9) * smoothstep(0.5, 0.62, vS.y'], ['smoothstep(0.66, 1.0, n2.a', '0.35 * smoothstep(0.66, 1.0, n2.a'], ['vec3 pl = mix(cPlaster, cPlaster2, clamp(smoothstep(0.45, 0.95, n2.b) * 0.3 + (1.0 - vA.x) * 0.9 + steep * 0.3 + (n3.a - 0.5) * 0.5, 0.0, 1.0));', `
      // mud smeared by hand, seen in the face's own plane (the noises above lie on the ground: on a wall they would run down it as curtains)
      float smear = 0.0, fresh1 = 0.0, hW = 0.0; vec4 q2 = vec4(0.5), hA = vec4(0.5); float qk = 1.0 - smoothstep(46.0, 74.0, far); if (vS.x > 0.3 && qk > 0.0) {   // (bare ground has none; from afar it is not seen)
        vec4 q1 = textureGrad(tN, qA * 0.055 + vS.z * 3.1, dA * 0.055, dB * 0.055); q2 = textureGrad(tN, qA * 0.21 + 0.4, dA * 0.21, dB * 0.21); vec2 hq = qA + vec2(fract(vS.z * 17.3), fract(vS.z * 5.1)) * 2.0; hA = textureGrad(tH, hq * 0.46, dA * 0.46, dB * 0.46); vec4 hB = textureGrad(tH, hq.yx * vec2(-0.29, 0.31) + 0.37, dA.yx * vec2(-0.29, 0.31), dB.yx * vec2(-0.29, 0.31)); hW = smoothstep(0.42, 0.58, q1.r) * 0.75;
        smear = (mix(hA.r, hB.r, hW) - 0.5) * 2.2; fresh1 = smoothstep(0.60, 0.635, q1.g + (q2.b - 0.5) * 0.22); n3 = mix(n3, q2, steep * qk); n2 = mix(n2, q1, steep * qk); smear *= qk; fresh1 *= qk; q2 = mix(vec4(0.5), q2, qk); }
      vec3 pl = mix(cPlaster, cPlaster2, clamp(smoothstep(0.45, 0.95, n2.b) * 0.3 + (1.0 - vA.x) * (vA.x > 0.56 ? 0.9 : 0.2) + steep * 0.3 + (n3.a - 0.5) * 0.4, 0.0, 1.0));
      pl *= 1.0 + smear * 0.17 * mix(0.5, 1.0, steep) + fresh1 * 0.075; pl *= mix(1.0, 0.93 + 0.14 * q2.b, steep); hP += (mix(hA.a, 0.5, hW) - 0.5) * 0.8; pl *= mix(vec3(1.0), vec3(0.90, 0.85, 0.79), steep * smoothstep(0.9, 0.72, vA.x + (q2.r - 0.5) * 0.16) * smoothstep(0.55, 0.59, vA.x));   // patches of newer coat; the foot of the wall worn and damp
      float fin = vS.x > 0.93 ? vS.y : 0.0; if (fin > 0.05) {   // Building 20: a coat of white, red ochre in the doorways with white over it, both worn off in places and near the floor
        float gone = smoothstep(0.64, 0.84, q2.b * 0.7 + n2.a * 0.3 + smear * 0.12); vec3 wh = cPlaster * vec3(1.38, 1.42, 1.5) * (1.0 + smear * 0.12), oc = vec3(0.29, 0.122, 0.068) * (0.85 + 0.4 * q2.r + smear * 0.2); wh = mix(wh, wh * vec3(0.93, 0.88, 0.8), n2.g * 0.7);
        pl = mix(pl, wh, smoothstep(0.2, 0.42, fin) * (1.0 - 0.75 * gone)); pl = mix(pl, mix(oc, wh * 0.95, smoothstep(0.56, 0.68, q2.g * 0.7 + n2.r * 0.3)), smoothstep(0.7, 0.85, fin) * (1.0 - 0.5 * gone)); }
      pl *= mix(vec3(1.0), vec3(0.17, 0.14, 0.12), smoothstep(0.0, 1.0, vA.y * (0.75 + 0.5 * q2.r)) * 0.9 * step(0.05, vS.x));   // soot
      pl *= (0.80 + 0.36 * vS.z) * mix(vec3(1.03, 0.985, 0.92), vec3(0.985, 1.0, 1.035), fract(vS.z * 7.3));`], ['float w = vS.w * 2.0; vec3 way = w > 1.02 ? cRoad * (0.85 + 0.3 * g.r) : cWay * (0.72 + 0.56 * g.r); col = mix(col, way, smoothstep(0.25, 0.8, min(w, 1.0) + (n3.g - 0.5) * 0.3) * (w > 1.02 ? 1.0 : 0.8));', FIELD_GLSL], ['vS.w > 0.02; vec4 g', 'vS.w > 0.02 || vS.y > 0.05; vec4 g'], ['+ vS.y * 0.5 - steep', '+ 0.0 - steep'], ['smoothstep(0.5, 0.62, vS.y', 'smoothstep(0.5, 0.62, vS.y * step(0.3, vS.x)'], ['if (bare && far < 78.0) g2 = mix(textureGrad(tN, wq * 1.3', 'if (bare && far < 34.0) g2 = mix(textureGrad(tN, wq * 1.3'], ['1.0 - smoothstep(9.0, 34.0, dist)', '1.0 - smoothstep(7.0, 22.0, dist)'], ['uniform float fresh;', 'uniform float fresh; uniform vec3 cStraw, cGreen; uniform sampler2D tH, tQ;'], ['h2 = textureGrad(tP, u2, gx, gy).a; }', 'h2 = textureGrad(tP, u2, gx, gy).a; if (vS.x > 0.6) { vec2 ho = vec2(fract(vS.z * 17.3), fract(vS.z * 5.1)) * 2.0; h1 += (textureGrad(tH, (q + dx * m + ho) * 0.46, dx * 0.46, dy * 0.46).a - 0.5) * 0.8; h2 += (textureGrad(tH, (q + dy * m + ho) * 0.46, dx * 0.46, dy * 0.46).a - 0.5) * 0.8; h0 += 0.0; } }']];
export function* groundMaterial(opts = {}) {
  const S = opts.phone ? 256 : 512, U = { tP: { value: plaster(S) } }; yield; U.tG = { value: gravel(S) }; yield; U.tS = { value: soil(S) }; yield; U.tC = { value: cracks(512) }; yield; U.tN = { value: clouds(256) };
  U.bounce = LIGHT.bounce; U.fresh = { value: opts.fresh ? 1 : 0 };
  for (const [k, h] of Object.entries({ cPlaster: '#cfbe98', cPlaster2: '#b09265', cCrust: '#ab906f', cCrust2: '#977a5b', cGrey: '#b9aa93', cSand: '#cdb795', cSalt: '#e9e2d6', cRaw: '#a98a68', cSoil: '#b8a280', cPink: '#c2a686', cTorn: '#7f6a52', cMud: '#d0be9f', cWay: '#96897a', cRoad: '#6b6864' })) U[k] = { value: C(h) };
  if (opts.fresh) { yield; U.tH = { value: strokes(S) }; U.tQ = { value: fieldTable() }; }
  if (opts.fresh) for (const [k, h] of Object.entries(FRESH)) U[k] = { value: C(h) };
  else { for (const [k, h] of Object.entries(TODAY)) U[k] = { value: C(h) }; U.tL = { value: litterTile(S) }; yield; U.tM = { value: yield* landMap(opts.phone ? 1024 : 2048) }; U.tF = { value: yield* farTones() }; yield; }
  const m = new MeshLambertMaterial({ color: 0xffffff }); if (opts.fresh) m.shadowSide = DoubleSide;   // (a roof is one skin: it must cast from its upper face)
  m.userData.U = U;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; attribute vec2 aL; varying vec4 vS; varying vec2 vA; varying vec3 vW, vN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vS = aS; vA = aL; mat4 wM = modelMatrix;
      #ifdef USE_INSTANCING
        wM = modelMatrix * instanceMatrix;
      #endif
      vW = (wM * vec4(position, 1.0)).xyz; vN = normalize(mat3(wM) * normal);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vS; varying vec2 vA; varying vec3 vW, vN; uniform sampler2D tP, tG, tS, tC, tN; uniform vec3 cPlaster, cPlaster2, cCrust, cCrust2, cGrey, cSand, cSalt, cRaw, cSoil, cPink, cTorn, cMud, cWay, cRoad, bounce; uniform float fresh; float gP, gC, gS, gT, gE = 0.0, gY = 0.0; vec3 gN = vec3(0.0, 1.0, 0.0);
      vec2 qA, qR, dA, dB, rA, rB; float hG, hP, hC, hS;   // the face's own plane (and turned, on flat ground), a pixel's step in it, the surface heights`)
      .replace('#include <color_fragment>', `
      vec3 b = pow(abs(normalize(vN)), vec3(4.0)); b /= b.x + b.y + b.z; float far = length(vViewPosition), nearK = 1.0 - smoothstep(25.0, 90.0, far);
      vec2 wr = vec2(vW.x * 0.8253 + vW.z * 0.5646, vW.z * 0.8253 - vW.x * 0.5646), wq = vec2(vW.x * 0.342 - vW.z * 0.94, vW.x * 0.94 + vW.z * 0.342);   // turned grids: no rows along the axes
      vec4 n1 = vec4(0.5); if (max(vS.x, vS.z) < 0.97) n1 = textureGrad(tN, wr * 0.0047, dFdx(wr) * 0.0047, dFdy(wr) * 0.0047); vec4 n2 = texture2D(tN, wq * 0.029 + 0.31), n3 = texture2D(tN, wr * 0.23 + 0.7); { float up = smoothstep(50.0, 190.0, far); n3 = mix(n3, n2.wzyx, up); if (up > 0.0) n2 = mix(n2, texture2D(tN, wr * 0.0117 + 0.13), up * 0.8); } float calm = smoothstep(7.0, 42.0, far);
      float steep = 1.0 - smoothstep(0.72, 0.95, vN.y), mound = smoothstep(0.7, 3.0, vW.y + (n2.r - 0.5) * 1.5);
      vec3 wx = dFdx(vW), wy = dFdy(vW); bool flatTop = b.y > 0.5, facesX = b.x > b.z;
      qA = flatTop ? vW.xz : facesX ? vW.zy : vW.xy; dA = flatTop ? wx.xz : facesX ? wx.zy : wx.xy; dB = flatTop ? wy.xz : facesX ? wy.zy : wy.xy;
      mat2 turn = mat2(0.8253, -0.5646, 0.5646, 0.8253); qR = flatTop ? turn * qA : qA; rA = flatTop ? turn * dA : dA; rB = flatTop ? turn * dB : dB;
      bool bare = max(vS.x, vS.z) < 0.97 || vS.w > 0.02; vec4 g = vec4(0.5); if (bare && far < 78.0) g = mix(textureGrad(tG, qR * 0.95, rA * 0.95, rB * 0.95), g, calm); hG = g.a; vec4 g2 = vec4(0.5); if (bare && far < 78.0) g2 = mix(textureGrad(tN, wq * 1.3 + 0.37, rA * 1.3, rB * 1.3), g2, calm);
      // the mound: warm brown crust, greyer and paler where the wind has swept it, redder on slopes
      vec3 crust = mix(mix(cCrust, cCrust2, smoothstep(0.2, 0.9, n2.g)), cGrey, smoothstep(0.42, 0.8, n1.b) * 0.6 * (1.0 - steep));
      crust = mix(crust, cCrust2 * vec3(1.12, 0.98, 0.86), steep * 0.45); crust *= 0.93 + 0.14 * n3.b;
      vec3 sand = mix(cSand, cGrey, smoothstep(0.45, 0.85, n1.g) * 0.55) * (0.9 + 0.2 * n2.b);
      vec3 col = mix(sand, crust, mound); float tone = mix(1.0, dot(g.rgb, vec3(0.333)) * 2.0, 0.85);
      vec3 grit = mix(vec3(1.0), g.rgb * 2.0, 0.9) * mix(1.0, 0.82 + 0.36 * g2.g, 0.75); col *= mix(vec3(1.0), grit, mix(0.35, 1.0, mound)); 
      // salt: a white bloom in hollows and washes
      float s = (1.0 - 0.45 * smoothstep(90.0, 400.0, far)) * smoothstep(0.66, 1.0, n2.a * 0.5 + n1.a * 0.42 + n3.r * 0.3 + vS.y * 0.5 - steep * 0.5 - mound * 0.12 + (1.0 - vA.x) * 0.2);
      col = mix(col, cSalt * (0.86 + 0.2 * n3.g), s * 0.55);
      // raw earth: trench walls; the floors: pale trodden silt, pinkish where water has stood, torn and dark in places
      float dug = clamp(max(vS.x, vS.z), 0.0, 1.0); col = mix(col, crust * 1.06, s * 0.45 * dug); vec4 so = vec4(0.5); if (vS.z > 0.02 && far < 78.0) so = mix(textureGrad(tS, qR * 0.71, rA * 0.71, rB * 0.71), so, calm); hS = so.a;
      vec3 raw = cRaw * (0.75 + 0.6 * n3.a) * mix(1.0, so.r * 2.0, 0.9);
      vec3 flo = mix(cSoil, cPink, smoothstep(0.45, 0.8, n3.g + (n2.r - 0.5) * 0.5) * 0.7) * (0.84 + 0.26 * n3.a) * (1.0 - 0.3 * smoothstep(0.5, 0.8, n2.g + (n3.r - 0.5) * 0.6)) * mix(1.0, so.r * 2.05, 0.95);
      float torn = smoothstep(0.25, 0.6, vA.y + (so.a - 0.5) * 0.5 * step(0.02, vA.y) + (n3.r - 0.5) * 0.5 * step(0.02, vA.y)); flo = mix(flo, cTorn * (0.75 + 0.6 * n3.b) * mix(1.0, so.r * 2.0, 1.2), torn * (0.35 + 0.5 * smoothstep(0.35, 0.65, n2.g + (n3.g - 0.5) * 0.7))); gT = torn;
      raw = mix(raw, flo, 1.0 - steep); col = mix(col, raw, vS.z); gS = vS.z;
      // floors where rain has stood: pale mud in fine plates
      vec4 ck = vec4(0.5); if (vS.y > 0.02) ck = textureGrad(tC, vW.xz * 0.55, wx.xz * 0.55, wy.xz * 0.55); hC = ck.a; float wet = smoothstep(0.5, 0.62, vS.y + (n3.b - 0.5) * 0.9 + (so.a - 0.5) * 0.25) * (1.0 - steep) * step(0.02, dug) * (1.0 - torn);
      vec3 mud = mix(cMud, cPink * 1.06, smoothstep(0.4, 0.8, n3.r) * 0.6) * mix(1.0, ck.r * 2.0, 0.92 - 0.55 * smoothstep(8.0, 45.0, far)) * (0.95 + 0.1 * so.r); col = mix(col, mud, wet); gC = wet;
      // plaster
      vec4 p = vec4(0.5); if (vS.x > 0.03 && far < 56.0) p = mix(vec4(0.5), textureGrad(tP, qA * 0.95, dA * 0.95, dB * 0.95), 1.0 - smoothstep(18.0, 56.0, far)); hP = p.a; float pk = smoothstep(0.38, 0.56, vS.x + (n3.r - 0.5) * 0.3 + (p.a - 0.5) * 0.2 + (so.a - 0.5) * 0.3 * step(0.02, vS.z));
      vec3 pl = mix(cPlaster, cPlaster2, clamp(smoothstep(0.45, 0.95, n2.b) * 0.3 + (1.0 - vA.x) * 0.9 + steep * 0.3 + (n3.a - 0.5) * 0.5, 0.0, 1.0)); pl = mix(pl, cGrey * 1.14, smoothstep(0.55, 0.9, n3.g) * 0.12 * b.y);
      pl *= mix(vec3(1.0), p.rgb * 2.0, 0.98) * (0.95 + 0.1 * n3.b); col = mix(col, pl, pk * (1.0 - wet * 0.8)); gP = pk;
      // tracks and road
      float w = vS.w * 2.0; vec3 way = w > 1.02 ? cRoad * (0.85 + 0.3 * g.r) : cWay * (0.72 + 0.56 * g.r); col = mix(col, way, smoothstep(0.25, 0.8, min(w, 1.0) + (n3.g - 0.5) * 0.3) * (w > 1.02 ? 1.0 : 0.8)); 
      diffuseColor.rgb *= col;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (gE > 0.0) normal = normalize(mix(normal, (viewMatrix * vec4(gN, 0.0)).xyz, gE));
      { float dist = length(vViewPosition), fade = 1.0 - smoothstep(9.0, 34.0, dist); if (fade > 0.0) {   // the relief of the surface: height a pixel on, and a pixel up
        int kind = gP > 0.5 ? 0 : gC > 0.5 ? 1 : gS > 0.5 ? 2 : 3; vec2 q = kind < 2 ? qA : qR, dx = kind < 2 ? dA : rA, dy = kind < 2 ? dB : rB;
        float k = kind == 0 ? 0.95 : kind == 1 ? 0.55 : kind == 2 ? 0.71 : 0.95, a = kind == 0 ? 0.0042 : kind == 1 ? 0.007 : kind == 2 ? 0.010 + 0.02 * gT : 0.004, h0 = (kind == 0 ? hP : kind == 1 ? hC : kind == 2 ? hS : hG) * a, h1, h2;
        float m = max(1.0, 0.0016 / max(1e-5, max(length(dx), length(dy)))); vec2 u1 = (q + dx * m) * k, u2 = (q + dy * m) * k, gx = dx * k, gy = dy * k;
        if (kind == 0) { h1 = textureGrad(tP, u1, gx, gy).a; h2 = textureGrad(tP, u2, gx, gy).a; } else if (kind == 1) { h1 = textureGrad(tC, u1, gx, gy).a; h2 = textureGrad(tC, u2, gx, gy).a; } else if (kind == 2) { h1 = textureGrad(tS, u1, gx, gy).a; h2 = textureGrad(tS, u2, gx, gy).a; } else { h1 = textureGrad(tG, u1, gx, gy).a; h2 = textureGrad(tG, u2, gx, gy).a; } h1 *= a; h2 *= a;
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
        vec3 gr = sign(det) * ((h1 - h0) / m * r1 + (h2 - h0) / m * r2) * fade; normal = normalize(abs(det) * normal - gr); } }`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vA.x; reflectedLight.directDiffuse *= 0.55 + 0.45 * vA.x; reflectedLight.indirectDiffuse += diffuseColor.rgb * bounce * (0.35 + 0.65 * vA.x) * (1.0 - 0.5 * max(0.0, vN.y));');
    if (!opts.fresh) { const F = sh.fragmentShader, a = F.indexOf('vec3 b = pow(abs(normalize(vN))'), z = F.indexOf('diffuseColor.rgb *= col;') + 24; sh.fragmentShader = (F.slice(0, a) + COLOR + F.slice(z)).replace('varying vec4 vS;', `varying vec4 vS;\n${PARS}`); }
    if (opts.fresh) sh.fragmentShader = sh.fragmentShader.replace('reflectedLight.indirectDiffuse *= vA.x;', 'reflectedLight.indirectDiffuse *= vA.x * mix(vec3(1.0), vec3(1.03, 0.98, 0.9), max(0.0, vN.y) * (1.0 - smoothstep(0.45, 0.75, vA.x)));');   // (inside, the light on a floor comes off the walls)
    if (opts.fresh) {   // firelight (whole/fire-light.js); a doorway drawn from afar is a dark spot by day and glows by night in the houses that are awake
      uniforms(sh.uniforms); sh.vertexShader = sh.vertexShader.replace('attribute vec4 aS;', `${VERT[0]} attribute vec4 aS;`).replace('vS = aS;', `${VERT[1]} vS = aS;`);
      sh.fragmentShader = sh.fragmentShader.replace('varying vec4 vS;', `${FRAG}\n varying vec4 vS;`).replace('#include <lights_fragment_begin>', NO_POINTS)
        .replace('* (1.0 - 0.5 * max(0.0, vN.y));', '* (1.0 - 0.5 * max(0.0, vN.y));\nif (uGlow > 0.0) reflectedLight.indirectDiffuse += diffuseColor.rgb * firelight(vW, normalize(vN)) + uFireCol * (uDark * smoothstep(0.112, 0.1, vA.x) * step(0.42, fract(vS.z * 41.7)) * (0.5 + 0.5 * fract(vS.z * 97.3)) * 0.5);');
    }
    if (opts.fresh) for (const [a, b] of CITY) sh.fragmentShader = sh.fragmentShader.replace(a, b);
  };
  m.customProgramCacheKey = () => (opts.fresh ? 'sokhteh-city-20' : 'sokhteh-ground-13'); return m;
}
// a geometry of another part in this material: how much of it is plaster, salt, raw earth, and the light it gets
export function skin(g, coat = 1, salt = 0, raw = 0, ao = 1) { const n = g.attributes.position.count, a = new Float32Array(n * 4), l = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 4] = coat; a[i * 4 + 1] = salt; a[i * 4 + 2] = raw; l[i * 2] = ao; } g.setAttribute('aS', new BufferAttribute(a, 4)); g.setAttribute('aL', new BufferAttribute(l, 2)); g.deleteAttribute('uv'); return g; }
export function build(ctx) { const g = groundMaterial({}); let r; do r = g.next(); while (!r.done); return r.value; }
