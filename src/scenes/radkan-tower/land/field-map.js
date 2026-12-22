// The map of the fields within 612 m, painted once from the traced outlines (plan.js) into one texture: red = green crop,
// green = ploughed dark earth, blue = pale fallow; the rest is smooth tan earth. Alpha-free; tracks, ditches and road verges on top.
import { CanvasTexture, LinearMipmapLinearFilter } from 'three';
import { rng } from '../../../tex.js';
import { FIELDS, FIELD_HALF as H, TRACKS, DITCHES, PONDS, ROAD_LINE } from './plan.js';

export function fieldMap() {
  const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / (2 * H), r = rng(12);
  const X = (p) => [(p[0] + H) * k, (p[1] + H) * k], path = (P, close) => { g.beginPath(); P.forEach((p, i) => { const q = X(p); i ? g.lineTo(...q) : g.moveTo(...q); }); if (close) g.closePath(); };
  g.fillStyle = 'rgb(12,30,190)'; g.fillRect(0, 0, S, S);
  // scrub on the fallow: clusters of darker dots
  for (let i = 0; i < 5200; i++) { const a = r() * S, b = r() * S, n = 2 + r() * 7; for (let j = 0; j < n; j++) { g.fillStyle = `rgba(${40 + r() * 40},${110 + r() * 60},60,0.5)`; g.fillRect(a + (r() - 0.5) * 26, b + (r() - 0.5) * 26, 1 + r() * 2.4, 1 + r() * 2.4); } }
  const C = { g: [225, 40, 10], m: [110, 90, 60], d: [40, 200, 10], s: [10, 20, 40], p: [14, 34, 200] };
  for (const { k: kind, poly } of FIELDS) {
    const q = 0.88 + r() * 0.24, [a, b, d] = C[kind].map((v) => Math.min(255, v * q)); path(poly, true); g.save(); g.clip(); g.fillStyle = `rgb(${a | 0},${b | 0},${d | 0})`; g.fill();
    // rows and passes of the plough along the longer side
    let L = 0, A = 0; poly.forEach((p, i) => { const n = poly[(i + 1) % poly.length], l = Math.hypot(n[0] - p[0], n[1] - p[1]); if (l > L) { L = l; A = Math.atan2(n[1] - p[1], n[0] - p[0]); } });
    const m = poly.reduce((s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length], [0, 0]); g.translate(...X(m)); g.rotate(A); const w = L * k;
    for (let y = -w; y < w; y += 3 + r() * 6) { g.fillStyle = r() < 0.5 ? `rgba(0,${r() < 0.5 ? 170 : 40},20,${0.05 + r() * 0.13})` : `rgba(${a | 0},${b | 0},150,${0.04 + r() * 0.12})`; g.fillRect(-w * 1.3, y, w * 2.6, 1 + r() * 3); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() * 200},${r() * 160},${60 + r() * 100},0.07)`; g.beginPath(); g.ellipse((r() - 0.5) * w, (r() - 0.5) * w, 8 + r() * 40, 5 + r() * 16, 0, 0, 7); g.fill(); }
    g.restore(); g.strokeStyle = 'rgba(60,90,130,0.7)'; g.lineWidth = 1.4; g.beginPath(); path(poly, true); g.stroke();
  }
  g.lineCap = g.lineJoin = 'round';
  const line = (P, w, s) => { path(P); g.lineWidth = w * k; g.strokeStyle = s; g.stroke(); };
  for (const d of DITCHES) line(d, 2.2, 'rgba(120,150,20,0.8)');
  for (const t of TRACKS) { line(t, 5.4, 'rgba(70,90,120,0.55)'); line(t, 3.2, 'rgb(4,16,150)'); line(t, 0.7, 'rgba(60,70,110,0.7)'); }
  line(ROAD_LINE, 13, 'rgb(20,30,150)');
  for (const p of PONDS) { path(p, true); g.lineWidth = 7 * k; g.strokeStyle = 'rgb(4,10,170)'; g.stroke(); }
  const t = new CanvasTexture(c); t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; t.flipY = false; return t;
}
