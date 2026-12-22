// Printed cartons and packets for the shops: one drawn sheet of sixteen designs (tape, folds, pictures of the goods, bars where
// the print would be). No lettering and no marks: the real boxes carry the names of firms.
import { CanvasTexture, SRGBColorSpace, Group } from 'three';
import { Bufs } from './geo.js';
import { rng } from '../../tex.js';
import { mats } from './mats.js';

export const meta = {
  id: 'kazerun-bazaar/packs', name: { fa: 'کارتن و بسته', en: 'Cartons and packets' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 0.4, d: 0.4, h: 0.3 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 400 },
};
export function sheet() {
  const n = 1024, q = n / 4, c = document.createElement('canvas'), x = c.getContext('2d'), r = rng(41); c.width = c.height = n;
  const BG = ['#a98256', '#b58f62', '#6f9c3a', '#c8b795', '#b3262a', '#e9c03a', '#24548f', '#efece2', '#2f8a58', '#d9702a', '#efe6cf', '#7a2f5a', '#f3f1ea', '#18365f', '#d43c2e', '#8fb7c9'], IN = ['#5b4027', '#5b4027', '#20401c', '#7a5a34', '#f4e6c0', '#b3262a', '#f0eee6', '#b3262a', '#f3edcf', '#fff2d8', '#4f7a34', '#f0d9e2', '#24548f', '#e9c03a', '#ffe9b0', '#173a52'];
  for (let k = 0; k < 16; k++) {
    const X = (k % 4) * q, Y = Math.floor(k / 4) * q; x.save(); x.beginPath(); x.rect(X, Y, q, q); x.clip(); x.fillStyle = BG[k]; x.fillRect(X, Y, q, q); x.fillStyle = x.strokeStyle = IN[k];
    if (k < 4) {   // cartons: flaps, tape, a stencilled frame, arrows, a burner or a pot in outline
      x.globalAlpha = 0.25; for (let i = 0; i < 40; i++) x.fillRect(X, Y + r() * q, q, 1); x.globalAlpha = 0.5; x.fillStyle = '#d9c7a0'; x.fillRect(X, Y + q * 0.02, q, q * 0.1); x.globalAlpha = 0.8; x.strokeStyle = x.fillStyle = IN[k]; x.lineWidth = 4; x.strokeRect(X + q * 0.08, Y + q * 0.2, q * 0.45, q * 0.55);
      x.beginPath(); x.arc(X + q * 0.3, Y + q * 0.48, q * 0.13, 0, 7); x.stroke(); x.beginPath(); x.arc(X + q * 0.3, Y + q * 0.48, q * 0.07, 0, 7); x.stroke(); for (const a of [0.68, 0.84]) { x.fillRect(X + q * a - 3, Y + q * 0.3, 7, q * 0.2); x.beginPath(); x.moveTo(X + q * a - 14, Y + q * 0.32); x.lineTo(X + q * a, Y + q * 0.22); x.lineTo(X + q * a + 14, Y + q * 0.32); x.fill(); }
      for (let i = 0; i < 3; i++) x.fillRect(X + q * 0.6, Y + q * (0.58 + i * 0.07), q * (0.2 + r() * 0.12), 6);
    } else {   // packets: a band, a picture disc, bars
      x.globalAlpha = 0.95; x.fillRect(X, Y + q * (0.1 + 0.1 * (k % 3)), q, q * 0.22); x.fillStyle = BG[(k + 3) % 16]; x.beginPath(); x.ellipse(X + q * (0.35 + 0.3 * (k % 2)), Y + q * 0.62, q * 0.2, q * 0.17, 0, 0, 7); x.fill(); x.lineWidth = 5; x.stroke(); x.globalAlpha = 0.7; x.fillStyle = BG[k]; x.fillRect(X + q * 0.15, Y + q * (0.17 + 0.1 * (k % 3)), q * 0.7, q * 0.07); x.fillStyle = IN[k]; for (let i = 0; i < 3; i++) x.fillRect(X + q * 0.12, Y + q * (0.84 + i * 0.045), q * (0.3 + r() * 0.4), 5);
    }
    x.globalAlpha = 0.35; const g = x.createLinearGradient(X, Y, X, Y + q); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.15, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,30,20,.6)'); x.fillStyle = g; x.fillRect(X, Y, q, q); x.strokeStyle = '#2a2018'; x.lineWidth = 5; x.strokeRect(X, Y, q, q); x.restore();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// a box standing at x, y, z; k: its design (0-3 cartons, 4-15 packets)
export function pack(B, x, y, z, w, h, d, k, { yaw = 0, sky = 0.24, lamp = 1.15, col = [1, 1, 1] } = {}) {
  const b = B.of('pack'), c = Math.cos(yaw), s = Math.sin(yaw), P = (a, e, f) => [x + a * c + f * s, y + e, z - a * s + f * c], W = w / 2, D = d / 2, u = (k % 4) / 4, v = 1 - Math.floor(k / 4) / 4, e = 0.004, uv = [[u + e, v - 0.25 + e], [u + 0.25 - e, v - 0.25 + e], [u + 0.25 - e, v - e], [u + e, v - e]], o = { uv, col, sky, lamp };
  b.quad(P(-W, 0, D), P(W, 0, D), P(W, h, D), P(-W, h, D), o); b.quad(P(W, 0, D), P(W, 0, -D), P(W, h, -D), P(W, h, D), o); b.quad(P(-W, 0, -D), P(-W, 0, D), P(-W, h, D), P(-W, h, -D), o); b.quad(P(W, 0, -D), P(-W, 0, -D), P(-W, h, -D), P(W, h, -D), o);
  b.quad(P(-W, h, D), P(W, h, D), P(W, h, -D), P(-W, h, -D), { ...o, uv: uv.map(([a, q]) => [a, v - 0.25 + e + (q - v + 0.25) * 0.12]) });
}
export function build(ctx) { const B = new Bufs(); for (let i = 0; i < 16; i++) pack(B, (i % 4) * 0.5, Math.floor(i / 4) * 0.36, 0, 0.42, 0.32, 0.3, i, { sky: 0.9, lamp: 0.3 }); return B.meshes(mats(ctx), new Group()); }
