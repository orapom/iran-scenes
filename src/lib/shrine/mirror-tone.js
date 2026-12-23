// How a drawn sheet reads in mirror glass: its tones pulled apart (dark cames, pale slips) while the wall as a whole stays as bright as it was.
// A plain power of the sheet's colour darkens it, and by another amount at every distance, because the far mip levels are already averaged: a
// hall's vaults went nearly black that way. Here the loss is worked out from the picture itself, level by level, and given back.
//   toneGains(texture, p) -> { mean, gains, flash }     mean: the sheet's mean luminance (linear); gains[n]: what mip level n must be multiplied by
//   TONE_CAP: no slip gets more than this many times its own drawn tone (before the gain)
export const TONE_CAP = 2.4, LEVELS = 12, ROOM_GAIN = 1.1;   // ROOM_GAIN: the drawn hall against the blurred `room` environment, so that `mirrors` keeps the mean
const LIN = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const KEPT = new WeakMap();

// the picture's luminance, linear, at most 1024 a side; null when it cannot be read
function luminance(t) {
  const im = t.image; if (!im) return null; let W = im.width, H = im.height, d = im.data; if (!W || !H) return null;
  if (!d) { try { let c = im; if (!im.getContext || !(d = im.getContext('2d'))) { c = document.createElement('canvas'); c.width = W; c.height = H; d = c.getContext('2d'); d.drawImage(im, 0, 0); } d = d.getImageData(0, 0, W, H).data; } catch { return null; } }
  if (d.length !== W * H * 4 || d.BYTES_PER_ELEMENT !== 1) return null;
  const srgb = t.colorSpace === 'srgb', L = new Float32Array(W * H); for (let i = 0, j = 0; i < L.length; i++, j += 4) L[i] = srgb ? 0.2126 * LIN[d[j]] + 0.7152 * LIN[d[j + 1]] + 0.0722 * LIN[d[j + 2]] : (0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]) / 255;
  return { L, W, H };
}
export function toneGains(t, p) {
  const key = t.source ?? t; let K = KEPT.get(key); if (!K) KEPT.set(key, K = new Map()); if (K.has(p)) return K.get(p);
  let S = luminance(t), out = null;
  if (S) {
    const flash = flashGains(S);
    let mean = 0; for (const v of S.L) mean += v; mean = Math.max(mean / S.L.length, 1e-4); const gains = [];
    for (let n = 0; n < LEVELS; n++) {
      const { L, W, H } = S, st = Math.max(1, Math.floor(Math.sqrt(L.length / 40000))); let a = 0, b = 0;   // (about 40 000 places are enough for the mean of a level)
      for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) { const v = L[y * W + x]; a += v; b += v * Math.min((v / mean) ** (p - 1), TONE_CAP); }
      gains.push(b > 0 ? a / b : 1);
      if (W > 1 || H > 1) { const w = Math.max(1, W >> 1), h = Math.max(1, H >> 1), sx = W > 1 ? 1 : 0, sy = H > 1 ? W : 0, D = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (sy ? 2 * y : y) * W + (sx ? 2 * x : x); D[y * w + x] = (L[i] + L[i + sx] + L[i + sy] + L[i + sx + sy]) / 4; } S = { L: D, W: w, H: h }; }
    }
    out = { mean, gains, flash };
  }
  K.set(p, out); return out;
}
// `pieces`: lines between the panes and dark cames never flash. What is lost is given to the panes: the share of such places seen from each distance
// (dark, or another tone a step of 2^n texels away), as a factor for the flashes, at most three times
function flashGains({ L, W, H }) {
  const out = []; for (let n = 0; n < LEVELS; n++) { const d = Math.max(1, Math.round(1.6 * 2 ** n)), st = Math.max(1, Math.floor(Math.sqrt(L.length / 20000))); let a = 0, all = 0;
    for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) { const v = L[y * W + x], same = (i, j) => Math.abs(L[(((y + j) % H + H) % H) * W + ((x + i) % W + W) % W] - v) < 1e-4; all++; if (v > 0.06 && same(d, d) && same(-d, -d) && same(d, -d) && same(-d, d)) a++; } out.push(Math.min(3, all / Math.max(a, 1))); }
  return out;
}
// tones of figures drawn in the shader, by the share of the wall each takes: raised to the power p, the mean as it was
export function raise(tones, shares, p) {
  const m = tones.reduce((s, t, i) => s + t * shares[i], 0) / shares.reduce((a, b) => a + b, 0), f = tones.map((t) => (t / m) ** (p - 1)), q = tones.reduce((s, t, i) => s + t * f[i] * shares[i], 0), g = tones.reduce((s, t, i) => s + t * shares[i], 0) / q;
  return f.map((v) => v * g);
}
// what evening the panes out would add or take from their mean, given back: tone(z) for z = 0..1 drawn at random, against the same with z pulled toward 0.5
export function evenGain(tone, calm, n = 64) { let a = 0, b = 0; for (let i = 0; i < n; i++) { const z = (i + 0.5) / n; a += tone(z); b += tone(z + (0.5 - z) * calm); } return a / b; }

// GLSL after <map_fragment>: `sampledDiffuseColor` is the sheet's own colour there
export const TONE_HEAD = `uniform float mtMean; uniform float mtG[${LEVELS}], mtF[${LEVELS}];
        float mtLevel(vec2 uv, vec2 size) { vec2 a = dFdx(uv) * size, b = dFdy(uv) * size; float x = dot(a, a), y = dot(b, b); return 0.5 * log2(max(max(max(x, y) / 64.0, min(x, y)), 1.0)); }`;
export const toneGlsl = (p) => `
        #ifdef USE_MAP
        { float lv = min(mtLevel(vMapUv, vec2(textureSize(map, 0))), ${LEVELS - 1}.0), g = 0.0; int l0 = int(lv); g = mix(mtG[l0], mtG[min(l0 + 1, ${LEVELS - 1})], fract(lv));
          float lm = dot(sampledDiffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb *= min(pow(max(lm, 1e-4) / mtMean, ${(p - 1).toFixed(3)}), ${TONE_CAP.toFixed(2)}) * g; }
        #endif
`;
// the drawn pieces as panes: each piece of the sheet that has one flat tone leans and flashes as one, instead of a random grain laid over the drawing
export const pieceGlsl = (k) => `float mPc = 1.0;
            #ifdef USE_MAP
            { vec2 ts = vec2(textureSize(map, 0)); vec3 pc = textureLod(map, vMapUv, 0.0).rgb;   // (the drawing itself, not a smaller level: those round a flat tone up or down)
              pc = floor(mix(pc * 12.92, 1.055 * pow(max(pc, vec3(1e-5)), vec3(0.4166667)) - 0.055, step(0.0031308, pc)) * 255.0 + 0.5);
              vec3 pi_ = vec3(dot(pc, vec3(1.0, 1.7, 2.3)), pc.g + 0.5, dot(floor(vMapUv), vec2(3.0, 7.0))); vec3 ph = fract(sin(vec3(dot(pi_, vec3(12.99, 78.23, 3.71)), dot(pi_, vec3(39.35, 11.13, 7.13)), dot(pi_, vec3(73.1, 27.9, 1.93)))) * 437.5855);
              float fl = min(mtLevel(vMapUv, ts), ${LEVELS - 1}.0), pk = ${k.toFixed(2)} * (1.0 - smoothstep(1.4, 2.8, fl));
              vec3 pb = textureLod(map, vMapUv, fl + 1.3).rgb, p0 = textureLod(map, vMapUv, 0.0).rgb; vec2 da = max(abs(dFdx(vMapUv)) + abs(dFdy(vMapUv)), 1.2 / ts) * 0.8, db = vec2(da.x, -da.y);
              float pn = max(max(dot(abs(textureLod(map, vMapUv + da, 0.0).rgb - p0), vec3(1.0)), dot(abs(textureLod(map, vMapUv - da, 0.0).rgb - p0), vec3(1.0))), max(dot(abs(textureLod(map, vMapUv + db, 0.0).rgb - p0), vec3(1.0)), dot(abs(textureLod(map, vMapUv - db, 0.0).rgb - p0), vec3(1.0))));
              float pe = max(step(0.004, pn), smoothstep(0.03, 0.3, dot(abs(pb - p0), vec3(1.0)) / (dot(p0, vec3(1.0)) + 0.02)));   // on the lines between the pieces, and softly up to them: a steady middle tone, no flash
              mPk = pk; mFac = mix(mFac, mix(ph, vec3(0.5), pe), pk); int f0 = int(fl);
              mPc = mix(1.0, (1.0 - pe) * smoothstep(55.0, 75.0, max(pc.r, max(pc.g, pc.b))) * mix(mtF[f0], mtF[min(f0 + 1, ${LEVELS - 1})], fract(fl)), pk); }
            #endif
`;
// the ground edges of the glass: beside a dark came the edge that looks toward the light is bright, the other dim; it turns round as one walks
export const edgeGlsl = (k) => `
        #ifdef USE_MAP
        { vec2 ts = vec2(textureSize(map, 0)), e = 1.6 / ts; vec3 w3 = vec3(0.3333); float el = 1.0 - smoothstep(0.3, 1.8, mtLevel(vMapUv, ts));
          if (el > 0.0) { vec2 gr = vec2(dot(texture2D(map, vMapUv + vec2(e.x, 0.0)).rgb - texture2D(map, vMapUv - vec2(e.x, 0.0)).rgb, w3), dot(texture2D(map, vMapUv + vec2(0.0, e.y)).rgb - texture2D(map, vMapUv - vec2(0.0, e.y)).rgb, w3));
            vec3 ev = normalize(cameraPosition - vWp); vec2 ed = normalize(vec2(0.45 + ev.x * 1.5 + ev.z, 0.8 + ev.y)); diffuseColor.rgb *= 1.0 + ${k.toFixed(2)} * el * clamp(-dot(gr, ed) * 2.2, -0.75, 1.6); } }
        #endif
`;
// every piece a plane mirror, a little wavy as blown glass is: what it shows is the drawn hall of mirror-cut.js, sharp, and it changes piece by piece as one walks
export const mirrorsGlsl = (k, tilt) => `
        { vec3 mN = normalize(vWn), mV = normalize(vWp - cameraPosition); if (dot(mN, mV) > 0.0) mN = -mN; vec3 ml = (mFac - 0.5) * ${tilt.toFixed(3)} * (0.75 + 0.25 * mPk) + 0.022 * sin(vWp.yzx * 23.0 + mFac * 40.0); vec3 mr = reflect(mV, normalize(mN + ml - dot(ml, mN) * mN));
          vec3 mL_ = cmRoom(normalize(mr * 6.0 + (vWp - cameraPosition) * 0.7)) * ${ROOM_GAIN.toFixed(3)}; outgoingLight = mix(outgoingLight, (diffuseColor.rgb * mL_ + vec3(1.0, 0.97, 0.9) * mGlint * 0.5 * (1.0 - mPk)) * envMapIntensity, ${k.toFixed(2)}); }`;
