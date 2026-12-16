// Where each name may stand: a name is drawn only with its middle (and, for a sea, its whole width where room allows)
// over its own water, land, lake, desert, range or river. Shared by the flat map (map.js), the 3D map (map3d.js) and the
// automatic check of every name on show. Degrees (lon, lat).
//   poly: an outline kept a little inside the real shore
//   ell:  an ellipse: centre, half-axes in km, turned by a degrees (counter-clockwise from east)
//   line: a course (a river) and the corridor's half-width in km
export const AREAS = {
  // seas and gulfs
  'Persian Gulf': { poly: [[49.0, 29.55], [50.0, 29.0], [50.6, 28.6], [51.2, 27.95], [52.2, 27.4], [53.3, 26.95], [54.4, 26.55], [55.3, 26.45], [55.9, 26.55], [56.2, 26.7],
    [55.6, 26.0], [54.8, 25.6], [53.6, 25.2], [52.4, 25.3], [51.9, 25.9], [51.6, 26.6], [50.6, 26.9], [49.9, 27.5], [49.0, 28.4], [48.6, 29.0]] },
  'Sea of Oman': { poly: [[56.7, 25.5], [57.5, 25.2], [58.5, 25.1], [59.5, 25.05], [60.6, 24.9], [61.4, 24.7], [61.0, 23.6], [60.0, 22.6], [59.9, 22.9], [58.8, 23.9], [57.8, 24.3], [56.9, 24.8]] },
  'Caspian Sea': { poly: [[49.2, 38.4], [49.7, 37.7], [50.6, 37.1], [52.0, 36.9], [53.3, 37.1], [53.7, 37.6], [52.9, 38.4], [52.6, 39.6], [52.4, 40.6], [52.2, 41.4], [51.6, 42.5],
    [50.6, 43.6], [49.6, 44.4], [48.4, 44.2], [48.0, 43.0], [49.0, 41.9], [49.8, 41.0], [50.9, 40.4], [50.0, 39.7], [49.4, 38.9]] },
  'Red Sea': { line: [[34.4, 27.6], [36.0, 25.5], [37.6, 22.5], [38.9, 20.0], [40.3, 17.5], [41.6, 15.5], [42.6, 13.7]], r: 70 },
  // ranges
  Alborz: { ell: [51.6, 36.2, 190, 40, 5] }, Zagros: { ell: [50.6, 31.6, 380, 90, -38] }, 'Kopet Dag': { ell: [58.2, 37.9, 160, 35, -26] },
  'Hindu Kush': { ell: [69.6, 35.7, 260, 70, 20] }, Caucasus: { ell: [44.6, 42.7, 420, 70, -25] }, Taurus: { ell: [33.6, 37.2, 260, 70, 0] },
  Hejaz: { ell: [39.0, 25.2, 420, 80, -60] }, Pamir: { ell: [73.0, 38.4, 170, 110, 0] },
  Taftan: { ell: [61.13, 28.6, 18, 18, 0] }, Damavand: { ell: [52.11, 35.95, 16, 16, 0] }, Sabalan: { ell: [47.82, 38.27, 18, 18, 0] }, Dena: { ell: [51.44, 30.95, 45, 14, -40] },
  // deserts
  'Dasht-e Kavir': { ell: [54.6, 34.5, 210, 85, 0] }, 'Dasht-e Lut': { ell: [58.9, 30.3, 95, 160, 0] }, 'Empty Quarter': { ell: [50.0, 20.2, 520, 260, 10] },
  Nafud: { ell: [41.6, 28.4, 160, 90, 0] }, Karakum: { ell: [59.3, 39.6, 360, 200, 10] }, Kyzylkum: { ell: [63.6, 42.2, 260, 150, -30] },
  'Syrian Desert': { ell: [39.8, 32.6, 260, 160, 0] }, Registan: { ell: [65.4, 30.7, 140, 60, 0] },
  // lakes (their water, or their bed where mostly dry)
  'Lake Urmia': { ell: [45.42, 37.7, 16, 48, 0] }, 'Namak Lake': { ell: [51.85, 34.75, 22, 13, 0] }, Maharlou: { ell: [52.8, 29.47, 9, 5, 10] },
  Bakhtegan: { ell: [53.85, 29.4, 28, 9, 10] }, Gavkhuni: { ell: [52.95, 32.2, 11, 9, 0] }, Hamun: { ell: [61.3, 31.25, 35, 30, 0] },
  Jazmurian: { ell: [58.9, 27.4, 32, 16, 0] }, 'Lake Van': { ell: [42.9, 38.65, 32, 18, 20] }, 'Lake Sevan': { ell: [45.3, 40.35, 13, 11, -30] },
  'Dead Sea': { ell: [35.5, 31.5, 6, 22, 0] }, 'Aral Sea': { ell: [59.6, 45.2, 60, 60, 0] }, 'Kara-Bogaz-Gol': { ell: [53.5, 41.3, 55, 45, 0] },
  // rivers: their course near the name
  Karun: { line: [[48.85, 32.05], [48.75, 31.7], [48.68, 31.32], [48.5, 30.95], [48.3, 30.6], [48.18, 30.43]], r: 22 },
  Karkheh: { line: [[48.22, 32.42], [48.1, 32.1], [48.0, 31.9], [47.85, 31.7], [47.7, 31.55]], r: 22 },
  Dez: { line: [[48.45, 32.6], [48.42, 32.35], [48.55, 32.05], [48.85, 31.7]], r: 18 },
  'Sefid-Rud': { line: [[49.4, 36.74], [49.6, 37.0], [49.8, 37.22], [49.95, 37.45]], r: 18 },
  Aras: { line: [[44.6, 39.7], [45.2, 39.2], [45.65, 38.95], [46.1, 38.88], [46.6, 39.0], [47.0, 39.18], [47.7, 39.45]], r: 22 },
  Atrak: { line: [[58.5, 37.15], [57.92, 37.4], [57.3, 37.55], [56.5, 37.9], [55.5, 37.95], [54.6, 37.6], [54.0, 37.35]], r: 22 },
  'Zayandeh-Rud': { line: [[50.8, 32.6], [51.4, 32.65], [51.67, 32.64], [52.2, 32.45], [52.9, 32.2]], r: 18 },
  Helmand: { line: [[65.1, 32.3], [64.6, 31.8], [64.36, 31.6], [64.1, 31.0], [63.6, 30.3], [62.6, 30.1], [62.0, 30.3], [61.85, 31.0], [61.6, 31.25]], r: 30 },
  Tigris: { line: [[42.7, 37.0], [43.13, 36.34], [43.25, 35.5], [43.49, 34.93], [43.68, 34.6], [43.88, 34.2], [44.38, 33.33], [45.0, 32.9], [45.8, 32.5], [46.5, 32.1], [47.15, 31.84], [47.43, 31.0]], r: 35 },
  Euphrates: { line: [[39.0, 35.95], [40.14, 35.33], [40.92, 34.45], [41.97, 34.37], [42.37, 34.13], [42.83, 33.64], [43.3, 33.42], [43.78, 33.35], [44.3, 32.5], [45.3, 31.3], [46.25, 31.05], [47.43, 31.0]], r: 35 },
  'Amu Darya': { line: [[65.2, 37.8], [63.58, 39.08], [62.3, 40.0], [61.0, 41.0], [60.6, 41.55], [59.6, 42.45]], r: 40 },
  'Syr Darya': { line: [[68.25, 43.3], [66.9, 44.2], [65.5, 44.85], [64.0, 45.6], [62.1, 45.76], [61.0, 46.1]], r: 40 },
  Indus: { line: [[68.86, 27.7], [68.2, 27.0], [67.86, 26.42], [68.37, 25.4], [67.6, 24.2]], r: 40 },
  Nile: { line: [[32.64, 25.7], [32.72, 26.16], [31.7, 26.55], [31.18, 27.18], [30.75, 28.1], [31.23, 30.05]], r: 40 },
};

const inPoly = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };

/**
 * An area in a map's own plane. P: (lon, lat) → [x, y]; K: that plane's units per km near the area (the 3D map: 1; the
 * flat map: its units per km). Returns { has(x, y, slack = 0), dist(x, y), pts(step) }: whether a point lies inside (a
 * corridor or ellipse widened by `slack` units), how far a point lies from the course or middle, and points inside every
 * `step` units (for the names to try).
 */
export function areaIn(a, P, K = 1) {
  if (a.poly) {
    const r = a.poly.map(([lo, la]) => P(lo, la));
    const bb = bbox(r);
    return { has: (x, y) => inPoly(r, x, y), pts: (s) => grid(bb, s, (x, y) => inPoly(r, x, y)), mid: mid(bb) };
  }
  if (a.ell) {
    const [lo, la, rx, ry, deg] = a.ell, [cx, cy] = P(lo, la), t = (deg * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
    // the plane's own east and north here (the 3D map's meridians lean a little)
    const [ex, ey] = P(lo + 0.1, la), [nx, ny] = P(lo, la + 0.1), e = norm(ex - cx, ey - cy), n = norm(nx - cx, ny - cy);
    const loc = (x, y) => { const dx = x - cx, dy = y - cy, u = dx * e[0] + dy * e[1], v = dx * n[0] + dy * n[1]; return [(u * c + v * s) / K, (-u * s + v * c) / K]; };
    const has = (x, y, slack = 0) => { const [u, v] = loc(x, y), sk = slack / K; return (u / (rx + sk)) ** 2 + (v / (ry + sk)) ** 2 <= 1; };
    const R = Math.max(rx, ry) * K;
    return { has, pts: (st) => grid([cx - R, cy - R, cx + R, cy + R], st, (x, y) => has(x, y)), mid: [cx, cy] };
  }
  const L = a.line.map(([lo, la]) => P(lo, la)), w = a.r * K;
  const dist = (x, y) => { let d = Infinity; for (let i = 1; i < L.length; i++) d = Math.min(d, segD(x, y, ...L[i - 1], ...L[i])); return d; };
  return {
    has: (x, y, slack = 0) => dist(x, y) <= w + slack, dist,
    // along the course
    pts: (st) => { const o = []; for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], [bx, by] = L[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / st)); for (let k = 0; k < n; k++) o.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]); } o.push(L[L.length - 1]); return o; },
    mid: L[Math.floor(L.length / 2)],
  };
}
const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const bbox = (r) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of r) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
const mid = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
const grid = ([x0, y0, x1, y1], s, f) => { const o = []; for (let y = Math.ceil(y0 / s) * s; y <= y1; y += s) for (let x = Math.ceil(x0 / s) * s; x <= x1; x += s) if (f(x, y)) o.push([x, y]); return o; };
export { inPoly };

// SVG path (the flat map's units) → rings
export function pathRings(d) {
  const rings = []; let cur = null, x = 0, y = 0, cmd = 'M';
  const tok = d.match(/[MmLlHhVvZz]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  for (let i = 0; i < tok.length;) {
    const t = tok[i];
    if (/[A-Za-z]/.test(t)) { cmd = t; i++; if (cmd === 'Z' || cmd === 'z') { if (cur) rings.push(cur); cur = null; } continue; }
    const a = +tok[i], b = +tok[i + 1];
    if (cmd === 'M' || cmd === 'm') { if (cur) rings.push(cur); x = cmd === 'M' ? a : x + a; y = cmd === 'M' ? b : y + b; cur = [[x, y]]; i += 2; cmd = cmd === 'M' ? 'L' : 'l'; }
    else if (cmd === 'L' || cmd === 'l') { x = cmd === 'L' ? a : x + a; y = cmd === 'L' ? b : y + b; cur?.push([x, y]); i += 2; }
    else if (cmd === 'H' || cmd === 'h') { x = cmd === 'H' ? a : x + a; cur?.push([x, y]); i++; }
    else if (cmd === 'V' || cmd === 'v') { y = cmd === 'V' ? a : y + a; cur?.push([x, y]); i++; }
    else i++;
  }
  if (cur) rings.push(cur);
  return rings;
}
export const inRings = (rings, x, y) => { let c = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

