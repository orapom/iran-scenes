// The arcades of the Payambar-e Azam (Jame Razavi) courtyard: buff brick with glazed dots, tall single pointed arches with
// white stalactite hoods and blue-and-white spandrels, between them narrow bays with a window over a niche, a dado of
// dark green star tile (photos air5, itto mashhad-imam-reza-shrine-2020). One arch bay and one window bay, instanced.
import { Group, InstancedMesh, Matrix4, Mesh } from 'three';
import { box, deep, merge, planarUV, plate, reveal } from './geo.js';
import { mats } from './mats.js';
import { archPts, painter, rectPts } from '../paint.js';
export const meta = {
  id: 'imam-reza-shrine/razavi-range', name: { fa: 'رواق صحن جامع رضوی', en: 'Arcade of the Jame Razavi courtyard' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 36, d: 9, h: 11 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#arcades'], budget: { tris: 6000 },
};
const H0 = 11, W = { arch: 7.6, win: 4.4 }, D = { arch: 2.6, win: 0.7 };
const HOLES = { arch: [archPts(-2.6, 2.6, 0, 5.1, 14, 0.14)], win: [archPts(-0.85, 0.85, 1.5, 2.9, 8, 0.16), archPts(-0.85, 0.85, 5.0, 7.5, 8, 0.16)] };
const GEO = {};
function geometry(k) {
  if (GEO[k]) return GEO[k]; const w = W[k], h = w / 2, uv = (g) => planarUV(g, -h, w, H0), P = HOLES[k];
  return (GEO[k] = merge([deep(uv(plate(rectPts(-h, h, 0, H0), P, 0)), 0), ...P.map((p) => deep(uv(plate(p, [], -D[k])), 1)), ...P.map((p) => reveal([...p].slice(1).concat([p[0]]), 0, -D[k], (x, y, z) => [0.5 + 0.47 * Math.sign(x || 1) + z * 0.004, y / H0]))]));
}
function paint(k) {
  const w = W[k], h = w / 2, p = painter(k === 'arch' ? 1024 : 640, 1408, w, H0, -h, k === 'arch' ? 151 : 157), a = p.a, BR = '#bfa57c', LINE = '#efeade';
  p.fill(rectPts(-h, h, 0, H0), BR, 0, 0.8, 0.6);
  // brick courses, then the glazed lozenge net of the plain fields
  for (let y = 1.3, j = 0; y < H0; y += 0.09, j++) for (let x = -h - (j % 2) * 0.13; x < h; x += 0.26) { a.fillStyle = `rgba(${p.r() < 0.5 ? '80,52,26' : '255,240,212'},${p.r() * 0.2})`; a.fillRect(p.X(x), p.Y(y + 0.075), 0.245 * p.P, 0.075 * p.PY); }
  const dot = (x, y, s, c) => { a.fillStyle = c; a.beginPath(); a.moveTo(p.X(x), p.Y(y + s)); a.lineTo(p.X(x + s), p.Y(y)); a.lineTo(p.X(x), p.Y(y - s)); a.lineTo(p.X(x - s), p.Y(y)); a.fill(); };
  for (let j = 0, y = 1.6; y < 10; y += 0.3, j++) for (let x = -h + 0.15 + (j % 2) * 0.15; x < h; x += 0.3) dot(x, y, 0.055, (j + Math.round(x / 0.3)) % 3 ? '#2f5f92' : '#2d8f98');
  const frame = (x0, x1, y0, y1) => { p.stroke(rectPts(x0, x1, y0, y1), '#2a4580', 0.2, 0.6); p.stroke(rectPts(x0, x1, y0, y1), LINE, 0.09, 0.7); };
  p.strap(rectPts(-h, h, 10.1, 10.7), { s: 0.2, bg: '#33507f', c1: LINE, c2: '#c49a55', c3: '#4b9aa6' }); p.fill(rectPts(-h, h, 10.7, H0), '#d9d2c0', 0, 0.6, 0.7); p.stroke([[-h, 10.08], [h, 10.08]], LINE, 0.07, 0.7, true);
  if (k === 'arch') {
    frame(-3.45, 3.45, 1.3, 9.85); p.arabesque(rectPts(-3.2, 3.2, 4.4, 9.6), { bg: '#5f7fae', S: 0.55, style: 1, borderCol: LINE, bw: 0.09 });
    const q = HOLES.arch[0]; p.fill(q, '#8d7a60', 0.18, 0.6, 0.6); p.arabesque(archPts(-2.6, 2.6, 0, 5.1, 14, 0.14), { border: false, bg: '#c3b18c', S: 0.5, style: 1, glow: 0.3 }); p.muqarnas(archPts(-2.6, 2.6, 4.6, 5.1, 14, 0.14), { rows: 7, base: 4.6, glow: 0.6, cell: '#efece2', line: '#7d93bd', shade: '125,120,112' });
    p.fill(archPts(-1.5, 1.5, 0, 2.5, 10, 0.16), LINE, 0.2, 0.5); p.fill(archPts(-1.35, 1.35, 0, 2.45, 10, 0.16), '#3a261a', 0.12, 0.5, 0.45); for (const x of [-0.68, 0, 0.68]) p.stroke([[x, 0], [x, 3]], '#1b110a', 0.04, 0.5, true); for (let y = 0.4; y < 2.6; y += 0.7) p.stroke([[-1.3, y], [1.3, y]], '#5b3d28', 0.05, 0.5, true);
    p.stroke(q, LINE, 0.2, 0.7); p.stroke(q, '#3d9aa4', 0.07, 0.7);
  } else {
    frame(-1.75, 1.75, 1.3, 9.85); for (const [q, y0, y1] of [[HOLES.win[0], 1.5, 4.3], [HOLES.win[1], 4.8, 9.3]]) { p.arabesque(rectPts(-1.2, 1.2, y0, y1), { bg: '#5f7fae', S: 0.42, style: 1, borderCol: LINE, bw: 0.07 }); p.fill(q, '#2a2420', 0.75, 0.3, 0.4); p.stroke(q, LINE, 0.12, 0.7); for (const x of [-0.42, 0, 0.42]) p.stroke([[x, y0], [x, y1 - 0.6]], '#5b3d28', 0.045, 0.6, true); }
    p.arabesque(rectPts(-0.9, 0.9, 9.4, 9.75), { bg: '#2f7f94', S: 0.3, style: 0, border: false });
  }
  // the dado: dark green tile with pale stars
  const holes = k === 'arch' ? [[-h, -2.6], [2.6, h]] : [[-h, h]]; for (const [x0, x1] of holes) { p.fill(rectPts(x0, x1, 0, 1.3), '#17493f', 0, 0.25, 0.6); for (let x = x0 + 0.4; x < x1; x += 0.8) { a.fillStyle = '#5fae9e'; a.beginPath(); for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8, q = i % 2 ? 0.17 : 0.3; a.lineTo(p.X(x + Math.cos(t) * q), p.Y(0.68 + Math.sin(t) * q)); } a.fill(); dot(x, 0.68, 0.09, '#e9e4d2'); } p.stroke([[x0, 1.3], [x1, 1.3]], LINE, 0.08, 0.6, true); }
  p.weather(-h, h, H0, 2); return p;
}
export function razaviRange(ctx, { segs, H = H0, d = 9 }) {
  const K = mats(ctx), L = { arch: [], win: [] }, back = [], roof = [], M = new Matrix4(), out = [];
  for (const [a, b] of segs) {
    if (b - a < 1.5) { back.push(box(a, b, 0, H, -d, 0)); continue; }
    const n = Math.max(1, Math.round((b - a - W.win) / (W.arch + W.win))), k = (b - a) / (n * (W.arch + W.win) + W.win); let x = a; // a window bay at both ends
    for (let i = 0; i <= n; i++) { L.win.push([x + W.win * k / 2, k]); x += W.win * k; if (i < n) { L.arch.push([x + W.arch * k / 2, k]); x += W.arch * k; } }
    back.push(box(a, b, 0, H - 0.5, -d, -D.arch - 0.05), box(a, b, H - 0.5, H, -0.45, -0.02)); roof.push(box(a, b, H - 0.52, H - 0.45, -d + 0.05, -0.45), box(a, b, H - 0.1, H + 0.06, -0.5, 0.12));
  }
  for (const k of ['arch', 'win']) { if (!L[k].length) continue; const m = new InstancedMesh(geometry(k), K.frontFrom(() => paint(k), 'razavi-' + k), L[k].length); L[k].forEach(([x, s], i) => m.setMatrixAt(i, M.makeScale(s, H / H0, 1).setPosition(x, 0, 0))); m.computeBoundingSphere(); m.receiveShadow = true; out.push(m); }
  const bk = new Mesh(merge(back), K.brick); bk.castShadow = bk.receiveShadow = true; out.push(bk); if (roof.length) out.push(new Mesh(merge(roof), K.roofing)); return out;
}
export function build(ctx) { const G = new Group(); G.add(...razaviRange(ctx, { segs: [[-18, 18]] })); G.name = meta.id; return G; }
