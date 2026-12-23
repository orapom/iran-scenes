// Pieces of cloth of two weaves, inventory 146 (photo c2016-32): strips of brown and dark grey-brown plain weave with torn, frayed edges, laid on a white backing cut round
// them, on black. A picture on a flat board: the weave is drawn thread by thread, its shape is read from the photo only in the large.
import { BoxGeometry, Group, Mesh, PlaneGeometry } from 'three';
import { mat, picture } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/textile', name: { fa: 'قطعات پارچه', en: 'Textile pieces' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.5, d: 0.012, h: 0.5 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-museum'], budget: { tris: 20 } };
export const card = { object: ['قطعات پارچه با دو بافت متفاوت', 'Textile pieces, with two different texture'], material: ['الیاف', 'Fiber'], no: ['۱۴۶', '146'] };
// [middle x, top, bottom, width, dark?] of each strip, 0-1 of the board
const STRIPS = [[0.17, 0.12, 0.95, 0.13, 0], [0.3, 0.05, 0.97, 0.14, 0], [0.43, 0.2, 0.93, 0.1, 1], [0.545, 0.1, 0.55, 0.1, 1], [0.55, 0.6, 0.93, 0.1, 1], [0.65, 0.04, 0.42, 0.09, 1], [0.69, 0.46, 0.86, 0.1, 1], [0.79, 0.12, 0.62, 0.1, 1]];
function draw(g, W, H, r) {
  g.fillStyle = '#17130f'; g.fillRect(0, 0, W, H); const edge = (s, side, y, big) => W * (s[0] + side * (s[3] / 2 * (0.86 + 0.2 * Math.sin(y * 21 + s[0] * 40)) + big)) + Math.sin(y * 47 + side) * W * 0.004;
  g.fillStyle = '#dedad0'; for (const s of STRIPS) { g.beginPath(); for (let i = 0; i <= 40; i++) { const y = s[1] - 0.02 + (s[2] - s[1] + 0.04) * i / 40; g.lineTo(edge(s, -1, y, 0.03), y * H); } for (let i = 40; i >= 0; i--) { const y = s[1] - 0.02 + (s[2] - s[1] + 0.04) * i / 40; g.lineTo(edge(s, 1, y, 0.03), y * H); } g.fill(); }
  for (const s of STRIPS) { const base = s[4] ? [74, 60, 42] : [140, 90, 48], q = W / (s[4] ? 230 : 170);
    for (let y = s[1] * H; y < s[2] * H; y += q) { const v = y / H, a = edge(s, -1, v, 0), b = edge(s, 1, v, 0), sag = Math.sin(v * 30) * 3; for (let x = a; x < b; x += q) { if (Math.sin(x * 0.05 + y * 0.021) * Math.sin(y * 0.037 + s[0] * 9) > 0.86) continue; const on = (Math.round(x / q) + Math.round(y / q)) % 2, k = (on ? 1.18 : 0.72) * (0.8 + 0.4 * r()) * (0.85 + 0.25 * Math.sin(x * 0.02 + y * 0.013)); g.fillStyle = `rgb(${base.map((c) => Math.min(255, c * k)).join()})`; g.fillRect(x, y + sag * Math.sin(x * 0.03), on ? q * 1.15 : q * 0.9, on ? q * 0.72 : q); }
      for (const [e, d] of [[a, -1], [b, 1]]) if (r() < 0.55) { g.strokeStyle = `rgba(${base.map((c) => c * (0.7 + 0.5 * r())).join()},0.9)`; g.lineWidth = q * 0.45; g.beginPath(); g.moveTo(e, y); g.quadraticCurveTo(e + d * r() * 16, y + (r() - 0.5) * 12, e + d * r() * 26, y + (r() - 0.3) * 24); g.stroke(); } } }
}
export function build() { const g = new Group(), m = mat({ map: picture(1024, 1024, draw, 146), roughness: 0.95 }), f = new Mesh(new PlaneGeometry(0.5, 0.5), m), b = new Mesh(new BoxGeometry(0.52, 0.52, 0.012), mat({ color: '#17130f' })); f.position.set(0, 0.26, 0.0065); b.position.y = 0.26; g.add(b, f); return g; }
