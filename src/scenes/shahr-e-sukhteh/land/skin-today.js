// What the ground of today looks like, as shader text for material.js: first the land (crust, sherds, stream silt, salt, dug earth, floors), then
// the coat of mud and straw on the walls. Each kind is only worked out where it lies, and the fine textures only near by: the eye sees no more.
// Seen on: c2016-11, -12, -15, -18, -19, -20, c2019-04, -19, -23 and the satellite image. Colours: PLAN.md, "Colours".
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping } from 'three';
import { rng } from '../../../tex.js';
import { MAP } from './map.js';
export const TODAY = { cPlaster: '#cdbd9a', cPlaster2: '#b8a27a', cCoatGrey: '#b7aa92', cBrick: '#b09472', cFloor: '#bba888', cCrust: '#cfb893', cCrust2: '#b79f7f', cDark: '#93866f', cSilt: '#d3c3a6', cBroken: '#8f7050', cShard: '#a47a57' };
// 1.6 m square of flat sherds lying close, RGB their colours with a shadow at the edge, A = the rank of each: the thinner the litter, the fewer are drawn
export function litterTile(S = 512) {
  const r = rng(907), c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }), a = document.createElement('canvas'); a.width = a.height = S; const h = a.getContext('2d', { willReadFrequently: true }), z = S / 512;
  g.fillStyle = '#7d6048'; g.fillRect(0, 0, S, S); h.fillStyle = '#000'; h.fillRect(0, 0, S, S);
  const C = ['#bd9c7c', '#ab7c61', '#cbb08c', '#a06f58', '#d3bd98', '#988672', '#b48a6c', '#a9957c', '#86705f', '#c4a582', '#947460'];
  for (let i = 0; i < 1500; i++) {
    const big = i > 900 ? 1 : 0.45, x = r() * S, y = r() * S, q = (3.4 + Math.pow(r(), 2.4) * 9.5) * big * z, k = 4 + (r() * 3 | 0), t = r() * 6.28, sq = 0.6 + r() * 0.4, f = []; for (let j = 0; j < k; j++) { const b = t + (j + r() * 0.6) / k * 6.28, u = q * (0.75 + r() * 0.35); f.push([Math.cos(b) * u, Math.sin(b) * u * sq]); }
    const col = C[(r() * C.length) | 0], v = 40 + Math.floor(r() * 215); for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = x + ox, Y = y + oy; if (X < -20 || Y < -20 || X > S + 20 || Y > S + 20) continue; const path = (g2, e, s) => { g2.beginPath(); f.forEach((p, j) => (j ? g2.lineTo(X + e + p[0] * s, Y + e + p[1] * s) : g2.moveTo(X + e + p[0] * s, Y + e + p[1] * s))); g2.closePath(); g2.fill(); };
      g.fillStyle = '#3a291d'; path(g, 1.3 * z, 1.08); g.fillStyle = col; path(g, 0, 1); g.globalAlpha = 0.25; g.fillStyle = '#ffeccc'; path(g, -0.5 * z, 0.7); g.globalAlpha = 1; h.fillStyle = `rgb(${v},${v},${v})`; path(h, 0.6 * z, 1.1); }
  }
  const D = g.getImageData(0, 0, S, S).data, A = h.getImageData(0, 0, S, S).data; for (let i = 3; i < D.length; i += 4) D[i] = A[i - 3];
  const t = new DataTexture(new Uint8Array(D.buffer), S, S, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
export const PARS = `uniform sampler2D tM, tF, tL; uniform vec3 cCoatGrey, cBrick, cFloor, cDark, cSilt, cBroken, cShard;
  vec4 mapAt(vec2 p, vec2 dx, vec2 dy) { vec2 q = (p - vec2(${MAP.x}.0, ${MAP.z}.0)) / ${2 * MAP.half}.0; float in1 = step(max(abs(q.x), abs(q.y)), 0.497);
    if (in1 > 0.5) return textureGrad(tM, q + 0.5, dx / ${2 * MAP.half}.0, dy / ${2 * MAP.half}.0); vec2 f = p / 4400.0; float o = smoothstep(0.43, 0.5, max(abs(f.x), abs(f.y))); return vec4(0.0, 0.0, mix(textureGrad(tF, clamp(f + 0.5, 0.0, 1.0), dx / 4400.0, dy / 4400.0).r, 0.72, o), 0.0); }`;
export const COLOR = `
  vec3 N = normalize(vN), b = pow(abs(N), vec3(4.0)); b /= b.x + b.y + b.z; float far = length(vViewPosition);
  vec2 wr = vec2(vW.x * 0.8253 + vW.z * 0.5646, vW.z * 0.8253 - vW.x * 0.5646), wq = vec2(vW.x * 0.342 - vW.z * 0.94, vW.x * 0.94 + vW.z * 0.342);   // turned grids: no rows along the axes
  vec3 wx = dFdx(vW), wy = dFdy(vW); bool flatTop = b.y > 0.5, facesX = b.x - b.z > (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.4; float steep = 1.0 - smoothstep(0.72, 0.95, N.y), calm = smoothstep(9.0, 42.0, far);
  qA = flatTop ? vW.xz : facesX ? vW.zy : vW.xy; dA = flatTop ? wx.xz : facesX ? wx.zy : wx.xy; dB = flatTop ? wy.xz : facesX ? wy.zy : wy.xy;
  mat2 turn = mat2(0.8253, -0.5646, 0.5646, 0.8253); qR = flatTop ? turn * qA : qA; rA = flatTop ? turn * dA : dA; rB = flatTop ? turn * dB : dB;
  vec4 n2 = texture2D(tN, wq * 0.029 + 0.31), n3 = mix(flatTop ? textureGrad(tN, wr * 0.23 + 0.7, rA * 0.23, rB * 0.23) : textureGrad(tN, qA * 0.23 + 0.7, dA * 0.23, dB * 0.23), n2.wzyx, smoothstep(35.0, 150.0, far)); vec3 col = cCrust; gP = gC = gS = gT = 0.0; hG = hP = hC = hS = 0.5; float pk = smoothstep(0.38, 0.56, vS.x + (n3.r - 0.5) * 0.3), dug = max(vS.x, vS.z), wet = 0.0;
  if (pk < 0.99) {
    if (dug < 0.98) {   // the land
      vec4 mp = mapAt(vW.xz, wx.xz, wy.xz); float up = smoothstep(60.0, 260.0, far), t = mp.b + (n2.g - 0.5) * (0.4 - 0.25 * up) + (n3.b - 0.5) * 0.16 * (1.0 - up), mound = smoothstep(0.7, 3.0, vW.y + (n2.r - 0.5) * 1.5), low = 1.0 - mound;
      float silt = clamp(max(mp.r * 0.95 * (0.6 + 0.8 * n3.g) * smoothstep(8.0, 30.0, far), vS.y * (1.0 - dug)), 0.0, 1.0) * (1.0 - 0.92 * steep), side = max(vA.y, mp.g * smoothstep(20.0, 70.0, far) * (1.0 - mp.r)) * (1.0 - dug); side = max(side, steep * smoothstep(0.02, 0.2, vS.y + vA.y) * (1.0 - dug));
      float air = smoothstep(120.0, 500.0, far); vec3 crust = mix(cCrust, cCrust2, 0.5 + (smoothstep(0.25, 0.85, n2.g) - 0.5) * (1.0 - 0.7 * up)); crust = mix(crust, cDark, smoothstep(0.55, 0.0, t) * (0.35 + 0.35 * air)); crust *= 1.0 - 0.24 * air; crust = mix(crust, cCrust2 * vec3(1.04, 0.98, 0.91), steep * 0.45) * (0.87 + 0.26 * n3.b);
      vec4 g = vec4(0.5); if (far < 48.0) g = mix(textureGrad(tG, qR * 0.95, rA * 0.95, rB * 0.95), g, calm); hG = g.a; crust *= mix(vec3(1.0), g.rgb * 2.0, 0.9);
      col = mix(mix(cDark * 1.08, cSand, smoothstep(0.12, 0.5, t)), crust, mound); 
      if (far < 26.0) {   // the crust near by: thin cracks where rain has sealed it
        float where = smoothstep(0.5, 0.62, n2.b + (n3.a - 0.5) * 0.5 + silt * 0.5) * (1.0 - steep) * (1.0 - smoothstep(12.0, 26.0, far)); if (where > 0.0) { vec4 ck = textureGrad(tC, wr * 0.42, rA * 0.42, rB * 0.42); col *= mix(1.0, 0.58 + 0.84 * ck.r, where * 0.85); } }
      float lit = mp.a * (0.55 + 0.9 * n3.a) * (1.0 - silt); if (lit > 0.03) {   // sherds: single ones near by, a red-brown bloom from afar
        vec3 bloom = mix(col, cShard * (0.85 + 0.3 * n3.r), lit * 0.42); if (far < 27.0) { vec4 L = textureGrad(tL, wq * 0.62, vec2(wx.x * 0.342 - wx.z * 0.94, wx.x * 0.94 + wx.z * 0.342) * 0.62, vec2(wy.x * 0.342 - wy.z * 0.94, wy.x * 0.94 + wy.z * 0.342) * 0.62); float on = smoothstep(1.0 - lit * 0.9, 1.2 - lit * 0.9, L.a); col = mix(mix(col, mix(vec3(dot(L.rgb * L.rgb, vec3(0.4, 0.4, 0.2))) * vec3(1.16, 1.0, 0.8), L.rgb * L.rgb, 0.7) * vec3(1.34, 1.2, 1.0), on), bloom, smoothstep(7.0, 27.0, far)); hG = mix(hG, 0.75, on); } else col = bloom; }
      col = mix(col, cBroken * (0.72 + 0.6 * n3.a), side * 0.85);
      col = mix(col, cSilt * (0.86 + 0.24 * n3.g) * mix(1.0, g.r * 2.0, 0.35), smoothstep(0.12, 0.75, silt + (n3.r - 0.5) * 0.25) * 0.85);   // the beds: pale silt
      float s = max(smoothstep(0.62, 0.86, t + (n3.r - 0.5) * 0.3) * low, smoothstep(0.62, 1.0, silt * 0.75 + (n2.a - 0.5) * 0.9 + (n3.r - 0.5) * 0.3) * 0.8) * (1.0 - steep); col = mix(col, cSalt * (0.84 + 0.22 * n3.g), s * 0.72);   // salt only where water stood
    }
    if (dug > 0.02 && vS.z > 0.02) {   // dug: trench walls, floors of trodden silt, torn and dark in places, and mud plates where rain has stood
      vec4 so = vec4(0.5); if (far < 55.0) so = mix(textureGrad(tS, qR * 0.71, rA * 0.71, rB * 0.71), so, calm); hS = so.a; vec3 raw = cRaw * (0.75 + 0.6 * n3.a) * mix(1.0, so.r * 2.0, 0.9);
      vec3 flo = mix(cSoil, cPink, smoothstep(0.45, 0.8, n3.g + (n2.r - 0.5) * 0.5) * 0.7) * (0.84 + 0.26 * n3.a) * (1.0 - 0.3 * smoothstep(0.5, 0.8, n2.g + (n3.r - 0.5) * 0.6)) * mix(1.0, so.r * 2.05, 0.95);
      float torn = smoothstep(0.25, 0.6, vA.y + ((so.a - 0.5) * 0.5 + (n3.r - 0.5) * 0.5) * step(0.02, vA.y)); flo = mix(flo, cTorn * (0.75 + 0.6 * n3.b) * mix(1.0, so.r * 2.0, 1.2), torn * (0.35 + 0.5 * smoothstep(0.35, 0.65, n2.g + (n3.g - 0.5) * 0.7))); gT = torn; raw = mix(raw, flo, 1.0 - steep); col = mix(col, raw, vS.z); gS = vS.z;
      if (vS.y > 0.02) { vec4 ck = textureGrad(tC, vW.xz * 0.55, wx.xz * 0.55, wy.xz * 0.55); wet = smoothstep(0.5, 0.62, vS.y + (n3.b - 0.5) * 0.9 + (so.a - 0.5) * 0.25) * (1.0 - steep) * (1.0 - torn); vec3 mud = mix(cMud, cPink * 1.06, smoothstep(0.4, 0.8, n3.r) * 0.6) * mix(1.0, ck.r * 2.0, 0.92 - 0.55 * smoothstep(8.0, 45.0, far)) * (0.95 + 0.1 * so.r); col = mix(col, mud, wet); if (wet > 0.5) { hC = ck.a; gC = wet; } } }
    float w = vS.w * 2.0; if (w > 0.02) { vec3 way = w > 1.02 ? cRoad * (0.85 + 0.3 * n3.r) : cWay * (0.72 + 0.56 * n3.r); col = mix(col, way, smoothstep(0.25, 0.8, min(w, 1.0) + (n3.g - 0.5) * 0.3) * (w > 1.02 ? 1.0 : 0.8)); }
  }
  if (pk > 0.01) {   // the coat, seen in the face's own plane: the noises above lie on the ground and would run down a wall as curtains
    vec4 q1 = textureGrad(tN, qA * 0.061 + 0.17, dA * 0.061, dB * 0.061), q2 = textureGrad(tN, qA * 0.27 + 0.4, dA * 0.27, dB * 0.27), p = vec4(0.5); if (far < 40.0) p = mix(textureGrad(tP, qA * 0.95, dA * 0.95, dB * 0.95), p, calm); hP = p.a;
    float wall = smoothstep(0.7, 0.9, vS.x), along = facesX ? vW.z : vW.x, foot = 1.0 - vA.x; vec3 pl = mix(cPlaster, cPlaster2, clamp(smoothstep(0.35, 0.8, q1.b) * 0.55 + foot * 1.3 + steep * 0.18 + (q2.a - 0.5) * 0.45, 0.0, 1.0));
    pl = mix(pl, cCoatGrey, smoothstep(0.5, 0.68, q1.g + (q2.b - 0.5) * 0.35) * 0.5); pl *= 1.0 + smoothstep(0.6, 0.64, q1.a + (q2.r - 0.5) * 0.25) * 0.07;   // grey and pale areas: coats of different years
    if (steep > 0.05) {
      float runs = textureGrad(tN, vec2(along * 0.75, vW.y * 0.045), vec2(facesX ? wx.z : wx.x, 0.0) * 0.75, vec2(facesX ? wy.z : wy.x, wy.y * 0.06) * 0.75).g; pl *= 1.0 - steep * smoothstep(0.55, 0.85, runs) * 0.07;   // rain
      float m = q1.r * 0.62 + q2.g * 0.38 + (p.a - 0.5) * 0.03 + foot * 0.12 - 0.3 * smoothstep(48.0, 36.0, distance(vW.xz, vec2(260.0, -492.0))), off = smoothstep(0.735, 0.75, m) * steep * smoothstep(0.1, 0.6, abs(b.x - b.z)); if (off > 0.0) {   // the coat has fallen (hardly at Building 1, photo c2016-11): brown wall, its courses still to be seen
        float row = vW.y / 0.115, c = fract(row), u = along / 0.44 + 0.5 * mod(floor(row), 2.0), j = max(smoothstep(0.36, 0.5, abs(c - 0.5)), smoothstep(0.455, 0.5, abs(fract(u) - 0.5))) * (1.0 - smoothstep(10.0, 28.0, far)); vec3 br = cBrick * (0.82 + 0.4 * q2.r) * (0.94 + 0.12 * fract(floor(u) * 0.37 + floor(row) * 0.61)) * mix(1.0, p.r * 2.0, 0.7); br = mix(br, cRaw * 1.02, j * 0.55 * smoothstep(0.3, 0.6, q2.b));
        pl = mix(pl, br * mix(0.62, 1.0, smoothstep(0.741, 0.783, m)), off); hP = mix(hP, hP * 0.6, off); }
      vec2 hc = vec2(along * 0.55, vW.y * 0.9), hi = floor(hc); float hr = fract(sin(dot(hi, vec2(12.9898, 78.233))) * 43758.5453); if (hr > 0.94) { vec2 hp = (fract(hc) - vec2(0.3 + 0.4 * fract(hr * 57.0), 0.5)) / vec2(0.55, 0.9); float rr = 0.022 + 0.03 * fract(hr * 131.0); pl *= mix(1.0, 0.3, (1.0 - smoothstep(rr * 0.8, rr, length(hp * vec2(1.0, 0.85)) + (q2.r - 0.5) * 0.02 + (p.a - 0.5) * 0.03)) * steep * wall); }   // holes of wasps, birds and beam ends
    } else if (far < 24.0 && wall > 0.0) { float cr = textureGrad(tC, qR * 0.13, rA * 0.13, rB * 0.13).r; pl *= mix(1.0, 0.5 + cr, smoothstep(0.45, 0.6, q1.r) * wall * 0.8 * (1.0 - smoothstep(10.0, 24.0, far))); }   // long cracks on the tops
    pl = mix(cFloor * (0.86 + 0.28 * q2.a), pl, wall); pl *= mix(vec3(1.0), p.rgb * 2.0, mix(0.6, 0.85, wall)); col = mix(col, pl, pk * (1.0 - wet * 0.8)); gP = pk; if (pk > 0.5 && wet < 0.5) gC = 0.0; }
  diffuseColor.rgb *= col;`;
