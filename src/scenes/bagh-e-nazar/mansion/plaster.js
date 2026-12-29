// The mansion's gypsum plaster: outside pale, blotched, streaked under eave and spouts, patched, damp at the foot; inside white, or brown with the smoke of lamps and
// fires. Close to, the marks of the trowel, pits and hairline cracks, drawn in code. How much sky and lamplight reaches each spot is told by the sheet (wall.js).
import { shared, matt } from '../context.js';
import { cv, done } from '../tex.js';
import { rng } from '../../../tex.js';
import { BAYS, SPOUTS, EAVE } from '../mansion-front.js';
import { mudRoof } from './mud-roof.js';
import { Sheet, lineOf, pointed, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-gypsum', name: { fa: 'گچ کوشک، بیرون و درون', en: 'Gypsum of the mansion, outside and in' }, kind: 'material', place: 'bagh-e-nazar', made: 'code',
  size: { w: 2.4, d: 0.01, h: 2.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansions-front-solved-23-dec-2026-kitlv-81838-at-3840-px'], budget: { tris: 2000 },
};
// 2.4 m by 2.4 m of trowelled surface as relief: broad overlapping strokes, each a shallow arc with a raised lip, pits, fine cracks
let relief = null;
export function trowel() {
  if (relief) return relief; const N = 1024, [c, g] = cv(N, N, '#808080'), r = rng(1737), wrap = (x, y, R, f) => { for (const a of [0, N, -N]) for (const b of [0, N, -N]) if (x + a > -R && x + a < N + R && y + b > -R && y + b < N + R) { g.save(); g.translate(x + a, y + b); f(); g.restore(); } };
  for (let i = 0; i < 90; i++) { const x = r() * N, y = r() * N, R = 90 + r() * 170, v = r() < 0.5 ? 0 : 255, a = 0.05 + 0.08 * r(); wrap(x, y, R, () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, `rgba(${v},${v},${v},${a})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); }); }
  for (let i = 0; i < 420; i++) { const x = r() * N, y = r() * N, l = 60 + r() * 130, w = 14 + r() * 26, a = (r() - 0.5) * 1.5 + (r() < 0.3 ? 1.4 : 0), b = (r() - 0.5) * 40, k = 0.05 + 0.1 * r(); wrap(x, y, 160, () => { g.rotate(a); const q = g.createLinearGradient(0, -w / 2, 0, w / 2); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.12, `rgba(255,255,255,${k * 1.6})`); q.addColorStop(0.2, `rgba(0,0,0,${k})`); q.addColorStop(0.85, `rgba(0,0,0,${k * 0.2})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-l / 2, -w / 2); g.quadraticCurveTo(0, -w / 2 + b, l / 2, -w / 2); g.lineTo(l / 2, w / 2); g.quadraticCurveTo(0, w / 2 + b, -l / 2, w / 2); g.fill(); }); }
  for (let i = 0; i < 1500; i++) { const x = r() * N, y = r() * N, R = 0.6 + 2.6 * r() * r(); wrap(x, y, 5, () => { g.fillStyle = `rgba(0,0,0,${0.2 + 0.4 * r()})`; g.beginPath(); g.ellipse(0, 0, R, R * (0.5 + 0.5 * r()), r() * 3, 0, 6.3); g.fill(); }); }
  for (let i = 0; i < 6; i++) { let x = r() * N, y = r() * N, a = r() * 6.3; const P = [[0, 0]]; for (let k = 0; k < 26; k++) { a += (r() - 0.5) * 0.55; P.push([P[k][0] + Math.cos(a) * 11, P[k][1] + Math.sin(a) * 11]); } wrap(x, y, 300, () => { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.1; g.beginPath(); P.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }); }
  relief = done(c, false); relief.repeat.set(1 / 2.4, 1 / 2.4); return relief;
}
export const LIT = { vhead: 'attribute vec2 aL; varying vec2 vL;', vert: 'vL = aL;', head: 'varying vec2 vL; uniform float uIndoor;' };
// the sheet's own light: the sky's share, and at night the lamps of the room
export function lit(m, room = false) {
  // in a room the sky's colours from above and below mean nothing: one warm white from the openings, as an eye used to the dark sees it
  const q = m.onBeforeCompile, sky = room ? 'reflectedLight.indirectDiffuse = diffuseColor.rgb * mix(vec3(1.92, 1.79, 1.58), vec3(0.035, 0.042, 0.06), uNight) * vL.x * uIndoor;' : '{ vec3 a = reflectedLight.indirectDiffuse, w = vec3(0.3, 0.55, 0.15); vec3 g = diffuseColor.rgb * dot(a, w) / max(0.02, dot(diffuseColor.rgb, w)); reflectedLight.indirectDiffuse = mix(a, g * vec3(1.02, 1.0, 0.96), 0.75) * 1.24 * vL.x; }';   // outside most of the ground's yellow and the sky's blue is lost between pale walls
  m.onBeforeCompile = (s, r) => { q(s, r); s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `${sky} totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.60, 0.27) * uLamp * vL.y * 1.2;`); }; return m;
}
export function stuff(S) {
  if (S.kushk) return S.kushk; S.U.uIndoor ||= { value: 1 }; const M = S.kushk = {}, bump = { bumpMap: trowel(), bumpScale: 1.5 };
  const run = SPOUTS.map(([s, l]) => `{ float dn = ${EAVE.toFixed(2)} - vUv2.y, x = abs(vUv2.x - ${s.toFixed(2)} + 0.05 * sin(vUv2.y * 2.1) + 0.1 * (s.r - 0.5)); run += ${(0.75 + l * 0.5).toFixed(2)} * smoothstep(0.10 + 0.05 * dn, 0.02, x) * smoothstep(5.2, 0.4, dn); run += 0.35 * smoothstep(0.55, 0.1, x) * smoothstep(3.0, 0.2, dn); }`).join('\n');
  // under each sill, where rain drips off and the wall stays wet: how far from the sill, how far beside it
  const sills = BAYS.map((w) => `{ float dn = ${w.y0.toFixed(2)} - q.y, x = abs(q.x - ${((w.s0 + w.s1) / 2).toFixed(2)}) - ${((w.s1 - w.s0) / 2).toFixed(2)}; if (dn > -0.05) sill = max(sill, smoothstep(0.16, -0.06, x + 0.05 * (c.r - 0.5)) * smoothstep(1.25, 0.0, dn)); }`).join('\n');
  M.out = lit(matt(S, 'kushk-out', { ...LIT, grain: 0.07, size: 4, lamp: 0.9, map: `{
    vec2 q = vUv2; vec4 a = texture2D(uNoise, q * 0.045), b = texture2D(uNoise, q * 0.21 + 0.3), c = texture2D(uNoise, q * 1.3), e = texture2D(uNoise, q * 5.1), s = texture2D(uNoise, vec2(q.x * 0.7, q.y * 0.045)), f = texture2D(uNoise, vec2(q.x * 2.3, q.y * 0.09 + 0.4));
    float run = 0.0; if (vUv2.x > -20.0) { ${run} }
    float sill = 0.0; if (q.x > -20.0 && q.y > 3.0) { ${sills} }
    vec3 k = diffuseColor.rgb; k *= 1.0 + 0.27 * (a.r - 0.5) + 0.12 * (b.r - 0.5); k *= mix(vec3(1.018, 1.0, 0.965), vec3(1.0, 1.0, 1.0), smoothstep(0.38, 0.62, a.g * 0.6 + b.b * 0.4));   // fields of one to three metres, warm and cool
    k *= 1.0 + 0.07 * (b.g - 0.5) + 0.06 * (c.g - 0.5) + 0.05 * (e.g - 0.5);
    k = mix(k, vec3(0.86, 0.82, 0.73), 0.17 * smoothstep(0.55, 0.61, b.r + (c.r - 0.5) * 0.24));                                     // later coats, paler, in patches with an edge
    k *= mix(vec3(1.0), vec3(0.985, 0.97, 0.945), smoothstep(0.4, 0.7, a.b));                                                       // warm and grey fields
    k = mix(k, vec3(0.30, 0.265, 0.21), 0.09 * smoothstep(0.46, 0.76, s.r * 0.6 + f.r * 0.45) * smoothstep(5.9, 8.0, q.y));         // dirt running from the eave in narrow streaks
    k = mix(k, vec3(0.19, 0.165, 0.13), min(0.7, run * (0.35 + 0.9 * f.g) * 0.72));
    k = mix(k, vec3(0.33, 0.285, 0.215), 0.42 * sill * smoothstep(0.34, 0.66, f.r * 0.7 + s.g * 0.3));      // rain off the sills
    k = mix(k, vec3(0.60, 0.50, 0.36), 0.08 * smoothstep(0.5, 0.7, texture2D(uNoise, q * 0.083 + 0.7).b));                       // earth washed out of the plaster
    float foot = smoothstep(0.95, 0.1, q.y + (b.b - 0.5) * 1.1 + (c.r - 0.5) * 0.35); k = mix(k, vec3(0.36, 0.305, 0.225) * (0.78 + 0.45 * c.g), 0.58 * foot);   // damp, splashed and worn at the foot
    float gone = smoothstep(0.765, 0.78, b.a * 0.5 + a.g * 0.40 - 0.05 + 0.26 * foot + 0.15 * sill + 0.15 * min(1.0, run) + (c.b - 0.5) * 0.14 + (e.r - 0.5) * 0.05); vec2 st = abs(fract(q * vec2(5.2, 6.4) + c.rg * 0.9) - 0.5); k = mix(k, mix(vec3(0.50, 0.43, 0.33), vec3(0.62, 0.57, 0.47), smoothstep(0.42, 0.3, max(st.x, st.y))) * (0.78 + 0.4 * e.r), 0.8 * gone);   // fallen: rubble in gypsum
    float cr = abs(texture2D(uNoise, q * vec2(0.31, 0.17) + 0.6).r - 0.5 + (e.r - 0.5) * 0.012); k *= 1.0 - 0.26 * smoothstep(0.004, 0.0, cr) * smoothstep(0.54, 0.62, a.b);
    if (q.x > -101.0 && q.x < -90.0) {   // the wings' fronts: white to a man's height over mud plaster, its edge ragged, flakes gone below it, a fine shade under the lip
      vec4 p = texture2D(uNoise, q * vec2(0.42, 0.55) + 0.17); float lim = 2.10 + 0.34 * (b.r - 0.5) + 0.40 * (p.r - 0.5) + 0.12 * (c.r - 0.5) + 0.03 * (e.r - 0.5), dn = lim - q.y, fl = smoothstep(0.685, 0.70, p.b * 0.82 + c.b * 0.16 + e.g * 0.04 + 0.16 * smoothstep(0.7, 0.0, dn)), wh = smoothstep(-0.006, 0.006, dn) * (1.0 - fl);
      k *= mix(vec3(0.784, 0.733, 0.605), vec3(1.0), wh) * (1.0 - 0.22 * smoothstep(0.022, 0.0, abs(dn + 0.012))); }
    k *= 1.0 - 0.5 * smoothstep(0.012, 0.003, abs(q.x - 0.33 + 0.02 * sin(q.y * 9.0) + 0.05 * (c.r - 0.5))) * step(7.05, q.y) * step(q.y, 7.9);
    k = mix(vec3(dot(k, vec3(0.35, 0.5, 0.15))), k, 0.86) * 1.08;      // pale and even, as the print has it. Above: the hair crack over the third middle window (print)
    diffuseColor.rgb = mix(diffuseColor.rgb, k, step(0.02, diffuseColor.r)) * (1.0 - 0.45 * uNight); }` }, bump));
  const inside = (key, map) => lit(matt(S, key, { ...LIT, grain: 0.05, size: 2.2, lamp: 0, map: `{ vec2 q = vUv2; vec4 a = texture2D(uNoise, q * 0.11), b = texture2D(uNoise, q * 0.43 + 0.3), c = texture2D(uNoise, q * 2.1); vec3 k = diffuseColor.rgb * (0.93 + 0.12 * a.r + 0.06 * (c.g - 0.5)); ${map}
    float cr = abs(texture2D(uNoise, q * vec2(0.23, 0.29) + 0.1).r - 0.5 + (c.r - 0.5) * 0.02); k *= 1.0 - 0.2 * smoothstep(0.003, 0.0, cr) * smoothstep(0.54, 0.62, a.b); diffuseColor.rgb = k; }` }, { ...bump, bumpScale: 1.1 }), true);
  M.white = inside('kushk-white', 'k = mix(k, vec3(0.62, 0.55, 0.44), 0.35 * smoothstep(0.55, 0.75, b.r) + 0.22 * smoothstep(4.7, 4.05, q.y + b.g * 0.3)); k *= mix(vec3(1.0), vec3(0.80, 0.72, 0.62), 0.6 * smoothstep(6.5, 7.4, q.y + (a.g - 0.5) * 0.8));');
  M.smoke = inside('kushk-smoke', 'float h = smoothstep(1.3, 3.3, q.y + (a.r - 0.5) * 1.5 + (b.b - 0.5) * 0.7 + (c.r - 0.5) * 0.4); k = mix(k, vec3(0.17, 0.112, 0.080) * (0.75 + 0.5 * b.r), 0.80 * h); k = mix(k, vec3(0.45, 0.385, 0.30), 0.5 * smoothstep(0.9, 0.3, q.y + (b.b - 0.5) * 0.6)); float w = smoothstep(0.62, 0.70, b.r * 0.75 + c.r * 0.25); k = mix(k, vec3(0.50, 0.42, 0.32), 0.4 * w * h);');
  // the plain room at the right: a coffee fire on the floor by its wall has left its black plume (right-room.js: the fire's middle at u -638.9)
  M.caravan = inside('kushk-caravan', 'k = mix(k, vec3(0.55, 0.47, 0.36), 0.45 * smoothstep(0.5, 0.75, b.r) + 0.4 * smoothstep(5.0, 4.05, q.y + b.g * 0.4)); k *= mix(vec3(1.0), vec3(0.66, 0.57, 0.47), 0.7 * smoothstep(5.9, 7.3, q.y + (a.g - 0.5) * 0.9)); if (q.x > -640.5 && q.x < -633.0) { float h = q.y - 4.0, x = q.x + 638.9 - 0.12 * h * (a.b - 0.4), w = 0.26 + 0.20 * h; float p = exp(-x * x / (w * w)) * smoothstep(3.3, 0.4, h + (b.r - 0.5) * 0.9) * (0.86 + 0.6 * (b.r - 0.5) + 0.3 * (a.r - 0.5)); k = mix(k, vec3(0.045, 0.035, 0.028), clamp(p * 0.98, 0.0, 0.9)); }');
  // the stairs: the wall rubbed brown and smooth by hands and shoulders along the climb, scuffed over the steps, sooty over the lamps, whitewashed in several goes
  M.stairs = inside('kushk-stairs', 'float dd = q.x < -390.0 && q.x > -410.0 ? q.x + 400.9 : 427.7 + q.x < 0.0 || q.x > -412.0 ? 99.0 : 7.7 - (q.x + 420.0), st = clamp(0.3 + (6.62 - dd) * 1.1012, 0.3, 4.0), hy = q.y - st; if (dd < 50.0) { float n = (b.g - 0.5) * 0.4 + (c.r - 0.5) * 0.25; k = mix(k, vec3(0.42, 0.33, 0.22), 0.55 * smoothstep(0.45, 0.05, abs(hy - 1.05 + n))); k = mix(k, vec3(0.36, 0.30, 0.225), 0.65 * smoothstep(0.42, 0.05, hy + n * 0.7)); k = mix(k, k * vec3(1.10, 1.08, 1.02), smoothstep(0.02, 0.0, abs(fract(hy * 0.42 + a.g * 0.6) - 0.5) - 0.24)); } vec2 l1 = vec2((q.x + 395.7) * 1.7, max(0.0, q.y - 2.75) * 0.75), l2 = vec2((q.x + 398.1) * 1.7, max(0.0, q.y - 5.6) * 0.9); float so = max(smoothstep(0.62, 0.05, length(l1) + (b.r - 0.5) * 0.3) * step(2.62, q.y), smoothstep(0.55, 0.05, length(l2) + (b.r - 0.5) * 0.3) * step(5.42, q.y)); k = mix(k, vec3(0.12, 0.095, 0.075), 0.62 * so); k = mix(k, vec3(0.55, 0.46, 0.34), 0.28 * smoothstep(0.50, 0.74, b.r * 0.7 + a.b * 0.35)); float gn = smoothstep(0.80, 0.82, b.a * 0.6 + a.g * 0.4 + (c.b - 0.5) * 0.10); k = mix(k, vec3(0.46, 0.38, 0.28) * (0.75 + 0.5 * c.r), 0.75 * gn);');
  const floor = (key, room) => lit(matt(S, key, { ...LIT, grain: 0.16, size: 1.1, lamp: 0, map: '{ vec2 w = abs(normalize(cross(dFdx(vWp), dFdy(vWp))).y) > 0.6 ? vWp.xz : vec2(vWp.x + vWp.z, vWp.y); vec4 b = texture2D(uNoise, w * 0.5), c = texture2D(uNoise, w * 2.7); float cr = abs(texture2D(uNoise, w * 0.37).r - 0.5 + (c.r - 0.5) * 0.02); diffuseColor.rgb *= (0.8 + 0.3 * b.r) * (1.0 - 0.45 * smoothstep(0.007, 0.0, cr)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.235, 0.165), 0.35 * smoothstep(0.35, 0.8, b.r)); }' }), room);
  M.floor = floor('kushk-floor', false); M.floorIn = floor('kushk-floor-in', true);
  const wood = (key, room) => lit(matt(S, key, { ...LIT, grain: 0.2, size: 0.5, lamp: 0.5, map: `{ bool mt = vUv2.x > 200.0; vec2 q = mt ? vec2(mod(vUv2.x, 100.0), vUv2.y) : vUv2; float g = texture2D(uNoise, mt ? q * vec2(0.9, 0.7) : vec2(q.x * 9.0, q.y * 0.35)).r, h = texture2D(uNoise, mt ? q * vec2(4.3, 3.1) : vec2(q.x * 23.0, q.y * 0.8)).g;
    if (!mt) diffuseColor.rgb *= 0.72 + 0.42 * g + 0.22 * (h - 0.5);
    else {   // plaited mat of the upper windows' leaves: strips of 9 mm, over two and under two; its pores dark from outside, bright from the room by day
      vec2 w = vec2(q.x + q.y, q.x - q.y) * 78.0, i = floor(w), f = abs(fract(w) - 0.5); float px = (abs(dFdx(q.x)) + abs(dFdy(q.x)) + abs(dFdx(q.y)) + abs(dFdy(q.y))) * 78.0, near = 1.0 - smoothstep(0.25, 0.9, px), over = step(1.5, mod(i.x + i.y, 4.0));
      float k = over > 0.5 ? 1.0 - 1.3 * f.x * f.x : 0.87 - 1.3 * f.y * f.y, pore = smoothstep(0.40, 0.49, f.x) * smoothstep(0.40, 0.49, f.y);
      diffuseColor.rgb *= mix(0.86, k, near) * (0.80 + 0.14 * g + 0.20 * h) * (vUv2.x > 400.0 ? 1.0 : 0.62);   // outside about two thirds of the plaster's grey, as measured in the print
      if (vUv2.x > 400.0) diffuseColor.rgb += vec3(0.66, 0.52, 0.33) * (1.0 - uNight) * mix(0.27, 0.12 + 3.2 * pore, near); else diffuseColor.rgb *= 1.0 - 0.75 * pore * near;
    } }` }), room);
  M.wood = wood('kushk-wood', false); M.woodIn = wood('kushk-wood-in', true);
  M.roof = mudRoof(S);
  M.metal = lit(matt(S, 'kushk-brass', { ...LIT, grain: 0.12, size: 0.3, lamp: 0, map: '{ vec3 n = normalize(vNormal); float g = pow(max(0.0, 1.0 - abs(n.z - 0.62) * 2.6), 3.0), d = texture2D(uNoise, vWp.xy * 5.0 + vWp.z).g - 0.5; g += 0.5 * pow(max(0.0, n.y + 0.12 * d), 5.0) + 0.22 * smoothstep(0.45, 0.05, abs(n.z)); diffuseColor.rgb *= (0.50 + 0.30 * smoothstep(-0.6, 0.7, n.y) + 1.9 * g) * (1.0 + 0.45 * d); }' }), true);
  M.cloth = lit(matt(S, 'kushk-cloth', { ...LIT, grain: 0.2, size: 0.12, lamp: 0 }), true);
  // mats plaited of date-palm leaf: strips two fingers wide, over two and under two, the strips sewn side by side
  M.mat = lit(matt(S, 'kushk-mat', { ...LIT, grain: 0.1, size: 0.7, lamp: 0, map: '{ vec2 q = vUv2 * 1.0; float band = floor(q.x / 0.11), e = abs(fract(q.x / 0.11) - 0.5); vec2 w = vec2(q.x + q.y, q.x - q.y) * 62.0; vec2 i = floor(w); float over = step(1.5, mod(i.x + i.y, 4.0)); vec2 f = abs(fract(w) - 0.5); float k = over > 0.5 ? 1.0 - 1.5 * f.x * f.x : 0.86 - 1.5 * f.y * f.y; float near = 1.0 - smoothstep(0.002, 0.012, fwidth(q.x) + fwidth(q.y)); vec4 n = texture2D(uNoise, q * vec2(0.7, 0.2) + band * 0.37); diffuseColor.rgb *= mix(0.86, k, near) * (0.82 + 0.3 * n.r) * (1.0 - 0.10 * smoothstep(0.42, 0.5, e)); float h = abs(fract((q.y + (mod(band, 2.0) < 0.5 ? e : -e) * 0.11) / 0.066) - 0.5) * 2.0; diffuseColor.rgb *= 1.0 + 0.30 * (smoothstep(0.3, 0.7, h) - 0.5) * (1.0 - smoothstep(0.012, 0.05, fwidth(q.x) + fwidth(q.y))); }' }), true);   // from a few steps off the strips' slant shows as a herringbone, their seams hardly
  M.matOut = lit(matt(S, 'kushk-mat-out', { ...LIT, grain: 0.3, size: 0.5, lamp: 0, map: 'diffuseColor.rgb *= (0.85 + 0.15 * step(0.12, fract(vUv2.x / 0.11))) * (1.0 - 0.5 * uNight);' })); M.clayOut = lit(matt(S, 'kushk-clay-out', { ...LIT, grain: 0.2, size: 0.2, lamp: 0, map: 'diffuseColor.rgb *= 1.0 - 0.5 * uNight;' }));
  return M;
}
export function build(ctx) { const S = shared(ctx), F = new Sheet(), q = lineOf([-2, 0], [2, 0]); wall(F, { ...q, y0: 0, y1: 3.4, col: '#ebe3d2', arches: [{ c: 2, half: pointed(0.45, 1.6, 2.1), y0: 0.9, d: 0.4 }] }); return F.mesh(stuff(S).out); }
