// The materials inside the halls. No sun gets in, so they are lit by a light of their own that costs little: the even,
// warm white of hundreds of lamps (brighter on what faces up, softer under vaults and near the floor), with a polish on
// the marble that mirrors the rows of lamps. The same by day and by night (the halls are lit at all hours); at night the
// eye is used to the dark, so they read a little brighter. Colours: halls-09, halls-19, halls-23, halls-03 (SOURCES.md).
import { ShaderMaterial, Color, Vector3, DoubleSide, FrontSide } from 'three';

export const meta = {
  id: 'masjid-al-haram/halls-indoor-materials', name: { fa: 'مصالح درون شبستان‌ها', en: 'Materials inside the halls' }, kind: 'material', place: 'masjid-al-haram', made: 'code',
  size: { w: 1, d: 1, h: 1 }, sources: ['places/masjid-al-haram/notes/halls.md#materials'], budget: { tris: 0 },
};

const VERT = `varying vec3 vL, vN; varying vec2 vU, vC; varying float vK;
void main(){
  vec4 p = vec4(position, 1.0); vec3 n = normal; vK = 0.0; vC = vec2(0.0);
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; mat3 im = mat3(instanceMatrix); n = im * (n / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
    vC = instanceMatrix[3].xz; vK = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
  #endif
  vL = p.xyz; vN = normalize(n); vU = uv;
  gl_Position = projectionMatrix * modelViewMatrix * p;
}`;
const COMMON = `uniform vec3 uEye, uTint; uniform float uLamp; varying vec3 vL, vN; varying vec2 vU, vC; varying float vK;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float hs(){ float y = vL.y; return y > 23.3 ? y - 23.4 : y > 13.1 ? y - 13.2 : y; }   // height over the floor of this storey
float line(float d, float w){ float f = fwidth(d); return 1.0 - smoothstep(w, w + f * 1.5, abs(d)); }
vec3 lit(vec3 c, vec3 n, float gloss){
  float h = hs();
  float a = 0.66 + 0.2 * n.y + 0.09 * n.x + 0.05 * n.z;
  a *= mix(0.74, 1.0, smoothstep(0.0, 1.8, h + max(n.y, 0.0) * 2.0));
  a *= 0.93 + 0.14 * vn(vL.xz * 0.11 + vL.y * 0.07);
  vec3 L = vec3(1.0, 0.955, 0.87) * a * (1.02 + 0.1 * uLamp);
  vec3 V = normalize(uEye - vL), R = reflect(-V, n);
  float f = gloss * (0.06 + 0.94 * pow(1.0 - max(dot(n, V), 0.0), 5.0));
  // what the polish mirrors: pale stone, darker aisles between columns, bright lamps overhead
  float az = atan(R.z, R.x), up = R.y;
  vec3 e = mix(vec3(0.62, 0.58, 0.5), vec3(0.95, 0.9, 0.78), smoothstep(-0.2, 0.7, up)) * (0.72 + 0.28 * smoothstep(-0.3, 0.6, sin(az * 11.0 + vL.x * 0.35 + vL.z * 0.27)));
  e += vec3(1.0, 0.95, 0.82) * 2.4 * smoothstep(0.93, 0.99, sin(az * 7.0 + vL.x * 0.21)) * smoothstep(0.25, 0.4, up) * (1.0 - smoothstep(0.6, 0.8, up));
  return c * L * (1.0 - f * 0.6) + e * f * 0.9;
}`;
const END = `
  float dist = length(uEye - vL); c = mix(c, vec3(0.78, 0.73, 0.63), 0.55 * (1.0 - exp(-dist * 0.0042)));
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function indoorMaterials(M, tex) {
  const U = { uEye: { value: new Vector3() }, uLamp: M.U.uLamp };
  const make = (body, { tint = 0xffffff, side = FrontSide, u = {}, head = '' } = {}) => new ShaderMaterial({
    uniforms: { ...U, uTint: { value: new Color(tint) }, ...u }, side, vertexShader: VERT, fragmentShader: `${COMMON}\n${head}\nvoid main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 c = uTint;\n${body}\n${END}`,
  });
  const map = (t) => ({ map: { value: t } }), marbleMap = { map: { value: M.marbleTex.map } }, SM = 'uniform sampler2D map;';
  // big slabs of white marble with grey veins: columns, piers, linings
  const veins = `vec2 q = abs(n.y) > 0.7 ? vL.xz : vec2(dot(vL.xz, vec2(-n.z, n.x)), vL.y); float w = vn(q * 0.9 + vK * 40.0) * 2.4 + vn(q * 3.1) * 0.8;
    float ve = pow(1.0 - abs(sin(q.x * 1.3 + q.y * 0.8 + w * 2.6)), 9.0) * 0.16 + (vn(q * 0.5 + 9.0) - 0.5) * 0.08; c *= vec3(1.0 - ve, 1.0 - ve * 0.94, 1.0 - ve * 0.86);`;
  // round a column: metres along its face, whether it is round or square
  const round = 'float tu = dot(vL.xz - vC, vec2(-n.z, n.x)) + atan(n.z, n.x) * 0.6, hy = vL.y > 13.1 ? (vL.y - 13.2) / 0.756 : vL.y;';
  const colVeins = `${round} vec2 q = vec2(tu, vL.y) + vK * 37.0; float w = vn(q * 1.1) * 2.2 + vn(q * 3.3) * 0.7;
    float ve = pow(1.0 - abs(sin(q.x * 1.1 + q.y * 0.9 + w * 2.2)), 7.0) * 0.2 + (vn(q * 0.6 + 9.0) - 0.5) * 0.12; c *= vec3(1.0 - ve, 1.0 - ve * 0.93, 1.0 - ve * 0.84); if (abs(hy - 2.55) < 0.006) c *= 0.8;`;
  const I = {
    U,
    column: make(`${colVeins} c = lit(c, n, 0.75);`, { tint: 0xe9e8e3 }),
    lining: make(`${veins} float j = min(abs(fract(q.x / 1.2) - 0.5), 1.0); float y = hs();
      c *= 1.0 - 0.16 * max(line(fract(q.x / 1.2) - 0.5, 0.004), line(fract(y / 0.9) - 0.5, 0.006));
      if (y < 0.35) c *= 0.36; else if (y > 5.2 && y < 5.75) { float s = abs(fract(q.x / 0.55) - 0.5) + abs((y - 5.47) / 0.55); c = mix(vec3(0.8, 0.72, 0.56), vec3(0.5, 0.42, 0.3), smoothstep(0.24, 0.27, abs(s - 0.42))); }
      c = lit(c, n, 0.5);`, { tint: 0xdfe0dc, side: DoubleSide }),
    // the capital: a row of little niches under the rim; at the foot a pierced bronze grille (halls-09)
    capital: make(`${round} if (abs(n.y) < 0.8) {
        float u = fract(tu / 0.21) - 0.5, y = (hy - 4.98) / 0.42;
        if (y > 0.0 && y < 1.0) { float ar = 0.34 * sqrt(max(0.0, 1.0 - pow(max(0.0, (y - 0.5) / 0.38), 2.0))); if (y < 0.88 && y > 0.1 && abs(u) < ar) c *= 0.66; else if (y > 0.94) c *= 0.8; }
        if (hy > 5.62 && hy < 6.3) { vec2 g = abs(fract(vec2(tu / 0.34, (hy - 5.62) / 0.34)) - 0.5); float d = g.x + g.y; if (abs(d - 0.36) < 0.05 || d < 0.1) c *= 0.84; }
        if (hy > 0.05 && hy < 0.31) { float v = (hy - 0.05) / 0.26, t = abs(fract(tu / 0.2) - 0.5) * 2.0; if (abs(t - v) > 0.16) c = vec3(0.12, 0.11, 0.09); } }
      c = lit(c, n, 0.12);`, { tint: 0xefe8d8 }),
    // the stone balustrade of the wells: square panels with a star, a rounded rail
    balustrade: make(`float y = hs(); vec2 q = vec2(dot(vL.xz, vec2(-n.z, n.x)), y); vec2 g = fract(vec2(q.x / 0.8, 0.0)) - 0.5; g.y = (y - 0.52) / 0.8;
      if (abs(n.y) < 0.5) { vec2 a = abs(g); float st = min(max(a.x, a.y), (a.x + a.y) * 0.7071); if (a.x > 0.46) c *= 0.85; else if (y > 0.16 && y < 0.88) { c *= 0.94; if (abs(st - 0.2) < 0.02) c *= 0.7; if (st < 0.1) c = mix(c, vec3(0.6, 0.45, 0.2), 0.5); } }
      c = lit(c, n, 0.15);`, { tint: 0xe9dcc4, side: DoubleSide }),
    plaster: make('c = lit(c, n, 0.05);', { tint: 0xf0e8d6, side: DoubleSide }),
    pink: make(`vec2 q = vec2(dot(vL.xz, vec2(-n.z, n.x)), vL.y); float r = floor(q.y / 0.5); c *= 1.0 - 0.14 * max(line(fract(q.y / 0.5) - 0.02, 0.02), line(fract(q.x / 1.1 + mod(r, 2.0) * 0.5) - 0.02, 0.01));
      if (abs(n.y) > 0.7) { vec2 g = vL.xz / 0.8; g.x += 0.5 * mod(floor(g.y), 2.0); g = fract(g) - 0.5; c = vec3(0.93, 0.85, 0.74) * (0.7 + 0.36 * smoothstep(0.55, 0.12, length(g))); }   // honeycomb cells in the corners under a dome
      c = lit(c, n, 0.08);`, { tint: 0xdcb59c, side: DoubleSide }),
    arch: (t) => make(`vec4 t = texture2D(map, vU); c *= t.rgb; float g = t.a; c = lit(c, n, 0.06 + 0.5 * (1.0 - g));`, { u: map(t), head: SM, tint: 0xffffff }),
    // the ground: large white slabs, thin joints, a warm border strip along the aisles' grid
    floor: make(`c = texture2D(map, vL.xz / 7.2).rgb * vec3(0.94, 0.925, 0.89); c = lit(c, n, 0.95);`, { u: marbleMap, head: SM }),
    carpet: make(`vec4 t = texture2D(map, vec2(vU.x, vU.y)); c = t.rgb * (0.86 + 0.24 * vK) * (0.9 + 0.2 * vn(vL.xz * 30.0)); c = lit(c, n, 0.0);`, { u: map(tex.carpet), head: SM }),
    // ceilings: deep coffers on the columns' own grid, drawn with their shade; three patterns
    ceilGrid: ({ x0, z0, px, pz, warm }) => make(ceil('vec2 g = vec2((vL.x - uG.x) / uG.z, (vL.z - uG.y) / uG.w);', warm), { u: { uG: { value: { x: x0, y: z0, z: px, w: pz } } }, head: 'uniform vec4 uG;', side: DoubleSide }),
    ceilFan: ({ x, z, r0, dr, da }) => make(ceil('vec2 d = vL.xz - uG.xy; float rr = length(d); vec2 g = vec2(atan(d.x, -d.y) / uG.w + 0.5, (rr - uH) / uG.z);', 0), { u: { uG: { value: { x, y: z, z: dr, w: da } }, uH: { value: r0 } }, head: 'uniform vec4 uG; uniform float uH;', side: DoubleSide }),
    ceilRing: make(ceil('vec2 g = vU;', 0), { side: DoubleSide }),
    brass: make('float k = 0.55 + 0.45 * abs(dot(n, normalize(uEye - vL))); c = lit(c * k, n, 0.9) + vec3(0.16, 0.1, 0.02) * pow(k, 6.0);', { tint: 0xc79a45 }),
    barrel: make('c = lit(c, n, 0.25);', { tint: 0xe3d3ae }),
    wood: make('c *= 0.8 + 0.3 * vn(vec2(vL.x + vL.z, vL.y * 9.0) * 3.0); c = lit(c, n, 0.2);', { tint: 0x9c6b38 }),
    books: make('float i = floor(vU.x * 30.0), k = h21(vec2(i, floor(vL.y * 2.7) + vK * 9.0)); c = k < 0.45 ? vec3(0.08, 0.24, 0.16) : k < 0.7 ? vec3(0.32, 0.08, 0.07) : k < 0.88 ? vec3(0.1, 0.14, 0.3) : vec3(0.62, 0.5, 0.26); c *= 0.75 + 0.25 * sin(fract(vU.x * 30.0) * 3.1416); c = lit(c, n, 0.1);'),
    dark: make('c = lit(c, n, 0.3);', { tint: 0x2b2a28, side: DoubleSide }),
    glow: make('c *= 1.5 + 0.35 * uLamp;', { tint: 0xfff6e2, side: DoubleSide }),
    warmGlow: make('float s = smoothstep(0.0, 0.12, abs(fract(vU.x * 8.0) - 0.5)); c *= (1.15 + 0.3 * uLamp) * (0.55 + 0.45 * s);', { tint: 0xffcf8c, side: DoubleSide }),
    // a dome from inside: ribs meeting at the crown, a blue band at the foot; the drum's stained glass
    dome: make(`float r = abs(fract(vU.x * 32.0) - 0.5); c = mix(vec3(0.93, 0.8, 0.68), vec3(0.78, 0.6, 0.48), smoothstep(0.38, 0.5, r)); if (vU.y < 0.09) c = mix(vec3(0.25, 0.45, 0.6), vec3(0.93, 0.86, 0.7), step(0.5, fract(vU.x * 64.0 + floor(vU.y * 60.0) * 0.5))); if (vU.y > 0.93) c = vec3(0.2, 0.5, 0.45); c = lit(c, n, 0.05) * 1.1;`, { side: DoubleSide }),
    drum: make(`float f = fract(vU.x * 16.0), x = abs(f - 0.5) * 2.0, y = vU.y; float ar = step(x, 0.62) * step(0.16, y) * step(y, 0.62 + 0.24 * sqrt(max(0.0, 1.0 - pow(x / 0.62, 2.0))));
      c = vec3(0.92, 0.85, 0.72); if (ar > 0.5) { vec2 g = fract(vec2(x * 3.0, y * 9.0)) - 0.5; c = mix(vec3(0.85, 0.32, 0.12), vec3(1.0, 0.72, 0.3), step(0.0, g.x * g.y)) * (1.25 - 0.75 * uLamp); c *= smoothstep(0.0, 0.08, 0.5 - max(abs(g.x), abs(g.y))) * 0.9 + 0.1; } else c = lit(c, n, 0.05);`, { side: DoubleSide }),
  };
  return I;
}
// the column marble alone, for the part viewer
export function build({ M } = {}) { return indoorMaterials(M || { U: { uLamp: { value: 0 } }, marbleTex: { map: null } }, { carpet: null }).column; }
// one coffer per bay: a moulded frame, a sunk panel with an eight-pointed star or (warm) a lit tray with a flower
function ceil(g, warm) {
  return `${g} vec2 f = fract(g) - 0.5, a = abs(f); float m = max(a.x, a.y), r = length(f), t = atan(f.y, f.x);
    c = vec3(0.9, 0.85, 0.75);
    if (m > 0.43) c = vec3(0.86, 0.8, 0.69) * (0.9 + 0.1 * step(0.5, fract((a.x > a.y ? f.y : f.x) * 18.0)));
    else if (m > 0.405) c *= 0.62; else if (m > 0.36) c *= 0.93; else if (m > 0.345) c *= 0.7;
    ${warm ? `else { c = vec3(1.0, 0.93, 0.68) * 0.92; float tr = max(line(a.x - 0.17, 0.004), line(a.y - 0.17, 0.004)); c *= 1.0 - 0.25 * tr;
      if (r < 0.15) c = mix(c, vec3(0.72, 0.6, 0.38), 0.7 * max(line(r - 0.14, 0.006), line(r - 0.1 - 0.03 * cos(t * 8.0), 0.005)));
      if (m > 0.28 && m < 0.33) c = vec3(1.5, 1.45, 1.25); }`
    : `else { float st = min(max(a.x, a.y), (a.x + a.y) * 0.7071); vec3 k = vec3(0.82, 0.76, 0.66); c = k;
      if (st < 0.2) c = vec3(0.76, 0.72, 0.65); if (abs(st - 0.2) < 0.012) c = vec3(0.97, 0.92, 0.8); if (abs(st - 0.175) < 0.008) c = vec3(0.45, 0.52, 0.56);
      if (st < 0.13) c = vec3(0.84, 0.74, 0.6); if (r < 0.06) c = vec3(0.72, 0.56, 0.3) * (0.8 + 0.3 * cos(t * 12.0));
      c *= 0.94 + 0.12 * vn(f * 60.0); }`}
    c = lit(c, n, 0.03) * (${warm ? 'm < 0.345 ? 1.28 : 1.0' : '1.12'});`;
}
