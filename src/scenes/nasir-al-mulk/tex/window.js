// The orosi windows (how they look, the light they pass) and the glare round them (drawn, refs r03, r05, r10, r12, r14).
import { rng } from "../../../tex.js";
import { canvas, tex, wrap, flower } from "./canvas.js";
import { WIN } from "../layout.js";

// ---- the orosi windows (refs r03, r05, r10, r12, r14). In each pointed opening a wooden frame: four door leaves, each
// a raised wooden panel under a tall glazed panel; a transom of star-lattice panels; and the fanlight in the pointed
// head. Two designs, side by side in one atlas: [0, 0.5) for six bays (leaves of stacked twelve-point star rosettes,
// a fan of petal rings round a rosette in the head; leaves of plain coloured panes with a lozenge in each) and [0.5, 1) for the middle bay (leaves of eight-point stars in a
// square lattice, a great sunburst wheel among interlocking daisies in the head). Glass red, cobalt, yellow, green,
// clear, turquoise, orange, in thin wooden cames. 200 px/m over the opening (w x crown). Two pictures: `look` (glass
// colours, brown wood; alpha = inside the arch) and `light` (the colour the sun comes through with: wood and wall black).
export function windowTextures() {
  const PX = 200, W = Math.round(WIN.w * PX), H = Math.round(WIN.crown * PX);
  const [cl, gl] = canvas(2 * W, H), [cs, gs] = canvas(2 * W, H);
  const G = { r: '#d8162c', b: '#1c3bd0', y: '#f7bd00', g: '#18a548', w: '#f2efe2', t: '#22b3dc', o: '#f06c10', p: '#c8307a' };
  const sp = WIN.w, hh = WIN.crown - WIN.spring, Rr = (hh * hh + sp * sp / 4) / sp, top = Math.asin(hh / Rr);
  for (const [g, look] of [[gl, true], [gs, false]]) for (let v = 0; v < 2; v++) {
    const R = rng(21 + v), ox = v * W;
    const X = (u) => ox + (u + WIN.w / 2) * PX, Y = (h) => H - h * PX;
    const WOOD = look ? '#2e1a0e' : '#000', CAME = look ? '#24140a' : '#000';
    g.save();
    g.beginPath(); g.moveTo(X(-sp / 2), H); g.lineTo(X(-sp / 2), Y(WIN.spring));
    for (let i = 1; i <= 32; i++) { const t = top * i / 32; g.lineTo(X(-sp / 2 + Rr - Rr * Math.cos(t)), Y(WIN.spring + Rr * Math.sin(t))); }
    for (let i = 31; i >= 0; i--) { const t = top * i / 32; g.lineTo(X(sp / 2 - Rr + Rr * Math.cos(t)), Y(WIN.spring + Rr * Math.sin(t))); }
    g.lineTo(X(sp / 2), H); g.closePath(); g.clip();
    g.fillStyle = WOOD; g.fillRect(ox, 0, W, H);
    const poly = (pts, c) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = CAME; g.lineWidth = 1.6; g.stroke(); };
    const disc = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = c; g.fill(); g.strokeStyle = CAME; g.lineWidth = 1.6; g.stroke(); };
    const box = (x0, y0, x1, y1) => { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); };
    // a rosette: a ring of kite petals round an n-point star, a disc in the middle (r10's leaves, r03's head)
    const rosette = (x, y, r, n, c) => {
      disc(x, y, r, c[0]);
      for (let k = 0; k < n; k++) { const a = k / n * 6.2832, d = Math.PI / n; poly([[x + Math.cos(a - d) * r * 0.62, y + Math.sin(a - d) * r * 0.62], [x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.98], [x + Math.cos(a + d) * r * 0.62, y + Math.sin(a + d) * r * 0.62], [x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5]], k % 2 ? c[1] : c[2]); }
      const st = []; for (let k = 0; k < 2 * n; k++) { const a = k / (2 * n) * 6.2832, rr = k % 2 ? r * 0.3 : r * 0.5; st.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } poly(st, c[3]);
      disc(x, y, r * 0.16, c[4]);
    };
    const daisy = (x, y, r, n, c) => {
      disc(x, y, r, c[0]);
      for (let k = 0; k < n; k++) { const a = k / n * 6.2832; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.38, r * 0.15, a, 0, 6.2832); g.fillStyle = c[1]; g.fill(); g.strokeStyle = CAME; g.lineWidth = 1.2; g.stroke(); }
      disc(x, y, r * 0.22, c[2]);
    };
    // ---- door leaves (0.06 m frame either side; four leaves)
    const L0 = -WIN.w / 2 + 0.06, LW = (WIN.w - 0.12) / 4;
    for (let l = 0; l < 4; l++) {
      const a = X(L0 + l * LW + 0.05), b = X(L0 + (l + 1) * LW - 0.05), y0 = Y(2.36), y1 = Y(0.66), w = b - a;
      if (look) {   // the raised wooden panel under the glass
        g.fillStyle = '#3a2213'; g.fillRect(a, Y(0.56), w, Y(0.12) - Y(0.56)); g.strokeStyle = '#1c0f07'; g.lineWidth = 3; g.strokeRect(a + 8, Y(0.5), w - 16, Y(0.18) - Y(0.5));
        g.fillStyle = '#c9a46a'; g.fillRect(a + w / 2 - 3, Y(1.12), 6, 18);   // a brass handle
      }
      box(a, y0, b, y1);
      if (v === 0) {
        // plain coloured panes in a wooden grid (r05, r14): two across, tall rows, each pane one colour with a lozenge of
        // another set in it; the colours run red, blue, yellow, green, with clear and turquoise between
        const cols = 2, ph = (w / cols) * 1.35, rows = Math.ceil((y1 - y0) / ph);
        const PAL = [[G.r, G.b], [G.b, G.r], [G.y, G.g], [G.g, G.r], [G.w, G.b], [G.t, G.y], [G.r, G.y], [G.b, G.y]];
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const x0 = a + i * w / cols, x1 = x0 + w / cols, ya = y0 + j * ph, yb = ya + ph, [c1, c2] = PAL[(i * 3 + j * 5 + l * 2) % PAL.length];
          poly([[x0, ya], [x1, ya], [x1, yb], [x0, yb]], c1);
          const mx = (x0 + x1) / 2, my = (ya + yb) / 2, hx = (x1 - x0) * 0.32, hy = ph * 0.34;
          poly([[mx, my - hy], [mx + hx, my], [mx, my + hy], [mx - hx, my]], c2);
          g.strokeStyle = CAME; g.lineWidth = 5; g.strokeRect(x0, ya, x1 - x0, ph);
        }
      } else {
        // eight-point stars in a square lattice with crosses between (r14's middle bay)
        const s = w / 2;
        for (let i = 0; i < 2; i++) for (let j = 0; j < Math.ceil((y1 - y0) / s) + 1; j++) {
          const x = a + (i + 0.5) * s, y = y0 + (j + 0.5) * s;
          poly([[x - s / 2, y - s / 2], [x + s / 2, y - s / 2], [x + s / 2, y + s / 2], [x - s / 2, y + s / 2]], [G.t, G.w, G.y][(i + j + l) % 3]);
          const st = []; for (let k = 0; k < 16; k++) { const aa = k * Math.PI / 8 + Math.PI / 8, r2 = k % 2 ? s * 0.26 : s * 0.46; st.push([x + Math.cos(aa) * r2, y + Math.sin(aa) * r2]); }
          poly(st, [G.r, G.b, G.g, G.r][(i + j * 2 + l) % 4]); disc(x, y, s * 0.13, G.y);
        }
      }
      g.restore();
      g.strokeStyle = WOOD; g.lineWidth = 9; g.strokeRect(a, y0, w, y1 - y0);
    }
    // stiles between the leaves, rails
    g.fillStyle = WOOD; for (let l = 0; l <= 4; l++) g.fillRect(X(L0 + l * LW) - 9, Y(2.5), 18, Y(0) - Y(2.5));
    g.fillRect(ox, Y(2.48), W, 26); g.fillRect(ox, Y(WIN.spring + 0.04), W, 18);
    // ---- transom (2.48 to the springing): four star-lattice panels over the leaves
    for (let l = 0; l < 4; l++) {
      const a = X(L0 + l * LW + 0.04), b = X(L0 + (l + 1) * LW - 0.04), y0 = Y(WIN.spring - 0.02), y1 = Y(2.5), s = (y1 - y0);
      box(a, y0, b, y1);
      poly([[a, y0], [b, y0], [b, y1], [a, y1]], v ? G.w : G.t);
      const s2 = s / 2;
      for (let jj = 0; jj < 2; jj++) for (let i = -1; i < (b - a) / s2 + 1; i++) {
        const x = a + (i + 0.5 + (jj % 2) * 0.5) * s2, y = y0 + (jj + 0.5) * s2;
        const st = []; for (let k = 0; k < 16; k++) { const aa = k * Math.PI / 8, r2 = k % 2 ? s2 * 0.25 : s2 * 0.5; st.push([x + Math.cos(aa) * r2, y + Math.sin(aa) * r2]); }
        poly(st, [G.b, G.r, G.y, G.g, G.w][(i + jj * 2 + l + v) % 5]); disc(x, y, s2 * 0.13, v ? G.y : G.w);
      }
      g.restore(); g.strokeStyle = WOOD; g.lineWidth = 7; g.strokeRect(a, y0, b - a, y1 - y0);
    }
    // ---- the fanlight in the head
    const cx = X(0), cy = Y(WIN.spring);
    box(ox, 0, ox + W, Y(WIN.spring + 0.05));
    g.fillStyle = G.t; g.fillRect(ox, 0, W, Y(WIN.spring));
    if (v === 0) {
      // interlocking daisies over the whole head, then rings of petals fanning from a rosette at the bottom middle
      const r = 0.13 * PX;
      for (let i = -6; i <= 6; i++) for (let j = 0; j < 8; j++) {
        const x = cx + (i + (j % 2) * 0.5) * r * 1.9, y = cy - j * r * 1.65;
        daisy(x, y, r, 10, [[G.b, G.g, G.r][(i + j + 9) % 3], (i + j) % 2 ? G.w : G.y, G.r]);
      }
      const rings = [[0.78, 30, G.y, G.w], [0.62, 26, G.r, G.o], [0.48, 22, G.g, G.t], [0.34, 16, G.b, G.w], [0.2, 10, G.y, G.r]];
      for (const [rad, n, c1, c2] of rings) {
        disc(cx, cy, rad * PX, G.b);
        for (let k = 0; k < n; k++) {
          const a0 = Math.PI + k / n * Math.PI, a1 = Math.PI + (k + 1) / n * Math.PI, am = (a0 + a1) / 2, r0 = rad * PX * 0.72;
          poly([[cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0], [cx + Math.cos(am - 0.02) * rad * PX * 0.98, cy + Math.sin(am - 0.02) * rad * PX * 0.98], [cx + Math.cos(am + 0.02) * rad * PX * 0.98, cy + Math.sin(am + 0.02) * rad * PX * 0.98], [cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0]], k % 2 ? c2 : c1);
        }
      }
      rosette(cx, cy, 0.12 * PX, 8, [G.r, G.y, G.w, G.b, G.y]);
    } else {
      // interlocking daisies and red four-point stars between them, a great sunburst wheel in the middle (r10)
      const r = 0.12 * PX;
      for (let i = -7; i <= 7; i++) for (let j = 0; j < 8; j++) {
        const x = cx + i * r * 2, y = cy - (j + 0.5) * r * 2;
        daisy(x, y, r, 8, [G.b, (i + j) % 2 ? G.w : G.y, G.r]);
        poly([[x + r, y - r - 9], [x + r + 9, y - r], [x + r, y - r + 9], [x + r - 9, y - r]], G.r);
      }
      const wy = Y(3.62), wr = 0.38 * PX;
      disc(cx, wy, wr, G.t);
      for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, d = Math.PI / 24; poly([[cx + Math.cos(a - d) * wr * 0.3, wy + Math.sin(a - d) * wr * 0.3], [cx + Math.cos(a) * wr * 0.97, wy + Math.sin(a) * wr * 0.97], [cx + Math.cos(a + d) * wr * 0.3, wy + Math.sin(a + d) * wr * 0.3]], k % 2 ? G.b : G.w); }
      rosette(cx, wy, wr * 0.38, 12, [G.y, G.r, G.o, G.b, G.w]);
      // wooden spokes dividing the head into five sectors
      g.strokeStyle = WOOD; g.lineWidth = 8;
      for (let k = 1; k < 5; k++) { const a = Math.PI + k / 5 * Math.PI; g.beginPath(); g.moveTo(cx + Math.cos(a) * wr, wy + Math.sin(a) * wr * 0.2 + 0); g.lineTo(cx + Math.cos(a) * 2 * PX, cy + Math.sin(a) * 2 * PX); g.stroke(); }
      g.beginPath(); g.arc(cx, wy, wr, 0, 6.2832); g.stroke();
    }
    g.restore();
    // ---- the outer frame of the opening, a thick wooden lining, and old glass's unevenness
    g.strokeStyle = WOOD; g.lineWidth = 22;
    g.beginPath(); g.moveTo(X(-sp / 2), H); g.lineTo(X(-sp / 2), Y(WIN.spring));
    for (let i = 1; i <= 32; i++) { const t = top * i / 32; g.lineTo(X(-sp / 2 + Rr - Rr * Math.cos(t)), Y(WIN.spring + Rr * Math.sin(t))); }
    for (let i = 31; i >= 0; i--) { const t = top * i / 32; g.lineTo(X(sp / 2 - Rr + Rr * Math.cos(t)), Y(WIN.spring + Rr * Math.sin(t))); }
    g.lineTo(X(sp / 2), H); g.stroke();
    g.fillStyle = WOOD; g.fillRect(ox, Y(0.12), W, Y(0) - Y(0.12));
    if (look) for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(255,255,255,${R() * 0.1})`; g.fillRect(ox + R() * W, R() * H, 2, 2); }
    g.restore();
  }
  // outside the arch: transparent in `look`
  return { look: tex(cl, true, false), light: tex(cs, true, false) };
}

// ---- the glare round a window: its pointed-arch outline, white, blurred wide, fading out at the plane's edges
// (the plane is 4.6 x 6.6 m, the window's foot 0.85 m above its bottom edge)
export function haloTexture() {
  const PX = 40, W = Math.round(4.6 * PX), H = Math.round(6.6 * PX), [c, g] = canvas(W, H);
  const sp = WIN.w, hh = WIN.crown - WIN.spring, Rr = (hh * hh + sp * sp / 4) / sp, top = Math.asin(hh / Rr);
  const X = (u) => W / 2 + u * PX, Y = (h) => H - (h + 0.85) * PX;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.filter = 'blur(22px)'; g.fillStyle = '#fff';
  g.beginPath(); g.moveTo(X(-sp / 2), Y(0)); g.lineTo(X(-sp / 2), Y(WIN.spring));
  for (let i = 1; i <= 24; i++) { const t = top * i / 24; g.lineTo(X(-sp / 2 + Rr - Rr * Math.cos(t)), Y(WIN.spring + Rr * Math.sin(t))); }
  for (let i = 23; i >= 0; i--) { const t = top * i / 24; g.lineTo(X(sp / 2 - Rr + Rr * Math.cos(t)), Y(WIN.spring + Rr * Math.sin(t))); }
  g.lineTo(X(sp / 2), Y(0)); g.closePath(); g.fill();
  g.filter = 'none';
  // a fainter, wider glow round it, and nothing at the plane's edges
  const rg = g.createRadialGradient(W / 2, Y(2.2), 10, W / 2, Y(2.2), W * 0.55);
  rg.addColorStop(0, 'rgba(255,255,255,0.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalCompositeOperation = 'lighter'; g.fillStyle = rg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-in';
  const eg = g.createLinearGradient(0, 0, W, 0); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(0.15, '#000'); eg.addColorStop(0.85, '#000'); eg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = eg; g.fillRect(0, 0, W, H);
  // the glow sits in front of the glass: take it off the window itself (a little blurred), so the glass keeps its colours
  g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(6px)'; g.fillStyle = 'rgba(0,0,0,0.92)';
  g.beginPath(); g.moveTo(X(-sp / 2), Y(0)); g.lineTo(X(-sp / 2), Y(WIN.spring));
  for (let i = 1; i <= 24; i++) { const t = top * i / 24; g.lineTo(X(-sp / 2 + Rr - Rr * Math.cos(t)), Y(WIN.spring + Rr * Math.sin(t))); }
  for (let i = 23; i >= 0; i--) { const t = top * i / 24; g.lineTo(X(sp / 2 - Rr + Rr * Math.cos(t)), Y(WIN.spring + Rr * Math.sin(t))); }
  g.lineTo(X(sp / 2), Y(0)); g.closePath(); g.fill();
  g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  return tex(c, true, false);
}
