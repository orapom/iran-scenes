// The cut-tile fields of the porch and the upper galleries, read off c2018 at its full 6000 px (230 px a metre), mh-04 by day (colours) and bl14 from near.
// 'vault', 'back', 'olive' (upper galleries): rosettes 0.16 m across, one every 0.25 m in staggered rows: a pale star with a red eye in a ring of ten dark
// petals, small nodes of white, ochre and green between; 'bands' (undersides of the upper front arches): broad bands of close star net and pale bands with two
// rows of rings by turns; 'wave' (underside of the arch from bay to bay): rosettes in rows between navy zigzags; 'sun' (porch, bl14): pale suns with a turquoise
// heart, rings of navy, turquoise and ochre pieces round them; 'check' (porch bracket): navy lozenges on white between navy lines.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/ring-stars', name: { fa: 'کاشی معرق غرفه‌ها و پیش‌ایوان', en: 'Cut tile of the galleries and the porch' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.0, d: 0, h: 0.87 },
  sources: ['reference photos c2018 (6000 px), mh-04, bl14 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-porch-and-the-porticos-pass-11'], budget: { tris: 0, textures: 7 },
};
const T = Math.PI * 2, H3 = Math.sqrt(3) / 2;
// ro: [petals, star, eye] by turns; g ground; n1, n2, n3 the small pieces between
const FIELD = {
  // the undersides of the great arch and of the lower ones (mhr-48, mh-04): one row of large ringed stars down the middle, halves at both edges, on grey brown
  soffit: { a: 0.36, swap: 1, g: '#75695c', line: '#d2c8ac', ro: [['#262c3a', '#ddd4b8', '#a23a2a'], ['#262c3a', '#ddd4b8', '#a23a2a'], ['#33404a', '#ddd4b8', '#a8762c'], ['#262c3a', '#ddd4b8', '#a23a2a']], n1: '#ddd4b8', n2: '#6f8a7a', n3: '#a8762c' },
  vault: { a: 0.25, g: '#4c6256', line: '#c9c7ae', ro: [['#1d2a33', '#d8d3bc', '#8f3326'], ['#1d2a33', '#d8d3bc', '#8f3326'], ['#22383a', '#7fa39a', '#d8d3bc'], ['#1d2a33', '#d8d3bc', '#a8762c']], n1: '#d6d2ba', n2: '#6d8f7e', n3: '#93703a' },
  back: { a: 0.25, g: '#587264', line: '#cfccb2', ro: [['#1f2b3a', '#dcd8c2', '#8f3326'], ['#1f2b3a', '#dcd8c2', '#4f8578'], ['#5f8a7a', '#c9cdb4', '#2b4a45'], ['#1f2b3a', '#dcd8c2', '#8f3326']], n1: '#dcd8c2', n2: '#a58440', n3: '#33584f' },
  olive: { a: 0.25, g: '#7f7c4c', line: '#d6cfae', ro: [['#2a2a28', '#ddd6ba', '#96442a'], ['#7a3a22', '#c98b3a', '#2a2a28'], ['#2f5a48', '#b9b684', '#96442a'], ['#2a2a28', '#ddd6ba', '#3d6a58']], n1: '#ddd6ba', n2: '#b98a36', n3: '#44604a' },
};
export const SIZE = { soffit: [0.72, 0.72 * H3], vault: [1.0, 1.0 * H3], back: [1.0, 1.0 * H3], olive: [1.0, 1.0 * H3], bands: [0.4, 0.62], wave: [0.44, 0.44], sun: [1.2, 1.2 * H3], check: [0.3, 0.12] };
const hex6 = (g, x, y, r, a, col, e = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 6; i++) { const t = i / 6 * T; g.lineTo(Math.cos(t) * r * e, Math.sin(t) * r); } g.closePath(); g.fillStyle = col; g.fill(); g.restore(); };
const star = (g, x, y, r, n, q, a, col) => { g.beginPath(); for (let i = 0; i < 2 * n; i++) { const t = a + i / n * Math.PI, z = i % 2 ? r * q : r; g.lineTo(x + Math.sin(t) * z, y - Math.cos(t) * z); } g.closePath(); g.fillStyle = col; g.fill(); };
function rosette(g, x, y, R, n, [petal, pale, eye], line) {
  star(g, x, y, R * 1.1, n, 0.9, 0, line); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * T; g.save(); g.translate(x + Math.sin(t) * R * 0.77, y - Math.cos(t) * R * 0.77); g.rotate(t); g.beginPath(); const m = R * 0.77 * Math.tan(Math.PI / n) * 0.8, l = R * 0.25; g.moveTo(0, l * 1.15); g.lineTo(m * 0.86, l * 0.35); g.lineTo(m, -l * 0.55); g.lineTo(m * 0.4, -l); g.lineTo(-m * 0.4, -l); g.lineTo(-m, -l * 0.55); g.lineTo(-m * 0.86, l * 0.35); g.closePath(); g.fillStyle = petal; g.fill(); g.restore(); }
  star(g, x, y, R * 0.56, n, 0.62, 0, pale); star(g, x, y, R * 0.2, 6, 0.75, 0, eye);
}
export function ringStars(kind, k = 1) {
  const [w, h] = SIZE[kind], S = Math.round((kind === 'check' ? 700 : 1000) * k), sw = FIELD[kind]?.swap, W = Math.round((sw ? h : w) * S), H = Math.round((sw ? w : h) * S), [c, g] = canvas(W, H), R = rng(kind.length * 17 + 5); g.setTransform(W / w, 0, 0, H / h, 0, 0); g.lineJoin = 'round';
  const F = FIELD[kind]; if (F?.swap) { g.setTransform(0, W / h, H / w, 0, 0, 0); }   // u and v change places

  if (F) {
    const a = F.a, ry = a * H3, nx = Math.round(w / a), ny = Math.round(h / ry); g.fillStyle = F.g; g.fillRect(0, 0, w, h);
    for (let pass = 0; pass < 2; pass++) for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const jj = ((j % ny) + ny) % ny, x = (i + 0.25 + (jj % 2) / 2) * a, y = (j + 0.5) * ry;
      if (pass) { rosette(g, x, y, F.a * 0.312, 10, F.ro[(((i % nx) + nx) % nx * 1 + jj * 3 + (jj > 1 ? 1 : 0)) % F.ro.length], F.line); continue; }
      g.save(); g.translate(x, y); g.scale(a / 0.25, a / 0.25); g.translate(-x, -y); { const a = 0.25;
      // the net between: a small six-sided flower where three rosettes meet, a lozenge pair on every line from one to the next
      g.strokeStyle = F.line; g.lineWidth = 0.0032; for (let q = 0; q < 10; q++) { const t = q / 10 * T; g.beginPath(); g.moveTo(x + Math.sin(t) * 0.08, y - Math.cos(t) * 0.08); g.lineTo(x + Math.sin(t) * 0.126, y - Math.cos(t) * 0.126); g.stroke(); }
      for (let q = 0; q < 3; q++) { const t = q * T / 6, X = x + Math.cos(t) * a / 2, Y = y + Math.sin(t) * a / 2; for (const s of [-1, 1]) hex6(g, X - Math.sin(t) * s * 0.02, Y + Math.cos(t) * s * 0.02, 0.0105, t, F.n2, 1.25); star(g, X, Y, 0.0085, 4, 0.55, t, F.n1); }
      for (const s of [-1, 1]) { const X = x, Y = y + s * a / Math.sqrt(3); star(g, X, Y, 0.031, 6, 0.6, 0, F.line); star(g, X, Y, 0.0255, 6, 0.55, 0, s > 0 ? F.n3 : F.n2); for (let q = 0; q < 6; q++) { const t = (q + 0.5) / 6 * T; star(g, X + Math.sin(t) * 0.036, Y - Math.cos(t) * 0.036, 0.0085, 5, 0.55, t, F.n1); } g.fillStyle = F.n1; g.beginPath(); g.arc(X, Y, 0.006, 0, 7); g.fill(); } } g.restore(); }
  } else if (kind === 'bands') {
    g.fillStyle = '#d3cfba'; g.fillRect(0, 0, w, h); const y1 = 0.37; g.fillStyle = '#8f7a55'; g.fillRect(0, 0, w, y1);
    for (let j = 0; j < 9; j++) for (let i = -1; i < 9; i++) { const x = (i + 0.5 + (j % 2) / 2) * 0.05, y = 0.025 + j * 0.04; star(g, x, y, 0.0235, 6, 0.62, 0, '#ddd8c4'); star(g, x, y, 0.0165, 6, 0.7, 0, ['#26324a', '#26324a', '#3f7f80', '#a8762c'][(i + 1 + j * 2) % 4]); g.fillStyle = '#ddd8c4'; g.beginPath(); g.arc(x, y, 0.0045, 0, 7); g.fill(); hex6(g, x + 0.025, y, 0.006, 0, '#7a3a2a'); }
    for (const y of [0.002, y1 - 0.004]) { g.fillStyle = '#26324a'; g.fillRect(0, y, w, 0.006); } for (const y of [y1 + 0.07, y1 + 0.18]) for (let i = 0; i < 5; i++) { const x = (i + 0.5) * 0.08; g.strokeStyle = '#2f3d5c'; g.lineWidth = 0.011; g.beginPath(); g.arc(x, y, 0.024, 0, 7); g.stroke(); star(g, x, y, 0.011, 6, 0.6, 0, '#4f8f8c'); star(g, x + 0.04, y + 0.055, 0.012, 4, 0.5, 0, '#a8762c'); }
  } else if (kind === 'wave') {
    g.fillStyle = '#6a9a96'; g.fillRect(0, 0, w, h); for (let j = 0; j < 2; j++) { const y = 0.11 + j * 0.22, o = j % 2 ? 0.11 : 0; for (const [q, col, lw] of [[0.11, '#ddd8c4', 0.034], [0.11, '#212c48', 0.022]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = -1; i <= 5; i++) g.lineTo(i * 0.11 + o, y + q + (i % 2 ? 0.024 : -0.024)); g.stroke(); } for (let i = -1; i < 3; i++) { const x = 0.11 + i * 0.22 + o; rosette(g, x, y, 0.074, 10, ['#212c48', '#ddd8c4', i % 2 ? '#8f3326' : '#a8762c'], '#ddd8c4'); for (const s of [-1, 1]) star(g, x + 0.11, y + s * 0.034, 0.017, 6, 0.6, 0, '#a8762c'); } }
    g.strokeStyle = '#212c48'; g.lineWidth = 0.022; g.beginPath(); for (let i = -1; i <= 5; i++) g.lineTo(i * 0.11 + 0.11, (i % 2 ? 0.024 : -0.024)); g.stroke();
  } else if (kind === 'sun') {
    const a = 0.3, ry = a * H3, nx = 4, ny = 4; g.fillStyle = '#cfc9b8'; g.fillRect(0, 0, w, h);
    // the ground first: small six-sided pieces in close rows, then each sun with its rings
    for (let j = -1; j < 28; j++) for (let i = -1; i < 31; i++) { const X = (i + (j % 2 ? 0.5 : 0)) * 0.04, Y = (j + 0.5) * h / 28; let near = 9; for (let v = -1; v <= ny; v++) for (let u = -1; u <= nx; u++) near = Math.min(near, Math.hypot((u + 0.25 + (((v % 2) + 2) % 2) / 2) * a - X, (v + 0.5) * ry - Y)); if (near > 0.137) hex6(g, X, Y, 0.019, Math.PI / 6, ['#2f3c64', '#4f8f96', '#b98a3a', '#2f3c64', '#4d7358'][((i * 2 + j * 3) % 5 + 5) % 5]); }
    for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const jj = ((j % ny) + ny) % ny, x = (i + 0.25 + (jj % 2) / 2) * a, y = (j + 0.5) * ry; g.fillStyle = '#cfc9b8'; g.beginPath(); g.arc(x, y, 0.126, 0, 7); g.fill();
      for (const [r, n, col, e, o] of [[0.114, 18, ['#2f3c64', '#4d7358', '#b98a3a'], 0.0185, 0], [0.085, 18, ['#4f8f96', '#4f8f96', '#2f3c64'], 0.0155, 0.5]]) for (let q = 0; q < n; q++) { const t = (q + o) / n * T; hex6(g, x + Math.sin(t) * r, y - Math.cos(t) * r, e * 0.88, t + Math.PI / 2, col[q % col.length], 1.25); }
      star(g, x, y, 0.071, 18, 0.78, 0, '#e6e0d0'); star(g, x, y, 0.05, 18, 0.86, 0, '#c9a35c'); star(g, x, y, 0.043, 12, 0.9, 0, '#e6e0d0'); star(g, x, y, 0.037, 12, 0.88, 0, '#5f9ca2'); star(g, x, y, 0.013, 6, 0.7, 0, '#2f3c64'); }
  } else {
    g.fillStyle = '#e3dfd0'; g.fillRect(0, 0, w, h); g.fillStyle = '#28305a'; for (const y of [0, h - 0.014]) g.fillRect(0, y, w, 0.014); for (let i = 0; i < 5; i++) { const x = (i + 0.5) * 0.06; g.beginPath(); g.moveTo(x - 0.026, h / 2); g.lineTo(x, h / 2 - 0.03); g.lineTo(x + 0.026, h / 2); g.lineTo(x, h / 2 + 0.03); g.fill(); }
  }
  // each tile its own tone, hair joints, a little unevenness of the glaze
  const n = Math.max(1, Math.round(w / 0.2)), m = Math.max(1, Math.round(h / 0.2)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = R() - 0.5; g.fillStyle = v < 0 ? `rgba(12,14,20,${-v * 0.2})` : `rgba(255,248,230,${v * 0.12})`; g.fillRect(i * w / n, j * h / m, w / n, h / m); }
  g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < W * H / 130; i++) { g.fillStyle = R() < 0.55 ? 'rgba(14,14,12,0.12)' : 'rgba(255,250,235,0.09)'; g.fillRect(R() * W, R() * H, 2, 2); }
  const t = tex(c); if (F?.swap) t.repeat.set(1 / h, 1 / w); else t.repeat.set(1 / w, 1 / h); return t;
}
