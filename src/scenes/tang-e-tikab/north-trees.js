// Trees of the north-west half: every crown where the satellite picture shows it (north-crowns.js); its kind by its look from above: pointed, ragged
// shadows on the lawns are pines, round dark crowns the evergreen broad-leaved trees of the strip. The promenade's three rows, the hedges, the closed row
// of tall trees on the town's side.
import { TREES, ROWS } from './north-crowns.js';
import { NORTH_HEDGES, TOWN_ROW, PROM } from './north-plan.js';
import { at } from './promenade.js';
import { prom, bedAt, MID_BEDS, northTop, TOP, northG, acrossN, footD } from './north-field.js';
import { along, lengthOf } from './kit.js';
import { sheetY } from './field.js';
import { plant } from './grove.js';
export function northPlaces(rng) {
  const r = rng(913), T = [], put = (k, x, z, s, sink = 0, y) => T.push({ k, x, z, s, a: r() * 6.28, y: (y ?? northTop(x, z) ?? sheetY(x, z)) - 0.03 - sink });
  const free = (x, z) => { TOP.kind = ''; const y = northTop(x, z); return y === undefined || TOP.kind === 'turf' || TOP.kind === 'bed'; };
  for (let i = 0; i < TREES.length; i += 3) {
    let x = TREES[i], z = TREES[i + 1]; const R = TREES[i + 2], q = r(); if (!free(x, z)) { let hit = null; for (let d = 0.7; d < 3.4 && !hit; d += 0.7) for (let j = 0; j < 12 && !hit; j++) { const X = x + Math.cos(j * 0.5236) * d, Z = z + Math.sin(j * 0.5236) * d; if (free(X, Z)) hit = [X, Z]; } if (!hit) continue; [x, z] = hit; }
    const t = acrossN(x, z), lawn = z < -166 && t < 62 + Math.max(0, -z - 250) * 0.3, tall = 0.9 + 0.3 * q; if (R < 1.3 && lawn) { put(q < 0.5 ? 'pine' : 'citrus', x, z, q < 0.5 ? 0.45 : 0.62); continue; }
    if (lawn && q < 0.82) put('pine', x, z, Math.min(1.45, 0.42 + R * 0.28) * tall); else if (q < 0.62 || !lawn && q < 0.7) put('citrus', x, z, Math.min(1.85, 0.5 + R * 0.38) * tall); else put(q < 0.9 ? 'grey' : 'pepper', x, z, Math.min(1.5, 0.5 + R * 0.3));
  }
  // each plant into the bed or the strip it belongs to: the satellite picture gives its place along the promenade to a metre, across it less surely
  for (let i = 0; i < ROWS.length; i += 3) {
    const k = ROWS[i + 2], q = r(), p = prom(ROWS[i], ROWS[i + 1]), B = bedAt(p.a); let a = p.a, d = k === 0 ? 1.15 : k === 3 ? Math.min(B + 2.4, Math.max(B + 0.7, p.d)) : PROM.row + PROM.rowW / 2;
    if (k === 1 || k === 2) { let b = MID_BEDS[0]; for (const m of MID_BEDS) if (Math.abs(a - (m[0] + m[1]) / 2) < Math.abs(a - (b[0] + b[1]) / 2)) b = m; a = Math.min(b[1] - 0.9, Math.max(b[0] + 0.9, a)); } const [x, z] = at(a, d);
    if (k === 0) put('grey', x, z, 0.46 + 0.22 * q); else if (k === 1) put('citrus', x, z, 0.72 + 0.26 * q); else if (k === 2) put('citrus', x, z, 0.34 + 0.12 * q, 0.4); else if (q < 0.2) put('cypress', x, z, 0.3 + q); else put(q < 0.35 ? 'grey' : 'citrus', x, z, 0.36 + 0.2 * q, q < 0.35 ? 0 : 0.42); }
  for (const H of NORTH_HEDGES) for (let s = 0.4, l = lengthOf(H); s < l; s += 0.8) { const q = along(H, s); put('citrus', q[0], q[1], 0.25 + 0.04 * r(), 0.24); }
  for (let s = 1, l = lengthOf(TOWN_ROW); s < l; s += 3.3) for (const e of [-2, 2]) { const q = along(TOWN_ROW, s + e * 0.4), x = q[0] - q[4] * e, z = q[1] + q[3] * e; put(r() < 0.25 ? 'grey' : 'citrus', x, z, 1.5 + 0.4 * r(), 0, northG(x, z)); }
  // almond scrub on the slope above its foot
  for (let i = 0, n = 0; i < 900 && n < 70; i++) { const x = -470 + r() * 260, z = -440 + r() * 390, e = footD(x, z); if (e < 1 || e > 42 || acrossN(x, z) > 190) continue; put(r() < 0.8 ? 'almond' : 'grey', x, z, 0.4 + r() * 0.5); n++; }
  return T;
}
export const build = (ctx) => plant(ctx, northPlaces(ctx.rng), 330);
