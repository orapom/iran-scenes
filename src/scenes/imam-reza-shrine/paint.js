// Painting helpers for the courtyard's Safavid tile, drawn in metres onto two canvases at once: the colour (albedo)
// and a data sheet (R = what glows at night, G = roughness, B = relief height for the normal map).
// What the photos show and these draw: cobalt grounds with scrolling arabesques (white stems, turquoise and yellow
// leaves, palmettes and rosettes), frames of small geometric tiles (white and light-blue strapwork, star-and-cross
// strips), the stalactite (muqarnas) hoods in the niches as pale cells outlined in blue, lattice screens, and
// inscription friezes: thick white strokes on cobalt that read as a calligraphic band from the courtyard but carry no
// real text (they are far too small and loose to read, and are not meant to be letters).
import { rng } from '../../tex.js';
import { given } from '../../painted.js';   // (phones: the dear sheets are painted by workers from orders written down at home)

// a pointed (two-centred) arch from xa to xb, straight jambs from yb up to the springing
export function archPts(xa, xb, yb, spring, seg = 12, sharp = 0.22) {
  const w = xb - xa, m = (xa + xb) / 2, c = sharp * w, r = w / 2 + c, ta = Math.acos(-c / r), pts = [[xa, yb], [xa, spring]];
  for (let i = 1; i <= seg; i++) { const t = Math.PI + (ta - Math.PI) * i / seg; pts.push([m + c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  const tb = Math.acos(c / r);
  for (let i = 1; i <= seg; i++) { const t = tb - tb * i / seg; pts.push([m - c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  pts.push([xb, yb]);
  return pts;
}
export const archApex = (w, spring, sharp = 0.22) => spring + Math.sqrt((0.5 + sharp) ** 2 - sharp * sharp) * w;
export const rectPts = (xa, xb, ya, yb) => [[xa, ya], [xb, ya], [xb, yb], [xa, yb]];

// measured from the close photos (c7, c14, itto): a deep navy-to-ultramarine ground, never a bright cobalt; turquoise,
// ochre, white and a pale sky blue in the patterns; pale grey-blue strapwork round every panel
export const PAL = {
  cobalt: ['#26336c', '#222f66', '#2c3a76', '#1f2b60', '#283872'], navy: '#172150', turq: '#418fa3', sky: '#8eaacb', pale: '#9eabc6',
  white: '#dcd9cf', cream: '#d6ccb4', yellow: '#c19d4c', ochre: '#a87d36', green: '#3f8a5a', black: '#1b1b22', lilac: '#5b5fa8',
  stone: '#cfd0cb',
};

export const painter = given('painter', sheetPainter), normalCanvas = given('normals', slopes);
function sheetPainter(W, H, metresW, metresH, x0 = 0, seed = 1, y0 = 0) {
  const P = W / metresW, PY = H / metresH;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d'), r = rng(seed);
  const X = (x) => (x - x0) * P, Y = (y) => (metresH - (y - y0)) * PY;
  const data = (glow, rough, h) => `rgb(${Math.round(glow * 255)},${Math.round(rough * 255)},${Math.round(h * 255)})`;
  const R = (lo, hi) => lo + r() * (hi - lo), pick = (l) => l[Math.floor(r() * l.length)];
  const M = Math.min(P, PY);

  function path(g, pts) { g.beginPath(); g.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) g.lineTo(X(pts[i][0]), Y(pts[i][1])); g.closePath(); }
  function fill(pts, col, glow = 0, rough = 0.3, h = 0.6) { path(a, pts); a.fillStyle = col; a.fill(); path(d, pts); d.fillStyle = data(glow, rough, h); d.fill(); }
  function clip(pts, fn) { a.save(); d.save(); path(a, pts); a.clip(); path(d, pts); d.clip(); fn(); a.restore(); d.restore(); }
  function stroke(pts, col, wM, h = null, open = false, rough = 0.35) {
    a.beginPath(); a.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) a.lineTo(X(pts[i][0]), Y(pts[i][1])); if (!open) a.closePath();
    a.strokeStyle = col; a.lineWidth = Math.max(1, wM * M); a.stroke();
    if (h !== null) { d.beginPath(); d.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) d.lineTo(X(pts[i][0]), Y(pts[i][1])); if (!open) d.closePath(); d.strokeStyle = data(0, rough, h); d.lineWidth = Math.max(1, wM * M); d.stroke(); }
  }
  const bbox = (pts) => { let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9; for (const [x, y] of pts) { xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y); } return { xa, xb, ya, yb }; };
  // tile joints: a faint pale grid in the colour, shallow grooves in the relief
  function joints(b, s = 0.2, alpha = 0.16) {
    a.strokeStyle = `rgba(230,225,210,${alpha})`; d.strokeStyle = data(0, 0.55, 0.5); a.lineWidth = d.lineWidth = Math.max(0.7, 0.008 * M);
    a.beginPath(); d.beginPath();
    for (let x = Math.ceil(b.xa / s) * s; x < b.xb; x += s) { a.moveTo(X(x), Y(b.ya)); a.lineTo(X(x), Y(b.yb)); d.moveTo(X(x), Y(b.ya)); d.lineTo(X(x), Y(b.yb)); }
    for (let y = Math.ceil(b.ya / s) * s; y < b.yb; y += s) { a.moveTo(X(b.xa), Y(y)); a.lineTo(X(b.xb), Y(y)); d.moveTo(X(b.xa), Y(y)); d.lineTo(X(b.xb), Y(y)); }
    a.stroke(); d.stroke();
  }
  // glaze pooling: soft lighter and darker blotches, so no two tiles are quite the same
  function mottle(b, k = 1) {
    const area = (b.xb - b.xa) * (b.yb - b.ya);
    for (let i = 0; i < area * 1.4 * k; i++) { a.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '20,20,40'},${R(0.025, 0.07)})`; a.beginPath(); a.arc(X(R(b.xa, b.xb)), Y(R(b.ya, b.yb)), R(0.08, 0.3) * M, 0, 6.28); a.fill(); }
  }

  function leaf(px, py, len, ang, col) { a.save(); a.translate(px, py); a.rotate(ang); a.fillStyle = col; a.beginPath(); a.moveTo(0, 0); a.quadraticCurveTo(len * 0.5, -len * 0.38, len, 0); a.quadraticCurveTo(len * 0.5, len * 0.38, 0, 0); a.fill(); a.restore(); }
  function rosette(px, py, rad, col, centre) {
    const n = 6 + Math.floor(r() * 3), rot = r() * 6.28; a.fillStyle = col;
    for (let k = 0; k < n; k++) { const t = rot + k / n * 6.28; a.beginPath(); a.ellipse(px + Math.cos(t) * rad * 0.55, py + Math.sin(t) * rad * 0.55, rad * 0.48, rad * 0.26, t, 0, 6.28); a.fill(); }
    a.fillStyle = centre; a.beginPath(); a.arc(px, py, rad * 0.3, 0, 6.28); a.fill();
  }
  // a palmette: a fan of three lobes
  function palmette(px, py, s, ang, col, inner) {
    a.save(); a.translate(px, py); a.rotate(ang);
    a.fillStyle = col; a.beginPath(); a.moveTo(0, 0); a.bezierCurveTo(-s * 0.9, -s * 0.2, -s * 0.6, -s * 1.1, 0, -s * 1.3); a.bezierCurveTo(s * 0.6, -s * 1.1, s * 0.9, -s * 0.2, 0, 0); a.fill();
    a.fillStyle = inner; a.beginPath(); a.moveTo(0, -s * 0.15); a.bezierCurveTo(-s * 0.4, -s * 0.3, -s * 0.3, -s * 0.85, 0, -s * 0.95); a.bezierCurveTo(s * 0.3, -s * 0.85, s * 0.4, -s * 0.3, 0, -s * 0.15); a.fill();
    a.restore();
  }

  // Arabesque on a cobalt ground. Real panels repeat one symmetric unit (a scroll pair round a central rosette, with
  // palmettes and split leaves) over and over in a grid, so this paints a few such units once into small canvases
  // and stamps them as a pattern, shifting a little from panel to panel; then glaze mottling and the tile joints.
  function motif(bg, seed, S = 0.6, style = 0) {
    const px = Math.max(16, Math.round(S * M)), c = document.createElement('canvas'); c.width = c.height = px;
    const g = c.getContext('2d'), q = rng(seed), Q = (lo, hi) => lo + q() * (hi - lo);
    g.fillStyle = bg; g.fillRect(0, 0, px, px);
    // big panels repeat the same unit scaled up (a larger motif, same density), not a sparser one
    const k = px / Math.min(S, 0.6), cx = px / 2, cy = px / 2;
    const lf = (x, y, len, ang, col) => { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -len * 0.4, len, 0); g.quadraticCurveTo(len * 0.5, len * 0.4, 0, 0); g.fill(); g.restore(); };
    // four-fold symmetric scrolls: each quarter draws a stem from the centre curling out to a corner, mirrored
    const stem = [];
    let x = 0.04, y = 0.0, an = Q(0.3, 0.7);
    for (let s = 0; s < 26; s++) { an += 0.06 + (s > 16 ? 0.28 : 0); x += Math.cos(an) * 0.011; y += Math.sin(an) * 0.011; stem.push([x, y, an]); }
    if (style === 4) {
      // khatam girih (c14's lower panels): a band of white strapwork weaving eight-pointed stars, the stars turquoise
      // with an ochre heart, the cross-shaped spaces between them lapis, the small kites black
      const star = (X2, Y2, rad, fillC) => { g.beginPath(); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.28 + 0.196, rr = i % 2 ? rad * 0.72 : rad; g.lineTo(X2 + Math.cos(t) * rr, Y2 + Math.sin(t) * rr); } g.closePath(); g.fillStyle = fillC; g.fill(); g.strokeStyle = PAL.white; g.lineWidth = Math.max(1, 0.03 * k); g.stroke(); };
      for (const [ex, ey] of [[0, 0], [px, 0], [0, px], [px, px], [cx, cy]]) { star(ex, ey, 0.2 * k, PAL.turq); g.fillStyle = PAL.ochre; g.beginPath(); g.arc(ex, ey, 0.06 * k, 0, 6.28); g.fill(); g.fillStyle = PAL.white; g.beginPath(); g.arc(ex, ey, 0.025 * k, 0, 6.28); g.fill(); }
      for (const [ex, ey] of [[0, cy], [px, cy], [cx, 0], [cx, px]]) { g.save(); g.translate(ex, ey); g.rotate(0.785); g.fillStyle = '#11131c'; g.fillRect(-0.06 * k, -0.06 * k, 0.12 * k, 0.12 * k); g.strokeStyle = PAL.white; g.lineWidth = Math.max(1, 0.025 * k); g.strokeRect(-0.06 * k, -0.06 * k, 0.12 * k, 0.12 * k); g.restore(); }
      return c;
    }
    if (style === 2) {
      // a geometric field: eight-pointed white stars with turquoise centres, joined by pale crosses (girih-like)
      const st = (X2, Y2, rad) => { g.fillStyle = PAL.white; g.beginPath(); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.28 + 0.2, rr = i % 2 ? rad * 0.62 : rad; g.lineTo(X2 + Math.cos(t) * rr, Y2 + Math.sin(t) * rr); } g.closePath(); g.fill(); g.fillStyle = PAL.turq; g.beginPath(); g.arc(X2, Y2, rad * 0.38, 0, 6.28); g.fill(); g.fillStyle = PAL.yellow; g.beginPath(); g.arc(X2, Y2, rad * 0.14, 0, 6.28); g.fill(); };
      for (const [ex, ey] of [[0, 0], [px, 0], [0, px], [px, px], [cx, cy]]) st(ex, ey, 0.13 * k);
      g.fillStyle = PAL.sky; for (const [ex, ey] of [[0, cy], [px, cy], [cx, 0], [cx, px]]) { g.save(); g.translate(ex, ey); g.rotate(0.785); g.fillRect(-0.05 * k, -0.05 * k, 0.1 * k, 0.1 * k); g.restore(); }
      g.strokeStyle = PAL.white; g.lineWidth = Math.max(1, 0.012 * k); g.beginPath(); g.moveTo(0, cy); g.lineTo(cx, 0); g.lineTo(px, cy); g.lineTo(cx, px); g.closePath(); g.stroke();
      return c;
    }
    const leafC = [PAL.turq, PAL.yellow, PAL.white, PAL.sky, PAL.ochre][Math.floor(q() * 5)], leafC2 = [PAL.turq, PAL.yellow, PAL.sky, PAL.white][Math.floor(q() * 4)];
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (const sw of [false, true]) {
      const P2 = stem.map(([a, b2, c2]) => sw ? [b2 * sx, a * sy, c2] : [a * sx, b2 * sy, c2]);
      g.strokeStyle = style === 1 ? PAL.yellow : PAL.white; g.lineWidth = Math.max(1, (style === 1 ? 0.02 : 0.016) * k); g.beginPath();
      P2.forEach(([a, b2], i) => { const X2 = cx + a * k, Y2 = cy + b2 * k; if (i) g.lineTo(X2, Y2); else g.moveTo(X2, Y2); }); g.stroke();
      for (let i = 3; i < P2.length; i += 3) { const [a, b2] = P2[i], ang = Math.atan2(b2, a) + (i % 2 ? 1.2 : -1.2); lf(cx + a * k, cy + b2 * k, (style === 1 ? 0.075 : 0.062) * k, ang, i % 6 ? leafC : leafC2); }
      const [ea, eb] = P2[P2.length - 1]; g.fillStyle = PAL.yellow; g.beginPath(); g.arc(cx + ea * k, cy + eb * k, 0.012 * k, 0, 6.28); g.fill();
    }
    // the central rosette and a half-rosette at each edge midpoint (they join up across neighbouring units)
    const ros = (X2, Y2, rad, col, cc) => { g.fillStyle = col; for (let i = 0; i < 8; i++) { const t = i / 8 * 6.28; g.beginPath(); g.ellipse(X2 + Math.cos(t) * rad * 0.55, Y2 + Math.sin(t) * rad * 0.55, rad * 0.45, rad * 0.24, t, 0, 6.28); g.fill(); } g.fillStyle = cc; g.beginPath(); g.arc(X2, Y2, rad * 0.32, 0, 6.28); g.fill(); };
    if (style === 3) {
      // a shamseh medallion at the heart of each unit (c2's spandrels): a twelve-lobed sun, turquoise inside a yellow
      // rim with a white lobed border, a white star and red-and-yellow rosette in the middle
      const lob = (rad, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 96; i++) { const t = i / 96 * 6.28, rr = rad * (1 + 0.1 * Math.cos(t * 12)); g.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr); } g.fill(); };
      lob(0.2 * k, PAL.white); lob(0.18 * k, PAL.yellow); lob(0.155 * k, PAL.turq); lob(0.1 * k, '#1d2a5e');
      for (let i = 0; i < 8; i++) { const t = i / 8 * 6.28; lf(cx + Math.cos(t) * 0.035 * k, cy + Math.sin(t) * 0.035 * k, 0.065 * k, t, i % 2 ? PAL.white : PAL.yellow); }
    }
    ros(cx, cy, 0.075 * k, PAL.white, PAL.yellow); ros(cx, cy, 0.035 * k, '#c9473a', PAL.white);
    for (const [ex, ey] of [[0, cy], [px, cy], [cx, 0], [cx, px]]) ros(ex, ey, 0.05 * k, PAL.turq, PAL.white);
    for (const [ex, ey] of [[0, 0], [px, 0], [0, px], [px, px]]) { ros(ex, ey, 0.06 * k, PAL.yellow, PAL.navy); }
    return c;
  }
  const motifs = new Map();
  function arabesque(pts, o = {}) {
    const b = bbox(pts), bg = o.bg || pick(PAL.cobalt);
    fill(pts, bg, o.glow || 0, 0.28, 0.6);
    const S = o.S || 0.6, style = o.style ?? 0;
    const key = bg + (o.v ?? Math.floor(r() * 3)) + ':' + S + ':' + style;
    if (!motifs.has(key)) motifs.set(key, motif(bg, 300 + motifs.size * 17, S, style));
    clip(pts, () => {
      const pat = a.createPattern(motifs.get(key), 'repeat');
      const mid = (b.xa + b.xb) / 2, ox = X(mid) % (S * M) - S * 0.5 * M, oy = Y(b.yb);
      a.save(); a.translate(ox, oy); a.fillStyle = pat; a.globalAlpha = o.dens === 0 ? 0 : 1;
      a.fillRect(X(b.xa) - ox - 2, Y(b.yb) - oy - 2, (b.xb - b.xa) * P + 4, (b.yb - b.ya) * PY + 4); a.restore();
      mottle(b);
      // tiles replaced in later repairs: a slightly different blue here and there, a few square patches
      for (let i = 0; i < (b.xb - b.xa) * (b.yb - b.ya) * 0.05; i++) { const x = R(b.xa, b.xb), y = R(b.ya, b.yb), s2 = 0.2 * (1 + Math.floor(r() * 3)); a.fillStyle = `rgba(${r() < 0.5 ? '120,150,200' : '10,15,35'},${R(0.06, 0.14)})`; a.fillRect(X(x), Y(y + s2), s2 * P, s2 * PY); }
      joints(b, 0.2, 0.12);
    });
    if (o.border !== false) { stroke(pts, o.borderCol || PAL.white, o.bw || 0.05, 0.7); stroke(pts, PAL.navy, 0.015); }
  }

  // Geometric strapwork strip: small white and light-blue tiles in a star-and-cross run, dark joints.
  function strap(pts, o = {}) {
    const b = bbox(pts), s = o.s || 0.18;
    fill(pts, o.bg || PAL.navy, 0, 0.3, 0.6);
    clip(pts, () => {
      for (let y = b.ya + s / 2; y < b.yb + s; y += s) for (let x = b.xa + s / 2; x < b.xb + s; x += s) {
        const cx = X(x), cy = Y(y), q = s * M * 0.5, ix = Math.round(x / s), iy = Math.round(y / s);
        a.fillStyle = (ix + iy) % 2 ? (o.c1 || PAL.white) : (o.c2 || PAL.sky);
        a.beginPath(); for (let k = 0; k < 8; k++) { const t = k / 8 * 6.28 + 0.39, rr = k % 2 ? q * 0.5 : q * 0.92; a.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr); } a.closePath(); a.fill();
        a.fillStyle = o.c3 || PAL.turq; a.beginPath(); a.arc(cx, cy, q * 0.22, 0, 6.28); a.fill();
      }
      mottle(b, 0.6);
    });
  }

  // A plain frame line pair: a white fillet with a narrow turquoise one beside it
  function fillet(pts, w = 0.06) { stroke(pts, PAL.white, w, 0.7); stroke(pts, PAL.turq, w * 0.35); }

  // An inscription frieze: thick white uprights and long sweeping strokes on cobalt, with small yellow and turquoise
  // flourishes between. It reads as a calligraphic band at a distance; it is NOT text and is not meant to be read.
  function frieze(xa, xb, ya, yb, o = {}) {
    const pts = rectPts(xa, xb, ya, yb), h = yb - ya;
    fill(pts, o.bg || PAL.cobalt[1], 0, 0.28, 0.6);
    clip(pts, () => {
      mottle(bbox(pts));
      a.strokeStyle = o.ink || PAL.white; a.fillStyle = o.ink || PAL.white; a.lineCap = 'round';
      // tall uprights close together, a flowing base line under them, sweeping diagonals across: a dense band
      for (let x = xa + R(0.02, 0.1); x < xb; x += h * R(0.07, 0.16)) {
        a.lineWidth = Math.max(1, h * R(0.035, 0.06) * M);
        a.beginPath(); a.moveTo(X(x), Y(ya + h * R(0.18, 0.3))); a.lineTo(X(x + h * 0.03), Y(ya + h * R(0.55, 0.9))); a.stroke();
        if (r() < 0.25) { a.beginPath(); a.moveTo(X(x - h * 0.1), Y(ya + h * 0.62)); a.lineTo(X(x + h * 0.35), Y(ya + h * 0.82)); a.stroke(); }
        if (r() < 0.3) { a.beginPath(); a.arc(X(x + h * 0.1), Y(ya + h * R(0.3, 0.5)), h * 0.05 * M, 0, 6.28); a.fill(); }
      }
      for (let x = xa; x < xb; x += h * R(0.5, 1.1)) {
        a.lineWidth = Math.max(1, h * 0.05 * M);
        a.beginPath(); a.moveTo(X(x), Y(ya + h * 0.25)); a.bezierCurveTo(X(x + h * 0.3), Y(ya + h * 0.08), X(x + h * 0.6), Y(ya + h * 0.35), X(x + h * R(0.9, 1.3)), Y(ya + h * 0.2)); a.stroke();
      }
      for (let k = 0; k < (xb - xa) / h * 3; k++) { const x = R(xa, xb); a.fillStyle = r() < 0.5 ? PAL.yellow : PAL.turq; leaf(X(x), Y(ya + h * R(0.4, 0.8)), h * 0.12 * M, R(-1, 1), a.fillStyle); }
      a.lineCap = 'butt';
    });
    fillet(pts, 0.04);
  }

  // A real inscription (texts.js) in a loaded font: `lines` is a list of strings, one per line of the band, set right
  // to left and stretched or squeezed to fill the width as calligraphers stretch their letters (within limits; a
  // line that would need more is set smaller and centred). The letters are glazed a little proud of the ground.
  function inscribe(xa, xb, ya, yb, lines, o = {}) {
    const pts = rectPts(xa, xb, ya, yb), h = yb - ya, w = xb - xa, n = lines.length, lh = h / n;
    if (o.bg) fill(pts, o.bg, 0, 0.28, 0.6);
    clip(pts, () => {
      if (o.bg) mottle(bbox(pts), 0.6);
      for (let i = 0; i < n; i++) {
        const fsPx = lh * (o.size ?? 0.62) * PY, cy = Y(yb - lh * (i + 0.5) - lh * (o.drop ?? 0.08));
        for (const [g, col] of [[a, o.ink || PAL.white], [d, data(o.glow || 0, 0.22, 0.78)]]) {
          g.save(); g.font = `${fsPx}px ${o.font}`; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
          const tw = g.measureText(lines[i]).width, want = (w - (o.pad ?? 0.1) * 2) * P;
          const lo = o.minStretch ?? 0.7, hi = o.maxStretch ?? 1.5, s0 = want / tw, sx = Math.min(hi, s0), sy = s0 < lo ? s0 / lo : 1;
          g.translate(X((xa + xb) / 2), cy); g.scale(sx, sy);
          if (g === a && o.shadow) { g.fillStyle = o.shadow; g.fillText(lines[i], 0.04 * M / sx, 0.04 * M); }
          g.fillStyle = col; g.fillText(lines[i], 0, 0);
          g.restore();
        }
      }
    });
    if (o.border !== false) fillet(pts, 0.04);
  }

  // The stalactite hood of a niche: rows of pale cells, each shaded from its top (it faces down) and outlined in blue,
  // getting smaller toward the apex; a darker cell in each row gives the depth of the real thing.
  function muqarnas(pts, o = {}) {
    const b = bbox(pts), rows = o.rows || 5, base = o.base ?? b.ya;
    const cellC = o.cell || PAL.white, line = o.line || PAL.cobalt[0], shade = o.shade || '120,140,180';
    fill(pts, cellC, o.glow || 0, 0.35, 0.55);
    clip(pts, () => {
      const hgt = b.yb - base;
      for (let j = 0; j < rows; j++) {
        const y0r = base + hgt * j / rows, y1r = base + hgt * (j + 1) / rows, n = Math.max(2, Math.round((b.xb - b.xa) / (0.28 + j * 0.04)));
        const w = (b.xb - b.xa) / n;
        for (let i = 0; i < n; i++) {
          const xa = b.xa + i * w + (j % 2) * w * 0.5, xm = xa + w / 2;
          // a cell: a small pointed arch, darker inside at the top
          const cell = archPts(xa + w * 0.06, xa + w * 0.94, y0r, y0r + (y1r - y0r) * 0.45, 5, 0.25);
          path(a, cell); const g = a.createLinearGradient(0, Y(y1r), 0, Y(y0r)); g.addColorStop(0, `rgba(${shade},0.55)`); g.addColorStop(1, `rgba(${shade},0.05)`); a.fillStyle = g; a.fill();
          a.strokeStyle = line; a.lineWidth = Math.max(1, 0.02 * M); a.stroke();
          path(d, cell); d.fillStyle = data(o.glow || 0, 0.35, 0.35 + 0.1 * (i % 2)); d.fill();
          if (o.dots !== false) { a.fillStyle = r() < 0.5 ? PAL.turq : PAL.yellow; a.beginPath(); a.arc(X(xm), Y(y0r + (y1r - y0r) * 0.22), 0.025 * M, 0, 6.28); a.fill(); }
        }
      }
    });
  }

  // A lattice screen: a pale geometric grille with dark (or, at night, lit) holes
  function lattice(pts, o = {}) {
    const b = bbox(pts), s = o.s || 0.16;
    fill(pts, o.hole || '#1c2230', o.glow ?? 0.8, 0.4, 0.25);
    clip(pts, () => {
      a.strokeStyle = o.bar || PAL.cream; d.strokeStyle = data(0, 0.45, 0.65); a.lineWidth = d.lineWidth = Math.max(1, s * 0.22 * M);
      a.beginPath(); d.beginPath();
      for (let y = b.ya; y < b.yb + s; y += s) for (let x = b.xa; x < b.xb + s; x += s) {
        const cx = X(x), cy = Y(y), q = s * M * 0.5;
        for (const g of [a, d]) { g.moveTo(cx - q, cy); g.lineTo(cx, cy - q); g.lineTo(cx + q, cy); g.lineTo(cx, cy + q); g.closePath(); g.moveTo(cx + q * 0.3, cy); g.arc(cx, cy, q * 0.3, 0, 6.28); }
      }
      a.stroke(); d.stroke();
    });
  }

  // grime: rain streaks under the coping, dust low down
  function weather(xa, xb, yTop, k = 1) {
    for (let i = 0; i < (xb - xa) * 6 * k; i++) { const x = X(R(xa, xb)), y = Y(yTop - R(0, 0.4)); a.fillStyle = `rgba(40,35,40,${R(0.02, 0.05)})`; a.fillRect(x, y, R(1, 3), R(0.2, 2.5) * M); }
  }

  // a pale border of small geometric tiles (light grey-blue ground, navy and turquoise figures) between two white
  // fillets: the frames every bay and every arch carry in the photos, which make the walls read pale from afar
  function frame(pts, w = 0.26, o = {}) {
    const b = bbox(pts), outer = rectPts(b.xa, b.xb, b.ya, b.yb), inner = rectPts(b.xa + w, b.xb - w, b.ya + (o.noBottom ? 0 : w), b.yb - w);
    a.save(); d.save(); path(a, outer); a.clip(); path(d, outer); d.clip();
    // paint the band only (outer minus inner, via evenodd)
    const band = (g) => { g.beginPath(); for (const q of [outer, inner]) { g.moveTo(X(q[0][0]), Y(q[0][1])); for (let i = 1; i < q.length; i++) g.lineTo(X(q[i][0]), Y(q[i][1])); g.closePath(); } };
    band(a); a.clip('evenodd'); band(d); d.clip('evenodd');
    strap(outer, { s: o.s || 0.13, bg: o.bg || '#6d7996', c1: o.c1 || PAL.navy, c2: o.c2 || '#4f6c9c', c3: o.c3 || '#cdd3de' });
    a.restore(); d.restore();
    stroke(outer, PAL.white, 0.035, 0.75); stroke(inner, PAL.white, 0.035, 0.75);
  }
  return { ca, cd, a, d, P, PY, M, X, Y, r, R, pick, fill, clip, stroke, path, data, bbox, joints, mottle, leaf, rosette, palmette, arabesque, strap, fillet, frieze, inscribe, muqarnas, lattice, weather, frame };
}

// A normal map (as a canvas) from the B channel of a data canvas.
function slopes(cd0, strength = 2.5, scale = 0.5) {
  // made at half the sheet's resolution (the relief is soft; this keeps start-up short)
  let cd = cd0;
  if (scale < 1) { cd = document.createElement('canvas'); cd.width = Math.round(cd0.width * scale); cd.height = Math.round(cd0.height * scale); cd.getContext('2d').drawImage(cd0, 0, 0, cd.width, cd.height); strength *= scale; }
  const W = cd.width, H = cd.height, src = cd.getContext('2d').getImageData(0, 0, W, H).data;
  const out = new ImageData(W, H), o = out.data;
  for (let y = 0; y < H; y++) {
    const ym = Math.max(0, y - 1), yp = Math.min(H - 1, y + 1);
    for (let x = 0; x < W; x++) {
      const xm = Math.max(0, x - 1), xp = Math.min(W - 1, x + 1);
      const dx = (src[(y * W + xp) * 4 + 2] - src[(y * W + xm) * 4 + 2]) / 255 * strength, dy = (src[(yp * W + x) * 4 + 2] - src[(ym * W + x) * 4 + 2]) / 255 * strength;
      const nx = -dx, ny = dy, l = Math.hypot(nx, ny, 1);
      const i = (y * W + x) * 4; o[i] = (nx / l * 0.5 + 0.5) * 255; o[i + 1] = (ny / l * 0.5 + 0.5) * 255; o[i + 2] = (1 / l * 0.5 + 0.5) * 255; o[i + 3] = 255;
    }
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(out, 0, 0);
  return c;
}

// The Persian four-centred arch of the great iwan, as the photo from the courtyard shows it (itto day photo): the sides
// rise almost straight from the springing, turn in a tight curve at the haunches and run in nearly straight lines to a
// sharp point. A cubic curve per side: vertical at the springing, meeting its mirror at an angle at the apex.
export function persianArch(xa, xb, yb, spring, rise, seg = 16) {
  const w = xb - xa, m = (xa + xb) / 2, pts = [[xa, yb], [xa, spring]];
  const side = (x0, dir) => {
    const P = [[x0, spring], [x0, spring + rise * 0.36], [m - dir * w * 0.3, spring + rise * 0.8], [m, spring + rise]];
    const out = [];
    for (let i = 1; i <= seg; i++) { const t = i / seg, u = 1 - t; out.push([u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0], u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]]); }
    return out;
  };
  pts.push(...side(xa, 1));
  const right = side(xb, -1).reverse(); right.shift(); right.push([xb, spring]);
  pts.push(...right, [xb, yb]);
  return pts;
}
