// The orosi windows' glass (how it looks, the light it passes) and the glare round them, drawn after r03, r05, r10, r14
// and r27. Each window: four door leaves over raised wooden panels, their glass a chain of ten-fold rosettes in small
// panes (the middle bay: a straight lattice of rectangles, octagons and small crosses); a transom in three lights of
// curved lozenges; the pointed head in three lights, a great wheel in the middle, smaller wheels round it, red star
// flowers between them. Glass: cobalt, ruby, green-turquoise, cream, green, amber, in thin cames.
// Four designs side by side in one atlas (u quarters): three colourings of the side bays, and the middle bay's own.
import { rng } from "../../../tex.js";
import { canvas, tex } from "./canvas.js";
import { WIN } from "../layout.js";
import { headPts } from "../arch-profile.js";

export const DESIGNS = 4;
export const designOf = (bay) => (bay === 3 ? 3 : bay % 3);   // the design of the window in bay 0..6 (light.js GLASS_FN does the same)
const TAU = Math.PI * 2;
const C = { b: '#1b3ccf', r: '#d61f1c', t: '#10a58f', w: '#f5e9b8', g: '#17993a', y: '#f2b41c', p: '#5a2fb8', o: '#ee7a12' };
// per side design: the leaves' two wheels, pentagons, darts (a); transom colours, head colours
const SCHEME = [
  { a: ['w', 'b', 't', 'r'], tr: ['b', 'r', 't'], hd: { c: ['b', 'w', 'b'], s: ['w', 't'], f: 'r', bg: 'b' } },
  { a: ['b', 'r', 't', 'w'], tr: ['r', 'b', 't'], hd: { c: ['b', 'w', 't'], s: ['w', 'r'], f: 'b', bg: 't' } },
  { a: ['y', 'r', 't', 'b'], tr: ['t', 'r', 'b'], hd: { c: ['t', 'r', 'b'], s: ['w', 'b'], f: 'r', bg: 't' } },
];

export function windowTextures() {
  const PX = 180, W = Math.round(WIN.w * PX), H = Math.round(WIN.crown * PX);
  const Z = 1.8, [cl, gl] = canvas(Math.round(DESIGNS * W * Z), Math.round(H * Z)), [cs, gs] = canvas(DESIGNS * W, H);
  gl.scale(Z, Z);   // (the look is drawn finer than the light it throws)
  const HEAD = headPts(WIN.w, WIN.spring, WIN.crown, 32);
  for (const [g, look] of [[gl, true], [gs, false]]) for (let v = 0; v < DESIGNS; v++) {
    const R = rng(21 + v), ox = v * W, WOOD = look ? '#4a2713' : '#000', CAME = look ? '#1a0e06' : '#000', cw = look ? 1.7 : 1.1;
    const X = (u) => ox + (u + WIN.w / 2) * PX, Y = (h) => H - h * PX, S = PX;
    const col = (k) => { const c = C[k]; if (!look) return c; const q = 0.88 + R() * 0.2, n = parseInt(c.slice(1), 16); return `rgb(${Math.min(255, (n >> 16) * q) | 0},${Math.min(255, (n >> 8 & 255) * q) | 0},${Math.min(255, (n & 255) * q) | 0})`; };
    const outline = () => { g.beginPath(); g.moveTo(X(-WIN.w / 2), H); for (const [u, h] of HEAD) g.lineTo(X(u), Y(h)); g.lineTo(X(WIN.w / 2), H); g.closePath(); };
    g.save(); outline(); g.clip(); g.fillStyle = WOOD; g.fillRect(ox, 0, W, H);
    g.lineJoin = 'round';
    const poly = (p, k) => { g.beginPath(); for (const [x, y] of p) g.lineTo(x, y); g.closePath(); g.fillStyle = col(k); g.fill(); g.strokeStyle = CAME; g.lineWidth = cw; g.stroke(); };
    const rect = (x0, y0, x1, y1, k) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], k);
    const box = (x0, y0, x1, y1) => { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); };
    const P = (x, y, r, a) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
    // a ring of n wedges from radius r0 to r1, colours in turn
    const wedges = (x, y, r0, r1, n, ks, rot = 0, round = 0) => { for (let i = 0; i < n; i++) { const a0 = rot + i / n * TAU, a1 = rot + (i + 1) / n * TAU, am = (a0 + a1) / 2; const p = [P(x, y, r0, a0), P(x, y, r1, a0)]; if (round) p.push(P(x, y, r1 * (1 + round), am - 0.3 * (a1 - a0) / 2), P(x, y, r1 * (1 + round), am + 0.3 * (a1 - a0) / 2)); else p.push(P(x, y, r1 * 1.004, am)); p.push(P(x, y, r1, a1), P(x, y, r0, a1)); poly(p, ks[i % ks.length]); } };
    // ---- the door leaves
    const m = 0.075, LW = (WIN.w - 2 * m) / 4, L0 = -WIN.w / 2 + m;
    for (let l = 0; l < 4; l++) {
      const a = X(L0 + l * LW), b = X(L0 + (l + 1) * LW), w = b - a;
      if (look) {
        g.fillStyle = '#6b3a1c'; g.fillRect(a + 2, Y(1.98), w - 4, Y(0.05) - Y(1.98));
        for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '40,18,6' : '150,92,50'},0.16)`; g.fillRect(a + R() * w, Y(1.98), 1 + R() * 2, Y(0.05) - Y(1.98)); }
        g.strokeStyle = '#31190a'; g.lineWidth = 3; g.strokeRect(a + w * 0.18, Y(0.5), w * 0.64, Y(0.14) - Y(0.5)); g.strokeStyle = 'rgba(190,130,80,0.6)'; g.lineWidth = 1.5; g.strokeRect(a + w * 0.18 + 5, Y(0.5) + 5, w * 0.64 - 10, Y(0.14) - Y(0.5) - 10);
      }
      const gw = w * 0.66, x0 = a + (w - gw) / 2, x1 = x0 + gw, y0 = Y(1.9), y1 = Y(0.6), mx = (x0 + x1) / 2, hh = y1 - y0;
      box(x0, y0, x1, y1);
      if (v < 3) {
        // the ten-fold star lattice (r10): wheels of ten petals up the middle, half wheels at the panel's sides between them, all on
        // one net, a ring of ten pentagons round each (shared where two wheels meet), small darts between
        const sc = SCHEME[v], st = hh / 2, e = Math.PI / 10, odd = l === 1 || l === 2 ? 0 : 1, rp = Math.hypot(gw / 2, st / 2) / 2, W10 = [];
        for (let j = -1; j <= 4; j++) for (const s of j % 2 ? [-1, 1] : [0]) W10.push([mx + s * gw / 2, y0 + j * st / 2 + (odd ? 0 : st / 2), j % 2 ? sc.a[1 - odd] : sc.a[odd]]);
        g.fillStyle = col(sc.a[3]); g.fillRect(x0, y0, gw, hh);
        for (const [x, y] of W10) for (let i = 0; i < 10; i++) { const a = e + i * 2 * e; g.beginPath(); g.moveTo(...P(x, y, rp * 0.7, a + e)); g.lineTo(...P(x, y, rp * 1.36, a + e)); g.strokeStyle = CAME; g.lineWidth = cw; g.stroke(); }
        for (const [x, y] of W10) for (let i = 0; i < 10; i++) { const a = e + i * 2 * e, [px, py] = P(x, y, rp, a); poly(Array.from({ length: 5 }, (_, q) => P(px, py, rp * 0.275, a + q / 5 * TAU)), sc.a[2]); }
        for (const [x, y, k] of W10) for (let i = 0; i < 10; i++) { const a = e + i * 2 * e; poly([[x, y], P(x, y, rp * 0.56, a - e * 0.86), P(x, y, rp * 0.7, a), P(x, y, rp * 0.56, a + e * 0.86)], k); }
      } else {   // the middle bay (r14, r27): a border of small rectangles round a lattice of octagons, squares and crosses
        const out = l === 0 || l === 3, B = out ? 'g' : 'p', F = out ? 'w' : 'b', q = gw / 6;
        rect(x0, y0, x1, y1, F);
        for (let j = 0; j < 12; j++) for (const s of [0, 1]) rect(s ? x1 - q * 0.8 : x0, y0 + j * hh / 12, s ? x1 : x0 + q * 0.8, y0 + (j + 1) * hh / 12, j % 3 === 1 ? 'y' : B);
        for (let i = 0; i < 4; i++) { rect(x0 + q * 0.8 + i * (gw - 1.6 * q) / 4, y0, x0 + q * 0.8 + (i + 1) * (gw - 1.6 * q) / 4, y0 + q * 0.7, i % 2 ? 'y' : B); rect(x0 + q * 0.8 + i * (gw - 1.6 * q) / 4, y1 - q * 0.7, x0 + q * 0.8 + (i + 1) * (gw - 1.6 * q) / 4, y1, i % 2 ? B : 'y'); }
        for (let j = 0; j < 3; j++) {
          const cy = y0 + (j + 0.5) * hh / 3, e = q * 1.55, o = e * 0.45;
          poly([[mx - o, cy - e], [mx + o, cy - e], [mx + e, cy - o], [mx + e, cy + o], [mx + o, cy + e], [mx - o, cy + e], [mx - e, cy + o], [mx - e, cy - o]], j === 1 ? 'r' : out ? 'y' : 'w');
          rect(mx - e * 0.5, cy - e * 0.5, mx + e * 0.5, cy + e * 0.5, j === 1 ? 'w' : 'r'); poly([[mx, cy - e * 0.4], [mx + e * 0.4, cy], [mx, cy + e * 0.4], [mx - e * 0.4, cy]], out ? 'g' : 'b');
          if (j < 2) { const yy = y0 + (j + 1) * hh / 3; rect(mx - q * 1.5, yy - q * 0.28, mx + q * 1.5, yy + q * 0.28, B); rect(mx - q * 0.3, yy - q * 0.8, mx + q * 0.3, yy + q * 0.8, 'y'); }
        }
      }
      g.restore();
      g.strokeStyle = look ? '#2c1608' : '#000'; g.lineWidth = 5; g.strokeRect(x0, y0, gw, hh);
      if (look && (l === 1 || l === 2)) { g.fillStyle = '#b98a4a'; g.fillRect(l === 1 ? b - 9 : a + 5, Y(1.1), 4, 12); }
    }
    g.fillStyle = look ? '#3a1d0c' : '#000'; for (let l = 0; l <= 4; l++) g.fillRect(X(L0 + l * LW) - 3, Y(1.98), 6, Y(0) - Y(1.98));

    // ---- the transom, 2.08 to 2.5 m, in three lights: curved lozenges in lozenge-shaped groups of one colour (r03, r10, r27)
    const mu = LW, lights = [[-WIN.w / 2 + m, -mu - 0.03], [-mu + 0.03, mu - 0.03], [mu + 0.03, WIN.w / 2 - m]];
    const T = v < 3 ? SCHEME[v].tr : ['y', 'o', 'g'];
    for (const [u0, u1] of lights) {
      const x0 = X(u0), x1 = X(u1), y0 = Y(2.5), y1 = Y(2.08), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      // interlocking four-lobed panes (r10, r27): each a curved lozenge whose lobes fit the waists of its neighbours; the colours
      // run in lozenge-shaped groups, deep red, blue and turquoise, a cream pane only at each group's heart
      const e = (y1 - y0) / 5; box(x0, y0, x1, y1); g.fillStyle = col(T[2]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
      for (let i = -24; i <= 24; i++) for (let j = -4; j <= 4; j++) {
        const x = cx + i * e, y = cy + j * e; if ((i + j) & 1 || x < x0 - e || x > x1 + e) continue;
        const M = 6, ii = ((i + 3) % M + M) % M - 3, d = Math.abs(ii) + Math.abs(j), n = Math.floor((i + 3) / M), k = d === 0 ? 'w' : d <= 2 ? T[((n % 2) + 2) % 2] : T[2], h = e * 0.98;
        g.beginPath(); for (let q = 0; q <= 48; q++) { const a = q / 48 * TAU, rr = h * (0.74 + 0.27 * Math.cos(4 * a)); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = col(k); g.fill(); g.strokeStyle = CAME; g.lineWidth = cw; g.stroke();
      }
      g.restore();
    }

    // ---- the head: wheels and star flowers, two mullions
    const sy = Y(2.6), hx = X(0), hy = Y(2.6 + 0.62), D = 0.87 * S;
    box(ox, 0, ox + W, sy);
    const h = v < 3 ? SCHEME[v].hd : { c: ['r', 'w', 'r'], s: ['r', 'w'], f: 'g', bg: 't' };
    g.fillStyle = col(h.bg); g.fillRect(ox, 0, W, sy);
    // the ground between the wheels in small panes
    g.strokeStyle = CAME; g.lineWidth = cw; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; g.beginPath(); g.moveTo(...P(hx, hy, 0.4 * S, a)); g.lineTo(...P(hx, hy, 2 * S, a)); g.stroke(); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, [x, y] = P(hx, hy, 0.76 * S, a); wedges(x, y, 0.09 * S, 0.24 * S, 10, [v < 3 ? 'w' : 'y'], 0); wedges(x, y, 0, 0.19 * S, 10, [h.f], 0.1); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, [x, y] = P(hx, hy, 1.42 * S, a); wedges(x, y, 0, 0.3 * S, 12, [h.f], 0); }
    const sat = (x, y) => { wedges(x, y, 0.2 * S, 0.37 * S, 20, [h.s[1]], 0, 0.02); wedges(x, y, 0.045 * S, 0.21 * S, 12, [h.s[0]], 0, 0.04); g.beginPath(); g.arc(x, y, 0.045 * S, 0, TAU); g.fillStyle = col(h.f); g.fill(); g.stroke(); };
    for (let i = 0; i < 6; i++) sat(...P(hx, hy, D, Math.PI / 6 + i / 6 * TAU));
    for (const s of [-1, 1]) sat(hx + s * 1.5 * S, hy);
    wedges(hx, hy, 0.36 * S, 0.5 * S, 24, [h.c[1]], 0, 0.02); wedges(hx, hy, 0.17 * S, 0.37 * S, 24, [h.c[0], v < 3 ? h.c[0] : 'y'], 0, 0.02);
    wedges(hx, hy, 0, 0.18 * S, 12, [h.c[2], v < 3 ? 'w' : 'y'], 0);
    g.restore();
    g.fillStyle = WOOD; for (const s of [-1, 1]) g.fillRect(X(s * mu) - 0.03 * S, 0, 0.06 * S, Y(2.05));
    if (look) { g.fillStyle = 'rgba(200,140,90,0.35)'; for (const y of [1.99, 2.52]) g.fillRect(ox, Y(y + 0.05), W, 2); }
    // the thick wooden lining, and the old glass's unevenness
    g.strokeStyle = WOOD; g.lineWidth = 2 * m * S; outline(); g.stroke();
    g.fillStyle = WOOD; g.fillRect(ox, Y(0.06), W, 0.06 * S);
    if (look) for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(255,255,255,${R() * 0.1})`; g.fillRect(ox + R() * W, R() * H, 2, 2); }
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
  g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(6px)'; g.fillStyle = 'rgba(0,0,0,0.92)'; outline(); g.fill();
  g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  return tex(c, true, false);
}
