// The materials inside the halls. No sun gets in, so they are lit by the halls' own lamps: a pool of light under each
// chandelier and dimmer aisles between (plan-map.js), and polished marble mirrors the lamps and columns (indoor-glsl.js).
// Lit at all hours. Three orders of stone: grey-veined white marble and cream plaster (King Fahd: halls-09, -21, -54), granular
// buff stone and green marble under lit trays (older halls: halls-03, -36, -78), white marble with black and gilt (third
// expansion: halls-58, -64, -65).
import { ShaderMaterial, Color, Vector3, DoubleSide, FrontSide, AdditiveBlending } from 'three';
import { VERT, COMMON, END } from './indoor-glsl.js';

export const meta = {
  id: 'masjid-al-haram/halls-indoor-materials', name: { fa: 'مصالح درون شبستان‌ها', en: 'Materials inside the halls' }, kind: 'material', place: 'masjid-al-haram', made: 'code',
  size: { w: 1, d: 1, h: 1 }, sources: ['places/masjid-al-haram/notes/halls2.md#light'], budget: { tris: 1 },
};
const SM = 'uniform sampler2D map;', S2 = 'uniform sampler2D map, strip;';

export function indoorMaterials(M, tex) {
  const U = { uEye: { value: new Vector3() }, uLamp: M.U.uLamp, uP: { value: null }, uQ: { value: null } };
  const make = (body, { tint = 0xffffff, side = FrontSide, u = {}, head = '', mirror = false } = {}) => new ShaderMaterial({ defines: mirror ? { MIRROR: 1 } : {},
    uniforms: { ...U, uTint: { value: new Color(tint) }, ...u }, side, vertexShader: VERT, fragmentShader: `${COMMON}\n${head}\nvoid main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 c = uTint;\n${body}\n${END}`,
  });
  const map = (t) => ({ map: { value: t } }), two = (t) => ({ map: { value: t }, strip: { value: tex.strip } });
  const wall = 'vec2 q = abs(n.y) > 0.7 ? vL.xz : vec2(dot(vL.xz, vec2(-n.z, n.x)), vL.y);';
  // round a column: metres along its face, whether it is round or square
  const round = 'float tu = dot(vL.xz - vC, vec2(-n.z, n.x)) + (abs(n.y) > 0.9 ? 0.0 : atan(n.z, n.x) * 0.6), hy = vL.y > 23.3 ? (vL.y - 23.4) / 0.9415 : vL.y > 13.1 ? (vL.y - 13.2) / 0.756 : vL.y; vec2 q = vec2(tu, vL.y) + vK * 37.0;';
  // the scroll band under an arch: a carved middle between rolls, or plain rolls
  const soffit = (carved) => `float a = abs(vU.x - 2.5) * 2.0; ${carved ? 'if (a < 0.66) { vec2 r = carve(strip, vec2(vU.y / 2.4, (vU.x - 2.5) * 1.5 + 0.5), n, 0.9); sh = r.x; } else' : ''} { float z = fract(a * ${carved ? 6 : 4}.0); sh = 0.72 + 0.28 * smoothstep(0.0, 0.25, z) * smoothstep(1.0, 0.8, z); }`;
  const arch = (t, ground, tint, carved, gloss, marbled) => make(`float sh = 1.0, mk = 0.5;
      if (vU.x < -2.5) mk = 1.0; else if (vU.x < -0.5) sh = 1.0; else if (vU.x < 1.5) { vec2 r = carve(map, vU, n, 1.3); sh = r.x; mk = r.y; } else { ${soffit(carved)} }
      ${marbled ? `${wall} c *= 1.0 - marble(q + vK * 9.0); c *= 1.0 - 0.1 * line(fract(vL.y / 0.98) - 0.5, 0.006);` : 'c *= 0.96 + 0.08 * vn(vL.xz * 1.7 + vL.y);'}
      c = mix(c, vec3(${ground}), clamp((0.45 - mk) * 2.6, 0.0, 1.0)); float au = clamp((mk - 0.6) * 3.5, 0.0, 1.0); c = lit(mix(c, gild(n), au) * (0.25 + 0.75 * sh), n, ${gloss} + 0.35 * au);`, { u: two(t), head: S2, tint, mirror: marbled });
  const column = (tint, gloss, extra = '') => make(`${round} c *= vec3(1.0, 1.01, 1.02) - marble(q) * vec3(1.0, 0.95, 0.86); if (abs(hy - 2.5) < 0.006 || abs(hy - 1.25) < 0.004) c *= 0.82; ${extra} c = lit(c, n, ${gloss});`, { tint, mirror: true });
  // the capital and what stands on it, by the uv flags of arcade.js and arcade-north.js
  const capital = (tint, gloss) => make(`${round} float g = ${gloss};
      if (vU.x > 13.5) { float x = vU.x - 14.5, y = vU.y * 9.6; c *= 1.0 - marble(q); if (abs(x) < 0.1 && y > 0.5 && y < 9.0) { vec2 w = vec2(x * 1.82, y) / 0.15; vec2 p = abs(fract(w) - 0.5), o = abs(fract(w + 0.5) - 0.5); float k = min(abs(p.x + p.y - 0.42), abs(o.x + o.y - 0.42)); c = mix(gild(n), vec3(0.09, 0.07, 0.05), smoothstep(0.07, 0.12, k)); g = 0.3; } else if (abs(x) < 0.125) c *= 0.6; else c *= 1.0 - 0.14 * line(fract(y / 0.98) - 0.5, 0.005); }
      else if (vU.x > 11.5) { vec2 p = vec2(vU.x - 12.5, vU.y - 0.5); float r = length(p) * 2.0, t = atan(p.y, p.x), e = max(abs(p.x), abs(p.y)); float k = min(min(abs(r - 0.82), abs(r - 0.3)), abs(r - 0.56 - 0.2 * cos(t * 12.0))); c = e > 0.44 ? gild(n) : mix(gild(n), vec3(0.06, 0.045, 0.035), smoothstep(0.05, 0.1, k)); g = 0.35; }
      else if (vU.x > 9.5) { float v = vU.y, t = abs(fract((vU.x - 10.0) * 32.0) - 0.5) * 2.0; if (v > 0.16 && v < 0.84) { v = (v - 0.16) / 0.68; if (abs(t - v) > 0.2) c = vec3(0.07, 0.065, 0.055); } }
      else if (vU.x > -0.5) { vec2 r = carve(map, vU, n, 0.6); c = mix(c, vec3(0.06, 0.055, 0.05), clamp((0.45 - r.y) * 3.0, 0.0, 1.0)) * (0.5 + 0.5 * r.x); }
      else if (vU.x < -3.5) c *= 0.7 + 0.3 * smoothstep(0.1, 0.5, abs(fract((dot(vL.xz, vec2(-n.z, n.x))) * 9.0 + 2.0 * abs(fract(vL.y * 9.0) - 0.5)) - 0.5) * 2.0);
      else if (vU.x < -2.5) { c = gild(n); g = 0.4; } else if (vU.x < -1.5) { c = vec3(0.045, 0.045, 0.043) * (1.0 + 6.0 * marble(q)); g = hy < 1.2 ? 0.7 : 0.05; } else c *= 1.0 - 0.6 * marble(q);
      c = lit(c, n, g);`, { tint, u: map(tex.capital), head: SM, mirror: gloss > 0.2 });
  // a bay's ceiling pattern: where coffer.js hangs its depth, the same drawing goes on
  const cFahd = 'vec2 r = carve(map, u, n, 0.8); c = mix(c, vec3(0.42, 0.46, 0.47), clamp((0.45 - r.y) * 2.2, 0.0, 1.0)) * (0.25 + 0.75 * r.x); c = lit(c, n, 0.0);';
  const cFirst = `vec2 r = carve(map, u, n, 0.6), b = fract(u) - 0.5, id = floor(u); float m = max(abs(b.x), abs(b.y)) * 5.6; vec3 b0 = c;
      if (m < 1.62) { vec3 pane = mod(id.x + id.y, 2.0) < 0.5 ? vec3(0.98, 0.9, 0.55) : vec3(0.86, 0.5, 0.4); c = pane * (1.0 + 0.75 * smoothstep(0.5, 1.5, m)) * (0.55 + 0.45 * r.x); if (r.y < 0.4) c *= vec3(0.62, 0.62, 0.56); if (m > 1.45) c = vec3(1.45, 1.4, 1.2); } else c = lit(c * (0.45 + 0.55 * r.x), n, 0.0);`;
  const cNorth = 'vec2 r = carve(map, u, n, 0.8); c = mix(c, vec3(0.72, 0.5, 0.39), clamp((0.45 - r.y) * 2.4, 0.0, 1.0)); float au = clamp((r.y - 0.6) * 3.5, 0.0, 1.0); c = lit(mix(c, gild(n), au) * (0.4 + 0.6 * r.x), n, 0.3 * au);';
  // the hung part: a frieze on its upright faces, the plan's own pattern below
  const hung = (body, plain) => `if (vU.x > 19.5) { vec2 r = carve(strip, vec2((vU.x - 20.0) / 1.6, vU.y), n, 0.9); c = lit(c * (0.4 + 0.6 * r.x), n, 0.0); } else if (vU.x < -4.5) c = vec3(2.2, 2.15, 1.95); else if (vU.x < -2.5) c = lit(gild(n), n, 0.3); else if (vU.x < -0.5) c = lit(c${plain}, n, 0.0); else { vec2 u = vU; ${body} }`;
  const flat = (uvs, body, t, tint, u = {}, head = '') => make(`${uvs} ${body}`, { u: { ...map(t), ...u }, head: `${SM} ${head}`, tint, side: DoubleSide });
  const CR = 0xe9dfca, C1 = 0xece4c8, CN = 0xdccfb6;
  const grid = (x0, z0, p) => ({ uG: { value: { x: x0, y: z0, z: p, w: p } } }), gridUV = 'vec2 u = (vL.xz - uG.xy) / uG.zw + 0.5;';
  const I = {
    U,
    column: { fahd: column(0xe3e2db, 0.8), first: make(`${round} float sp = vn(q * 34.0) * 0.4 + vn(q * 71.0) * 0.3 + vn(q * 190.0) * 0.3; c *= 0.84 + 0.24 * sp; if (abs(hy - 1.52) < 0.012) c *= 0.75; c = lit(c, n, 0.4);`, { tint: 0xd8cdb2 }), north: column(0xe7e5df, 0.75) },
    pier: { fahd: column(0xdedfd8, 0.85), first: make(`${round} float w = vn(q * 1.3) * 3.4 + vn(q * 3.7) * 1.2 + vn(q * 9.0) * 0.4, v = sin(q.x * 0.8 + q.y * 1.7 + w); c = mix(vec3(0.16, 0.2, 0.17), vec3(0.47, 0.51, 0.45), smoothstep(-0.7, 0.6, v)); c = mix(c, vec3(0.8, 0.8, 0.74), pow(max(0.0, sin(q.x * 1.1 - q.y * 1.3 + w * 1.4)), 14.0) * 0.8); c = lit(c, n, 0.8);`, { mirror: true }) },
    capital: { fahd: capital(0xebe6da, 0.12), first: capital(0xe9e2cb, 0.1), north: capital(0xe6e4dd, 0.35) },
    arch: { fahd: arch(tex.fahd, '0.62, 0.6, 0.52', 0xece5d4, true, '0.03', false), first: arch(tex.first, '0.53, 0.52, 0.43', 0xeee6cb, false, '0.03', false), north: arch(tex.north, '0.2, 0.19, 0.17', 0xe2e1dc, false, '0.3', true) },
    coffer: { fahd: make(hung(cFahd, ' * 0.98'), { u: two(tex.cFahd), head: S2, tint: CR, side: DoubleSide }), first: make(hung(cFirst, ''), { u: two(tex.cFirst), head: S2, tint: C1, side: DoubleSide }), north: make(hung(cNorth, ''), { u: two(tex.cNorth), head: S2, tint: CN, side: DoubleSide }) },
    ceilFahd: (x0, z0, p) => flat(gridUV + ' if (vL.x < -180.0) u.x = (vL.x + 180.0) / uG.z; else if (vL.x < -162.0) u.x = (vL.x + 180.0) / 6.0;', cFahd, tex.cFahd, CR, grid(x0, z0, p), 'uniform vec4 uG;'), ceilFirst: (x0, z0, p) => flat(gridUV, cFirst, tex.cFirst, C1, grid(x0, z0, p), 'uniform vec4 uG;'), ceilRing: flat('vec2 u = vU * vec2(2.0, 1.0);', cFahd, tex.cFahd, CR),
    ceilFan: ({ x, z }) => flat('vec2 d = vL.xz - uF; float rr = length(d); vec2 u = vec2(atan(d.x, -d.y) * 305.0, rr) / 2.4;', cNorth, tex.cNorth, CN, { uF: { value: { x, y: z } } }, 'uniform vec2 uF;'),
    lining: make(`${wall} c *= 1.0 - marble(q); float y = hs(); c *= 1.0 - 0.16 * max(line(fract(q.x / 1.2) - 0.5, 0.004), line(fract(y / 0.9) - 0.5, 0.006));
      if (y < 0.35) c *= 0.3; else if (y > 5.2 && y < 5.8) { vec2 r = carve(strip, vec2(q.x / 2.4, (y - 5.2) / 0.6), n, 0.8); c = vec3(0.86, 0.8, 0.68) * (0.4 + 0.6 * r.x); }
      c = lit(c, n, 0.55);`, { tint: 0xe2e2dd, side: DoubleSide, u: two(tex.strip), head: S2, mirror: true }),
    // the stone balustrade of the wells: square panels with a star, a rounded rail
    balustrade: make(`float y = hs(); vec2 q = vec2(dot(vL.xz, vec2(-n.z, n.x)), y); vec2 g = fract(vec2(q.x / 0.8, 0.0)) - 0.5; g.y = (y - 0.52) / 0.8;
      if (abs(n.y) < 0.5) { vec2 a = abs(g); float st = min(max(a.x, a.y), (a.x + a.y) * 0.7071); if (a.x > 0.46) c *= 0.85; else if (y > 0.16 && y < 0.88) { c *= 0.94; if (abs(st - 0.2) < 0.02) c *= 0.7; if (st < 0.1) c = mix(c, vec3(0.6, 0.45, 0.2), 0.5); } }
      c = lit(c, n, 0.15);`, { tint: 0xe9dcc4, side: DoubleSide }),
    plaster: make('c = lit(c, n, 0.05);', { tint: 0xf0e8d6, side: DoubleSide }),
    // rose stone in courses; honeycomb cells hanging in the corners under a dome (halls-19, halls-43)
    pink: make(`vec2 q = vec2(dot(vL.xz, vec2(-n.z, n.x)), vL.y); float r = floor(q.y / 0.5), sh = 1.0 - 0.18 * max(line(fract(q.y / 0.5) - 0.02, 0.02), line(fract(q.x / 1.1 + mod(r, 2.0) * 0.5) - 0.02, 0.01)); c *= 0.94 + 0.1 * h21(vec2(floor(q.x / 1.1 + mod(r, 2.0) * 0.5), r));
      if (abs(n.y) > 0.7) { vec2 g = vL.xz / 0.8; g.x += 0.5 * mod(floor(g.y), 2.0); g = fract(g) - 0.5; vec2 a = abs(g); c = vec3(0.9, 0.82, 0.7); sh = 0.45 + 0.55 * smoothstep(0.5, 0.36, max(a.x, a.y)); n = normalize(n + (a.x > a.y ? vec3(sign(g.x), 0.0, 0.0) : vec3(0.0, 0.0, sign(g.y))) * 0.75); }
      c = lit(c * sh, n, 0.05);`, { tint: 0xd9ae94, side: DoubleSide }),
    // the ground: white slabs with long dark inlaid lines (halls-61, -73); buff and grey squares in the older halls (halls-04, -51)
    floor: make(`vec3 t = texture2D(map, vL.xz / 7.2).rgb; c = t * vec3(0.93, 0.925, 0.9); vec2 w = vL.xz; vec4 A = mapP(w);
      if (w.x < -121.0 && w.y > -101.0 && w.y < 94.0) { vec2 g = abs(fract((w - vec2(-158.67, -30.67)) / 20.0) - 0.5) * 20.0; if (min(g.x, g.y) < 0.07) c = vec3(0.17, 0.18, 0.15); else if (abs(w.y + 4.0) > 3.05 && abs(w.y + 4.0) < 3.3) c = vec3(0.6, 0.47, 0.3) * (0.8 + 0.3 * t.r); }
      else if (w.y < -150.0) { vec2 d = w - vec2(2.0, 20.0); float rr = length(d), a = abs(fract(atan(d.x, -d.y) / 0.041 + 0.5) - 0.5) * 0.041 * rr; float e = a - 1.15; if (abs(e) < 0.05 || abs(e - 0.75) < 0.05) c = vec3(0.13, 0.13, 0.12); else if (e > 0.1 && e < 0.65) { vec2 s = vec2(fract(rr / 0.9) - 0.5, (e - 0.375) / 0.55); float k = min(abs(length(s) - 0.4), abs(abs(s.x) + abs(s.y) - 0.5)); c = mix(vec3(0.16, 0.16, 0.15), c, smoothstep(0.05, 0.09, k)); } }
      else if (A.a > 0.05) { vec2 i = floor(w / 1.4); float k = h21(i); vec3 y = mod(i.x + i.y, 2.0) < 0.5 ? vec3(0.86, 0.78, 0.6) : vec3(0.62, 0.63, 0.58); c = mix(c, y * (0.86 + 0.16 * k) * (0.55 + 0.5 * t.r), min(1.0, A.a * 3.0)); }
      n = normalize(n + vec3(vn(w * 2.2) - 0.5, 0.0, vn(w * 2.2 + 31.0) - 0.5) * 0.0003); c = lit(c, n, 0.9 - 0.4 * A.a);`, { u: map(M.marbleTex.map), head: SM, mirror: true }),
    carpet: make(`vec4 t = texture2D(map, vU); vec3 tt = t.rgb; if (vL.y > 13.1 && mapP(vL.xz).a > 0.05) tt = t.grb * vec3(2.6, 0.62, 0.75);   // red on the older halls' first floor (halls-56)
      c = tt * (0.86 + 0.24 * vK) * (0.8 + 0.4 * vn(vL.xz * 45.0)) * 1.35; c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.62); c = lit(c, n, 0.0);`, { u: map(tex.carpet), head: SM }),
    brass: make('float k = 0.55 + 0.45 * abs(dot(n, normalize(uEye - vL))); c = lit(c * k, n, 0.8) + vec3(0.2, 0.13, 0.03) * pow(k, 6.0);', { tint: 0xa9843a }),
    barrel: make('c = lit(c, n, 0.3);', { tint: 0xdccaa2 }),
    wood: make('c *= 0.8 + 0.3 * vn(vec2(vL.x + vL.z, vL.y * 9.0) * 3.0); c = lit(c, n, 0.25);', { tint: 0x9c6b38 }),
    white: make('c = lit(c, n, 0.35);', { tint: 0xe4e2da }),
    books: make(`float y = fract(vL.y * 21.0), i = floor(vL.y * 21.0), x = floor(vU.x * 9.0), k = h21(vec2(i, x + vK * 9.0)); c = k < 0.62 ? vec3(0.055, 0.12, 0.085) : k < 0.85 ? vec3(0.13, 0.06, 0.045) : vec3(0.07, 0.09, 0.13); c = mix(c, vec3(0.75, 0.68, 0.5), step(0.25, y) * step(y, 0.72) * step(h21(vec2(x, i + 3.0)), 0.65)); if (abs(fract(vU.x * 9.0) - 0.5) > 0.47 || y < 0.1) c *= 0.35; c = lit(c, n, 0.1);`),
    dark: make('c = lit(c, n, 0.3);', { tint: 0x2b2a28, side: DoubleSide }),
    // a clock's gilt face with a red figure strip (no figures drawn), a plain direction plate in white and green
    clock: make('vec2 p = vU - 0.5; float r = length(p - vec2(0.0, -0.07)); c = gild(n); if (abs(n.y) < 0.5) { float a = atan(p.x, p.y + 0.07); if (r < 0.34) c *= 0.8 + 0.3 * step(0.3, r); if (abs(r - 0.29) < 0.025 && abs(fract(a / 0.5236 + 0.5) - 0.5) < 0.12) c = vec3(0.1, 0.06, 0.02); vec2 w = p - vec2(0.0, -0.07); if (r < 0.24 && abs(w.x * 0.8 - w.y * 0.6) < 0.012 && w.x + w.y > 0.0) c = vec3(0.07); if (r < 0.16 && abs(w.x * 0.3 + w.y * 0.95) < 0.016 && w.x < 0.0) c = vec3(0.07); if (abs(p.x) < 0.36 && p.y > 0.33 && p.y < 0.43) c = vec3(0.12, 0.01, 0.01) + vec3(0.9, 0.06, 0.03) * step(0.5, fract(p.x * 22.0)) * step(0.35, p.y) * step(p.y, 0.41) * 0.6; } c = lit(c, n, 0.2);'),
    sign: make('if (abs(n.y) < 0.5) c = vU.y < 0.62 ? vec3(0.04, 0.27, 0.16) : vec3(0.9); c = lit(c, n, 0.3);'),
    glow: make('float fl = 0.8 + 0.2 * smoothstep(0.1, 0.5, abs(fract(vU.x * 18.0) - 0.5) * 2.0); c = vU.x < -0.5 ? vec3(0.1, 0.42, 0.15) : c * fl * (2.0 + 0.3 * uLamp);', { tint: 0xf7f9ea, side: DoubleSide }),
    warmGlow: make('float s = smoothstep(0.0, 0.1, abs(fract(vU.x * 8.0) - 0.5)); c *= (2.3 + 0.4 * uLamp) * (0.55 + 0.45 * s) * (0.8 + 0.35 * sin(vU.y * 3.14));', { tint: 0xffdfae, side: DoubleSide }),
    // the bloom an eye or lens sees round a lamp: a soft disc facing the eye
    halo: new ShaderMaterial({ uniforms: { uLamp: M.U.uLamp }, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false,
      vertexShader: 'varying vec2 vU; varying float vW; void main(){ vU = position.xy; vec4 o = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float s = length(instanceMatrix[0].xyz); vW = instanceMatrix[2][2] / max(s, 0.01); o.z += 0.4; o.xy += position.xy * s; gl_Position = projectionMatrix * o; }',
      fragmentShader: 'uniform float uLamp; varying vec2 vU; varying float vW; void main(){ float r = length(vU); if (r > 1.0) discard; float a = pow(1.0 - r, 2.6) * 0.42 * (0.9 + 0.35 * uLamp); gl_FragColor = vec4(mix(vec3(1.0, 0.98, 0.88), vec3(1.0, 0.78, 0.48), vW) * a, 1.0); }' }),
    // a dome from inside: ribs meeting at the crown, a blue band at the foot; the drum's stained glass
    dome: make(`float x = fract(vU.x * 32.0) - 0.5, r = abs(x); c = mix(vec3(0.9, 0.76, 0.63), vec3(0.72, 0.54, 0.42), smoothstep(0.38, 0.5, r)); c *= 0.86 + 0.24 * cos(x * 3.0); if (vU.y < 0.09) c = mix(vec3(0.25, 0.45, 0.6), vec3(0.93, 0.86, 0.7), step(0.5, fract(vU.x * 64.0 + floor(vU.y * 60.0) * 0.5))); if (vU.y > 0.93) c = vec3(0.2, 0.5, 0.45); c = c * (0.62 + 0.3 * vU.y);`, { side: DoubleSide }),
    drum: make(`float f = fract(vU.x * 16.0), x = abs(f - 0.5) * 2.0, y = vU.y; float ar = step(x, 0.62) * step(0.16, y) * step(y, 0.62 + 0.24 * sqrt(max(0.0, 1.0 - pow(x / 0.62, 2.0))));
      c = vec3(0.92, 0.85, 0.72); if (ar > 0.5) { vec2 g = fract(vec2(x * 3.0, y * 9.0)) - 0.5; c = mix(vec3(0.7, 0.2, 0.1), vec3(1.0, 0.66, 0.3), step(0.0, g.x * g.y)) * (1.25 - 0.75 * uLamp); c *= smoothstep(0.0, 0.08, 0.5 - max(abs(g.x), abs(g.y))) * 0.9 + 0.1; } else c *= 0.72 - 0.12 * smoothstep(0.62, 0.8, x);`, { side: DoubleSide }),
  };
  return I;
}
// the column marble alone, for the part viewer
export function build({ M } = {}) { return M?.marble; }
