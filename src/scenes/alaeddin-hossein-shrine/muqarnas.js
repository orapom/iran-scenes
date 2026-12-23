// The muqarnas under a minaret's balcony (video frame v-jKi5c-94.8 from close by; c2015-minaret, c2018): one dish that flares from the round shaft
// to the twelve-sided balcony, the same field twelve times round, a corner over every tongue. In each: on top two hollows with round feet, a golden
// shield over the tongue and white scrolls beside it; the short hanging tongue on its turquoise foot; between two tongues a large
// round hollow; under the tongue an ochre star and two ochre kites; at the foot an arched panel of flowers; the rest dark green with small lozenges.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, shamsa } from '../../lib/shrine/ornament.js';
import { shared } from './context.js';
import { Bag } from './kit.js';
import { MINARET } from './plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/muqarnas', name: { fa: 'مقرنس گلدسته', en: 'The muqarnas of the minaret' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.2, d: 4.2, h: 1.85 },
  sources: ['video frame v-jKi5c-94.8, reference photo c2015-minaret (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#minarets'],
  budget: { tris: 29000, textures: 1 },
};
const N = 12, TURN = Math.PI * 2 / N, W = 0.9, H = 1.9;
// hollows: middle (0-1 round the field), half width, foot and head (0-1 up), depth in metres; the tongue stands at 0 and 1
const HOLLOWS = [[0, 0.215, 0.65, 0.965, 0.16], [1, 0.215, 0.65, 0.965, 0.16], [0.5, 0.215, 0.65, 0.965, 0.16], [0.5, 0.31, 0.27, 0.635, 0.24]];
const lo = (x) => 0.4 * (1 - Math.sqrt(Math.max(0, 1 - x * x))), hi = (x) => 1 - 0.2 * Math.pow(Math.abs(x), 1.3);
const outline = ([c, w, a, b], k = 1) => { const L = [], n = 14, m = (a + b) / 2, P = (x, v) => [(c + x * w * k) * W, (m + (a + v * (b - a) - m) * k) * H]; for (let i = 0; i <= n; i++) { const x = -1 + 2 * i / n; L.push(P(x, lo(x))); } for (let i = 0; i <= n; i++) { const x = 1 - 2 * i / n; L.push(P(x, hi(x))); } L.push(L[0]); return L; };
// how far the surface stands back (-) or out (+) at u, v
function relief(u, v) {
  for (const [c, w, a, b, d] of HOLLOWS) { const x = (u - c) / w, t = (v - a) / (b - a); if (Math.abs(x) >= 1 || t <= lo(x) || t >= hi(x)) continue; const e = Math.min((1 - Math.abs(x)) * w * W, (t - lo(x)) * (b - a) * H, (hi(x) - t) * (b - a) * H); return -d * Math.min(1, e / 0.05) * (0.42 + 0.58 * t); }
  const s = Math.min(u, 1 - u); if (s < 0.115 && v > 0.425 && v < 0.65) return 0.13; if (v < 0.215 && Math.abs(u - 0.5) < 0.4 && v < 0.215 - 0.09 * Math.pow(Math.abs(u - 0.5) / 0.4, 2)) return -0.03; return 0;
}
export function muqSheet(k = 1) {
  const PX = Math.round(1024 * k), PY = Math.round(2048 * k), P = tilePainter({ W: PX, H: PY, w: W, h: H, seed: 47 }), { g, X, Y } = P, turq = '#a3c0b5', green = '#5b6e66', ochre = '#a9763c', R4 = (c, w, a, b) => P.rect((c - w) * W, a * H, (c + w) * W, b * H);
  P.fill(P.rect(0, 0, W, H), green);
  const poly = (L, col, line, lw = 0.012) => { P.fill(P.rect(-1, -1, W + 1, H + 1), col, L); if (line) P.outline([...L, L[0]], line, lw); }, U = (L, c = 0) => L.map(([x, y]) => [(x + c) * W, y * H]);
  // black joints and small lozenges on the green between the hollows
  const joint = (L) => { g.strokeStyle = '#131c1a'; g.lineWidth = 0.011 * PX / W; g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x * W), Y(y * H)) : g.moveTo(X(x * W), Y(y * H)))); g.stroke(); g.strokeStyle = turq; g.lineWidth = 0.004 * PX / W; g.stroke(); };
  for (const s of [0, 1]) for (const e of [1, -1]) { const x = (v) => s + e * v; joint([[x(0.25), 0.99], [x(0.25), 0.66], [x(0.13), 0.63], [x(0.13), 0.42], [x(0.2), 0.36], [x(0.14), 0.17], [x(0.07), 0]]); joint([[x(0.2), 0.36], [x(0.34), 0.25], [x(0.5), 0.27]]); joint([[x(0.34), 0.25], [x(0.27), 0.16]]); joint([[x(0.25), 0.66], [x(0.5), 0.63]]); joint([[x(0), 0.97], [x(0.25), 0.985], [x(0.5), 0.97]]); }
  const loz = (x, y, w, h) => { poly(U([[x, y - h], [x + w, y], [x, y + h], [x - w, y]]), '#16231f', '#b7b48c', 0.007); poly(U([[x, y - h * 0.4], [x + w * 0.4, y], [x, y + h * 0.4], [x - w * 0.4, y]]), '#c9a45a'); };
  for (const x of [0.25, 0.75]) { loz(x, 0.945, 0.035, 0.018); loz(x, 0.62, 0.035, 0.018); } for (const x of [0.33, 0.67]) loz(x, 0.236, 0.035, 0.014); for (const x of [0.17, 0.83]) loz(x, 0.385, 0.025, 0.02);
  // the star and the kites
  for (const s of [0, 1]) { poly(U([[-0.13, 0.415], [-0.17, 0.35], [-0.1, 0.285], [0, 0.31], [0.1, 0.285], [0.17, 0.35], [0.13, 0.415]], s), ochre, '#1a1c1a', 0.012); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, q = [[0, 0], [0.05, 0.02], [0.095, 0], [0.05, -0.02]].map(([x, y]) => { const t = y * 1.6, c = Math.cos(a), z = Math.sin(a); return [x * c - t * z, 0.355 + (x * z + t * c) * W / H]; }); poly(U(q, s), '#5d7a62', '#1a1c1a', 0.006); } poly(U([[0, 0.34], [0.028, 0.355], [0, 0.37], [-0.028, 0.355]], s), '#e8dcb8', '#1a1c1a', 0.005);
    for (const e of [1, -1]) { poly(U([[e * 0.02, 0.3], [e * 0.13, 0.275], [e * 0.105, 0.17], [e * 0.03, 0.2]], s), ochre, '#1a1c1a', 0.012); loz(s + e * 0.075, 0.24, 0.03, 0.022); } }
  // flowers in every hollow, on the tongues and on the foot's panel; a turquoise edge round each
  const bed = (L, r, o) => { arab(P, r, { ground: '#2b3360', line: o.line, line2: '#46708a', cols: o.cols, rep: o.rep ?? 0.24, weight: 1.1, pts: L, grid: false }); }, deep = (L, r, a, b) => { g.save(); g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.clip(); const q = g.createLinearGradient(0, Y(r.y1), 0, Y(r.y0)); q.addColorStop(0, `rgba(5,7,14,${a})`); q.addColorStop(0.6, `rgba(5,7,14,${b})`); q.addColorStop(1, 'rgba(5,7,14,0)'); g.fillStyle = q; g.fillRect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.restore(); };
  HOLLOWS.forEach((h, i) => { const L = outline(h), r = R4(h[0], h[1], h[2], h[3]), gold = i < 2, big = i === 3, cy = (h[2] + (h[3] - h[2]) * 0.52) * H, cx = h[0] * W; bed(L, r, { line: gold ? '#cfc7ae' : '#d9d3c0', cols: gold ? ['#c8963a', '#d9d3c0', '#7a86a8'] : ['#d9d3c0', '#b88a3c', '#8e96b0'] });
    if (gold) shamsa(P, cx, cy, 0.1, 0.17, { ground: '#b98d38', line: '#4a3214', cols: ['#4a3214', '#e4d9b8'], edge: '#e4d9b8', n: 4, rep: 0.14, w: 0.012 }); else if (big) { shamsa(P, cx, cy - 0.05, 0.15, 0.2, { ground: '#232a4c', line: '#c09440', cols: ['#c09440', '#6f8a6a'], edge: '#c09440', n: 5, rep: 0.16, w: 0.011 }); } else shamsa(P, cx, cy, 0.12, 0.17, { ground: '#1a1c44', line: '#d9d3c0', cols: ['#d9d3c0', '#b88a3c'], edge: '#d9d3c0', n: 6, rep: 0.15, w: 0.012 });
    deep(L, r, big ? 0.6 : 0.42, big ? 0.32 : 0.16); P.outline(L, turq, 0.034); P.outline(outline(h, 0.93), '#141a18', 0.007); });
  for (const s of [0, 1]) { const L = U([[-0.105, 0.64], [-0.085, 0.54], [-0.105, 0.44], [0.105, 0.44], [0.085, 0.54], [0.105, 0.64]], s); arab(P, R4(s, 0.12, 0.43, 0.65), { ground: '#d8cfb4', line: '#5a4a86', line2: '#5a4a86', cols: ['#5a4a86', '#b88a3c', '#5a4a86'], rep: 0.16, weight: 1.2, pts: L, grid: false }); shamsa(P, s * W, 0.54 * H, 0.05, 0.09, { ground: '#d0a548', line: '#8a5a20', cols: ['#8a5a20'], edge: '#5a4a86', n: 4, rep: 0.1, w: 0.008 }); P.outline([...L, L[0]], turq, 0.022); P.fill(R4(s, 0.13, 0.42, 0.44), turq); }
  { const L = []; for (let i = 0; i <= 16; i++) { const x = -1 + i / 8; L.push([(0.5 + 0.4 * x) * W, (0.205 - 0.09 * x * x) * H]); } L.push([0.9 * W, 0.02 * H], [0.1 * W, 0.02 * H]); arab(P, R4(0.5, 0.4, 0.02, 0.21), { ground: '#20235c', line: '#e4dcc6', line2: '#7a86a8', cols: ['#e4dcc6', '#c8963a', '#8e6aa0'], rep: 0.22, weight: 1.2, pts: L, grid: false }); shamsa(P, 0.5 * W, 0.105 * H, 0.09, 0.11, { ground: '#d8cfb4', line: '#b07a34', cols: ['#b07a34', '#7a86a8'], edge: '#b07a34', n: 6, rep: 0.12, w: 0.01 }); P.outline([...L, L[0]], turq, 0.02); }
  return P.texture();
}
export function rings(B, m, y) {
  const Q = MINARET, r0 = Q.r1 + 0.03, r1 = Q.rb, nx = 24, ny = 46, V = [], U = [], I = [];
  for (let i = 0; i < N; i++) { const base = V.length / 3; for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) {
    const u = k / nx, v = j / ny, t = (i + u + 0.5) * TURN, f = v < 0.12 ? v * 0.25 : 0.03 + 0.97 * Math.pow((v - 0.12) / 0.88, 0.56), flat = Math.cos(TURN / 2) / Math.cos((u - 0.5) * TURN), R = (r0 + (r1 - r0) * f) * (1 + (flat - 1) * Math.min(1, v * 1.2)), d = relief(u, v), a = 1.05;
    const q = R + d * a; V.push(Math.sin(t) * q, y(v) - d * 0.3, Math.cos(t) * q); U.push(u, v); } for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const a = base + j * (nx + 1) + k, b = a + nx + 1; I.push(a, a + 1, b + 1, a, b + 1, b); } }
  let g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g = g.toNonIndexed(); B.add(m, g);
}
export function build(ctx) { const B = new Bag('muqarnas'); rings(B, shared(ctx).M.muq, (k) => 0.1 + 1.85 * k); return B.group(); }
