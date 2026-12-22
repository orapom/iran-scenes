// The White Palace's materials, all made in code (no image files): the white stone facing with its faint wide joints,
// the grey dressed ashlar of the basement, the pale ashlar of the stairs' cheek walls with its black rain stains, the
// worn stone of the steps, paint, iron, glass with drawn curtains, sheet metal. They share one small noise texture and
// one shader that works in metres on the parts' UVs (geo.js), so nothing tiles; joints and grain are filtered by the
// pixel's own size, so they fade out instead of sparkling far off. Colours from white-palace-167, 168, 228, 229, 256.
// At night the floodlights' wash is added from the parts' baked `wash` value (night.js sets the uniforms).
import { MeshStandardMaterial, DataTexture, RGBAFormat, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, Color, DoubleSide } from 'three';
import { noise2, fbm } from '../../../tex.js';
import { GLOW_LOCAL } from '../grounds/night-lamps.js';

export const meta = {
  id: 'saadabad-palace/white-palace-stone', name: { fa: 'سنگ سفید و دیگر مواد کاخ سفید', en: 'White stone and the palace\'s other materials' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace'],
};

// shared by every material of the palace; night.js writes them each frame
export const U = { uNight: { value: 0 }, uFlood: { value: new Color(1.0, 0.91, 0.74) }, uSkyC: { value: new Color(0.6, 0.72, 0.86) }, uN: { value: null } };

function noiseTex() {
  const S = 256, d = new Uint8Array(S * S * 4), a = noise2(41, 8), b = noise2(42, 16), c = noise2(43, 32), e = noise2(44, 64);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = (y * S + x) * 4;
    d[i] = 255 * fbm(a, u * 8, v * 8, 3); d[i + 1] = 255 * fbm(b, u * 16, v * 16, 3); d[i + 2] = 255 * fbm(c, u * 32, v * 32, 3); d[i + 3] = 255 * e(u * 64, v * 64);
  }
  const t = new DataTexture(d, S, S, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

const HEAD = `varying vec2 vM; varying vec2 vLit; varying vec3 vLp;
uniform sampler2D uN; uniform float uNight; uniform vec3 uFlood, uSkyC; float bumpH = 0.0; float washK = 1.0;
float h11(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// blocks: x tone (0-1), y the joint's darkness (filtered), size (w, h), j = how uneven the vertical joints are
vec2 blocks(vec2 p, vec2 s, float jw, float j) {
  vec2 q = p / s; float r = floor(q.y); q.x += h11(vec2(r, 7.0)); float c = floor(q.x), f = q.x - c;
  float l = (h11(vec2(c, r)) - 0.5) * j, k = (h11(vec2(c + 1.0, r)) - 0.5) * j;
  if (f < l) { c -= 1.0; k = l; l = (h11(vec2(c, r)) - 0.5) * j - 1.0; } else if (f > 1.0 + k) { c += 1.0; l = k + 1.0; k = (h11(vec2(c + 1.0, r)) - 0.5) * j + 1.0; }
  float dx = min(f - l, 1.0 + k - f) * s.x, fy = fract(q.y), dy = min(fy, 1.0 - fy) * s.y;
  float d = min(dx, dy), w = max(fwidth(p.x) + fwidth(p.y), 1e-4), o = jw + w;
  return vec2(h11(vec2(c + 13.0, r + 5.0)), (1.0 - smoothstep(jw * 0.5, jw * 0.5 + w, d)) * min(1.0, jw / w + 0.12));
}`;
// extra.local: false for a building standing elsewhere (the palace's own lamps do not reach it); extra.head: more shader functions
export const stoneMk = (opt, body, extra = {}) => {
  const m = new MeshStandardMaterial({ metalness: 0, roughness: 0.85, ...opt });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aLit; varying vec2 vM; varying vec2 vLit; varying vec3 vLp;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vM = uv; vLit = aLit; vLp = transformed;
#ifdef USE_INSTANCING
vLp = (instanceMatrix * vec4(transformed, 1.0)).xyz;
#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + GLOW_LOCAL + (extra.head || ''))
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec2 p = vM; vec3 c = diffuseColor.rgb; float n1 = texture2D(uN, p * 0.021).r, n2 = texture2D(uN, p * 0.11).g, n3 = texture2D(uN, p * 0.73).b;\n${body}\ndiffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (extra.rough || ''))
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection;
  vec3 gr = sign(det) * (dFdx(bumpH) * r1 + dFdy(bumpH) * r2); normal = normalize(abs(det) * normal - gr * 0.8); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uNight > 0.001) totalEmissiveRadiance += diffuseColor.rgb * uNight * (uFlood * (vLit.y * washK) + vec3(1.0, 0.74, 0.42) * (${extra.local === false ? '0.0' : '0.75 * vLit.x * lampGlow(vLp)'}));
${extra.emis || ''}`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= vLit.x;');
  };
  m.customProgramCacheKey = () => 'wp:' + (extra.local === false ? 'g' : '') + body + (extra.emis || '') + (extra.rough || '');
  return m;
};

// the floodlights stand low before each front: brightest a few metres up, still strong at the eave, nearly white (white-palace-051)
const FLOOD = 'washK = (0.27 + 0.50 * exp(-max(vLp.y - 1.0, 0.0) / 7.0)) * (0.82 + 0.36 * texture2D(uN, vec2(p.x * 0.05, 0.3)).r);';
const WHITE = (strength) => `
  vec2 b = blocks(p, vec2(1.32, 0.64), 0.006, 0.0);
  float st = texture2D(uN, vec2(p.x * 0.31, p.y * 0.012)).b, eave = smoothstep(3.2, 0.0, 14.6 - vLp.y), foot = smoothstep(1.4, 0.0, vLp.y + 0.6);
  float nearK = 1.0 - smoothstep(9.0, 26.0, length(vViewPosition)); b.y *= 0.22 + 0.5 * nearK;   // the joints are hair lines: gone at the opening view's distance (167)
  c *= 0.975 + 0.022 * (b.x - 0.5) + 0.07 * (n1 - 0.5) + 0.045 * (n2 - 0.5) + 0.035 * (n3 - 0.5);
  float dirt = smoothstep(0.52, 0.78, st) * (0.10 + 0.9 * eave * eave + 0.45 * foot) * ${strength.toFixed(2)};
  c = mix(c, c * vec3(0.80, 0.75, 0.66), dirt * 0.55);
  c = mix(c, c * vec3(0.72, 0.69, 0.64), b.y * 0.55);
  c *= 1.0 - 0.10 * smoothstep(1.1, 0.0, 14.6 - vLp.y) * step(vLp.y, 14.61);
  bumpH = n3 * 0.0025 - b.y * 0.003; ${FLOOD}`;

const mk = stoneMk;
let M = null;
export function materials() {
  if (M) return M; U.uN.value = noiseTex();
  M = {
    white: mk({ color: 0xf7f1e6, roughness: 0.78 }, WHITE(1)),
    // the frieze's fine grooves are geometry; mouldings and coping of the same stone, without joints
    trim: mk({ color: 0xf1ebe0, roughness: 0.78 }, `c *= 0.96 + 0.10 * (n1 - 0.5) + 0.06 * (n2 - 0.5) + 0.04 * (n3 - 0.5);
  float st = texture2D(uN, vec2(p.x * 0.4, p.y * 0.05)).b; c = mix(c, c * vec3(0.72, 0.68, 0.60), smoothstep(0.55, 0.8, st) * 0.35); bumpH = n3 * 0.002; ${FLOOD}`),
    grey: mk({ color: 0x9a968d, roughness: 0.8 }, `vec2 b = blocks(p, vec2(1.02, 0.55), 0.009, 0.62);
  c *= 0.84 + 0.30 * b.x + 0.20 * (n1 - 0.5) + 0.22 * (n2 - 0.5) + 0.14 * (n3 - 0.5); c = mix(c, vec3(0.50, 0.475, 0.42) * (0.8 + 0.4 * n2), smoothstep(0.80, 0.95, b.x) * 0.5);
  float st = texture2D(uN, vec2(p.x * 0.45, p.y * 0.03)).b; c = mix(c, c * 0.62, smoothstep(0.5, 0.75, st) * 0.5); c = mix(c, vec3(0.10, 0.10, 0.095), b.y * 0.55);
  bumpH = n3 * 0.004 + b.x * 0.004 - b.y * 0.006; ${FLOOD}`),
    cheek: mk({ color: 0xd2ccbe, roughness: 0.82 }, `vec2 b = blocks(p, vec2(0.86, 0.40), 0.010, 0.7);
  c *= 0.82 + 0.26 * b.x + 0.18 * (n1 - 0.5) + 0.16 * (n2 - 0.5) + 0.10 * (n3 - 0.5);
  float st = texture2D(uN, vec2(p.x * 0.24, p.y * 0.035)).b, sm = texture2D(uN, vec2(p.x * 0.9, p.y * 0.08)).g; c = mix(c, c * vec3(0.40, 0.38, 0.35), smoothstep(0.56, 0.78, st) * smoothstep(0.42, 0.62, sm) * 0.75);
  c = mix(c, vec3(0.13, 0.125, 0.115), b.y * 0.6); bumpH = n3 * 0.004 + b.x * 0.005 - b.y * 0.008; ${FLOOD}`),
    // treads pale and worn, risers dark with brown runs (white-palace-168, 082): the face's own direction tells them apart
    step: mk({ color: 0xc0bab0, roughness: 0.86 }, `float up = step(0.5, abs(normalize(cross(dFdx(vLp), dFdy(vLp))).y)); vec2 b = blocks(vec2(p.x, floor(vLp.y * 12.44 + 0.5) + 0.5), vec2(1.55, 1.0), 0.009, 0.5);
  float run = texture2D(uN, vec2(p.x * 1.3, floor(vLp.y * 6.2) * 0.137)).b, run2 = texture2D(uN, vec2(p.x * 0.23, floor(vLp.y * 6.2) * 0.31)).g;
  vec3 tread = c * (1.05 + 0.18 * (n2 - 0.5) + 0.16 * (n3 - 0.5)), ris = c * vec3(0.52, 0.51, 0.485) * (0.80 + 0.42 * run) * (0.82 + 0.38 * run2) * (0.78 + 0.46 * b.x);
  float chip = texture2D(uN, vec2(p.x * 2.1, floor(vLp.y * 6.2) * 0.37)).a, blot = texture2D(uN, vec2(p.x * 0.09, vLp.y * 0.13)).r; tread *= 0.86 + 0.24 * b.x;
  float e = -vLp.y / (vLp.z > 20.0 ? 0.155 : 0.160714), ew = fwidth(e), nose = (1.0 - smoothstep(0.20, 0.26 + ew, fract(e + 0.001))) * (1.0 - smoothstep(0.35, 1.1, ew)); ris = mix(ris, tread * 0.96, max(nose * (0.35 + 0.65 * smoothstep(0.30, 0.62, chip)), 0.23 * smoothstep(0.35, 1.1, ew)));   // the treads' worn edge, a pale line over every riser (082, 167)
  c = mix(ris, tread, up); c = mix(c, c * 0.42, b.y * 0.85); c *= 1.0 - 0.30 * smoothstep(0.50, 0.70, blot * 0.6 + n2 * 0.4); bumpH = n3 * 0.003; washK = 0.5;`),
    paving: mk({ color: 0xa9a396, roughness: 0.88 }, `vec2 b = blocks(p, vec2(1.25, 0.78), 0.010, 0.4); c *= 0.86 + 0.18 * b.x + 0.22 * (n1 - 0.5) + 0.2 * (n2 - 0.5) + 0.12 * (n3 - 0.5); c = mix(c, c * 0.5, b.y * 0.8); bumpH = n3 * 0.003 - b.y * 0.004; washK = 0.35;`),
    asphalt: mk({ color: 0xaca69a, roughness: 0.95 }, `float g1 = texture2D(uN, p * 2.7).a, g2 = texture2D(uN, p * 1.13).a; c *= 0.92 + 0.26 * (n1 - 0.5) + 0.24 * (n2 - 0.5) + 0.20 * (n3 - 0.5) + 0.42 * (g1 - 0.5) * (0.4 + g2);
  vec2 q = p + vec2(n2, n3) * 1.4; float cr = abs(texture2D(uN, q * 0.045).g - 0.5), w = max(fwidth(cr), 1e-4); c = mix(c, c * 0.45, (1.0 - smoothstep(0.0025, 0.0025 + w, cr)) * min(1.0, 0.004 / w) * smoothstep(0.45, 0.6, n1));
  c = mix(c, vec3(0.60, 0.545, 0.45), smoothstep(0.58, 0.76, n1 * 0.6 + n2 * 0.4) * 0.35); bumpH = g1 * 0.003; washK = 0.30;`),
    lawn: mk({ color: 0x6d7b42, roughness: 0.98 }, `float g1 = texture2D(uN, p * vec2(3.1, 1.7)).a, g2 = texture2D(uN, p * 0.61).b; c *= 0.72 + 0.5 * (n1 - 0.5) + 0.5 * (n2 - 0.5) + 0.35 * (n3 - 0.5) + 0.5 * g1 * g2 + 0.12;
  c = mix(c, vec3(0.30, 0.245, 0.13), smoothstep(0.62, 0.78, n2 * 0.6 + n1 * 0.4) * 0.6); bumpH = g1 * 0.012; washK = 0.22;`),
    plaster: mk({ color: 0xf0eadd, roughness: 0.88 }, `c *= 0.97 + 0.06 * (n1 - 0.5) + 0.04 * (n2 - 0.5); bumpH = n3 * 0.001; washK = 1.0;`),
    dado: mk({ color: 0x9da2a3, roughness: 0.42 }, `vec2 b = blocks(p, vec2(1.2, 1.1), 0.005, 0.3); float v = texture2D(uN, vec2(p.x * 0.4 + n2 * 0.25, p.y * 0.09)).g; c *= 0.80 + 0.5 * v + 0.1 * (b.x - 0.5); c = mix(c, c * 0.5, b.y * 0.6); washK = 0.7;`),
    red: mk({ color: 0x84604f, roughness: 0.38 }, `float v = texture2D(uN, p * 0.55 + n2 * 0.3).b, w = texture2D(uN, p * 1.7 + n1 * 0.4).g; c *= 0.72 + 0.62 * v; c = mix(c, vec3(0.62, 0.45, 0.38), smoothstep(0.60, 0.72, w) * 0.5); washK = 0.7;`),
    pink: mk({ color: 0xcf9f86, roughness: 0.7 }, `c *= 0.88 + 0.3 * (n2 - 0.5) + 0.2 * (n3 - 0.5) + 0.05; washK = 0.7;`),
    paint: mk({ color: 0xe3e1d8, roughness: 0.55 }, `c *= 0.95 + 0.12 * (n2 - 0.5); float w = smoothstep(0.62, 0.8, texture2D(uN, p * vec2(1.7, 0.4)).b); c = mix(c, vec3(0.52, 0.49, 0.44), w * 0.35); washK = 0.7;`),
    bars: mk({ color: 0xc3c0b7, roughness: 0.5, metalness: 0.15 }, 'washK = 0.7;'),
    iron: mk({ color: 0x262b2c, roughness: 0.45, metalness: 0.15 }, 'washK = 0.25;'),
    gilt: mk({ color: 0xa98a4a, roughness: 0.4, metalness: 0.3 }, 'washK = 0.3;'),
    soffit: mk({ color: 0xddd8cc, roughness: 0.8 }, `float w = max(fwidth(p.y) + fwidth(p.x), 1e-4), d = abs(fract(p.x / 0.16) - 0.5) * 0.16; float g = smoothstep(0.012 + w, 0.0, 0.08 - d) * min(1.0, 0.024 / w + 0.15); c *= 0.94 + 0.12 * (n2 - 0.5); c = mix(c, c * 0.42, g); washK = 0.45;`),
    roof: mk({ color: 0x74907f, roughness: 0.55, metalness: 0.25 }, `float w = max(fwidth(p.x), 1e-4), d = (0.5 - abs(fract(p.x / 0.62) - 0.5)) * 0.62; float s = (1.0 - smoothstep(0.018, 0.018 + w, d)) * min(1.0, 0.036 / w); c *= 0.86 + 0.30 * (n1 - 0.5) + 0.22 * (n2 - 0.5) + 0.12 * h11(vec2(floor(p.x / 0.62 + 0.5), floor(p.y / 2.1))); c = mix(c, vec3(0.46, 0.45, 0.40), smoothstep(0.6, 0.85, n2) * 0.35); c = mix(c, c * 0.38, s); bumpH = s * 0.02; washK = 0.0;`),
    edge: mk({ color: 0xcfcabd, roughness: 0.8 }, `float st = texture2D(uN, vec2(p.x * 0.55, p.y * 0.12)).b, s2 = texture2D(uN, vec2(p.x * 2.3, p.y * 0.5)).g; c *= 0.92 + 0.16 * (n2 - 0.5); c = mix(c, vec3(0.16, 0.148, 0.125), smoothstep(0.40, 0.66, st) * (0.35 + 0.65 * smoothstep(0.38, 0.62, s2)) * 0.72); washK = 0.35;`),
    lamp: mk({ color: 0xd9d4c6, roughness: 0.3 }, 'c *= 0.95;', { emis: 'totalEmissiveRadiance += vec3(1.0, 0.80, 0.50) * uNight * 2.2;' }),
  };
  // a pane with drawn curtains behind it: grey-white folds in shadow, the sky mirrored more at a slant
  const sky = `{ vec3 V = normalize(vViewPosition); float f = pow(1.0 - clamp(abs(dot(V, normal)), 0.0, 1.0), 3.0); vec3 R = reflect(-V, normal); float up = (viewMatrix[0].y * R.x + viewMatrix[1].y * R.y + viewMatrix[2].y * R.z);
    totalEmissiveRadiance += mix(uSkyC, vec3(dot(uSkyC, vec3(0.33))), 0.55) * (0.035 + 0.42 * f) * smoothstep(-0.25, 0.35, (vec4(R, 0.0) * viewMatrix).y); PANES }`;
  const panes = `vec3 W = (vec4(R, 0.0) * viewMatrix).xyz; vec2 id = floor(vec2((vLp.x + vLp.z) * 0.62, vLp.y * 0.62)), tl = vec2(h11(id), h11(id + 9.1)) - 0.5; float az = atan(W.z, W.x) + tl.x * 0.5, el = W.y + tl.y * 0.16;
    float crown = 0.20 + 0.30 * texture2D(uN, vec2(az * 0.55, 0.4)).g + 0.16 * (texture2D(uN, vec2(az * 2.3, el * 1.5)).b - 0.5), open = smoothstep(crown - 0.03, crown + 0.05, el), leaf = texture2D(uN, vec2(az * 3.0, el * 3.0)).a;
    totalEmissiveRadiance += (mix(vec3(0.030, 0.040, 0.026) * (0.5 + leaf), mix(uSkyC, vec3(0.62), 0.45) * 0.30, open)) * (1.0 - 0.96 * uNight) * (0.30 + 0.70 * h11(id + 3.7)) * (0.7 + 1.2 * f);`;
  // after dark a lamp stands behind some of the curtains: which rooms are lit is not known, so few, and dim
  const WARM = `if (uNight > 0.001) { vec2 cell = floor(vec2(vLp.x * 0.33 + 0.2, (vLp.z - 1.03) / 3.07)); float on = step(0.60, h11(cell + 7.0 * step(5.5, vLp.y))); if (vLp.x > 20.0 && vLp.y > 6.5) on = 1.0;
    totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.66, 0.34) * (uNight * on * (0.55 + 0.45 * smoothstep(3.0, 0.0, abs(fract(vLp.y / 6.9) * 6.9 - 2.4)))) * 1.7; }`;
  M.glass = mk({ color: 0x7d8288, roughness: 0.25 }, `float w = fwidth(p.x) * 7.0; float f = 0.5 + 0.5 * sin(p.x * 27.0 + 7.0 * texture2D(uN, vec2(p.x * 0.35, p.y * 0.006)).g); f = mix(f, 0.5, clamp(w, 0.0, 1.0));
  float r2 = h11(floor(vec2(vLp.x * 0.33 + 0.2, (vLp.z - 1.03) / 3.07)) + 3.0 * step(5.5, vLp.y)); c *= (0.62 + 0.62 * f * f) * (0.8 + 0.3 * n2); c = mix(vec3(0.012, 0.014, 0.018), c, 0.50 + 0.40 * r2); washK = 0.0;`, { emis: sky.replace('PANES', panes) + WARM });
  M.dark = mk({ color: 0x15181c, roughness: 0.2 }, 'washK = 0.0;', { emis: sky.replace('PANES', panes) });
  // the way in, seen from outside before the rooms are there: a dim cream wall, dark wood below, two wall lights burning (207)
  M.inside = mk({ color: 0x0b0a08, roughness: 0.9 }, 'washK = 0.0;', { emis: `{ vec2 q = vec2(abs(vM.x + 6.0), vM.y); float a = length((q - vec2(0.62, 2.05)) * vec2(1.0, 0.75)); vec3 w = mix(vec3(0.050, 0.030, 0.018), vec3(0.135, 0.112, 0.078), smoothstep(0.85, 1.0, q.y)); totalEmissiveRadiance += w + vec3(1.0, 0.62, 0.26) * (0.42 * exp(-a * 5.0) + 1.3 * exp(-a * a * 260.0)); }` });
  M.wire = mk({ color: 0x4a4c4c, roughness: 0.6 }, `vec2 q = vec2(p.x + p.y * 0.62, p.x - p.y * 0.62) / 0.115; vec2 w = max(fwidth(q), vec2(1e-4)), d = abs(fract(q) - 0.5); vec2 g = (1.0 - smoothstep(vec2(0.055), 0.055 + w, 0.5 - d)) * min(vec2(1.0), 0.11 / w + 0.06); float a = max(g.x, g.y); c = mix(vec3(0.028, 0.03, 0.032), vec3(0.44, 0.43, 0.40), a); washK = 0.3;`);
  // the folding iron grilles before the doors: pairs of flat uprights joined by bands of crossed links (white-palace-168)
  M.grille = mk({ color: 0xd0cec6, roughness: 0.5, transparent: true, side: DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, `float s = 0.125; vec2 w = max(fwidth(p), vec2(1e-4)); float x = fract(p.x / s), dx = min(x, 1.0 - x) * s;
  float band = fract(p.y / 0.98), z = fract(p.y / 0.245), inB = step(band, 0.5); float zig = abs(z * 2.0 - 1.0) * 0.5 * s, xx = min(abs(dx - zig * 0.98), 1.0);
  float up = (1.0 - smoothstep(0.008, 0.008 + w.x, dx)) * min(1.0, 0.016 / w.x + 0.02), li = (1.0 - smoothstep(0.007, 0.007 + w.x, xx)) * min(1.0, 0.014 / w.x + 0.02) * inB;
  diffuseColor.a = clamp(max(up, li) , 0.0, 1.0); washK = 0.7;`);
  return M;
}
export function build() { return materials().white; }
