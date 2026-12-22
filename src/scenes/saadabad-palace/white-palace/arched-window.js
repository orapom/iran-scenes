// The three great arched windows over the porch: stone reveals (walls.js), a timber frame of two stout uprights and a
// transom at the springing, the arch's head divided by the same uprights, curtains behind; a moulded archivolt of three
// steps round each, its feet on the fluted caps of the piers, and the ribbed band and sill below (white-palace-117, 167).
import { Soup, wallAt } from './geo.js';
import { materials } from './stone.js';
import { placed, XC, ZC, ARCHES, ARCH_SILL, SPRING, BOX, PIERS } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-arched-window', name: { fa: 'پنجره‌های قوس‌دار کاخ سفید', en: 'White Palace: arched windows' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 0.7, d: 15.4, h: 7.7 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace (106, 117, 167, 206)'], budget: { tris: 12000 },
};

export function build() {
  const M = materials(), g = placed('white-palace-arched-window'), F = new Soup(), G = new Soup(), T = new Soup(), N = 40; F.ao = 0.85; G.ao = 0.75;
  for (const A of ARCHES) {
    const at = wallAt([XC, A.c], [1, 0]), r = A.r, d0 = -0.42, d1 = -0.3, fr = 0.1, m = r * 0.47, mw = 0.15;
    const topAt = (u, q) => SPRING + Math.sqrt(Math.max(0, q * q - u * u));
    const arc = (R0, R1, da, db, a0 = 0, a1 = Math.PI, S = F) => { for (let i = 0; i < N; i++) { const p = a0 + ((a1 - a0) * i) / N, q = a0 + ((a1 - a0) * (i + 1)) / N, P = (R, t, d) => at(R * Math.cos(t), SPRING + R * Math.sin(t), d), uv = (R, t) => [t * 2, R];
      S.quad(P(R0, p, db), P(R1, p, db), P(R1, q, db), P(R0, q, db), [uv(R0, p), uv(R1, p), uv(R1, q), uv(R0, q)]); S.quad(P(R0, p, da), P(R0, p, db), P(R0, q, db), P(R0, q, da)); S.quad(P(R1, p, db), P(R1, p, da), P(R1, q, da), P(R1, q, db)); } };
    // the glass with its curtains: a fan over the springing, a rectangle below
    G.pane(at, -r, r, ARCH_SILL, SPRING, -0.4);
    for (let i = 0; i < N; i++) { const p = (Math.PI * i) / N, q = (Math.PI * (i + 1)) / N; G.tri(at(0, SPRING, -0.4), at(r * Math.cos(p), SPRING + r * Math.sin(p), -0.4), at(r * Math.cos(q), SPRING + r * Math.sin(q), -0.4), [0, SPRING], [r * Math.cos(p), SPRING + r * Math.sin(p)], [r * Math.cos(q), SPRING + r * Math.sin(q)]); }
    arc(r - fr, r, d0, d1); for (const k of [-1, 1]) F.slab(at, Math.min(k * r, k * (r - fr)), Math.max(k * r, k * (r - fr)), ARCH_SILL, SPRING, d0, d1);
    F.slab(at, -r + fr, r - fr, ARCH_SILL, ARCH_SILL + 0.12, d0, d1);
    F.slab(at, -r + fr, r - fr, SPRING - 0.2, SPRING - 0.02, d0, d1 + 0.05); F.slab(at, -r + fr, r - fr, SPRING - 0.02, SPRING + 0.03, d0, d1 + 0.09);
    for (const k of [-1, 1]) {
      F.slab(at, k * m - mw / 2, k * m + mw / 2, ARCH_SILL + 0.12, SPRING - 0.2, d0, d1 + 0.05); F.slab(at, k * m - mw / 2 + 0.01, k * m + mw / 2 - 0.01, SPRING + 0.03, topAt(m, r - fr) + 0.02, d0, d1 + 0.05);
      const a = Math.min(k * (m + mw / 2), k * (r - fr)), b = Math.max(k * (m + mw / 2), k * (r - fr)); F.slab(at, a, a + 0.05, ARCH_SILL + 0.12, SPRING - 0.2, d0, d1 - 0.03); F.slab(at, b - 0.05, b, ARCH_SILL + 0.12, SPRING - 0.2, d0, d1 - 0.03);
    }
    for (const u of [-m + mw / 2, m - mw / 2 - 0.055]) { F.slab(at, u, u + 0.055, ARCH_SILL + 0.12, SPRING - 0.2, d0, d1 - 0.03); F.slab(at, u, u + 0.055, SPRING + 0.03, topAt(u, r - fr), d0, d1 - 0.03); }
    // the archivolt: three stepped rings
    for (const [a, b, d] of [[0.02, 0.17, 0.06], [0.17, 0.31, 0.11], [0.31, 0.44, 0.16]]) arc(r + a, r + b, 0, d, 0, Math.PI, T);
    // the ribbed band under the sill, and the sill
    const n = Math.round((r * 2) / 0.145); for (let i = 0; i < n; i++) { const u = -r + (i + 0.5) * ((2 * r) / n), q = r / n * 0.62; T.slab(at, u - q, u + q, BOX, ARCH_SILL - 0.13, -0.01, 0.055); T.slab(at, u - q * 0.55, u + q * 0.55, BOX, ARCH_SILL - 0.13, 0.055, 0.075); }
    T.slab(at, -r - 0.03, r + 0.03, ARCH_SILL - 0.13, ARCH_SILL - 0.02, -0.42, 0.13);
  }
  // the fluted caps between the arches, on the piers' pilaster faces, and those faces themselves above the porch
  for (const [a, b] of PIERS) {
    const at = wallAt([XC, ZC + (a + b) / 2], [1, 0]), h = (b - a) / 2; /* the pier's face runs on up as a raised pilaster with a slip each side (117, 167) */ T.slab(at, -h - 0.1, h + 0.1, BOX, SPRING - 0.3, -0.01, 0.06); T.slab(at, -h, h, BOX, SPRING - 0.38, 0.06, 0.15); T.slab(at, -h, h, SPRING - 0.38, SPRING, 0, 0.12); T.slab(at, -h, h, SPRING + 0.0, SPRING + 0.09, 0, 0.21);
    for (let i = 0; i < 6; i++) { const u = -h + 0.1 + (i * (2 * h - 0.2)) / 5; T.slab(at, u - 0.05, u + 0.05, SPRING - 0.34, SPRING, 0.12, 0.185); }
  }
  g.add(F.mesh(M.paint, 'wp-arch-frames'), G.mesh(M.glass, 'wp-arch-glass', false), T.mesh(M.trim, 'wp-archivolts')); return g;
}
