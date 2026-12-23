// Skins painted on a canvas once per species (nothing from photos): the body in the top half (u along the fish from the
// snout, v round the girth from the top midline to the belly), the median fins below it in side view (u along, y up),
// and the paired fins, flippers and the turtle's head in a band at the bottom (along the fin, across it).
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, RepeatWrapping, ClampToEdgeWrapping } from 'three';
import { Y_FIN } from './geometry.js';

const W = 512, H = 512, BH = H * 0.5, F0 = H * 0.5, FH = H * 0.375, P0 = H * 0.875, PH = H * 0.125;

export function rngOf(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// the painter's helpers, all in the fish's own coordinates
function painter(ctx, seed) {
  const rnd = rngOf(seed);
  const U = (u) => u * W, V = (v) => v * BH, FY = (y) => F0 + (0.5 - y / (2 * Y_FIN)) * FH;
  const P = {
    ctx, rnd, U, V, FY,
    // vertical gradient over the body (stops [v, colour]); fn(u) may shift the stops along the body
    body(stops, u = [0, 1]) {
      const g = ctx.createLinearGradient(0, 0, 0, BH);
      for (const [v, c] of stops) g.addColorStop(Math.min(1, Math.max(0, v)), c);
      ctx.fillStyle = g; ctx.fillRect(U(u[0]), 0, U(u[1]) - U(u[0]) + 1, BH);
    },
    soft(px, f) { ctx.save(); ctx.filter = `blur(${px}px)`; f(); ctx.restore(); },
    rect(u0, u1, v0, v1, color, alpha = 1) { ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillRect(U(u0), V(v0), U(u1) - U(u0), V(v1) - V(v0)); ctx.globalAlpha = 1; },
    ell(u, v, ru, rv, color, alpha = 1) { ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(U(u), V(v), Math.max(0.5, U(ru)), Math.max(0.5, V(rv)), 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; },
    // a polygon in body space [[u, v], ...]
    poly(pts, color, alpha = 1) { ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([u, v], i) => (i ? ctx.lineTo(U(u), V(v)) : ctx.moveTo(U(u), V(v)))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; },
    spots({ u = [0.1, 0.8], v = [0, 1], r = 0.01, rv, n = 200, color = '#000', alpha = 1, jitter = 0.4, fins = false }) {
      ctx.globalAlpha = alpha; ctx.fillStyle = color;
      for (let k = 0; k < n; k++) {
        const uu = u[0] + rnd() * (u[1] - u[0]), vv = v[0] + rnd() * (v[1] - v[0]), rr = r * (1 - jitter + rnd() * jitter * 2);
        ctx.beginPath(); ctx.ellipse(U(uu), V(vv), Math.max(0.6, U(rr)), Math.max(0.6, V(rv ? rv * rr / r : rr * 2.2)), 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    stripe(v, w, color, alpha = 1, u = [0.15, 0.82], wave = 0) {
      ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, V(w)); ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const uu = u[0] + (u[1] - u[0]) * k / 40, vv = v + wave * Math.sin(uu * 9); k ? ctx.lineTo(U(uu), V(vv)) : ctx.moveTo(U(uu), V(vv)); }
      ctx.stroke(); ctx.globalAlpha = 1;
    },
    // a band across the body (all of v), slanted: u0/u1 at the top, shifted by slant at the belly
    bar(u0, u1, color, alpha = 1, slant = 0, v = [0, 1]) { P.poly([[u0, v[0]], [u1, v[0]], [u1 + slant, v[1]], [u0 + slant, v[1]]], color, alpha); },
    // scale reticulation: dark edges of overlapping scales, rows round the girth and columns along
    scales({ rows = 14, cols = 48, color = '#000', alpha = 0.25, u = [0.2, 0.82], width = 1.2, fill, fillAlpha = 0 }) {
      const du = (u[1] - u[0]) / cols, dv = 1 / rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const uu = u[0] + (i + (j % 2) * 0.5) * du, vv = (j + 0.5) * dv;
        ctx.beginPath(); ctx.ellipse(U(uu), V(vv), U(du * 0.62), V(dv * 0.62), 0, -Math.PI * 0.5, Math.PI * 0.5);   // the free (rear) edge of each scale
        if (fill) { ctx.globalAlpha = fillAlpha; ctx.fillStyle = fill; ctx.fill(); }
        ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
    eye(u, v, r, { iris = '#c8b070', pupil = '#0b0b0b', ring = null } = {}) {
      if (ring) P.ell(u, v, r * 1.5, r * 3.3, ring, 0.9);
      P.ell(u, v, r, r * 2.2, iris); P.ell(u, v, r * 0.62, r * 1.36, pupil); P.ell(u - r * 0.25, v - r * 0.5, r * 0.18, r * 0.4, '#ffffff', 0.7);
    },
    gill(u, color = '#000', alpha = 0.3, v = [0.25, 0.95], w = 2) {
      ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath();
      for (let k = 0; k <= 20; k++) { const vv = v[0] + (v[1] - v[0]) * k / 20, uu = u + 0.025 * Math.sin((k / 20) * Math.PI); k ? ctx.lineTo(U(uu), V(vv)) : ctx.moveTo(U(uu), V(vv)); }
      ctx.stroke(); ctx.globalAlpha = 1;
    },
    // ---- median fins (side view: u along, y up in body lengths)
    fins(color) { ctx.fillStyle = color; ctx.fillRect(0, F0, W, FH); },
    finRect(u0, u1, y0, y1, color, alpha = 1) { ctx.globalAlpha = alpha; ctx.fillStyle = color; const a = FY(y1), b = FY(y0); ctx.fillRect(U(u0), a, U(u1) - U(u0), b - a); ctx.globalAlpha = 1; },
    finGrad(stops, dir = 'y', range = [Y_FIN, -Y_FIN]) {   // stops [t, colour]: along y (top to bottom) or u
      const g = dir === 'y' ? ctx.createLinearGradient(0, FY(range[0]), 0, FY(range[1])) : ctx.createLinearGradient(U(range[0]), 0, U(range[1]), 0);
      for (const [t, c] of stops) g.addColorStop(t, c); ctx.fillStyle = g; ctx.fillRect(0, F0, W, FH);
    },
    // an edge band at a distance from the fin's base: a fin whose outer rim differs (dark, yellow, blue)
    finPoly(pts, color, alpha = 1) { ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([u, y], i) => (i ? ctx.lineTo(U(u), FY(y)) : ctx.moveTo(U(u), FY(y)))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; },
    finRays(color = '#000', alpha = 0.18, n = 128) { ctx.globalAlpha = Math.min(1, alpha * 2); ctx.strokeStyle = color; ctx.lineWidth = 1; for (let k = 0; k < n; k++) { const x = (k / n) * W; ctx.beginPath(); ctx.moveTo(x, F0); ctx.lineTo(x + 6, F0 + FH); ctx.stroke(); } ctx.globalAlpha = 1; },
    finSpots({ u = [0, 1], y = [-0.5, 0.5], r = 0.01, n = 100, color = '#000', alpha = 1 }) {
      ctx.globalAlpha = alpha; ctx.fillStyle = color;
      for (let k = 0; k < n; k++) { const uu = u[0] + rnd() * (u[1] - u[0]), yy = y[0] + rnd() * (y[1] - y[0]); ctx.beginPath(); ctx.arc(U(uu), FY(yy), Math.max(0.6, U(r)), 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    },
    // ---- paired fins, flippers, head: along (x 0 base .. 1 tip), across (0..1)
    pair(stops) { const g = ctx.createLinearGradient(0, 0, W, 0); for (const [t, c] of stops) g.addColorStop(t, c); ctx.fillStyle = g; ctx.fillRect(0, P0, W, PH); },
    pairRect(a0, a1, b0, b1, color, alpha = 1) { ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillRect(U(a0), P0 + b0 * PH, U(a1) - U(a0), (b1 - b0) * PH); ctx.globalAlpha = 1; },
    pairSpots({ n = 200, r = 0.01, color = '#000', alpha = 1 }) { ctx.globalAlpha = alpha; ctx.fillStyle = color; for (let k = 0; k < n; k++) { ctx.beginPath(); ctx.arc(rnd() * W, P0 + rnd() * PH, Math.max(0.6, U(r)), 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1; },
    // fine noise over everything: mottling that keeps flat colour from looking plastic
    grain(alpha = 0.06, n = 9000, light = '#fff', dark = '#000') { for (let k = 0; k < n; k++) { ctx.globalAlpha = alpha * rnd(); ctx.fillStyle = k % 2 ? light : dark; ctx.fillRect(rnd() * W, rnd() * H, 2, 2); } ctx.globalAlpha = 1; },
  };
  return P;
}

const CACHE = new Map();
export function skinTexture(name, S) {
  if (CACHE.has(name)) return CACHE.get(name);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const P = painter(ctx, (name.length * 7919) % 1000 + 1);
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
  S.paint(P);
  const m = S.mouthLine || (S.kind ? null : [0, S.body.mouthLine ?? 0.05, 0.53, 0.62]);
  if (m) {   // the mouth: a dark line with a pale lip under it; and the gill cover's soft shade
    const line = (dv, c, w, al) => { ctx.globalAlpha = al; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(P.U(m[0]), P.V(m[2] + dv)); ctx.quadraticCurveTo(P.U(m[0] + (m[1] - m[0]) * 0.6), P.V(m[2] + 0.02 + dv), P.U(m[1]), P.V(m[3] + dv)); ctx.stroke(); };
    line(0.022, '#f3e6d4', 3, 0.35); line(0, '#120e0b', 2.4, 0.85); ctx.globalAlpha = 1;
    const g = S.body.gill ?? 0.21; if (!S.kind) P.soft(5, () => { P.gill(g + 0.012, '#000', 0.4, [0.22, 0.95], 9); P.gill(g - 0.02, '#fff', 0.16, [0.25, 0.9], 8); });
  }
  const t = new CanvasTexture(c);
  t.flipY = false; t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  t.wrapS = t.wrapT = ClampToEdgeWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.userData.canvas = c;
  CACHE.set(name, t);
  return t;
}
export { RepeatWrapping };
