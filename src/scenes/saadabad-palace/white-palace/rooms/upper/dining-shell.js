// The state dining hall's walls (white-palace-036, 114, 124, 162, 177, 225; the video's stills): pale sage panelling with gilt lines from the dado to a frieze of
// long and short fields (a round one over the great landscape), a pair of narrow strips on every pier between the windows, tall mirrors in the two west corners, the
// opening to the upper hall and the two closed doors of the south wall in broad gilt frames, a very deep white relief cornice, sprays on the
// ceiling and three ornaments over the lamps, the middle one several metres wide, a star parquet of honey-coloured wood.
import { Room } from '../soup.js';
import { DIN as R, DOORS_UP } from '../plan.js';
import { sides, shift, wall, free, cornice, cove, ceiling, floorPane } from '../room-shell.js';
import { cellUV } from '../relief.js';
import { roomEnv, roomMaterials } from '../light.js';

export const meta = {
  id: 'saadabad-palace/white-palace-dining-walls', name: { fa: 'دیوار، درها و گچ‌بری سفره‌خانهٔ رسمی', en: 'White Palace: walls, doors and cornice of the state dining hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 24.3, d: 12.1, h: 7.15 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (036, 114, 124, 162, 177, 225)'], budget: { tris: 22000 },
};
export const SAGE = 0xaeb392, PALE = 0xb9bd9f, GOLD = 0xd9a63f, CX = (R.x0 + R.x1) / 2, ART = { west: { w: 5.3, h: 3.85, y: 1.15 }, south: { w: 2.85, h: 3.85, y: 1.15, x: [1.2, 9.2] } };
export const PIERS_N = R.winN.slice(1).map((x, i) => (x + R.winN[i]) / 2), PIERS_E = R.winE.slice(1).map((z, i) => (z + R.winE[i]) / 2);
export const MIRROR = { w: 1.9, y0: 0.2, y1: 4.75, c: [R.z0 + 1.2, R.z1 - 1.2] };
export function shell(M) {
  const s = new Room(), l = new Room(), f = new Room(), p = new Room(), o = new Room(), g = new Room(), W = sides(R), T = R.top, F = R.frieze, D = DOORS_UP.dining;
  const rect = (at, u0, u1, v0, v1, w = 0.03, d0 = 0, d1 = 0.022, hex = GOLD) => { l.paint(hex); l.slab(at, u0, u1, v0, v0 + w, d0, d1); l.slab(at, u0, u1, v1 - w, v1, d0, d1); l.slab(at, u0, u0 + w, v0 + w, v1 - w, d0, d1); l.slab(at, u1 - w, u1, v0 + w, v1 - w, d0, d1); };
  const panel = (at, u0, u1, v0, v1, w = 0.03) => { if (u1 - u0 < 0.12 || v1 - v0 < 0.12) return; s.paint(PALE); s.pane(at, u0, u1, v0, v1, 0.004); rect(at, u0, u1, v0, v1, w); };
  const door = { a: { c: R.side.c, w: R.side.w, h: R.side.h }, b: { c: R.east.c, w: R.east.w, h: R.east.h } }, hole = (sd, q) => ({ u0: sd.U(q.c) - q.w / 2, u1: sd.U(q.c) + q.w / 2, h: q.h }), HS = [hole(W.S, D), hole(W.S, door.a), hole(W.S, door.b)], holes = { N: [], E: [], W: [], S: HS };
  const winds = { N: R.winN.map((x) => W.N.U(x)), E: R.winE.map((z) => W.E.U(z)), S: [], W: MIRROR.c.map((z) => W.W.U(z)) };
  for (const k of 'NSWE') { const sd = W[k], at = sd.at; wall(s, SAGE, sd, 0, T + 0.04, holes[k]); s.paint(SAGE);
    // the frieze: rail, long fields and short ones between them, a line under the cornice
    l.paint(GOLD); l.slab(at, -sd.h, sd.h, F - 0.09, F - 0.05, 0, 0.05); l.slab(at, -sd.h, sd.h, F - 0.04, F, 0, 0.075); l.slab(at, -sd.h, sd.h, T - 0.05, T, 0, 0.04); s.slab(at, -sd.h, sd.h, F - 0.13, F - 0.09, 0, 0.03);
    // the dado between the openings: skirting, fields, rail
    for (const [a, b] of free(sd, holes[k], 0.24)) { s.paint(PALE); s.slab(at, a, b, 0, 0.16, 0, 0.035); s.slab(at, a, b, 0.9, 0.95, 0, 0.04); l.paint(GOLD); l.slab(at, a, b, 0.95, 0.975, 0, 0.045); const n = Math.max(1, Math.round((b - a) / 1.5)), q = (b - a) / n; for (let i = 0; i < n; i++) panel(at, a + i * q + 0.09, a + (i + 1) * q - 0.09, 0.27, 0.8, 0.022); } }
  const fr = (k, a, b) => panel(W[k].at, a, b, F + 0.14, T - 0.15, 0.034), run = (k, cuts) => { for (let i = 0; i < cuts.length - 1; i++) { fr(k, cuts[i] + 0.2, cuts[i + 1] - 0.2); if (i) fr(k, cuts[i] - 0.12, cuts[i] + 0.12); } };
  run('N', [-W.N.h, ...PIERS_N.map(W.N.U), W.N.h]); run('E', [-W.E.h, ...PIERS_E.map(W.E.U), W.E.h]); run('S', [-W.S.h, ...[R.east.c + 1.5, R.east.c - 1.5, ART.south.x[1] + 1.85, ART.south.x[1] - 1.85, CX - 0.05, R.side.c - 1.02, ART.south.x[0] - 1.8, -4.45].map(W.S.U).sort((a, b) => a - b), W.S.h]);
  { const at = W.W.at, c = W.W.U(R.axis), a = 2.65; for (const e of [-1, 1]) { const q = c + e * a, r = [q, q + e * 0.18, q + e * 0.38, e > 0 ? W.W.h : -W.W.h]; fr('W', Math.min(c + e * 0.48, q), Math.max(c + e * 0.48, q)); fr('W', Math.min(r[1], r[2] + e * 0.1), Math.max(r[1], r[2] + e * 0.1)); fr('W', Math.min(r[2] + e * 0.28, r[3] - e * 0.15), Math.max(r[2] + e * 0.28, r[3] - e * 0.15)); } l.paint(GOLD); const ym = (F + T) / 2, P = (t, r, d) => at(c + Math.cos(t) * r, ym + Math.sin(t) * r, d); for (let i = 0; i < 36; i++) { const t0 = (i / 36) * 6.2832, t1 = ((i + 1) / 36) * 6.2832; l.quad(P(t0, 0.31, 0.024), P(t0, 0.35, 0.024), P(t1, 0.35, 0.024), P(t1, 0.31, 0.024)); } }
  // the piers of the window walls: two narrow strips from the dado to the frieze; a gilt rosette on the rail above each
  for (const [k, P] of [['N', PIERS_N], ['E', PIERS_E]]) for (const q of P) { const u = W[k].U(q); panel(W[k].at, u - 0.27, u - 0.04, 1.08, F - 0.2, 0.02); panel(W[k].at, u + 0.04, u + 0.27, 1.08, F - 0.2, 0.02); }
  // the west wall: strips each side of the great landscape's frame, the corner mirrors in panes, gilt-edged
  { const at = W.W.at, c = W.W.U(R.axis); rect(at, c - ART.west.w / 2 - 0.1, c + ART.west.w / 2 + 0.1, ART.west.y - 0.1, F - 0.14, 0.035); for (const e of [-1, 1]) for (const q of [2.88, 3.13, 3.38]) panel(at, c + e * q - 0.1, c + e * q + 0.1, 1.08, F - 0.2, 0.018);
    for (const z of MIRROR.c) { const u = W.W.U(z), a = MIRROR.w / 2; g.paint(0xffffff).pane(at, u - a, u + a, MIRROR.y0, MIRROR.y1, 0.03); rect(at, u - a - 0.05, u + a + 0.05, MIRROR.y0 - 0.05, MIRROR.y1 + 0.05, 0.05, 0, 0.07); l.paint(0x8c8f7c); for (const v of [1.4, 2.6, 3.75]) l.slab(at, u - a, u + a, v, v + 0.004, 0.03, 0.032); l.slab(at, u - 0.002, u + 0.002, MIRROR.y0, MIRROR.y1, 0.03, 0.032); } }
  // the south wall: fields left and right of the landscapes and doors
  { const at = W.S.at, U = W.S.U, fld = (x0, x1, v0 = 1.08, v1 = F - 0.2) => { const a = U(x1), b = U(x0); panel(at, a, b, v0, v1, 0.028); }; const [p0, p1] = ART.south.x, h = ART.south.w / 2; for (const c of [p0, p1]) { rect(at, U(c) - h - 0.08, U(c) + h + 0.08, ART.south.y - 0.08, F - 0.14, 0.03); }
    fld(R.x0 + 0.2, -4.5); fld(-1.0 + 0.05, p0 - h - 0.17); fld(p0 + h + 0.13, R.side.c - 1.2); fld(R.side.c + 1.2, R.side.c + 1.42); fld(5.5, 7.1); fld(7.28, p1 - h - 0.17); fld(p1 + h + 0.17, 10.95); fld(11.13, R.east.c - 1.2); fld(R.east.c + 1.2, R.x1 - 0.2); fld(D.c - 1.4, D.c + 1.4, D.h + 0.5); for (const d of [R.side, R.east]) fld(d.c - 0.95, d.c + 0.95, d.h + 0.45);
    // frames: a broad gilt moulding round every opening; the doors' reveals and leaves
    for (const [q, deep] of [[D, 0], [R.side, 0.34], [R.east, 0.34]]) { const u = U(q.c), a = q.w / 2, A = shift(at, u); for (const [i, w, d, c] of [[0, 0.06, 0.06, 0xb8862f], [0.06, 0.08, 0.1, GOLD], [0.14, 0.05, 0.05, 0xc8983a]]) { l.paint(c); for (const e of [-1, 1]) l.slab(A, Math.min(e * (a + i), e * (a + i + w)), Math.max(e * (a + i), e * (a + i + w)), 0, q.h + i + w, 0, d); l.slab(A, -a - i, a + i, q.h + i, q.h + i + w, 0, d); }
      if (deep) { s.paint(PALE); s.ao = 0.8; for (const e of [-1, 1]) s.quad(A(e * a, 0, e > 0 ? 0 : -deep), A(e * a, 0, e > 0 ? -deep : 0), A(e * a, q.h, e > 0 ? -deep : 0), A(e * a, q.h, e > 0 ? 0 : -deep)); s.quad(A(-a, q.h, -deep), A(a, q.h, -deep), A(a, q.h, 0), A(-a, q.h, 0)); s.ao = 0.94; s.pane(A, -a, a, 0, q.h, -deep); s.ao = 1; const B2 = (u2, v, d) => A(u2, v, d - deep); for (const e of [-1, 1]) for (const [v0, v1] of [[0.2, 0.9], [1.05, 2.55], [2.7, q.h - 0.12]]) panel(B2, Math.min(e * 0.08, e * (a - 0.1)), Math.max(e * 0.08, e * (a - 0.1)), v0, v1, 0.026); s.paint(0x6f745c).slab(B2, -0.004, 0.004, 0, q.h, 0, 0.006); l.paint(GOLD); l.slab(B2, 0.03, 0.055, 1.0, 1.16, 0, 0.012); l.slab(B2, 0.03, 0.15, 1.08, 1.1, 0.03, 0.045);
        f.paint(0x7c5230); const c = [A(a, 0, 0), A(-a, 0, 0), A(-a, 0, -deep), A(a, 0, -deep)]; f.quad(...c, c.map((v) => [v[0], v[2]]), [0, 1, 0]); }
      else { const t = D.b - D.a; f.paint(0x744621); { const c = [A(a, 0, 0), A(-a, 0, 0), A(-a, 0, -t / 2), A(a, 0, -t / 2)]; f.quad(...c, c.map((v) => [v[0], v[2]]), [0, 1, 0]); } s.paint(0xb9bda0); s.ao = 0.85; s.quad(A(-a, q.h, -t / 2), A(a, q.h, -t / 2), A(a, q.h, 0), A(-a, q.h, 0)); for (const e of [-1, 1]) s.quad(A(e * a, 0, e > 0 ? 0 : -t / 2), A(e * a, 0, e > 0 ? -t / 2 : 0), A(e * a, q.h, e > 0 ? -t / 2 : 0), A(e * a, q.h, e > 0 ? 0 : -t / 2)); s.ao = 1; for (const e of [-1, 1]) { const J = (u2, v, d) => A(e * (a - d), v, -t / 4 + u2 * -e); for (const [v0, v1] of [[0.2, 0.95], [1.1, q.h - 0.15]]) panel(J, -0.11, 0.11, v0, v1, 0.02); } } } }
  // the cornice: beads and leaves, the great cove, a flat band with scrolls, an outer rope of leaves
  const C = 0xe3dcc8; cornice(p, R, [['egg', 0.42, [[0.03, T - 0.02], [0.1, T + 0.09], [0.2, T + 0.15]], C], ['cove', 1.25, cove(0.2, T + 0.15, 0.95, R.ceil - 0.17), C], ['egg', 0.36, [[0.95, R.ceil - 0.17], [1.05, R.ceil - 0.12]], C], ['band', 0.9, [[1.05, R.ceil - 0.12], [1.5, R.ceil - 0.05]], C], ['egg', 0.3, [[1.5, R.ceil - 0.05], [1.62, R.ceil]], C]]);
  const L = R.lamps, z = R.axis; ceiling(s, o, R, 1.6, 0xddd3ba, { corner: 2.0, rose: [[L[0], z, 1.15, 1.55], [L[2], z, 1.15, 1.55], [L[1], z, 1.7, 1.7]], rhex: C });
  { const y = R.ceil - 0.02, N = [0, -1, 0], q = (u0, z0, u1, z1, uv) => { const P = [[u0, y, z0], [u1, y, z0], [u1, y, z1], [u0, y, z1]], fl = (u1 - u0) * (z1 - z0) < 0; if (fl) { P.reverse(); uv = [...uv].reverse(); } o.quad(...P, uv, N); }; o.paint(C);
    // the middle ornament: four corner sprays back to back, their arms along the axes, and four rosettes in the angles
    for (const a of [-1, 1]) for (const b of [-1, 1]) { q(L[1] + a * 0.15, z + b * 0.1, L[1] + a * 3.75, z + b * 2.5, cellUV('corner')); const e = 0.85; q(L[1] + a * 1.9 - e, z + b * 1.35 - e * 0.8, L[1] + a * 1.9 + e, z + b * 1.35 + e * 0.8, cellUV('rosette')); }
    // under them a stepped plate of close-set leaves and flowers, as its outline runs in 162
    for (let i = -8; i <= 8; i++) for (let j = -5; j <= 5; j++) { const e = 0.44, X = i * e, Zz = j * e; if ((Math.abs(X) / 3.65) ** 1.25 + (Math.abs(Zz) / 2.45) ** 1.25 > 1) continue; const uv = cellUV(['floret', 'blossom', 'cove', 'shell'][(i * i + 2 * j * j + (i * j & 1)) % 4]), P = [[L[1] + X - e / 2, y + 0.008, z + Zz - e / 2], [L[1] + X + e / 2, y + 0.008, z + Zz - e / 2], [L[1] + X + e / 2, y + 0.008, z + Zz + e / 2], [L[1] + X - e / 2, y + 0.008, z + Zz + e / 2]]; o.quad(...P, uv, N); }
    // sprays that lie on the ceiling against the cornice, along the walls
    for (const x of [L[0] + 4.05, L[1] + 4.05]) for (const b of [-1, 1]) { const zz = b < 0 ? R.z0 + 1.55 : R.z1 - 1.55; for (const a of [-1, 1]) q(x, zz, x + a * 1.5, zz - b * 0.95, cellUV('corner')); } }
  floorPane(f, R, 0x744621);
  return [s.mesh(M.paint, 'dining-panelling'), l.mesh(M.gilt, 'dining-gilding'), f.mesh(M.star, 'dining-floor'), p.mesh(M.whiteplaster, 'dining-cornice'), o.mesh(M.whiteplaster, 'dining-sprays'), g.mesh(M.hallmirror || M.mirror, 'dining-mirrors')];
}
// a mirror that shows this room: the ray from the eye goes on to the box's walls; there the windows with their curtains, the carpet, the lamps
const list = (a) => a.map((v) => v.toFixed(2)).join(', ');
export const MIRROR_GLSL = `vec3 r0 = reflect(normalize(vP - uEye), N), t0 = (mix(uB0, uB1, step(vec3(0.0), r0)) - vP) / (r0 + vec3(1e-5)); float tm0 = max(min(t0.x, min(t0.y, t0.z)), 0.0); vec3 h0 = vP + r0 * tm0;
  float wn[${R.winN.length}] = float[](${list(R.winN)}); float we[${R.winE.length}] = float[](${list(R.winE)}); vec3 S0 = vec3(0.20, 0.205, 0.14), q0 = S0 * (0.8 + 0.4 * h0.y / 7.0); float du = 9.0;
  if (h0.y > uB1.y - 0.02) q0 = vec3(0.34, 0.31, 0.25); else if (h0.y < uB0.y + 0.02) q0 = (h0.x > ${R.carpet.x0.toFixed(2)} && h0.x < ${R.carpet.x1.toFixed(2)} && h0.z > ${R.carpet.z0.toFixed(2)} && h0.z < ${R.carpet.z1.toFixed(2)}) ? vec3(0.030, 0.016, 0.022) : vec3(0.10, 0.055, 0.025);
  else { if (h0.z < uB0.z + 0.02) { for (int i = 0; i < ${R.winN.length}; i++) du = min(du, abs(h0.x - wn[i])); } else if (h0.x > uB1.x - 0.02) { for (int i = 0; i < ${R.winE.length}; i++) du = min(du, abs(h0.z - we[i])); }
    if (h0.y > ${R.top.toFixed(2)}) q0 = vec3(0.36, 0.33, 0.27); else if (h0.y > 5.0) q0 *= 1.05; else if (du < 1.2) { float op = 0.12 + 0.62 * pow(clamp(1.0 - (h0.y - 1.3) / 3.8, 0.0, 1.0), 0.6), hd = 3.75 + 1.1 * smoothstep(0.0, 1.0, du) - 1.6 * smoothstep(0.8, 1.2, du), sw = step(hd, h0.y); q0 = (sw < 0.5 && du < op) ? uSky * (0.03 + 0.85 * uDay) : vec3(0.27, 0.165, 0.105) * (0.65 + 0.5 * sin(du * 34.0) * (1.0 - sw) + 0.25 * sw); } }
  for (int i = 0; i < 3; i++) { vec3 lp = uL[i].xyz + vec3(0.0, 0.25, 0.0), v0 = lp - vP; float al = dot(v0, r0); if (al > 0.0 && al < tm0) { vec3 e0 = (vP + r0 * al - lp) * vec3(1.0, 0.72, 1.0); float k0 = length(e0) + 0.35 * e0.y; q0 += uLamp * (1.0 - smoothstep(0.35, 1.0, k0)) * (0.55 + 0.8 * step(0.8, h11(floor((vP.zy + r0.zy * al) * 26.0)))); } }
  c *= 0.0; glow = q0 * 0.86 + vec3(0.006, 0.008, 0.007); ks = 0.0;`;
export function build() { const M = roomMaterials(roomEnv({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], lamps: R.lamps.map((x) => [x, 3.6, R.axis, 14]), ambK: 0.4 })); for (const k of ['star', 'whiteplaster']) M[k] ??= M.paint; const [a, ...b] = shell(M); a.add(...b); return a; }
