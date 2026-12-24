// What each skin is made of, as rules in GLSL: skin(u, colour (linear), height (metres, above 0), mask). u runs 0..1 over `metres`; everything must close on itself (vn, fb and the cells do).
// Sizes and colours were read off photographs: SOURCES.md, README.md "What was read off".
const STONES = /* glsl */`
// broken or rounded stones of one size lying in cells: n cells a side, r radius in cells, share: how many cells hold one, sunk: how deep it sits. Raises h, colours c.
void stones(vec2 u, int n, int seed, float r0, float r1, float share, float sunk, float round_, inout vec3 c, inout float h, inout float top) {
  vec2 p = u * float(n); ivec2 i = ivec2(floor(p)); float cell = M / float(n);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 q = i + ivec2(x, y), w = wrap(q, n); vec3 a = h3(w, seed), b = h3(w, seed + 1), e = h3(w, seed + 2); if (a.z > share) continue;
    vec2 d = p - (vec2(q) + 0.5 + (a.xy - 0.5) * 0.9); float r = mix(r0, r1, b.x * b.x), t = b.y * 6.2832; d = mat2(cos(t), sin(t), -sin(t), cos(t)) * d; d.y /= 0.55 + 0.4 * b.z; d /= r; if (dot(d, d) > 2.2) continue;
    // a body of five to seven flats, its corners more or less rubbed off
    float f = 0.0, k = 4.0 + floor(e.x * 3.0); for (float j = 0.0; j < k; j++) { float g = (j + 0.6 * fract(e.y * 7.3 + j * 0.61)) / k * 6.2832; f = max(f, dot(d, vec2(cos(g), sin(g))) / (0.62 + 0.42 * fract(e.z * 5.1 + j * 0.37))); }
    f = mix(f, length(d), round_); if (f > 1.0) continue;
    float body = mix(min(1.0, (1.0 - f) * 2.6) * 0.8 + (1.0 - f) * 0.2, sqrt(1.0 - f * f), round_), z = r * cell * (body * (0.55 + 0.35 * e.x) - sunk) + dot(d, e.yz - 0.5) * r * cell * 0.85;
    if (z > 0.0) { float hh = top + z; if (hh > h) { h = hh; vec3 s = e.x < 0.45 ? mix(vec3(0.46, 0.415, 0.355), vec3(0.66, 0.60, 0.51), e.y) : e.x < 0.7 ? mix(vec3(0.50, 0.41, 0.31), vec3(0.36, 0.28, 0.21), e.y) : mix(vec3(0.72, 0.67, 0.58), vec3(0.36, 0.33, 0.295), step(0.78, e.y)); c = s * (0.86 + 0.28 * e.z); } } }
}`;
export const SKINS = {
  // Pale limestone, worked with the point in close rows 15 to 18 mm apart along u, rubbed down by feet; blots and drops that never come out. mask: where the worked skin has come away
  stone: { metres: 2.4, relief: 0.006, glsl: /* glsl */`
    void skin(vec2 u, out vec3 c, out float h, out float m) {
      float g1 = fb(u, 10, 4, 1), g2 = fb(u, 46, 4, 21), g3 = fb(u, 260, 3, 41), rub = smoothstep(0.32, 0.56, fb(u, 7, 5, 61) * 0.7 + g2 * 0.3);
      // the rows: each wanders, swells and gives out; the point set down every 8 to 14 mm
      float rows = 160.0, y = u.y * rows + (fb(u, 7, 2, 81) - 0.5) * 1.2 + (vn(u, 60, 85) - 0.5) * 0.14, id = floor(y), fy = fract(y); int ri = int(mod(id, rows));
      vec3 hr = h3(ivec2(ri, 3), 7); float x = u.x * 210.0 + hr.x * 9.0 + (vn(u, 90, 87) - 0.5) * 1.6, ix = floor(x), fx = fract(x);
      // along a row the point bites deep, skips, runs on: noise of its own for every row
      float k0 = h3(ivec2(int(mod(ix, 210.0)), ri), 9).x, k1 = h3(ivec2(int(mod(ix + 1.0, 210.0)), ri), 9).x, bite = mix(k0, k1, fx * fx * (3.0 - 2.0 * fx)); bite = smoothstep(0.31, 0.52, bite * 0.8 + (g2 - 0.5) * 0.9 + 0.08);
      float groove = smoothstep(0.35, 0.20, abs(fy - 0.5 + (bite - 0.5) * 0.12 + (g3 - 0.5) * 0.28)), pick = groove * bite * (0.55 + hr.y * 0.7);
      float worn = 1.0 - 0.8 * rub; h = 0.0036 - 0.00075 * pick * worn + (g2 - 0.5) * 0.0007 + (g3 - 0.5) * 0.00085 + (g1 - 0.5) * 0.0010;
      // pores and small knocks
      vec2 p = u * 120.0; ivec2 ip = ivec2(floor(p)); vec3 k = h3(wrap(ip, 120), 101); float pore = (k.z < 0.05 ? 1.0 : 0.0) * smoothstep(0.10 + 0.25 * k.y, 0.02, length((fract(p) - 0.3 - 0.4 * k.xy) * vec2(0.6 + k.x, 1.0) + (vec2(g2, g3) - 0.5) * 0.5)) * k.y; h -= pore * 0.0011;
      float bruise = max(0.0, pick * worn);
      c = vec3(0.640, 0.562, 0.470) * (1.0 + (g1 - 0.5) * 0.20 + (g2 - 0.5) * 0.26 + (g3 - 0.5) * 0.52);
      c *= mix(vec3(1.0), vec3(1.13, 1.15, 1.17), (1.0 - groove) * worn * smoothstep(0.42, 0.60, g2 * 0.4 + g3 * 0.6));   // the crests are whitened by the blows
      c *= 1.0 - bruise * 0.15; c *= 1.0 - pore * 0.42; c *= mix(vec3(1.0), vec3(1.035, 0.985, 0.92), smoothstep(0.45, 0.7, fb(u, 5, 4, 131)));
      // veins and beds, faint
      float v = abs(fb(u, 4, 5, 151) - 0.5); c *= 1.0 - 0.10 * smoothstep(0.012, 0.0, v) * smoothstep(0.45, 0.6, g1);
      // blots with a darker heart and a ragged rim
      for (int s = 0; s < 3; s++) { int n = s == 0 ? 7 : s == 1 ? 15 : 38; vec2 q = u * float(n) + (vec2(fb(u, 30, 3, 171), fb(u, 30, 3, 175)) - 0.5) * (s == 2 ? 0.3 : 0.6); ivec2 iq = ivec2(floor(q));
        for (int y2 = -1; y2 <= 1; y2++) for (int x2 = -1; x2 <= 1; x2++) { ivec2 w = iq + ivec2(x2, y2); vec3 a = h3(wrap(w, n), 181 + s), b = h3(wrap(w, n), 191 + s); if (a.z > (s == 0 ? 0.62 : s == 1 ? 0.42 : 0.22)) continue; float r = (0.08 + 0.22 * b.x * b.x), d = length((q - vec2(w) - 0.2 - 0.6 * a.xy) * vec2(1.0, 0.7 + 0.7 * b.y)) / r;
          c *= mix(vec3(1.0), vec3(0.66, 0.62, 0.57), (smoothstep(1.0, 0.25, d) * (0.35 + 0.65 * smoothstep(0.35, 0.65, g2))) * (0.35 + 0.65 * b.z)); } }
      m = clamp(fb(u, 9, 6, 211) * 0.8 + fb(u, 34, 4, 221) * 0.2, 0.0, 1.0); m = clamp((m - 0.5) * 1.9 + 0.5, 0.0, 1.0);
    }` },
  // Trodden earth: a hard pale crust of dust, grit pressed into it, stones from a lentil to a walnut, bits of straw. mask: the dry cracks' net
  earth: { metres: 2.8, relief: 0.03, glsl: STONES + /* glsl */`
    void skin(vec2 u, out vec3 c, out float h, out float m) {
      float g0 = fb(u, 5, 5, 1), g1 = fb(u, 17, 5, 21), g2 = fb(u, 90, 4, 41), g3 = fb(u, 420, 2, 61);
      float loose = smoothstep(0.40, 0.68, fb(u, 7, 5, 81) + (g2 - 0.5) * 0.16);   // where the crust is broken: crumbs and more grit
      h = 0.008 + (g0 - 0.5) * 0.009 + (g1 - 0.5) * 0.0035 + (g2 - 0.5) * (0.0018 + 0.0032 * loose) + (g3 - 0.5) * (0.0006 + 0.0012 * loose);
      c = mix(vec3(0.520, 0.462, 0.398), vec3(0.385, 0.330, 0.275), clamp(loose * 0.7 + (0.5 - g1) * 0.6, 0.0, 1.0)) * (1.0 + (g2 - 0.5) * 0.26 + (g3 - 0.5) * (0.22 + 0.4 * loose));
      float t = h - 0.0; float base = h;
      stones(u, 420, 301, 0.16, 0.42, 0.06 + 0.55 * loose, 0.12, 0.05, c, h, base);
      stones(u, 190, 311, 0.12, 0.42, 0.045 + 0.42 * loose, 0.10, 0.05, c, h, base);
      stones(u, 80, 321, 0.10, 0.40, 0.035 + 0.24 * loose, 0.10, 0.08, c, h, base);
      stones(u, 30, 331, 0.08, 0.30, 0.05 + 0.08 * loose, 0.2, 0.12, c, h, base);
      // dust on the stones and in the hollows
      c = mix(c, vec3(0.520, 0.462, 0.398), (0.10 + 0.25 * g1) * smoothstep(0.0, 0.004, h - t + 0.0015));
      // straw and dry stalks
      for (int s = 0; s < 2; s++) { int n = s == 0 ? 34 : 62; vec2 p = u * float(n); ivec2 i = ivec2(floor(p)); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec2 w = i + ivec2(x, y); vec3 a = h3(wrap(w, n), 341 + s), b = h3(wrap(w, n), 351 + s); if (a.z > 0.07) continue; vec2 d = p - vec2(w) - a.xy; float an = b.x * 6.2832; d = mat2(cos(an), sin(an), -sin(an), cos(an)) * d; d.y += d.x * d.x * (b.y - 0.5) * 0.25; float L = 0.12 + 0.4 * b.z, wd = 0.0009 / M * float(n);
        float on = step(abs(d.x), L) * smoothstep(wd * 1.5, wd * 0.6, abs(d.y)); c = mix(c, vec3(0.50, 0.42, 0.29) * (0.55 + 0.5 * b.y), on * 0.7); h += on * 0.0012; } }
      // the net of dry cracks: plates of 6 to 14 cm, some lines wider, some lost
      vec2 q = u * 26.0 + (vec2(fb(u, 40, 3, 361), fb(u, 40, 3, 365)) - 0.5) * 0.7; ivec2 iq = ivec2(floor(q)); float d1 = 9.0, d2 = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec2 w = iq + ivec2(x, y); vec2 e = q - vec2(w) - 0.1 - 0.8 * h3(wrap(w, 26), 371).xy; float d = length(e); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      m = smoothstep(0.075, 0.012, (d2 - d1)) * smoothstep(0.3, 0.55, fb(u, 12, 4, 381));
    }` },
  // A floor of lime and gypsum worn by feet and rain: pale crust, its grit laid bare, hair cracks. mask: how early a spot is worn through
  lime: { metres: 2.8, relief: 0.012, glsl: STONES + /* glsl */`
    void skin(vec2 u, out vec3 c, out float h, out float m) {
      float g0 = fb(u, 6, 5, 1), g1 = fb(u, 22, 5, 21), g2 = fb(u, 110, 4, 41), g3 = fb(u, 430, 2, 61), bare = smoothstep(0.40, 0.66, fb(u, 9, 6, 81)), dr = smoothstep(0.42, 0.66, fb(u, 14, 5, 91)); dr = 0.15 + 1.5 * dr;
      h = 0.004 + (g0 - 0.5) * 0.004 + (g1 - 0.5) * 0.0032 + (g2 - 0.5) * (0.0011 + 0.0016 * bare) + (g3 - 0.5) * (0.0006 + 0.0007 * bare); float base = h;
      c = mix(vec3(0.62, 0.575, 0.495), vec3(0.50, 0.455, 0.385), bare) * (1.0 + (g1 - 0.5) * 0.36 + (g2 - 0.5) * 0.36 + (g3 - 0.5) * 0.36);
      vec3 keep = c; float h0 = h; stones(u, 440, 301, 0.14, 0.42, (0.10 + 0.40 * bare) * dr, 0.18, 0.1, c, h, base); stones(u, 210, 311, 0.10, 0.40, (0.05 + 0.24 * bare) * dr, 0.22, 0.1, c, h, base); stones(u, 84, 321, 0.06, 0.30, (0.12 * bare + 0.05) * dr, 0.25, 0.1, c, h, base);
      c = mix(keep, mix(c, vec3(0.80, 0.765, 0.69), 0.62), step(h0 + 0.00001, h) * 0.85);   // the crumbs are lime themselves: whiter than the crust
      // knocks where the skin has sprung
      vec2 p = u * 40.0; ivec2 ip = ivec2(floor(p)); vec3 k = h3(wrap(ip, 40), 401); float pit = (k.z < 0.16 ? 1.0 : 0.0) * smoothstep(0.24, 0.12, length(fract(p) - 0.5 - 0.2 * (k.xy - 0.5) + (vec2(g2, g3) - 0.5) * 0.35) / (0.4 + k.y)); h -= pit * 0.0018; c *= 1.0 - 0.16 * pit;
      m = clamp((fb(u, 8, 6, 411) * 0.72 + fb(u, 40, 4, 421) * 0.28 - 0.5) * 1.9 + 0.5, 0.0, 1.0);
    }` },
  // slow noise for metres to tens of metres: four independent fields
  slow: { metres: 1, relief: 1, glsl: /* glsl */`
    void skin(vec2 u, out vec3 c, out float h, out float m) { vec3 k = vec3(fb(u, 7, 5, 1), fb(u, 7, 5, 101), fb(u, 7, 5, 201)); k = clamp((k - 0.5) * 1.7 + 0.5, 0.0, 1.0); c = k * k; h = clamp((fb(u, 7, 5, 301) - 0.5) * 1.7 + 0.5, 0.0, 1.0); m = 0.0; }` },
};
