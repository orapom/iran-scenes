// The monumental gates: a tall grey-marble block between two minarets, three pointed arches on white columns with black and
// white voussoirs, a carved white panel framed in green, three triple windows, a cornice of hanging niches, a white frame
// that ends in scrolls, and a crested parapet (gates-01 ... 10, 21-24, 27). The same design serves the King Fahd, King
// Abdulaziz, Umrah and al-Fath gates, and nearly twice as large the King Abdullah gate. The arches are open: a porch with gilded
// doors folded back and chandeliers leads into the halls. The gates' names and texts are left off (plain panels).
import { Group } from 'three';
import { Kit, onWall, arch, voussoirs } from './kit.js';
import { gateMaterials, hookNight } from './materials.js';
import { C, crest, niche, lantern } from './facade-old.js';

export const meta = {
  id: 'masjid-al-haram/gate-block', name: { fa: 'سردر بزرگ', en: 'Monumental gate' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 26, d: 14, h: 36 }, sources: ['places/masjid-al-haram/notes/gates.md#gates'], budget: { tris: 12000 },
};
// half width, front, back (m from the minarets' line), height; arches: pitch, width, spring, apex; panel half width and top;
// windows' foot; bands; k: how large the ornament is against the old gates'
export const OLD_GATE = { hw: 13, F: 6, B: -6, H: 32, p: 5.5, w: 4.2, sp: 9.7, ap: 13.2, pw: 8.6, pt: 25.4, wy: 16.2, bands: [[2.2, 3.5], [15.2, 17.1]], k: 1 };
export const NEW_GATE = { hw: 18.5, F: 12.5, B: -4, H: 54, p: 10.4, w: 8, sp: 20.4, ap: 27.4, pw: 16.2, pt: 47, wy: 34, bands: [[3, 4.6], [28.8, 30.4]], k: 1.75 };

export function gateBlock(kit, q) {
  const { hw, F, B, H, p, w, sp, ap, pw, pt, wy, k } = q, P = F - 0.8 * k, holes = [-1, 0, 1].map((i) => arch(w, 0, sp, ap, 10, 0).map(([a, b]) => [a + i * p, Math.max(0.001, b)]));
  // stone: the front round the panel, the sides, the roof
  kit.box('stone', -hw, -pw, 0, H, F - 1, F, '#fff', 'bdt'); kit.box('stone', pw, hw, 0, H, F - 1, F, '#fff', 'bdt'); kit.box('stone', -pw, pw, pt, H, F - 1.5 * k, F, '#fff', 'blrt');
  for (const s of [-1, 1]) kit.box('stone', s < 0 ? -hw : hw - 1.2, s < 0 ? -hw + 1.2 : hw, 0, H, B, F - 1, '#fff', 'fdt');
  kit.box('trim', -hw, hw, H - 0.3, H, B, F, C.white, 'fd'); kit.box('stone', -hw + 1.2, hw - 1.2, ap + 1.2 * k, H - 0.3, B, B + 0.6, '#fff', 'td');
  for (const s of [-1, 1]) kit.quad('trim', [s * pw, 0, s < 0 ? F : P - 0.1], [s * pw, 0, s < 0 ? P - 0.1 : F], [s * pw, pt, s < 0 ? P - 0.1 : F], [s * pw, pt, s < 0 ? F : P - 0.1], C.white);
  // the black plinth, broken at the arches
  for (const s of [-1, 1]) kit.box('trim', s < 0 ? -hw : pw - 0.02, s < 0 ? -pw + 0.02 : hw, 0, 1.2, F, F + 0.25, C.black, 'bd');
  for (const [y0, y1] of q.bands) for (const s of [-1, 1]) { const a = s < 0 ? -hw : pw, b = s < 0 ? -pw : hw; kit.quad('band', [a, y0, F + 0.12], [b, y0, F + 0.12], [b, y1, F + 0.12], [a, y1, F + 0.12], '#fff', [[a, 0], [b, 0], [b, 1], [a, 1]]); kit.box('trim', a, b, y1, y1 + 0.14, F, F + 0.2, C.white, 'b'); kit.box('trim', a, b, y0 - 0.14, y0, F, F + 0.2, C.white, 'b'); }
  // the panel: a wall 0.7 thick with the three arches cut through it, and their rings, columns and frame
  const step = [[-pw, 0]]; for (const h of holes) step.push(...h); step.push([pw, 0], [pw, pt], [-pw, pt]);
  kit.plate('lattice', step, P, '#fff', [], 0.7 * k);
  for (let i = -1; i <= 1; i++) voussoirs(kit, 'trim', w, sp, ap, 0.55 * k, P - 0.3, 0.55, [C.white, '#5c5f63'], 13, i * p, null);
  const fy = ap + 1.55 * k, g = 0.17 * k, fr = (x0, x1, y0, y1, c, d) => kit.box('trim', x0, x1, y0, y1, P, P + d, c, 'b');
  for (const s of [-1, 1]) fr(s < 0 ? -pw + 0.3 : pw - 0.3 - g, s < 0 ? -pw + 0.3 + g : pw - 0.3, sp - 1.5, fy, C.green, 0.12);
  fr(-pw + 0.3, pw - 0.3, fy, fy + g, C.green, 0.12); fr(-pw, pw, fy + g, fy + 2.4 * g, C.white, 0.22);
  for (let i = -1; i <= 1; i++) kit.turn('gilt', [[0.001, 0], [0.42 * k, 0.05], [0.3 * k, 0.16 * k], [0.001, 0.22 * k]], 12, { flat: false, col: C.gilt }), moveLast(kit, 'gilt', i * p, ap + 1.05 * k, P);
  for (let i = 0; i < 4; i++) {   // columns: at the jambs and between the arches
    const x = (i - 1.5) * p, r = 0.36 * k * (i % 3 ? 1 : 0.8), z = P - 0.35 * k, x1 = i === 0 ? x + 0.2 * k : i === 3 ? x - 0.2 * k : x;
    kit.turn('trim', [[r * 1.7, 0], [r * 1.7, 0.7 * k], [r * 1.35, 0.95 * k], [r, 1.15 * k], [r * 0.88, sp - 1.9 * k], [r * 1.2, sp - 1.8 * k], [r * 1.05, sp - 1.6 * k], [r * 1.7, sp - 0.8 * k]], 12, { cx: x1, cz: z, col: C.white, flat: false });
    kit.box('trim', x1 - r * 1.8, x1 + r * 1.8, sp - 0.8 * k, sp, P - 0.75 * k, P + 0.06, C.white, '');
    for (const s of [-1, 1]) kit.box('trim', x1 - 0.2, x1 + 0.2, sp - 0.1, sp + 0.1, P + 0.05, P + 0.1, C.gilt, 'bd'); }
  // three triple windows
  for (let i = -1; i <= 1; i++) {
    const cx = i * p * 0.98, W = 1.72 * k, y = wy;
    kit.box('trim', cx - W, cx + W, y - 0.4 * k, y + 4 * k, P, P + 0.12 * k, C.white, 'b');
    for (const s of [-1, 1]) kit.box('trim', cx + s * W - 0.12 * k, cx + s * W + 0.12 * k, y - 0.4 * k, y + 4.1 * k, P, P + 0.4 * k, C.white, 'b');
    kit.box('trim', cx - W - 0.1 * k, cx + W + 0.1 * k, y + 3.9 * k, y + 4.25 * k, P, P + 0.45 * k, C.white, 'b'); kit.box('trim', cx - W - 0.1 * k, cx + W + 0.1 * k, y - 0.5 * k, y - 0.2 * k, P, P + 0.45 * k, C.white, 'b');
    for (let j = -1; j <= 1; j++) { const x = cx + j * 1.05 * k, a = 0.82 * k, up = j ? 0 : 0.45 * k; kit.plate('grille', arch(a, y, y + 2.1 * k + up, y + 2.85 * k + up, 5).map(([u, h]) => [u + x, h]), P + 0.13 * k); voussoirs(kit, 'trim', a, y + 2.1 * k + up, y + 2.85 * k + up, 0.11 * k, P + 0.12 * k, 0.2 * k, [C.white], 5, x, y); }
  }
  // the hanging niches over the panel
  const nn = Math.round(2 * pw / (1.25 * k)), nw = 2 * pw / nn;
  for (let i = 0; i < nn; i++) { const x = -pw + (i + 0.5) * nw; kit.plate('trim', arch(nw * 0.86, pt - 2.4 * k, pt - 1.6 * k, pt - 0.7 * k, 4).map(([a, b]) => [a + x, b]), P + 0.85 * k, C.shade); voussoirs(kit, 'trim', nw * 0.7, pt - 1.6 * k, pt - 0.8 * k, nw * 0.15, P + 0.6 * k, 0.45 * k, [C.white], 5, x, null); kit.box('trim', x - nw / 2 - 0.11 * k, x - nw / 2 + 0.11 * k, pt - 3 * k, pt - 1.6 * k, P, P + 1.05 * k, C.white, 'b'); }
  kit.box('trim', -pw, pw, pt - 0.75 * k, pt, P, F + 0.3, C.white, 'b'); kit.box('trim', -pw, pw, pt - 2.5 * k, pt - 2.4 * k, P, P + 0.85 * k, C.white, 'b');
  // the great white frame on the stone, down to its two scrolls
  const fx = pw + 1.5 * k, ft = H - 2.6 * k;
  for (const s of [-1, 1]) { for (const [d, o] of [[0, 0.42], [0.45, 0.25]]) kit.box('trim', s * fx - 0.2 * k - s * d * k, s * fx + 0.2 * k - s * d * k, pt - 1.2 * k, ft, F, F + o * k, C.white, 'b');
    const n = 12; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, r = 0.75 * k, y = pt - 1.4 * k, e = F + 0.4 * k, x = s * (fx - 0.3 * k); kit.quad('trim', [x, y, e + 0.12], [x + r * Math.cos(a), y + r * Math.sin(a), e], [x + r * Math.cos(b), y + r * Math.sin(b), e], [x, y, e + 0.12], i % 3 ? C.white : C.shade); kit.quad('trim', [x + r * Math.cos(b), y + r * Math.sin(b), e], [x + r * Math.cos(a), y + r * Math.sin(a), e], [x + r * Math.cos(a), y + r * Math.sin(a), F], [x + r * Math.cos(b), y + r * Math.sin(b), F], C.white); } }
  kit.box('trim', -fx - 0.2 * k, fx + 0.2 * k, ft, ft + 0.45 * k, F, F + 0.5 * k, C.white, 'b'); kit.box('trim', -fx + 0.4 * k, fx - 0.4 * k, ft - 0.5 * k, ft - 0.25 * k, F, F + 0.28 * k, C.white, 'b');
  // the parapet
  for (const [y, h, d] of [[H - 1.6 * k, 0.35 * k, 0.35], [H - 1.25 * k, 1.1 * k, 0.5], [H - 0.15 * k, 0.3 * k, 0.8]]) kit.box('trim', -hw, hw, y, y + h, F - 1, F + d * k, C.white, 'b');
  kit.box('trim', -hw, hw, H, H + 0.9 * k, F - 0.7 * k, F + 0.2 * k, C.white, 'd');
  // lanterns on the stone
  for (const s of [-1, 1]) { const x = s * (pw + hw) / 2, y = 7.5 * k; lampAt(kit, x, y, F, k); }
  porch(kit, q);
}
// the porch behind the arches: ceiling, side walls, the doors' wall with its three openings, leaves folded back, chandeliers
function porch(kit, q) {
  const { hw, F, B, p, w, sp, ap, k } = q, x1 = hw - 1.2, y1 = ap + 1.2 * k, z0 = B, z1 = F - 1.5 * k;
  kit.quad('trim', [-x1, y1, z0], [x1, y1, z0], [x1, y1, z1], [-x1, y1, z1], C.cream);
  for (const s of [-1, 1]) kit.quad('stone', [s * x1, 0, s < 0 ? z1 : z0], [s * x1, 0, s < 0 ? z0 : z1], [s * x1, y1, s < 0 ? z0 : z1], [s * x1, y1, s < 0 ? z1 : z0], '#d8d8d8');
  const dw = w * 0.86, dh = Math.min(sp * 0.62, 9.5), pts = [[-x1, 0]];
  for (const i of [-1, 0, 1]) pts.push([i * p - dw / 2, 0], [i * p - dw / 2, dh], [i * p + dw / 2, dh], [i * p + dw / 2, 0]);
  pts.push([x1, 0], [x1, y1], [-x1, y1]); kit.plate('stone', pts.map(([a, b]) => [a, b || 0.001]), z0 + 0.8, '#dedede', [], 0.8);
  for (const i of [-1, 0, 1]) {
    const cx = i * p; kit.plate('grille', arch(dw, dh + 0.4 * k, sp - 0.6 * k, ap - 0.7 * k, 7).map(([a, b]) => [a + cx, b]), z0 + 0.86); voussoirs(kit, 'trim', dw, sp - 0.6 * k, ap - 0.7 * k, 0.4 * k, z0 + 0.8, 0.3, [C.white, '#5c5f63'], 9, cx, 0);
    for (const s of [-1, 1]) { const x = cx + s * (dw / 2 - 0.06), a = z0 + 0.9, b = a + dw * 0.48;   // the leaf, open at right angles
      const u = [[0, 0], [1, 0], [1, 1], [0, 1]]; kit.quad('door', [x, 0, a], [x, 0, b], [x, dh - 0.1, b], [x, dh - 0.1, a], '#fff', u); kit.quad('door', [x, 0, b], [x, 0, a], [x, dh - 0.1, a], [x, dh - 0.1, b], '#fff', u); }
    chandelier(kit, cx, (z0 + z1) / 2 + 1.5, sp - 1.5 * k, y1, k);
  }
}
// a gilded chandelier: rings of small lamps on a stem (gates-04, 23)
export function chandelier(kit, x, z, y, top, k) {
  kit.turn('gilt', [[0.04, y], [0.04, top]], 5, { cx: x, cz: z, col: C.gilt });
  for (const [r, dy, n] of [[1.15, 0, 14], [0.8, 0.75, 10], [0.45, 1.4, 6]]) {
    kit.turn('gilt', [[r * k * 0.96, y + dy * k], [r * k, y + dy * k + 0.05], [r * k, y + dy * k + 0.22 * k], [r * k * 0.94, y + dy * k + 0.24 * k], [0.05, y + (dy + 0.5) * k]], 14, { cx: x, cz: z, col: C.gilt });
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832; kit.turn('lamp', [[0.05 * k, y + (dy + 0.22) * k], [0.09 * k, y + (dy + 0.4) * k], [0.01, y + (dy + 0.55) * k]], 4, { cx: x + Math.sin(a) * r * k, cz: z + Math.cos(a) * r * k }); }
  }
}
function lampAt(kit, x, y, F, k) { const m = kit.m; kit.m = (m ? m.clone() : onWall(0, 0, 0, 1)).multiply(onWall(0, F, 0, 1)); lantern(kit, x, y, 1.6 * k); kit.m = m; }
// turn() works about y: lay the last disc against the wall (its axis along +z) at (x, y, z). Only used without a kit matrix.
function moveLast(kit, key, x, y, z) { const B = kit.b[key], n = 3 * 13 * 2; for (let i = B.p.length / 3 - n; i < B.p.length / 3; i++) for (const [A, o] of [[B.p, 1], [B.n, 0]]) { const a = A[i * 3], b = A[i * 3 + 1], c = A[i * 3 + 2]; A[i * 3] = a + x * o; A[i * 3 + 1] = -c + y * o; A[i * 3 + 2] = b + z * o; } }

// at: [[x, z, nx, nz], ...] the middles of the minaret pairs; kind: OLD_GATE or NEW_GATE
export function build(ctx, { at = [[0, 0, 0, 1]], kind = OLD_GATE } = {}) {
  const mats = gateMaterials(ctx), G = new Group(), k = new Kit(); G.name = 'gate-block'; gateBlock(k, kind);
  k.into(G, mats, { list: at.map(([x, z, a, b]) => onWall(x, z, a, b)), name: 'gate' });
  const row = (fn, pitch, y, z, s) => { const c = new Kit(), n = Math.round(2 * kind.hw / pitch), L = []; fn(c, s); for (const [x, zz, a, b] of at) for (let i = 0; i < n; i++) { const u = -kind.hw + (i + 0.5) * 2 * kind.hw / n; L.push(onWall(x + a * z + b * u, zz + b * z - a * u, a, b, 1, 1, y)); } c.into(G, mats, { list: L, name: 'gate-row', shadow: false }); };
  row(crest, 1.05 * kind.k, kind.H + 0.85 * kind.k, kind.F - 0.2, kind.k); row(niche, 0.7 * kind.k, kind.H - 1.3 * kind.k, kind.F, kind.k);
  return hookNight(G, ctx);
}
