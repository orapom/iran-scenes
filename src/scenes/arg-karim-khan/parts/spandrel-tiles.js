// The painted tile panels over the door bays on both sides of the west talar: blue scrolls with green leaves and pink, violet
// and olive flowers on a pale ground, in a dark blue border that follows the panel and the arch (r0102, r0395, r0103).
import { Group, Shape, ShapeGeometry, MeshStandardMaterial } from 'three';
import { rng } from '../../../tex.js';
import { DOOR, archPoints } from '../wing-layout.js';
import { canvas, texture } from '../materials/canvas.js';
import { nightGlow } from '../materials/night-glow.js';
import { bayPlaces, instances } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/spandrel-tiles', name: { fa: 'کاشی لچکی تالار غربی', en: 'Tiled spandrels by the west talar' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 3.3, d: .01, h: 2.5 }, sources: ['inventory #30: r0102 (sun and shade), r0395, r0103'], budget: { tris: 200 },
};
const HALF = 1.65, Y0 = DOOR.spring + .02, Y1 = 7.84;
function panel() {
  const K = 300, W = Math.round(2 * HALF * K), H = Math.round((Y1 - Y0) * K), g = canvas(W, H), r = rng(9901), X = (x) => (x + HALF) * K, Y = (y) => (Y1 - y) * K;
  g.fillStyle = 'rgb(214,222,214)'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
  const flower = (x, y, s, c) => { g.fillStyle = c; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + x; g.beginPath(); g.ellipse(x + s * .55 * Math.cos(a), y + s * .55 * Math.sin(a), s * .45, s * .32, a, 0, 7); g.fill(); } g.fillStyle = 'rgb(232,214,140)'; g.beginPath(); g.arc(x, y, s * .24, 0, 7); g.fill(); };
  const C = ['rgb(176,112,120)', 'rgb(120,96,140)', 'rgb(150,148,72)', 'rgb(58,96,140)', 'rgb(190,140,110)'];
  // scrolls, mirrored about the middle
  for (const m of [-1, 1]) for (const [cx, cy, R, d] of [[.42, 7.3, .3, 1], [1.05, 7.45, .28, -1], [1.2, 6.85, .3, 1], [.72, 6.95, .22, -1], [1.42, 6.3, .2, 1], [.14, 7.62, .15, -1], [1.45, 5.8, .13, -1]]) {
    const x0 = X(m * cx), y0 = Y(cy), q = R * K; g.strokeStyle = 'rgb(44,82,120)'; g.lineWidth = 6; g.beginPath();
    for (let i = 0; i <= 50; i++) { const t = i / 50, a = m * d * t * 7.4 + 1; g.lineTo(x0 + q * (.1 + t) * Math.cos(a), y0 + q * (.1 + t) * Math.sin(a)); } g.stroke();
    for (let i = 3; i < 15; i++) { const t = i / 15, a = m * d * t * 7.4 + 1, x = x0 + q * (.1 + t) * Math.cos(a), y = y0 + q * (.1 + t) * Math.sin(a); g.save(); g.translate(x, y); g.rotate(a + (i % 2 ? .7 : 2.3)); g.fillStyle = i % 3 ? 'rgb(70,118,102)' : 'rgb(48,96,130)'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(15, -11, 32, 0); g.quadraticCurveTo(15, 9, 0, 0); g.fill(); g.restore(); if (i % 4 === 0) flower(x, y, 13 + 6 * r(), C[Math.floor(r() * 5)]); }
    flower(x0, y0, 25, C[Math.floor(r() * 5)]);
  }
  flower(X(0), Y(7.25), 34, C[0]);
  // borders: the outline of the panel and the arch
  const arch = [...archPoints(DOOR, -.1).map(([x, y]) => [x, y])], path = () => { g.beginPath(); g.moveTo(0, H); g.lineTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H); for (const [x, y] of arch) g.lineTo(X(x), Y(y)); for (const [x, y] of arch.slice().reverse()) g.lineTo(X(-x), Y(y)); g.closePath(); };
  for (const [w, c, dash] of [[62, 'rgb(236,238,230)', []], [48, 'rgb(48,72,108)', []], [16, 'rgb(150,170,186)', [10, 14]]]) { g.setLineDash(dash); g.lineCap = 'butt'; path(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
  g.setLineDash([]); g.strokeStyle = 'rgba(70,80,80,.35)'; g.lineWidth = 1.5; for (let x = 0; x < W; x += 69) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 69) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .42 }), { wash: .16 });
}
export function build(ctx, wings = null) {
  const s = new Shape(), arch = archPoints(DOOR, -.02); s.moveTo(-HALF, Y0); s.lineTo(-HALF, Y1); s.lineTo(HALF, Y1); s.lineTo(HALF, Y0); for (const [x, y] of arch) s.lineTo(x, Math.max(Y0, y)); for (const [x, y] of arch.slice(0, -1).reverse()) s.lineTo(-x, Math.max(Y0, y)); s.closePath();
  const g = new ShapeGeometry(s).toNonIndexed().translate(0, 0, -.05), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + HALF) / (2 * HALF), (p.getY(i) - Y0) / (Y1 - Y0));
  const root = new Group(), mat = panel(); root.name = 'Tiled spandrels';
  instances(root, wings ? bayPlaces(wings, (b, k) => k === 'west' && b.kind === 'door' && b.j === 0) : bayPlaces({ west: { bays: [{ u: 0, k: 1 }] } }, () => true), [['spandrel tiles', g, mat]]);
  root.userData.applyColors = (col, n) => mat.userData.setNight(n); return root;
}
