// What grows along the axis of Shazdeh Garden (r01, r02, r07, r35, r43): either side of the terraces a wall of tall
// old trees closes the view, oriental planes and elms (broad crowns, light yellow-green in sun), Eldar pines and
// Italian cypresses (dark, the cypresses as narrow spires), 22-30 m high, in a row just outside the outer walks and
// in the groves behind; shrubs at their feet; behind the pavilion cypresses, pines and one tall dead tree standing
// bare above it. Each tree stands on its own terrace's level.
import { rng } from '../../tex.js';
import { X, level, PAV, TOP } from './layout.js';

export function plantingList() {
  const r = rng(2026), R = (a, b) => a + r() * (b - a), L = [];
  const planeT = () => [0.3 + R(-0.03, 0.04), 0.47 + R(-0.03, 0.03), 0.11];
  const elmT = () => [0.22 + R(-0.02, 0.03), 0.38 + R(-0.02, 0.03), 0.1];
  const pineT = () => [0.085 + R(-0.01, 0.01), 0.13 + R(-0.015, 0.015), 0.085];
  const cypT = () => [0.1, 0.155 + R(-0.01, 0.01), 0.09];
  // crowns along the axis are narrow for their height (they grow up toward the light between the rows): wk scales
  // their spread; w > 1 for the groves
  const tree = (x, z, kind, h, w = 0.58) => {
    const y = level(z);
    if (kind === 'chenar') L.push({ kind, x, y, z, h, tint: planeT(), wk: w * R(0.9, 1.1), bark: [1.25, 1.2, 1.05] });
    else if (kind === 'elm') L.push({ kind, x, y, z, h, tint: elmT(), wk: w * R(0.9, 1.1) });
    else if (kind === 'cypress') L.push({ kind, x, y, z, h, tint: cypT(), wk: R(0.8, 1.0) });
    else L.push({ kind: 'eldar', x, y, z, h, tint: pineT(), lean: [R(-0.04, 0.04), R(-0.04, 0.04)], branches: 8, pad: R(1.2, 1.5), girth: 1.2 });
  };
  const pick = () => { const q = r(); return q < 0.4 ? 'chenar' : q < 0.62 ? 'elm' : q < 0.82 ? 'cypress' : 'pine'; };
  for (const s of [1, -1]) {
    // the row along the outer walk, close set
    for (let z = -6 + R(0, 2); z > PAV.z + 4; z -= R(6.0, 8.5)) {
      const k = pick();
      tree(s * (X.trees + R(-0.5, 0.8)), z, k, k === 'cypress' ? R(17, 24) : R(22, 30));
    }
    // a second row behind it, and the groves (fewer, to fill the gaps)
    for (let z = -10 + R(0, 4); z > PAV.z + 4; z -= R(8, 12)) { const k = pick(); tree(s * R(16.5, 19.5), z, k, k === 'cypress' ? R(16, 23) : R(21, 29)); }
    for (let k = 0; k < 26; k++) { const z = R(-8, -120); tree(s * R(22, 42), z, pick(), R(18, 27), 0.9); }
    // young trees and tall shrubs under the row, so the trunks show only here and there (r01: the planes' trunks
    // on the left, the rest a wall of leaves down to the walk)
    for (let z = -3 + R(0, 3); z > PAV.z + 4; z -= R(4, 7)) L.push({ kind: r() < 0.6 ? 'elm' : 'chenar', x: s * R(13.0, 16.5), y: level(z), z, h: R(7, 12), tint: r() < 0.5 ? elmT() : planeT(), wk: R(0.7, 0.95) });
    // shrubs at the feet of the row (pomegranate, box), on each terrace
    for (let z = -4; z > PAV.z; z -= R(2.5, 4)) L.push({ kind: 'bush', x: s * R(11.0, 12.3), y: level(z), z, h: R(1.2, 2.4), tint: [0.12 + R(0, 0.03), 0.19 + R(0, 0.03), 0.08], wk: R(0.9, 1.3) });
    // behind the pavilion: cypresses and pines, and over its wings
    for (const [x, z, h] of [[6.5, -344, 21], [9.5, -347, 18], [12.5, -342, 24], [16, -345, 20], [20, -343, 22], [24, -348, 19]]) tree(s * x, z, r() < 0.6 ? 'cypress' : 'pine', h);
    for (let k = 0; k < 6; k++) tree(s * R(4, 30), R(-350, -372), r() < 0.5 ? 'chenar' : 'pine', R(18, 26));
  }
  // the forecourt's beds: clipped box hedges along their edges (leafy, as clumps) and roses inside
  for (const s of [1, -1]) {
    for (let z = -1; z > -19.6; z -= 0.7) for (const x of [X.walk + 0.2, X.bed - 0.2]) L.push({ kind: 'bush', x: s * x, y: -0.05, z, h: 0.75, tint: [0.1, 0.17, 0.07], wk: 0.75 });
    for (let k = 0; k < 10; k++) L.push({ kind: 'bush', x: s * R(X.walk + 0.7, X.bed - 0.7), y: 0, z: R(-2, -19), h: R(0.7, 1.1), tint: [0.13, 0.2, 0.09], flowers: r() < 0.6 ? 'red' : 'pink' });
  }
  // the tall dead tree standing bare just behind the pavilion, a little left of the axis (r35, r01)
  L.push({ kind: 'dead', x: -1.5, y: TOP, z: -341, h: 24 });
  return L;
}
