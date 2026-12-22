// The tiling of the vaults (drawn, after r01, r05, r08, r11, r13, r16, r24, r25): the banna'i band on the arches along the
// rows, the floral band on the middle aisle's cross arches, the scattered glazed bricks of the side aisles' arches, the
// floral and the brick domes seen from below, and the panels of the lozenge net between the arches and the domes.
import { rng } from "../../../tex.js";
import { canvas, tex, flower } from "./canvas.js";
const TAU = Math.PI * 2;
const BLK = '#17171d', TUR = '#2b8ea6', COB = '#20357f', BUFF = (R, k = 1) => { const v = (0.92 + R() * 0.12) * k; return `rgb(${224 * v | 0},${204 * v | 0},${170 * v | 0})`; };

// ---- the band along an arch, from the springing (v = 0) to the apex (v = 1, 2.4 m): bricks on edge, 15 across the
// 0.74 m, in broken bond; black and turquoise ones step in nested lozenges and crosses (r01, r08). In the photos each
// great lozenge holds a small panel of square script: its text is not read here, so the panel stays plain (NOTES.md).
export function bandTexture() {
  const W = 480, H = 1536, [c, g] = canvas(W, H), R = rng(7), n = 15, bw = W / n, bh = H / 48;
  g.fillStyle = '#a8916c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i++) for (let j = -1; j < 49; j++) {
    const y = (j + (i % 2) * 0.5) * bh, a = Math.abs(i - 7), row = j + (i % 2) * 0.5, m = ((row % 24) + 24) % 24, b = Math.abs(m - 12), d = a + b;
    let k = null;
    if (d > 6.4 && d < 7.6) k = BLK; else if (d > 9.4 && d < 10.6) k = TUR; else if (d > 12.4 && d < 13.6) k = BLK; else if (d > 15.4 && d < 16.6) k = TUR; else if (d > 18 && d < 19) k = BLK;
    g.fillStyle = k || BUFF(R); g.fillRect(i * bw + 1.5, H - y - bh + 1.5, bw - 3, bh - 3);
    if (k) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(i * bw + 3, H - y - bh + 3, bw * 0.3, bh - 7); }
  }
  for (const yc of [H * 0.75, H * 0.25]) {
    const e = 3.6 * bw, loz = (k, cl) => { g.beginPath(); g.moveTo(W / 2, yc - e * k); g.lineTo(W / 2 + e * k, yc); g.lineTo(W / 2, yc + e * k); g.lineTo(W / 2 - e * k, yc); g.closePath(); g.fillStyle = cl; g.fill(); };
    loz(1, '#a8884a'); loz(0.9, BLK); loz(0.8, '#9f8862'); g.save(); g.clip(); for (let y = -8; y < 8; y++) for (let x = -6; x < 6; x++) { g.fillStyle = BUFF(R, 0.97); g.fillRect(W / 2 + (x + (y & 1) * 0.5) * 21 + 1, yc + y * 11 + 1, 19, 9); } g.restore();
  }
  // the edge: a thin black and white guilloche on both sides
  for (const x of [0, W - 13]) { g.fillStyle = BLK; g.fillRect(x, 0, 13, H); for (let y = 0; y < H; y += 16) { g.fillStyle = '#d9c48e'; g.beginPath(); g.ellipse(x + 6.5, y + 8, 3.6, 5.5, 0.5, 0, TAU); g.fill(); } }
  return tex(c, true, false);
}

// a dense arabesque: many small curling stems with leaves and flowers in the given colours, over a rectangle
const arabesque = (g, R, x0, y0, w, h, n, stems, blooms, size = 1) => {
  g.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const x = x0 + R() * w, y = y0 + R() * h, r = (9 + R() * 12) * size, a = R() * TAU, s = R() < 0.5 ? 1 : -1;
    g.strokeStyle = stems[k % stems.length]; g.lineWidth = (1.6 + R() * 1.4) * size; g.beginPath(); for (let i = 0; i <= 12; i++) { const t = i / 12, q = r * (1 - t * 0.75); g.lineTo(x + Math.cos(a + s * t * 5) * q, y + Math.sin(a + s * t * 5) * q); } g.stroke();
    flower(g, x, y, (4 + R() * 5) * size, 5 + (k % 3), blooms[k % blooms.length], blooms[(k + 2) % blooms.length], a);
    for (let i = 0; i < 2; i++) { g.fillStyle = stems[(k + 1) % stems.length]; g.beginPath(); g.ellipse(x + Math.cos(a + i * 2) * r, y + Math.sin(a + i * 2) * r, 5 * size, 2 * size, a + i * 2 + 1, 0, TAU); g.fill(); }
  }
};

// ---- the middle aisle's cross arches, springing to apex: old gold ground under a dense blue-green arabesque, rose and
// blue cartouches, a border of cobalt with a chain of small flowers and a turquoise line (r13, r16)
export function archFloralTexture() {
  const W = 384, H = 1280, [c, g] = canvas(W, H), [hc, q] = canvas(W / 2, H), R = rng(19);
  q.fillStyle = '#9c7c44'; q.fillRect(0, 0, W / 2, H);
  arabesque(q, R, 30, 0, W / 2 - 30, H, 520, ['#2b5a6e', '#d9c79a', '#3f6a55', '#33507c'], ['#a84a68', '#d9c79a', '#c08a94', '#7a2f4c', '#cfae5c']);
  for (let p = 0; p < 4; p++) {   // the cartouches, half of each, on the band's middle line
    const y = H * (p + 0.5) / 4, X = W / 2;
    q.save(); q.beginPath(); q.moveTo(X, y - 112); q.bezierCurveTo(X - 24, y - 62, X - 92, y - 58, X - 82, y); q.bezierCurveTo(X - 92, y + 58, X - 24, y + 62, X, y + 112); q.closePath(); q.fillStyle = p % 2 ? '#8f3f5c' : '#2c4470'; q.fill(); q.strokeStyle = '#d9c79a'; q.lineWidth = 5; q.stroke(); q.clip();
    arabesque(q, R, X - 90, y - 100, 90, 200, 46, ['#d9c79a', '#6f9aa0'], p % 2 ? ['#dcb8b4', '#cfae5c', '#efe2c2'] : ['#c08a94', '#cfae5c', '#efe2c2'], 0.8); q.restore();
  }
  g.drawImage(hc, 0, 0); g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(hc, 0, 0); g.restore();
  for (const s of [0, 1]) { const x = s ? W - 40 : 0; g.fillStyle = '#1f3358'; g.fillRect(x, 0, 40, H); g.fillStyle = '#3b8088'; g.fillRect(s ? x : 34, 0, 6, H); g.fillStyle = '#d9c79a'; g.fillRect(s ? W - 5 : 0, 0, 5, H); for (let y = 12; y < H; y += 24) flower(g, x + 20, y, 7, 6, y % 48 < 24 ? '#b05a70' : '#cfae5c', '#efe2c2', y); }
  glaze(g, W, H, R); return tex(c, true, false);
}
const glaze = (g, W, H, R) => { for (let k = 0; k < W * H / 260; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '50,30,20'},${0.03 + R() * 0.06})`; g.fillRect(R() * W, R() * H, 2, 2); } };

// ---- the side aisles' cross arches: buff brick with single black and turquoise bricks in a loose diaper (r04, r11).
// 0.74 m across, repeats every 0.74 m along
export function dotsTexture() {
  const S = 512, [c, g] = canvas(S, S), R = rng(5), n = 16, b = S / n; g.fillStyle = '#a8916c'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { const o = j % 2 ? 0.5 : 0, d = ((i * 2 + j) % 8 + 8) % 8, e = ((i * 2 - j) % 8 + 8) % 8, k = d === 0 && e === 0 ? BLK : (d === 4 && e === 4) ? TUR : (d === 0 || e === 0) && (j % 4 === 2) ? BLK : null; g.fillStyle = k || BUFF(R); g.fillRect((i + o) * b + 1.5, j * b + 1.5, b - 3, b - 3); }
  for (const x of [0, S - 14]) { g.fillStyle = BLK; g.fillRect(x, 0, 14, S); for (let y = 0; y < S; y += 16) { g.fillStyle = '#d9c48e'; g.fillRect(x + 3, y + 3, 8, 9); } }
  return tex(c);
}

// ---- a middle dome from below (r13, r16): from a dark star in the crown, ring after ring of small lobed medallions,
// rose, cream, turquoise and gold, growing outward, thirty-two-fold; the rim a band of pointed arches. u, v: the
// crown at (0.5, 0.5), the rim at radius 0.5
export function domeFloralTexture(S = 2048) {
  const [c, g] = canvas(S, S), R = rng(41), M = S / 2, P = (r, a) => [M + Math.cos(a) * r, M + Math.sin(a) * r];
  // the rose-pink field (r13, r16): ring on ring of small blossoms and leaves, each ring's flowers half a step from the last,
  // the rings closer and the flowers smaller toward the middle; the ground turns from rose at the rim to a cooler pink within
  const bg = g.createRadialGradient(M, M, 0, M, M, M); for (const [t, k] of [[0, '#6d6a86'], [0.25, '#a07a92'], [0.6, '#b9808f'], [1, '#b06f7c']]) bg.addColorStop(t, k); g.fillStyle = bg; g.fillRect(0, 0, S, S);
  const RIM = 0.90 * M, cols = [['#d98a9d', '#f3dfd0'], ['#eadcc0', '#b0506e'], ['#c9607e', '#f0cfc8'], ['#5f93a6', '#eadcc0'], ['#e0b45a', '#a4405e'], ['#e3a3ad', '#7a3350']];
  let r = RIM, i = 0; while (r > M * 0.085) {
    const n = r > M * 0.62 ? 96 : r > M * 0.36 ? 72 : r > M * 0.2 ? 48 : r > M * 0.12 ? 32 : 16, w = TAU * r / n * 0.5, step = w * 1.5; r -= step; if (r < M * 0.07) break;
    g.strokeStyle = i % 3 ? 'rgba(236,222,190,0.75)' : 'rgba(48,96,134,0.9)'; g.lineWidth = Math.max(1.2, w * 0.1); g.beginPath();   // the stem that waves round the ring
    for (let k = 0; k <= n * 4; k++) { const a = k / (n * 4) * TAU, q = P(r + step * 0.5 + Math.sin(a * n + (i % 2) * Math.PI) * w * 0.4, a); k ? g.lineTo(...q) : g.moveTo(...q); } g.stroke();
    for (let k = 0; k < n; k++) {
      const a = (k + (i % 2) / 2) / n * TAU, [x, y] = P(r, a), [f, e] = cols[(i + (k % 4 === 0 ? 3 : k % 2 ? 0 : 1)) % 6];
      g.fillStyle = k % 2 ? '#3f7f74' : '#35618e'; for (const s of [-1, 1]) { const [lx, ly] = P(r + w * 0.35, a + s * 0.5 * Math.PI / n * 1.25); g.beginPath(); g.ellipse(lx, ly, w * 0.42, w * 0.15, a + s * 0.9, 0, TAU); g.fill(); }
      flower(g, x, y, w * 0.66, 6, f, e, a);
    }
    i++;
  }
  // over it the great radial figure: three rings of pointed leaves drawn in double lines, narrower inward, a palmette at each point
  for (const [n, r0, r1, col, dark] of [[24, 0.60, 0.88, '#f1e6cc', '#2f4f86'], [24, 0.36, 0.63, '#e8d29a', '#7a2c4a'], [16, 0.13, 0.39, '#f1e6cc', '#2f4f86']]) for (let k = 0; k < n; k++) {
    const a = (k + (r0 === 0.36 ? 0.5 : 0)) / n * TAU, d = Math.PI / n;
    for (const [lw, st] of [[7.5, dark], [3.4, col]]) { g.strokeStyle = st; g.lineWidth = lw * S / 2048; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(...P(M * r0, a)); g.bezierCurveTo(...P(M * (r0 + (r1 - r0) * 0.12), a + s * d * 1.25), ...P(M * (r0 + (r1 - r0) * 0.72), a + s * d * 1.15), ...P(M * r1, a)); } g.stroke(); }
    const [x, y] = P(M * (r0 + (r1 - r0) * 0.52), a), q = M * r0 * d * 0.42; flower(g, x, y, q * 1.25, 8, '#f3e4cc', '#b3486a', a); flower(g, x, y, q * 0.75, 6, '#c65f80', '#e9c65c', a);
  }
  for (const [q, n, a, b] of [[0.085, 24, '#1c2b4a', '#d9b45c'], [0.062, 16, '#c65f80', '#f1dfc0'], [0.035, 12, '#14182a', '#2b8ea6'], [0.014, 8, '#e9c65c', '#14182a']]) for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? a : b; g.beginPath(); g.moveTo(M, M); g.arc(M, M, q * M, k / n * TAU, (k + 1) / n * TAU); g.fill(); }
  // the clean round rim: cobalt between cream lines, a chain of blossoms on it
  for (const [q, w, col] of [[0.925, 0.056, '#efe3c6'], [0.925, 0.044, '#27468a']]) { g.strokeStyle = col; g.lineWidth = w * M; g.beginPath(); g.arc(M, M, q * M, 0, TAU); g.stroke(); }
  for (let k = 0; k < 144; k++) flower(g, ...P(0.925 * M, k / 144 * TAU), M * 0.0145, 5, k % 2 ? '#e09bab' : '#efe3c6', '#d9b45c', k);
  g.strokeStyle = '#2f98a0'; g.lineWidth = M * 0.05; g.beginPath(); g.arc(M, M, 0.976 * M, 0, TAU); g.stroke();
  glaze(g, S, S, R); return tex(c, true, false);
}

// ---- a side dome from below (r04, r05, r25): courses of buff brick, in them black and turquoise bricks that step up and
// down in sixteen-fold nested lozenges, smaller toward the crown
export function domeBrickTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(9), M = S / 2, N = 26, h = M / N; g.fillStyle = '#9c865f'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < N + 11; j++) {
    const r = (j + 0.5) * h, per = j < 4 ? 2 : j < 9 ? 4 : j < 17 ? 8 : 12, n = 16 * per / (j < 4 ? 2 : 1), off = (j % 2) * 0.5;
    for (let k = 0; k < n; k++) {
      const a = (k + off) / n * TAU, q = (((k + off) / n * 16) % 1 + 1) % 1, u = Math.abs(q - 0.5) * 12, v = (j % 12) - 6, d = u + Math.abs(v);
      const K = j < 2 ? BLK : (d > 1.2 && d < 2.4) ? BLK : (d > 4 && d < 5.1) ? (j % 24 < 12 ? TUR : BLK) : (d > 7 && d < 8) ? BLK : (d < 0.8 || d > 10.2) ? TUR : null;
      g.save(); g.translate(M + Math.cos(a) * r, M + Math.sin(a) * r); g.rotate(a); const w = TAU * r / n; g.fillStyle = K || BUFF(R); g.fillRect(-h / 2 + 1.3, -w / 2 + 1.3, h - 2.6, w - 2.6); g.restore();
    }
  }
  return tex(c, true, false);
}

// ---- the net's panels, 2 x 2 in one picture, each a square that the vault material lays as a lozenge between buff
// brick ribs (r01, r05, r11, r13): above, the middle aisle's two (rose arabesque on blue, blue on gold); below, the side
// aisles' two (cut-tile stars, ten- and eight-pointed, turquoise, buff and white on black)
export function netTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(31), Q = S / 2, rib = Q * 0.085;
  for (let v = 0; v < 4; v++) {
    const x0 = (v % 2) * Q, y0 = v < 2 ? 0 : Q, m = Q / 2; g.save(); g.translate(x0, y0); g.beginPath(); g.rect(0, 0, Q, Q); g.clip();
    g.fillStyle = '#d5bf94'; g.fillRect(0, 0, Q, Q); for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(120,96,62,0.35)'; g.fillRect(k * Q / 40, 0, 1.5, Q); g.fillRect(0, k * Q / 40, Q, 1.5); }
    g.fillStyle = BLK; g.fillRect(rib, rib, Q - 2 * rib, Q - 2 * rib);
    const i = rib + 7, w = Q - 2 * i;
    if (v < 2) {
      const [bg, a, b, l] = v ? ['#94773f', '#2f4a72', '#a2506a', '#d9c79a'] : ['#2b4068', '#a04862', '#c2a055', '#7fa6aa'];
      g.fillStyle = bg; g.fillRect(i, i, w, w);
      const [qc, q] = canvas(Q / 2, Q / 2); arabesque(q, R, i, i, m - i, m - i, 120, [l, '#3f6a55', a], [a, b, '#d9c79a', '#c08a94'], 0.95);   // a quarter, turned four ways
      for (let k = 0; k < 4; k++) { g.save(); g.translate(m, m); g.rotate(k * Math.PI / 2); g.translate(-m, -m); g.drawImage(qc, 0, 0); g.restore(); }
      g.strokeStyle = l; g.lineWidth = 6; g.strokeRect(i + 9, i + 9, w - 18, w - 18);
      for (const [r, f] of [[122, a], [84, bg], [58, b]]) { g.beginPath(); for (let k = 0; k <= 96; k++) { const t = k / 96 * TAU, q2 = r * (1 - 0.2 * Math.abs(Math.sin(t * 4))); g.lineTo(m + Math.cos(t) * q2, m + Math.sin(t) * q2); } g.closePath(); g.fillStyle = f; g.fill(); g.lineWidth = 4; g.stroke(); }
      flower(g, m, m, 34, 9, '#d9c79a', a);
    } else {
      const n = v === 2 ? 10 : 8, tile = (r, a, rr, cl) => { g.fillStyle = cl; g.beginPath(); for (let q = 0; q < 5; q++) g.lineTo(m + Math.cos(a) * r + Math.cos(a + q / 5 * TAU) * rr, m + Math.sin(a) * r + Math.sin(a + q / 5 * TAU) * rr); g.closePath(); g.fill(); };
      const A = v === 2 ? TUR : '#d9c48e', B = v === 2 ? '#d9c48e' : TUR;
      g.fillStyle = BLK; g.fillRect(i, i, w, w);
      for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let q = 0; q < 12; q++) { const a = q / 12 * TAU, X = i + cx * w, Y = i + cy * w; g.fillStyle = q % 2 ? B : '#ece4d0'; g.beginPath(); g.ellipse(X + Math.cos(a) * 62, Y + Math.sin(a) * 62, 24, 11, a, 0, TAU); g.fill(); }
      for (let q = 0; q < n; q++) { const a = q / n * TAU; tile(150, a + Math.PI / n, 20, B); g.save(); g.translate(m, m); g.rotate(a); g.fillStyle = A; g.beginPath(); g.moveTo(60, 0); g.lineTo(95, -24); g.lineTo(140, 0); g.lineTo(95, 24); g.closePath(); g.fill(); g.restore(); tile(190, a, 15, '#ece4d0'); }
      g.fillStyle = B; g.beginPath(); for (let q = 0; q < 2 * n; q++) { const a = q / (2 * n) * TAU, r = q % 2 ? 26 : 52; g.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); } g.fill(); g.fillStyle = BLK; g.beginPath(); g.arc(m, m, 13, 0, TAU); g.fill();
    }
    glaze(g, Q, Q, R); g.restore();
  }
  return tex(c, true, false);
}
