// Writes down every order a scene gives its drawing sheets (2D canvases), in the points of the sheet, so that another painter (rust/src/orders.rs) can draw the same sheet (author's tool, runs at home only).
// Load it before the scene. orders(): one entry a canvas: { id, w, h, ops, nums }, in the order they were made.
const P = CanvasRenderingContext2D.prototype, all = new Map(); let n = 0;
export const OP = { begin: 0, move: 1, line: 2, quad: 3, cubic: 4, arc: 5, ellipse: 6, close: 7, fill: 8, evenodd: 9, stroke: 10, rect: 11, clear: 12, clip: 13, save: 14, restore: 15, ink: 16, pen: 17, width: 18, cap: 19, join: 20, alpha: 21, mode: 22, image: 23, mask: 24, pixels: 25, read: 26, miter: 27, clipeo: 28 };
export const odd = new Map(); const strange = (k) => odd.set(k, (odd.get(k) || 0) + 1);   // what this file does not know
const own = {}; for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); own[k] = d.set || d.get ? d : d.value; }
const probe = new OffscreenCanvas(1, 1).getContext('2d');
export function of(c) { let r = all.get(c); if (!r) { r = { id: n++, c, w: c.width, h: c.height, ops: [], nums: [], inks: [], images: [], masks: [], pix: [], m: [1, 0, 0, 1, 0, 0], stack: [], x: 0, y: 0, fill: '#000000', stroke: '#000000', off: false }; all.set(c, r); } if (r.w !== c.width || r.h !== c.height) { if (r.ops.length) strange('resized'); r.w = c.width; r.h = c.height; r.m = [1, 0, 0, 1, 0, 0]; r.stack = []; r.ops = []; r.nums = []; } return r; }
const X = (r, x, y) => r.m[0] * x + r.m[2] * y + r.m[4], Y = (r, x, y) => r.m[1] * x + r.m[3] * y + r.m[5], put = (r, op, ...v) => { r.ops.push(op); for (const x of v) r.nums.push(x); };
const mul = (m, b) => [m[0] * b[0] + m[2] * b[1], m[1] * b[0] + m[3] * b[1], m[0] * b[2] + m[2] * b[3], m[1] * b[2] + m[3] * b[3], m[0] * b[4] + m[2] * b[5] + m[4], m[1] * b[4] + m[3] * b[5] + m[5]];
const colors = new Map(); function rgba(s) { let v = colors.get(s); if (v === undefined) { probe.fillStyle = '#000'; probe.fillStyle = s; const c = probe.fillStyle; let a; if (c[0] === '#') a = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 1]; else a = c.match(/[\d.]+/g).map(Number); v = a; colors.set(s, v); } return v; }
const G = new WeakMap();   // gradients and patterns, as they were made
const inkOf = (r, v) => { if (typeof v === 'string') return { k: 0, c: rgba(v) }; const g = G.get(v); if (!g) { strange('ink?'); return { k: 0, c: [0, 0, 0, 1] }; } return { ...g, stops: g.stops?.slice(), m: r.m.slice() }; };
const poly = (r, pts) => { put(r, OP.begin); };
const W = {
  save(r) { r.stack.push([r.m.slice(), r.fill, r.stroke]); put(r, OP.save); }, restore(r) { const s = r.stack.pop(); if (!s) return; [r.m, r.fill, r.stroke] = s; put(r, OP.restore); },
  translate(r, x, y) { r.m = mul(r.m, [1, 0, 0, 1, x, y]); }, scale(r, x, y) { r.m = mul(r.m, [x, 0, 0, y, 0, 0]); }, rotate(r, a) { const c = Math.cos(a), s = Math.sin(a); r.m = mul(r.m, [c, s, -s, c, 0, 0]); },
  transform(r, ...m) { r.m = mul(r.m, m); }, setTransform(r, a, b, c, d, e, f) { r.m = a === undefined ? [1, 0, 0, 1, 0, 0] : typeof a === 'object' ? [a.a, a.b, a.c, a.d, a.e, a.f] : [a, b, c, d, e, f]; }, resetTransform(r) { r.m = [1, 0, 0, 1, 0, 0]; },
  beginPath(r) { put(r, OP.begin); }, closePath(r) { put(r, OP.close); }, moveTo(r, x, y) { put(r, OP.move, X(r, x, y), Y(r, x, y)); }, lineTo(r, x, y) { put(r, OP.line, X(r, x, y), Y(r, x, y)); },
  quadraticCurveTo(r, a, b, x, y) { put(r, OP.quad, X(r, a, b), Y(r, a, b), X(r, x, y), Y(r, x, y)); }, bezierCurveTo(r, a, b, c, d, x, y) { put(r, OP.cubic, X(r, a, b), Y(r, a, b), X(r, c, d), Y(r, c, d), X(r, x, y), Y(r, x, y)); },
  arc(r, x, y, q, a, b, ccw) { W.ellipse(r, x, y, q, q, 0, a, b, ccw); },
  // an ellipse under any turning, stretching and mirroring is again an ellipse: its axes from the matrix
  ellipse(r, x, y, rx, ry, rot, a, b, ccw) {
    const c = Math.cos(rot), s = Math.sin(rot), M = mul(r.m, [c * rx, s * rx, -s * ry, c * ry, x, y]), [A, B, C, D] = M, flip = A * D - B * C < 0; const E = (A + D) / 2, F = (A - D) / 2, g = (B + C) / 2, h = (B - C) / 2, Q = Math.hypot(E, h), R = Math.hypot(F, g), a1 = Math.atan2(g, F), a2 = Math.atan2(h, E), th = (a2 - a1) / 2, ph = (a2 + a1) / 2; let sx = Q + R, sy = Q - R; let a0 = a, b0 = b;
    // M = Rot(ph) * diag(sx, sy) * Rot(th): the angle t becomes t + th (sy may be negative: mirrored)
    a0 += th; b0 += th; let ang = ph, w = !!ccw; if (sy < 0) { sy = -sy; a0 = -a0; b0 = -b0; w = !w; }
    if (Math.abs(sx - sy) < 1e-4 * sx + 1e-3) { put(r, OP.arc, M[4], M[5], (sx + sy) / 2, a0 + ang, b0 + ang, +w); } else put(r, OP.ellipse, M[4], M[5], sx, sy, ang, a0, b0, +w); void flip;
  },
  rect(r, x, y, w, h) { put(r, OP.move, X(r, x, y), Y(r, x, y)); put(r, OP.line, X(r, x + w, y), Y(r, x + w, y)); put(r, OP.line, X(r, x + w, y + h), Y(r, x + w, y + h)); put(r, OP.line, X(r, x, y + h), Y(r, x, y + h)); put(r, OP.close); },
  arcTo() { strange('arcTo'); }, roundRect() { strange('roundRect'); },
  fill(r, p) { if (typeof p === 'object') strange('Path2D'); ink(r); put(r, p === 'evenodd' ? OP.evenodd : OP.fill); }, clip(r, p) { if (typeof p === 'object') strange('Path2D'); put(r, p === 'evenodd' ? OP.clipeo : OP.clip); },
  stroke(r, p) { if (p) strange('Path2D'); pen(r); put(r, OP.stroke); },
  fillRect(r, x, y, w, h) { ink(r); if (r.m[1] || r.m[2]) { four(r, x, y, w, h, OP.fill); } else put(r, OP.rect, X(r, x, y), Y(r, x, y), w * r.m[0], h * r.m[3]); },
  clearRect(r, x, y, w, h) { if (r.m[1] || r.m[2]) strange('clearRect turned'); put(r, OP.clear, X(r, x, y), Y(r, x, y), w * r.m[0], h * r.m[3]); },
  strokeRect(r, x, y, w, h) { pen(r); four(r, x, y, w, h, OP.stroke); },
  drawImage(r, img, ...v) { let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw = sw, dh = sh; if (v.length === 2) [dx, dy] = v; else if (v.length === 4) [dx, dy, dw, dh] = v; else [sx, sy, sw, sh, dx, dy, dw, dh] = v; const s = all.get(img); if (!s) strange('image of ' + img.constructor.name); r.images.push({ src: s?.id, at: s?.ops.length }); const M = mul(r.m, [dw / sw, 0, 0, dh / sh, dx, dy]); put(r, OP.image, r.images.length - 1, sx, sy, sw, sh, ...M); },
  // words: what they cover, as the browser lays it out, once and for all
  fillText(r, t, x, y, mw) { ink(r); const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; const g = own.getContext2(c); for (const k of ['font', 'textAlign', 'textBaseline', 'direction', 'letterSpacing', 'wordSpacing', 'fontKerning']) try { own[k].set.call(g, own[k].get.call(r.g)); } catch { /* not there */ } own.setTransform.call(g, ...r.m); own.fillText.call(g, t, x, y, ...(mw === undefined ? [] : [mw])); const d = own.getImageData.call(g, 0, 0, r.w, r.h).data; let x0 = r.w, x1 = -1, y0 = r.h, y1 = -1; for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (d[(j * r.w + i) * 4 + 3]) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } if (x1 < 0) return; const w = x1 - x0 + 1, h = y1 - y0 + 1, a = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) a[j * w + i] = d[((j + y0) * r.w + i + x0) * 4 + 3]; r.masks.push({ w, h, a }); put(r, OP.mask, r.masks.length - 1, x0, y0); },
  strokeText() { strange('strokeText'); },
  putImageData(r, d, x, y) { r.pix.push({ w: d.width, h: d.height, x, y, d: d.data.slice(), from: d.__from ?? null }); put(r, OP.pixels, r.pix.length - 1, x, y); }, getImageData(r, x, y, w, h) { put(r, OP.read, x, y, w, h); },
  setLineDash(r, a) { if (a.length) strange('dash'); },
};
own.getContext2 = (c) => HTMLCanvasElement.prototype.getContext.call(c, '2d', { willReadFrequently: true });
function four(r, x, y, w, h, op) { put(r, OP.save); const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; put(r, OP.begin); p.forEach(([a, b], i) => put(r, i ? OP.line : OP.move, X(r, a, b), Y(r, a, b))); put(r, OP.close, ); put(r, op); put(r, OP.restore); strange('rect as path'); }
function useInk(r, v, op, key) { const mk = key + 'M'; if (v === r[key] && (typeof v === 'string' || r[mk]?.every((x, i) => x === r.m[i]))) return; const k = inkOf(r, v); r[key] = v; r[mk] = r.m.slice(); r.inks.push(k); put(r, op, r.inks.length - 1); }
const ink = (r) => useInk(r, r.wantFill ?? r.fill, OP.ink, 'fill');
const pen = (r) => { useInk(r, r.wantStroke ?? r.stroke, OP.pen, 'stroke'); const k = Math.sqrt(Math.abs(r.m[0] * r.m[3] - r.m[1] * r.m[2])), w = own.lineWidth.get.call(r.g) * k; if (r.width !== w) { r.width = w; put(r, OP.width, w); } const q = Math.hypot(r.m[0], r.m[1]), z = Math.hypot(r.m[2], r.m[3]); if (Math.abs(q - z) > 0.02 * q) strange('pen stretched ' + (q / z).toFixed(2)); };
// (a style set and given back by restore(): the canvas itself knows; the last one it was told is compared)
for (const [k, f] of Object.entries(W)) { if (typeof own[k] !== 'function') continue; P[k] = function (...a) { const r = of(this.canvas); r.g = this; if (!r.off) { if (k === 'fill' || k === 'fillRect' || k === 'fillText') r.wantFill = own.fillStyle.get.call(this); if (k === 'stroke' || k === 'strokeRect') r.wantStroke = own.strokeStyle.get.call(this); f(r, ...a); if (k === 'save') r.stack[r.stack.length - 1].push(r.width); if (k === 'restore') r.width = null; } const out = own[k].apply(this, a); if (k === 'getImageData') out.__from = r.id; return out; }; }
const SET = { lineCap: [OP.cap, { butt: 0, round: 1, square: 2 }], lineJoin: [OP.join, { miter: 0, round: 1, bevel: 2 }], globalAlpha: [OP.alpha], globalCompositeOperation: [OP.mode, { 'source-over': 0, lighter: 1, lighten: 2, multiply: 3, screen: 4, 'destination-out': 5, 'source-atop': 6, 'destination-in': 7, 'source-in': 8, 'destination-over': 9, darken: 10, overlay: 11, copy: 12 }], miterLimit: [OP.miter] };
for (const [k, [op, names]] of Object.entries(SET)) Object.defineProperty(P, k, { ...own[k], set(v) { const r = of(this.canvas); r.g = this; const x = names ? names[v] : v; if (x === undefined) strange(k + ' ' + v); else put(r, op, x); own[k].set.call(this, v); } });
for (const k of ['filter', 'shadowBlur', 'shadowColor', 'lineDashOffset']) Object.defineProperty(P, k, { ...own[k], set(v) { if (v && v !== 'none') strange(k); own[k].set.call(this, v); } });
for (const k of ['createLinearGradient', 'createRadialGradient']) P[k] = function (...a) { const g = own[k].apply(this, a); G.set(g, { k: k[6] === 'L' ? 1 : 2, a, stops: [] }); return g; };
P.createPattern = function (img, rep) { const g = own.createPattern.call(this, img, rep), s = all.get(img); if (!s) strange('pattern of ' + img.constructor.name); G.set(g, { k: 3, src: s?.id, at: s?.ops.length, rep }); return g; };
if (P.createConicGradient) P.createConicGradient = () => { strange('conic'); };
CanvasPattern.prototype.setTransform = ((f) => function (m) { G.get(this).t = [m.a, m.b, m.c, m.d, m.e, m.f]; f.call(this, m); })(CanvasPattern.prototype.setTransform);
CanvasGradient.prototype.addColorStop = ((f) => function (o, c) { G.get(this).stops.push([o, rgba(c)]); f.call(this, o, c); })(CanvasGradient.prototype.addColorStop);
export const orders = () => [...all.values()];
export const idOf = (c) => all.get(c)?.id;
