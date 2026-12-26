// The pointed arch of Qajar Shiraz as the Nasir al-Mulk Mosque builds it (r13, r14, r23, r27): a "four-centred"
// (tize-dar) head: tight round shoulders rising straight up from the jambs, then long, almost straight flanks meeting
// in a sharp point. Drawn here as a shoulder circle (radius K x half-span) and a tangent flank with a slight
// outward bulge. Pure maths (no three.js): used by the sculta generator (node), the shared shapes (arch.js) and the
// window glass pictures (tex/window.js), so the glass, the openings and the recesses keep one outline.
// (A helper, not a part: no meta, no build.)

export const K = 0.66;
const BULGE = 0.075;

// the intrados of an arch of span w centred on u = 0, springing at `spring`, apex at `crown`: points from the left
// springing over the apex to the right springing (n per side, the apex once)
export function headPts(w, spring, crown, n = 14) {
  const hw = w / 2, h = Math.max(crown - spring, 0.35 * hw), r = Math.min(K * hw, h * 0.9), cx = -hw + r;
  const dx = -cx, d = Math.hypot(dx, h), phi = Math.atan2(h, dx), tT = phi + Math.acos(Math.min(1, r / d));
  const Tx = cx + r * Math.cos(tT), Ty = r * Math.sin(tT);
  // the shoulder takes points in proportion to its length against the flank's
  const la = r * (Math.PI - tT), lf = Math.hypot(Tx, h - Ty), na = Math.max(3, Math.round(n * la / (la + lf))), nf = Math.max(2, n - na);
  const left = [];
  for (let i = 0; i < na; i++) { const t = Math.PI - (Math.PI - tT) * i / na; left.push([cx + r * Math.cos(t), spring + r * Math.sin(t)]); }
  const nx = -(h - Ty) / lf, ny = Tx / lf;   // the flank's outward normal (up-left; Tx < 0)
  for (let i = 0; i < nf; i++) {
    const t = i / nf, b = BULGE * lf * Math.sin(Math.PI * t) * (1 - t * 0.3);
    left.push([Tx + (0 - Tx) * t - nx * b, spring + Ty + (h - Ty) * t - ny * b]);
  }
  const right = left.slice().reverse().map(([u, y]) => [-u, y]);
  return [...left, [0, spring + h], ...right];
}

// the closed opening: from the left foot (y0) up the jamb, over the head, down to the right foot
export function openingPts(w, spring, crown, y0 = 0, n = 14) {
  return [[-w / 2, y0], ...headPts(w, spring, crown, n), [w / 2, y0]];
}

// the height of the intrados at u (|u| <= w/2)
export function headY(u, w, spring, crown) {
  const p = headPts(w, spring, crown, 24), a = Math.abs(u), L = p.slice(0, 25);   // the left half, u from -w/2 to 0
  for (let i = 1; i < L.length; i++) {
    const [u0, y0] = L[i - 1], [u1, y1] = L[i];
    if (-a >= u0 && -a <= u1) return u1 === u0 ? Math.max(y0, y1) : y0 + (y1 - y0) * (-a - u0) / (u1 - u0);
  }
  return a > w / 2 ? spring : crown;
}
export function archPts(w, spring, crown, y0 = 0, n = 12) { return openingPts(w, spring, crown, y0, n); }
// a flat segmental head instead (the vestibule's inner arch, r32; the doors in the niches, r35)
export function segPts(w, spring, crown, y0 = 0, n = 12) { const h = crown - spring, r = (w * w / 4 + h * h) / (2 * h), a = Math.asin(w / 2 / r); return [[-w / 2, y0], ...Array.from({ length: 2 * n + 1 }, (_, i) => { const t = a * (i / n - 1); return [r * Math.sin(t), crown - r + r * Math.cos(t)]; }), [w / 2, y0]]; }
