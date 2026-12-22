// Plain rooms: walls, floors and ceilings whose light is worked out by place in the shader, so that a room costs little and no
// lamp is added to the scene. Daylight comes from its windows and doors, by night from its lamps; corners lie in shade.
//   const R = roomLight(ctx, { box: [x0, x1, y0, y1, z0, z1], win: [[x, y, z, k], ...6], lamp: [[x, y, z, k], ...4], row: k, amb })
//   R.mat(map, { col, per, two })     a material lit by that room's light
import { CanvasTexture, Color, DoubleSide, MeshBasicMaterial, RepeatWrapping, SRGBColorSpace, Vector3, Vector4 } from 'three';
import { shared } from './context.js';
import { canvas } from './sheets.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/room-kit', name: { fa: 'مصالح اتاق‌های ساده', en: 'Materials of the plain rooms' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1, d: 1, h: 0 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-other-rooms'],
  budget: { tris: 0, textures: 5 },
};
const GLSL = `{ vec3 rn = normalize(cross(dFdx(vRoom), dFdy(vRoom))); vec3 e = uAmb * mix(vec3(0.86, 0.93, 1.0), vec3(1.0, 0.86, 0.66) * 0.55, uDark);
  for (int i = 0; i < 6; i++) { vec3 d = uWin[i].xyz - vRoom; float q = dot(d, d); e += vec3(0.92, 0.97, 1.0) * (1.0 - uDark) * uWin[i].w * (0.45 + 0.55 * abs(dot(normalize(d), rn))) / (1.0 + q * 0.11); }
  for (int i = 0; i < 4; i++) { vec3 d = uLmp[i].xyz - vRoom; float q = dot(d, d); e += vec3(1.0, 0.87, 0.68) * mix(0.25, 1.0, uDark) * uLmp[i].w * (0.4 + 0.6 * abs(dot(normalize(d), rn))) / (1.0 + q * 0.13); }
  e += vec3(0.92, 0.97, 1.0) * (1.0 - uDark) * uRow * (exp((uMin.x - vRoom.x) * 0.13) + exp((vRoom.x - uMax.x) * 0.13));
  vec3 a = smoothstep(vec3(-0.05), vec3(0.9), min(vRoom - uMin, uMax - vRoom)), w = abs(rn); vec3 k = mix(vec3(0.66) + 0.34 * a, vec3(1.0), smoothstep(0.5, 0.9, w)); diffuseColor.rgb *= e * k.x * k.y * k.z; }`;
export function roomLight(ctx, o) {
  const { S } = shared(ctx), [x0, x1, y0, y1, z0, z1] = o.box, pad = (L = [], n) => Array.from({ length: n }, (_, i) => new Vector4(...(L[i] || [0, 0, 0, 0])));
  const U = { uWin: { value: pad(o.win, 6) }, uLmp: { value: pad(o.lamp, 4) }, uMin: { value: new Vector3(x0, y0, z0) }, uMax: { value: new Vector3(x1, y1, z1) }, uAmb: { value: o.amb ?? 0.3 }, uRow: { value: o.row ?? 0 }, uDark: S.U.uLamp };
  return { mat(map, p = {}) {
    const t = map && p.per ? map.clone() : map; if (t && p.per) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1 / p.per[0], 1 / p.per[1]); t.needsUpdate = true; }
    const m = new MeshBasicMaterial({ map: t || null, color: new Color(p.col ?? '#ffffff'), side: p.two ? DoubleSide : 0 }); m.name = 'room';
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRoom;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoom = (modelMatrix * vec4(position, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uWin[6]; uniform vec4 uLmp[4]; uniform vec3 uMin, uMax; uniform float uAmb, uRow, uDark; varying vec3 vRoom;').replace('#include <color_fragment>', '#include <color_fragment>\n' + GLSL); };
    m.customProgramCacheKey = () => 'alaeddin-room'; return m; } };
}
const KEPT = new Map();
const kept = (k, make) => { if (!KEPT.has(k)) { const t = new CanvasTexture(make()); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; KEPT.set(k, t); } return KEPT.get(k); };
// 'plaster' 2 m: a barely uneven white coat; 'slabs' 1.6 m: pale stone in four slabs; 'lozenge' 0.6 m: pale marble with a dark
// lozenge at each corner (ap-library); 'patch' 2 m: stone cut in uneven pieces, cream, grey and green (ap-museum); 'oak' 1.2 m: grey oak boards
export const sheet = (kind) => kept(kind, () => {
  const N = 512, [c, g] = canvas(N, N), R = rng(kind.length * 31 + 7), dots = (n, a, r) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '70,60,50' : '255,252,244'},${a * R()})`; g.beginPath(); g.arc(R() * N, R() * N, r * (0.3 + R()), 0, 7); g.fill(); } }, soft = (n, a, r) => { for (let i = 0; i < n; i++) { const x = R() * N, y = R() * N, q = r * (0.5 + R()), c = R() < 0.5 ? '96,84,70' : '255,252,244', k = a * R(); for (const X of [x - N, x, x + N]) for (const Z of [y - N, y, y + N]) { if (X + q < 0 || X - q > N || Z + q < 0 || Z - q > N) continue; const s = g.createRadialGradient(X, Z, 0, X, Z, q); s.addColorStop(0, `rgba(${c},${k})`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.fillRect(X - q, Z - q, q * 2, q * 2); } } };
  if (kind === 'plaster') { g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, N, N); soft(90, 0.05, 90); dots(1400, 0.05, 1.6); }
  if (kind === 'slabs') { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 0.95 + R() * 0.07; g.fillStyle = `rgb(${212 * v | 0},${203 * v | 0},${188 * v | 0})`; g.fillRect(i * 256, j * 256, 256, 256); } soft(120, 0.07, 46); dots(1600, 0.09, 1.5); g.fillStyle = 'rgba(96,84,70,0.6)'; for (const p of [0, 256]) { g.fillRect(p, 0, 2, N); g.fillRect(0, p, N, 2); } }
  if (kind === 'lozenge') { g.fillStyle = '#d6d6d0'; g.fillRect(0, 0, N, N); soft(90, 0.12, 60); g.strokeStyle = 'rgba(120,120,116,0.7)'; g.lineWidth = 2; g.strokeRect(0, 0, N, N); g.fillStyle = '#26282c'; for (const x of [0, N]) for (const y of [0, N]) { g.beginPath(); g.moveTo(x - 78, y); g.lineTo(x, y - 78); g.lineTo(x + 78, y); g.lineTo(x, y + 78); g.fill(); } }
  if (kind === 'patch') { let y = 0; while (y < N) { const h = Math.min(N - y, 40 + R() * 44); let x = 0; while (x < N) { const w = Math.min(N - x, 60 + R() * 130), t = [[214, 205, 184], [198, 196, 184], [178, 188, 168], [222, 216, 200]][Math.floor(R() * 4)], v = 0.92 + R() * 0.12; g.fillStyle = `rgb(${t.map((q) => q * v | 0)})`; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(110,100,84,0.55)'; g.strokeRect(x, y, w, h); x += w; } y += h; } soft(80, 0.08, 40); dots(900, 0.09, 1.5); }
  if (kind === 'spines') { g.fillStyle = '#1c1612'; g.fillRect(0, 0, N, N); const C = ['#2f5d8a', '#3f7a52', '#d8d2c0', '#8a3a30', '#c9b27a', '#1f3f6a', '#5a8f9a', '#e6e2d6', '#4a4a52', '#2f6f4a']; for (let r = 0; r < 2; r++) { let x = 0; while (x < N - 6) { const w = 9 + R() * 20, h = 186 + R() * 62, y = (r + 1) * 256; if (R() < 0.05) { x += w; continue; } g.fillStyle = C[Math.floor(R() * C.length)]; g.fillRect(x, y - h, w - 1.5, h); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + w - 4, y - h, 2.5, h); g.fillStyle = '#f0ede2'; g.fillRect(x + 1.5, y - 52, w - 5, 24); g.fillStyle = 'rgba(240,226,180,0.75)'; g.fillRect(x + w * 0.35, y - h + 22, w * 0.25, h * 0.36); x += w; } } }
  if (kind === 'oak') { for (let i = 0; i < 4; i++) { const v = 0.92 + R() * 0.14; g.fillStyle = `rgb(${158 * v | 0},${146 * v | 0},${124 * v | 0})`; g.fillRect(i * 128, 0, 128, N); for (let k = 0; k < 34; k++) { g.strokeStyle = `rgba(${R() < 0.6 ? '84,72,54' : '214,204,182'},${0.12 + R() * 0.22})`; g.lineWidth = 0.6 + R() * 1.6; const x = i * 128 + R() * 128; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + R() * 10 - 5, N / 3, x + R() * 10 - 5, N * 0.66, x, N); g.stroke(); } g.fillStyle = 'rgba(40,32,22,0.55)'; g.fillRect(i * 128, 0, 2, N); } }
  return c; });
export function build(ctx) { return roomLight(ctx, { box: [-3, 3, 0, 3, -3, 3], amb: 0.6, lamp: [[0, 2.6, 0, 0.8]] }).mat(sheet('plaster'), { per: [2, 2] }); }
