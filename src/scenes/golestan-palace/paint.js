// Painting helpers for the Qajar facade, drawn in metres onto canvases: two-centred pointed arches, haft-rangi tile
// panels (a yellow or cream ground with scrolling vines, leaves and rosettes in cobalt, turquoise, rose, green and white,
// cobalt borders with a white fillet, the faint grid of the 20 cm tiles), lion-and-sun and bird roundels, buff brick in
// thin courses, carved stone dado panels and the wooden sash windows. Every call paints two canvases at once: the colour
// (albedo) and the data sheet (R = window glow at night, G = roughness, B = relief height for the normal map).
import { rng } from '../../tex.js';

// points of a two-centred pointed arch (x from xa to xb, straight jambs from yb up to the springing)
export function archPts(xa, xb, yb, spring, seg = 12, sharp = 0.22) {
  const w = xb - xa, m = (xa + xb) / 2, c = sharp * w, r = w / 2 + c, ta = Math.acos(-c / r), pts = [[xa, yb], [xa, spring]];
  for (let i = 1; i <= seg; i++) { const t = Math.PI + (ta - Math.PI) * i / seg; pts.push([m + c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  const tb = Math.acos(c / r);
  for (let i = 1; i <= seg; i++) { const t = tb - tb * i / seg; pts.push([m - c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  pts.push([xb, yb]);
  return pts;
}
export const archApex = (w, spring, sharp = 0.22) => spring + Math.sqrt((0.5 + sharp) ** 2 - sharp * sharp) * w;

const PAL = {
  yellow: ['#dcb04a', '#d9a943', '#e2b955'], cream: ['#eee3c6', '#e9dcbc'], white: '#f3eee0', cobalt: '#22479a', navy: '#1a2f6a',
  turq: '#2f9fb0', rose: '#d47f8c', red: '#b8483a', green: '#4f8a48', leaf: '#3f7444', ochre: '#c98a2c', brown: '#5a3220', black: '#2a221d',
  pink: '#e7a7a8', sky: '#7fb6d6', pinkBg: '#e6bcae', blueBg: '#2c58a8',
};

export function painter(W, H, metresW, metresH, x0 = 0, seed = 1) {
  const P = W / metresW;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  let gen = rng(seed); const r = () => gen();
  const X = (x) => (x - x0) * P, Y = (y) => (metresH - y) * P;
  const data = (glow, rough, h) => `rgb(${Math.round(glow * 255)},${Math.round(rough * 255)},${Math.round(h * 255)})`;
  const R = (lo, hi) => lo + r() * (hi - lo), pick = (l) => l[Math.floor(r() * l.length)];

  function path(g, pts) { g.beginPath(); g.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) g.lineTo(X(pts[i][0]), Y(pts[i][1])); g.closePath(); }
  const rectPts = (xa, xb, ya, yb) => [[xa, ya], [xb, ya], [xb, yb], [xa, yb]];
  function fill(pts, col, glow, rough, h) { path(a, pts); a.fillStyle = col; a.fill(); path(d, pts); d.fillStyle = data(glow, rough, h); d.fill(); }
  function clip(pts, fn) { a.save(); d.save(); path(a, pts); a.clip(); path(d, pts); d.clip(); fn(); a.restore(); d.restore(); }
  function stroke(pts, col, wM, h = null, open = false) {
    a.beginPath(); a.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) a.lineTo(X(pts[i][0]), Y(pts[i][1])); if (!open) a.closePath();
    a.strokeStyle = col; a.lineWidth = wM * P; a.stroke();
    if (h !== null) { d.beginPath(); d.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) d.lineTo(X(pts[i][0]), Y(pts[i][1])); if (!open) d.closePath(); d.strokeStyle = data(0, 0.4, h); d.lineWidth = wM * P; d.stroke(); }
  }
  const bbox = (pts) => { let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9; for (const [x, y] of pts) { xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y); } return { xa, xb, ya, yb }; };

  // a rosette: petals round a centre
  function flower(px, py, rad, col, centre) {
    const n = 5 + Math.floor(r() * 4), rot = r() * 6.28;
    a.fillStyle = col;
    for (let k = 0; k < n; k++) { const t = rot + k / n * 6.28; a.beginPath(); a.ellipse(px + Math.cos(t) * rad * 0.55, py + Math.sin(t) * rad * 0.55, rad * 0.5, rad * 0.28, t, 0, 6.28); a.fill(); }
    a.fillStyle = centre; a.beginPath(); a.arc(px, py, rad * 0.28, 0, 6.28); a.fill();
  }
  function leaf(px, py, len, ang, col) { a.save(); a.translate(px, py); a.rotate(ang); a.fillStyle = col; a.beginPath(); a.moveTo(0, 0); a.quadraticCurveTo(len * 0.5, -len * 0.35, len, 0); a.quadraticCurveTo(len * 0.5, len * 0.35, 0, 0); a.fill(); a.restore(); }

  // a haft-rangi panel: ground, scrolling vines with leaves, rosettes, tile joints, border
  function tile(pts, o = {}) {
    const bg = o.bg || pick(PAL.yellow), b = bbox(pts);
    fill(pts, bg, 0, 0.32, 0.62);
    clip(pts, () => {
      const area = (b.xb - b.xa) * (b.yb - b.ya), dens = o.dens ?? 1;
      const vine = o.vine || (bg.startsWith('#d') || bg.startsWith('#e2') ? [PAL.leaf, PAL.cobalt, PAL.green] : [PAL.cobalt, PAL.turq, PAL.leaf]);
      const flowers = o.flowers || [PAL.rose, PAL.red, PAL.cobalt, PAL.white, PAL.pink, PAL.turq];
      // a soft lighter or darker vignette, as the glaze pools
      for (let k = 0; k < area * 0.6; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '255,250,230' : '120,80,30'},${R(0.03, 0.08)})`; a.beginPath(); a.arc(X(R(b.xa, b.xb)), Y(R(b.ya, b.yb)), R(0.1, 0.4) * P, 0, 6.28); a.fill(); }
      // vines: spirals that branch, with leaves and buds along them
      const nV = Math.max(2, Math.round(area * 2.2 * dens));
      for (let v = 0; v < nV; v++) {
        let px = X(R(b.xa, b.xb)), py = Y(R(b.ya, b.yb)), ang = r() * 6.28, turn = R(0.08, 0.2) * (r() < 0.5 ? -1 : 1), step = 0.035 * P;
        const col = pick(vine), len = 18 + Math.floor(r() * 26);
        a.strokeStyle = col; a.lineWidth = Math.max(1, 0.018 * P); a.beginPath(); a.moveTo(px, py);
        const pts2 = [];
        for (let s = 0; s < len; s++) { ang += turn * (1 + s / len); px += Math.cos(ang) * step; py += Math.sin(ang) * step; a.lineTo(px, py); pts2.push([px, py, ang]); }
        a.stroke();
        for (let s = 2; s < pts2.length; s += 3) { const [qx, qy, qa] = pts2[s]; leaf(qx, qy, R(0.05, 0.09) * P, qa + (s % 2 ? 1.2 : -1.2), r() < 0.7 ? PAL.leaf : PAL.turq); }
        const [ex, ey] = pts2[pts2.length - 1]; flower(ex, ey, R(0.05, 0.1) * P, pick(flowers), r() < 0.5 ? PAL.ochre : PAL.white);
      }
      // scattered rosettes and buds
      for (let k = 0; k < area * 9 * dens; k++) flower(X(R(b.xa, b.xb)), Y(R(b.ya, b.yb)), R(0.03, 0.075) * P, pick(flowers), r() < 0.5 ? PAL.ochre : PAL.white);
      // birds now and then (small dark-and-cream silhouettes)
      if (o.birds) for (let k = 0; k < area * 0.5; k++) { const bx = X(R(b.xa, b.xb)), by = Y(R(b.ya, b.yb)), s = R(0.06, 0.1) * P; a.fillStyle = r() < 0.5 ? PAL.navy : PAL.brown; a.beginPath(); a.ellipse(bx, by, s, s * 0.45, R(-0.4, 0.4), 0, 6.28); a.fill(); a.fillStyle = PAL.white; a.beginPath(); a.ellipse(bx + s * 0.3, by - s * 0.15, s * 0.35, s * 0.15, 0.3, 0, 6.28); a.fill(); }
      if (o.medallion) medallion(o.medallion);
      // the tile joints every 20 cm: faint pale lines in the colour, shallow grooves in the relief
      a.strokeStyle = 'rgba(70,55,40,0.22)'; d.strokeStyle = data(0, 0.6, 0.45); a.lineWidth = d.lineWidth = Math.max(0.8, 0.008 * P);
      a.beginPath(); d.beginPath();
      for (let x = Math.ceil(b.xa / 0.2) * 0.2; x < b.xb; x += 0.2) { a.moveTo(X(x), Y(b.ya)); a.lineTo(X(x), Y(b.yb)); d.moveTo(X(x), Y(b.ya)); d.lineTo(X(x), Y(b.yb)); }
      for (let y = Math.ceil(b.ya / 0.2) * 0.2; y < b.yb; y += 0.2) { a.moveTo(X(b.xa), Y(y)); a.lineTo(X(b.xb), Y(y)); d.moveTo(X(b.xa), Y(y)); d.lineTo(X(b.xb), Y(y)); }
      a.stroke(); d.stroke();
    });
    if (o.border !== false) { stroke(pts, o.borderCol || PAL.cobalt, o.bw || 0.11, 0.55); stroke(pts, PAL.white, 0.02); }
  }

  // roundels and emblems: the lion and sun on a cream ground, or a sunburst rosette
  function medallion({ x, y, w, h, kind = 'lion' }) {
    const cx = X(x), cy = Y(y), rx = w / 2 * P, ry = h / 2 * P;
    a.fillStyle = PAL.cream[0]; a.beginPath(); a.ellipse(cx, cy, rx, ry, 0, 0, 6.28); a.fill();
    a.strokeStyle = PAL.cobalt; a.lineWidth = 0.05 * P; a.stroke(); a.strokeStyle = PAL.ochre; a.lineWidth = 0.015 * P; a.beginPath(); a.ellipse(cx, cy, rx * 0.9, ry * 0.9, 0, 0, 6.28); a.stroke();
    if (kind === 'lion') {
      const s = Math.min(rx, ry * 1.4);
      // the sun rising behind the lion's back
      a.fillStyle = '#f0b43a'; a.beginPath(); a.arc(cx + s * 0.1, cy - s * 0.3, s * 0.32, 0, 6.28); a.fill();
      a.strokeStyle = '#e39a2a'; a.lineWidth = 0.012 * P; for (let k = 0; k < 16; k++) { const t = k / 16 * 6.28; a.beginPath(); a.moveTo(cx + s * 0.1 + Math.cos(t) * s * 0.33, cy - s * 0.3 + Math.sin(t) * s * 0.33); a.lineTo(cx + s * 0.1 + Math.cos(t) * s * 0.46, cy - s * 0.3 + Math.sin(t) * s * 0.46); a.stroke(); }
      // the lion, walking left with a raised sword
      a.fillStyle = '#c8862e'; a.strokeStyle = PAL.brown; a.lineWidth = 0.012 * P;
      a.beginPath(); a.ellipse(cx + s * 0.05, cy + s * 0.12, s * 0.5, s * 0.2, 0, 0, 6.28); a.fill(); a.stroke();
      a.beginPath(); a.arc(cx - s * 0.45, cy - s * 0.05, s * 0.17, 0, 6.28); a.fill(); a.stroke();
      for (const lx of [-0.35, -0.2, 0.25, 0.4]) { a.fillRect(cx + lx * s, cy + s * 0.18, s * 0.08, s * 0.3); }
      a.beginPath(); a.moveTo(cx + s * 0.52, cy + s * 0.05); a.quadraticCurveTo(cx + s * 0.8, cy - s * 0.1, cx + s * 0.7, cy - s * 0.35); a.stroke();
      a.strokeStyle = '#d8d8d0'; a.lineWidth = 0.02 * P; a.beginPath(); a.moveTo(cx - s * 0.35, cy); a.lineTo(cx - s * 0.75, cy - s * 0.55); a.stroke();
    } else {
      for (let k = 0; k < 3; k++) flower(cx, cy, Math.min(rx, ry) * (0.9 - k * 0.28), [PAL.cobalt, PAL.rose, PAL.ochre][k], PAL.white);
    }
  }

  // the same drawing on both sides of the line x = cx, as the tile painters did it (one cartoon pounced twice)
  function mirrored(cx, fn) {
    const sd = Math.floor(r() * 1e9), W2 = 2 * X(cx);
    for (const s of [1, -1]) {
      gen = rng(sd);
      for (const g of [a, d]) { g.save(); if (s < 0) g.transform(-1, 0, 0, 1, W2, 0); g.beginPath(); g.rect(X(cx) - 0.5, -10, W, H + 20); g.clip(); }
      fn(); a.restore(); d.restore();
    }
  }
  // a cabbage rose: a dark heart, three rings of petals each paler than the last, a pale rim
  function rose(px, py, rad, col, light) {
    a.fillStyle = 'rgba(40,40,90,.55)'; a.beginPath(); a.arc(px, py, rad * 1.08, 0, 6.28); a.fill();
    for (let ring = 0; ring < 3; ring++) {
      const n = 7 - ring * 2, q = rad * (0.68 - ring * 0.24), rot = r() * 6.28;
      for (let k = 0; k < n; k++) { const t = rot + k / n * 6.28, x = px + Math.cos(t) * q, y = py + Math.sin(t) * q, w = rad * (0.4 - ring * 0.07);
        a.fillStyle = light; a.beginPath(); a.arc(x, y, w, 0, 6.28); a.fill(); a.fillStyle = col; a.beginPath(); a.arc(x - Math.cos(t) * w * 0.28, y - Math.sin(t) * w * 0.28, w * 0.85, 0, 6.28); a.fill(); }
    }
    a.fillStyle = 'rgba(90,20,60,.6)'; a.beginPath(); a.arc(px, py, rad * 0.16, 0, 6.28); a.fill();
  }
  // an acanthus scroll: fat lobes along a spiral, outlined in cobalt
  function scroll(px, py, size, ang, dir, col, line) {
    const N = 15, P1 = [];
    for (let k = 0; k < N; k++) { const t = k / (N - 1), q = size * (1 - t * 0.82), th = ang + dir * t * 5.2; P1.push([px + Math.cos(th) * q, py + Math.sin(th) * q, size * (0.3 - 0.17 * t), th]); }
    const lobe = (x, y, w, th, k) => { a.beginPath(); a.ellipse(x + Math.cos(th) * w * 0.35, y + Math.sin(th) * w * 0.35, w * (k % 2 ? 1 : 0.72), w * 0.52, th + dir * 0.7, 0, 6.28); a.fill(); };
    a.fillStyle = line; P1.forEach(([x, y, w, th], k) => lobe(x, y, w * 1.22, th, k)); a.fillStyle = col; P1.forEach(([x, y, w, th], k) => lobe(x, y, w, th, k));
  }
  // a Qajar flower field, mirrored about its axis: a coloured ground, yellow (or cream) acanthus scrolls, cabbage roses
  // with leaves, small blossoms, tile joints, and a border of its own
  function floral(pts, o) {
    const b = bbox(pts), cx = (b.xa + b.xb) / 2, sp = o.sp || 0.52;
    fill(pts, o.bg, 0, 0.3, 0.62);
    clip(pts, () => {
      mirrored(cx, () => {
        for (let y = b.ya + sp * 0.3; y < b.yb + sp; y += sp * 0.86) for (let x = cx + sp * 0.25; x < b.xb + sp; x += sp) {
          if (r() < (o.fillK ?? 0.8)) scroll(X(x + R(-0.15, 0.15) * sp), Y(y + R(-0.15, 0.15) * sp), sp * R(0.42, 0.6) * (o.big || 1) * P, r() * 6.28, r() < 0.5 ? 1 : -1, pick(o.scrolls), o.line || PAL.cobalt);
        }
        for (let y = b.ya + sp * 0.5; y < b.yb + sp; y += sp * 0.8) for (let x = cx; x < b.xb + sp; x += sp * 0.95) {
          const px = X(x + R(-0.25, 0.25) * sp), py = Y(y + R(-0.25, 0.25) * sp), rad = sp * R(0.13, 0.25) * P;
          for (let k = 0; k < 4; k++) leaf(px, py, rad * R(1.6, 2.4), r() * 6.28, pick(o.leaves));
          if (r() < 0.62) rose(px, py, rad, ...pick(o.roses)); else flower(px, py, rad * 0.8, pick(o.buds || [PAL.white, PAL.cobalt]), PAL.yellow[0]);
        }
        for (let k = 0; k < (b.xb - cx) * (b.yb - b.ya) * 14; k++) flower(X(R(cx, b.xb)), Y(R(b.ya, b.yb)), R(0.02, 0.045) * P, pick(o.buds || [PAL.white, PAL.cobalt, PAL.pink]), PAL.yellow[0]);
      });
      joints(b);
    });
    if (o.border !== false) { stroke(pts, PAL.white, (o.bw || 0.12) + 0.05, 0.5); stroke(pts, o.borderCol || '#3c5f9c', o.bw || 0.12, 0.6); stroke(pts, '#d9e2dc', (o.bw || 0.12) * 0.35); }
  }
  function joints(b) {
    a.strokeStyle = 'rgba(70,60,60,0.3)'; d.strokeStyle = data(0, 0.6, 0.45); a.lineWidth = d.lineWidth = Math.max(0.8, 0.007 * P); a.beginPath(); d.beginPath();
    for (let x = Math.ceil(b.xa / 0.2) * 0.2; x < b.xb; x += 0.2) for (const g of [a, d]) { g.moveTo(X(x), Y(b.ya)); g.lineTo(X(x), Y(b.yb)); }
    for (let y = Math.ceil(b.ya / 0.2) * 0.2; y < b.yb; y += 0.2) for (const g of [a, d]) { g.moveTo(X(b.xa), Y(y)); g.lineTo(X(b.xb), Y(y)); }
    a.stroke(); d.stroke();
  }
  // a pierced vent of turquoise lattice in a round or oval frame
  function vent(x, y, w, h) {
    const cx = X(x), cy = Y(y), rx = w / 2 * P, ry = h / 2 * P;
    for (const [k, c] of [[1.22, PAL.white], [1.12, '#8b6a44'], [1, '#20242a']]) { a.fillStyle = c; a.beginPath(); a.ellipse(cx, cy, rx * k, ry * k, 0, 0, 6.28); a.fill(); }
    d.fillStyle = data(0, 0.7, 0.35); d.beginPath(); d.ellipse(cx, cy, rx, ry, 0, 0, 6.28); d.fill();
    a.strokeStyle = '#6fa6a4'; a.lineWidth = Math.max(1, 0.03 * P);
    for (let k = 0; k < 8; k++) { const t = k / 8 * 6.28; a.beginPath(); a.ellipse(cx + Math.cos(t) * rx * 0.55, cy + Math.sin(t) * ry * 0.55, rx * 0.36, ry * 0.36, t, 0, 6.28); a.stroke(); }
    a.fillStyle = '#d9b7b0'; a.beginPath(); a.arc(cx, cy, Math.min(rx, ry) * 0.2, 0, 6.28); a.fill();
  }
  // a cartouche with a little lakeside landscape in blue and mauve (a house, trees, water: no writing)
  function landscape(x, y, w, h) {
    const q = 0.09, pts = [[x - w / 2, y - h / 2 + q], [x - w / 2 + q, y - h / 2], [x + w / 2 - q, y - h / 2], [x + w / 2, y - h / 2 + q], [x + w / 2, y + h / 2 - q], [x + w / 2 - q, y + h / 2], [x - w / 2 + q, y + h / 2], [x - w / 2, y + h / 2 - q]];
    fill(pts, '#c9d3e2', 0, 0.3, 0.62);
    clip(pts, () => {
      a.fillStyle = '#7f93c4'; a.fillRect(X(x - w / 2), Y(y - h * 0.08), w * P, h * P);
      for (let k = 0; k < 9; k++) { a.fillStyle = pick(['#4f5f9a', '#5d7a8c', '#6d5a8a']); a.beginPath(); a.arc(X(x + R(-0.5, 0.5) * w), Y(y + R(-0.04, 0.1) * h), R(0.04, 0.09) * w * P, 0, 6.28); a.fill(); }
      a.fillStyle = '#e8d9b8'; a.fillRect(X(x - w * 0.14), Y(y + h * 0.2), w * 0.28 * P, h * 0.28 * P); a.fillStyle = '#6a4a66'; for (const e of [-0.09, 0, 0.09]) a.fillRect(X(x + e * w) - 0.012 * P, Y(y + h * 0.1), 0.024 * P, h * 0.17 * P);
      for (let k = 0; k < 14; k++) { a.fillStyle = 'rgba(230,236,246,.6)'; a.fillRect(X(x + R(-0.5, 0.4) * w), Y(y + R(-0.5, -0.12) * h), R(0.05, 0.18) * w * P, 1.5); }
    });
    stroke(pts, PAL.white, 0.05, 0.55); stroke(pts, '#4a3560', 0.025);
  }
  // the tiled half-dome of the door niches: a net of lozenges in blue on yellow
  function lozenges(pts, s = 0.2) {
    const b = bbox(pts); fill(pts, '#cba84c', 0, 0.35, 0.6);
    clip(pts, () => { for (let y = b.ya, j = 0; y < b.yb + s; y += s / 2, j++) for (let x = b.xa + (j % 2) * s / 2; x < b.xb + s; x += s) {
      const q = s * 0.44; fill([[x, y - q], [x + q, y], [x, y + q], [x - q, y]], (j % 3) ? '#2f5a86' : '#77551f', 0, 0.35, 0.56); fill([[x, y - q * 0.45], [x + q * 0.45, y], [x, y + q * 0.45], [x - q * 0.45, y]], pick(['#e8d9a0', '#7fb6c6', '#d9b34a']), 0, 0.35, 0.64); } });
  }

  function brick(x0, x1, y0, y1, col = '#d6b78e') {
    fill(rectPts(x0, x1, y0, y1), col, 0, 0.85, 0.6);
    clip(rectPts(x0, x1, y0, y1), () => {
      // each brick a little different, courses of 6.5 cm, joints of lime
      const ch = 0.065, bw = 0.22;
      for (let y = Math.floor(y0 / ch) * ch, row = 0; y < y1; y += ch, row++) {
        for (let x = x0 - (row % 2) * bw / 2; x < x1; x += bw) {
          const v = R(-18, 14); a.fillStyle = `rgba(${v > 0 ? '236,214,176' : '120,84,56'},${Math.abs(v) / 90})`; a.fillRect(X(x), Y(y + ch), bw * P, ch * P);
        }
        a.fillStyle = 'rgba(232,220,196,0.55)'; a.fillRect(X(x0), Y(y) - 0.012 * P, (x1 - x0) * P, 0.012 * P);
        d.fillStyle = data(0, 0.92, 0.45); d.fillRect(X(x0), Y(y) - 0.012 * P, (x1 - x0) * P, 0.012 * P);
      }
    });
  }

  function stone(pts, col = '#d4c09c', joints = 0.6) {
    const b = bbox(pts);
    fill(pts, col, 0, 0.6, 0.66);
    clip(pts, () => {
      for (let k = 0; k < (b.xb - b.xa) * (b.yb - b.ya) * 40; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '250,240,220' : '110,90,60'},${R(0.04, 0.12)})`; a.beginPath(); a.ellipse(X(R(b.xa, b.xb)), Y(R(b.ya, b.yb)), R(0.02, 0.25) * P, R(0.01, 0.06) * P, R(-0.5, 0.5), 0, 6.28); a.fill(); }
      if (joints) { a.strokeStyle = 'rgba(90,70,50,0.35)'; d.strokeStyle = data(0, 0.8, 0.4); a.lineWidth = d.lineWidth = 0.012 * P; a.beginPath(); d.beginPath();
        for (let y = b.ya + joints; y < b.yb; y += joints) { a.moveTo(X(b.xa), Y(y)); a.lineTo(X(b.xb), Y(y)); d.moveTo(X(b.xa), Y(y)); d.lineTo(X(b.xb), Y(y)); }
        a.stroke(); d.stroke(); }
    });
  }

  // a carved stone dado: sunk panels with a scroll carved in each
  function dado(x0, x1, y0, y1, pw = 0.9) {
    stone([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], '#d8c7a6', 0);
    for (let x = x0 + 0.08; x + pw * 0.6 < x1; x += pw) {
      const xa = x, xb = Math.min(x1 - 0.08, x + pw - 0.1), ya = y0 + 0.1, yb = y1 - 0.1;
      fill([[xa, ya], [xb, ya], [xb, yb], [xa, yb]], '#cbb894', 0, 0.65, 0.5);
      stroke([[xa, ya], [xb, ya], [xb, yb], [xa, yb]], 'rgba(80,60,40,0.5)', 0.02, 0.38);
      // the carving (raised): a vase with a lozenge of leaves and a pair of mirrored scrolls rising from it
      const cx = (xa + xb) / 2, cy = (ya + yb) / 2, w = (xb - xa) / 2, h = (yb - ya) / 2;
      const lz = [[cx, cy - h * 0.75], [cx + w * 0.28, cy], [cx, cy + h * 0.75], [cx - w * 0.28, cy]];
      fill(lz, '#d9c8a5', 0, 0.6, 0.72); stroke(lz, 'rgba(90,70,45,0.45)', 0.015, 0.6);
      for (const sx of [-1, 1]) {
        const sc = []; for (let k = 0; k <= 10; k++) { const t = k / 10; sc.push([cx + sx * w * (0.3 + 0.5 * Math.sin(t * 2.6)), cy - h * 0.6 + h * 1.25 * t - h * 0.25 * Math.sin(t * 6.28)]); }
        stroke(sc, 'rgba(240,228,200,0.7)', 0.025, 0.75, true); stroke(sc.map(([x, y]) => [x + 0.01, y - 0.012]), 'rgba(80,60,40,0.35)', 0.01, null, true);
      }
    }
  }

  // a wooden sash window: orange-brown frame, small panes, a sunburst in the arched head
  function sash(xa, xb, yb, spring, sharp = 0.22) {
    const pts = archPts(xa, xb, yb, spring, 12, sharp), w = xb - xa;
    fill(pts, '#b0581f', 0, 0.55, 0.5);
    const inset = 0.07, ip = archPts(xa + inset, xb - inset, yb + inset, spring, 12, sharp);
    clip(ip, () => {
      // dark glass with a little of the sky in it, brighter at the top
      const g = a.createLinearGradient(0, Y(archApex(w, spring, sharp)), 0, Y(yb));
      g.addColorStop(0, '#7b8890'); g.addColorStop(0.5, '#43494c'); g.addColorStop(1, '#2b2826');
      a.fillStyle = g; a.fillRect(X(xa), Y(archApex(w, spring, sharp) + 0.1), w * P, (archApex(w, spring, sharp) - yb + 0.2) * P);
      d.fillStyle = data(1, 0.1, 0.35); d.fillRect(X(xa), Y(archApex(w, spring, sharp) + 0.1), w * P, (archApex(w, spring, sharp) - yb + 0.2) * P);
      a.strokeStyle = '#c4682a'; d.strokeStyle = data(0.1, 0.55, 0.5); a.lineWidth = d.lineWidth = 0.05 * P;
      a.beginPath(); d.beginPath();
      const cols = w > 1.0 ? 3 : 2;
      for (let i = 1; i < cols; i++) { const x = xa + w * i / cols; a.moveTo(X(x), Y(yb)); a.lineTo(X(x), Y(spring)); d.moveTo(X(x), Y(yb)); d.lineTo(X(x), Y(spring)); }
      for (let y = yb + 0.38; y < spring; y += 0.38) { a.moveTo(X(xa), Y(y)); a.lineTo(X(xb), Y(y)); d.moveTo(X(xa), Y(y)); d.lineTo(X(xb), Y(y)); }
      a.moveTo(X(xa), Y(spring)); a.lineTo(X(xb), Y(spring)); d.moveTo(X(xa), Y(spring)); d.lineTo(X(xb), Y(spring));
      for (let k = 1; k < 6; k++) { const t = Math.PI * k / 6; a.moveTo(X((xa + xb) / 2), Y(spring)); a.lineTo(X((xa + xb) / 2 - Math.cos(t) * w), Y(spring + Math.sin(t) * w)); d.moveTo(X((xa + xb) / 2), Y(spring)); d.lineTo(X((xa + xb) / 2 - Math.cos(t) * w), Y(spring + Math.sin(t) * w)); }
      a.stroke(); d.stroke();
      // a few panes of coloured glass in the head
      for (let k = 0; k < 6; k++) { a.fillStyle = pick(['rgba(200,60,50,.55)', 'rgba(60,120,200,.5)', 'rgba(230,190,60,.5)', 'rgba(80,160,90,.45)']); const t = Math.PI * (k + 0.5) / 6; a.beginPath(); a.arc(X((xa + xb) / 2 - Math.cos(t) * w * 0.3), Y(spring + Math.sin(t) * w * 0.3), 0.06 * P, 0, 6.28); a.fill(); }
    });
  }


  // a square-headed timber window: a honey-brown frame, two leaves of small panes, a transom
  function sashRect(xa, xb, ya, yb) {
    fill(rectPts(xa, xb, ya, yb), '#b0581f', 0, 0.55, 0.5);
    const i = 0.07;
    fill(rectPts(xa + i, xb - i, ya + i, yb - i), '#262b2e', 1, 0.1, 0.35);
    a.strokeStyle = '#c4682a'; d.strokeStyle = data(0.1, 0.55, 0.5); a.lineWidth = d.lineWidth = 0.05 * P; a.beginPath(); d.beginPath();
    const ln = (x0, y0, x1, y1) => { a.moveTo(X(x0), Y(y0)); a.lineTo(X(x1), Y(y1)); d.moveTo(X(x0), Y(y0)); d.lineTo(X(x1), Y(y1)); };
    ln((xa + xb) / 2, ya, (xa + xb) / 2, yb); const tr = yb - (yb - ya) * 0.22; ln(xa, tr, xb, tr);
    for (let y = ya + 0.36; y < tr - 0.1; y += 0.36) ln(xa, y, xb, y);
    for (const f of [0.25, 0.75]) ln(xa + (xb - xa) * f, ya, xa + (xb - xa) * f, tr);
    a.stroke(); d.stroke();
    a.fillStyle = 'rgba(120,140,150,.25)'; a.fillRect(X(xa + i), Y(yb - i), (xb - xa - 2 * i) * P, (yb - tr) * P * 0.9);
  }

  // girih mosaic: small turquoise, cobalt and yellow stars on white, for the backs of niches
  function mosaic(pts) {
    const b = bbox(pts);
    fill(pts, '#e8e2d0', 0, 0.3, 0.6);
    clip(pts, () => {
      const s = 0.24;
      for (let y = b.ya; y < b.yb + s; y += s) for (let x = b.xa; x < b.xb + s; x += s) {
        const cx = X(x), cy = Y(y), q = s * P * 0.5;
        a.fillStyle = PAL.cobalt; a.beginPath(); for (let k = 0; k < 8; k++) { const t = k / 8 * 6.28, rr = k % 2 ? q * 0.45 : q * 0.95; a.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr); } a.closePath(); a.fill();
        a.fillStyle = (Math.round(x / s) + Math.round(y / s)) % 2 ? PAL.turq : PAL.yellow[0]; a.beginPath(); a.arc(cx, cy, q * 0.3, 0, 6.28); a.fill();
      }
    });
    stroke(pts, PAL.cobalt, 0.08, 0.55);
  }

  return { ca, cd, a, d, P, X, Y, r, R, pick, fill, clip, stroke, tile, medallion, brick, stone, dado, sash, sashRect, mosaic, mirrored, floral, vent, landscape, lozenges, joints, data, rectPts, PAL, path };
}

// A normal map (as a canvas) from the B channel of a data canvas.
export function normalCanvas(cd, strength = 2.5) {
  const W = cd.width, H = cd.height, src = cd.getContext('2d').getImageData(0, 0, W, H).data;
  const out = new ImageData(W, H), o = out.data;
  const at = (x, y) => src[((Math.min(H - 1, Math.max(0, y))) * W + Math.min(W - 1, Math.max(0, x))) * 4 + 2] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * W + x) * 4; o[i] = (nx / l * 0.5 + 0.5) * 255; o[i + 1] = (ny / l * 0.5 + 0.5) * 255; o[i + 2] = (nz / l * 0.5 + 0.5) * 255; o[i + 3] = 255;
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(out, 0, 0);
  return c;
}
