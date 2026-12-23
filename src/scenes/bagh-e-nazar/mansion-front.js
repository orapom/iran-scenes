// The front of the mansion of 1891 as measured on the print (kitlv-81838 at 3840 pixels, origin the door's middle; NOTES.md): what lies how deep in the
// wall, the two arches, the windows, the small holes, the spouts; and its plaster: pale, blotched, streaked under the eave and the spouts, patched, worn
// and damp at the foot.
import { shared, matt } from './context.js';
import { Mould } from './geom.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-plaster', name: { fa: 'گچ نمای کوشک', en: 'Plaster of the mansion' }, kind: 'material', place: 'bagh-e-nazar', made: 'code',
  size: { w: 17.2, d: 0.1, h: 8.05 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansions-front-solved-23-dec-2026-kitlv-81838-at-3840-px'], budget: { tris: 2 },
};
export const EAVE = 8.02;
// from the picture to the wall: 5439 px is the lens, 49 m the distance, the wall turned 5 degrees from the picture's plane, the camera 0.6 degrees out of level
export const S = (px) => { const d = px - 1916; return d * 49 / (5418 - 0.0872 * d); };
export const Y = (px, py) => { const s = S(px); return (2597 + 0.011 * (px - 1916) - py) * (49 + 0.0872 * s) / 5439; };
export const W0 = S(938), W1 = S(2828);
// the eight windows seen: left, right, top, foot in the picture; the second and the last are partly behind palms
const SEEN = [[1053, 1175, 1888, 2094], [1230, 1348, 1894, 2098], [1495, 1620, 1900, 2103], [1722, 1832, 1905, 2107], [1871, 1977, 1908, 2111], [2015, 2123, 1911, 2114], [2220, 2330, 1912, 2114], [2490, 2608, 1918, 2120]];
export const BAYS = SEEN.map(([a, b, t, f], i) => ({ s0: S(a), s1: S(b), y0: Y((a + b) / 2, f), y1: Y((a + b) / 2, t), open: i > 5 }));
const rect = (a, b, t, f, d, c, more) => ({ s0: S(a), s1: S(b), y0: Y((a + b) / 2, f), y1: Y((a + b) / 2, t), d, c, ...more }), DEEP = { dark: true }, D = '#1a140e';
export const FRONT = [
  // shallow bays from under the eave to the sills; over each window a sunk blank panel; the three in the middle in one frame
  ...SEEN.flatMap(([a, b, t, f], i) => [rect(a - 4, b + 4, t - 172, f + 2, 0.06, '#e2d9c6'), rect(a, b, t - 105, t - 5, 0.14, '#d5ccb8'), rect(a, b, t, f, 0.95, D, DEEP)]),
  // the ledges under the windows
  rect(1716, 2128, 2128, 2160, -0.06, '#ddd3bd'), rect(2480, 2700, 2150, 2172, -0.05, '#dbd1ba'), rect(1486, 1626, 2110, 2128, -0.03, '#dbd1ba'),
  // stacked openings either side of the arch, a pale beam between the upper and the lower
  rect(1505, 1622, 2155, 2290, 1.1, D, DEEP), rect(1505, 1622, 2325, 2562, 1.1, D, DEEP), rect(2222, 2330, 2168, 2300, 1.1, D, DEEP), rect(2222, 2330, 2330, 2566, 1.1, D, DEEP), rect(1050, 1170, 2360, 2480, 0.7, D, DEEP),
  // the frame about the great arch, the arch's field, the door in it; the arched bay at the right
  { s0: -1.86, s1: 1.86, y0: -0.3, y1: 3.93, d: 0.05, c: '#e4dbc8' }, { s0: -1.82, s1: 1.82, y0: -0.3, y1: 3.93, d: 0.24, c: '#ded5c1' }, { s0: -0.5, s1: 0.45, y0: 0.32, y1: 2.2, d: 1.3, c: D, dark: true },
  { s0: 5.83, s1: 7.33, y0: -0.3, y1: 3.75, d: 1.6, c: D, dark: true },
];
// the pointed heads: [half width, height] from the springing up
export const ARCHES = [
  { c: 0, d: 0.24, top: 3.93, half: [[1.82, 1.15], [1.79, 1.55], [1.72, 1.9], [1.62, 2.18], [1.47, 2.45], [1.27, 2.71], [1.02, 2.97], [0.74, 3.23], [0.42, 3.46], [0.18, 3.6], [0, 3.69]] },
  { c: 6.58, d: 1.6, top: 3.75, half: [[0.75, 2.3], [0.73, 2.55], [0.66, 2.8], [0.54, 3.02], [0.36, 3.24], [0.17, 3.42], [0, 3.52]] },
];
export const HOLES = [[S(990), Y(990, 2092), 0.12, 0.23], [S(1410), Y(1410, 2106), 0.12, 0.2], [S(1675), Y(1675, 2110), 0.12, 0.2], [S(1920), Y(1920, 2233), 0.12, 0.19], [S(2085), Y(2085, 2247), 0.05, 0.09], [S(2430), Y(2430, 2128), 0.1, 0.17], [S(1908), Y(1908, 1764), 0.06, 0.12]];
// where the roof's water runs off: place, how far the spout stands out, half its width
export const SPOUTS = [[S(1200), 0.14, 0.09], [S(1685), 0.42, 0.13], [S(2446), 0.34, 0.12]];
export function plaster(Sh) {
  const run = SPOUTS.map(([s, l]) => `run += ${(0.5 + l).toFixed(2)} * exp(-pow((vUv2.x - ${s.toFixed(2)} + 0.12 * sin(vUv2.y * 1.3)) / (0.2 + 0.05 * (${EAVE.toFixed(2)} - vUv2.y)), 2.0)) * smoothstep(1.0, ${EAVE.toFixed(2)}, vUv2.y);`).join(' ');
  return matt(Sh, 'mansion', { grain: 0.1, size: 4, map: `if (vUv2.y > -5.0 && vUv2.y < 12.0) {
    vec2 q = vUv2; vec4 a = texture2D(uNoise, q * 0.045), b = texture2D(uNoise, q * 0.21 + 0.3), c = texture2D(uNoise, q * 1.3), s = texture2D(uNoise, vec2(q.x * 0.7, q.y * 0.045));
    // the cheeks of openings lie across the front: their own depth, not the front's length, or the texture is drawn out in streaks
    { vec3 fn = normalize(cross(dFdx(vWp), dFdy(vWp))); float c0 = cos(0.14), s0 = sin(0.14); vec2 fr = vec2(fn.x * c0 - fn.z * s0, fn.x * s0 + fn.z * c0), at = vec2(vWp.x * c0 - vWp.z * s0, vWp.x * s0 + vWp.z * c0); if (abs(fr.y) < 0.7) { q = abs(fn.y) > 0.7 ? at : vec2(at.y, vWp.y); a = texture2D(uNoise, q * 0.045); b = texture2D(uNoise, q * 0.21 + 0.3); c = texture2D(uNoise, q * 1.3); s = texture2D(uNoise, vec2(q.x * 0.7, q.y * 0.045)); } }
    float run = 0.0; ${run}
    vec3 k = diffuseColor.rgb; k *= 0.9 + 0.22 * a.r + 0.16 * (b.g - 0.5) + 0.1 * (c.g - 0.5);
    k = mix(k, vec3(0.86, 0.83, 0.75), 0.35 * smoothstep(0.55, 0.62, b.r + (c.r - 0.5) * 0.2));                              // later coats, paler, in patches
    k = mix(k, vec3(0.33, 0.285, 0.215), 0.5 * smoothstep(0.5, 0.78, s.r) * smoothstep(5.8, 8.0, q.y));                      // dirt running from the eave
    k = mix(k, vec3(0.30, 0.26, 0.2), min(0.62, run * (0.35 + 0.9 * s.g) * 0.75));
    float foot = smoothstep(1.35, 0.15, q.y + (b.b - 0.5) * 1.5 + (c.r - 0.5) * 0.4); k = mix(k, vec3(0.43, 0.35, 0.25) * (0.8 + 0.4 * c.g), 0.75 * foot);   // damp and worn to the clay
    float gone = smoothstep(0.70, 0.73, b.a * 0.5 + a.g * 0.42 + 0.14 * foot + (c.b - 0.5) * 0.1); k = mix(k, vec3(0.55, 0.46, 0.34) * (0.8 + 0.4 * c.r), 0.6 * gone);   // plaster fallen
    float cr = abs(texture2D(uNoise, q * vec2(0.31, 0.17) + 0.6).r - 0.5) ; k *= 1.0 - 0.32 * smoothstep(0.007, 0.0, cr) * step(0.52, a.b);                  // a few cracks
    diffuseColor.rgb = k; }` });
}
// a piece of the wall, for the parts viewer
export function build(ctx) { const m = new Mould(); m.quad([4, 0, 0], [-4, 0, 0], [-4, 8, 0], [4, 8, 0], '#d9cfb8', [[-4, 0], [4, 0], [4, 8], [-4, 8]]); const p = plaster(shared(ctx)); p.side = 2; return m.mesh(p); }
