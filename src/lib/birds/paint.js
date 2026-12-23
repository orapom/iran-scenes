// Painting a bird: colour helpers and a painter made from a few named colours (what it is given: species.js, Paint).
export const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
export const mix = (a, b, t) => { const A = typeof a === 'string' ? hex(a) : a, B = typeof b === 'string' ? hex(b) : b; t = Math.max(0, Math.min(1, t)); return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; };
export const shade = (a, k) => { const A = typeof a === 'string' ? hex(a) : a; return [A[0] * k, A[1] * k, A[2] * k]; };
export const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const band = (x, a, b, e = 0.02) => ss(a - e, a + e, x) * (1 - ss(b - e, b + e, x));
export const fract = (x) => x - Math.floor(x);
export const streak = (q, k = 1) => 0.82 + 0.36 * fract(Math.sin(Math.floor(q.p[0] * 160 * k) * 12.9 + Math.floor(q.p[2] * 90 * k) * 78.2) * 43758.5);

// A generic painter from a few named colours; species add their own marks on top.
function base(C) {
  return (part, q) => {
    switch (part) {
      case 'body': return mix(C.belly, C.back, ss(-0.25, 0.35, q.up));
      case 'neck': return mix(C.throat || C.neck || C.belly, C.neck || C.back, ss(-0.4, 0.4, q.up));
      case 'head': return C.head || C.back;
      case 'crest': case 'ear': return C.head || C.back;
      case 'eye': return mix('#050505', C.iris || '#2a1a10', ss(0.35, 0.55, q.c));
      case 'bill': return C.bill;
      case 'wingU': return q.hand ? C.prim || C.wing : mix(C.wing, C.second || C.wing, ss(0.5, 0.7, q.v));
      case 'wingL': return q.hand ? C.primU || C.prim || C.under : mix(C.under, C.secondU || C.under, ss(0.5, 0.7, q.v));
      case 'tailU': return C.tail || C.back;
      case 'tailL': return C.tailU || C.tail || C.belly;
      case 'leg': return q.t < (C.featherT ?? 0) ? C.belly : (q.toe && C.toe) || C.leg;
      default: return '#888888';
    }
  };
}
export function painter(C, extra) { const b = base(C); return (part, q) => (extra && extra(part, q, C, b)) ?? b(part, q); }

