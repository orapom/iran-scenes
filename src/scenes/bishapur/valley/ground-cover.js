// The look of the valley floor, worked out in the shader of the cave's sheet of land (shapur-cave/land.js), which was painted by rule: bare stony earth, the river's
// gravel at its true width, orchards row by row, green and open fields, lanes and village ground, each where the satellite picture shows it (plan.js). What is steep is
// limestone laid on from three sides, broken into beds and blocks, so that nothing is drawn out down the slopes.
import { CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshLambertMaterial, NoColorSpace, RGBAFormat } from 'three';
import { GRID, LANES, ROW, STEP, STREETS, TURN, WATER, farm } from './plan.js';
import { VILLAGES } from './plan-data.js';
import { ROAD, TRACK } from '../../shapur-cave/valley-road.js';
import { RIVERUP } from '../../shapur-cave/osm.js';
import { E0, S0, UP } from '../world/frame.js';
export const meta = {
  id: 'bishapur/valley-cover', name: { fa: 'پوشش زمین دره: باغ، کشتزار، بستر رود', en: 'Valley ground cover: orchards, fields, river bed' }, kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 4360, d: 2420, h: 0 }, sources: ['places/bishapur/NOTES.md#the-valley-floor', 'satellite picture z17', 'view-out-plain', 'stairs-up'], budget: { tris: 12200 },
};
const W = GRID.w * GRID.d, H = GRID.h * GRID.d;
// four weights a cell: orchard, green field, open field, young orchard
function farmTex(era) {
  const F = farm(era), D = new Uint8Array(F.length * 4); for (let i = 0; i < F.length; i++) if (F[i]) D[i * 4 + F[i] - 1] = 255;
  const t = new DataTexture(D, GRID.w, GRID.h, RGBAFormat); t.magFilter = LinearFilter; t.minFilter = LinearFilter; t.colorSpace = NoColorSpace; t.needsUpdate = true; return t;
}
// R lanes and trodden ground, G the river's gravel, B village yards; 2.1 m a pixel
function lineTex(today) {
  const S = 2048, c = document.createElement('canvas'), k = S / W; c.width = S; c.height = Math.round(H * k); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, c.height); g.lineJoin = g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  const X = (x) => (x - GRID.x0) * k, Y = (z) => (z - GRID.z0) * k, line = (P, w, col) => { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); P.forEach(([x, z], i) => (i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z)))); g.stroke(); };
  // the bed: some 35 m wide in the gorge's upper mouth and by the orchards, 100 to 150 where the side valleys come in (measured every 200 m)
  const wide = (x) => { const T = [[1500, 34], [1700, 60], [2000, 80], [2200, 44], [2330, 60], [2450, 34], [3300, 30], [3560, 34], [3700, 52], [3900, 70], [4100, 90], [4400, 105], [4700, 90], [4850, 120], [5100, 90], [5400, 110], [6000, 110]]; let i = 1; while (i < T.length - 1 && T[i][0] < x) i++; const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * Math.min(1, Math.max(0, (x - a) / (b - a))); };
  for (let i = 1; i < WATER.length; i++) { g.globalCompositeOperation = 'lighten'; line([WATER[i - 1], WATER[i]], wide((WATER[i][0] + WATER[i - 1][0]) / 2), 'rgb(0,255,0)'); }
  g.globalCompositeOperation = 'lighten'; line([[4430, -1690], [4540, -1540], [4550, -1400], [4610, -1200], [4660, -1080], [4640, -900], [4650, -700]], 22, 'rgb(0,220,0)'); line([[4680, -1150], [4760, -1010], [4800, -860], [4860, -740]], 12, 'rgb(0,200,0)'); line(RIVERUP.map(([e, s]) => [e + E0, s + S0]), 16, 'rgb(0,122,0)');
  line([[3420, -2480], [3560, -2380], [3620, -2220], [3600, -2000], [3625, -1800], [3630, -1600]], 11, 'rgb(0,135,0)'); line([[3400, -2200], [3430, -1980], [3500, -1750], [3480, -1560]], 5, 'rgb(0,120,0)');      // (the two dry washes W of the middle village)
  if (!today) { line(ROAD, 3.4, 'rgb(170,0,0)'); line(TRACK, 3, 'rgb(170,0,0)'); }
  if (today) { line(ROAD, 15, 'rgb(210,0,0)'); line(TRACK, 6, 'rgb(230,0,0)'); for (const P of STREETS) line(P, 5.5, 'rgb(230,0,0)'); for (const [a, b, u, v] of LANES) line([[a, b], [u, v]], 3.4, 'rgb(215,0,0)'); g.fillStyle = 'rgb(0,0,255)'; g.strokeStyle = 'rgb(0,0,150)'; g.lineWidth = 16 * k; for (const P of VILLAGES) { g.beginPath(); P.forEach(([x, z], i) => (i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z)))); g.closePath(); g.stroke(); g.fill(); } }
  const t = new CanvasTexture(c); t.flipY = false; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.colorSpace = NoColorSpace; return t;
}
const f = (v) => v.toFixed(4), CODE = (today) => `
  { vec3 wp = vWv; vec2 w = wp.xz, uv = (w - vec2(${f(GRID.x0)}, ${f(GRID.z0)})) / vec2(${f(W)}, ${f(H)}); float d0 = length(vViewPosition);
    vec4 b1 = texture2D(tBrk, w / 61.0), b2 = mix(texture2D(tBrk, w.yx / 17.0 + 0.3), texture2D(tBrk, vec2(w.x * 0.8 - w.y * 0.6, w.x * 0.6 + w.y * 0.8) / 26.3), smoothstep(0.42, 0.58, texture2D(tRock, w / 97.0 + 0.2).b)), b3 = texture2D(tBrk, w / 5.3), b4 = texture2D(tBrk, w / 390.0 + 0.6); vec4 gA = texture2D(tGrav, w / 2.3), gB = texture2D(tGrav, w.yx / 7.1 + 0.4); float n1 = texture2D(tRock, w / 71.0).b, n2 = texture2D(tRock, w.yx / 19.0 + 0.3).b, n3 = texture2D(tRock, w / 23.0 + 0.7).b, n4 = texture2D(tRock, w / 430.0).b, mid1 = smoothstep(700.0, 120.0, d0), nr1 = smoothstep(170.0, 25.0, d0);
    vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, nW = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); float ny = abs(nW.y);
    // ---- bare earth and scree: buff, greyer where stones lie thick, a little dry grass
    float lump = n1 * 0.45 + n2 * 0.3 + n4 * 0.35; vec3 soil = mix(vec3(0.335, 0.262, 0.178), vec3(0.50, 0.405, 0.285), smoothstep(0.28, 0.72, lump)); soil = mix(soil, vec3(0.36, 0.315, 0.245), smoothstep(0.45, 0.7, n4 * 0.7 + n3 * 0.3) * 0.55); soil = mix(soil, vec3(0.30, 0.285, 0.15), smoothstep(0.5, 0.75, n1 * 0.6 + n4 * 0.45) * 0.28);
    soil *= mix(1.0, 0.7 + 0.6 * n2, 0.8) * mix(1.0, 0.8 + 0.42 * b2.r, 0.7) * mix(1.0, 0.45 + 1.05 * gB.b, 0.85 * mid1); vec2 sl = (gB.rg - 0.5) * 1.5 * mid1 + (b1.ba - 0.5) * 1.0 * smoothstep(900.0, 300.0, d0) + (b2.ba - 0.5) * 0.3 * nr1;
    // thin beds come to light in bands across the lower slopes, tilted (mountain-from-below)
    { float tb = wp.y * 0.62 + (w.x * 0.21 - w.y * 0.10) + (n1 - 0.5) * 5.0, tf = fract(tb), tm = smoothstep(0.52, 0.68, texture2D(tRock, w / 260.0 + 0.45).b * 0.75 + n4 * 0.25) * smoothstep(0.985, 0.95, ny) * (1.0 - clamp(fwidth(tb) * 1.6, 0.0, 1.0)); soil *= 1.0 - tm * 0.42 * smoothstep(0.5, 0.8, tf) * smoothstep(1.0, 0.9, tf) + tm * 0.12 * smoothstep(0.1, 0.4, tf) * (1.0 - tf); }
    // the hollows between the ribs lie darker and stonier
    soil *= 1.0 - 0.2 * smoothstep(0.5, 0.35, texture2D(tRock, vec2(w.x / 120.0, w.y / 520.0)).b) * smoothstep(0.99, 0.95, ny);
    if (nr1 > 0.0) { soil *= mix(1.0, 0.42 + 1.1 * gA.b, nr1); sl += (gA.rg - 0.5) * 1.5 * nr1; }
    // stones too far off to be set out one by one: pale blocks with their shade under them, thick in the gullies
    { float far1 = smoothstep(40.0, 150.0, d0) * smoothstep(1.0, 0.9, ny + 0.02) * (1.0 - smoothstep(0.90, 0.72, ny)), g1 = smoothstep(0.36, 0.6, n3 * 0.5 + n1 * 0.5), s1 = smoothstep(0.55, 0.62, b2.r) * (1.0 - b2.g), s2 = smoothstep(0.52, 0.6, b3.r) * mid1 * (1.0 - b3.g); soil = mix(soil, vec3(0.56, 0.47, 0.35) * (0.8 + 0.5 * b2.r), max(s1, s2 * 0.8) * g1 * far1 * 0.95); soil *= 1.0 - 0.62 * g1 * far1 * max(smoothstep(0.3, 0.7, b2.g), smoothstep(0.42, 0.34, b2.r) * 0.6); }
    // ---- limestone where it is steep: from three sides, in beds a few metres thick that dip a little E, with clefts
    float steep = smoothstep(0.87, 0.70, ny + (b1.r - 0.45) * 0.14), hill = smoothstep(0.985, 0.93, ny); vec3 rock = soil;
    if (steep > 0.0) { vec3 q = abs(nW); q *= q; q *= q; q /= q.x + q.y + q.z; vec4 r1 = texture2D(tBrk, wp.zy / 93.0) * q.x + texture2D(tBrk, wp.xy / 93.0) * q.z + b1 * q.y, r2 = texture2D(tBrk, wp.zy / 23.0 + 0.4) * q.x + texture2D(tBrk, wp.xy / 23.0 + 0.4) * q.z + b2 * q.y, r3 = texture2D(tBrk, wp.zy / 6.1) * q.x + texture2D(tBrk, wp.xy / 6.1) * q.z + b3 * q.y;
      float bd = (wp.y + 0.13 * w.x + 0.05 * w.y + (r1.r - 0.5) * 16.0) / 11.0, bi = floor(bd), bf = fract(bd), bh = fract(sin(bi * 12.9898) * 43758.5), px = clamp(fwidth(bd) * 1.5, 0.0, 1.0), und = smoothstep(0.62, 0.86, bf) * (1.0 - smoothstep(0.93, 1.0, bf)) * (0.35 + 0.65 * bh) * smoothstep(0.35, 0.6, r2.r + 0.12);
      rock = mix(vec3(0.33, 0.275, 0.21), vec3(0.52, 0.43, 0.32), smoothstep(0.25, 0.75, r1.r * 0.6 + r2.r * 0.5 + (bh - 0.5) * 0.35)); rock = mix(rock, vec3(0.25, 0.235, 0.215), smoothstep(0.5, 0.75, n1 * 0.5 + r1.r * 0.5) * 0.6);
      rock *= (0.62 + 0.75 * mix(0.45, r1.r, 0.35 + 0.65 * smoothstep(2600.0, 900.0, d0))) * (0.74 + 0.5 * n4) * (0.66 + 0.7 * r2.r) * mix(1.0, 0.68 + 0.7 * r3.r, mid1) * (1.0 - 0.5 * r1.g) * (1.0 - 0.45 * r2.g) * (1.0 - 0.5 * und * (1.0 - px)); vec2 rs = (r1.ba - 0.5) * 2.2 + (r2.ba - 0.5) * 1.8 + (r3.ba - 0.5) * mid1 * 1.2; sl = mix(sl, vec2(rs.x, rs.y - und * 0.6 * (1.0 - px)), steep); }
    vec3 g = mix(soil, rock, steep);
    // ---- the valley floor's plan
    if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
      vec2 wob = (vec2(n2, n3) - 0.5) * 7.0 + (b2.rg - vec2(0.42, 0.1)) * 1.5; vec4 fm = texture2D(tFarm, uv + wob * ${today ? '1.0' : '3.2'} / vec2(${f(W)}, ${f(H)})), ln = texture2D(tLine, uv + wob * 0.25 / vec2(${f(W)}, ${f(H)})), lg = texture2D(tLine, uv + wob * 1.6 / vec2(${f(W)}, ${f(H)}));
      float edge = smoothstep(0.0, 0.03, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y))); fm = smoothstep(0.36, 0.64, fm) * edge * (1.0 - steep);
      vec2 l = vec2(w.x * ${f(Math.cos(TURN))} + w.y * ${f(Math.sin(TURN))}, -w.x * ${f(Math.sin(TURN))} + w.y * ${f(Math.cos(TURN))}), pc = floor(l / vec2(86.0, 118.0)); float ph = fract(sin(dot(pc, vec2(12.9898, 78.233))) * 43758.5), ph2 = fract(ph * 71.7);
      // orchard: earth with weeds between the rows, and beyond the trees that really stand there their crowns from above
      vec2 q = fract(l / vec2(${f(STEP)}, ${f(ROW)})) - 0.5; float pxm = max(fwidth(l.x), fwidth(l.y)), cr = length(q * vec2(${f(STEP)}, ${f(ROW)})), rad = 1.9 + 0.7 * ph + (n2 - 0.5) * 1.6, crown = mix(smoothstep(rad + 0.5, rad - 0.4, cr), 0.36 + 0.24 * ph, smoothstep(1.2, 4.5, pxm)), young = mix(smoothstep(1.1, 0.7, cr), 0.09, smoothstep(0.8, 3.0, pxm)), beyond = smoothstep(420.0, 640.0, d0);
      float weed = smoothstep(0.42, 0.66, n2 * 0.6 + n1 * 0.35 + 0.1 * ph); vec3 earth = mix(vec3(0.225, 0.165, 0.105), vec3(0.32, 0.25, 0.165), n2) * mix(1.0, 0.4 + 1.1 * gB.b, mid1) * mix(1.0, 0.5 + 0.95 * gA.b, nr1), gr = mix(vec3(0.105, 0.125, 0.04), vec3(0.2, 0.2, 0.08), gA.b), ofl = mix(earth, gr, weed * 0.75) * mix(0.62, 1.0, smoothstep(1.4, 3.0, cr)), leaf = mix(vec3(0.034, 0.052, 0.021), vec3(0.062, 0.082, 0.034), b2.r * 0.7 + 0.4 * ph2);
      g = mix(g, mix(ofl, leaf, crown * beyond), fm.r); g = mix(g, mix(mix(earth * 1.3, soil * 0.9, 0.5), leaf * 1.3, young * beyond), fm.a);
      // fields: green crop in drills, open ground ploughed or stubble, each parcel its own
      float dr = 0.5 + 0.5 * sin(l.y * 6.2832 / 0.75), drf = 1.0 - smoothstep(0.12, 0.4, pxm); g = mix(g, mix(vec3(0.12, 0.155, 0.045), vec3(0.215, 0.235, 0.085), 0.4 * ph + 0.6 * n1) * (0.6 + 0.75 * gB.b) * mix(1.0, 0.62 + 0.6 * dr, drf), fm.g); g = mix(g, mix(vec3(0.40, 0.30, 0.19), vec3(0.50, 0.41, 0.265), ph2 * 0.7 + 0.3 * n1) * (0.76 + 0.45 * b2.r) * mix(1.0, 0.78 + 0.36 * dr, drf), fm.b);
      // the river's bed: washed gravel, darker strands where water ran, weeds along the edges
      float bed = smoothstep(0.42, 0.6, lg.g) * (1.0 - fm.r); vec3 grv = mix(vec3(0.47, 0.42, 0.345), vec3(0.70, 0.64, 0.535), smoothstep(0.25, 0.7, n1 * 0.6 + n2 * 0.4)) * mix(1.0, 0.45 + 1.05 * gB.b, mid1) * mix(1.0, 0.5 + 0.95 * gA.b, nr1); grv = mix(grv, vec3(0.27, 0.27, 0.15), smoothstep(0.56, 0.7, n1 * 0.6 + n2 * 0.4) * 0.6); g = mix(g, grv, bed * (1.0 - steep)); sl *= 1.0 - 0.3 * bed;
      ${today ? `// trodden: yards of the villages, lanes, the road's own verge of rolled grit
      float yard = smoothstep(0.3, 0.7, ln.b), lane = smoothstep(0.28, 0.62, ln.r); g = mix(g, mix(vec3(0.42, 0.34, 0.24), vec3(0.54, 0.45, 0.33), b2.r) * (0.6 + 0.75 * gB.b), yard * 0.8 * (1.0 - fm.r)); g = mix(g, vec3(0.545, 0.455, 0.335) * (0.8 + 0.3 * n2) * mix(1.0, 0.62 + 0.72 * gB.b, mid1) * mix(1.0, 0.62 + 0.72 * gA.b, nr1), lane * 0.92);` : 'float way = smoothstep(0.2, 0.55, ln.r + (n2 - 0.5) * 0.2); g = mix(g, vec3(0.53, 0.44, 0.32) * (0.8 + 0.3 * n2) * mix(1.0, 0.62 + 0.72 * gB.b, mid1), way * 0.75);'}
    }
    diffuseColor.rgb = g; bH = 0.0; gS = vec2(0.0); gCov = sl; gStp = steep; gNw = nW; }
#include <color_fragment>`;
// mat: the sheet's material (its two copies, the collar and the seam, follow by themselves); brk: the broken stone's picture (gorge/rock-tex.js)
export function cover(mat, brk, era) {
  if (mat.userData.valley) return; mat.userData.valley = true; const was = mat.onBeforeCompile, today = era !== 'complete', T = { farm: farmTex(era), line: lineTex(today) };
  mat.onBeforeCompile = (sh, r) => {
    was(sh, r); Object.assign(sh.uniforms, { tFarm: { value: T.farm }, tLine: { value: T.line }, tBrk: { value: brk } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWv;').replace('#include <project_vertex>', '#include <project_vertex>\nvWv = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWv; uniform sampler2D tFarm, tLine, tBrk; vec2 gCov; vec3 gNw; float gStp;').replace('#include <color_fragment>', CODE(today))
      .replace('#include <lights_lambert_fragment>', `{ vec3 a = gStp > 0.5 ? (abs(gNw.x) > abs(gNw.z) ? vec3(0.0, gCov.y, gCov.x) : vec3(gCov.x, gCov.y, 0.0)) : vec3(gCov.x, 0.0, gCov.y); normal = normalize((viewMatrix * vec4(gNw - (a - gNw * dot(a, gNw)) * 0.95, 0.0)).xyz); }\n#include <lights_lambert_fragment>`);
  };
  mat.customProgramCacheKey = () => 'valley-cover-' + (today ? 't' : 'c'); mat.needsUpdate = true;
}
export function build() { return new MeshLambertMaterial({ map: lineTex(true) }); }
