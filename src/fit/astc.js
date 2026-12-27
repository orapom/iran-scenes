// Pictures made small on the graphics card itself: an 8-bit RGBA texture (every mip level) becomes ASTC 4x4, a quarter of the bytes, by a
// shader that writes the blocks and a copy that never leaves the card. Every phone with WebGL 2 of the last ten years reads ASTC.
// One block of 4 x 4 points: two end colours of 8 bits a channel along the line the colours lie on (principal axis, then one least-squares
// step), 12 steps between them; where there is alpha two RGBA ends and 6 steps. Letters, plaster and brick lie on such a line. A block of more
// colours (mosaic seen small) is cut in two, each part with a line of its own, when that comes nearer.
const tile = (p) => Math.max(64, Math.min(SIDE, Math.floor(Math.sqrt(p) / 128) * 32));   // blocks on a side for p points at once
const SIDE = 512;   // blocks at once: 2048 x 2048 points, 4 MB

// the unquantised weight (0-64) of each code (trit * 2^bits + bits), as the standard says, and the codes in rising order
function weights(bits) {
  const C = bits === 1 ? 50 : 23, all = [];
  for (let d = 0; d < 3; d++) for (let m = 0; m < 1 << bits; m++) { const a = m & 1 ? 0x7f : 0, b = m >> 1 & 1, B = bits === 1 ? 0 : b * 0b1000101; let t = d * C + B; t ^= a; t = (a & 0x20) | (t >> 2); if (t > 32) t++; all.push({ d, m, w: t }); }
  return all.sort((p, q) => p.w - q.w);
}
// five trits to the 8 bits that carry them (the least of the possible numbers: what is cut off at the end is nought)
function trits() {
  const out = new Uint8Array(256), had = new Set();
  for (let T = 0; T < 256; T++) {
    const b = (h, l) => (T >> l) & ((1 << (h - l + 1)) - 1); let C, t0, t1, t2, t3, t4;
    if (b(4, 2) === 7) { C = (b(7, 5) << 2) | b(1, 0); t4 = t3 = 2; } else { C = b(4, 0); if (b(6, 5) === 3) { t4 = 2; t3 = b(7, 7); } else { t4 = b(7, 7); t3 = b(6, 5); } }
    const c = (h, l) => (C >> l) & ((1 << (h - l + 1)) - 1);
    if (c(1, 0) === 3) { t2 = 2; t1 = c(4, 4); t0 = (c(3, 3) << 1) | (c(2, 2) & (1 - c(3, 3))); } else if (c(3, 2) === 3) { t2 = 2; t1 = 2; t0 = c(1, 0); } else { t2 = c(4, 4); t1 = c(3, 2); t0 = (c(1, 1) << 1) | (c(0, 0) & (1 - c(1, 1))); }
    const k = t0 + 3 * (t1 + 3 * (t2 + 3 * (t3 + 3 * t4))); if (!had.has(k)) { had.add(k); out[k] = T; }
  }
  return out;
}

// the ways the standard can cut a block in two (its own chance function, 1024 seeds): one of each different cut, the simple ones first
function cuts(most) {
  const u = (x) => x >>> 0, had = new Set(), out = [];
  for (let seed0 = 0; seed0 < 1024; seed0++) {
    const seed = seed0 + 1024; let p = seed; p = u(p ^ (p >>> 15)); p = u(p - (p << 17)); p = u(p + (p << 7)); p = u(p + (p << 4)); p = u(p ^ (p >>> 5)); p = u(p + (p << 16)); p = u(p ^ (p >>> 7)); p = u(p ^ (p >>> 3)); p = u(p ^ (p << 6)); p = u(p ^ (p >>> 17));
    const s = [0, 4, 8, 12].map((k) => ((p >>> k) & 15) ** 2), s1 = seed & 1 ? (seed & 2 ? 4 : 5) : 5, s2 = seed & 1 ? 5 : (seed & 2 ? 4 : 5); let m = 0;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const a = ((s[0] >> s1) * x * 2 + (s[1] >> s2) * y * 2 + (p >>> 14)) & 63, b = ((s[2] >> s1) * x * 2 + (s[3] >> s2) * y * 2 + (p >>> 10)) & 63; if (a < b) m |= 1 << (y * 4 + x); }
    if (!m || m === 0xffff || had.has(m) || had.has(m ^ 0xffff)) continue; had.add(m); let edge = 0; for (let i = 0; i < 16; i++) { if ((i & 3) < 3 && (m >> i & 1) !== (m >> (i + 1) & 1)) edge++; if (i < 12 && (m >> i & 1) !== (m >> (i + 4) & 1)) edge++; } out.push([edge, m, seed0]);
  }
  return out.sort((a, b) => a[0] - b[0]).slice(0, most);
}
const CUTS = 256;

const VERT = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`;
const list = (a) => a.join(',');
const FRAG = () => { const W12 = weights(2), W6 = weights(1); return `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D;
uniform sampler2D src; uniform usampler2D pack; uniform int level; uniform ivec2 from, size; uniform bool srgb; out uvec4 block;
const float V12[12] = float[12](${list(W12.map((x) => (x.w / 64).toFixed(6)))}), V6[6] = float[6](${list(W6.map((x) => (x.w / 64).toFixed(6)))});
const uint D12[12] = uint[12](${list(W12.map((x) => `${x.d}u`))}), M12[12] = uint[12](${list(W12.map((x) => `${x.m}u`))}), D6[6] = uint[6](${list(W6.map((x) => `${x.d}u`))}), M6[6] = uint[6](${list(W6.map((x) => `${x.m}u`))});
uvec4 o; int at; vec4 c[16]; uint st[16];
void put(uint v, int n) { int w = at >> 5, s = at & 31; o[w] |= v << s; if (s + n > 32) o[w + 1] |= v >> (32 - s); at += n; }   // from the low end
uint rev(uint v) { v = ((v >> 1) & 0x55555555u) | ((v & 0x55555555u) << 1); v = ((v >> 2) & 0x33333333u) | ((v & 0x33333333u) << 2); v = ((v >> 4) & 0x0f0f0f0fu) | ((v & 0x0f0f0f0fu) << 4); v = ((v >> 8) & 0x00ff00ffu) | ((v & 0x00ff00ffu) << 8); return (v >> 16) | (v << 16); }
int bits(uint v) { v = v - ((v >> 1) & 0x5555u); v = (v & 0x3333u) + ((v >> 2) & 0x3333u); v = (v + (v >> 4)) & 0x0f0fu; return int((v + (v >> 8)) & 31u); }
// the two ends of the line through the points of a set, with g steps between them
void fit(uint set, float g, out vec4 lo, out vec4 hi) {
  vec4 m = vec4(0.0); float n = 0.0; for (int i = 0; i < 16; i++) if ((set >> i & 1u) == 1u) { m += c[i]; n += 1.0; } m /= max(n, 1.0); lo = hi = m;
  mat4 k = mat4(0.0); for (int i = 0; i < 16; i++) if ((set >> i & 1u) == 1u) { vec4 d = c[i] - m; k += outerProduct(d, d); }
  vec4 v = k[0]; float w = k[0][0]; if (k[1][1] > w) { w = k[1][1]; v = k[1]; } if (k[2][2] > w) { w = k[2][2]; v = k[2]; } if (k[3][3] > w) { w = k[3][3]; v = k[3]; } if (w < 0.01) return;   // (the column of the channel that varies most: never square to the axis)
  for (int i = 0; i < 6; i++) { v = k * v; vec4 q = abs(v); v /= max(max(max(q.x, q.y), max(q.z, q.w)), 1e-6); } v = normalize(v);
  float a = 1e9, z = -1e9; for (int i = 0; i < 16; i++) if ((set >> i & 1u) == 1u) { float d = dot(c[i] - m, v); a = min(a, d); z = max(z, d); }
  lo = clamp(m + v * a, 0.0, 255.0); hi = clamp(m + v * z, 0.0, 255.0);
  float aa = 0.0, ab = 0.0, bb = 0.0; vec4 ca = vec4(0.0), cb = vec4(0.0), dir = hi - lo; float q = max(dot(dir, dir), 1e-6);   // then the ends that fit best to the steps the points take
  for (int i = 0; i < 16; i++) if ((set >> i & 1u) == 1u) { float t = floor(clamp(dot(c[i] - lo, dir) / q, 0.0, 1.0) * g + 0.5) / g; aa += (1.0 - t) * (1.0 - t); ab += t * (1.0 - t); bb += t * t; ca += (1.0 - t) * c[i]; cb += t * c[i]; }
  float det = aa * bb - ab * ab; if (det > 0.01) { lo = clamp((ca * bb - cb * ab) / det, 0.0, 255.0); hi = clamp((cb * aa - ca * ab) / det, 0.0, 255.0); }
}
void order(inout vec4 lo, inout vec4 hi) { if (lo.r + lo.g + lo.b > hi.r + hi.g + hi.b) { vec4 t = lo; lo = hi; hi = t; } }
void steps(int nb) {   // sixteen steps (st: trit in the high part, nb bits below), five to a group
  for (int g = 0; g < 4; g++) { uint t[5], y[5]; for (int i = 0; i < 5; i++) { int j = g * 5 + i; t[i] = j < 16 ? st[j] >> 4 : 0u; y[i] = j < 16 ? st[j] & 15u : 0u; }
    uint T = texelFetch(pack, ivec2(int(t[0] + 3u * (t[1] + 3u * (t[2] + 3u * (t[3] + 3u * t[4])))), 0), 0).r;
    if (nb > 0) put(y[0], nb); put(T & 3u, 2); if (g == 3) break; if (nb > 0) put(y[1], nb); put((T >> 2) & 3u, 2); if (nb > 0) put(y[2], nb); put((T >> 4) & 1u, 1); if (nb > 0) put(y[3], nb); put((T >> 5) & 3u, 2); if (nb > 0) put(y[4], nb); put(T >> 7, 1); }
}
void main() {
  ivec2 b = (ivec2(gl_FragCoord.xy) + from) * 4; bool clear_ = false;
  for (int i = 0; i < 16; i++) { vec4 t = texelFetch(src, min(b + ivec2(i & 3, i >> 2), size - 1), level); if (srgb) t.rgb = mix(1.055 * pow(max(t.rgb, 1e-9), vec3(1.0 / 2.4)) - 0.055, t.rgb * 12.92, lessThanEqual(t.rgb, vec3(0.0031308)));
    c[i] = floor(t * 255.0 + 0.5); if (c[i].a < 254.5) clear_ = true; }
  int n = clear_ ? 6 : 12; vec4 lo, hi; fit(0xffffu, float(n - 1), lo, hi); lo = floor(lo + 0.5); hi = floor(hi + 0.5); if (!clear_) lo.a = hi.a = 255.0; order(lo, hi);
  vec4 dir = hi - lo; float q = dot(dir, dir), err = 0.0;
  for (int i = 0; i < 16; i++) { float w = q > 0.0 ? clamp(dot(c[i] - lo, dir) / q, 0.0, 1.0) : 0.0; int j = int(w * float(n - 1) + 0.5), e = j; float d = 9.0;
    for (int h = max(0, j - 1); h <= min(n - 1, j + 1); h++) { float u = abs((clear_ ? V6[h] : V12[h]) - w); if (u < d) { d = u; e = h; } }
    st[i] = clear_ ? D6[e] << 4 | M6[e] : D12[e] << 4 | M12[e]; vec4 r = lo + dir * (clear_ ? V6[e] : V12[e]) - c[i]; err += dot(r, r); }
  uint set = 0u, seed = 0u; vec4 l1, h1, l2, h2;
  if (!clear_ && err > 480.0) {   // (under some 38 dB) more than one line of colour: cut the block in two, 3 steps each, ends of 6 bits a channel
    vec4 A = lo, B = hi; for (int r = 0; r < 4; r++) { vec4 sa = vec4(0.0), sb = vec4(0.0); set = 0u; for (int i = 0; i < 16; i++) { vec4 da = c[i] - A, db = c[i] - B; if (dot(da, da) < dot(db, db)) { set |= 1u << i; sa += vec4(c[i].rgb, 1.0); } else sb += vec4(c[i].rgb, 1.0); } if (sa.a > 0.0) A = vec4(sa.rgb / sa.a, 255.0); if (sb.a > 0.0) B = vec4(sb.rgb / sb.a, 255.0); }
    ivec3 best = ivec3(99), who = ivec3(0); for (int i = 0; i < ${CUTS}; i++) { int d = bits(set ^ texelFetch(pack, ivec2(i, 1), 0).r); d = min(d, 16 - d); if (d < best.x) { best = ivec3(d, best.xy); who = ivec3(i, who.xy); } else if (d < best.y) { best = ivec3(best.x, d, best.y); who = ivec3(who.x, i, who.y); } else if (d < best.z) { best.z = d; who.z = i; } }
    set = 0u; for (int k = 0; k < 3; k++) { uvec2 P = uvec2(texelFetch(pack, ivec2(who[k], 1), 0).r, texelFetch(pack, ivec2(who[k], 2), 0).r); vec4 a0, a1, b0, b1; fit(~P.x & 0xffffu, 2.0, a0, a1); fit(P.x, 2.0, b0, b1);
      a0 = floor(a0 / 255.0 * 63.0 + 0.5); a1 = floor(a1 / 255.0 * 63.0 + 0.5); b0 = floor(b0 / 255.0 * 63.0 + 0.5); b1 = floor(b1 / 255.0 * 63.0 + 0.5); vec4 ea0 = a0 * 4.0 + floor(a0 / 16.0), ea1 = a1 * 4.0 + floor(a1 / 16.0), eb0 = b0 * 4.0 + floor(b0 / 16.0), eb1 = b1 * 4.0 + floor(b1 / 16.0);
      if (ea0.r + ea0.g + ea0.b > ea1.r + ea1.g + ea1.b) { vec4 t = ea0; ea0 = ea1; ea1 = t; t = a0; a0 = a1; a1 = t; } if (eb0.r + eb0.g + eb0.b > eb1.r + eb1.g + eb1.b) { vec4 t = eb0; eb0 = eb1; eb1 = t; t = b0; b0 = b1; b1 = t; }
      float e = 0.0; uint sx[16]; for (int i = 0; i < 16; i++) { bool two = (P.x >> i & 1u) == 1u; vec3 L = two ? eb0.rgb : ea0.rgb, D = (two ? eb1.rgb : ea1.rgb) - L; float w = floor(clamp(dot(c[i].rgb - L, D) / max(dot(D, D), 1e-6), 0.0, 1.0) * 2.0 + 0.5); vec3 r = L + D * w * 0.5 - c[i].rgb; e += dot(r, r); sx[i] = uint(w) << 4; }
      if (e < err) { err = e; set = P.x; seed = P.y; st = sx; l1 = a0; h1 = a1; l2 = b0; h2 = b1; } }
  }
  o = uvec4(0u); at = 0; steps(set != 0u ? 0 : clear_ ? 1 : 2);   // the steps are written from the top end downwards
  uvec4 top = uvec4(rev(o.w), rev(o.z), rev(o.y), rev(o.x)); o = uvec4(0u); at = 0;
  if (set != 0u) { put(0x51u, 11); put(1u, 2); put(seed, 10); put(8u << 2, 6); uvec4 a = uvec4(l1), z = uvec4(h1); for (int k = 0; k < 2; k++) { put(a.r, 6); put(z.r, 6); put(a.g, 6); put(z.g, 6); put(a.b, 6); put(z.b, 6); a = uvec4(l2); z = uvec4(h2); } }
  else { uvec4 l = uvec4(lo), h = uvec4(hi); put(clear_ ? 0x43u : 0x251u, 11); put(0u, 2); put(clear_ ? 12u : 8u, 4); put(l.r, 8); put(h.r, 8); put(l.g, 8); put(h.g, 8); put(l.b, 8); put(h.b, 8); if (clear_) { put(l.a, 8); put(h.a, 8); } }
  block = o | top;
}`; };
// a level of any texture as plain 8-bit numbers (srgb: as they were stored)
const BACK = `#version 300 es
precision highp float; precision highp sampler2D; uniform sampler2D src; uniform int level; uniform bool srgb; out vec4 o;
void main() { vec4 t = texelFetch(src, ivec2(gl_FragCoord.xy), level); if (srgb) t.rgb = mix(1.055 * pow(max(t.rgb, 1e-9), vec3(1.0 / 2.4)) - 0.055, t.rgb * 12.92, lessThanEqual(t.rgb, vec3(0.0031308))); o = t; }`;

// how far the twin is from its picture: 32 x 32 blocks of a level, each point the root of the mean square of its block, alpha weighed in (of 64)
const APART = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; uniform sampler2D src, twin; uniform int level; uniform ivec2 size; uniform bool srgb; out vec4 o;
vec3 back(vec3 t) { return srgb ? mix(1.055 * pow(max(t, 1e-9), vec3(1.0 / 2.4)) - 0.055, t * 12.92, lessThanEqual(t, vec3(0.0031308))) : t; }
void main() { ivec2 p = ivec2(gl_FragCoord.xy), n = max(size / 4, 1), b = ((p * n) / 32 + (p.yx * 7 % 5)) % n * 4; float e = 0.0;
  for (int i = 0; i < 16; i++) { ivec2 q = min(b + ivec2(i & 3, i >> 2), size - 1); vec4 x = texelFetch(src, q, level), y = texelFetch(twin, q, level); vec4 d = vec4((back(x.rgb) - back(y.rgb)) * x.a, x.a - y.a) * 255.0; e += dot(d, d) / 4.0; }
  o = vec4(clamp(sqrt(e / 16.0) / 64.0, 0.0, 1.0)); }`;

// `G`: the context's own functions, past any layer (G.call(name, ...args)); state is left as it falls: the caller puts it right
export function encoder(gl, G) {
  if (!gl.getExtension('WEBGL_compressed_texture_astc')) return null;
  const made = {}, program = (name, frag) => {
    if (made[name]) return made[name]; const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); gl.deleteShader(h); }
    gl.linkProgram(p); const u = {}; return made[name] = { p, u: (k) => (u[k] ??= gl.getUniformLocation(p, k)), ok: () => gl.getProgramParameter(p, gl.LINK_STATUS) };
  };
  const par = gl.getExtension('KHR_parallel_shader_compile'); let pack = null, target = null, fbo = null, pbo = null, vao = null, good;
  function ready() {   // its shader is made beside the page; false until then, null when this card cannot
    const P = program('enc', FRAG()); if (good !== undefined) return good; if (par && [P, program('apart', APART), program('back', BACK)].some((q) => !gl.getProgramParameter(q.p, par.COMPLETION_STATUS_KHR))) return false;
    if (!P.ok()) { console.warn('astc:', gl.getProgramInfoLog(P.p)); return good = null; } return good = true;
  }
  const quiet = () => { for (const c of [gl.BLEND, gl.CULL_FACE, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.POLYGON_OFFSET_FILL, gl.SAMPLE_ALPHA_TO_COVERAGE, gl.RASTERIZER_DISCARD]) gl.disable(c); gl.colorMask(true, true, true, true); };
  const store = () => { for (const k of [gl.PACK_ROW_LENGTH, gl.PACK_SKIP_PIXELS, gl.PACK_SKIP_ROWS, gl.UNPACK_ROW_LENGTH, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS, gl.UNPACK_IMAGE_HEIGHT, gl.UNPACK_SKIP_IMAGES]) gl.pixelStorei(k, 0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); G.call('pixelStorei', gl.UNPACK_FLIP_Y_WEBGL, false); G.call('pixelStorei', gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); };
  function things() {
    vao ??= gl.createVertexArray(); fbo ??= gl.createFramebuffer(); if (pack) return; store();
    pack = gl.createTexture(); G.call('bindTexture', gl.TEXTURE_2D, pack); G.call('texStorage2D', gl.TEXTURE_2D, 1, gl.R16UI, 256, 3); { const d = new Uint16Array(768); d.set(trits()); const all = cuts(CUTS); all.forEach(([, m, k], i) => { d[256 + i] = m; d[512 + i] = k; }); for (let i = all.length; i < 256; i++) { d[256 + i] = all[0][1]; d[512 + i] = all[0][2]; } G.call('texSubImage2D', gl.TEXTURE_2D, 0, 0, 0, 256, 3, gl.RED_INTEGER, gl.UNSIGNED_SHORT, d); } for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) G.call('texParameteri', gl.TEXTURE_2D, k, gl.NEAREST);
    target = gl.createTexture(); G.call('bindTexture', gl.TEXTURE_2D, target); G.call('texStorage2D', gl.TEXTURE_2D, 1, gl.RGBA32UI, SIDE, SIDE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) G.call('texParameteri', gl.TEXTURE_2D, k, gl.NEAREST);
    pbo = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, SIDE * SIDE * 16, gl.STREAM_COPY); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  }
  // `from` (w x h, n levels, srgb or not) as a new ASTC texture; a generator: it stops after each tile, so that a large one spreads over frames
  function* encode(from, w, h, n, srgb, points = () => 4e6) {
    const fmt = srgb ? 0x93D0 : 0x93B0, to = gl.createTexture(); let begun = false;
    try {
      for (let l = 0; l < n; l++) {
        const W = Math.max(1, w >> l), H = Math.max(1, h >> l), bw = Math.ceil(W / 4), bh = Math.ceil(H / 4);
        const T = tile(points()); for (let y = 0; y < bh; y += T) for (let x = 0; x < bw; x += T) {
          things(); quiet(); store(); const P = program('enc'), tw = Math.min(T, bw - x), th = Math.min(T, bh - y);
          G.call('activeTexture', gl.TEXTURE1); G.call('bindTexture', gl.TEXTURE_2D, pack); G.call('activeTexture', gl.TEXTURE0); gl.bindSampler?.(0, null);
          if (!begun) { G.call('bindTexture', gl.TEXTURE_2D, to); G.call('texStorage2D', gl.TEXTURE_2D, n, fmt, w, h); begun = true; }
          G.call('bindTexture', gl.TEXTURE_2D, from); gl.useProgram(P.p); gl.bindVertexArray(vao);
          gl.uniform1i(P.u('src'), 0); gl.uniform1i(P.u('pack'), 1); gl.uniform1i(P.u('level'), l); gl.uniform2i(P.u('from'), x, y); gl.uniform2i(P.u('size'), W, H); gl.uniform1i(P.u('srgb'), srgb ? 1 : 0);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); G.call('framebufferTexture2D', gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.viewport(0, 0, tw, th); gl.drawArrays(gl.TRIANGLES, 0, 3);
          gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.readPixels(0, 0, tw, th, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
          G.call('bindTexture', gl.TEXTURE_2D, to); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, pbo);
          gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, x * 4, y * 4, Math.min(tw * 4, W - x * 4), Math.min(th * 4, H - y * 4), fmt, tw * th * 16, 0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
          yield tw * th * 16;
        }
      }
      begun = 'done'; return to;
    } finally { if (begun !== 'done') G.call('deleteTexture', to); }
  }
  // how many points this card makes small in a millisecond: tried once on 512 x 512 points of noise (the dearest there is), waiting for the answer
  function speed() {
    const S = 512, t = gl.createTexture(), px = new Uint8Array(S * S * 4), one = new Uint32Array(4); let x = 1; for (let i = 0; i < px.length; i++) { x = Math.imul(x, 1103515245) + 12345 | 0; px[i] = x >>> 16; }
    things(); quiet(); store(); const P = program('enc'); G.call('activeTexture', gl.TEXTURE1); G.call('bindTexture', gl.TEXTURE_2D, pack); G.call('activeTexture', gl.TEXTURE0); gl.bindSampler?.(0, null);
    G.call('bindTexture', gl.TEXTURE_2D, t); G.call('texStorage2D', gl.TEXTURE_2D, 1, gl.RGBA8, S, S); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); G.call('texSubImage2D', gl.TEXTURE_2D, 0, 0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.useProgram(P.p); gl.bindVertexArray(vao); gl.uniform1i(P.u('src'), 0); gl.uniform1i(P.u('pack'), 1); gl.uniform1i(P.u('level'), 0); gl.uniform2i(P.u('from'), 0, 0); gl.uniform2i(P.u('size'), S, S); gl.uniform1i(P.u('srgb'), 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); G.call('framebufferTexture2D', gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.viewport(0, 0, S / 4, S / 4); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    const go = () => { const a = performance.now(); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA_INTEGER, gl.UNSIGNED_INT, one); return performance.now() - a; };
    go(); const ms = Math.min(go(), go()); G.call('deleteTexture', t); return S * S / Math.max(0.05, ms);
  }
  // asks the card how far twin `b` is from `a`; the answer comes some frames later: () => null while it is not there, then decibels (the worse of levels 0 and 1)
  let small = null;
  function apart(a, b, w, h, n, srgb) {
    const P = program('apart', APART), L = Math.min(2, n), buf = gl.createBuffer(); things(); quiet(); store(); if (!P.ok()) return () => 99;
    if (!small) { small = gl.createTexture(); G.call('bindTexture', gl.TEXTURE_2D, small); G.call('texStorage2D', gl.TEXTURE_2D, 1, gl.RGBA8, 64, 32); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) G.call('texParameteri', gl.TEXTURE_2D, k, gl.NEAREST); }
    G.call('activeTexture', gl.TEXTURE1); G.call('bindTexture', gl.TEXTURE_2D, b); G.call('activeTexture', gl.TEXTURE0); G.call('bindTexture', gl.TEXTURE_2D, a); gl.useProgram(P.p); gl.bindVertexArray(vao); gl.uniform1i(P.u('src'), 0); gl.uniform1i(P.u('twin'), 1); gl.uniform1i(P.u('srgb'), srgb ? 1 : 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf); gl.bufferData(gl.PIXEL_PACK_BUFFER, 4096 * L, gl.STREAM_READ); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); G.call('framebufferTexture2D', gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, small, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.viewport(0, 0, 32, 32);
    for (let l = 0; l < L; l++) { gl.uniform1i(P.u('level'), l); gl.uniform2i(P.u('size'), Math.max(1, w >> l), Math.max(1, h >> l)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 32, 32, gl.RGBA, gl.UNSIGNED_BYTE, 4096 * l); } gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    const t0 = performance.now(); return () => {
      if (gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED || !(gl.__waits?.calm() ?? true) && performance.now() - t0 < 5000) return null; const d = new Uint8Array(4096 * L); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, d); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(buf); gl.deleteSync(f);
      let most = 0; for (let l = 0; l < L; l++) { let e = 0; for (let i = 0; i < 4096; i += 4) e += (d[l * 4096 + i] / 255 * 64) ** 2; most = Math.max(most, e / 1024); } return most ? 10 * Math.log10(65025 / most) : 99;
    };
  }
  // the points of level l of a texture, read back (this waits for the card)
  function read(from, w, h, srgb, l = 0) {
    const P = program('back', BACK), t = gl.createTexture(), px = new Uint8ClampedArray(w * h * 4); things(); quiet(); store(); if (!P.ok()) return null;
    G.call('activeTexture', gl.TEXTURE0); G.call('bindTexture', gl.TEXTURE_2D, t); G.call('texStorage2D', gl.TEXTURE_2D, 1, gl.RGBA8, w, h); G.call('bindTexture', gl.TEXTURE_2D, from); gl.bindSampler?.(0, null);
    gl.useProgram(P.p); gl.bindVertexArray(vao); gl.uniform1i(P.u('src'), 0); gl.uniform1i(P.u('level'), l); gl.uniform1i(P.u('srgb'), srgb ? 1 : 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); G.call('framebufferTexture2D', gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px.buffer)); G.call('deleteTexture', t); return px;
  }
  return { ready, encode, apart, read, speed };
}
