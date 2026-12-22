// What the parts of the Dome of Soltaniyeh share: textures, uniforms (time, night, lamps) and materials, made on first
// use for a context. The materials know the building: brick weathers by height, the gallery is lit by its own lamps bay
// by bay at night, the hall by its lamps and the light from the dome's foot.
import { Color, MeshStandardMaterial, MeshBasicMaterial, DoubleSide } from 'three';
import { brickTextures, tileTextures, spandrelTextures, starTextures, latticeTexture, vaultTexture, pavingTextures, noiseTexture, BRICK_M, TILE_M, PAVE_M } from './tex.js';
import { HG, HC, HM, HR, AG, GT, CORR, DOME, T8, AH, HT } from './plan.js';

const CTX = new WeakMap(), F = (v) => v.toFixed(2);
export const VARY = 'varying vec3 vLp; varying vec3 vLn;';
export const VARY_SET = `{ vec4 lp4 = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    lp4 = instanceMatrix * lp4;
  #endif
  vLp = lp4.xyz; vLn = objectNormal; }`;
export const COMMON = `uniform float uLamp; uniform float uIn; uniform float uNight; uniform sampler2D uNoise; ${VARY}
  float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // the octagon's face, and the position in it: along, out
  vec3 faceCoords(vec3 P) {
    float k = floor(atan(P.x, P.z) / 0.785398 + 0.5), a = k * 0.785398; vec2 n = vec2(sin(a), cos(a));
    return vec3(k, dot(P.xz, vec2(n.y, -n.x)), dot(P.xz, n));
  }
  // night: sodium floods on the ground every 5 m or so throw pools of amber up the lower walls
  vec3 floods(vec3 P, vec3 N) {
    if (abs(N.y) > 0.75 || P.y > ${F(HG + 0.4)}) return vec3(0.0);
    vec2 t = normalize(vec2(N.z, -N.x) + 1e-5); float s = dot(P.xz, t), c = floor(s / 5.2), f = floor(atan(N.x, N.z) / 0.7854 + 0.5), l = 0.0;
    for (int i = -1; i <= 1; i++) {
      float id = c + float(i), h = hsh(vec2(id, f)), d = s - (id + 0.5 + (h - 0.5) * 0.4) * 5.2, w = 1.1 + 0.3 * max(P.y, 0.0);
      l += (0.45 + 0.8 * fract(h * 7.3)) * exp(-d * d / (2.0 * w * w)) * exp(-max(P.y, 0.0) / 6.5) * (0.35 + 0.65 * smoothstep(-0.2, 2.0, P.y));
    }
    // the floods stand off the wall, so niches and their sides get less of them
    vec2 nh = normalize(N.xz + 1e-5); float dn = dot(P.xz, nh), axis = step(0.98, max(abs(nh.x), abs(nh.y))), rec = 20.2 - dn;
    if (axis > 0.5 && max(abs(P.x), abs(P.z)) > 17.5 && P.z > -20.0) l *= rec > 3.2 ? 0.42 : 1.0 - 0.52 * smoothstep(0.15, 0.55, rec);
    float cut = 1.0 - smoothstep(${F(HG - 0.5)}, ${F(HG + 0.3)}, P.y);
    return mix(vec3(1.0, 0.56, 0.14), vec3(1.0, 0.68, 0.26), hsh(vec2(c, f + 3.0))) * (l * 2.5 + 0.04) * cut;
  }
  // the gallery's lamps: one on the floor of each bay against the front wall, each its own strength and colour
  vec3 bayLight(vec3 P, vec3 N) {
    vec3 fc = faceCoords(P); vec2 n = vec2(sin(fc.x * 0.785398), cos(fc.x * 0.785398)); vec3 Nf = vec3(dot(N.xz, vec2(n.y, -n.x)), N.y, dot(N.xz, n));
    vec3 L = vec3(0.0);
    for (int i = -1; i <= 1; i++) {
      float h = hsh(vec2(mod(fc.x + 8.0, 8.0) * 3.1 + 1.0, float(i) + 5.0)), h2 = fract(h * 13.7);
      vec3 col = h2 < 0.5 ? vec3(1.0, 0.74, 0.22) : h2 < 0.8 ? vec3(1.0, 0.86, 0.52) : vec3(0.84, 1.0, 0.68);
      vec3 d = vec3(float(i) * 4.5, ${F(HG + 0.35)}, ${F(AG - GT - 0.35)}) - vec3(fc.y, P.y, fc.z); float r2 = dot(d, d);
      L += col * (0.35 + 1.0 * h) * (abs(dot(Nf, d / sqrt(r2))) * 0.85 + 0.15) / (0.9 + r2 * 0.16);
    }
    return L;
  }
  // straight-line star strapwork, as in tex.js
  float strap(vec2 p) { vec4 a = vec4(p, p.x + p.y, p.x - p.y); vec4 o = vec4(0.2071, 0.2071, 0.292, 0.292);
    vec4 d1 = abs(a + o - floor(a + o + 0.5)), d2 = abs(a - o - floor(a - o + 0.5)); vec4 d = min(d1, d2) * vec4(1.0, 1.0, 0.7071, 0.7071); return min(min(d.x, d.y), min(d.z, d.w)); }
`;

// a standard material with our varyings, a colour chunk and a light chunk
export function custom(S, key, params, { colour = '', light = '', pars = '', rough = true, vert = '', vertPars = '' } = {}) {
  const m = new MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...params });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, S.U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VARY + vertPars).replace('#include <project_vertex>', '#include <project_vertex>\n' + VARY_SET + vert);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + pars + `\nfloat gRough = ${F(m.roughness)};`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{' + colour + '}')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{' + light + '}');
    if (rough) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = gRough;');
  };
  m.customProgramCacheKey = () => 'solt2-' + key;
  return m;
}

const BRICK_COLOUR = (extra = '') => `
  vec2 mu = vMapUv * ${F(BRICK_M)};
  vec4 nf = texture2D(uNoise, mu / 9.0), nm = texture2D(uNoise, mu / 23.0 + 0.37), nb = texture2D(uNoise, mu / 47.0 + 0.71);
  float streak = smoothstep(0.52, 0.8, texture2D(uNoise, vec2(mu.x / 1.7, vLp.y / 70.0)).g);
  float below = smoothstep(${F(HC - 5)}, ${F(HC)}, vLp.y) * (1.0 - smoothstep(${F(HM)}, ${F(HM + 0.4)}, vLp.y)) + smoothstep(${F(HG - 6)}, ${F(HG - 1)}, vLp.y) * (1.0 - smoothstep(${F(HG - 0.4)}, ${F(HG)}, vLp.y));
  vec3 c = diffuseColor.rgb * (0.94 + 0.16 * (nb.r - 0.5) + 0.1 * (nf.b - 0.5)) * vec3(1.09, 0.985, 0.80);
  c *= 1.0 - 0.2 * streak * below;
  // the lower storeys are a patchwork of old dark facing and pale repair with stepped, brick-sized edges
  vec2 bq = floor(mu / vec2(0.44, 0.25)) * vec2(0.44, 0.25);
  float rep = texture2D(uNoise, bq / 34.0 + 0.11).r * 0.8 + texture2D(uNoise, bq / 5.0).a * 0.2, lowW = 1.0 - smoothstep(${F(HG - 0.3)}, ${F(HG)}, vLp.y);
  c *= mix(1.0, 0.80, smoothstep(0.545, 0.56, rep) * lowW); c = mix(c, c * vec3(1.1, 1.06, 1.0), smoothstep(0.44, 0.425, rep) * lowW);
  c *= mix(1.0, 0.93, smoothstep(0.6, 0.615, rep) * (1.0 - lowW));
  // erosion: the skin of brick gone, a mud-coloured crust
  float er = smoothstep(0.62, 0.72, nm.g * 0.7 + nf.r * 0.3 + 0.07 * smoothstep(${F(HC - 1)}, ${F(HR)}, vLp.y));
  c = mix(c, vec3(0.58, 0.45, 0.31) * (0.85 + 0.3 * nf.a), er * 0.6);
  // putlog holes: a few small square sockets in rows
  vec2 pc = vec2(2.1, 1.55), id = floor(mu / pc), f = (fract(mu / pc) - 0.5) * pc;
  float ph = step(hsh(id), 0.34) * step(max(abs(f.x), abs(f.y)), 0.075);
  c *= 1.0 - 0.72 * ph;
  float damp = 1.0 - smoothstep(0.0, 1.4 + nf.g * 1.8, vLp.y);
  c *= mix(vec3(1.0), vec3(0.76, 0.72, 0.68), damp * 0.7);
  ${extra}
  diffuseColor.rgb = c;`;
const OUT_LIGHT = (k = 1) => `vec3 N0 = normalize(vLn); reflectedLight.directDiffuse += diffuseColor.rgb * uLamp * ${F(k)} * floods(vLp, N0);
  { vec3 fc = faceCoords(vLp); float rv = step(${F(AG - GT - 0.05)}, fc.z) * step(fc.z, ${F(AG - 0.03)}) * step(${F(HG)}, vLp.y) * step(vLp.y, ${F(HC)});
    if (rv > 0.5) reflectedLight.directDiffuse += diffuseColor.rgb * uLamp * bayLight(vLp, N0) * 1.1; }`;

// inside the hall: little daylight, lamps in the iwans (white below, yellow on the tribunes) and one high in the middle
const HALL_LIGHT = `
  vec3 N0 = normalize(vLn), fc = faceCoords(vLp); vec2 nn = vec2(sin(fc.x * 0.785398), cos(fc.x * 0.785398)); vec3 Nf = vec3(dot(N0.xz, vec2(nn.y, -nn.x)), N0.y, dot(N0.xz, nn)), Pf = vec3(fc.y, vLp.y, fc.z), S0 = vec3(0.0);
  float hk = hsh(vec2(mod(fc.x + 8.0, 8.0), 4.0));
  { vec3 d = vec3(0.0, 0.6, ${F(AH + 0.4)}) - Pf; float r2 = dot(d, d); S0 += mix(vec3(0.86, 0.9, 1.0), vec3(1.0, 0.82, 0.5), step(0.5, hk)) * (0.3 + 0.7 * abs(dot(Nf, d) / sqrt(r2))) * 2.3 / (1.0 + r2 * 0.17); }
  { vec3 d = vec3(0.0, ${F(HT + 0.8)}, ${F(AH + 0.8)}) - Pf; float r2 = dot(d, d); S0 += vec3(1.0, 0.7, 0.28) * (0.3 + 0.7 * abs(dot(Nf, d) / sqrt(r2))) * (0.5 + 1.5 * hk) / (1.0 + r2 * 0.2); }
  { vec3 d = vec3(0.0, 15.0, 0.0) - vLp; float r2 = dot(d, d); S0 += vec3(1.0, 0.92, 0.78) * abs(dot(N0, d) / sqrt(r2)) * 0.17 / (0.6 + r2 * 0.0035); }
  // daylight: from the eight windows at the dome's foot and the open door
  float dl = (1.0 - uNight) * (0.10 + 0.42 * exp(-abs(vLp.y - 31.0) / 8.0));
  S0 += vec3(0.95, 0.98, 1.0) * dl;
  reflectedLight.indirectDiffuse *= 0.3; reflectedLight.directDiffuse *= 0.0; reflectedLight.directSpecular *= 0.0;
  reflectedLight.directDiffuse += diffuseColor.rgb * S0 * uIn;`;

export function shared(ctx) {
  if (CTX.has(ctx)) return CTX.get(ctx);
  const tex = { brick: brickTextures(1024), cornice: tileTextures(512), spandrel: spandrelTextures(512), noise: noiseTexture(256) };
  const U = { uLamp: { value: 0 }, uIn: { value: 0.6 }, uNight: { value: 0 }, uTime: { value: 0 }, uLampCol: { value: new Color(1, 0.66, 0.32) }, uNoise: { value: tex.noise } };
  const S = { tex, U, mat: {} }, M = S.mat;
  CTX.set(ctx, S);
  const lazy = (name, f) => Object.defineProperty(M, name, { configurable: true, get() { const m = f(); Object.defineProperty(M, name, { value: m }); return m; } });
  const bk = { map: tex.brick.map, normalMap: tex.brick.normalMap }, tileCol = `vec2 mu = vMapUv * ${F(TILE_M)};
    float l = smoothstep(0.665, 0.69, texture2D(uNoise, mu / 4.7 + vLp.y * 0.03).g * 0.75 + texture2D(uNoise, mu / 0.9).a * 0.25);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(0.96, 1.04, 1.0) + 0.03, 0.42);   // dust and age on the glaze
    diffuseColor.rgb = mix(diffuseColor.rgb * (0.9 + 0.2 * texture2D(uNoise, mu / 2.0).b), vec3(0.72, 0.58, 0.41) * (0.85 + 0.3 * texture2D(uNoise, mu).a), l); gRough = mix(0.32, 0.95, l);`;
  lazy('brick', () => { const m = custom(S, 'brick', bk, { colour: BRICK_COLOUR(), light: OUT_LIGHT() }); m.normalScale.set(1.2, 1.2); return m; });
  lazy('siteBrick', () => { const m = custom(S, 'siteBrick', bk, { colour: BRICK_COLOUR() }); m.normalScale.set(1.2, 1.2); return m; });   // away from the lamps
  // minaret shafts: brick, with aTile giving how much glazed plait survives in big patches on one side
  lazy('minaret', () => custom(S, 'minaret', bk, { vertPars: '\nattribute float aTile; varying float vTile;', vert: '\nvTile = aTile;', pars: '\nvarying float vTile;', light: `reflectedLight.directDiffuse += diffuseColor.rgb * uLamp * vec3(0.5, 0.66, 1.0) * 0.10 * exp(-(vLp.y - ${F(HR)}) / 5.0) + diffuseColor.rgb * uLamp * vec3(1.0, 0.6, 0.25) * 0.05;`,
    colour: BRICK_COLOUR(`{ vec2 q = vec2(mu.x + mu.y, mu.x - mu.y) / 0.9; float par = mod(floor(q.x) + floor(q.y), 2.0), st = step(0.42, fract((par < 0.5 ? q.x : q.y) * 2.0));
      vec3 g = mix(vec3(0.20, 0.56, 0.58), vec3(0.11, 0.36, 0.44), st); float tp = smoothstep(0.0, 0.05, vTile + (texture2D(uNoise, mu / 7.0 + 0.6).g - 0.5) * 1.1 + (nf.a - 0.5) * 0.5 - 0.5);
      c = mix(c, g * (0.85 + 0.3 * nf.a), tp); gRough = mix(0.92, 0.4, tp); }`) }));
  lazy('tile', () => custom(S, 'tile', { map: tex.spandrel.map, normalMap: tex.spandrel.normalMap }, { colour: tileCol, light: OUT_LIGHT() }));
  lazy('cornice', () => custom(S, 'cornice', { map: tex.cornice.map, normalMap: tex.cornice.normalMap, side: DoubleSide, color: new Color(0.72, 0.82, 0.92) }, { colour: tileCol, light: OUT_LIGHT() }));
  // bare plaster beds and brackets on the cornice
  lazy('plaster', () => custom(S, 'plaster', { color: 0xc9ad84, side: DoubleSide }, { colour: 'vec4 n = texture2D(uNoise, vec2(vLp.x + vLp.z, vLp.y) / 2.1), n2 = texture2D(uNoise, vec2(vLp.x - vLp.z, vLp.y) / 0.6); diffuseColor.rgb *= (0.78 + 0.4 * n.g) * (0.9 + 0.2 * n2.a);', light: OUT_LIGHT() }));
  lazy('sill', () => custom(S, 'sill', { color: 0xe0c69a }, { colour: `vec2 mu = vec2(faceCoords(vLp).y, vLp.y); float s = strap(mu * 2.6); vec4 n = texture2D(uNoise, mu / 2.0);
    diffuseColor.rgb *= (0.84 + 0.26 * n.g) * mix(1.0, 0.86, smoothstep(0.05, 0.09, s) * step(${F(HG + 0.2)}, vLp.y) * step(vLp.y, ${F(HG + 0.98)}));`, light: OUT_LIGHT() }));
  // the gallery's corridor walls, and its painted vaults
  const GAL = `vec3 N0 = normalize(vLn); reflectedLight.indirectDiffuse *= mix(1.15, 0.6, uNight); reflectedLight.directDiffuse += diffuseColor.rgb * (uLamp * 3.6 * bayLight(vLp, N0) + (1.0 - uNight) * vec3(0.20, 0.19, 0.17) * (0.5 + 0.8 * smoothstep(-0.4, 0.9, -N0.y)));`;
  lazy('gallery', () => custom(S, 'gallery', { ...bk, side: DoubleSide }, { colour: BRICK_COLOUR(), light: GAL }));
  lazy('vault', () => custom(S, 'vault', { map: vaultTexture(1024), side: DoubleSide }, { colour: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.44, 0.31), 0.22 + 0.3 * uLamp);', light: GAL + 'reflectedLight.indirectDiffuse *= mix(0.6, 1.0, uNight); reflectedLight.directDiffuse *= mix(0.62, 1.0, uNight);' }));
  lazy('wood', () => custom(S, 'wood', { color: 0x6e4a2c, roughness: 0.75 }, { colour: 'diffuseColor.rgb *= 0.75 + 0.5 * texture2D(uNoise, vec2((vLp.x + vLp.z) * 1.7, vLp.y * 0.12)).b;', light: OUT_LIGHT(0.5), rough: false }));
  lazy('dark', () => new MeshStandardMaterial({ color: 0x17120d, roughness: 1 }));
  // ---- the hall
  lazy('hall', () => custom(S, 'hall', { ...bk, side: DoubleSide }, { light: HALL_LIGHT, colour: `
    vec2 mu = vMapUv * ${F(BRICK_M)}; vec4 n1 = texture2D(uNoise, mu / 11.0), n2 = texture2D(uNoise, mu / 3.1 + 0.3), n3 = texture2D(uNoise, mu / 0.7);
    float w = n1.g * 0.6 + n2.r * 0.4; vec3 c = diffuseColor.rgb;
    // the first decoration: small turquoise and cobalt squares set in the brick in diagonal keys
    vec2 cel = floor(mu / vec2(0.085, 0.0625)), cf = fract(mu / vec2(0.085, 0.0625)); float da = mod(cel.x + cel.y, 12.0), db = mod(cel.x - cel.y, 12.0);
    float key = max(step(da, 0.5) * step(mod(cel.y, 12.0), 7.5), step(db, 0.5) * step(3.5, mod(cel.y, 12.0))) + step(abs(da - 4.0), 0.5) * step(abs(db - 4.0), 1.5);
    key = min(key, 1.0) * step(0.1, cf.x) * step(cf.x, 0.9) * step(0.12, cf.y) * step(cf.y, 0.88);
    vec3 glz = hsh(cel) < 0.3 ? vec3(0.05, 0.14, 0.42) : vec3(0.08, 0.46, 0.55);
    // plaster of the second decoration, grey-cream, stained, painted with faint blue-black strapwork
    vec3 pl = vec3(0.72, 0.64, 0.51) * (0.82 + 0.3 * n2.g) * (0.93 + 0.14 * n3.a); pl *= mix(1.0, 0.72, smoothstep(0.55, 0.75, n1.b));
    float st = strap(mu / 0.9), st2 = strap(mu / 0.3 + 0.17); pl = mix(pl, vec3(0.25, 0.26, 0.28), (smoothstep(0.045, 0.03, st) * 0.34 + smoothstep(0.07, 0.04, st2) * 0.1) * smoothstep(0.62, 0.45, w));
    float up = smoothstep(3.95, 4.0, vLp.y), lost = smoothstep(0.545, 0.56, w);
    vec3 low = mix(c, glz, key);
    // the dado's green-turquoise hexagons, left in patches
    { vec2 q = mu / 0.23; vec2 s = vec2(1.0, 1.7320508), a = mod(q, s) - s * 0.5, b = mod(q - s * 0.5, s) - s * 0.5, g = dot(a, a) < dot(b, b) ? a : b; vec2 ci = q - g;
      float hx = max(abs(g.x), dot(abs(g), vec2(0.5, 0.8660254))), has = step(texture2D(uNoise, ci * 0.23 / 7.0 + 0.5).r, 0.44) * step(vLp.y, 3.55);
      vec3 hc = vec3(0.04, 0.27, 0.27) * (0.75 + 0.5 * hsh(ci)); low = mix(low, mix(vec3(0.72, 0.66, 0.55), hc, smoothstep(0.485, 0.465, hx)), has); gRough = mix(0.92, 0.3, has * (1.0 - up)); }
    // the brown-red border along the dado's top
    low = mix(low, mix(vec3(0.46, 0.22, 0.14), vec3(0.74, 0.62, 0.45), smoothstep(0.05, 0.03, strap(mu / 0.36))), step(3.6, vLp.y));
    vec3 hi = mix(pl, mix(c, glz, key) * 0.95, lost);
    diffuseColor.rgb = mix(low, hi, up);` }));
  lazy('hallPlaster', () => custom(S, 'hallPlaster', { color: 0xffffff, side: DoubleSide }, { light: HALL_LIGHT, colour: `
    float a = atan(vLp.x, vLp.z); vec3 fq = faceCoords(vLp); vec2 mu = vLp.y > 41.0 ? vLp.xz : vLp.y > 20.4 ? vec2(a * 12.7324, vLp.y) : abs(vLn.y) > 0.5 ? fq.yz : vec2(fq.y + fq.z, vLp.y);
    vec4 n1 = texture2D(uNoise, mu / 10.0), n2 = texture2D(uNoise, mu / 2.5);
    vec3 pl = vec3(0.74, 0.67, 0.55) * (0.78 + 0.34 * n2.g) * (0.85 + 0.25 * n1.r);
    float br = smoothstep(0.52, 0.56, n1.g * 0.65 + n2.b * 0.35);   // plaster fallen: courses of brick behind
    vec3 bc = vec3(0.62, 0.49, 0.36) * (0.72 + 0.28 * smoothstep(0.08, 0.2, fract(vLp.y / 0.0625 / 4.0))) * (0.85 + 0.3 * n2.a);
    float st = strap(mu / 0.62); pl = mix(pl, vec3(0.24, 0.27, 0.32), smoothstep(0.05, 0.03, st) * 0.4 * step(vLp.y, 32.0));
    diffuseColor.rgb = mix(pl, bc, br);` }));
  lazy('star', () => { const t = starTextures(512); return custom(S, 'star', { map: t.map, normalMap: t.normalMap, side: DoubleSide }, { light: HALL_LIGHT }); });
  lazy('lattice', () => custom(S, 'lattice', { map: latticeTexture(256), alphaTest: 0.5, side: DoubleSide, roughness: 0.7 }, { light: HALL_LIGHT, rough: false }));
  lazy('hallWood', () => custom(S, 'hallWood', { color: 0x5a3822, roughness: 0.7 }, { light: HALL_LIGHT, rough: false }));
  lazy('steel', () => custom(S, 'steel', { color: 0xb4b4ae, roughness: 0.6 }, { light: HALL_LIGHT, rough: false }));
  // daylight behind a lattice (a lamp's warm light by night)
  lazy('glow', () => new MeshBasicMaterial({ color: 0xffffff }));
  const pave = () => S.pave || (S.pave = pavingTextures(1024));
  lazy('hallFloor', () => custom(S, 'hallFloor', { map: pave().map, normalMap: pave().normalMap, roughness: 0.8 }, { light: HALL_LIGHT + 'reflectedLight.directDiffuse *= 1.25;', rough: false }));
  lazy('paving', () => custom(S, 'paving', { map: pave().map, normalMap: pave().normalMap, roughness: 0.95 }, { rough: false, light: '' }));
  lazy('galleryFloor', () => custom(S, 'galleryFloor', { map: pave().map, normalMap: pave().normalMap, roughness: 0.9 }, { light: GAL, rough: false }));
  S.PAVE_M = PAVE_M; void T8; void CORR; void DOME;
  return S;
}
