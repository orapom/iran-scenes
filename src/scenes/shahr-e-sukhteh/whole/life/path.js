// Going to and fro along a line: P = { p: [[x, z]...], s: metres gone, side: metres to the right of the line, v: m/s }; sets x, z and rot of `a`.
export function along(a, dt) {
  const P = a.path; P.len ??= P.p.slice(1).reduce((t, b, i) => t + Math.hypot(b[0] - P.p[i][0], b[1] - P.p[i][1]), 0); const T = P.len * 2; P.s = (P.s + P.v * dt) % T;
  const back = P.s > P.len; let d = back ? T - P.s : P.s, i = 1; for (; i < P.p.length - 1; i++) { const l = Math.hypot(P.p[i][0] - P.p[i - 1][0], P.p[i][1] - P.p[i - 1][1]); if (d < l) break; d -= l; }
  const A = P.p[i - 1], B = P.p[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l; a.x = A[0] + ux * d - uz * P.side; a.z = A[1] + uz * d + ux * P.side;
  const e = ((Math.atan2(ux, uz) + (back ? Math.PI : 0) - a.rot + 9.4248 + 6.2832) % 6.2832) - 3.1416; a.rot += e * Math.min(1, dt * 2.5);
}
