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
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d'), r = rng(seed);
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

  function brick(x0, x1, y0, y1, col = '#c49a62') {
    fill(rectPts(x0, x1, y0, y1), col, 0, 0.85, 0.6);
    clip(rectPts(x0, x1, y0, y1), () => {
      // each brick a little different, courses of 6.5 cm, joints of lime
      const ch = 0.065, bw = 0.22;
      for (let y = Math.floor(y0 / ch) * ch, row = 0; y < y1; y += ch, row++) {
        for (let x = x0 - (row % 2) * bw / 2; x < x1; x += bw) {
          const v = R(-18, 14); a.fillStyle = `rgba(${v > 0 ? '235,205,150' : '110,70,40'},${Math.abs(v) / 90})`; a.fillRect(X(x), Y(y + ch), bw * P, ch * P);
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
    fill(pts, '#94592c', 0, 0.55, 0.5);
    const inset = 0.07, ip = archPts(xa + inset, xb - inset, yb + inset, spring, 12, sharp);
    clip(ip, () => {
      // dark glass with a little of the sky in it, brighter at the top
      const g = a.createLinearGradient(0, Y(archApex(w, spring, sharp)), 0, Y(yb));
      g.addColorStop(0, '#5f6d78'); g.addColorStop(0.5, '#2c3236'); g.addColorStop(1, '#1d1f20');
      a.fillStyle = g; a.fillRect(X(xa), Y(archApex(w, spring, sharp) + 0.1), w * P, (archApex(w, spring, sharp) - yb + 0.2) * P);
      d.fillStyle = data(1, 0.1, 0.35); d.fillRect(X(xa), Y(archApex(w, spring, sharp) + 0.1), w * P, (archApex(w, spring, sharp) - yb + 0.2) * P);
      a.strokeStyle = '#a5652f'; d.strokeStyle = data(0.1, 0.55, 0.5); a.lineWidth = d.lineWidth = 0.035 * P;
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
    fill(rectPts(xa, xb, ya, yb), '#94592c', 0, 0.55, 0.5);
    const i = 0.07;
    fill(rectPts(xa + i, xb - i, ya + i, yb - i), '#262b2e', 1, 0.1, 0.35);
    a.strokeStyle = '#a5652f'; d.strokeStyle = data(0.1, 0.55, 0.5); a.lineWidth = d.lineWidth = 0.035 * P; a.beginPath(); d.beginPath();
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

  return { ca, cd, a, d, P, X, Y, r, R, pick, fill, clip, stroke, tile, medallion, brick, stone, dado, sash, sashRect, mosaic, data, rectPts, PAL, path };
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
