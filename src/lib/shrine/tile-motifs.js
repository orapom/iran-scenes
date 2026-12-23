// The vocabulary of painted tile, each motif drawn as the tile painter does it: flat areas of glaze, each kept apart from the next by
// a thin dark line. Khatai: the lotus palmette seen from the side, open rosettes, five-petalled blossoms, buds, plain and saw-edged
// leaves. Islimi: the split palmette with its curled tips and the small cells inside it. Drawn from looking at close photos (SOURCES.md:
// e05, e11, e13, e14, tile-shah-flat, tile-iranian1); no photo or tracing is used.
//
// Every function draws into a canvas context whose units are metres (y up), at (x, y), turned so that the motif grows toward angle `a`,
// `r` its reach. `c` is a palette: { line, rim, petal, petal2, heart, leaf, leaf2, isl, islIn, islIn2, gold }; `lw` the line's width in metres.
const T2 = Math.PI * 2;
const at = (g, x, y, a, r, fn) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(r, r); fn(); g.restore(); };
const cell = (g, col, line, lw) => { g.fillStyle = col; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };

// one petal from the origin toward +x: `L` long, `B` half as wide, its tip drawn out (`tip` 0 round .. 1 pointed)
function petal(g, L, B, tip = 0.6) { g.beginPath(); g.moveTo(L * 0.12, 0); g.bezierCurveTo(L * 0.2, B * 1.05, L * (0.72 - 0.1 * tip), B * (1.25 - 0.25 * tip), L, 0); g.bezierCurveTo(L * (0.72 - 0.1 * tip), -B * (1.25 - 0.25 * tip), L * 0.2, -B * 1.05, L * 0.12, 0); g.closePath(); }
const ring = (g, n, L, B, tip, a0, rim, inn, c, k, from = 0, to = n) => { for (let i = from; i < to; i++) { g.save(); g.rotate(a0 + i / n * T2); petal(g, L, B, tip); cell(g, rim, c.line, k); g.translate(L * 0.26, 0); petal(g, L * 0.58, B * 0.55, tip); cell(g, inn); g.restore(); } };

// an open blossom seen from the front: one or two rings of petals round a heart
export function rosette(g, x, y, a, r, c, lw, n = 6) {
  const k = lw / r;
  at(g, x, y, a, r, () => {
    if (n > 6) { ring(g, n, 1, 0.3, 0.8, Math.PI / n, c.rim, c.petal2, c, k); ring(g, n, 0.66, 0.24, 0.5, 0, c.rim, c.petal, c, k); } else ring(g, n, 1, 0.42, 0.25, 0, c.rim, c.petal, c, k);
    g.beginPath(); g.arc(0, 0, 0.27, 0, T2); cell(g, c.heart, c.line, k); g.beginPath(); g.arc(0, 0, 0.1, 0, T2); cell(g, c.line);
  });
}
// a small five-petalled flower, white with a coloured eye
export function star5(g, x, y, a, r, c, lw) {
  const k = lw / r;
  at(g, x, y, a, r, () => { g.beginPath(); for (let i = 0; i < 5; i++) { const b = i / 5 * T2, d = Math.PI / 5; g.moveTo(Math.cos(b - d) * 0.32, Math.sin(b - d) * 0.32); g.bezierCurveTo(Math.cos(b - d * 0.95) * 1.02, Math.sin(b - d * 0.95) * 1.02, Math.cos(b + d * 0.95) * 1.02, Math.sin(b + d * 0.95) * 1.02, Math.cos(b + d) * 0.32, Math.sin(b + d) * 0.32); } cell(g, c.rim, c.line, k); g.beginPath(); g.arc(0, 0, 0.36, 0, T2); cell(g, c.rim); g.beginPath(); g.arc(0, 0, 0.26, 0, T2); cell(g, c.gold, c.line, k * 0.7); });
}
// the lotus palmette (gol-e shah-abbasi) in side view: a fan of pointed petals over a cup, a second fan inside, the seed-head in the middle
export function lotus(g, x, y, a, r, c, lw, n = 7) {
  const k = lw / r;
  at(g, x - Math.cos(a) * r * 0.4, y - Math.sin(a) * r * 0.4, a, r, () => {
    const fan = (m, L, B, spread, rim, inn, tip) => { const o = []; for (let i = 0; i < m; i++) o.push(i - (m - 1) / 2); o.sort((p, q) => Math.abs(q) - Math.abs(p)); for (const i of o) { const b = i / ((m - 1) / 2) * spread, q = 1 - 0.3 * Math.pow(Math.abs(b) / 2, 1.5); g.save(); g.rotate(b); petal(g, L * q, B, tip); cell(g, rim, c.line, k); g.translate(L * q * 0.3, 0); petal(g, L * q * 0.56, B * 0.55, tip); cell(g, inn); g.restore(); } };
    fan(n, 1.4, 0.27, 1.75, c.rim, c.petal, 0.9);
    fan(n - 2, 0.98, 0.22, 1.35, c.rim, c.petal2, 0.7);
    petal(g, 0.74, 0.29, 0.7); cell(g, c.heart, c.line, k); g.save(); g.translate(0.16, 0); petal(g, 0.4, 0.13, 0.7); cell(g, c.rim, c.line, k * 0.7); g.restore();
    for (const s of [1, -1]) { g.beginPath(); g.moveTo(-0.1, 0); g.bezierCurveTo(-0.08, s * 0.3, 0.14, s * 0.52, 0.42, s * 0.62); g.bezierCurveTo(0.26, s * 0.36, 0.3, s * 0.16, 0.2, 0); g.closePath(); cell(g, c.leaf, c.line, k); }
  });
}
// a bud on its stalk: a pointed drop between two sepals
export function bud(g, x, y, a, r, c, lw) {
  const k = lw / r;
  at(g, x - Math.cos(a) * r * 0.6, y - Math.sin(a) * r * 0.6, a, r, () => { petal(g, 1.7, 0.5, 0.75); cell(g, c.rim, c.line, k); g.save(); g.translate(0.5, 0); petal(g, 0.95, 0.27, 0.8); cell(g, c.petal); g.restore(); for (const s of [1, -1]) { g.beginPath(); g.moveTo(-0.05, 0); g.bezierCurveTo(0.05, s * 0.42, 0.45, s * 0.66, 0.92, s * 0.56); g.bezierCurveTo(0.6, s * 0.36, 0.45, s * 0.1, 0.2, 0); g.closePath(); cell(g, c.leaf, c.line, k); } });
}
// a leaf bent to one side (s = 1 or -1), its half in a second glaze; saw: saw-edged, as the long saz leaves are
export function leaf(g, x, y, a, r, c, lw, s = 1, saw = false) {
  const k = lw / r;
  at(g, x, y, a, r, () => {
    g.beginPath(); g.moveTo(0, 0);
    if (saw) { const n = 5; for (let i = 0; i < n; i++) { const t = (i + 0.75) / n, t1 = (i + 1) / n, f = (u) => s * (Math.sin(Math.PI * Math.pow(u, 0.8)) * 0.34 + 0.16 * u * u * 1.8); g.quadraticCurveTo(t * 1.9 - 0.2, f(t) * 1.12, t * 2 + 0.06, f(t) * 1.28); g.lineTo(t1 * 2 - 0.12, i === n - 1 ? s * 0.3 : f(t1) * 0.92); } g.lineTo(2, s * 0.34); }
    else g.bezierCurveTo(0.35, s * 0.62, 1.25, s * 0.66, 2, s * 0.34);
    g.bezierCurveTo(1.3, s * 0.12, 0.7, -s * 0.2, 0, 0); g.closePath(); cell(g, saw ? c.rim : c.leaf, c.line, k);
    g.beginPath(); g.moveTo(0.3, s * 0.04); g.bezierCurveTo(0.7, s * 0.38, 1.2, s * 0.4, 1.7, s * 0.3); g.bezierCurveTo(1.2, s * 0.14, 0.7, 0, 0.3, s * 0.04); g.closePath(); cell(g, saw ? c.petal : c.leaf2);
  });
}
// the split palmette of the islimi scroll: a long lobe that runs on and curls outward at its tip, a short one curling back the other way, and
// in each a small cell of another glaze; it grows out of its stem toward +x, the long lobe bending to side s
export function split(g, x, y, a, r, c, lw, s = 1) {
  const k = lw / r;
  at(g, x, y, a, r, () => {
    g.scale(1, s);
    // the short lobe behind
    g.beginPath(); g.moveTo(0.02, 0.05); g.bezierCurveTo(0.25, -0.12, 0.42, -0.42, 0.98, -0.62); g.bezierCurveTo(1.06, -0.66, 1.05, -0.78, 0.94, -0.78); g.bezierCurveTo(0.5, -0.84, 0.02, -0.5, -0.06, -0.06); g.closePath(); cell(g, c.isl, c.line, k);
    g.beginPath(); g.moveTo(0.14, -0.16); g.bezierCurveTo(0.26, -0.4, 0.48, -0.58, 0.74, -0.67); g.bezierCurveTo(0.44, -0.68, 0.14, -0.46, 0.14, -0.16); g.closePath(); cell(g, c.islIn2);
    // the long lobe
    g.beginPath(); g.moveTo(-0.06, -0.06); g.bezierCurveTo(-0.02, 0.36, 0.34, 0.62, 0.86, 0.56); g.bezierCurveTo(1.3, 0.5, 1.5, 0.58, 1.72, 0.92); g.bezierCurveTo(1.78, 1.0, 1.9, 0.94, 1.86, 0.84); g.bezierCurveTo(1.72, 0.32, 1.3, 0.06, 0.86, 0.1); g.bezierCurveTo(0.55, 0.12, 0.3, 0.04, 0.02, -0.08); g.closePath(); cell(g, c.isl, c.line, k);
    g.beginPath(); g.moveTo(0.14, 0.14); g.bezierCurveTo(0.24, 0.38, 0.52, 0.47, 0.86, 0.42); g.bezierCurveTo(1.1, 0.38, 1.26, 0.38, 1.44, 0.46); g.bezierCurveTo(1.24, 0.24, 1.02, 0.21, 0.82, 0.23); g.bezierCurveTo(0.55, 0.26, 0.3, 0.22, 0.14, 0.14); g.closePath(); cell(g, c.islIn);
    g.beginPath(); g.arc(0.02, 0.0, 0.13, 0, T2); cell(g, c.isl, c.line, k);
  });
}
// a whole palmette for the middle axis: two split palmettes that close round a lotus bud
export function pair(g, x, y, a, r, c, lw) {
  const k = lw / r; at(g, x, y, a, r, () => {
    for (const s of [1, -1]) { g.save(); g.scale(1, s); g.beginPath(); g.moveTo(-0.55, 0); g.bezierCurveTo(-0.3, 0.75, 0.25, 0.85, 1.05, 0.02); g.lineTo(0.9, 0); g.bezierCurveTo(0.35, 0.42, -0.02, 0.38, -0.32, 0); g.closePath(); cell(g, c.isl, c.line, k); g.beginPath(); g.moveTo(-0.32, 0.22); g.bezierCurveTo(-0.1, 0.6, 0.24, 0.55, 0.6, 0.28); g.bezierCurveTo(0.25, 0.42, -0.08, 0.42, -0.32, 0.22); g.closePath(); cell(g, c.islIn);
      g.beginPath(); g.moveTo(-0.5, 0.08); g.bezierCurveTo(-0.75, 0.3, -0.62, 0.72, -0.2, 0.86); g.bezierCurveTo(-0.36, 0.62, -0.34, 0.42, -0.28, 0.24); g.closePath(); cell(g, c.isl, c.line, k); g.restore(); }
  });
  bud(g, x + Math.cos(a) * r * 0.12, y + Math.sin(a) * r * 0.12, a, r * 0.3, c, lw);
}
