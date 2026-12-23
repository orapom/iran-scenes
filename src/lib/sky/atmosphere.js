// The air's colours through the day, from the sun's height: the sky (zenith, middle, horizon, which scenes read as
// col.sky1/2/3), the glow on the sun's side of the horizon at dawn and dusk, the Earth's shadow and the pink Belt of
// Venus opposite it, the light on the land, and the overall exposure. Noon and deep night give back exactly the
// engine's two palettes (src/engine.js PALETTES), so a scene looks as it was made at its two ends and passes smoothly
// through night, blue hour, dawn, golden hour, noon, sunset and dusk in between.
import { Color, ShaderMaterial, BackSide, Vector3, MathUtils } from 'three';

const C = (h) => new Color(h);
// [sun altitude°, zenith, middle, horizon]
const SKY = [
  [-90, '#05080f', '#0b1424', '#13233a'],
  [-17, '#05080f', '#0b1424', '#13233a'],
  [-13, '#070c1a', '#0f1a30', '#1a2a44'],
  [-10, '#0b1529', '#152643', '#26365a'],
  [-7, '#152645', '#273c69', '#4a5684'],
  [-4.5, '#25406f', '#4b6093', '#9a8098'],
  [-2, '#3a5888', '#7085ab', '#d49a86'],
  [0, '#48689c', '#8c9cba', '#eab08a'],
  [2.5, '#5a80b6', '#a0b2cb', '#eec8a2'],
  [6, '#6290c8', '#a6bfd9', '#e8d8c2'],
  [12, '#6396d1', '#a4c3e3', '#e0e3e2'],
  [22, '#5f93d3', '#9fc1e6', '#dbe6ee'],
  [90, '#5f93d3', '#9fc1e6', '#dbe6ee'],
].map(([a, ...c]) => [a, ...c.map(C)]);
// the sky on the sun's own side while it is low: [alt, middle, horizon, how much]. Between the gold at the horizon and the blue above
// it real air goes through straw and pale grey, never pink or violet (blending the two colours alone gave salmon and lilac). Hues
// measured in ten dated photos of Iranian skies with the sun 0-5 degrees up, see README.md; away from the sun the table above stands.
const SUNWARD = [[-9, '#5a5868', '#b08468', 0], [-5, '#86808a', '#cf9668', 0.45], [-2, '#b1a9a0', '#e6a86b', 0.85], [0, '#ccc4ad', '#f2bd7c', 1], [3, '#d2d3ca', '#f4d2a2', 1],
  [6, '#c2cfd8', '#eeddc0', 0.8], [10, '#b0c9e2', '#e8e4d8', 0.35], [15, '#a2c2e4', '#dfe4e6', 0], [90, '#a2c2e4', '#dfe4e6', 0]].map(([a, m, h, k]) => [a, C(m), C(h), k]);
// the glow on the sun's side of the horizon: [alt, colour, strength, width (rad of elevation)]
const GLOW = [[-14, '#2a2440', 0, 0.1], [-10, '#3c2c4a', 0.12, 0.12], [-6, '#a85a44', 0.3, 0.14], [-3, '#ee7e3c', 0.5, 0.16],
  [0, '#ffa04c', 0.6, 0.18], [3, '#ffc070', 0.45, 0.2], [8, '#ffd8a0', 0.22, 0.24], [18, '#fff0d8', 0.08, 0.3], [90, '#fff4e4', 0.05, 0.3]].map(([a, c, s, w]) => [a, C(c), s, w]);
// the light on the land, a multiplier for every lit material: warm low sun, cool blue hour, neutral by day and night
const GRADE = [[-90, '#ffffff'], [-12, '#ffffff'], [-7, '#c4cce8'], [-4, '#c6c8de'], [-1.5, '#d6c8d0'], [0.5, '#ecd2bc'], [3, '#fcd8b4'], [7, '#ffe4c8'], [14, '#fff4e6'], [24, '#ffffff'], [90, '#ffffff']].map(([a, c]) => [a, C(c)]);
// the sun's own colour (disc and light), by its height
const SUN = [[-2, '#ff5a20'], [0, '#ff7a34'], [2, '#ffa25a'], [5, '#ffc88a'], [10, '#ffe2b8'], [20, '#fff1d6'], [40, '#fff6e6'], [90, '#fff8ea']].map(([a, c]) => [a, C(c)]);

function interp(table, a, out, idx = 1) {
  if (a <= table[0][0]) return out.copy(table[0][idx]);
  for (let i = 1; i < table.length; i++) if (a <= table[i][0]) {
    const p = table[i - 1], q = table[i], k = (a - p[0]) / (q[0] - p[0]);
    return out.copy(p[idx]).lerp(q[idx], k);
  }
  return out.copy(table[table.length - 1][idx]);
}
function interpN(table, a, idx) {
  if (a <= table[0][0]) return table[0][idx];
  for (let i = 1; i < table.length; i++) if (a <= table[i][0]) { const p = table[i - 1], q = table[i], k = (a - p[0]) / (q[0] - p[0]); return p[idx] + (q[idx] - p[idx]) * k; }
  return table[table.length - 1][idx];
}
const smooth = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// `night` for the scenes: 0 with the sun 3° up, 1 at 9° below (deep in nautical twilight)
export const nightOf = (sunAlt) => smooth(3, -9, sunAlt);

// moonlight 0..1: how much a moon of this phase at this height lights the land (0 under the horizon, new moon)
export const moonlight = (moon) => moon.alt < -1 ? 0 : Math.pow(moon.illum, 1.5) * smooth(-1, 25, moon.alt);

// Everything colour, for one sun and moon (as from astro.bodies). haze: { tint: Color, k: 0..1 } from the clouds.
// keep: a scene that keeps its own hand-made look (the desert): the sky stays the engine's deep navy on any night (only a
// moonless one a touch darker), the haze does not grey it.
export function airColors(sun, moon, out, haze, keep = false) {
  const a = sun.alt;
  interp(SKY, a, out.sky1, 1); interp(SKY, a, out.sky2, 2); interp(SKY, a, out.sky3, 3);
  // a moonlit night is a little bluer and brighter; a moonless one darker
  const ml = moonlight(moon), n = nightOf(a);
  if (keep && haze) haze = { tint: haze.tint, k: haze.k * 0.35 };
  if (n > 0) { const k = keep ? MathUtils.lerp(0.9, 1, ml) : n * (0.82 + 0.42 * ml); out.sky1.multiplyScalar(MathUtils.lerp(1, k, n)); out.sky2.multiplyScalar(MathUtils.lerp(1, k, n)); out.sky3.multiplyScalar(MathUtils.lerp(1, k * 1.04, n)); }
  // haze and dust pale the sky toward their colour, most at the horizon
  if (haze && haze.k > 0) {
    const hk = haze.k * (1 - 0.6 * n);
    out.sky3.lerp(out.tmp.copy(haze.tint).multiplyScalar(MathUtils.lerp(1, 0.12, n)), 0.75 * hk);
    out.sky2.lerp(out.tmp.copy(haze.tint).multiplyScalar(MathUtils.lerp(0.95, 0.1, n)), 0.55 * hk);
    out.sky1.lerp(out.tmp.copy(haze.tint).multiplyScalar(MathUtils.lerp(0.85, 0.06, n)), 0.28 * hk);
  }
  interp(SUNWARD, a, out.sun2, 1); interp(SUNWARD, a, out.sun3, 2); out.sunK = interpN(SUNWARD, a, 3);
  if (haze && haze.k > 0) { out.sun2.lerp(out.tmp.copy(haze.tint).multiplyScalar(0.9), 0.3 * haze.k * (1 - n)); out.sun3.lerp(haze.tint, 0.2 * haze.k * (1 - n)); }
  interp(GLOW, a, out.glow, 1); out.glowK = interpN(GLOW, a, 2) * (haze ? 1 + 0.5 * haze.k : 1); out.glowW = interpN(GLOW, a, 3);
  interp(GRADE, a, out.grade, 1);
  if (n > 0) out.grade.multiplyScalar(MathUtils.lerp(1, keep ? 0.9 + 0.1 * ml : 0.78 + 0.22 * ml, n));
  interp(SUN, a, out.sun, 1);
  // the Earth's shadow rising in the east after sunset, the pink Belt of Venus above it (strongest with the sun 1-4° down)
  out.belt = smooth(2.5, -1, a) * smooth(-8, -3, a);
  out.night = n; out.moonlight = ml;
  // exposure: a touch lower through twilight and on a moonless night (a scene's own night look is for moonlight)
  out.exposure = 1 - 0.05 * smooth(2, -4, a) * (1 - smooth(-6, -12, a)) - (keep ? 0.05 : 0.1) * n * (1 - ml);
  return out;
}
export const newAir = () => ({ sky1: new Color(), sky2: new Color(), sky3: new Color(), glow: new Color(), grade: new Color(), sun: new Color(), tmp: new Color(), sun2: new Color(), sun3: new Color(), sunK: 0, glowK: 0, glowW: 0.2, belt: 0, night: 0, moonlight: 0, exposure: 1 });

// The sky dome's material: the engine's gradient (same shape, so noon matches), the sun's aureole, the dawn/dusk glow on
// its side of the horizon, the Belt of Venus opposite, the moon's glow, and haze at the horizon.
export function skyMaterial(air) {
  const U = {
    top: { value: air.sky1 }, mid: { value: air.sky2 }, bot: { value: air.sky3 }, glow: { value: air.glow }, glowK: { value: 0 }, glowW: { value: 0.2 },
    sunDir: { value: new Vector3(0, 1, 0) }, sunCol: { value: air.sun }, sunUp: { value: 1 }, moonDir: { value: new Vector3(0, 1, 0) }, moonK: { value: 0 },
    sun2: { value: air.sun2 }, sun3: { value: air.sun3 }, sunK: { value: 0 },
    belt: { value: 0 }, night: { value: 0 }, lens: { value: 1 }, hazeK: { value: 0 }, city: { value: 0 }, cityCol: { value: new Color('#25221e') }, keep: { value: 0 }, keepGlow: { value: new Color(1, 1, 1) },
  };
  const m = new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 top, mid, bot, sun2, sun3, glow, sunDir, sunCol, moonDir; uniform float sunK, glowK, glowW, sunUp, moonK, belt, night, lens, hazeK, keep, city; uniform vec3 keepGlow, cityCol; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float e = asin(clamp(d.y, -1.0, 1.0));
        float t = clamp(1.0 - (e + 0.02) / 0.42, 0.0, 1.0);
        float ee = max(e, 0.0);
        // toward the sun along the horizon (azimuth only), and straight at it
        vec2 dh = normalize(d.xz + 1e-5), sh = normalize(sunDir.xz + 1e-5);
        float az = 0.5 + 0.5 * dot(dh, sh);
        // a low sun: the sky on its side goes from gold through straw to pale blue
        float sk = sunK * pow(az, 4.0); vec3 md = mix(mid, sun2, sk), bt = mix(bot, sun3, sk);
        vec3 c = t < 0.55 ? mix(top, md, t / 0.55) : mix(md, bt, (t - 0.55) / 0.45);
        float cs = clamp(dot(d, sunDir), -1.0, 1.0);
        float hz = exp(-ee / glowW);
        c = mix(c, glow, clamp(glowK * pow(az, 2.2) * hz * 1.3, 0.0, 0.85));
        // the aureole: a bright, soft halo around the sun, tighter and stronger in hazy air
        float ang = acos(cs) / lens;
        c += sunCol * sunUp * (0.22 * exp(-ang * 7.0) + 0.06 * exp(-ang * 2.2)) * (1.0 + hazeK) * (1.0 - keep);
        // a scene's own look (keep): the engine's old wide, pale glow around the sun instead, mixed in, not added
        float gk = 1.0 - smoothstep(0.0, 0.75 * lens, acos(cs));
        c = mix(c, keepGlow, keep * sunUp * 0.3 * gk * gk * gk);
        // the Earth's shadow (a grey-blue band right on the horizon) and the pink Belt of Venus above it, opposite the sun
        float anti = pow(1.0 - az, 2.0);
        c = mix(c, vec3(0.86, 0.6, 0.66), belt * anti * 0.35 * smoothstep(0.015, 0.06, ee) * exp(-ee / 0.16));
        c = mix(c, vec3(0.3, 0.36, 0.52), belt * anti * 0.5 * (1.0 - smoothstep(0.0, 0.05, ee)));
        // moonlit air around the moon
        float am = acos(clamp(dot(d, moonDir), -1.0, 1.0)) / lens;
        c += vec3(0.55, 0.62, 0.8) * moonK * (0.05 * exp(-am * 9.0) + 0.02 * exp(-am * 2.5)) * (1.0 - keep);
        float gm = 1.0 - smoothstep(0.0, 0.75 * lens, am * lens);
        c = mix(c, keepGlow * vec3(0.55, 0.66, 0.9), keep * moonK * 0.05 * gm * gm * gm);
        // haze: a pale band thickening right at the horizon
        c = mix(c, bot, hazeK * 0.5 * exp(-ee / 0.08));
        // city lights at night: a faint glow hugging the roofs, gone a hand's breadth up
        c += cityCol * city * (exp(-ee / 0.05) + 0.3 * exp(-ee / 0.22));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  return m;
}
