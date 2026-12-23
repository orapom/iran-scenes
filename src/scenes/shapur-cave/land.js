// The land round the cave: the valley of Tang-e Chogan with its fields, the river's gravel bed, the villages and the range across it. Heights are
// SRTM 1 arc-second (dem.js), river, road, path and villages OpenStreetMap's (osm.js); fields, trees and shrubs are laid out by rule after view-out-plain.
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, Quaternion, SRGBColorSpace, Vector3 } from 'three';
import { fbm, noise2, rng } from '../../tex.js';
import { DEM } from './dem.js';
import { PATH, RIVER, RIVERUP, ROAD, VILLAGES } from './osm.js';
import { bytes } from './light.js';
import { toScene, toTrue } from './plan.js';
import { shared } from './shared.js';
import { COLLAR, steps as collar } from './collar.js';
import { ROAD as WAY, TRACK } from './valley-road.js';
// where the land is steep it is bare rock in beds: ledges with a dark line under each, thick and thin, pinching out, dipping a little to the E, split by clefts;
// where it is less so, stones and scrub strewn over it (mountain-from-below, view-out-plain)
const BEDS = `
  { vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz; float ny = abs(dot(normalize(vNormal), up)), d0 = length(vViewPosition), n1 = texture2D(tRock, vL / 173.0).b, n2 = texture2D(tRock, vL.yx / 47.0 + 0.2).b;
    float steep = smoothstep(0.90, 0.74, ny + (n1 - 0.5) * 0.16), mid = smoothstep(0.985, 0.93, ny) * (1.0 - steep);
    float q = (vH + 0.13 * vL.x + 0.05 * vL.y + (n1 - 0.5) * 34.0 + (n2 - 0.5) * 7.0) / 13.0, fq = fract(q), iq = floor(q), h1 = fract(sin(iq * 12.9898) * 43758.5), h2 = fract(sin(iq * 78.233) * 12543.1), px = clamp(fwidth(q) * 1.6, 0.0, 1.0);
    float cut = 0.55 + 0.3 * h1, on = smoothstep(0.30, 0.52, texture2D(tRock, vec2((vL.x + vL.y) / 310.0, iq * 0.137)).b + 0.12), line = smoothstep(cut - 0.22, cut, fq) * (1.0 - smoothstep(cut + 0.03, cut + 0.09, fq)), lip = smoothstep(cut + 0.06, cut + 0.12, fq) * (1.0 - smoothstep(cut + 0.2, 1.0, fq));
    float q2 = q * 4.3 + n2 * 1.7, f2 = fract(q2), thin = smoothstep(0.55, 0.8, f2) * (1.0 - smoothstep(0.88, 0.98, f2)) * (1.0 - clamp(fwidth(q2) * 1.8, 0.0, 1.0));
    float cl = texture2D(tRock, vec2((vL.x - vL.y * 0.4) / 58.0, vH / 420.0)).b, cleft = smoothstep(0.42, 0.24, cl), lum = 1.0 + (0.24 * lip - 0.52 * line) * on * (1.0 - px) - 0.2 * thin * on - 0.34 * cleft + (h2 - 0.5) * 0.2;
    vec3 rk = mix(vec3(0.40, 0.335, 0.25), vec3(0.34, 0.315, 0.28), smoothstep(0.35, 0.7, n2 + (h1 - 0.5) * 0.5)) * lum * (0.66 + 0.62 * n2);
    diffuseColor.rgb = mix(diffuseColor.rgb, rk, steep * 0.86); bH = steep * on * (lip - line) * (1.0 - px);
    float st = texture2D(tGrav, vL / 13.0).b, s2 = texture2D(tGrav, vL.yx / 31.0 + 0.3).b, far = smoothstep(2600.0, 500.0, d0); diffuseColor.rgb *= mix(1.0, 0.62 + 0.46 * smoothstep(0.25, 0.62, st) + 0.28 * smoothstep(0.35, 0.7, s2), (0.35 + 0.65 * mid) * far * (1.0 - steep)); }`;
export const meta = {
  id: 'shapur-cave/land', name: { fa: 'دره، رودخانه و کوه روبه‌رو', en: 'Valley, river and the range across' }, kind: 'terrain', place: 'shapur-cave', made: 'code', generator: 'src/scenes/shapur-cave/gen/make-dem.py',
  size: { w: 7200, d: 7200, h: 1100 }, sources: ['places/shapur-cave/NOTES.md#outside'], budget: { tris: 130000 },
};
const H = new Int16Array(bytes(DEM.b64).buffer), N = DEM.n;
export function height(e, s) {      // metres over the first terrace at a true point (east, south)
  const u = Math.min(N - 1.001, Math.max(0, (e - DEM.x0) / DEM.d)), v = Math.min(N - 1.001, Math.max(0, (s - DEM.z0) / DEM.d)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i;
  return (a + b <= 1 ? H[k] + (H[k + 1] - H[k]) * a + (H[k + N] - H[k]) * b : H[k + N + 1] + (H[k + N] - H[k + N + 1]) * (1 - a) + (H[k + 1] - H[k + N + 1]) * (1 - b)) / 10;      // (as the mesh is cut)
}
export const heightAt = (x, z) => height(...toTrue(x, z));      // the same in the scene's frame
function* paint(today, FIELDS) {      // FIELDS: [e, s, width, depth] of the orchards, for the trees one meets on the way (bishapur/world/verge.js)
  const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), k = S / (DEM.d * (N - 1)), X = (e) => (e - DEM.x0) * k, Y = (s) => (s - DEM.z0) * k, r = rng(77), n = noise2(5, 128), n2 = noise2(9, 128);
  const im = x.createImageData(S, S), D = im.data; for (let j = 0; j < S; j++) { if (!(j & 7)) yield; for (let i = 0; i < S; i++) {
    const e = DEM.x0 + i / k, s = DEM.z0 + j / k, gx = (height(e + 20, s) - height(e - 20, s)) / 40, gz = (height(e, s + 20) - height(e, s - 20)) / 40, st = Math.min(1, Math.hypot(gx, gz) * 1.1), a = fbm(n, i / 46, j / 46, 4), b = fbm(n2, i / 7, j / 7, 3), l = 0.84 + 0.36 * a + 0.24 * (b - 0.5);
    const h = height(e, s), band = 0; D.set([(188 - 30 * st) * (l + band), (167 - 29 * st) * (l + band), (138 - 24 * st) * (l + band), 255], (j * S + i) * 4);
  } } yield; x.putImageData(im, 0, 0);
  const line = (P, w, col) => { x.strokeStyle = col; x.lineWidth = w * k; x.lineJoin = x.lineCap = 'round'; x.beginPath(); P.forEach(([e, s], i) => (i ? x.lineTo(X(e), Y(s)) : x.moveTo(X(e), Y(s)))); x.stroke(); };
  // shrubs: one here and there on the slopes, thick on the high ground behind the cliff (satellite picture)
  for (let i = 0; i < 90000; i++) { const e = DEM.x0 + r() * 7200, s = DEM.z0 + r() * 7200, h = height(e, s), hi = h > 60 ? 1 : h < -395 ? 0.06 : 0.34; if (r() > hi * (0.4 + 1.1 * n(e / 160, s / 160))) continue; x.fillStyle = `rgba(${66 + r() * 26},${74 + r() * 22},${46 + r() * 16},${0.75 + r() * 0.25})`; x.beginPath(); x.arc(X(e), Y(s), k * (1.6 + 2.2 * r()), 0, 7); x.fill(); if (!(i & 4095)) yield; } yield;
  // the river's course: broad pale gravel with a thin thread of water
  const all = RIVER; line(all, 150, 'rgba(206,190,160,.55)'); line(all, 96, 'rgba(214,202,178,.9)'); line(RIVERUP, 70, 'rgba(210,196,170,.8)');
  // fields and orchards on the flat ground on both sides, in blocks along the river
  const near = (e, s) => { let d = 1e9; for (let i = 1; i < all.length; i++) { const [a, b] = all[i - 1], [p, q] = all[i], u = p - a, v = q - b, t = Math.min(1, Math.max(0, ((e - a) * u + (s - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(e - a - t * u, s - b - t * v)); } return d; };
  for (let e = -3300; e < 3300; e += 92) for (let s = 700; s < 3600; s += 74) { const u = e + (r() - 0.5) * 34 + s * 0.15, v = s + (r() - 0.5) * 24, d = near(u, v), sl = Math.hypot(height(u + 60, v) - height(u - 60, v), height(u, v + 60) - height(u, v - 60)) / 120; if (d < 85 || d > 900 * (0.65 + 0.7 * n(u / 500, v / 500)) || sl > 0.09 || r() < 0.05) continue; if (!today && (d > 300 || n(u / 230 + 9, v / 230) < 0.42)) continue;   // (270: no source for the fields; a few by the water, none of today's grid)
    const g = r(), w = 90 + r() * 10, q = 72 + r() * 8, orch = g < (today ? 0.62 : 0.4); if (orch) FIELDS.push([u, v, w, q]); x.save(); x.translate(X(u), Y(v)); x.rotate(-0.15 + (r() - 0.5) * 0.12); x.fillStyle = orch ? `rgba(${50 + r() * 22},${68 + r() * 22},${40 + r() * 12},.93)` : g < 0.8 ? `rgba(${120 + r() * 26},${126 + r() * 18},70,.8)` : `rgba(${176 + r() * 30},${150 + r() * 24},106,.8)`; x.globalAlpha = today ? 1 : 0.5; x.fillRect(-w / 2 * k, -q / 2 * k, w * k, q * k); if (orch) { x.fillStyle = 'rgba(150,140,104,.32)'; for (let a = -w / 2 + 5; a < w / 2; a += 9) x.fillRect(a * k, -q / 2 * k, 2.4 * k, q * k); } x.restore(); }
  line(all, 9, 'rgba(120,132,118,.75)'); if (today) { line(ROAD, 9, 'rgba(120,114,108,.9)'); line(ROAD.map(([a, b]) => [a, b]), 2, 'rgba(160,154,146,.8)'); { const own = (P) => P.map(([u, v]) => [u - 3965, v + 3280]); line(own(WAY), 13, 'rgba(200,182,150,.8)'); line(own(WAY), 6.5, 'rgba(124,118,111,.95)'); line(own(TRACK), 4, 'rgba(214,194,156,.9)'); }
  for (const [, e, s] of VILLAGES) { x.fillStyle = 'rgba(186,170,142,.55)'; x.beginPath(); x.ellipse(X(e), Y(s), 230 * k, 80 * k, 0.1, 0, 7); x.fill(); }
  line(PATH, 3.4, 'rgba(206,184,146,.6)'); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// the nearest point of a line of [e, s]: how far off, and which way away from it
const off = (L, e, s) => { let b = [1e9, 1, 0]; for (let i = 1; i < L.length; i++) { const [p, q] = L[i - 1], u = L[i][0] - p, v = L[i][1] - q, t = Math.min(1, Math.max(0, ((e - p) * u + (s - q) * v) / (u * u + v * v || 1))), x = e - p - t * u, y = s - q - t * v, d = Math.hypot(x, y); if (d < b[0]) b = [d, d ? x / d : 1, d ? y / d : 0]; } return b; };
const WAYS = [WAY.map(([u, v]) => [u - 3965, v + 3280]), TRACK.map(([u, v]) => [u - 3965, v + 3280]), ROAD, PATH];
export function* steps(ctx) {
  const g = new Group(), n = N * N, P = new Float32Array(n * 3), U = new Float32Array(n * 2), I = []; g.name = 'land';
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) { const [x, z] = toScene(DEM.x0 + i * DEM.d, DEM.z0 + j * DEM.d); P.set([x, H[k] / 10 - 0.4, z], k * 3); U.set([i / (N - 1), 1 - j / (N - 1)], k * 2); }
  const IN = ctx.sheets ? COLLAR : [-58, 80, -50, 6], hole = (k) => P[k * 3] > IN[0] && P[k * 3] < IN[1] && P[k * 3 + 2] > IN[2] && P[k * 3 + 2] < IN[3];      // (collar.js closes it)
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + 1, c = a + N, d = c + 1; if (hole(a) && hole(b) && hole(c) && hole(d)) continue; I.push(a, c, b, b, c, d); }
  const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(P, 3)); q.setAttribute('uv', new BufferAttribute(U, 2)); q.setIndex(new BufferAttribute(new Uint32Array(I), 1)); q.computeVertexNormals(); yield;
  const s = shared(ctx), FIELDS = [], mat = new MeshLambertMaterial({ map: yield* paint(shared(ctx).era !== 'complete', FIELDS) }); mat.onBeforeCompile = (sh) => { sh.uniforms.tRock = { value: s.tex.rock }; sh.uniforms.tGrav = { value: s.tex.gravel }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL; varying float vH;\n#ifdef SEAM\nattribute float aW; varying float vW;\n#endif').replace('#include <project_vertex>', '#include <project_vertex>\nvL = position.xz; vH = position.y;\n#ifdef SEAM\nvW = aW;\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL; varying float vH; uniform sampler2D tRock, tGrav; float bH = 0.0; vec2 gS;\n#ifdef SEAM\nvarying float vW;\n#endif').replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef SEAM\nif (vW < fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 0.98 + 0.01) discard;\n#endif\n{ float a = texture2D(tRock, vL / 9.0).b, b = texture2D(tRock, vL / 61.0 + 0.3).b; diffuseColor.rgb *= 0.62 + 0.38 * a + 0.36 * b;\n  diffuseColor.rgb *= vec3(1.0, 1.19, 1.5);\n' + BEDS + '\n  float d = length(vViewPosition), k = smoothstep(90.0, 12.0, d); gS = vec2(0.0); if (k > 0.0) { vec4 g = texture2D(tGrav, vL / 2.3), h = texture2D(tGrav, vL.yx / 7.1 + 0.4); gS = ((g.rg - 0.5) * smoothstep(40.0, 6.0, d) + (h.rg - 0.5) * 0.8) * k; diffuseColor.rgb *= mix(1.0, (0.45 + 1.0 * g.b) * (0.6 + 0.75 * h.b), k * 0.8); }\n  // the painted orchards are crowns seen from above: near by, where the trees themselves stand (world/verge.js), the ground is earth with a little green\n  float gr = clamp((diffuseColor.g - max(diffuseColor.r, diffuseColor.b * 1.5)) * 22.0 + 0.3, 0.0, 1.0) * smoothstep(520.0, 260.0, d); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.235, 0.15) * (0.7 + 0.5 * a) * (0.55 + 0.8 * texture2D(tGrav, vL / 3.1).b), gr * 0.85); }')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + (viewMatrix * vec4(-gS.x, 0.0, -gS.y, 0.0)).xyz * 1.3 + (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz * bH * 0.55);'); }; mat.customProgramCacheKey = () => 'cave-land-2'; yield;
  const land = new Mesh(q, mat); land.receiveShadow = false; g.add(land);
  if (ctx.sheets) g.add(yield* collar({ sheets: ctx.sheets, height: (x, z) => heightAt(x, z) - 0.4, uvAt: (x, z) => { const [e, t] = toTrue(x, z), S = DEM.d * (N - 1); return [(e - DEM.x0) / S, 1 - (t - DEM.z0) / S]; }, mat })); yield;
  // the villages: low flat-roofed houses, pale and a few with tin roofs
  const r = rng(12), B = []; for (const [, e, z] of VILLAGES) for (let i = 0; i < 130; i++) { const a = r() * 7, d = Math.sqrt(r()), u = e + Math.cos(a) * d * 260, v = z + Math.sin(a) * d * 95; B.push([u, v]); }
  if (s.era !== 'complete') for (const b of B) for (const L of WAYS) { const d = off(L, b[0], b[1]); if (d[0] < 13) { b[0] += d[1] * (15 - d[0]); b[1] += d[2] * (15 - d[0]); } }
  const HOUSES = [];
  const h = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial(), B.length), m = new Matrix4(), Q = new Quaternion(), up = new Vector3(0, 1, 0); B.forEach(([u, v], i) => { const [x, z] = toScene(u, v), k = 3.2 + r() * 1.6; const y = height(u, v) + k / 2 - 0.6, a = 0.3 + (r() < 0.5 ? 0 : 1.57) + r() * 0.2, w = 7 + r() * 8, d = 6 + r() * 6; HOUSES.push([x, z, a, w / 2, d / 2]); m.compose(new Vector3(x, y, z), Q.setFromAxisAngle(up, a), new Vector3(w, k, d)); h.setMatrixAt(i, m); h.setColorAt(i, new Color(r() < 0.18 ? 0xd9dcda : r() < 0.5 ? 0xc3b08f : 0xb29d7c)); });
  h.name = 'villages'; if (s.era !== 'complete') g.add(h);
  // the footpath: a trodden band laid on the ground
  if (s.era !== 'complete') { const W = 0.6, V = [], J = []; let k = 0; for (let i = 1; i < PATH.length; i++) { const [a, b] = PATH[i - 1], [c, d] = PATH[i], l = Math.hypot(c - a, d - b), m = Math.max(1, Math.ceil(l / 3)); for (let t = i > 1 ? 1 : 0; t <= m; t++) { const e = a + (c - a) * t / m, f = b + (d - b) * t / m, nx = -(d - b) / l * W, nz = (c - a) / l * W; for (const o of [-1, 1]) { const [x, z] = toScene(e + nx * o, f + nz * o); V.push(x, Math.max(height(e + nx * o, f + nz * o) - 0.4, ctx.ground?.(x, z) ?? -1e9) + 0.09, z); } if (k) J.push(k * 2 - 2, k * 2, k * 2 - 1, k * 2 - 1, k * 2, k * 2 + 1); k++; } }
    const p = new BufferGeometry(); p.setAttribute('position', new BufferAttribute(new Float32Array(V), 3)); p.setIndex(J); p.computeVertexNormals(); const pm = new Mesh(p, new MeshLambertMaterial({ color: 0xa3947a, side: 2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 })); pm.name = 'path'; g.add(pm); }
  g.userData = { height: (x, z) => height(x - 3965, z + 3280) - 0.4, mat: [mat, h.material], mesh: land, houses: s.era === 'complete' ? [] : HOUSES, fields: FIELDS }; return g;
}
export function build(ctx) { const it = steps(ctx); for (;;) { const r = it.next(); if (r.done) return r.value; } }
