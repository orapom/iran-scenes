// The tile of the porticos (photos bl14, ls27): vaults of turquoise and navy scrolls round a many-ringed yellow sun, walls of
// grey and of yellow scrolls, great pointed medallions, twisted ropes round the arches, strips of eight-pointed stars; and
// the red carpets on their floor.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, girih, shamsa } from '../../lib/shrine/ornament.js';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

// the outline of a long medallion: an ellipse with a fine scalloped edge and drawn-out points
const ovalPts = (x, y, rx, ry, n = 20, amp = 0.05, tip = 0.2) => Array.from({ length: 240 }, (_, i) => { const a = i / 240 * Math.PI * 2, q = 1 + amp * Math.abs(Math.sin(a * n / 2)) + tip * Math.pow(Math.abs(Math.sin(a)), 16); return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]; });
const oval = (P, x, y, rx, ry, o) => { const pts = ovalPts(x, y, rx, ry, o.n, o.amp, o.tip); arab(P, P.rect(x - rx * 1.4, y - ry * 1.5, x + rx * 1.4, y + ry * 1.5), { ground: o.ground, line: o.line ?? '#efe9da', cols: o.cols, rep: o.rep ?? 0.2, weight: 0.8, pts, grid: false }); P.outline(pts, o.edge, o.w ?? 0.02); };
export function sunVault(k = 1) {   // one bay of a vault, 3.7 x 5.2 m
  const P = tilePainter({ W: Math.round(740 * k), H: Math.round(1040 * k), w: 3.7, h: 5.2, seed: 64 }), R = P.rect; arab(P, R(0, 0, 3.7, 5.2), { ground: '#24808f', line: '#1d2c5c', line2: '#57a9b0', cols: ['#efe9da', '#d8a640', '#9c4a5a'], rep: 0.74 });
  const S = (rx, ry, gr, o = {}) => oval(P, 1.85, 2.6, rx, ry, { ground: gr, line: '#efe9da', edge: '#efe9da', tip: 0.03, rep: 0.24, w: 0.025, ...o, n: 28 }); S(0.92, 1.05, '#d9ab3c', { line: '#8a5f1e', cols: ['#efe9da', '#24808f'] }); S(0.62, 0.74, '#262f6a', { cols: ['#d9ab3c', '#8fb6d0'] }); S(0.36, 0.44, '#e2bd55', { line: '#8a5f1e', n: 12 }); S(0.14, 0.18, '#262f6a', { n: 8 });
  for (const y of [0, 5.2]) for (const x of [0, 3.7]) shamsa(P, x, y, 0.6, 0.7, { ground: '#d9ab3c', line: '#8a5f1e', edge: '#efe9da', n: 12, rep: 0.3, w: 0.02 }); return tex(P.cv);
}
export function mural(k = 1) {   // a wall panel with one great pointed medallion on turquoise, 3 x 3 m
  const S = Math.round(720 * k), P = tilePainter({ W: S, H: S, w: 3, h: 3, seed: 65 }), R = P.rect; P.fill(R(0, 0, 3, 3), '#efe9da'); arab(P, R(0.05, 0.05, 2.95, 2.95), { ground: '#c9a03a', line: '#efe9da', cols: ['#2f8f9c', '#efe9da', '#8d4a38'], rep: 0.3 }); arab(P, R(0.25, 0.25, 2.75, 2.75), { ground: '#2f93a2', line: '#bfe0dd', line2: '#1d4f74', cols: ['#efe9da', '#d8a640', '#9c4a5a'], rep: 0.62 });
  oval(P, 1.5, 1.5, 0.6, 0.72, { ground: '#efe9da', line: '#24407c', cols: ['#9c4a5a', '#2f93a2'], edge: '#24407c', n: 30, rep: 0.2, w: 0.025 }); oval(P, 1.5, 1.5, 0.45, 0.56, { ground: '#24306c', cols: ['#d8a640', '#efe9da'], edge: '#d8a640', n: 24, rep: 0.2 }); oval(P, 1.5, 1.5, 0.24, 0.32, { ground: '#efe9da', line: '#8d4a5c', cols: ['#24306c'], edge: '#d8a640', n: 18, rep: 0.12, w: 0.014 }); oval(P, 1.5, 1.5, 0.12, 0.16, { ground: '#24306c', cols: ['#d8a640'], edge: '#efe9da', n: 12, rep: 0.1, w: 0.012 }); return tex(P.cv, false);
}
export function scrollTile(ground, ln, cols) { const P = tilePainter({ W: 384, H: 384, w: 1.2, h: 1.2, seed: 67 }); arab(P, P.rect(0, 0, 1.2, 1.2), { ground, line: ln, cols, rep: 0.6, weight: 0.9 }); return P.texture(true); }
export function rope() { const [c, g] = canvas(64, 128); g.fillStyle = '#1f7f8c'; g.fillRect(0, 0, 64, 128); for (let i = -2; i < 6; i++) { g.strokeStyle = '#7fd0d2'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, i * 32 + 32); g.lineTo(64, i * 32); g.stroke(); g.strokeStyle = '#12505c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, i * 32 + 46); g.lineTo(64, i * 32 + 14); g.stroke(); } return tex(c); }
export function starTile() { const P = tilePainter({ W: 256, H: 256, w: 0.42, h: 0.42, seed: 68 }); girih(P, P.rect(0, 0, 0.42, 0.42), { ground: '#8d3a2c', line: '#efe9da', star: '#3f8fb4', rep: 0.21, w: 0.012 }); P.fill(P.rect(0, 0, 0.03, 0.42), '#efe9da'); P.fill(P.rect(0.39, 0, 0.42, 0.42), '#efe9da'); return P.texture(true); }

// the red and navy carpets of the portico, 3.0 x 2.0 m (bl14, ls27)
export function redRug(k = 1) {
  const W = Math.round(900 * k), H = Math.round(600 * k), P = tilePainter({ W, H, w: 3, h: 2, seed: 62 }), R = P.rect; P.fill(R(0, 0, 3, 2), '#d6cdbf');
  arab(P, R(0.04, 0.04, 2.96, 1.96), { ground: '#2c3358', line: '#b9a993', cols: ['#8e2a3c', '#d6cdbf', '#7a86a8'], rep: 0.3, weight: 0.8, grid: false }); P.fill(R(0.3, 0.3, 2.7, 1.7), '#d6cdbf'); arab(P, R(0.32, 0.32, 2.68, 1.68), { ground: '#9a2338', line: '#c98a86', cols: ['#d6cdbf', '#2c3358', '#c98a86'], rep: 0.42, weight: 0.7, grid: false });
  shamsa(P, 1.5, 1, 0.75, 0.46, { ground: '#2c3358', line: '#b9a993', cols: ['#d6cdbf', '#9a2338'], edge: '#d6cdbf', n: 12, rep: 0.36, w: 0.02 }); shamsa(P, 1.5, 1, 0.34, 0.22, { ground: '#a8374a', edge: '#d6cdbf', n: 8, rep: 0.2, w: 0.016 }); weave(P.g, W, H); return tex(P.cv);
}
export function weave(g, W, H) { const R = rng(71), [n, q] = canvas(128, 128), im = q.createImageData(128, 128); for (let i = 0; i < im.data.length; i += 4) { const v = (i / 4 % 2 ? 118 : 134) + (R() - 0.5) * 50; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 58; } q.putImageData(im, 0, 0); g.save(); g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, W, H); g.restore(); }
// strings of cut crystal with gaps between them (cut out), lit from behind
export function beads(k = 1, col = '#ffeac0') { const S = Math.round(256 * k), [c, g] = canvas(S, S), R = rng(93), n = 16, q = S / n; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { const v = R(); g.fillStyle = v < 0.18 ? '#8d7f66' : v < 0.7 ? col : '#ffffff'; g.beginPath(); g.ellipse((x + 0.5) * q, (y + 0.5) * q, q * 0.4, q * 0.56, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(70,60,50,0.55)'; g.beginPath(); g.ellipse((x + 0.68) * q, (y + 0.66) * q, q * 0.16, q * 0.24, 0, 0, 7); g.fill(); } return tex(c); }
