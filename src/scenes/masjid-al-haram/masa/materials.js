// The materials inside the Mas'a, lit by a light of their own (no sun reaches in, and real lamps by the hundred would cost
// far too much): the even white of the pendant lamps, the daylight of the east windows, the green lamps over the stretch
// where men run (survey.js GREEN), and a polished floor that mirrors lamps, windows and piers by ray against the hall's
// own plan. Colours: masa-01, 04, 07, 10, 13, 28 (SOURCES.md).
import { ShaderMaterial, Color, Vector3, DoubleSide, FrontSide } from 'three';
import { ROWS, PIER, BAY, GREEN, HALLS, SAFA, MARWA } from './survey.js';

export const meta = {
  id: 'masjid-al-haram/masa-materials', name: { fa: 'مصالح درون مسعی', en: "Materials inside the Mas'a" }, kind: 'material', place: 'masjid-al-haram', made: 'code',
  size: { w: 1, d: 1, h: 1 }, sources: ['places/masjid-al-haram/notes/masa.md#materials'], budget: { tris: 0 },
};
const f = (x) => Number(x).toFixed(3);
const VERT = `varying vec3 vL, vN; varying vec2 vU; uniform float uTime;
void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal;
  #ifdef FAN
    { float a = uTime * 2.6 + instanceMatrix[3].x; mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a)); p.xz = r * p.xz; n.xz = r * n.xz; }
  #endif
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  vL = p.xyz; vN = n; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * p; }`;
const HEAD = `uniform vec3 uEye, uTint; uniform float uLamp; varying vec3 vL, vN; varying vec2 vU;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return vn(p) * 0.54 + vn(p * 2.1 + 3.7) * 0.3 + vn(p * 4.7 + 9.1) * 0.16; }
float base(float y){ return y > 23.0 ? 23.4 : y > 12.8 ? 13.2 : 0.0; }
float hs(){ return vL.y - base(vL.y); }
float line(float d, float w){ float k = fwidth(d); return 1.0 - smoothstep(w, w + k * 1.5, abs(d)); }
float linef(float x, float w){ float k = min(fwidth(x), 0.5); return (1.0 - smoothstep(w, w + k * 1.5, abs(fract(x) - 0.5))) * min(1.0, w * 6.0 / max(k, 1e-4) + 0.0); }
float green(float s){ return smoothstep(${f(GREEN[0] - 3)}, ${f(GREEN[0] + 2)}, s) * (1.0 - smoothstep(${f(GREEN[1] - 2)}, ${f(GREEN[1] + 3)}, s)); }
float day(){ return 1.0 - uLamp; }
vec3 lamplight(vec3 P, vec3 n){
  float h = P.y - base(P.y + 0.05), a = 0.6 + 0.2 * n.y - 0.1 * abs(n.x) + 0.02 * n.z;
  a *= mix(0.72, 1.0, smoothstep(0.0, 1.8, h + max(n.y, 0.0) * 2.0));
  float C = P.y < 13.0 ? 9.8 : P.y < 23.3 ? 8.4 : 5.0, sb = (fract(P.x / 9.0) - 0.5) * 9.0, ht = min(abs(P.z - 9.5), abs(P.z - 34.85)) / 8.0;
  if (n.y < -0.5) a *= 1.28 - 0.3 * smoothstep(0.35, 1.0, ht) - 0.16 * smoothstep(2.5, 4.4, abs(sb));                      // ceilings: brightest over the lamps
  else if (abs(n.y) < 0.5) { a *= 1.0 + 0.2 * smoothstep(0.55, 0.8, h / C) * (1.0 - smoothstep(0.86, 1.0, h / C)); a *= 1.0 - 0.22 * smoothstep(0.9, 1.04, h / C); }
  a *= 0.95 + 0.1 * vn(P.xz * 0.16);
  vec3 L = vec3(1.0, 0.972, 0.915) * a * 1.2;
  L += vec3(0.86, 0.95, 1.0) * day() * 0.2 * max(0.0, 0.35 + 0.65 * n.z) * exp(-max(0.0, 43.0 - P.z) * 0.09);
  float g = green(P.x) * (1.0 - smoothstep(43.2, 46.0, P.z)); L = mix(L, L * vec3(0.5, 0.98, 0.5), g * (0.12 + 0.6 * smoothstep(3.0, 9.0, h + max(-n.y, 0.0) * 3.0)));
  return L; }
vec3 lit(vec3 c, vec3 n, float gloss){
  vec3 V = normalize(uEye - vL), R = reflect(-V, n); float fr = gloss * (0.05 + 0.95 * pow(1.0 - max(dot(n, V), 0.0), 5.0));
  float k = 0.75 + 0.25 * sin(atan(R.z, R.x) * 9.0 + vL.x * 0.6);
  vec3 e = mix(vec3(0.6, 0.57, 0.5), vec3(0.95, 0.91, 0.82), smoothstep(-0.3, 0.7, R.y)) * k + vec3(2.2) * smoothstep(0.96, 0.995, sin(atan(R.z, R.x) * 13.0 + vL.x)) * smoothstep(0.2, 0.35, R.y) * (1.0 - smoothstep(0.55, 0.75, R.y));
  return c * lamplight(vL, n) * (1.0 - fr * 0.6) + e * fr; }
// grey-veined white marble (piers, columns, rings)
vec3 marble(vec2 q, vec3 c){ float w = vn(q * 0.9) * 1.6 + vn(q * 2.1 + 3.7) * 1.0; float v = pow(1.0 - abs(sin(q.x * 1.1 + q.y * 0.7 + w * 2.4)), 10.0); return c * (1.0 - vec3(0.15, 0.14, 0.125) * v - (vn(q * 0.8 + 7.0) - 0.5) * 0.1); }
// the dark red-brown marble with white veins of the dados
vec3 dark(vec2 q){ vec2 w = vec2(fbm(q * 1.3 + 2.0), fbm(q * 1.3 + 17.0)) * 1.5, p = q + w; float a = abs(vn(p * vec2(2.1, 3.3)) - 0.5), b = abs(vn(p * vec2(6.3, 4.1) + 31.0) - 0.5), k = fbm(q * 2.2 + 5.0);
  float v = (1.0 - smoothstep(0.004, 0.035, a)) * smoothstep(0.35, 0.6, k) + 0.6 * (1.0 - smoothstep(0.0, 0.05, b)) * smoothstep(0.42, 0.62, fbm(q * 1.4 + 40.0));
  vec3 c = mix(vec3(0.03, 0.013, 0.011), vec3(0.105, 0.042, 0.035), fbm(q * 4.0)); c = mix(c, vec3(0.17, 0.08, 0.065), smoothstep(0.6, 0.8, fbm(q * 7.0 + 9.0)) * 0.6);
  return mix(c, vec3(0.6, 0.52, 0.47), clamp(v, 0.0, 1.0) * 0.55); }`;
const TAIL = `
  float dist = length(uEye - vL); c = mix(c, vec3(0.8, 0.78, 0.7), 0.6 * (1.0 - exp(-dist * 0.0035)));
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// the floor: M.marbleTex slabs, dark bands under the rows of piers, prayer lines on circles round the Kaaba, reflections
const FLOOR = `
  if (n.y < 0.5) { c = lit(vec3(0.86, 0.82, 0.73), n, 0.0); }
  else {
    c = texture2D(map, vL.xz / 6.6).rgb * vec3(0.9, 0.9, 0.885);
    vec2 K = vL.xz - vec2(${f(65.18)}, ${f(-105.62)}); float rk = length(K) / 6.0; c = mix(c, vec3(0.1, 0.075, 0.07), linef(rk, 0.009) * 0.85);
    float row = min(abs(vL.z - ${f(ROWS[0])}), abs(vL.z - ${f(ROWS[1])})), inS = step(0.0, vL.x) * step(vL.x, 306.0);
    if (inS > 0.5 && row < 1.25) c = mix(dark(vL.xz), c, step(row, 0.55) * 0.0);
    float edge = min(abs(vL.z - 1.6), abs(vL.z - 42.6)); if (inS > 0.5 && edge < 0.35) c = dark(vL.xz);
    vec3 V = normalize(uEye - vL), R = reflect(-V, n); R.xz += (vec2(vn(vL.xz * 7.0), vn(vL.zx * 7.0 + 5.0)) - 0.5) * 0.012; float ry = max(R.y, 0.004);
    float fr = 0.07 + 0.93 * pow(1.0 - max(V.y, 0.0), 5.0); fr *= 0.72;
    float b = base(vL.y + 0.05), H = b < 1.0 ? 9.4 : b < 14.0 ? 8.1 : 4.7, T = H / ry;
    vec3 q = vL + R * T; vec3 e = vec3(0.86, 0.81, 0.7) * 0.8 * mix(0.72, 1.0, smoothstep(0.03, 0.07, abs(fract(q.x / 9.0 + 0.5) - 0.5)));
    // the lamps: three rows a hall and one over the lanes, one to a bay
    float lh = H - 2.2; vec3 l = vL + R * (lh / ry); float ls = (fract(l.x / 9.0) - 0.5) * 9.0, lt = 9.0;
    lt = min(lt, abs(l.z - 9.5)); lt = min(lt, abs(abs(l.z - 9.5) - 5.2)); lt = min(lt, abs(l.z - 34.85)); lt = min(lt, abs(abs(l.z - 34.85) - 5.2)); lt = min(lt, abs(l.z - 22.0));
    float far = smoothstep(30.0, 110.0, lh / ry), sg = 0.5 + 0.02 * lh / ry;
    float hot = inS * mix(exp(-(ls * ls / (sg * sg * 9.0) + lt * lt / (sg * sg * 0.6))) * 3.4, exp(-lt * lt / 3.0) * 0.55, far);
    e = mix(e, e * vec3(0.35, 1.1, 0.42) + vec3(0.02, 0.32, 0.1) * exp(-pow(fract(l.z / 4.2) - 0.5, 2.0) * 90.0), green(l.x) * 0.85);
    // walls and piers met before the ceiling
    float tw = R.z > 0.0 ? (43.0 - vL.z) / max(R.z, 1e-4) : 1e4; float yw = ry * tw;
    if (tw < T) { float ws = vL.x + R.x * tw, wx = abs(fract(ws / 9.0) - 0.5); e = mix(vec3(0.72, 0.69, 0.6), mix(vec3(0.05, 0.05, 0.06), vec3(1.25, 1.3, 1.35), day()), (1.0 - smoothstep(0.27, 0.31, wx)) * smoothstep(0.8, 1.1, yw) * (1.0 - smoothstep(5.8, 7.0, yw))); hot *= 0.0; }
    for (int i = 0; i < 2; i++) { float r = (i == 0 ? ${f(ROWS[0])} : ${f(ROWS[1])}); float tp = (r - sign(R.z) * 0.9 - vL.z) / (abs(R.z) < 1e-4 ? 1e-4 : R.z); if (inS > 0.5 && tp > 0.0 && tp < min(T, tw)) { float ps = vL.x + R.x * tp, d = abs(fract(ps / 9.0 + 0.5) - 0.5) * 9.0; float in1 = 1.0 - smoothstep(1.05, 1.15 + tp * 0.01, d); float py = ry * tp; e = mix(e, py < (b < 1.0 ? 2.6 : 0.55) ? vec3(0.09, 0.06, 0.055) : vec3(0.68, 0.68, 0.64), in1); hot *= 1.0 - in1; } }
    c = c * lamplight(vL, n) * (1.0 - fr) + (e + vec3(1.0, 0.97, 0.9) * hot) * fr;
    float ao = inS * (1.0 - smoothstep(0.0, 1.4, max(0.0, max(row - ${f(PIER.t / 2)}, abs(fract(vL.x / 9.0 + 0.5) - 0.5) * 9.0 - ${f(PIER.s / 2)})))); c *= 1.0 - 0.3 * ao;
  }`;

const PIERS = `
  float sb = (fract(vL.x / ${f(BAY)} + 0.5) - 0.5) * ${f(BAY)}, tr = abs(vL.z - ${f(ROWS[0])}) < 1.6 ? vL.z - ${f(ROWS[0])} : abs(vL.z - ${f(ROWS[1])}) < 1.6 ? vL.z - ${f(ROWS[1])} : vL.z < 5.0 ? vL.z - 0.9 : vL.z - 43.1;
  float side = step(abs(n.x), 0.5), u = side > 0.5 ? sb : tr, h = hs(), D = vL.y < 13.0 ? 2.6 : 0.55, top = vL.y < 13.0 ? 7.4 : vL.y < 23.0 ? 6.6 : 4.2;
  vec2 q = vec2(u + floor(vL.x / 9.0) * 3.7 + side * 5.0, h); float gl = 0.7;
  if (h < D) { c = dark(q); if (D > 1.0 && side < 0.5 && abs(u) < 0.42 && h > 0.75 && h < 1.95) c = vec3(0.42, 0.43, 0.43) * (0.9 + 0.1 * vn(vec2(u * 60.0, h))); c *= 1.0 - 0.4 * line(h - D + 0.16, 0.012); }
  else { c = marble(q, vec3(0.74, 0.75, 0.735)); c *= 1.0 - 0.12 * max(linef(h / 1.15, 0.004), line(abs(u) - 0.62, 0.004));
    float w = side > 0.5 ? 0.2 : 0.24, st = h > top - 0.5 ? w * 0.55 : w; float x = abs(u), y0 = D + 0.35, m = abs(h - (D + top) * 0.45);
    if (h > y0 && h < top && x < st + 0.055 && m > 0.12) { c = vec3(0.03); if (x < st && h > y0 + 0.055 && h < top - 0.055 && m > 0.17) { c = mix(vec3(0.62, 0.38, 0.16), vec3(0.78, 0.56, 0.28), fbm(q * 2.2)); gl = 0.35; } } }
  c = lit(c, n, gl);`;

// the entablature between two piers: a gilt panel with dark rosettes, cream mouldings
const BEAM = `
  float sb = fract(vL.x / 9.0) * 9.0, y = vU.y; c = vec3(0.83, 0.78, 0.67);
  if (abs(n.z) > 0.5) { float a = abs(sb - 4.5); if (a < 2.9 && y > 0.3 && y < 0.72) { c = vec3(0.045, 0.04, 0.04); if (a < 2.78 && y > 0.34 && y < 0.68) { c = vec3(0.7, 0.5, 0.27); float r = length(vec2((fract(sb / 0.72 + 0.25) - 0.5) * 0.72, (y - 0.51) * 1.35)); if (a < 2.5) { c = mix(c, vec3(0.06, 0.035, 0.03), 1.0 - smoothstep(0.17, 0.185, r)); c = mix(c, vec3(0.55, 0.36, 0.18), line(r - 0.12, 0.012)); } } }
    c *= 1.0 - 0.3 * max(line(y - 0.12, 0.012), line(y - 0.87, 0.012)); if (y > 0.88) c *= 0.8 + 0.2 * step(0.4, fract(sb * 5.0)); }
  c = lit(c, n, 0.1);`;

// the ends' ceilings: rings and spokes round the wells of Safa and Marwa (masa-14, masa-15)
const RADIAL = `
  vec2 C = vL.x < 150.0 ? vec2(${f(SAFA.s)}, ${f(SAFA.t)}) : vec2(${f(MARWA.s)}, ${f(MARWA.t)}); vec2 d = vL.xz - C; float r = length(d), a = atan(d.y, d.x) / 6.28318 * 24.0;
  float g = fract((r - 8.0) / 4.2), x = (fract(a) - 0.5) * r * 0.2618, w = r * 0.1309; c = vec3(0.86, 0.81, 0.7);
  float e = min(min(g, 1.0 - g) * 4.2, w - abs(x)); if (e < 0.24) c = vec3(0.7, 0.5, 0.36) * (0.88 + 0.2 * step(0.5, fract((g * 4.2 + x) * 6.0))); if (e > 0.24 && e < 0.3) c *= 0.72; if (e > 0.42 && e < 0.5) c = vec3(0.78, 0.6, 0.47);
  float rr = length(vec2(x, (g - 0.5) * 4.2)); c = mix(c, vec3(0.55, 0.36, 0.22), line(rr - 0.26 - 0.05 * cos(atan(x, (g - 0.5) * 4.2) * 8.0), 0.02) * 0.8);
  c = lit(c, n, 0.0) * 1.08;`;

export function masaMaterials(M, tex) {
  const U = { uEye: { value: new Vector3() }, uLamp: M.U.uLamp, uTime: { value: 0 } };
  const make = (body, { tint = 0xffffff, side = FrontSide, u = {}, head = '', defines } = {}) => new ShaderMaterial({
    uniforms: { ...U, uTint: { value: new Color(tint) }, ...u }, side, ...(defines ? { defines } : {}), vertexShader: VERT, extensions: {},
    fragmentShader: `${HEAD}\n${head}\nvoid main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 c = uTint;\n${body}\n${TAIL}`,
  });
  const map = (t) => ({ u: { map: { value: t } }, head: 'uniform sampler2D map;' });
  const wall = (t) => make(`vec4 m = texture2D(mask, vU); c = texture2D(map, vU).rgb; float h = hs(), D = vL.y < 13.0 ? 2.6 : 0.55; float gl = 0.05;
    if (h < D) { c = dark(vec2(vL.x + vL.z, vL.y)); gl = 0.6; m.r = 0.0; c *= 1.0 - 0.4 * line(h - D + 0.14, 0.012); }
    c = mix(lit(c, n, gl), mix(vec3(0.045, 0.05, 0.065), vec3(1.05, 1.12, 1.2) * (0.72 + 0.4 * smoothstep(1.0, 7.0, h)), day()), m.r);`, { u: { map: { value: t.map }, mask: { value: t.mask } }, head: 'uniform sampler2D map, mask;' });
  return {
    U,
    floor: make(FLOOR, { ...map(M.marbleTex.map) }),
    pier: make(PIERS), beam: make(BEAM), radial: make(RADIAL, { side: DoubleSide }),
    hall: make('c = texture2D(map, vU).rgb; c = lit(c, n, 0.0) * 1.12;', map(tex.ceiling)),
    strip: make('c = texture2D(map, vU).rgb; c = lit(c, n, 0.0) * 1.12;', map(tex.strip)),
    wallG: wall(tex.wallG), wall1: wall(tex.wall1),
    cream: make('c *= 0.96 + 0.08 * vn(vL.xy * 3.0 + vL.z); c = lit(c, n, 0.06);', { tint: 0xece3d0, side: DoubleSide }),
    carved: make('float k = fract(vL.x * 4.0 + vL.z * 4.0); c *= 0.7 + 0.3 * smoothstep(0.0, 0.25, abs(k - 0.5)); c = lit(c, n, 0.05);', { tint: 0xf1ecdf }),
    white: make('c = marble(vec2(vL.x + vL.z, vL.y) * 1.3, c); c = lit(c, n, 0.18);', { tint: 0xdfe0dc, side: DoubleSide }),
    steel: make('float k = abs(dot(n, normalize(uEye - vL))); c *= 0.45 + 0.75 * k * k; c = lit(c, n, 0.9);', { tint: 0xb9bdbf }),
    metal: make('c = lit(c, n, 0.4);', { tint: 0x7c8586 }),
    grille: make('c = texture2D(map, vU).rgb; c = lit(c, n, 0.3);', { ...map(tex.grille), side: DoubleSide }),
    wood: make('c = lit(c * (0.8 + 0.4 * vn(vec2(vL.x * 2.0, vL.y * 14.0 + vL.z * 14.0))), n, 0.25);', { tint: 0x3a1f16 }),
    gold: make('float k = 0.5 + 0.5 * abs(dot(n, normalize(uEye - vL))); c = lit(c * k, n, 0.8) + vec3(0.12, 0.075, 0.015) * k;', { tint: 0xd0a046 }),
    fan: make('c = lit(c, n, 0.1);', { tint: 0xf2eee2, side: DoubleSide, defines: { FAN: 1 } }),
    step: make('float r = step(0.5, abs(n.y)); c = r > 0.5 ? vec3(0.16, 0.165, 0.17) * (0.75 + 0.35 * step(0.5, fract(vL.z * 24.0))) : vec3(0.07); float e = fract(vU.x); c = lit(c, n, 0.4);', {}),
    glow: make('c *= 2.4;', { tint: 0xfff8ea, side: DoubleSide }),
    glowWarm: make('c *= 1.25;', { tint: 0xffe2ab, side: DoubleSide }),
    glowGreen: make('c = vec3(0.45, 1.5, 0.75);', { side: DoubleSide }),
    make, map,
  };
}
