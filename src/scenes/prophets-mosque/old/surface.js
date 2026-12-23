// The material of the old hall inside. The hall is lamp-lit day and night: a soft white light from the strip lights and lanterns, taken from a painted
// map of the floor (light-map.js: where the lamps hang, what stands on the carpet), and a painted picture of the hall itself (env in light-map.js) that
// gilding, polished shafts and marble mirror. Fine drawing comes from sheets painted in code (sheets.js) once a visitor comes near; until
// then each sheet is one pixel of its mean colour. The fraction of aK darkens a vertex (0..0.9): corners, undersides, the foot of things.
import { ShaderMaterial, UniformsUtils, UniformsLib, DoubleSide, DataTexture, SRGBColorSpace, NoColorSpace, Mesh } from 'three';
import { tag, partU } from '../surface.js';
export { tag };
export const meta = {
  id: 'prophets-mosque/old-surface', name: { fa: 'مصالح تالار کهن', en: 'Materials of the old hall' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 0, d: 0, h: 0 },
  sources: ['places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 2 },
};
export const O = {
  PINK: 0, SHAFT: 1, GOLD: 2, GOLDR: 3, MARBLE: 4, PANEL: 5, DOME: 6, PEND: 7, TILE: 8, GREY: 9, WOOD: 10, BOOKS: 11, BLACK: 12, BROWN: 13, GREEN: 14, CARPET: 15, LIGHT: 16, ENAMEL: 17, CRYSTAL: 18,
  STARS: 19, SCREEN: 20, SILVER: 21, FRONT: 22, BOARD: 23, RED: 24, PLASTER: 25, GRID: 26, DARK: 27, BLUE: 28, CREAM: 29, FRET: 30, SCREENG: 31, STONE: 32, BULB: 33,
};
// the floor map's frame: x0, z0, width, depth (metres)
export const FRAME = [-44, -80, 96, 60];
const px = (r, g, b, srgb = true) => { const t = new DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.needsUpdate = true; return t; };
// sheet name -> uniform and its one-pixel stand-in
const SHEETS = { dome: px(70, 84, 92), bloom: px(190, 170, 150), wall: px(90, 120, 90), marble: px(205, 198, 180), front: px(120, 112, 90), screen: px(110, 88, 38), board: px(24, 78, 48), carpet: px(110, 26, 32), relief: px(128, 128, 128, false), floor: px(255, 150, 0, false), env: px(120, 105, 90), enamel: px(235, 232, 225) };
let shared = null;
export function oldSurface(U) {
  if (shared && shared.userData.U === U) return shared;
  const m = new ShaderMaterial({
    uniforms: UniformsUtils.merge([UniformsLib.fog, {}]), fog: true, side: DoubleSide,
    vertexShader: `attribute float aK; varying float vK; varying vec3 vW; varying vec3 vN; varying vec2 vU; varying vec3 vO;
      #include <fog_pars_vertex>
      void main(){ vK = aK; vU = uv; vO = position; vec4 q = vec4(position, 1.0); vec3 n = normal;
        #ifdef USE_INSTANCING
        q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
        #endif
        vec4 w = modelMatrix * q; vW = w.xyz; vN = normalize(mat3(modelMatrix) * n); vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D tNoise, tDome, tBloom, tWall, tMarble, tFront, tScreen, tBoard, tCarpet, tRelief, tFloor, tEnv, tEnamel; varying float vK; varying vec3 vW; varying vec3 vN; varying vec2 vU; varying vec3 vO;
      #include <common>
      #include <fog_pars_fragment>
      float nz(vec2 p){ return texture2D(tNoise, p).r; }
      vec4 n4(vec2 p){ return texture2D(tNoise, p); }
      float ln(float d, float w, float a){ return (1.0 - smoothstep(w, w + a, abs(d))) * min(1.0, 2.2 * w / (w + a)); }
      // what a mirror in direction r sees; l: how blunt (0 sharp .. 6)
      vec3 room(vec3 r, float l){ vec2 e = vec2(atan(r.z, r.x) * 0.15915 + 0.5, acos(clamp(r.y, -1.0, 1.0)) * 0.31831); vec3 c = textureLod(tEnv, vec2(e.x, 1.0 - e.y), l).rgb; float b = min(c.r, min(c.g, c.b)); return c * (1.0 + 5.0 * b * b * b); }
      // a surface pressed by a height drawn on a sheet: h0 here, hx and hy one pixel on
      vec3 press(vec3 n, float h0, float hx, float hy, float k){ vec3 a = dFdx(vW), b = dFdy(vW), r1 = cross(b, n), r2 = cross(n, a); float d = dot(a, r1); vec3 g = sign(d) * ((hx - h0) * r1 + (hy - h0) * r2) * k; return normalize(abs(d) * n - g); }
      vec3 rel(vec3 n, vec2 p, int ch, float k, out float h){ vec2 dx = dFdx(p), dy = dFdy(p); vec3 a = texture2D(tRelief, p).rgb, b = texture2D(tRelief, p + dx).rgb, c = texture2D(tRelief, p + dy).rgb; h = a[ch]; return press(n, a[ch], b[ch], c[ch], k); }
      vec3 veins(vec2 p, vec3 base, vec3 ink, float k){ vec4 w = n4(p * 0.13); vec2 q = p + (w.xy - 0.5) * 2.6; float a = abs(n4(q * 0.17).r - 0.5), b = abs(n4(q * 0.45 + 0.37).g - 0.5); float v = smoothstep(0.045, 0.0, a) * 0.7 + smoothstep(0.03, 0.0, b) * 0.35; return mix(base * (0.92 + 0.16 * w.b), ink, v * k); }
      void main(){
        int k = int(vK + 0.02); float occ = 1.0 - clamp(fract(vK + 0.02) - 0.02, 0.0, 0.92); vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), V = normalize(cameraPosition - vW), an = abs(n);
        float D = distance(cameraPosition, vW), close = 1.0 - smoothstep(7.0, 16.0, D);
        vec2 p = an.y > 0.75 ? vW.xz : (an.x > an.z ? vW.zy : vW.xy);
        vec3 c = vec3(0.7); float f0 = 0.0, blunt = 3.0, met = 0.0, em = 0.0;   // f0: mirror share straight on; met: gilding, whose mirror takes its colour
        const vec3 AU = vec3(0.86, 0.60, 0.225), PK = vec3(0.60, 0.415, 0.345);
        // (in groups, so that a pixel passes few questions)
        if (k < 8) {
        if (k == 0) { c = PK * (0.95 + 0.1 * nz(p * 0.5)); f0 = 0.012; blunt = 5.0; }
        else if (k == 1) { // the shafts: rose marble under a glossy coat, faint clouds and veins, the skin slightly uneven (p2-raw06, p2-raw07)
          vec2 q = vec2(vU.x * 2.3, vW.y) + vec2(floor(vO.x * 0.0) + dot(floor(vW.xz * 0.2), vec2(3.1, 1.7)), 0.0); c = veins(q * 0.8, vec3(0.625, 0.445, 0.375), vec3(0.45, 0.27, 0.215), 0.38); vec4 w = n4(q * 1.7), w2 = n4(q * 5.0); n = normalize(n + (w.rgb - 0.5) * 0.035 + (w2.rgb - 0.5) * 0.030 * close); f0 = 0.030; blunt = 2.6; }
        else if (k == 2) { c = AU; met = 1.0; blunt = 2.3; vec3 w = n4(p * 0.9).rgb - 0.5; n = normalize(n + w * 0.045); }
        else if (k == 3) { float h; n = rel(n, vU * 1.6, 0, 0.012 + 0.0 * D, h); c = mix(AU * 0.42, AU * 1.05, smoothstep(0.25, 0.7, h)); met = 1.0; blunt = 2.4; }
        else if (k == 4) { c = veins(p * 1.2, vec3(0.735, 0.715, 0.67), vec3(0.42, 0.41, 0.40), 0.35); f0 = 0.032; blunt = 2.6; }
        else if (k == 5) { vec4 t = texture2D(tMarble, vU); c = t.rgb * (0.94 + 0.1 * nz(p * 1.3)); met = smoothstep(0.10, 0.26, (c.r - c.b) / max(c.r, 0.05) - 0.33) * step(0.12, c.g) * 0.75; c = mix(c, c * 1.5, met); f0 = 0.032; blunt = 2.2; }
        else if (k == 6) { c = texture2D(tDome, vU).rgb; f0 = 0.008; blunt = 5.0; }
        else if (k == 7) { // a pendentive: rose, a green and a dark line along its edges, a bouquet in its middle; from the place in the unit bay (p2-raw06)
          vec2 a = abs(vO.xz); float r = length(a), s = 0.7071 * (0.7854 - asin(min(1.0, max(a.x, a.y) / 0.7071))), cr = 0.7071 * (asin(min(1.0, r / 0.7071)) - 0.619), d = min(s - 0.052, cr - 0.004), w = fwidth(d) + 0.0008;
          c = vec3(0.50, 0.355, 0.285); vec2 b = vec2((vO.x * vO.z > 0.0 ? a.x - a.y : a.y - a.x) / 0.30 + 0.5, 1.0 - (cr - 0.035) / 0.36); if (b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0) { vec4 t = texture2D(tBloom, b); c = mix(c, t.rgb, t.a); }
          c = mix(c, vec3(0.045, 0.045, 0.05), ln(d - 0.040, 0.0022, w)); c = mix(vec3(0.62, 0.60, 0.55), c, smoothstep(0.034, 0.034 + w, d)); c = mix(vec3(0.03, 0.035, 0.04), c, smoothstep(0.024, 0.024 + w, d)); c = mix(vec3(0.035, 0.22, 0.165), c, smoothstep(0.021, 0.021 + w, d)); c = mix(vec3(0.60, 0.585, 0.55), c, smoothstep(0.008, 0.008 + w, d)); c = mix(PK, c, smoothstep(0.0, w, d)); f0 = 0.008; blunt = 5.0; }
        } else if (k < 15) {
        if (k == 8) { c = texture2D(tWall, vU).rgb; f0 = 0.026; blunt = 3.2; vec3 w = n4(floor(p * 5.0) * 0.137).rgb - 0.5; vec2 j = abs(fract(p * 5.0) - 0.5); n = normalize(n + w * 0.025 * close + (n4(p * 1.0).rgb - 0.5) * 0.012); c *= 1.0 - 0.28 * close * ln(0.5 - max(j.x, j.y), 0.006, fwidth(p.x) * 5.0 + 0.002); }
        else if (k == 9) { c = veins(p * 1.6, vec3(0.44, 0.445, 0.43), vec3(0.22, 0.23, 0.23), 0.4); f0 = 0.04; blunt = 1.4; }
        else if (k == 10) { float g = nz(vec2(p.x * 3.1, p.y * 0.23)) * 0.6 + nz(vec2(p.x * 9.0, p.y * 0.7)) * 0.4; c = mix(vec3(0.36, 0.165, 0.062), vec3(0.20, 0.080, 0.028), smoothstep(0.35, 0.65, g)); f0 = 0.03; blunt = 3.0; }
        else if (k == 11) { // rows of bound books: green and red-brown backs with gilt lines
          vec2 q = vec2(vU.x / 0.245, vU.y * 7.6); float id = floor(q.x), r = fract(sin(id * 12.99 + floor(q.y) * 78.2) * 43758.5), x = fract(q.x) - 0.5, y = fract(q.y), a = fwidth(q.y), h = 5.0 + floor(fract(sin(id * 7.13) * 951.7) * 2.2);
          vec3 b = mix(vec3(0.075, 0.17, 0.075), vec3(0.17, 0.20, 0.10), r); b = mix(b, vec3(0.16, 0.045, 0.035), step(0.86, fract(id * 0.37))); b *= 1.0 - 0.7 * smoothstep(0.30, 0.5, abs(y - 0.5)) * (1.0 - smoothstep(0.4, 1.2, a)); b *= 1.0 - 0.8 * smoothstep(0.47, 0.5, abs(x));
          b = mix(b, vec3(0.62, 0.52, 0.26), (step(abs(abs(x) - 0.36), 0.012) + step(abs(x), 0.20) * step(abs(y - 0.5), 0.13)) * 0.75); c = mix(vec3(0.02, 0.012, 0.008), b, step(q.y, h)); }
        else if (k == 12) { c = veins(p, vec3(0.022), vec3(0.10), 0.25); f0 = 0.05; blunt = 0.6; }
        else if (k == 13) { c = vec3(0.225, 0.062, 0.045) * (0.85 + 0.3 * nz(p * 1.7)); f0 = 0.035; blunt = 3.0; }
        else if (k == 14) { c = vec3(0.012, 0.125, 0.062); f0 = 0.03; blunt = 3.4; }
        } else if (k < 22 || k == 31) {
        if (k == 15) { // carpets: rows of knotted flowers and medallions between dark borders; red in the hall, sand and olive in the Rawdah
          vec2 q = vW.xz; bool rw = q.x > 0.6 && q.x < 24.1 && q.y < -34.6 && q.y > -50.2; vec2 t = vec2(q.x / 2.6, (q.y + 24.12) / 1.3); vec2 gx = dFdx(t), gy = dFdy(t); vec2 h = vec2(0.5, 1.0); vec2 u = vec2((fract(t.x) * 0.996 + 0.002) * 0.5 + (rw ? 0.5 : 0.0), t.y);
          c = textureGrad(tCarpet, u, gx * h, gy * h).rgb; float pile = nz(q * 21.0) * 0.55 + nz(q * 47.0) * 0.45, tread = nz(q * 0.11) * 0.6 + nz(q * 0.37) * 0.4; float cl = 1.0 - smoothstep(2.0, 7.0, D); c *= mix(1.0, 0.62 + 0.76 * pile, 0.85 * cl) * (0.86 + 0.28 * tread); c += c * 0.6 * pow(1.0 - max(dot(n, V), 0.0), 3.0); n = normalize(n + (n4(q * 13.0).rgb - 0.5) * 0.25 * cl); }
        else if (k == 16) { em = 1.0; c = vec3(3.1, 3.05, 2.85); float e = abs(vU.y - 0.5); c *= 1.0 - 0.25 * smoothstep(0.25, 0.5, e); }
        else if (k == 17) { c = texture2D(tEnamel, vU).rgb; em = 0.45; f0 = 0.05; blunt = 1.0; }
        else if (k == 18) { vec2 q = vec2(vU.x * 14.0, vW.y * 7.5), f = abs(fract(q) - 0.5); float a = fwidth(q.x) + fwidth(q.y); vec3 r = room(reflect(-V, normalize(n + (vec3(fract(q.x), fract(q.y), 0.5) - 0.5) * 0.9)), 1.0); c = r * vec3(0.85, 0.83, 0.74) * 0.6 + vec3(0.42, 0.37, 0.25); c = mix(c, vec3(0.20, 0.13, 0.04), smoothstep(0.40, 0.47, max(f.x, f.y)) * clamp(1.3 - a, 0.0, 1.0) * 0.8); em = 1.0; }
        else if (k == 19) { float h; n = rel(n, vU, 1, 0.010, h); float b = smoothstep(0.30, 0.46, h); c = mix(vec3(0.06, 0.05, 0.035), AU, b); met = b; blunt = 2.0; }
        else if (k == 20 || k == 31) { // the chamber's leaves: cast brass over a dark green ground; nothing shows behind
          vec4 t = texture2D(tScreen, vU); vec2 dx = dFdx(vU), dy = dFdy(vU); n = press(n, t.r, texture2D(tScreen, vU + dx).r, texture2D(tScreen, vU + dy).r, 0.010); float b = smoothstep(0.24, 0.42, t.r); vec3 br = k == 31 ? vec3(0.10, 0.27, 0.13) : vec3(0.82, 0.60, 0.22); c = mix(vec3(0.008, 0.022, 0.014), br, b); met = b * (k == 31 ? 0.4 : 1.0); blunt = 2.2; }
        else if (k == 21) { c = vec3(0.70, 0.66, 0.57); met = 1.0; vec3 w = n4(p * 0.8).rgb - 0.5, w2 = n4(p * 2.6).rgb - 0.5; n = normalize(n + w * 0.10 + w2 * 0.05 * close); blunt = 2.8; }
        } else {
        if (k == 22) { c = texture2D(tFront, vU).rgb; met = smoothstep(0.42, 0.6, (c.r - c.b) / max(c.r, 0.04)) * step(0.10, c.r); f0 = 0.045; blunt = 1.0; c = mix(c, c * 1.5, met); }
        else if (k == 23) { c = texture2D(tBoard, vU).rgb; met = smoothstep(0.42, 0.6, (c.r - c.b) / max(c.r, 0.04)) * step(0.10, c.r) * 0.6; f0 = 0.03; blunt = 2.5; }
        else if (k == 24) { c = vec3(0.27, 0.098, 0.062) * (0.88 + 0.24 * nz(p * 0.9)); }
        else if (k == 25) { c = vec3(0.70, 0.62, 0.53) * (0.95 + 0.1 * nz(p * 0.6)); f0 = 0.01; blunt = 5.0; }
        else if (k == 26) { vec2 q = abs(fract(vU) - 0.5); float a = fwidth(vU.x) + fwidth(vU.y), b = smoothstep(0.34 - a, 0.34 + a, max(q.x, q.y)); b = mix(b, 0.55, clamp(a - 0.3, 0.0, 1.0)); c = mix(vec3(0.010, 0.045, 0.026), vec3(0.55, 0.38, 0.13), b); met = b * 0.7; blunt = 3.0; }
        else if (k == 27) { c = vec3(0.012, 0.014, 0.012); }
        else if (k == 28) { c = vec3(0.01, 0.05, 0.42); f0 = 0.06; blunt = 0.6; em = 0.15; }
        else if (k == 29) { c = vec3(0.62, 0.59, 0.52); f0 = 0.03; blunt = 3.5; }
        else if (k == 30) { float h; n = rel(n, vU, 0, 0.012, h); 
          #ifdef FRETWORK
          if (h < 0.40) discard;
          #endif
          c = AU; met = 1.0; blunt = 2.0; }
        else if (k == 32) { c = vec3(0.60, 0.53, 0.44) * (0.92 + 0.14 * nz(p * 0.7)); }
        else if (k == 33) { em = 1.0; c = vec3(2.3, 2.15, 1.85) * (0.75 + 0.25 * max(dot(n, V), 0.0)); }
        }
        // the light: brightest just under the strip lights, softer in the vaults, less near the floor's things; the map read a step toward where the surface looks, so
        // the side of a shaft that faces a lamp is the brighter one
        vec2 fr = vec2(${FRAME[0]}.0, ${FRAME[1]}.0), sz = vec2(${FRAME[2]}.0, ${FRAME[3]}.0); vec3 lm = texture2D(tFloor, (vW.xz + n.xz * 1.1 - fr) / sz).rgb; float foot = texture2D(tFloor, (vW.xz + n.xz * 0.25 - fr) / sz).r;
        float low = 1.0 - smoothstep(0.0, 0.9, vW.y), up = smoothstep(5.4, 9.8, vW.y), pool = 0.62 + 0.76 * lm.g; if (vW.y < 0.06) occ *= foot; else occ *= mix(1.0, 0.62 + 0.38 * smoothstep(0.0, 0.7, vW.y), 0.9);
        float E = mix(0.80 + 0.50 * max(n.y, 0.0) - 0.36 * max(-n.y, 0.0), 0.60 + 0.12 * n.y, smoothstep(5.0, 5.9, vW.y)) * pool * (1.0 - 0.32 * up) * (0.86 + 0.14 * (1.0 - low));
        vec3 lamp = mix(vec3(1.0, 0.945, 0.86), vec3(1.0, 0.90, 0.80), max(up, max(-n.y, 0.0))); vec3 col = c * lamp * E * occ * (1.0 - 0.62 * met);
        if (met + f0 > 0.0) { float nv = max(dot(n, V), 0.0); vec3 r = room(reflect(-V, n), blunt) * (0.55 + 0.45 * occ) * (0.8 + 0.4 * lm.g); r = mix(r, vec3(0.66, 0.60, 0.50), 0.30 * met); float fr5 = pow(1.0 - nv, 5.0) * (1.0 - blunt / 7.0); col += r * mix(vec3(f0 + (1.0 - f0) * fr5 * 0.7), c * (0.95 + 0.25 * fr5), met); }
        col = mix(col, c, em);
        gl_FragColor = vec4(col * 0.92, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  m.uniforms.tNoise = { value: U.noise }; for (const [n, t] of Object.entries(SHEETS)) m.uniforms['t' + n[0].toUpperCase() + n.slice(1)] = { value: t };
  const f = m.clone(); f.uniforms = m.uniforms; f.defines = { FRETWORK: 1 };
  m.userData.U = U; m.userData.have = {}; m.userData.fret = f; shared = m; return m;
}
// A mesh whose pierced fretwork is drawn with a material of its own: one `discard` in a shader keeps the graphics card from skipping what is hidden, for all that uses it
export function pierced(g, m) {
  const k = g.attributes.aK, I = g.index ? g.index.array : Uint32Array.from({ length: k.count }, (_, i) => i), A = [], B = [];
  for (let i = 0; i < I.length; i += 3) (Math.floor(k.getX(I[i]) + 0.02) === O.FRET ? B : A).push(I[i], I[i + 1], I[i + 2]);
  g.setIndex(A.concat(B)); g.clearGroups(); g.addGroup(0, A.length, 0); if (B.length) g.addGroup(A.length, B.length, 1); return new Mesh(g, [m, m.userData.fret]);
}
// put a painted sheet in its place
export function hang(m, name, tex) { m.uniforms['t' + name[0].toUpperCase() + name.slice(1)].value = tex; m.userData.have[name] = tex; }

// darken a tagged geometry by a function of its points (0 none .. 0.9): kept in the fraction of aK
export function shade(g, f) { const p = g.attributes.position, k = g.attributes.aK; for (let i = 0; i < p.count; i++) k.setX(i, Math.floor(k.getX(i) + 0.02) + Math.min(0.9, Math.max(0, f(p.getX(i), p.getY(i), p.getZ(i))))); return g; }
// lay the uv of a geometry anew: f(x, y, z, nx, nz) -> [u, v]
export function mapUV(g, f) { const p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const [a, b] = f(p.getX(i), p.getY(i), p.getZ(i), n ? n.getX(i) : 0, n ? n.getZ(i) : 0); u.setXY(i, a, b); } return g; }

// for a part shown alone: all sheets at once, as soon as their file is there
export const dress = (m) => { import('./sheets.js').then((s) => s.all(m)); return m; };
// alone: the shafts' marble on the viewer's ball
export function build() { return oldSurface(partU()); }
