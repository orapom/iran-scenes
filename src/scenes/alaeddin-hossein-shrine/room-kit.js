// Plain rooms: walls, floors and ceilings whose light is worked out by place in the shader, so that a room costs little and no
// lamp is added to the scene. Daylight comes from its windows and doors, by night from its lamps; corners lie in shade.
//   const R = roomLight(ctx, { box: [x0, x1, y0, y1, z0, z1], win: [[x, y, z, k], ...6], lamp: [[x, y, z, k], ...4], row: k, amb })
//   cols: [x of a column, step, z of a column, step, half its width, x from, x to]: the floor lies in shade round the feet of a grid of columns
//   R.mat(map, { col, per, two })     a material lit by that room's light. Light has a side: a round column is bright toward the windows, dim behind (ms2)
import { CanvasTexture, Color, DoubleSide, MeshBasicMaterial, RepeatWrapping, SRGBColorSpace, Vector3, Vector4 } from 'three';
import { shared } from './context.js';
import { canvas } from './sheets.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/room-kit', name: { fa: 'مصالح اتاق‌های ساده', en: 'Materials of the plain rooms' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1, d: 1, h: 0 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-other-rooms'],
  budget: { tris: 12, textures: 5 },
};
const GLSL = `{ vec3 rf = normalize(cross(dFdx(vRoom), dFdy(vRoom))), rn = length(vRn) > 0.1 ? normalize(vRn) : rf; rf *= sign(dot(rf, cameraPosition - vRoom)); if (dot(rn, rf) < 0.0) rn = -rn; vec3 e = uAmb * mix(vec3(0.86, 0.93, 1.0), vec3(1.0, 0.86, 0.66) * 0.55, uDark);
  for (int i = 0; i < 6; i++) { vec3 d = uWin[i].xyz - vRoom; float q = dot(d, d); e += vec3(0.92, 0.97, 1.0) * (1.0 - uDark) * uWin[i].w * (0.26 + 0.92 * max(0.0, dot(normalize(d), rn) * 0.72 + 0.28)) / (1.0 + q * 0.11); }
  for (int i = 0; i < 4; i++) { vec3 d = uLmp[i].xyz - vRoom; float q = dot(d, d); e += vec3(1.0, 0.87, 0.68) * mix(0.25, 1.0, uDark) * uLmp[i].w * (0.26 + 0.9 * max(0.0, dot(normalize(d), rn) * 0.72 + 0.28)) / (1.0 + q * 0.13); }
  e += vec3(0.92, 0.97, 1.0) * (1.0 - uDark) * uRow * (exp((uMin.x - vRoom.x) * 0.13) * (0.5 + 0.75 * max(0.0, 0.4 - 0.6 * rn.x)) + exp((vRoom.x - uMax.x) * 0.13) * (0.5 + 0.75 * max(0.0, 0.4 + 0.6 * rn.x)));
  if (uCol[0].y > 0.0 && rn.y > 0.8 && vRoom.y < uMin.y + 0.2 && vRoom.x > uCol[1].x && vRoom.x < uCol[1].y) { vec2 c = (vRoom.xz - uCol[0].xz) / uCol[0].yw; c = (c - floor(c + 0.5)) * uCol[0].yw; float cd = length(max(abs(c) - uCol[1].z, 0.0)); e *= 1.0 - 0.5 * exp(-cd * 3.2) - 0.12 * exp(-cd * 0.9); }
  vec3 a = smoothstep(vec3(-0.05), vec3(0.9), min(vRoom - uMin, uMax - vRoom)), w = abs(rn); vec3 k = mix(vec3(0.66) + 0.34 * a, vec3(1.0), smoothstep(0.5, 0.9, w)); diffuseColor.rgb *= e * k.x * k.y * k.z; }`;
// blown glass: darker where one looks through more of it, a pale rim, the lamp's small bright spot
const GLASS = `{ vec3 gn = normalize(cross(dFdx(vRoom), dFdy(vRoom))), gv = normalize(cameraPosition - vRoom); float gc = abs(dot(gn, gv)), gr = pow(1.0 - gc, 2.2); vec3 gl = normalize(uLmp[0].xyz - vRoom); diffuseColor.rgb = diffuseColor.rgb * (0.55 + 0.75 * gc) + vec3(0.8, 0.92, 0.9) * gr * 0.4 + vec3(1.0, 0.97, 0.9) * pow(clamp(dot(reflect(-gv, gn), gl), 0.0, 1.0), 60.0); }`;
export function roomLight(ctx, o) {
  const { S } = shared(ctx), [x0, x1, y0, y1, z0, z1] = o.box, pad = (L = [], n) => Array.from({ length: n }, (_, i) => new Vector4(...(L[i] || [0, 0, 0, 0])));
  const U = { uWin: { value: pad(o.win, 6) }, uLmp: { value: pad(o.lamp, 4) }, uMin: { value: new Vector3(x0, y0, z0) }, uMax: { value: new Vector3(x1, y1, z1) }, uCol: { value: o.cols ? [new Vector4(...o.cols.slice(0, 4)), new Vector4(o.cols[5], o.cols[6], o.cols[4], 0)] : [new Vector4(), new Vector4()] }, uAmb: { value: o.amb ?? 0.3 }, uRow: { value: o.row ?? 0 }, uDark: S.U.uLamp };
  return { mat(map, p = {}) {
    const t = map && p.per ? map.clone() : map; if (t && p.per) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1 / p.per[0], 1 / p.per[1]); t.needsUpdate = true; }
    const m = new MeshBasicMaterial({ map: t || null, color: new Color(p.col ?? '#ffffff'), side: p.two ? DoubleSide : 0 }); m.name = 'room';
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRoom, vRn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRn = mat3(modelMatrix) * normal; vRoom = (modelMatrix * vec4(position, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uWin[6]; uniform vec4 uLmp[4]; uniform vec4 uCol[2]; uniform vec3 uMin, uMax; uniform float uAmb, uRow, uDark; varying vec3 vRoom, vRn;').replace('#include <color_fragment>', '#include <color_fragment>\n' + GLSL + (p.glass ? GLASS : '')); };
    m.customProgramCacheKey = () => (p.glass ? 'alaeddin-room-glass' : 'alaeddin-room'); return m; } };
}
const KEPT = new Map();
const kept = (k, make) => { if (!KEPT.has(k)) { const t = new CanvasTexture(make()); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; KEPT.set(k, t); } return KEPT.get(k); };
// 'plaster' 2 m: a barely uneven white coat; 'slabs' 1.6 m: pale stone in four slabs; 'lozenge' 0.6 m: pale marble with a dark
// lozenge at each corner (ap-library); 'patch' 2 m: veined marble in uneven pieces, cream with a few green and rust ones (ap-museum); 'oak' 1.2 m: grey oak boards
export const sheet = (kind) => kept(kind, () => {
  const N = 512, [c, g] = canvas(N, N), R = rng(kind.length * 31 + 7), dots = (n, a, r) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '70,60,50' : '255,252,244'},${a * R()})`; g.beginPath(); g.arc(R() * N, R() * N, r * (0.3 + R()), 0, 7); g.fill(); } }, soft = (n, a, r) => { for (let i = 0; i < n; i++) { const x = R() * N, y = R() * N, q = r * (0.5 + R()), c = R() < 0.5 ? '96,84,70' : '255,252,244', k = a * R(); for (const X of [x - N, x, x + N]) for (const Z of [y - N, y, y + N]) { if (X + q < 0 || X - q > N || Z + q < 0 || Z - q > N) continue; const s = g.createRadialGradient(X, Z, 0, X, Z, q); s.addColorStop(0, `rgba(${c},${k})`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.fillRect(X - q, Z - q, q * 2, q * 2); } } };
  if (kind === 'plaster') { g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, N, N); soft(40, 0.008, 60); dots(1400, 0.035, 1.3); }
  // 'trowel' 2 m: smooth gypsum plaster near by: long faint strokes of the float, hair cracks, a few dull patches
  if (kind === 'trowel') { g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, N, N); soft(60, 0.05, 80); for (let i = 0; i < 220; i++) { const x = R() * N, y = R() * N, l = 40 + R() * 90, a = R() * 0.7 - 0.35 + (R() < 0.3 ? 1.5 : 0); g.strokeStyle = `rgba(${R() < 0.5 ? '110,98,84' : '255,253,248'},${0.03 + R() * 0.05})`; g.lineWidth = 3 + R() * 9; for (const X of [x - N, x]) { g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + 6, X + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } } for (let i = 0; i < 4; i++) { let x = R() * N, y = R() * N, a = R() * 7; g.strokeStyle = 'rgba(96,84,70,0.22)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { a += (R() - 0.5) * 0.9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); } dots(1400, 0.05, 1.3); }
  if (kind === 'slabs') { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 0.95 + R() * 0.07; g.fillStyle = `rgb(${212 * v | 0},${203 * v | 0},${188 * v | 0})`; g.fillRect(i * 256, j * 256, 256, 256); } soft(120, 0.07, 46); dots(1600, 0.09, 1.5); g.fillStyle = 'rgba(96,84,70,0.6)'; for (const p of [0, 256]) { g.fillRect(p, 0, 2, N); g.fillRect(0, p, N, 2); } }
  if (kind === 'lozenge') { g.fillStyle = '#d6d6d0'; g.fillRect(0, 0, N, N); soft(90, 0.035, 60); g.strokeStyle = 'rgba(120,120,116,0.7)'; g.lineWidth = 2; g.strokeRect(0, 0, N, N); g.fillStyle = '#26282c'; for (const x of [0, N]) for (const y of [0, N]) { g.beginPath(); g.moveTo(x - 78, y); g.lineTo(x, y - 78); g.lineTo(x + 78, y); g.lineTo(x, y + 78); g.fill(); } }
  if (kind === 'patch') { let y = 0; while (y < N) { const h = Math.min(N - y, 60 + R() * 56) < 34 ? N - y : Math.min(N - y, 60 + R() * 56); let x = 0; while (x < N) { const w = Math.min(N - x, 90 + R() * 150), q = R(), t = q < 0.52 ? [205, 196, 170] : q < 0.72 ? [188, 188, 160] : q < 0.88 ? [152, 164, 126] : [178, 134, 98], v = 0.93 + R() * 0.1; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = `rgb(${t.map((e) => e * v | 0)})`; g.fillRect(x, y, w, h);
    for (let k = 0; k < 9; k++) { const X = x + R() * w, Y = y + R() * h, r = 14 + R() * 34, s = g.createRadialGradient(X, Y, 0, X, Y, r), e = R() < 0.4 ? '146,158,118' : R() < 0.6 ? '226,218,196' : '176,128,90'; s.addColorStop(0, `rgba(${e},0.34)`); s.addColorStop(1, `rgba(${e},0)`); g.fillStyle = s; g.fillRect(x, y, w, h); }
    // broken edges: a ragged crack or two across the slab, a chip at a corner
    if (R() < 0.75) { g.strokeStyle = R() < 0.6 ? 'rgba(134,84,50,0.55)' : 'rgba(96,104,78,0.5)'; g.lineWidth = 1 + R(); g.beginPath(); let a = x + R() * w * 0.4, b = y; g.moveTo(a, b); while (b < y + h) { a += (R() - 0.3) * 22; b += 6 + R() * 14; g.lineTo(a, b); } g.stroke(); } if (R() < 0.3) { g.fillStyle = 'rgba(150,98,62,0.7)'; const s = R() < 0.5 ? x : x + w, e = s === x ? 1 : -1; g.beginPath(); g.moveTo(s, y); g.lineTo(s + e * (14 + R() * 18), y); g.lineTo(s, y + 10 + R() * 16); g.fill(); } g.restore(); g.strokeStyle = 'rgba(110,98,78,0.5)'; g.lineWidth = 1.4; g.strokeRect(x, y, w, h); x += w; } y += h; } soft(50, 0.05, 40); dots(700, 0.06, 1.3); }
  if (kind === 'oak') { for (let i = 0; i < 4; i++) { const v = 0.92 + R() * 0.14; g.fillStyle = `rgb(${158 * v | 0},${146 * v | 0},${124 * v | 0})`; g.fillRect(i * 128, 0, 128, N); for (let k = 0; k < 34; k++) { g.strokeStyle = `rgba(${R() < 0.6 ? '84,72,54' : '214,204,182'},${0.12 + R() * 0.22})`; g.lineWidth = 0.6 + R() * 1.6; const x = i * 128 + R() * 128; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + R() * 10 - 5, N / 3, x + R() * 10 - 5, N * 0.66, x, N); g.stroke(); } g.fillStyle = 'rgba(40,32,22,0.55)'; g.fillRect(i * 128, 0, 2, N); } }
  return c; });
export function build(ctx) { return roomLight(ctx, { box: [-3, 3, 0, 3, -3, 3], amb: 0.6, lamp: [[0, 2.6, 0, 0.8]] }).mat(sheet('plaster'), { per: [2, 2] }); }
