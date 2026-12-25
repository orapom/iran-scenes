// The street's grey setts laid in fans (bl10). The court's paving: court-ground.js.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/setts-sheet', name: { fa: 'قلوه‌سنگ خیابان', en: 'Street setts' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.4, d: 2.4, h: 0 },
  sources: ['reference photos bl10, nd22, bl08 (SOURCES.md)'],
  budget: { tris: 0, textures: 1 },
};
export function settsSheet() {   // 2.4 m a repeat: two fans across, every second row shifted
  const N = 768, [c, g] = canvas(N, N), R = rng(12), F = N / 2; g.fillStyle = '#5c5852'; g.fillRect(0, 0, N, N);
  for (let row = -1; row < 5; row++) for (let i = -1; i < 3; i++) { const cx = (i + (row & 1) / 2) * F + F / 2, cy = N - row * F / 2 + F / 2; g.save(); g.beginPath(); g.arc(cx, cy, F * 0.72, Math.PI, 0); g.closePath(); g.clip(); g.fillStyle = '#5c5852'; g.fillRect(cx - F, cy - F, F * 2, F * 2);
    for (let k = 0; k < 9; k++) { const r = F * (0.7 - k * 0.077), n = Math.max(3, Math.round(Math.PI * r / 34)), rr = rng(k * 31 + ((i + 4) % 2) * 7 + ((row + 4) % 4) * 131); for (let q = 0; q < n; q++) { const a = Math.PI * (1 + (q + 0.5) / n), v = 112 + rr() * 44; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a + Math.PI / 2 + (rr() - 0.5) * 0.1); g.fillStyle = `rgb(${v},${v * 0.97},${v * 0.92})`; const w = Math.PI * r / n * 0.86, h = F * 0.066; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 5); g.fill(); g.fillStyle = 'rgba(255,255,250,0.12)'; g.fillRect(-w * 0.4, -h * 0.4, w * 0.7, h * 0.3); g.restore(); } } g.restore(); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(40,38,34,0.12)' : 'rgba(255,250,240,0.08)'; g.fillRect(R() * N, R() * N, 2, 2); } return tex(c);
}
