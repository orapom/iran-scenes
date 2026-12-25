// The coat of a drake, drawn by place instead of feather by feather: each point knows where it lies on the folded bird (pixels of the side photo the
// bird was measured on, and millimetres from its middle line), so that the long sweeps of colour that run on over many feathers (the pale shoulder
// feathers with their brown lower edge, the dark strip down the back, the white ring, the breast) are as unbroken as in life. The feathers' own
// edges, shade and fine waves lie over it. A feather asks for it with pattern 8; the skin below takes the same colours.
export const COAT_HEAD = `
varying vec3 vPx; varying float vBow;   // vBow: 1 with the neck stretched forward, flying or feeding: the ring lies square to it
float pl(vec2 a, vec2 b, float x) { return mix(a.y, b.y, clamp((x - a.x) / (b.x - a.x), 0.0, 1.0)); }
// heights (photo px, downward) of lines read off the photo, along the bird
float bandLow(float x) { return x > 808.0 ? pl(vec2(808.0, 764.0), vec2(872.0, 724.0), x) : x > 731.0 ? pl(vec2(731.0, 821.0), vec2(808.0, 764.0), x) : x > 665.0 ? pl(vec2(665.0, 869.0), vec2(731.0, 821.0), x) : x > 588.0 ? pl(vec2(588.0, 892.0), vec2(665.0, 869.0), x) : pl(vec2(476.0, 884.0), vec2(588.0, 892.0), x); }
float backLow(float x) { return x > 726.0 ? pl(vec2(726.0, 706.0), vec2(840.0, 672.0), x) : x > 599.0 ? pl(vec2(599.0, 798.0), vec2(726.0, 706.0), x) : pl(vec2(471.0, 879.0), vec2(599.0, 798.0), x); }
float breastAt(float y) { return y < 640.0 ? pl(vec2(600.0, 838.0), vec2(640.0, 868.0), y) : y < 680.0 ? pl(vec2(640.0, 868.0), vec2(680.0, 920.0), y) : y < 735.0 ? pl(vec2(680.0, 920.0), vec2(735.0, 928.0), y) : y < 784.0 ? pl(vec2(735.0, 928.0), vec2(784.0, 966.0), y) : pl(vec2(784.0, 966.0), vec2(850.0, 1010.0), y); }
// the shining patch on the folded wing, below the edge of the shoulder feathers: 1 blue, 2 black, 3 white; 0 outside
float mirror(vec2 q, float ragged, float hen) {
  float u = (742.0 - q.x) / 98.0, d = q.y - bandLow(q.x) + 1.5, h = 25.0 * smoothstep(0.0, mix(0.3, 0.1, hen), u) * smoothstep(1.02, 0.7, u), n = ragged * 1.5; if (u < 0.0 || u > 1.0 || d < (hen < 0.5 ? -45.0 : 0.0) || d + n > h || vWing < 0.5) return 0.0;
  if (hen < 0.5) return d + n > h - 2.5 || u < 0.05 ? 2.0 : 1.0;   // (his white lines lie hidden under the flank)
  return d + n > h - 2.5 || u < 0.2 + 0.02 * n ? 3.0 : d + n > h - 5.0 || u < 0.25 + 0.02 * n ? 2.0 : 1.0;
}
// where: 0 the small coat of trunk and neck, 1 the feathers that lie on the folded wing; tone: a feather's own chance; waves: how clear the fine dark waves are
vec3 drakeCoat(vec2 q, float x, float where, float tone, float grain, out float waves, out float sheen) {
  waves = 0.0; sheen = 0.0; x = abs(x);
  vec3 grey = mix(vec3(0.55, 0.505, 0.465), vec3(0.66, 0.62, 0.58), smoothstep(-0.3, 0.6, grain) * 0.5 + (where > 0.5 ? 0.06 : 0.14) * tone), c;
  float fore = smoothstep(690.0, 790.0, q.x);
  vec3 back = mix(vec3(0.075, 0.054, 0.042), vec3(0.17, 0.125, 0.092), clamp(0.3 * tone + 0.5 * grain + 0.7 * fore, 0.0, 1.0)); back = mix(back, vec3(0.004, 0.011, 0.011), smoothstep(715.0, 635.0, q.x + 10.0 * grain));
  if (where > 0.5) {
    float up = bandLow(q.x) - q.y, over = 99.0, below = -99.0, own = 0.37;                     // five long shoulder feathers, drawn whole: over = px above the own lower edge, below = px under the next one's
    for (int k = 4; k >= 0; k--) { float f = float(k), tipX = k == 0 ? 606.0 : k == 1 ? 548.0 : k == 2 ? 506.0 : k == 3 ? 566.0 : 640.0, n = clamp(1.0 - (q.x - tipX) / 105.0, 0.0, 1.0), e = up - (12.0 + 17.0 * f + 1.2 * f * f) * mix(1.0, 0.55, smoothstep(700.0, 850.0, q.x)) - 34.0 * n * n * n + 1.6 * (bn(vec2(q.x * 0.09, f * 7.0)) - 0.5); if (q.x < tipX || q.x > 846.0) continue; if (e > 0.0) { over = e; own = fract(f * 0.618 + 0.2); break; } below = max(below, e); }
    float reach = (20.0 + 52.0 * smoothstep(500.0, 700.0, q.x)) * mix(1.0, 0.45, smoothstep(780.0, 860.0, q.x)), brown = (1.0 - smoothstep(reach * 0.12, reach * 1.1, up + 13.0 * (own - 0.4) * smoothstep(846.0, 770.0, q.x) + 1.5 * grain)) * smoothstep(880.0, 846.0, q.x + 6.0 * grain) * mix(0.08, 1.0, vFold);
    c = mix(grey * 0.86, vec3(0.70, 0.665, 0.625), 0.2 * smoothstep(20.0, 60.0, up) * smoothstep(880.0, 830.0, q.x)); waves = 0.5 * (1.0 - brown);
    c = mix(c, vec3(0.27, 0.185, 0.13), smoothstep(0.0, 0.5, brown)); c = mix(c, vec3(0.040, 0.018, 0.010), smoothstep(0.35, 0.85, brown));
    { float on = vFold * smoothstep(846.0, 790.0, q.x); c *= 1.0 - 0.30 * on * smoothstep(-17.0, -0.3, below) * step(below, 0.0); c *= 1.0 + 0.05 * on * (1.0 - smoothstep(0.4, 2.2, abs(over - 1.2))); }   // each throws a shade on the one below and has a pale edge
    float strip = smoothstep(-3.0, 4.0, backLow(q.x) - q.y + 5.0 * grain) * mix(1.0 - smoothstep(14.0, 17.0, x * mix(0.50, 0.78, smoothstep(630.0, 740.0, q.x)) + 2.5 * (tone - 0.5) + 1.2 * grain), 1.0, fore);
    c = mix(c, back, strip); waves *= 1.0 - strip;
    { float under = smoothstep(-2.0, -9.0, up + 5.0 * grain) * smoothstep(585.0, 625.0, q.x); c = mix(c, grey * mix(0.5, 1.0, smoothstep(-4.0, -30.0, up)), under); waves = mix(waves, 0.6, under); }   // below its edge the pale flank goes on
    float tan1 = smoothstep(835.0, 868.0, q.x + 8.0 * grain) * (1.0 - smoothstep(18.0, 46.0, q.y - backLow(q.x))); c = mix(c, vec3(0.30, 0.215, 0.145), 0.75 * tan1); waves *= 1.0 - tan1;
  } else {
    c = mix(grey, vec3(0.66, 0.64, 0.61), 0.6 * smoothstep(640.0, 600.0, q.x)); waves = 0.45;
    float top = smoothstep(-4.0, 10.0, backLow(q.x) + 12.0 - q.y + 5.0 * grain); c = mix(c, back, top); waves *= 1.0 - top;
    float hind = 10.0 * smoothstep(0.0, 16.0, q.y - bandLow(q.x)), rump = max(smoothstep(628.0 - hind, 618.0 - hind, q.x + 7.0 * grain), smoothstep(660.0, 600.0, q.x) * smoothstep(-4.0, 6.0, backLow(q.x) + 10.0 - q.y)); c = mix(c, vec3(0.004, 0.011, 0.011), rump); waves *= 1.0 - rump; sheen = 0.018 * rump * smoothstep(-6.0, 8.0, backLow(q.x) + 16.0 - q.y);
  }
  float mir = where < 0.5 ? mirror(vPx.xy, grain, 0.0) : 0.0, hid = where < 0.5 && vWing > 0.5 ? smoothstep(585.0, 640.0, vPx.x) * smoothstep(885.0, 850.0, vPx.x) : 0.0, dl = vPx.y - bandLow(vPx.x); if (mir > 0.5) { c = mir > 2.5 ? vec3(0.74, 0.73, 0.70) : mir > 1.5 ? vec3(0.008) : mix(vec3(0.02, 0.035, 0.17), vec3(0.055, 0.02, 0.13), smoothstep(0.35, 1.0, fract((vPx.x + 0.7 * vPx.y) / 13.0))) * (0.25 + 0.95 * smoothstep(0.02, 0.2, fract((vPx.x + 0.7 * vPx.y) / 13.0))); waves = 0.0; if (mir < 1.5) sheen = 2.0 + 0.62 * smoothstep(0.0, 0.25, fract((vPx.x + 0.7 * vPx.y) / 13.0)); }
  c *= 1.0 - hid * (0.5 * smoothstep(2.0, -7.0, dl) + 0.28 * smoothstep(16.0, 0.0, dl));   // the shade under the folded wing
  float br = smoothstep(-7.0, 7.0, q.x - breastAt(q.y) + 9.0 * grain); br = max(br, smoothstep(662.0, 640.0, q.y + 8.0 * grain) * smoothstep(815.0, 835.0, q.x));
  if (where < 0.5) { float nape = (1.0 - vWing) * smoothstep(902.0, 866.0, q.x + 8.0 * grain) * smoothstep(690.0, 660.0, q.y); nape *= smoothstep(18.0, 60.0, q.y - 550.0 - 0.40 * (q.x - 836.0) + 10.0 * grain); br *= 1.0 - nape; c = mix(c, vec3(0.155, 0.114, 0.084) * (0.85 + 0.3 * tone), nape); waves *= 1.0 - nape; }   // stretched in flight, the neck shows grey-brown above
  c = mix(c, mix(vec3(0.098, 0.044, 0.037), vec3(0.176, 0.090, 0.076), tone) * (1.0 + 0.9 * smoothstep(0.25, 0.8, grain)) * mix(0.8, 1.0, smoothstep(840.0, 885.0, q.x)), br); waves *= 1.0 - br;
  float r = mix(q.y - (550.0 + 0.40 * (q.x - 836.0)), q.y - (603.0 - 0.47 * (q.x - 842.0)), 1.0 - vBow) + mix(5.0, 2.0, vBow) * grain;                               // 0 at the upper edge of the white ring
  if (where < 0.5 && mir < 0.5) { c = mix(c, vec3(0.80, 0.785, 0.75), smoothstep(16.0, 12.5, r / mix(1.0, 0.45, vBow)) * smoothstep(-2.0, 1.0, r)); float h = smoothstep(1.5, -1.5, r); c = mix(c, vec3(0.008, 0.028, 0.022), h); sheen = max(sheen, 0.96 * h); sheen = sheen < 0.05 ? 0.0 : 1.0 + sheen; }
  return c;
}
// A duck's back, folded wing and flank (pattern 9): long feathers that point backwards, laid by place. On shoulder and back they are dark with a thin,
// broken buff edge and a buff V inside; on the flank the ground is buff and the dark is a horseshoe with a dash in it; the hindmost of the wing are plain.
vec3 duckCoat(vec2 q, float x, float tone, float grain) {
  float mir = mirror(q, grain, 1.0); if (mir > 0.5) return mir > 2.5 ? vec3(0.76, 0.74, 0.70) : mir > 1.5 ? vec3(0.008) : vec3(0.018, 0.026, 0.13) * (0.75 + 0.5 * tone) * (0.45 + 0.55 * smoothstep(0.03, 0.16, fract((q.x + 0.6 * q.y) / 15.0)));
  vec2 wob = vec2(bn(q * 0.03), bn(q.yx * 0.037 + 5.0)) - 0.5; vec2 d = q + wob * 3.0 - vec2(890.0, 690.0);
  float s = max(0.0, dot(d, vec2(-0.925, 0.38))) + 58.0, t = 138.0 * atan(abs(x) * 2.0, pl(vec2(545.0, 878.0), vec2(885.0, 775.0), q.x) - q.y) + 3.0 * wob.y, big = 1.0 + 0.0062 * s;
  float sn = log(big) / 0.0062 / 20.0, tn = 0.0, i = floor(sn) - 2.0, b = 0.0, tip = 0.0, h = 0.0;
  for (int k = 0; k < 5; k++) { float o = 40.0 + 0.5 * mod(i, 2.0), j; tn = (t - 180.0) / (16.0 + 2.0 * i); j = floor(tn + o); h = bh(vec2(i, j) + 3.7); b = (fract(tn + o) - 0.5) * 2.0 + (h - 0.5) * 0.35; tip = i + 1.0 + 1.3 * (1.0 - pow(min(1.0, abs(b)), 1.9)) + (h - 0.5) * 1.1; if (sn < tip) break; i += 1.0; }
  float h2 = bh(vec2(h, 5.0)), h3 = bh(vec2(h, 9.0)), g = 2.9 * pow(abs(b), 1.3) * 20.0 / 10.5, w = fwidth(q.x) + fwidth(q.y) + 0.7;
  float fray = 1.8 * (bn(vec2(b * 7.0 + h * 40.0, sn * 1.5)) - 0.5) + 1.6 * grain, a = (tip - sn) * 20.0 * big / sqrt(1.0 + g * g) + fray;   // px from the feather's edge, brushy
  float lie = q.y - bandLow(q.x), flank = smoothstep(-3.0, 5.0, lie + 6.0 * wob.x) * smoothstep(600.0, 640.0, q.x), plain = smoothstep(200.0, 320.0, s) * (1.0 - flank);
  vec3 dark = mix(vec3(0.036, 0.022, 0.015), vec3(0.105, 0.063, 0.042), h2) * (1.0 + 0.3 * grain), buff = mix(vec3(0.60, 0.40, 0.24), vec3(0.84, 0.63, 0.43), h3) * (0.9 + 0.35 * grain);
  float e = mix(mix(2.2, 6.4, h2), mix(4.6, 9.0, h2), flank) * mix(1.0, 0.55, plain) * (0.55 + 0.9 * bn(vec2(b * 1.6 + h * 30.0, h * 7.0)));       // the edge: thin, thicker on one side, broken here and there
  float edge = (1.0 - smoothstep(e - 0.4 * w, e + 2.4 + w, a)) * (0.55 + 0.45 * h3) * mix(0.25, 1.0, smoothstep(-0.9, 0.5, h3 > 0.35 ? b : -b));
  float c1 = 9.0 + 5.0 * h, v = (1.0 - smoothstep(0.6 + 2.0 * h3, 3.0 + 2.6 * h3 + w, abs(a - c1 - 2.0 * fray))) * smoothstep(0.2, 0.6, bn(vec2(b * 2.0 + h * 17.0, 3.0 * h + sn))) * step(0.18, h2) * smoothstep(70.0, 115.0, s) * (1.0 - plain) * smoothstep(1.0, 0.6, abs(b));   // the V inside
  float heart = smoothstep(c1 + 1.0, c1 + 3.0 + w, a) * (1.0 - smoothstep(0.16 + 0.2 * h2, 0.34 + 0.2 * h2, abs(b + 0.2 * (h - 0.5)))), shoe = smoothstep(e, e + 1.5 + w, a) * (1.0 - smoothstep(c1 - 2.0, c1 + 1.0 + w, a));
  vec3 up = mix(mix(dark, buff * 0.85, v * 0.85), buff, edge), low = mix(buff * mix(0.8, 1.05, h2), dark * 1.15, (h > 0.42 ? smoothstep(e, e + 1.8 + w, a) : max(shoe, 0.35 * smoothstep(c1, c1 + 5.0, a))) * (0.86 + 0.14 * h3));
  float shade = 1.0 - 0.45 * smoothstep(-1.0, 1.5, lie) * smoothstep(14.0, 2.0, lie) * smoothstep(640.0, 670.0, q.x) * smoothstep(860.0, 820.0, q.x);   // the folded wing throws a shade on the flank
  return mix(up, low, flank) * mix(1.0, 0.84, smoothstep(8.0, 26.0, a) * (1.0 - flank)) * shade;
}`;
