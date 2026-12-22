// The rooms' light and materials. Inside, neither the sun nor the sky's lamps reach: each room lights its own surfaces in the
// shader, per pixel, from its real lamps (chandeliers, sconces) and, by day, its windows and doors, with the box of the room
// for the soft dark of the corners and for what a polished floor mirrors. One shader, one set of values per room (`env`).
// Colours come from the vertices (soup.js); the bodies below add each material's grain, joints and relief.
import { MeshBasicMaterial, Vector3, Vector4, Color, DoubleSide } from 'three';
import { U } from '../stone.js';
import { reliefTexture } from './relief.js';
import { carpetTexture } from './props/carpet.js';

export const meta = {
  id: 'saadabad-palace/white-palace-rooms-light', name: { fa: 'نور و مواد اتاق‌های کاخ سفید', en: 'White Palace: the rooms\' light and materials' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/refs/white-palace (014, 053, 058, 085, 092, 093, 148, 171, 253)'],
};
export const NL = 16, ND = 3;
export const eye = { value: new Vector3() }, eyeUp = { value: new Vector3() }, day = { value: 1 };                   // the eye in the palace's frame; daylight 0-1; eyeUp: the eye above the first floor, whose rooms are built at y = 0 and lifted as a group
const LAMP = new Color(1.0, 0.86, 0.69), SKY = new Color(0.86, 0.94, 1.08);
// lamps: [x, y, z, strength]; days: the same, for windows; box: [x0, y0, z0, x1, y1, z1]; amb: the light thrown back by the room
export function roomEnv({ lamps = [], days = [], box, amb = 0xffffff, ambK = 0.3, dayAmb = 0.12, wall = 0xaab6c6, ceil = 0xe8e2d6, up = false }) {
  const fill = (a, n) => Array.from({ length: n }, (_, i) => new Vector4(...(a[i] || [0, -99, 0, 0])));
  return { uL: { value: fill(lamps, NL) }, uD: { value: fill(days, ND) }, uB0: { value: new Vector3(...box.slice(0, 3)) }, uB1: { value: new Vector3(...box.slice(3)) },
    uAmb: { value: new Color(amb).multiplyScalar(ambK) }, uDayAmb: { value: dayAmb }, uWallC: { value: new Color(wall) }, uCeilC: { value: new Color(ceil) }, uN: U.uN, uEye: up ? eyeUp : eye, uDay: day, uLamp: { value: LAMP }, uSky: { value: SKY }, uR: { value: null }, uCarpet: { value: null } };
}
const FRAG = `varying vec2 vM; varying vec2 vLit; varying vec3 vP; varying vec3 vNl;
uniform sampler2D uN, uR, uCarpet; uniform vec4 uL[${NL}], uD[${ND}]; uniform vec3 uB0, uB1, uAmb, uWallC, uCeilC, uEye, uLamp, uSky; uniform float uDay, uDayAmb;
float h11(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 blocks(vec2 p, vec2 s, float jw, float j) {   // x tone, y the joint (as in stone.js, with true running courses)
  vec2 q = p / s; float r = floor(q.y); q.x += h11(vec2(r, 7.0)) * j + mod(r, 2.0) * 0.5 * (1.0 - j); float c = floor(q.x), f = q.x - c, fy = q.y - r;
  float d = min(min(f, 1.0 - f) * s.x, min(fy, 1.0 - fy) * s.y), w = max(fwidth(p.x) + fwidth(p.y), 1e-4);
  return vec2(h11(vec2(c + 13.0, r + 5.0)), (1.0 - smoothstep(jw * 0.5, jw * 0.5 + w, d)) * min(1.0, jw / w + 0.12)); }`;
// opt.tex: a texture of the material's own (uT); opt.decl: more declarations
export function mk(env, body, opt = {}) {
  const m = new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide, ...(opt.mat || {}) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, env); if (opt.tex) s.uniforms.uT = { value: opt.tex };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aLit; varying vec2 vM; varying vec2 vLit; varying vec3 vP; varying vec3 vNl;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vM = uv; vLit = aLit; vP = transformed; vNl = normal;
#ifdef USE_INSTANCING
vP = (instanceMatrix * vec4(transformed, 1.0)).xyz; vNl = mat3(instanceMatrix) * normal;
#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG + (opt.tex ? '\nuniform sampler2D uT;' : ''))
      .replace('#include <opaque_fragment>', `
{ vec2 p = vM; vec3 c = diffuseColor.rgb, glow = vec3(0.0), N = normalize(vNl); if (!gl_FrontFacing) N = -N;
  float bumpH = 0.0, ks = 0.0, gl = 40.0, mir = 0.0, metal = 0.0, wrap = 0.12, a = diffuseColor.a, n1 = texture2D(uN, p * 0.031).r, n2 = texture2D(uN, p * 0.17).g, n3 = texture2D(uN, p * 0.9).b;
  ${body}
  ${opt.bump ? `{ vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(bumpH) * r1 + dFdy(bumpH) * r2); N = normalize(abs(det) * N - g); }` : ''}
  vec3 Vv = normalize(uEye - vP), R = reflect(-Vv, N), sum = vec3(0.0), spec = vec3(0.0);
  for (int i = 0; i < ${NL}; i++) { vec4 L = uL[i]; if (L.w <= 0.0) break; vec3 d = L.xyz - vP; float q = dot(d, d), il = inversesqrt(q), e = L.w / (q + 0.35); float nl = dot(N, d) * il; sum += uLamp * (e * max((nl + wrap) / (1.0 + wrap), 0.0));
    ${opt.spec ? 'float rl = max(dot(R, d) * il, 0.0); spec += uLamp * (sqrt(e) * pow(rl, gl) * step(0.0, nl));' : ''} }
  for (int i = 0; i < ${ND}; i++) { vec4 L = uD[i]; if (L.w <= 0.0) break; vec3 d = L.xyz - vP; float q = dot(d, d), il = inversesqrt(q), e = uDay * L.w / (q + 2.0), nl = dot(N, d) * il; sum += uSky * (e * max((nl + 0.25) / 1.25, 0.0));
    ${opt.spec ? 'float rl = max(dot(R, d) * il, 0.0); spec += uSky * (sqrt(e) * pow(rl, gl * 0.18) * 0.5 * step(0.0, nl));' : ''} }
  vec3 e0 = abs(vP - uB0), e1 = abs(uB1 - vP), an = abs(N); vec3 k = smoothstep(vec3(-0.05), vec3(0.9), min(e0, e1)); k = mix(vec3(1.0), 0.68 + 0.32 * k, 1.0 - an);
  float ao = vLit.x * k.x * k.y * k.z;
  vec3 amb = uAmb * (0.82 + 0.18 * N.y * sign(3.0 - vP.y) ) + uSky * (uDayAmb * uDay);
  vec3 lit = c * (sum * (0.35 + 0.65 * ao) + amb * ao) * (1.0 - metal);
  ${opt.spec ? `float fr = 0.04 + 0.96 * pow(1.0 - max(dot(N, Vv), 0.0), 5.0); vec3 rc = vec3(0.0);
  if (mir > 0.0 || metal > 0.0) { vec3 t = ((mix(uB0, uB1, step(vec3(0.0), R))) - vP) / (R + vec3(1e-5)); float tm = max(min(t.x, min(t.y, t.z)), 0.0); vec3 hp = vP + R * tm; float hy = clamp((hp.y - uB0.y) / (uB1.y - uB0.y), 0.0, 1.0);
    rc = (hp.y > uB1.y - 0.05 ? uCeilC * 0.8 : hp.y < uB0.y + 0.05 ? vec3(0.42, 0.38, 0.30) : uWallC * (0.42 + 0.35 * hy)) * (uAmb * 2.4 + uSky * uDayAmb * uDay); }
  lit += rc * mix(vec3(mir * clamp(fr * 2.4 + 0.10, 0.0, 1.0)), c * 1.15, metal) * ao + spec * ks * mix(vec3(1.0), c * 2.0, metal);` : ''}
  outgoingLight = lit + glow; diffuseColor.a = a; }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'wpr:' + body + (opt.bump ? 'b' : '') + (opt.spec ? 's' : '') + (opt.tex ? 't' : ''); return m;
}
// what every room can use, for one room's light
export function roomMaterials(env) {
  env.uR.value = reliefTexture(); env.uCarpet.value = carpetTexture();
  return {
    paint: mk(env, 'c *= 0.985 + 0.03 * (n2 - 0.5); ks = 0.05; gl = 18.0;', { spec: true }),
    plaster: mk(env, 'float h = texture2D(uR, p).r; bumpH = h * 0.055; c *= 0.76 + 0.30 * h; wrap = 0.22;', { bump: true }),      // the ceilings' relief: uv in the atlas
    onyx: mk(env, `vec2 b = blocks(p, vec2(0.148, 0.62), 0.004, 0.75); float v = texture2D(uN, p * vec2(0.5, 0.19) + b.x * 3.7).g, w = texture2D(uN, p * vec2(1.3, 0.45) + b.x * 9.1).b;
  vec3 y = mix(vec3(0.50, 0.47, 0.32), vec3(0.72, 0.68, 0.51), smoothstep(0.3, 0.7, v)); y = mix(y, vec3(0.42, 0.40, 0.25), smoothstep(0.60, 0.78, w) * 0.55); y = mix(y, vec3(0.62, 0.46, 0.31), smoothstep(0.66, 0.82, v) * 0.4); c *= y * (0.66 + 0.36 * b.x); c = mix(c, c * 0.45, b.y * 0.8);
  bumpH = -b.y * 0.003; ks = 0.35; gl = 60.0; mir = 0.35; wrap = 0.35;`, { spec: true, bump: true }),                             // the columns' pale green onyx marble, light seeping into it
    floor: mk(env, `vec2 b = blocks(p, vec2(0.78, 0.52), 0.005, 0.12), q = p + b.x * 17.0; float v = texture2D(uN, q * 0.10).r, w = texture2D(uN, q * vec2(0.33, 0.19) + v * 0.3).g, vk = 1.0 - smoothstep(0.0, 0.035, abs(w - 0.52)), e = texture2D(uN, q * 0.9 + v).b;
  vec3 y = mix(vec3(0.44, 0.425, 0.32), vec3(0.66, 0.63, 0.50), smoothstep(0.34, 0.66, v * 0.6 + w * 0.4)); y = mix(y, vec3(0.43, 0.42, 0.32), vk * smoothstep(0.42, 0.62, e) * 0.55); y = mix(y, vec3(0.62, 0.48, 0.32), smoothstep(0.58, 0.74, e * 0.45 + w * 0.55) * 0.35);
  c *= y * (0.82 + 0.28 * b.x); c = mix(c, c * 0.42, b.y * 0.8); N = normalize(N + (vec3(n2, 0.0, n3) - 0.5) * vec3(0.014, 0.0, 0.014)); ks = 2.2; gl = 170.0; mir = 1.0;`, { spec: true }),
    marble: mk(env, `vec2 b = blocks(p, vec2(0.92, 0.74), 0.004, 0.0), q = p + b.x * 13.0; float v = texture2D(uN, q * vec2(0.09, 0.14)).r, w = texture2D(uN, q * vec2(0.21, 0.36) + v * 0.4).g, e = texture2D(uN, q * 0.8 + v).b, vk = 1.0 - smoothstep(0.0, 0.05, abs(w - 0.5));
  vec3 y = mix(vec3(0.55, 0.54, 0.50), vec3(0.78, 0.76, 0.70), smoothstep(0.3, 0.7, v * 0.5 + w * 0.5)); y = mix(y, vec3(0.50, 0.50, 0.48), vk * smoothstep(0.40, 0.60, e) * 0.5); c *= y * (0.92 + 0.12 * b.x) * (0.96 + 0.08 * e); c = mix(c, c * 0.5, b.y * 0.7); ks = 0.5; gl = 130.0; mir = 0.9;`, { spec: true }),
    wood: mk(env, `float g = texture2D(uN, p * vec2(3.1, 0.35)).b, h = texture2D(uN, p * vec2(9.0, 0.8)).a; c *= 0.72 + 0.42 * g + 0.16 * h; ks = 0.35; gl = 36.0; mir = 0.25;`, { spec: true }),
    carved: mk(env, 'float h = texture2D(uR, p).r; bumpH = h * 0.02; c *= 0.55 + 0.75 * h; ks = 0.25; gl = 22.0;', { spec: true, bump: true }),   // carved wood: uv in the atlas
    gilt: mk(env, 'c *= 0.75 + 0.5 * n3; metal = 0.75; ks = 0.7; gl = 26.0;', { spec: true }),
    giltRelief: mk(env, 'float h = texture2D(uR, p).r; if (h < 0.13) discard; bumpH = h * 0.03; c *= 0.35 + 0.95 * h; metal = 0.7; ks = 0.6; gl = 24.0;', { spec: true, bump: true, mat: { side: DoubleSide } }),
    crystal: mk(env, 'float t = pow(1.0 - abs(dot(N, normalize(uEye - vP))), 1.5), s = h11(floor(gl_FragCoord.xy * 0.25) + floor(vP.xz * 90.0)); c = mix(vec3(0.42, 0.44, 0.47), vec3(1.0), t); ks = 1.1; gl = 30.0; mir = 1.0; glow = uLamp * (0.10 + 0.55 * step(0.86, s) + 0.18 * t);', { spec: true }),
    flame: mk(env, 'glow = vec3(1.0, 0.86, 0.64) * 2.6;'),
    cloth: mk(env, 'vec2 w = max(fwidth(p) * 700.0, vec2(1e-4)); c *= 0.94 + 0.12 * (n3 - 0.5) + 0.05 * sin(p.x * 700.0) * sin(p.y * 700.0) * (1.0 - clamp(max(w.x, w.y) * 0.5, 0.0, 1.0)); wrap = 0.35;'),
    damask: mk(env, 'float h = smoothstep(0.30, 0.42, textureGrad(uR, vec2(0.75, 0.25) + 0.004 + 0.242 * fract(p / 0.40), dFdx(p) * 0.605, dFdy(p) * 0.605).r); vec3 g = min(c * 2.2 + vec3(0.30, 0.20, 0.10), vec3(0.40, 0.32, 0.22)); c = mix(c, g, h * 0.6); c *= 0.9 + 0.2 * (n3 - 0.5); wrap = 0.35; ks = 0.06; gl = 10.0;', { spec: true }),   // woven leaf pattern of the seats
    carpet: mk(env, 'c *= texture2D(uCarpet, p).rgb * (0.86 + 0.28 * n3); wrap = 0.35;'),
    get tapestry() { return this.carpet; },
    mirror: mk(env, 'c *= 0.05; mir = 6.0; ks = 0.4; gl = 300.0;', { spec: true }),
    glow: mk(env, 'float f = 0.5 + 0.5 * sin(p.x * 21.0 + 6.0 * texture2D(uN, vec2(p.x * 0.3, p.y * 0.01)).g); glow = c * uSky * (0.10 * (1.0 - uDay) * 0.2 + uDay * (0.62 + 0.40 * f) * (0.72 + 0.28 * vLit.y)); c *= 0.25;'),          // sheer curtain with the day behind it
    drape: mk(env, 'float f = 0.5 + 0.5 * sin(p.x * 34.0 + 5.0 * texture2D(uN, vec2(p.x * 0.3, p.y * 0.02)).g); c *= 0.45 + 0.75 * f; wrap = 0.4;', { mat: { side: DoubleSide } }),
    shade: mk(env, 'vec2 q = smoothstep(vec2(0.0), vec2(0.5), min(p, 1.0 - p)); a = 0.62 * q.x * q.y * vLit.y; c = vec3(0.012, 0.010, 0.008);', { mat: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } }),   // the soft dark under furniture
    env,
  };
}
export function build() { const e = roomEnv({ box: [-3, 0, -3, 3, 5, 3], lamps: [[0, 3, 2, 6]] }); return roomMaterials(e).onyx; }
