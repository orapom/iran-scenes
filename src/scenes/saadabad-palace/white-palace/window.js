// The White Palace's rectangular windows: painted timber casements in a deep stone reveal, a two-leaf opening light under
// a top light, grey curtains drawn behind the glass; the ground floor's have the pale iron bars (ten uprights, three
// cross bars) in front. Sizes from white-palace-166, 167 (plan.js UP, LOW). Repeated by instancing over walls.js WINDOWS.
import { InstancedMesh, Matrix4 } from 'three';
import { Soup, wallAt } from './geo.js';
import { materials } from './stone.js';
import { placed, UP, LOW, XR, ZC } from './plan.js';
import { WINDOWS, STAIR_WIN } from './walls.js';

export const meta = {
  id: 'saadabad-palace/white-palace-window', name: { fa: 'پنجره‌های کاخ سفید', en: 'White Palace: windows' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 44, d: 48, h: 10.4 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace (166, 167, 256)'], budget: { tris: 40000 },
};

// one window at the origin, facing +z; the frame stands 0.13-0.2 m behind the wall's face
export function windowSoups({ w, sill, head }, bars) {
  const F = new Soup(), G = new Soup(), B = new Soup(), at = wallAt([0, 0], [0, 1]), h = w / 2, T = sill + (head - sill) * 0.68;
  F.ao = 0.85; G.ao = 0.7;
  const f = (u0, u1, v0, v1, d0 = -0.22, d1 = -0.13) => F.slab(at, u0, u1, v0, v1, d0, d1);
  f(-h, -h + 0.075, sill, head); f(h - 0.075, h, sill, head); f(-h + 0.075, h - 0.075, head - 0.07, head); f(-h + 0.075, h - 0.075, sill, sill + 0.09);
  f(-h + 0.075, h - 0.075, T - 0.05, T + 0.05, -0.22, -0.115);
  f(-0.06, 0.06, sill + 0.09, T - 0.05, -0.22, -0.12);
  for (const s of [-1, 1]) { const a = Math.min(s * 0.06, s * (h - 0.075)), b = Math.max(s * 0.06, s * (h - 0.075)); f(a, a + 0.05, sill + 0.09, T - 0.05, -0.22, -0.15); f(b - 0.05, b, sill + 0.09, T - 0.05, -0.22, -0.15); f(a + 0.05, b - 0.05, sill + 0.09, sill + 0.17, -0.22, -0.15); f(a + 0.05, b - 0.05, T - 0.1, T - 0.05, -0.22, -0.15); }
  G.pane(at, -h, h, sill, head, -0.2);
  if (bars) { B.ao = 0.9; for (let i = 0; i < 11; i++) { const u = -h + 0.05 + (i * (w - 0.1)) / 10; B.slab(at, u - 0.012, u + 0.012, sill + 0.03, head - 0.03, -0.075, -0.05); }
    for (const v of [sill + 0.05, sill + (head - sill) * 0.36, T, head - 0.05]) B.slab(at, -h + 0.02, h - 0.02, v - 0.02, v + 0.02, -0.08, -0.045); }
  return { F, G, B };
}

export function build() {
  const M = materials(), g = placed('white-palace-window'), m = new Matrix4();
  for (const [row, R, bars] of [['up', UP, false], ['low', LOW, true]]) {
    const L = WINDOWS.filter((w) => w.row === row), S = windowSoups(R, bars);
    for (const [k, mat] of [['F', M.paint], ['G', M.glass], ['B', M.bars]]) {
      if (!S[k].tris) continue;
      const I = new InstancedMesh(S[k].geometry(), mat, L.length); I.name = `wp-window-${row}-${k}`; I.receiveShadow = true; I.castShadow = false; I.userData.noCollide = true;
      L.forEach((w, i) => { m.makeRotationY(Math.atan2(w.n[0], w.n[1])); if (w.at[0] === 19.62) m.scale({ x: 1.44 / UP.w, y: 1, z: 1 }); m.setPosition(w.at[0], 0, w.at[1]); I.setMatrixAt(i, m); });
      I.computeBoundingSphere(); g.add(I);
    }
  }
  // the stair's window: three lights, each in three heights
  const F = new Soup(), G = new Soup(), at = wallAt([XR, ZC], [-1, 0]), { half: h, sill, head } = STAIR_WIN, us = [-h, -0.73, 0.73, h], vs = [sill, sill + 1.62, head - 1.68, head]; F.ao = 0.85; G.ao = 0.7; G.pane(at, -h, h, sill, head, -0.26);
  for (const [i, u] of us.entries()) F.slab(at, u - (i ? 0.07 : 0), u + (i < 3 ? 0.07 : 0), sill, head, -0.28, -0.17); for (const [i, v] of vs.entries()) F.slab(at, -h, h, v - (i ? 0.07 : 0), v + (i < 3 ? 0.07 : 0), -0.28, -0.18);
  g.add(F.mesh(M.paint, 'wp-stair-window'), G.mesh(M.glass, 'wp-stair-window-glass', false));
  return g;
}
