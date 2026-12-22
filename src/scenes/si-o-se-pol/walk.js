// Exploring the bridge on foot: what one stands on and what stops one, as plain invisible shapes (a layer no camera draws), on two
// floors joined by the stairs in the 16th pier: 'deck' (deck, galleries, pavilion, approaches, promenades, quays) and 'low' (the
// corridor under the deck, with its stepping stones, open to the landing beside the weir at the south end and the north end).
import { Mesh, MeshBasicMaterial, BoxGeometry, BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FLOOR, W, MID, LENGTH, BACK_D, ARCH_D, CELL_D, PLATFORM, PAVILION_SPAN, STAIR_PIER, deckKind, WEIR } from './kit.js';
import { ROAD, RAMP, BANK } from './ground.js';
import { HALF, LEDGE } from './corridor.js';
import { STAIR, stairsGeometry } from './stairs.js';
import { ROOM, PORTAL } from './pavilion.js';

export function walk(frame, L, bays, groundMesh, posts) {
  const mat = new MeshBasicMaterial(), hide = (g) => { const m = new Mesh(g, mat); m.layers.set(30); m.frustumCulled = false; frame.add(m); return m; };
  const flats = (list) => { const p = []; for (const [x0, x1, z0, z1, y] of list) p.push(x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); return hide(g); };
  const boxes = (list) => hide(mergeGeometries(list.map(([x0, x1, y0, y1, z0, z1]) => { const g = new BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; })));
  const E = -LENGTH, sc = L.piers[STAIR_PIER].c, hw = STAIR.half, pa = L.piers[PAVILION_SPAN].c, pb = L.piers[PAVILION_SPAN - 1].c;
  const steps = hide(stairsGeometry(L, true));

  // ---- the deck's floor
  const Z = (g, d) => MID + g * (-MID - d);                                    // d metres in from the upstream (1) or downstream (-1) face
  const fl = [], wl = [], Y = [FLOOR, FLOOR + 2.4];
  for (const g of [1, -1]) {
    const a = 0.15, b = BACK_D + 0.02;
    fl.push([E, sc - hw, Z(g, a), Z(g, b), FLOOR], [sc + hw, 0, Z(g, a), Z(g, b), FLOOR], [sc - hw, sc + hw, Z(g, a), Z(g, -STAIR.z0), FLOOR]);
    wl.push([E - 13, E, ROAD, FLOOR + 1, Z(g, 0), Z(g, 0.4)], [0, 20, ROAD, FLOOR + 1, Z(g, 0), Z(g, 0.4)]);
    bays.forEach((v, i) => {
      const k = deckKind(L, bays, i, g > 0), next = bays[i + 1];
      if (g > 0 && k === 'room') return;
      if (v.blind) wl.push([v.c - v.w / 2, v.c + v.w / 2, ...Y, Z(g, 0), Z(g, ARCH_D)]);
      const gap = k === 'open' ? v.w : k === 'door' ? v.w * 0.66 : 0, l = v.c - v.panel / 2 - 0.15, r = v.c + v.panel / 2 + 0.15;
      if (g > 0 && v.c > pa && v.c < pb) return;
      if (gap) wl.push([l, v.c - gap / 2, ...Y, Z(g, CELL_D), Z(g, BACK_D)], [v.c + gap / 2, r, ...Y, Z(g, CELL_D), Z(g, BACK_D)]);
      else if (k === 'stair') wl.push([l, sc - hw, ...Y, Z(g, CELL_D), Z(g, BACK_D)], [sc + hw, r, ...Y, Z(g, CELL_D), Z(g, BACK_D)]);
      else wl.push([l, r, ...Y, Z(g, CELL_D), Z(g, BACK_D)]);
      if (next) { const x0 = next.c + next.w / 2, x1 = v.c - v.w / 2, m = (ARCH_D + CELL_D) / 2; wl.push([x0, x1, ...Y, Z(g, 0), Z(g, m - 0.39)], [x0, x1, ...Y, Z(g, m + 0.39), Z(g, BACK_D)]); }
    });
  }
  for (const c of [pa, pb]) wl.push([c - ROOM, c + ROOM, ...Y, 1.6, -BACK_D]);
  fl.push([pa + ROOM, pb - ROOM, PORTAL - 0.6, -BACK_D, FLOOR + 0.004]);
  const deckFloor = flats(fl), deckWalls = boxes(wl);
  // the retaining sides of the approaches, seen from the promenade beside them
  const side = []; for (const [a, b] of [[20, 20 + RAMP], [E - 13, E - 13 - RAMP]]) for (const g of [1, -1]) for (let k = 0; k < 8; k++) { const x0 = a + (b - a) * k / 8, x1 = a + (b - a) * (k + 1) / 8, y = ROAD + (BANK - ROAD) * k / 8; if (y > BANK + 0.6) side.push([x0, x1, 0, y - 0.05, Z(g, 0), Z(g, 0.12)]); }
  const flanks = boxes(side);

  // ---- the corridor
  const lo = [], lw = [], H = [-0.5, 3];
  L.piers.forEach((p, i) => {
    lo.push([p.xa - LEDGE, p.xb + LEDGE, -1.9, -W + 1, PLATFORM]);
    const cut = i === STAIR_PIER ? [[p.xa, sc - hw], [sc + hw, p.xb]] : [[p.xa, p.xb]];
    for (const [a, b] of cut) lw.push([a, b, ...H, 0, MID + HALF], [a, b, ...H, MID - HALF, -W]);
  });
  for (const s of L.spans.slice(1, -1)) lo.push([s.xa, s.xb, MID - 0.4, MID + 0.4, PLATFORM]);
  const s0 = L.spans[0], s1 = L.spans.at(-1);
  lo.push([s0.xa, s0.xb, -W - 2, -W + 3, 0.18], [s1.xa, s1.xb, -W - 2, -W + 3, 0.18], [s0.xa, s0.xa + 1.8, MID + 1.2, -W + 3, 0.15], [s1.xb - 1.8, s1.xb, MID + 1.2, -W + 3, 0.15]);
  lw.push([s0.xb, 0, ...H, 0, -W], [s1.xa, E, ...H, 0, -W]);
  const lowFloor = flats(lo), lowWalls = boxes(lw);
  // the stepped landings beside the weir belong to the open ground
  const landing = flats([[-3.5, 2, 0.66], [-7.5, -3.5, 0.42], [-17, -7.5, 0.18], [E - 2, E + 3.5, 0.66], [E + 3.5, E + 7.5, 0.42], [E + 7.5, E + 15, 0.18]].map(([a, b, y]) => [a, b, -W - WEIR + 0.1, -W, y]));

  const v = new Vector3(), w = ([x, z]) => { v.set(x, 0, z).applyMatrix4(frame.matrixWorld); return [v.x, v.z]; };
  const world = (list) => list.map(([x, z, r]) => [...w([x, z]), r]);
  const drums = L.towers.flatMap((x) => [[x, 0.51, 1.5], [x, -W - 0.51, 1.5]]);
  return {
    turn: frame.rotation.y, eye: 1.62, head: 1.85, step: 0.45, radius: 0.24, cell: 0.125,
    levelId: 'deck', ground: [groundMesh, deckFloor, landing, steps], solids: [deckWalls, flanks], posts: world([...drums, ...posts]),
    bounds: [[78, 64], [78, -80], [E - 74, -80], [E - 74, 64]].map(w),
    levels: [{ id: 'low', ground: [lowFloor, steps], solids: [lowWalls], posts: world(drums), bounds: [[2, 3], [2, -W - 2], [E - 2, -W - 2], [E - 2, 3]].map(w) }],
    fly: { maxY: 130, up: 16 }, debug: /[?&]debug=1/.test(location.search),
  };
}
