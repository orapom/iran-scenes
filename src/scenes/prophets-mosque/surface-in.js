// The material of the interiors: the halls are lamp-lit day and night, so each kind carries its own light here (a warm
// even glow from the lanterns, darker toward the foot and in corners, pools under each lantern) instead of the sun, and
// polished marble mirrors the lantern grid (p2-exp05, p2-ott05). All patterns are drawn in the shader. The bands on the
// qibla wall and the chamber's boards carry plain gilded scrolls only: the real ones are inscriptions, and none is drawn
// until its text is verified.
import { ShaderMaterial, UniformsUtils, UniformsLib, DoubleSide } from 'three';
import { tag, partU } from './surface.js';
export { tag };
export const meta = {
  id: 'prophets-mosque/surface-in', name: { fa: 'مصالح درون شبستان‌ها', en: 'Interior materials' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 0, d: 0, h: 0 },
  sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 2 },
};
export const I = {
  MARBLE: 0, GOLD: 1, ABLAQ: 2, COFFER: 3, FLOOR: 4, LAMP: 5, STONE: 6, SLATE: 7, ROSETTE: 8, ROSE: 9, QIBLA: 10, DOME: 11, PINK: 12, WOOD: 13,
  INLAY: 14, GRILLE: 15, GREEN: 16, PANEL: 17, CRYSTAL: 18, REDARC: 19, DARK: 20, OLDFLOOR: 21, LATT: 22, CLEAR: 23, GREENTILE: 24,
};
export const itag = tag;
let shared = null;
export function surfaceIn(U) {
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
    fragmentShader: `uniform sampler2D tNoise; uniform float uNight; varying float vK; varying vec3 vW; varying vec3 vN; varying vec2 vU; varying vec3 vO;
      #include <common>
      #include <fog_pars_fragment>
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float nz(vec2 p){ return texture2D(tNoise, p).r; }
      float ln(float d, float w){ float a = fwidth(d); return (1.0 - smoothstep(w, w + a, abs(d))) * min(1.0, 2.2 * w / (w + a)); }
      float scroll(vec2 p){ float s = sin(p.x * 6.3 + sin(p.y * 8.0) * 1.9) * sin(p.y * 10.0 + sin(p.x * 4.2) * 1.6), a = fwidth(p.x) * 8.0; return (1.0 - smoothstep(0.10, 0.20 + a, abs(s))) * clamp(1.3 - a * 0.7, 0.15, 1.0); }
      vec3 carpet(vec2 p, vec3 base, vec3 ink, vec3 pale){ // prayer carpets 1.3 x 3.9 m, a dark flowered border and a medallion ground
        vec2 s = vec2(3.9, 1.3), f = fract(p / s) * s, e = min(f, s - f); float d = min(e.x, e.y), a = fwidth(p.x) + fwidth(p.y), k = clamp(1.5 - a * 6.0, 0.0, 1.0);
        float fl = nz(p * 1.9) * 0.5 + nz(p * 5.3 + 0.3) * 0.5; vec3 c = mix(base * (0.8 + 0.4 * fl), pale, smoothstep(0.62, 0.7, fl) * 0.45 * k); c = mix(c, ink, smoothstep(0.44, 0.36, fl) * 0.5 * k);
        float b = step(d, 0.24) * step(0.05, d); c = mix(c, ink * (0.7 + 1.2 * step(0.55, nz(p * 7.0)) * k), b * 0.85); c = mix(c, pale, (ln(d - 0.06, 0.012) + ln(d - 0.24, 0.014)) * 0.6); return c; }
      void main(){
        int k = int(vK + 0.02); vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), V = normalize(cameraPosition - vW); vec3 an = abs(n);
        vec2 p = an.y > 0.75 ? vW.xz : (an.x > an.z ? vW.zy : vW.xy); float gr = nz(p * 0.9) * 0.6 + nz(p * 4.1) * 0.4, spec = 0.0, em = 0.0, met = 0.0; vec3 c = vec3(0.7);
        if (k == 0) { float v = smoothstep(0.05, 0.0, abs(sin(p.x * 1.3 + p.y * 0.7 + nz(p * 0.21) * 9.0)) * 0.4); c = vec3(0.74, 0.72, 0.68) * (0.93 + 0.12 * gr) - v * 0.05; spec = 0.25; }
        else if (k == 1) { float s = scroll(vec2(p.x, p.y) * 3.4); c = vec3(0.60, 0.385, 0.135) * (0.70 + 0.5 * s + 0.25 * gr); met = 1.0; spec = 0.5; }
        else if (k == 2) { float f = fract(vU.x), a = fwidth(vU.x); float dk = smoothstep(0.0, a, f) * (1.0 - smoothstep(0.5, 0.5 + a, f)); c = mix(vec3(0.66, 0.61, 0.53), vec3(0.085, 0.085, 0.092), mix(dk, 0.5, clamp(a * 1.4 - 0.4, 0.0, 1.0))) * (0.9 + 0.15 * gr); }
        else if (k == 3) { // carved coffers, five to a bay, a boss in each
          vec2 q = vU * 5.0, f = fract(q) - 0.5; float d = max(abs(f.x), abs(f.y)), a = fwidth(q.x); float st = 0.45 + 0.55 * smoothstep(0.34, 0.46, d); float r = length(f);
          float ro = (1.0 - smoothstep(0.10, 0.12 + a, abs(r - 0.17 - 0.03 * cos(atan(f.y, f.x) * 8.0)))) * 0.35; vec2 bv = floor(vU * 1.0); float side = step(0.36, d) * (f.x + f.y) * 0.35;
          c = vec3(0.66, 0.54, 0.38) * (st + ro * (1.0 - a) + side); c = mix(c, vec3(0.72, 0.5, 0.2), ln(d - 0.33, 0.02) * 0.6); }
        else if (k == 4 || k == 21) {
          bool old = k == 21; vec2 b = (vW.xz - vec2(1.2, 2.5)) / 6.0; vec2 id = floor(b);
          bool aisle = !old && (mod(id.x + 40.0, 4.0) < 0.5 || mod(id.y + 80.0, 6.0) < 0.5);
          if (aisle) { vec2 s = vW.xz / 1.0, f = abs(fract(s) - 0.5); c = vec3(0.66, 0.645, 0.61) * (0.92 + 0.1 * h21(floor(s)) + 0.08 * gr); c *= 1.0 - 0.2 * ln(0.5 - max(f.x, f.y), 0.006);
            vec2 e = abs(fract(b) - 0.5); float bd = ln(0.5 - max(e.x, e.y) - 0.055, 0.016); c = mix(c, vec3(0.30, 0.14, 0.09), bd * 0.85); spec = 1.0; }
          else if (old && vW.x > 3.7 && vW.x < 24.5 && vW.z < -34.4 && vW.z > -49.0) c = carpet(vW.zx, vec3(0.21, 0.185, 0.105), vec3(0.05, 0.055, 0.075), vec3(0.42, 0.34, 0.22));
          else c = carpet(vW.zx, old ? vec3(0.215, 0.030, 0.042) : vec3(0.235, 0.034, 0.040), vec3(0.045, 0.04, 0.062), vec3(0.42, 0.27, 0.18)); }
        else if (k == 5) { c = vec3(1.0, 0.93, 0.80); em = 1.0; }
        else if (k == 6) { c = vec3(0.68, 0.56, 0.42) * (0.92 + 0.12 * gr); vec2 s = vec2(p.x / 1.2, p.y / 0.6); s.x += mod(floor(s.y), 2.0) * 0.5; vec2 f = abs(fract(s) - 0.5); c *= 1.0 - 0.16 * max(ln(0.5 - f.x, 0.006), ln(0.5 - f.y, 0.01)); }
        else if (k == 7) { float s = scroll(p * 1.7); c = mix(vec3(0.085, 0.10, 0.12), vec3(0.42, 0.36, 0.26), s * 0.55); }
        else if (k == 8) { // the sliding dome's carved cedar underside: a sixteen-armed rosette in a ring, gilded edges (p2-sld03, p2-sld04)
          vec2 q = vO.xz / 8.8; float r = length(q), a = atan(q.y, q.x) / 6.2832 * 16.0; float w = abs(fract(a) - 0.5), w2 = abs(fract(a + r * 2.2) - 0.5), w3 = abs(fract(a - r * 2.2) - 0.5);
          float g1 = max(max(ln(w2 - 0.25, 0.035), ln(w3 - 0.25, 0.035)) * step(0.12, r), 0.0) * step(r, 0.72); g1 = max(g1, max(ln(r - 0.74, 0.012), max(ln(r - 0.84, 0.012), ln(r - 0.11, 0.01)))); g1 = max(g1, ln(max(abs(q.x), abs(q.y)) - 0.96, 0.02));
          float fine = scroll(q * 9.0); c = mix(vec3(0.34, 0.175, 0.065), vec3(0.70, 0.47, 0.18), clamp(g1 + fine * 0.35 * step(0.74, r) + fine * 0.22, 0.0, 1.0)); c = mix(c, vec3(0.08, 0.30, 0.34), step(r, 0.05) + step(abs(r - 0.33), 0.022) * step(w, 0.1)); c *= 1.25; }
        else if (k == 9) { float fl = atan(vO.x, vO.z) / 6.2832 * 20.0; c = vec3(0.64, 0.525, 0.465) * (0.9 + 0.14 * gr); c = mix(c, vec3(0.55, 0.37, 0.13), step(vO.y, 3.9) * step(2.84, vO.y) * smoothstep(0.24, 0.30, abs(fract(fl) - 0.5)) * clamp(1.4 - fwidth(fl) * 2.0, 0.3, 1.0) * 0.9); spec = 0.45; }
        else if (k == 10) { // the qibla wall, foot to cornice (p2-ott02, p2-ott03)
          float y = vW.y, x = vW.x; vec3 gold = vec3(0.66, 0.48, 0.18), grn = vec3(0.075, 0.235, 0.115), red = vec3(0.185, 0.032, 0.03);
          if (y < 1.9) { c = vec3(0.33, 0.165, 0.075) * (0.8 + 0.3 * nz(vec2(x * 0.4, y * 6.0))); vec2 f = vec2(fract(x / 1.05), fract(y / 0.46)); if (y > 0.7) c = mix(c, vec3(0.13, 0.13, 0.075) + vec3(0.18, 0.13, 0.04) * h21(floor(vec2(x * 22.0, y / 0.46))) , step(0.05, f.x) * step(f.x, 0.95) * step(0.1, f.y) * step(f.y, 0.82)); }
          else if (y < 2.95) { c = vec3(0.70, 0.66, 0.57); vec2 q = vec2(fract(x / 1.5) - 0.5, (y - 2.42) / 1.5); float d = max(abs(q.x) - 0.40, abs(q.y) - 0.27), r = length(q); c = mix(c, red * 1.6, step(r, 0.15)); c = mix(c, gold, max(ln(d, 0.014), ln(r - 0.16, 0.012))); c = mix(c, gold, scroll(q * 6.0) * 0.4 * step(r, 0.15)); }
          else if (y < 3.75 || (y > 4.85 && y < 5.75)) c = mix(grn, vec3(0.42, 0.55, 0.36), scroll(vec2(x, y) * 2.8) * 0.5);
          else if (y < 4.85) c = mix(red, gold, scroll(vec2(x * 0.8, y) * 2.3) * 0.65);
          else { vec2 f = abs(fract(vec2(x, y) * 3.0) - 0.5); float a = fwidth(x) * 3.0, st = (1.0 - smoothstep(0.26, 0.28 + a, f.x + f.y)) * clamp(1.4 - a * 1.5, 0.2, 1.0); c = mix(vec3(0.035, 0.07, 0.15), vec3(0.30, 0.38, 0.42), st * 0.5 + scroll(vec2(x, y) * 2.4) * 0.2); }
          float ed = ln(y - 2.95, 0.05) + ln(y - 3.75, 0.05) + ln(y - 4.85, 0.05) + ln(y - 5.75, 0.05) + ln(y - 1.92, 0.04); c = mix(c, gold, clamp(ed, 0.0, 1.0)); spec = 0.12; }
        else if (k == 11) { // painted domes: grey-teal grounds, pale ribs, gilded crown and rim (p2-raw06, p2-ott03)
          float a = vU.x * 12.0, v = vU.y, w = abs(fract(a) - 0.5); vec3 tl = vec3(0.065, 0.115, 0.135); c = mix(tl, vec3(0.50, 0.42, 0.34), ln(w - 0.44, 0.035) * 0.9); c = mix(c, vec3(0.50, 0.43, 0.30), scroll(vec2(a * 1.3, v * 4.0)) * 0.5);
          c = mix(c, vec3(0.66, 0.48, 0.2), clamp(ln(v - 0.04, 0.03) + ln(v - 0.13, 0.012) + ln(v - 0.80, 0.015) + step(0.95, v), 0.0, 1.0)); }
        else if (k == 12) { c = vec3(0.66, 0.555, 0.49) * (0.93 + 0.1 * gr); }
        else if (k == 13) { c = vec3(0.30, 0.15, 0.065) * (0.8 + 0.35 * nz(vec2(p.x * 5.0, p.y * 0.5))); spec = 0.15; }
        else if (k == 14) { vec2 q = p * 4.4; vec2 f = fract(q) - 0.5; float d = abs(f.x) + abs(f.y), a = fwidth(q.x); float s = 1.0 - smoothstep(0.34, 0.34 + a, d); s = max(s, 1.0 - smoothstep(0.03, 0.03 + a, abs(d - 0.47))); c = mix(vec3(0.72, 0.68, 0.58), vec3(0.045, 0.045, 0.05), mix(s, 0.5, clamp(a - 0.5, 0.0, 1.0))); spec = 0.3; }
        else if (k == 15) { // the chamber's screen: interlaced brass over deep green (p2-muw01, p2-muw05); nothing shows behind
          vec2 q = p * 12.0; vec2 f = abs(fract(vec2(q.x + q.y, q.x - q.y) * 0.5) - 0.5); float a = fwidth(q.x); float b = max(1.0 - smoothstep(0.05, 0.05 + a, abs(f.x - 0.25)), 1.0 - smoothstep(0.05, 0.05 + a, abs(f.y - 0.25)));
          vec2 g = abs(fract(q * 0.5) - 0.5); b = max(b, 1.0 - smoothstep(0.04, 0.04 + a, abs(length(g) - 0.28))); b = mix(b, 0.5, clamp(a * 0.9 - 0.25, 0.0, 1.0)); c = mix(vec3(0.010, 0.035, 0.018), vec3(0.52, 0.35, 0.115) * (0.8 + 0.4 * gr), b); met = b * 0.7; }
        else if (k == 16) { c = mix(vec3(0.022, 0.12, 0.055), vec3(0.62, 0.46, 0.17), scroll(p * 3.4) * 0.45); }
        else if (k == 17) { // white marble panels with gilded and rose inlays (p2-raw01, p2-raw03)
          vec2 q = vec2(fract(vU.x) - 0.5, vU.y - 0.5); float top = 0.43 - 0.55 * abs(q.x) * abs(q.x) * 2.0 - 0.06 * abs(sin(q.x * 9.0)); float d = max(abs(q.x) - 0.36, abs(q.y) - top), r = length(q * vec2(1.0, 4.6)), aw = fwidth(vU.y) * 1.6 + 0.004;
          vec3 au = vec3(0.44, 0.33, 0.085); c = vec3(0.72, 0.685, 0.60) * (0.95 + 0.08 * gr); c = mix(c, vec3(0.36, 0.17, 0.11), (1.0 - smoothstep(0.0, aw, max(abs(q.x) - 0.19, abs(abs(q.y) - 0.21) - 0.045))) * 0.85);
          c = mix(c, au, clamp(1.0 - smoothstep(0.024, 0.024 + aw, abs(d)) + 1.0 - smoothstep(0.011, 0.011 + aw, abs(d + 0.075)), 0.0, 1.0)); c = mix(c, au * 1.3, 1.0 - smoothstep(0.24, 0.24 + aw, r)); c = mix(c, vec3(0.02, 0.018, 0.016), 1.0 - smoothstep(0.17, 0.17 + aw, r)); spec = 0.35; }
        else if (k == 18) { float s = pow(abs(sin(p.x * 60.0) * sin(p.y * 45.0)), 3.0); c = vec3(0.85, 0.82, 0.72) * (0.7 + s); em = 0.55; }
        else if (k == 19) { c = vec3(0.27, 0.098, 0.062) * (0.9 + 0.2 * gr); }
        else if (k == 20) { c = vec3(0.02, 0.022, 0.02); }
        else if (k == 22) { vec2 q = p * 5.0; vec2 f = abs(fract(vec2(q.x + q.y, q.x - q.y) * 0.5) - 0.5); float a = fwidth(q.x) * 0.5; float b = smoothstep(0.30 - a, 0.30 + a, max(f.x, f.y)); c = mix(vec3(0.05, 0.035, 0.02), vec3(0.58, 0.40, 0.15), b); met = 0.4; }
        else if (k == 23) { vec2 f = abs(fract(p * 3.2) - 0.5); float bar = step(0.40, max(f.x, f.y)); c = mix(vec3(0.80, 0.80, 0.72), vec3(0.16, 0.12, 0.08), bar); c = mix(c, vec3(0.16, 0.34, 0.50), step(f.x + f.y, 0.2)); em = mix(0.75, 0.35, uNight); }
        else if (k == 24) { c = mix(vec3(0.05, 0.20, 0.085), vec3(0.42, 0.55, 0.36), scroll(p * 1.5) * 0.6); }
        // light: lanterns at 7.6 m on the 6 m grid; warm, soft, falling off toward the floor; under-sides get the floor's bounce
        vec3 warm = vec3(1.0, 0.885, 0.70); vec2 gd = (fract((vW.xz - vec2(1.2, 2.5)) / 6.0 + 0.5) - 0.5) * 6.0; float near = exp(-(dot(gd, gd) + pow(vW.y - 7.4, 2.0)) / 9.0);
        float foot = 0.55 + 0.45 * smoothstep(0.0, 2.2, vW.y), L = 0.27 * foot * (0.8 + 0.2 * an.x + 0.25 * max(n.y, 0.0) + 0.35 * max(-n.y, 0.0)) + 0.10 * near;
        vec2 g0 = floor((vW.xz - vec2(1.2, 2.5)) / 6.0) * 6.0 + vec2(1.2, 2.5);
        for (int i = 0; i < 4; i++) { vec3 q = vec3(g0.x, 7.7, g0.y) + vec3(float(i / 2) * 6.0, 0.0, float(i - (i / 2) * 2) * 6.0) - vW; q.xz *= 0.86; float r2 = dot(q, q); L += max(dot(n, q) / sqrt(r2 + 0.01), 0.0) * 2.7 / (5.0 + r2 * 0.55); }
        if (n.y < -0.5) L += 0.22;
        vec3 col = c * warm * L * 1.35;
        // polish: the lantern grid mirrored in floors and shafts
        if (spec > 0.0) { vec3 R = reflect(-V, n); float f = 0.05 + 0.95 * pow(1.0 - max(dot(n, V), 0.0), 4.0);
          if (k == 4) { float t = 7.4 / max(R.y, 0.02); vec2 h = vW.xz + R.xz * t; vec2 e = (fract((h - vec2(1.2, 2.5)) / 6.0 + 0.5) - 0.5) * 6.0; float fade = exp(-t * 0.012); col += warm * (exp(-dot(e, e) * vec2(1.6, 1.6).x) * 2.6 * fade + 0.30) * f * (0.8 + 0.4 * gr); }
          else col += warm * f * spec * (0.25 + 0.75 * smoothstep(0.7, 1.0, abs(sin(R.x * 9.0 + vW.x)) * abs(sin(R.z * 9.0 + vW.z)))) * mix(vec3(1.0), c * 1.6, met); }
        if (met > 0.0 && spec == 0.0) col *= 0.8 + 0.6 * pow(max(dot(n, V), 0.0), 3.0);
        col = mix(col, c * (k == 5 ? 2.6 : 1.5), em);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  m.uniforms.tNoise = { value: U.noise }; m.uniforms.uNight = U.uNight; m.userData.U = U; shared = m; return m;
}

// alone: the material (marble) on the viewer's ball
export function build() { return surfaceIn(partU()); }
