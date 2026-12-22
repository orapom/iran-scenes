// What grows in Shazdeh Garden, tree by tree (r01-r04, r22, r23, r43-r45, r48): along the axis, behind the hedges, a row
// of old oriental planes with dark cypresses among them, close enough to make a wall of leaves; a second, looser row;
// the groves (pomegranate, almond, walnut and other fruit trees in lines, elms, cypresses, a poplar here and there) out to
// the garden wall; behind the pavilion planes in rows, cypresses beside its wings and the tall dead tree over its middle.
import { rng } from '../../tex.js';
import { sideX, bayAt, sideY, X, COURT, WALLS, NB } from './layout.js';

export function plantingList() {
  const r = rng(2026), R = (a, b) => a + r() * (b - a), L = [];
  const plane = () => { const k = R(0.8, 1.12); return [(0.235 + R(-0.03, 0.03)) * k * 1.02, 0.37 * k, 0.095 * k]; }, elm = () => [R(0.15, 0.19), R(0.25, 0.29), 0.075];
  const cyp = () => { const k = R(0.85, 1.1); return [0.135 * k, 0.14 * k, 0.068 * k]; };
  // the floodlights at the foot of some trees by the axis (r25, r26, r31): green-white mostly, a few amber
  const flood = (x, z, y) => { const q = r() * (z > -120 ? 0.8 : 1); if (q > 0.72) return null; const c = q < 0.4 ? [0.55, 0.85, 0.42] : q < 0.52 ? [0.55, 0.8, 0.7] : [1.0, 0.55, 0.2], k = R(0.6, 1.25); return [x - Math.sign(x) * R(2.6, 3.6), y + 0.6, z + R(0.5, 2.5), c[0] * k, c[1] * k, c[2] * k, R(4, 8)]; };
  for (const s of [1, -1]) {
    let last = '';
    for (let z = -7 + (s > 0 ? -2 : 0); z > -304; z -= R(5.6, 8.2)) {
      const k = bayAt(z), wide = k === 1 || k === NB, x = s * ((wide ? sideX(k) : X.side) + 3.2 + R(-0.4, 0.5));
      const pickC = last !== 'cypress' && r() < 0.36, y = sideY(z), lamp = flood(x, z, y); last = pickC ? 'cypress' : 'plane';
      if (pickC) L.push({ kind: 'cypress', x: x - s * 0.9, y, z, h: R(17, 25), w: R(1.15, 1.5), tint: cyp(), lamp });
      else L.push({ kind: 'plane', x, y, z, h: R(21, 30), w: R(0.85, 1.18), foot: R(1.2, 3.4), tint: plane(), lamp });
    }
    // the first planes at the pool, whose pale trunks show (r01, r09, r22)
    for (const z of s < 0 ? [-31, -50] : [-44]) L.push({ kind: 'plane', x: s * 21.5, y: sideY(z), z, h: 27, w: 1.15, foot: 6.5, tint: plane() });
    for (let z = -12; z > -304; z -= R(7, 11)) { const q = r(), x = s * R(20.5, 24), y = sideY(z); if (q < 0.45) L.push({ kind: 'plane', x, y, z, h: R(20, 27), foot: 3, tint: plane(), detail: 0.3 }); else if (q < 0.75) L.push({ kind: 'cypress', x, y, z, h: R(17, 23), tint: cyp(), detail: 0.34 }); else L.push({ kind: 'elm', x, y, z, h: R(16, 22), foot: 2, tint: elm(), detail: 0.3 }); }
    // the groves
    for (let z = -4; z > -308; z -= 6.4) for (let x = 28; x < 57; x += 5.6) {
      const q = r(), px = s * (x + R(-0.8, 0.8)), pz = z + R(-0.9, 0.9), y = sideY(pz); if (q < 0.09) continue;
      if (q < 0.13) L.push({ kind: 'poplar', x: px, y, z: pz, h: R(15, 20), tint: [0.2, 0.3, 0.1], detail: 0.4 });
      else if (q < 0.21) L.push({ kind: 'cypress', x: px, y, z: pz, h: R(9, 17), tint: cyp(), detail: 0.24 });
      else if (q < 0.29) L.push({ kind: 'elm', x: px, y, z: pz, h: R(11, 17), foot: 1.8, tint: elm(), detail: 0.24 });
      else { const c = r(); L.push({ kind: 'fruit', x: px, y, z: pz, h: R(3.6, 6), w: R(0.9, 1.15), tint: c < 0.5 ? [0.17, 0.26, 0.08] : c < 0.8 ? [0.22, 0.31, 0.12] : [0.24, 0.27, 0.1], detail: 0.6 }); }
    }
    // the court: cypresses beside the wings, planes in rows behind the pavilion (r35, r40, r45), brooms by its steps
    for (const [x, z, h] of [[8.5, -345, 18], [13, -347, 20], [29.5, -325, 16], [34, -318, 19]]) L.push({ kind: 'cypress', x: s * x, y: COURT.y, z, h, w: 0.85, tint: cyp(), detail: 0.4 });
    for (let z = -348; z > -371; z -= 7.2) for (let x = 4; x < 48; x += 7.4) if (Math.hypot(x / 52, (z + 335) / 40) < 1) L.push({ kind: 'plane', x: s * (x + R(-0.8, 0.8)), y: COURT.y, z: z + R(-0.8, 0.8), h: R(15, 20), foot: 3.4, tint: plane(), detail: 0.3 });
    for (const [x, z] of [[8.2, -317.6], [21, -317.8], [27, -317.6]]) L.push({ kind: 'bush', x: s * x, y: COURT.y, z, h: 2.3, w: 0.9, tint: [0.2, 0.27, 0.1], detail: 1 });
    // shrubs along the groves' edge behind the hedge
    for (let z = -6; z > -300; z -= R(3.4, 6)) L.push({ kind: 'bush', x: s * (sideX(bayAt(z)) + R(2.6, 5.5)), y: sideY(z), z, h: R(1.5, 2.8), tint: r() < 0.5 ? elm() : [0.16, 0.23, 0.08], detail: 0.8 });
  }
  L.push({ kind: 'dead', x: -1.2, y: COURT.y, z: -345, h: 25, tint: [0, 0, 0] });
  return L;
}
void WALLS;
