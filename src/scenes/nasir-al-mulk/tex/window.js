// The orosi windows' glass (how it looks, the light it passes) and the glare round them, constructed after r03, r10, r14, r15
// and r27. r27 and r28 show the whole row from the court: three nets in the leaves (bays 1, 3, 5 and 7; 2 and 6; the middle bay, the
// way in, its own), and in every bay other colours. Each window: four door leaves over raised wooden panels (./glass-leaf.js); a transom in
// three lights of lozenge panes in lozenge-shaped groups; the pointed head in three lights: a great wheel, six more
// round it at 0.82 m (one right over it), a six-pointed flower between every three wheels, a small barred block between every two.
// Side by side in one atlas (u sevenths). Every pane has its own tone and streaks, as old hand-made glass does (r10).
import { rng } from "../../../tex.js";
import { canvas, tex } from "./canvas.js";
import { drawLeaf } from "./glass-leaf.js";
import { WIN } from "../layout.js";
import { headPts } from "../arch-profile.js";

export const DESIGNS = 7;
export const designOf = (bay) => bay;           // the picture of the window in bay 0..6: every bay has its own colours (r27, r28)
export const DESIGN_GLSL = 'bx';                // the same, in the shaders
const TAU = Math.PI * 2;
const C = { b: '#1a35cf', r: '#d3201c', t: '#12a596', w: '#f3e8bf', g: '#1c9a40', y: '#efb52a', v: '#4a3cc4', o: '#e5701a', c: '#2f8fe0' };
// out, inn: the outer and the inner leaves; tr: the transom (M: the middle light's lozenges and their ground, S: the side lights'); hd: the head (c, cr
// the middle wheel and its ring, s, sr the next six, f the flowers, k the blocks). Read off r27 and r28 from the north end to the qibla; the nets by turns as before
const petal = (mid, side, corner, bow, sideBow, star, bg) => ({ mid, side, corner, bow, sideBow, star, bg }), penta = (mid, side, corner, bow, sideBow, endBow, p, kite) => ({ mid, side, corner, bow, sideBow, endBow, penta: p, kite });
const SCHEME = [
  { kind: 'petal', out: petal('t', 'r', 'b', 'b', 'b', 'w', 'v'), inn: petal('r', 't', 'b', 'b', 'g', 'w', 'v'), tr: { M: ['r', 'b', 'w'], S: ['w', 'b', 'r'], edge: 't' }, hd: { c: 'b', cr: 'w', s: 'w', sr: 't', f: 'r', k: 'b', far: ['b', 'w'] } },
  { kind: 'penta', out: penta('y', 'g', 'g', 'b', 'w', 'b', 'y', 'b'), inn: penta('g', 'y', 'y', 'r', 'b', 'w', 'y', 'b'), tr: { M: ['y', 'r', 'w'], S: ['g', 'y', 'w'], edge: 'b' }, hd: { c: 'r', cr: 'b', s: 'r', sr: 'v', f: 'y', k: 'b', far: ['g', 'y'] } },
  { kind: 'petal', out: petal('b', 'w', 'r', 'r', 'y', 'y', 'b'), inn: petal('w', 'b', 'r', 'g', 'b', 'y', 'r'), tr: { M: ['b', 'r', 'w'], S: ['y', 'r', 'w'], edge: 'g' }, hd: { c: 'w', cr: 'b', s: 't', sr: 'r', f: 'y', k: 'w', far: ['b', 'y'] } },
  { kind: 'fields', out: { bar: 'g', dot: 'r', ground: 'y', ground2: 'y', ring: 'r', heart: 'b', loz: 'b', side: 'r' }, inn: { bar: 'v', dot: 'r', ground: 'w', ground2: 'w', ring: 'o', heart: 't', loz: 'b', side: 'y' }, tr: { M: ['w', 'o', 'w'], S: ['o', 'g', 'w'], edge: 'y' }, hd: { c: 'o', cr: 't', s: 'g', sr: 'r', f: 'b', k: 'w', far: ['c', 'w'] } },
  { kind: 'petal', out: petal('y', 'g', 'b', 'r', 'r', 'w', 'b'), inn: petal('g', 'y', 'r', 'b', 'w', 'w', 'b'), tr: { M: ['g', 'r', 'y'], S: ['b', 'g', 'y'], edge: 'r' }, hd: { c: 'y', cr: 'g', s: 'b', sr: 'w', f: 'r', k: 'y', far: ['r', 'g'] } },
  { kind: 'penta', out: penta('b', 'w', 'w', 'b', 'w', 'b', 't', 'r'), inn: penta('w', 'b', 'b', 'y', 'b', 'w', 't', 'r'), tr: { M: ['t', 'r', 'w'], S: ['r', 't', 'w'], edge: 'b' }, hd: { c: 'b', cr: 't', s: 'r', sr: 'b', f: 'w', k: 'r', far: ['g', 't'] } },
  { kind: 'petal', out: petal('r', 'b', 'y', 'g', 't', 'y', 'g'), inn: petal('b', 'r', 'g', 'y', 'r', 'w', 'g'), tr: { M: ['r', 'g', 'w'], S: ['b', 'r', 'y'], edge: 'b' }, hd: { c: 'g', cr: 'y', s: 'y', sr: 'b', f: 'g', k: 'r', far: ['b', 'r'] } },
];
export const LEAF = { y0: 0.6, y1: 1.9, share: 0.655 };   // the glass of a leaf: from, to (m), its share of the leaf's width
export const M_FRAME = 0.075;                             // the lining's width
export const RAILS = [[1.98, 2.08], [2.5, 2.6]];         // the rails under and over the transom

export function windowTextures() {
  const PX = 180, W = Math.round(WIN.w * PX), H = Math.round(WIN.crown * PX);
  const Z = 2.0, [cl, gl] = canvas(Math.round(DESIGNS * W * Z), Math.round(H * Z)), [cs, gs] = canvas(DESIGNS * W, H);
  gl.scale(Z, Z);   // (the look is drawn finer than the light it throws)
  const HEAD = headPts(WIN.w, WIN.spring, WIN.crown, 32);
  for (const [g, look] of [[gl, true], [gs, false]]) for (let v = 0; v < DESIGNS; v++) {
    const R = rng(21 + v), Q = SCHEME[v], ox = v * W, WOOD = look ? '#4a2713' : '#000', CAME = look ? '#140b05' : '#000', cw = look ? 1.5 : 1.0;
    const X = (u) => ox + (u + WIN.w / 2) * PX, Y = (h) => H - h * PX, S = PX;
    // each pane its own: the pot's shade, thicker or thinner glass (the darks go deeper, the creams stay clear)
    const col = (k) => { const q = 0.66 + R() * 0.46, warm = (R() - 0.5) * 18, n = parseInt(C[k].slice(1), 16), f = (c, d) => Math.max(0, Math.min(255, c * (k === 'w' || k === 'y' ? 0.6 + 0.4 * q : q) + d)) | 0; return `rgb(${f(n >> 16, warm)},${f(n >> 8 & 255, k === 't' ? warm : 0)},${f(n & 255, -warm)})`; };
    const outline = () => { g.beginPath(); g.moveTo(X(-WIN.w / 2), H); for (const [u, h] of HEAD) g.lineTo(X(u), Y(h)); g.lineTo(X(WIN.w / 2), H); g.closePath(); };
    g.save(); outline(); g.clip(); g.fillStyle = WOOD; g.fillRect(ox, 0, W, H); g.lineJoin = 'round';
    // one pane: its colour, in the look a streak or two and a lighter side, then its came
    const finish = (x, y, r, k) => {
      g.fillStyle = col(k); g.fill();
      if (look) {
        const a = R() * TAU, dx = Math.cos(a) * r, dy = Math.sin(a) * r, gr = g.createLinearGradient(x - dx, y - dy, x + dx, y + dy), q = 0.10 + R() * 0.2;
        gr.addColorStop(0, `rgba(255,250,225,${q})`); gr.addColorStop(0.4 + R() * 0.2, 'rgba(255,255,255,0)'); gr.addColorStop(1, `rgba(0,0,20,${q * 1.2})`); g.fillStyle = gr; g.fill();
      }
      g.strokeStyle = CAME; g.lineWidth = cw; g.stroke();
    };
    const poly = (p, k) => { let x = 0, y = 0; g.beginPath(); for (const [a, b] of p) { g.lineTo(a, b); x += a; y += b; } g.closePath(); x /= p.length; y /= p.length; finish(x, y, Math.hypot(p[0][0] - x, p[0][1] - y), k); };
    const box = (x0, y0, x1, y1) => { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); };
    const P = (x, y, r, a) => [x + Math.cos(a) * r, y + Math.sin(a) * r];

    // ---- the door leaves
    const m = M_FRAME, LW = (WIN.w - 2 * m) / 4, L0 = -WIN.w / 2 + m;
    for (let l = 0; l < 4; l++) {
      const a = X(L0 + l * LW), b = X(L0 + (l + 1) * LW), w = b - a;
      if (look) {
        g.fillStyle = '#6b3a1c'; g.fillRect(a + 2, Y(1.98), w - 4, Y(0.05) - Y(1.98));
        for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '40,18,6' : '150,92,50'},0.16)`; g.fillRect(a + R() * w, Y(1.98), 0.5 + R() * 2, Y(0.05) - Y(1.98)); }
        g.strokeStyle = '#31190a'; g.lineWidth = 3; g.strokeRect(a + w * 0.18, Y(0.5), w * 0.64, Y(0.14) - Y(0.5)); g.strokeStyle = 'rgba(190,130,80,0.6)'; g.lineWidth = 1.5; g.strokeRect(a + w * 0.18 + 5, Y(0.5) + 5, w * 0.64 - 10, Y(0.14) - Y(0.5) - 10);
      }
      const gw = w * LEAF.share, x0 = a + (w - gw) / 2, x1 = x0 + gw, y0 = Y(LEAF.y1), y1 = Y(LEAF.y0);
      box(x0, y0, x1, y1); drawLeaf(Q.kind, { poly }, x0, y0, x1, y1, l === 0 || l === 3 ? Q.out : Q.inn); g.restore();
      g.strokeStyle = look ? '#2c1608' : '#000'; g.lineWidth = 4; g.strokeRect(x0, y0, gw, y1 - y0);
      if (look && (l === 1 || l === 2)) { g.fillStyle = '#b98a4a'; g.fillRect(l === 1 ? b - 9 : a + 5, Y(1.1), 4, 12); }
    }
    g.fillStyle = look ? '#3a1d0c' : '#000'; for (let l = 0; l <= 4; l++) g.fillRect(X(L0 + l * LW) - 3, Y(1.98), 6, Y(0) - Y(1.98));

    // ---- the transom in three lights: the panes run in lozenges of nine, one colour each, on the middle light three and
    // a half of them across, on each side light a single one round a pane of another colour (r03, r10, r15)
    const mu = LW, lights = [[-WIN.w / 2 + m, -mu - 0.03], [-mu + 0.03, mu - 0.03], [mu + 0.03, WIN.w / 2 - m]];
    lights.forEach(([u0, u1], li) => {
      const x0 = X(u0), x1 = X(u1), y0 = Y(2.5), y1 = Y(2.08), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, midL = li === 1;
      const e = (y1 - y0) / 6, ex = midL ? (x1 - x0) / 26 * 1.02 : (x1 - x0) / 10; box(x0, y0, x1, y1);
      for (let i = -15; i <= 15; i++) for (let j = -4; j <= 4; j++) {
        if ((i + j) & 1) continue; const x = cx + i * ex, y = cy + j * e; if (x < x0 - ex || x > x1 + ex) continue;
        let k; if (midL) { const n = Math.round(i / 6), d = Math.abs(i - n * 6) + Math.abs(j); k = d <= 2 ? (n === 0 ? Q.tr.M[0] : Math.abs(n) === 1 ? (Math.abs(i) < 5 ? Q.tr.M[0] : Q.tr.M[1]) : Q.tr.M[1]) : Q.tr.M[2]; if (Math.abs(i) > 11) k = Q.tr.edge; }
        else { const d = Math.max(Math.abs(i), Math.abs(j)); k = i === 0 && j === 0 ? Q.tr.S[0] : Math.abs(i) + Math.abs(j) <= 2 ? Q.tr.S[1] : Math.abs(i) >= 5 ? Q.tr.edge : Q.tr.S[2]; }
        // the panes interlock: each edge an S-curve, so every pane is full above and below and waisted at its sides
        g.beginPath(); const V = [[0, -1], [1, 0], [0, 1], [-1, 0]]; for (let q = 0; q < 4; q++) { const [p0, p1] = [V[q], V[(q + 1) % 4]]; for (let n = 0; n < 9; n++) { const t = n / 9, o = 0.055 * Math.sin(t * TAU) * (q % 2 ? -1 : 1), px = p0[0] + (p1[0] - p0[0]) * t, py = p0[1] + (p1[1] - p0[1]) * t; g.lineTo(x + (px + Math.sign(p0[0] + p1[0]) * o) * ex, y + (py + Math.sign(p0[1] + p1[1]) * o) * e); } } g.closePath(); finish(x, y, e, k);
      }
      g.restore();
    });

    // ---- the head
    const hx = X(0), hy = Y(2.6 + 0.60), D = 0.82 * S, RW = 0.43 * D, h = Q.hd; box(ox, 0, ox + W, Y(2.6));
    const lat = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = hx + (i * Math.sqrt(3) / 2) * D, y = hy + (j + (i & 1 ? 0.5 : 0)) * D; if (Math.hypot(x - hx, y - hy) < 2.3 * D) lat.push([x, y, Math.hypot(x - hx, y - hy)]); }
    // between every three wheels a flower of six pointed petals
    for (const [x, y] of lat) for (const s of [0, 1]) { const f = P(x, y, D / Math.sqrt(3), s * Math.PI / 3); for (let q = 0; q < 6; q++) { const a = Math.PI / 6 + q * Math.PI / 3 + Math.PI / 6 * 0; const tip = 0.33 * D; poly([f, P(...f, 0.2 * D, a - Math.PI / 6), P(...f, tip, a), P(...f, 0.2 * D, a + Math.PI / 6)], h.f); } }
    // between every two a block of six small panes, its ends resting on the wheels' rims
    for (const [x, y] of lat) for (let q = 0; q < 3; q++) { const a = Math.PI / 2 + q * Math.PI / 3, nx = -Math.sin(a), ny = Math.cos(a), c = P(x, y, D / 2, a); for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) { const at = (t, o) => [c[0] + nx * t * 0.093 * D + Math.cos(a) * o, c[1] + ny * t * 0.093 * D + Math.sin(a) * o], ou = (t) => s * (0.075 + 0.016 * t * t) * D; poly([at(i - 0.5, 0), at(i + 0.5, 0), at(i + 0.5, ou(i + 0.5)), at(i - 0.5, ou(i - 0.5))], h.k); } }
    // the wheels: twelve round-ended petals, and round them a ring of twenty-four panes that follow the petals' ends
    for (const [x, y, d] of lat) {
      const mid = d < 1, far = d > 1.2 * D, a0 = Math.PI / 12, [ci, co] = mid ? [h.c, h.cr] : far ? h.far : [h.s, h.sr], ri = 0.56 * RW, rt = 0.63 * RW;
      for (let q = 0; q < 24; q++) { const a = q / 24 * TAU + a0, b = a + TAU / 24, tipA = q % 2 ? rt : ri, tipB = q % 2 ? ri : rt; poly([P(x, y, tipA, a), P(x, y, RW, a), P(x, y, RW * 1.004, (a + b) / 2), P(x, y, RW, b), P(x, y, tipB, b)], co); }
      for (let q = 0; q < 12; q++) { const a = q / 12 * TAU + a0, b = a + TAU / 12, c = (a + b) / 2; poly([[x, y], P(x, y, ri, a), P(x, y, rt * 0.99, a + (b - a) * 0.3), P(x, y, rt, c), P(x, y, rt * 0.99, b - (b - a) * 0.3), P(x, y, ri, b)], ci); }
      g.beginPath(); g.arc(x, y, RW * 0.07, 0, TAU); g.fillStyle = CAME; g.fill();
    }
    g.restore();
    g.fillStyle = WOOD; for (const s of [-1, 1]) g.fillRect(X(s * mu) - 0.03 * S, 0, 0.06 * S, Y(2.05));
    for (const [a, b] of RAILS) g.fillRect(ox, Y(b), W, Y(a) - Y(b));
    // the thick wooden lining
    g.strokeStyle = WOOD; g.lineWidth = 2 * m * S; outline(); g.stroke();
    g.fillStyle = WOOD; g.fillRect(ox, Y(0.06), W, 0.06 * S);
    // dust and small bubbles in the glass
    if (look) for (let k = 0; k < 3500; k++) { g.fillStyle = `rgba(${R() < 0.6 ? '255,255,255' : '10,8,20'},${R() * 0.12})`; g.fillRect(ox + R() * W, R() * H, 1.4, 1.4); }
    g.restore();
  }
  return { look: tex(cl, true, false), light: tex(cs, true, false) };
}

// ---- the glare round a window: its outline, white, blurred wide, nothing at the plane's edges and nothing over the
// glass itself (the plane is 4.6 x 6 m, the window's foot 0.85 m above its bottom edge)
export function haloTexture() {
  const PX = 40, W = Math.round(4.6 * PX), H = Math.round(6 * PX), [c, g] = canvas(W, H), HEAD = headPts(WIN.w, WIN.spring, WIN.crown, 24);
  const X = (u) => W / 2 + u * PX, Y = (h) => H - (h + 0.85) * PX;
  const outline = () => { g.beginPath(); g.moveTo(X(-WIN.w / 2), Y(0)); for (const [u, h] of HEAD) g.lineTo(X(u), Y(h)); g.lineTo(X(WIN.w / 2), Y(0)); g.closePath(); };
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.filter = 'blur(16px)'; g.fillStyle = '#fff'; outline(); g.fill(); g.filter = 'none';
  g.globalCompositeOperation = 'destination-in';
  const eg = g.createLinearGradient(0, 0, W, 0); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(0.15, '#000'); eg.addColorStop(0.85, '#000'); eg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = eg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(6px)'; g.fillStyle = 'rgba(0,0,0,0.62)'; outline(); g.fill();
  g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  return tex(c, true, false);
}
