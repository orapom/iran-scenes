// The carver's hand for the reliefs' second sculptor (relief-raster.js): smooth outlines and lines through given points, and carve(),
// which gathers the operations (mass, limb, fold, line, beads, curls, locks) in the order they are cut. Metres, x the way the figure faces.
const cat = (P, n, closed) => {
  const N = P.length, O = [], at = (i) => P[closed ? (i + N) % N : Math.min(N - 1, Math.max(0, i))];
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2);   // a third value: a corner
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; O.push([0, 1].map((q) => +(0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)).toFixed(5))); }
  }
  if (!closed) O.push([at(N - 1)[0], at(N - 1)[1]]);
  return O;
};
export const loop = (P, n = 4) => cat(P, n, true), curve = (P, n = 4) => cat(P, n, false);
const radii = (r, n, N) => { const O = []; for (let i = 0; i < N - 1; i++) for (let k = 0; k < n; k++) O.push(+(r[i] + (r[i + 1] - r[i]) * k / n).toFixed(5)); O.push(r[N - 1]); return O; };
export function carve() {
  const ops = [], CUT = [0.007, 0.0075];
  // ink: what the parts now being laid are (robe, skin, shoe...), for the paint of the complete state (relief-paint.js); the carving does not ask it
  const put = (o) => { if (C.ink) o.ink = C.ink; ops.push(o); };
  const C = {
    ops, ink: '',
    mass: (p, h, r, o = {}) => (put({ o: 'm', p: loop(p, o.n), h, r, e: o.e ?? 0.45, ...(o.c === 0 ? {} : { c: o.c || CUT }), ...(o.k !== undefined ? { k: o.k } : {}) }), C),
    limb: (p, r, h, o = {}) => (put({ o: 'l', p: curve(p), r: radii(r, 4, p.length), h, e: o.e ?? 0.4, ...(o.c === 0 ? {} : { c: o.c || CUT }), ...(o.k !== undefined ? { k: o.k } : {}) }), C),
    fold: (p, w, d, q) => (put({ o: 'f', p: curve(p), w, d, ...(q ? { q } : {}) }), C),
    line: (p, w, d, q) => (put({ o: 'g', p: curve(p), w, d, ...(q ? { q } : {}) }), C),
    beads: (p, R, d, s) => (put({ o: 'b', p: curve(p), R, d, s }), C),
    curls: (p, R, d) => (put({ o: 'u', p: loop(p), R, d }), C),
    locks: (p, n, d, a) => (put({ o: 's', p: loop(p), n, d, a }), C),
  };
  return C;
}

// f(C, ...) with everything it lays inked n
export const inked = (n, f) => (C, ...a) => { const w = C.ink; C.ink = n; f(C, ...a); C.ink = w; };
