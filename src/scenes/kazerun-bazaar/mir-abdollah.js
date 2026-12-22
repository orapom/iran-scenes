// The shrine of Sayyed Mir Abdollah behind the Sang-farsh market: a low front of yellow brick with lozenges, a pierced panel and
// green steel doors, a green tile with the shrine's name over the door, and on the flat roof a whitewashed eight-sided base with
// small arches carrying a round drum that stands open, without its dome (com-view-of-kazerun-18, 2024). The inside was not seen.
import { Group, CanvasTexture, SRGBColorSpace, MeshLambertMaterial } from 'three';
import { Bufs } from './geo.js';
import { mats, patch } from './mats.js';

export const meta = {
  id: 'kazerun-bazaar/mir-abdollah', name: { fa: 'امامزاده سید میرعبدالله', en: 'Shrine of Sayyed Mir Abdollah' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 18, d: 14, h: 7.7 }, sources: ['places/kazerun-bazaar/NOTES.md#shrine-of-sayyed-mir-abdollah'], budget: { tris: 9000 },
};
// local frame: x to the right as seen from the alley, 0 at the brick front's middle; z towards the alley
export const SHRINE = { x: -200.5, z: -20.8, yaw: Math.atan2(-0.665, -0.747) };
const S = Math.sin(SHRINE.yaw), C = Math.cos(SHRINE.yaw);
export const inShrine = (x, z, pad = 0) => { const a = x - SHRINE.x, b = z - SHRINE.z, u = a * C - b * S, v = a * S + b * C; return u > -10.5 - pad && u < 6.4 + pad && v < 0.4 + pad && v > -14 - pad; };
const H = 4.4, LIME = [0.92, 0.9, 0.85], GR = [0.01, 0.17, 0.07], WH = [0.78, 0.76, 0.7];

export function shrine(B) {
  const k = B.of('mi-brick'), p = B.of('paint'), hw = 6.25, o = { col: [1, 1, 1], sky: 0.95, lamp: 0.35 }, q = (x0, y0, x1, y1, z = 0) => k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], { ...o, uv: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] });
  q(-hw, 0, hw, H); for (let i = 0; i < 2; i++) p.box(0, H - 0.02 + i * 0.05, -0.05, hw * 2 + 0.1, 0.05, 0.3 - i * 0.1, { col: [0.6, 0.58, 0.5] });
  for (let j = 0; j < 5; j++) for (let i = 0; i < 26; i++) { const t = ((i * 13 + j * 29) % 11) / 11; k.box(-6 + i * 0.245 + (j % 2) * 0.1, H - 0.74 + j * 0.1, 0.004, 0.2 + t * 0.04, 0.075 + t * 0.012, 0.012 + t * 0.03, { col: [0.6 + t * 0.2, 0.48 + t * 0.14, 0.4 + t * 0.1], sky: 0.9, lamp: 0.3 }); }   // a stretch of older, rougher brick under the coping
  const loz = (x, y, r) => { const N = 9; for (let i = 0; i < N; i++) { const w = r * (1 - Math.abs(i / (N - 1) * 2 - 1)) + 0.05; k.box(x, y + (i - N / 2) * 0.128, 0.004, w * 2, 0.126, 0.016, { col: [0.9, 0.84, 0.76], sky: 0.9, lamp: 0.35 }); } };
  loz(-4.85, 2.75, 0.42); loz(-0.55, 2.75, 0.42); for (const x of [1.25, 5.1]) for (const e of [-1, 1]) for (let i = 0; i < 4; i++) k.box(x, 3.05 + e * (0.05 + i * 0.075), 0.015, (0.12 + i * 0.13) * 2, 0.04, 0.03, { col: [0.7, 0.62, 0.55], sky: 0.9, lamp: 0.35 });
  for (let j = 0; j < 9; j++) for (let i = 0; i < 13; i++) { const x = 2.35 + i * 0.15 + (j % 2) * 0.075; p.box(x, 2.55 + j * 0.105, 0.002, 0.075, 0.07, 0.012, { col: [0.05, 0.035, 0.015], sky: 0.7, lamp: 0.2 }); k.box(x + 0.075, 2.55 + j * 0.105, 0.025, 0.06, 0.085, 0.05, { col: [0.85, 0.75, 0.6], sky: 0.9, lamp: 0.35 }); }   // the pierced panel
  const leaf = (x0, x1, y0, y1, n, arch) => {   // green steel: frame, bars, a sheet behind
    const m = (x0 + x1) / 2; p.box(m, y0, 0.01, x1 - x0, y1 - y0, 0.03, { col: [0.012, 0.03, 0.02], sky: 0.7, lamp: 0.3, skip: '' }); for (const [a, b] of [[x0, y0], [x0, y1 - 0.06]]) p.box(m, b, 0.03, x1 - x0, 0.06, 0.07, { col: GR, lamp: 0.4 }); for (let i = 0; i <= n; i++) p.box(x0 + (x1 - x0) * i / n, y0, 0.03, 0.045, y1 - y0, 0.06, { col: GR, lamp: 0.4 }); for (const v of [0.33, 0.66]) p.box(m, y0 + (y1 - y0) * v, 0.03, x1 - x0, 0.035, 0.055, { col: GR, lamp: 0.4 });
    if (arch) for (const e of [-1, 1]) { const c = m + e * (x1 - x0) / 4, r = (x1 - x0) / 4 - 0.07; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI, b = (i + 1) / 8 * Math.PI; p.bar([c + Math.cos(a) * r, 1.55 + Math.sin(a) * r * 1.3, 0.05], [c + Math.cos(b) * r, 1.55 + Math.sin(b) * r * 1.3, 0.05], 0.035, { col: [0.45, 0.5, 0.42], lamp: 0.4 }); } p.box(c, 0.12, 0.05, r * 1.9, 1.35, 0.02, { col: [0.02, 0.24, 0.12], lamp: 0.4 }); }
  };
  leaf(-3.22, -1.85, 0.05, 2.15, 2, true); leaf(-3.22, -1.85, 2.15, 2.5, 6); leaf(2.25, 3.72, 0.95, 2.25, 8);
  for (const x of [-4.95, -0.55]) { const N = 10; for (let i = 0; i < N; i++) { const a = i / N * Math.PI, b = (i + 1) / N * Math.PI, r = 0.36; p.quad([x + Math.cos(b) * r, 0.9, 0.02], [x + Math.cos(a) * r, 0.9, 0.02], [x + Math.cos(a) * r, 1.25 + Math.sin(a) * r, 0.02], [x + Math.cos(b) * r, 1.25 + Math.sin(b) * r, 0.02], { col: GR, lamp: 0.35 }); } for (let i = -1; i < 2; i++) p.box(x + i * 0.17, 0.9, 0.035, 0.03, 0.62, 0.03, { col: [0.02, 0.26, 0.12], lamp: 0.4 }); }
  for (const e of [-0.5, 0, 0.5]) p.bar([-2.53 + e, 3.56 - Math.abs(e) * 0.45, 0.28], [-2.53 + e * 1.5, H + 0.04, 0.05], 0.02, { col: [0.05, 0.05, 0.05] });
  // to the left a pilaster of grey tile and the steel gate of the next house (blank here: the real one carries a name)
  p.box(-6.75, 0, -0.1, 1, H - 0.05, 0.3, { col: [0.24, 0.23, 0.2], lamp: 0.3 }); p.box(-8.85, 0, -0.1, 3.2, 2.7, 0.08, { col: [0.62, 0.55, 0.44], lamp: 0.3 }); for (let i = 0; i <= 8; i++) p.box(-10.4 + i * 0.39, 2.7, -0.1, 0.035, 1.5, 0.035, { col: [0.6, 0.54, 0.42], lamp: 0.3 }); for (const y of [0.9, 1.8, 2.7, 4.17]) p.box(-8.85, y, -0.05, 3.2, 0.05, 0.05, { col: [0.5, 0.44, 0.35], lamp: 0.3 });
  // flat roof, side walls, back
  const h = B.of('house'), r0 = H - 0.12; h.quad([-10.4, r0, -0.1], [hw, r0, -0.1], [hw, r0, -14], [-10.4, r0, -14], { col: WH }); for (const [a, b, c, d] of [[hw, 0, hw, -14], [hw, -14, -10.4, -14], [-10.4, -14, -10.4, 0]]) h.quad([a, 0, b], [c, 0, d], [c, H, d], [a, H, b], { col: [0.8, 0.72, 0.58], lamp: 0.1 });
  // the base and the drum, broken on the alley side; its place from the ring on the satellite image
  const dx = -0.2, dz = -9.3, W = B.of('white'), N = 8, R = 2.95, y1 = r0 + 1.15, ring = (r, y) => Array.from({ length: N }, (_, i) => { const a = (i + 0.5) / N * Math.PI * 2; return [dx + Math.sin(a) * r, y, dz + Math.cos(a) * r]; }), b0 = ring(R, r0), b1 = ring(R - 0.06, y1), b2 = ring(2, y1 + 0.06);
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, A = b0[i], D = b0[j], a = (i + 1) / N * Math.PI * 2, m = [(A[0] + D[0]) / 2 + Math.sin(a) * 0.02, (A[2] + D[2]) / 2 + Math.cos(a) * 0.02]; W.quad(A, D, b1[j], b1[i], { col: LIME, lamp: 0.1 }); W.quad(b1[i], b1[j], b2[j], b2[i], { col: LIME, lamp: 0.1 }); p.box(m[0], r0 + 0.1, m[1], 0.62, 0.42, 0.03, { yaw: a, col: [0.03, 0.025, 0.02], skip: '' }); for (let t = 0; t < 6; t++) { const v = (t + 0.5) / 6 * Math.PI; p.box(m[0] + Math.cos(a) * Math.cos(v) * 0.16, r0 + 0.5, m[1] - Math.sin(a) * Math.cos(v) * 0.16, 0.3, Math.sin(v) * 0.24, 0.03, { yaw: a, col: [0.03, 0.025, 0.02], skip: '' }); } }
  const M = 40, top = (a) => { const e = Math.abs(((a / Math.PI / 2 - 0.93 + 1.5) % 1) - 0.5); return y1 + 2.15 - (e < 0.035 ? 1.05 : e < 0.06 ? 0.4 : 0) + 0.03 * Math.sin(a * 9); };
  for (let i = 0; i < M; i++) { const a = i / M * Math.PI * 2, b = (i + 1) / M * Math.PI * 2, P = (t, r, y) => [dx + Math.sin(t) * r, y, dz + Math.cos(t) * r], y = Math.min(top(a), top((a + b) / 2)), c = i % 4 === 0 ? [0.74, 0.73, 0.69] : LIME; W.quad(P(a, 2.15, y1), P(b, 2.15, y1), P(b, 2.12, y), P(a, 2.12, y), { col: c, lamp: 0.1 }); W.quad(P(b, 1.8, y1 - 0.9), P(a, 1.8, y1 - 0.9), P(a, 1.8, y), P(b, 1.8, y), { col: [0.6, 0.58, 0.52], sky: 0.5 }); W.quad(P(a, 2.12, y), P(b, 2.12, y), P(b, 1.8, y), P(a, 1.8, y), { col: LIME }); }
  for (const [x, z] of [[-3.7, -2.4], [-1.6, -8.5], [-0.9, -12.6], [-3, -12.2]]) p.lathe(x, r0, z, [[0.07, 0], [0.07, 1.1], [0.1, 1.12], [0.1, 1.2], [0.01, 1.22]], 8, { col: [0.6, 0.6, 0.57] });   // vent pipes
  for (const [x, z] of [[-1.9, -2.6], [-0.85, -2.8]]) { p.box(x, r0, z, 0.95, 1, 0.9, { col: [0.55, 0.57, 0.55] }); p.box(x, r0 + 0.12, z, 0.8, 0.75, 0.94, { col: [0.3, 0.22, 0.13] }); }   // two coolers
}
function brick() {   // thin courses of yellow brick
  const c = document.createElement('canvas'), x = c.getContext('2d'), n = 512; c.width = c.height = n; x.fillStyle = '#6f6146'; x.fillRect(0, 0, n, n); for (let j = 0; j < 32; j++) for (let i = -1; i < 8; i++) { const k = 0.9 + ((i * 37 + j * 91) % 17) / 17 * 0.13; x.fillStyle = `rgb(${182 * k},${154 * k},${100 * k})`; x.fillRect((i + (j % 2) * 0.5) * 64 + 1, j * 16 + 3, 62, 12); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.repeat.set(0.5, 0.5); t.anisotropy = 8; t.colorSpace = SRGBColorSpace; return t;
}
function plate() {   // the tile over the door: the shrine's name as it stands there
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 320; x.fillStyle = '#0f4f43'; x.fillRect(0, 0, 512, 320); x.direction = 'rtl'; x.textAlign = 'center'; const f = 'Tahoma, "Geeza Pro", "Noto Naskh Arabic", sans-serif'; x.fillStyle = '#d9b23a'; x.font = `bold 46px ${f}`; x.fillText('بقعه متبرکه', 256, 150); x.fillStyle = '#f2efe6'; x.font = `bold 50px ${f}`; x.fillText('امامزاده آقا سید میرعبدالله', 256, 245, 470);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
export function shrineAt(M) {
  M['mi-brick'] ||= patch(new MeshLambertMaterial({ map: brick(), vertexColors: true })); M['mi-plate'] ||= patch(new MeshLambertMaterial({ map: plate(), vertexColors: true }));
  const B = new Bufs(), g = new Group(), t = B.of('mi-plate'), N = 14, X = -2.53, w = 0.66; shrine(B);
  const y = (u) => 2.72 + 0.42 + 0.42 * Math.pow(1 - Math.abs(u), 0.6); for (let i = 0; i < N; i++) { const a = i / N * 2 - 1, b = (i + 1) / N * 2 - 1, uv = (u, v) => [(u + 1) / 2, (v - 2.72) / 0.84]; t.quad([X + a * w, 2.72, 0.3], [X + b * w, 2.72, 0.3], [X + b * w, y(b), 0.3], [X + a * w, y(a), 0.3], { uv: [uv(a, 2.72), uv(b, 2.72), uv(b, y(b)), uv(a, y(a))], sky: 1, lamp: 0.7 }); B.of('paint').bar([X + a * w, y(a), 0.3], [X + b * w, y(b), 0.3], 0.05, { col: [0.7, 0.7, 0.66], lamp: 0.4 }); }
  B.meshes(M, g); g.name = 'mir-abdollah'; g.position.set(SHRINE.x, 0, SHRINE.z); g.rotation.y = SHRINE.yaw; g.updateMatrixWorld(true); return g;
}
export function build(ctx) { const g = shrineAt(mats(ctx)); g.position.set(0, 0, 0); g.rotation.y = 0; const o = new Group(); o.add(g); return o; }
