// The park gate of yellow brick: two arches with a pier between, its top line sweeping up from the side piers to a tall
// finial; the carved marble plaque over the pier, with only the words that were read with certainty.
import { Group, Shape, Path, ShapeUtils, Mesh, PlaneGeometry, MeshLambertMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { patch } from './light.js';
import { GATE } from './site.js';
export const meta = {
  id: 'tang-e-tikab/gate', name: { fa: 'سردر پارک', en: 'Park gate' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 4.6, d: 7, h: 7.9 }, sources: ['places/tang-e-tikab/NOTES.md#gate-and-tunnel', 'places/tang-e-tikab/NOTES.md#name-and-place'], budget: { tris: 6000 },
};
export const GATE_TURN = GATE.turn;   // its front looks west-south-west, down the forecourt
function plaque() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 360; const g = c.getContext('2d'); g.fillStyle = '#d8d3c8'; g.fillRect(0, 0, 1024, 360);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${120 + Math.random() * 60},${115 + Math.random() * 55},${100 + Math.random() * 50},.10)`; g.fillRect(Math.random() * 1024, Math.random() * 360, 3 + Math.random() * 6, 2 + Math.random() * 4); }
  g.strokeStyle = '#a59f92'; g.lineWidth = 6; g.strokeRect(14, 14, 996, 332); g.lineWidth = 2; g.strokeRect(34, 34, 956, 292);
  g.direction = 'rtl'; g.textAlign = 'center'; const t = (s, x, y, f, w = 400) => { g.font = `${w} ${f}px "Noto Nastaliq Urdu","IranNastaliq","Geeza Pro",Vazirmatn,serif`; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(s, x - 2, y - 2); g.fillStyle = '#2b2724'; g.fillText(s, x, y); };
  t('بسم الله الرحمن الرحیم', 512, 82, 34); t('پارک بزرگ طالقانی', 512, 205, 104, 700); t('تنگ تیکاب', 512, 268, 44); t('تأسیس', 640, 312, 30); t('۱۳۷۶', 384, 312, 30);
  const x = new CanvasTexture(c); x.colorSpace = SRGBColorSpace; x.anisotropy = 8; return x;
}
export function build(ctx) {
  const g = new Group(), k = new Kit(), f = new Kit(), D = 0.85; k.at(GATE.x, GATE.y, GATE.z, GATE_TURN).of(6);
  const s = new Shape(); s.moveTo(-3.45, -0.5); s.lineTo(3.45, -0.5); s.lineTo(3.45, 4.15); s.bezierCurveTo(2.6, 3.55, 1.0, 3.75, 0.42, 5.35); s.lineTo(-0.42, 5.35); s.bezierCurveTo(-1.0, 3.75, -2.6, 3.55, -3.45, 4.15); s.closePath();
  for (const e of [-1, 1]) { const h = new Path(), c = e * 1.72, w = 1.32; h.moveTo(c - w, -0.5); h.lineTo(c + w, -0.5); h.lineTo(c + w, 1.55); for (let i = 1; i < 16; i++) { const a = i / 16 * Math.PI; h.lineTo(c + Math.cos(a) * w, 1.55 + Math.sin(a) * 1.4); } h.lineTo(c - w, 1.55); h.closePath(); s.holes.push(h); }
  const { shape, holes } = s.extractPoints(14), F = ShapeUtils.triangulateShape(shape, holes), all = shape.concat(...holes);
  for (const [a, b, c] of F) for (const e of [1, -1]) { const q = [a, b, c].map((i) => [all[i].x, all[i].y, e * D / 2]), u = [a, b, c].map((i) => [all[i].x, all[i].y]); k.tri(...q, [0, 0, e], ...u); }
  for (const R of [shape, ...holes]) { let L = 0; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], l = Math.hypot(b.x - a.x, b.y - a.y); if (l < 1e-6) continue; const inHole = R !== shape, area = ShapeUtils.area(R) > 0 ? 1 : -1, n = [(b.y - a.y) / l * area * (inHole ? -1 : 1), -(b.x - a.x) / l * area * (inHole ? -1 : 1), 0], A = [a.x, a.y, D / 2], B = [b.x, b.y, D / 2], C = [b.x, b.y, -D / 2], E = [a.x, a.y, -D / 2]; k.tri(A, B, C, n, [0, L], [0, L + l], [D, L + l]); k.tri(A, C, E, n, [0, L], [D, L + l], [D, L]); L += l; } }
  for (const [x, h, r] of [[-3.5, 4.25, 0.4], [3.5, 4.25, 0.4], [0, 1.55, 0.46]]) { k.of(6); k.tube([[x, -0.5, 0, r], [x, h, 0, r]], 20); if (x) { k.tube([[x, h, 0, r + 0.06], [x, h + 0.1, 0, r + 0.06]], 20); k.tube([[x, h + 0.08, 0, r * 0.72], [x, h + 0.2, 0, r * 0.98], [x, h + 0.42, 0, r * 1.02], [x, h + 0.62, 0, r * 0.72], [x, h + 0.74, 0, 0.02]], 18); } }
  k.tube([[0, 5.1, 0, 0.42], [0, 6.5, 0, 0.395]], 18); k.tube([[0, 6.5, 0, 0.45], [0, 6.6, 0, 0.45]], 18); k.tube([[0, 6.58, 0, 0.30], [0, 6.74, 0, 0.41], [0, 7.0, 0, 0.43], [0, 7.22, 0, 0.32], [0, 7.36, 0, 0.14], [0, 7.4, 0, 0.02]], 18);
  k.of(5).color('#d9d2c2').box(0, 3.32, D / 2 + 0.03, 1.86, 0.74, 0.06); g.add(k.mesh(stone(ctx), 'gate'));
  // the turquoise leaf in one arch, and bollards in the other
  f.at(GATE.x, GATE.y, GATE.z, GATE_TURN).of(0).color('#56a9a4'); for (let i = 0; i <= 12; i++) f.tube([[-2.95 + i * 0.2, 0.12, 0.1, 0.018], [-2.95 + i * 0.2, 1.2, 0.1, 0.018]], 5); for (const y of [0.12, 1.2]) f.tube([[-3.0, y, 0.1, 0.03], [-0.5, y, 0.1, 0.03]], 6);
  f.color('#e6e4dc'); for (let i = 0; i < 4; i++) { const x = 0.85 + i * 0.58; f.tube([[x - 0.14, 0, 0.3, 0.035], [x - 0.14, 0.9, 0.3, 0.035], [x - 0.07, 1.0, 0.3, 0.035], [x + 0.07, 1.0, 0.3, 0.035], [x + 0.14, 0.9, 0.3, 0.035], [x + 0.14, 0, 0.3, 0.035]], 6); } g.add(f.mesh(plain(ctx), 'gate-leaf'));
  const m = new Mesh(new PlaneGeometry(1.74, 0.62), patch(new MeshLambertMaterial({ map: plaque() }), { key: 'plaque' })); m.position.set(0, 3.32, D / 2 + 0.075); const h = new Group(); h.position.set(GATE.x, GATE.y, GATE.z); h.rotation.y = GATE_TURN; h.add(m); g.add(h); return g;
}
