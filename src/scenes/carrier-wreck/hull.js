// The hull of a ship of the newest and heaviest class of American carrier (not any one ship: no name, number or
// marking anywhere), built from public plans and photos: 337 m overall on a 317 m waterline, 41 m beam at the waterline
// flaring out above it, ~12 m draft, the flight deck 78 m wide and ~20 m above the load waterline (31.5 m above the
// keel), the angled deck 9 degrees to port with its big overhang, the small island far aft on the starboard side,
// three deck-edge lifts (two to starboard forward of the island, one to port), sponsons and catwalks round the edges,
// a bulbous bow, four propellers and two rudders under a stern whose bottom rises to a flat transom.
//
// Ship coordinates (metres): x from the transom (0) to the bow (337), y up from the keel, z to starboard.
// Here also is the steel: haze grey paint in plates of slightly different age, welds and streaks of rust, the black
// boot-top and the red anti-fouling below the old waterline, soot round the fires, and the torn hole in her port side.
import {
  BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, Shape, ExtrudeGeometry, BoxGeometry,
  CylinderGeometry, SphereGeometry, InstancedMesh, Matrix4, Vector3, Quaternion, Euler, Color, DoubleSide, BackSide,
  MeshBasicMaterial, Vector2, LatheGeometry, DataTexture, RGBAFormat, RepeatWrapping, LinearFilter,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const L = 337, DECK = 31.5, DECK_UNDER = 29.6, HANGAR_DECK = 21.5, WL = 12;
// the hole: on the port side forward of the angled deck's step, torn out at the hangar's level (the blast came from the
// hangar), a few metres above where the sea now stands
export const HOLE = { x: 262, y: 24.3, rx: 7.5, ry: 4.4 };   // its lower lip just above the sea: the bigger waves slap into it
export const PORT_LIFT = { x0: 112, x1: 138 };
export const STBD_LIFTS = [{ x0: 88, x1: 114 }, { x0: 145, x1: 171 }];
export const ISLAND = { x0: 64, x1: 84, z0: 20.5, z1: 30.5 };   // 20 m long, 10 m wide
// the torn hole's ragged edge: radius (in units of rx, ry) as a function of the angle round its centre, shared by the
// steel shader (which cuts the plating away inside it) and the bent-out petals of plate round it (hole.js)
export const RIM = [[2, 0.06, 0.4], [3, 0.08, 1.9], [4, 0.05, 0.7], [5, 0.05, 2.8], [7, 0.035, 1.1], [9, 0.03, 4.0], [13, 0.02, 0.3]];
export const rimR = (a) => 0.92 + RIM.reduce((s, [k, A, p]) => s + A * Math.sin(k * a + p), 0);
const RIM_GLSL = `float rimR(float a) { return 0.92 ${RIM.map(([k, A, p]) => `+ ${A.toFixed(3)} * sin(${k.toFixed(1)} * a + ${p.toFixed(2)})`).join(' ')}; }`;
// openings in the plating, each with real depth behind it: the lifts' doors into the hangar, and the boat and stores
// bays low in her side (port side only is seen). y0..y1 in metres above the keel; d: depth of the recess
export const BAYS = [
  { side: -1, x0: 29, x1: 38, y0: 15.6, y1: 20.6, d: 4.5 }, { side: -1, x0: 47, x1: 57, y0: 15.6, y1: 20.6, d: 4.5 },
  { side: -1, x0: 228, x1: 235, y0: 17.6, y1: 21.6, d: 4 }, { side: -1, x0: 284, x1: 290, y0: 18.6, y1: 22.0, d: 3.5 },
];

// ------------------------------------------------------------------ the shape
const stem = (y) => 311 + 21 * Math.pow(Math.min(1, y / DECK_UNDER), 1.15);   // the raked stem, from forefoot to deck
const keelY = (x) => x < 78 ? 9.5 * Math.pow(1 - x / 78, 1.7) : 0;               // the run: the bottom rising to the transom
function sectionHB(y) {   // half breadth amidships at height y
  if (y < 4) return 16.6 + Math.sqrt(Math.max(0, 16 - (4 - y) * (4 - y)));
  if (y < 12) return 20.5;
  return 20.5 + (y - 12) * 0.165 + Math.pow(Math.max(0, y - 19) / 10.6, 2) * 2.6;
}
export function hb(x, y) {
  let h = sectionHB(y);
  const s = stem(y);
  if (x > 175) {   // entrance: fine below, full and flared above
    const u = Math.min(1, (x - 175) / (s - 175));
    const k = 1.8 + 1.4 * Math.min(1, y / DECK_UNDER);
    h *= Math.pow(Math.max(0, 1 - Math.pow(u, k)), 0.55 + 0.25 * (1 - y / DECK_UNDER));
  }
  if (x < 72) { const u = (72 - x) / 69; h *= 1 - 0.1 * u * u - 0.08 * u * u * Math.max(0, 1 - y / 14); }
  return h;
}

// the flight deck seen from above, port side first (z < 0), from the stern round by the bow to the starboard quarter
// The bow is BLUNT, as every photo from above shows: a broad square-cut front edge some 33 m wide carrying the two bow
// catapults, the port edge running straight aft from it to the angled deck's step, the starboard edge widening gently.
export const OUTLINE = [
  [1, -28], [30, -31.5], [100, -37.5], [150, -42], [186, -46.5], [195, -46], [199, -40], [203, -31], [210, -24.5],
  [260, -22], [305, -20], [330, -18.5], [336, -17.5], [337, -16.5], [337, 15], [335, 16.5], [318, 19.5], [292, 24],
  [262, 28.5], [225, 31.5], [176, 31.5], [20, 31.5], [4, 29.5], [1, 25],
];
// the flight deck slab itself: cut back at the stern (the round-down is its own curved piece, overhanging the transom)
// and notched where the port lift has been lowered to the hangar deck
// (the port lift stands raised, level with the deck: it is part of the outline, its seams painted in deck.js)
export const DECK_SHAPE = [[6, -28.6], ...OUTLINE.slice(1, 22), [6, 30.1]];
export function outlineZ(x, side) {   // the deck edge at x, on one side (-1 port, +1 starboard)
  if (x < 1) x = 1;
  const pts = side < 0 ? OUTLINE.slice(0, 15) : OUTLINE.slice(14).reverse();
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
    if ((x >= x0 && x <= x1) || (x >= x1 && x <= x0)) { const t = (x - x0) / ((x1 - x0) || 1); return z0 + (z1 - z0) * t; }
  }
  return side * 20;
}

function hullGeometry() {
  // stations along the length, closer together at the ends; rows round the section from keel to the gallery deck
  const NU = 150, NV = 44, VB = 8;
  const pos = [], uvs = [];
  const us = []; for (let i = 0; i <= NU; i++) { const t = i / NU; us.push(t < 0.5 ? 0.5 * Math.pow(t * 2, 1.35) : 1 - 0.5 * Math.pow((1 - t) * 2, 1.6)); }
  const grid = [];
  for (let i = 0; i <= NU; i++) {
    const row = [];
    for (let j = 0; j <= NV; j++) {
      let x, y, z;
      const xm = 3 + us[i] * (stem(15) - 3), yk = keelY(xm);
      if (j <= VB) {   // the flat bottom, from the keel out to the bilge
        y = yk + (i === NU ? 0 : 0); x = 3 + us[i] * (stem(y) - 3);
        const yb = keelY(x);
        y = yb; z = (j / VB) * Math.max(0, hb(x, yb + 0.01) - (yb > 0.5 ? 0 : 4.0)) ;
      } else {
        const v = (j - VB) / (NV - VB);
        const yb = keelY(xm);
        y = yb + Math.pow(v, 1.0) * (DECK_UNDER - yb);
        x = 3 + us[i] * (stem(y) - 3);
        z = hb(x, y);
      }
      row.push([x, y, z]);
    }
    grid.push(row);
  }
  // both sides; faces cut away where the lifts' doors and the bays are (their bounds kept for the recesses behind)
  const idx = [];
  const put = (p, side) => { pos.push(p[0], p[1], p[2] * side); uvs.push(p[0], p[1]); return pos.length / 3 - 1; };
  for (const b of BAYS) b.got = null;
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) put(grid[i][j], side);
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = base + i * (NV + 1) + j, b = a + 1, c = a + NV + 1, d = c + 1;
      const cx = (grid[i][j][0] + grid[i + 1][j][0]) / 2, cy = (grid[i][j][1] + grid[i][j + 1][1]) / 2;
      if (side < 0 && cx > PORT_LIFT.x0 && cx < PORT_LIFT.x1 && cy > HANGAR_DECK + 0.3) continue;   // the port lift's door into the hangar
      if (side > 0 && STBD_LIFTS.some((l) => cx > l.x0 && cx < l.x1) && cy > HANGAR_DECK + 0.3) continue;
      const bay = BAYS.find((B) => B.side === side && cx > B.x0 && cx < B.x1 && cy > B.y0 && cy < B.y1);
      if (bay) {
        const xs = [grid[i][j][0], grid[i + 1][j][0], grid[i][j + 1][0], grid[i + 1][j + 1][0]], ys = [grid[i][j][1], grid[i][j + 1][1]];
        const g = bay.got || (bay.got = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 });
        g.x0 = Math.min(g.x0, ...xs); g.x1 = Math.max(g.x1, ...xs); g.y0 = Math.min(g.y0, ...ys); g.y1 = Math.max(g.y1, ...ys);
        continue;
      }
      if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return { g, stern: grid[0] };
}

// The stern, from photos taken from astern: a broad flat transom whose bottom sweeps up from the run; high in it,
// under the flight deck's overhang, the wide dark opening of the fantail (the open deck at the hangar level, divided by
// pillars, with a platform and rails), lower down two square doors; the flight deck runs on aft over it all and ends in
// the curved round-down.
const FANTAIL = { z: 16.5, y0: 20.8, y1: 28.9, d: 9 };
function transomGeometry(stern) {
  // stern: the hull's after station, keel to the gallery deck, as [x, y, halfBreadth]
  const pos = [], idx = [], NZ = 40;
  const rows = stern.map((p) => p);
  for (let j = 0; j < rows.length; j++) for (let k = 0; k <= NZ; k++) { const p = rows[j]; pos.push(p[0], p[1], p[2] * (k / NZ * 2 - 1)); }
  for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < NZ; k++) {
    const a = j * (NZ + 1) + k, b = a + 1, c = a + NZ + 1, d = c + 1;
    const cy = (rows[j][1] + rows[j + 1][1]) / 2, cz = ((k + 0.5) / NZ * 2 - 1) * (rows[j][2] + rows[j + 1][2]) / 2;
    if (cy > FANTAIL.y0 && cy < FANTAIL.y1 && Math.abs(cz) < FANTAIL.z) continue;   // the fantail's mouth
    idx.push(a, c, b, b, c, d);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// the recesses behind the openings: open boxes, seen from outside, with a lip standing proud of the plating
function recess(x0, x1, y0, y1, zOut, zIn) {
  const g = new BoxGeometry(x1 - x0, y1 - y0, Math.abs(zOut - zIn)).toNonIndexed();
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (zOut + zIn) / 2);
  const p = g.attributes.position, keep = [];
  for (let t = 0; t < p.count; t += 3) {
    if ([0, 1, 2].every((k) => Math.abs(p.getZ(t + k) - zOut) < 1e-3)) continue;   // the mouth
    for (let k = 0; k < 3; k++) keep.push(p.getX(t + k), p.getY(t + k), p.getZ(t + k));
  }
  const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(keep, 3)); o.computeVertexNormals();
  return o;
}

// the bulb: part of the stem, not stuck on. Its nose is a blunt round dome low on the forefoot; aft of its widest
// section it runs out long and fine and fairs into the forefoot and the keel (the after half sinks into the hull's
// entrance), its top below the old waterline. With her trim the whole bulb lies under the sea (checked: its top
// stays more than 1.5 m below the mean level and below the lowest trough).
export const BULB = { x: 316.0, y: 4.3, rx: 7.5, ry: 3.3, rz: 3.0 };
export function bulbGeometry() {
  const g = new SphereGeometry(1, 48, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (x < 0) {   // the run aft: longer, flattening down into the keel, narrowing into the entrance
      const u = -x; x *= 2.6; y = y * (1 - 0.35 * u) - 0.3 * u; z *= 1 - 0.3 * u;
    } else y -= 0.08 * x * x;   // the nose droops a little, as the forefoot sweeps down into it
    p.setXYZ(i, BULB.x + x * BULB.rx, BULB.y + y * BULB.ry, z * BULB.rz);
  }
  g.computeVertexNormals();
  return g;
}

// the flight deck: a slab cut to the outline, with the deck lifts' edges and its thickness showing the catwalks
function deckGeometry() {
  const sh = new Shape(); DECK_SHAPE.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  const g = new ExtrudeGeometry(sh, { depth: DECK - DECK_UNDER, bevelEnabled: false, curveSegments: 1 });
  // shape (x, -z) -> ship xz; extrude depth -> up (a proper rotation, so the faces keep their winding)
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = -p.getY(i), e = p.getZ(i);
    p.setXYZ(i, x, DECK_UNDER + e, z);
    uv.setXY(i, x / L, (z + 46.5) / 78);
  }
  g.computeVertexNormals();
  return g;
}

// the walls of the gallery deck under the overhangs: from the hull's top edge out to the deck edge it is open
// framing in shadow; here a dark underside and a plated band hanging under the deck edge (the catwalks)
function undersideGeometry() {
  const sh = new Shape(); DECK_SHAPE.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  const g = new ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 1 });
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = -p.getY(i), e = p.getZ(i); p.setXYZ(i, x, DECK_UNDER - 2.4 + e, z); }
  // pull the hanging band in so it sits just inside the deck edge
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    if (y < DECK_UNDER - 1) { const s = z > 0 ? 1 : -1; p.setZ(i, z - s * 1.4); }
  }
  g.computeVertexNormals();
  return g;
}

// the round-down: the flight deck's after end, curving down over the transom and overhanging it by ~7 m
function roundDownGeometry() {
  const NX = 10, NZ = 24, pos = [], uv = [], idx = [];
  const zr = (x, s) => s < 0 ? -28 - (x - 1) * 0.12 : 25 + Math.min(1, (x - 1) / 5) * 5.1;
  const drop = (x) => 1.3 * Math.pow(Math.max(0, (6 - x) / 10), 2);
  const put = (x, y, z) => { pos.push(x, y, z); uv.push(x / L, (z + 46.5) / 78); };
  for (let i = 0; i <= NX; i++) { const x = 6 - i; for (let k = 0; k <= NZ; k++) { const z = zr(Math.max(1, x), -1) + (zr(Math.max(1, x), 1) - zr(Math.max(1, x), -1)) * k / NZ; put(x, DECK - drop(x), z); } }
  for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const a = i * (NZ + 1) + k, b = a + 1, c = a + NZ + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  // its thickness: the after edge and the two sides, as a dark band
  const top = pos.length / 3;
  const edge = [];
  for (let i = 0; i <= NX; i++) edge.push(i * (NZ + 1));
  for (let k = 1; k <= NZ; k++) edge.push(NX * (NZ + 1) + k);
  for (let i = NX - 1; i >= 0; i--) edge.push(i * (NZ + 1) + NZ);
  for (const e of edge) { put(pos[e * 3], pos[e * 3 + 1], pos[e * 3 + 2]); put(pos[e * 3], pos[e * 3 + 1] - 1.9, pos[e * 3 + 2]); }
  for (let n = 0; n < edge.length - 1; n++) { const a = top + n * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// the port lift, lowered to the hangar deck: a 26 x 16 m platform hanging on the hull's side, its guide rails and
// the girders under it; drawn with its top at the flight deck's height and moved down as one
const LIFT_DROP = 0;
function liftGeometry() {
  const x0 = PORT_LIFT.x0 + 0.4, x1 = PORT_LIFT.x1 - 0.4, zi = -24.4;
  const sh = new Shape(); [[x0, zi], [x1, zi], [x1, outlineZ(x1, -1) + 0.2], [x0, outlineZ(x0, -1) + 0.2]].forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  const g = new ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: false, curveSegments: 1 });
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = -p.getY(i), e = p.getZ(i); p.setXYZ(i, x, DECK - 1.5 + e, z); uv.setXY(i, x / L, (z + 46.5) / 78); }
  g.computeVertexNormals();
  return g;
}
function liftGear() {
  const parts = [], b = (sx, sy, sz, x, y, z, rx = 0) => { const g = new BoxGeometry(sx, sy, sz); g.rotateX(rx); g.translate(x, y, z); parts.push(g); };
  // girders under the platform, across and along
  for (let x = PORT_LIFT.x0 + 2; x < PORT_LIFT.x1 - 1; x += 5.5) b(0.5, 1.1, 14.5, x, DECK_UNDER - 1.0, -31.8);
  b(PORT_LIFT.x1 - PORT_LIFT.x0 - 1, 1.1, 0.5, (PORT_LIFT.x0 + PORT_LIFT.x1) / 2, DECK_UNDER - 1.0, -38.2);
  // the guide rails and their trunks up the hull to the flight deck, either side of the door
  for (const x of [PORT_LIFT.x0 - 0.6, PORT_LIFT.x1 + 0.6]) { b(1.2, DECK - HANGAR_DECK + 3, 1.6, x, (DECK + HANGAR_DECK) / 2 - 1.5, -24.6); b(0.5, 2.2, 3.2, x, DECK - 3.5, -26.4); }
  // the door's head: the deep beam over the opening, with its shadowed underside
  b(PORT_LIFT.x1 - PORT_LIFT.x0 + 1.5, 1.4, 1.2, (PORT_LIFT.x0 + PORT_LIFT.x1) / 2, DECK_UNDER - 0.7, -24.3);
  return mergeGeometries(parts.map((g) => g.toNonIndexed()));
}

// the fantail behind the transom's big opening: its floor running out as a platform, the pillars, a rail, and gear
function fantailGeometry() {
  const parts = [], b = (sx, sy, sz, x, y, z) => { const g = new BoxGeometry(sx, sy, sz); g.translate(x, y, z); parts.push(g.toNonIndexed()); };
  b(2.6, 0.45, FANTAIL.z * 2 + 1, 1.9, FANTAIL.y0 - 0.2, 0);                       // the platform, standing out aft
  for (const z of [-11.2, -5.6, 0, 5.6, 11.2]) b(0.9, FANTAIL.y1 - FANTAIL.y0, 0.9, 3.6, (FANTAIL.y0 + FANTAIL.y1) / 2, z);   // pillars
  b(0.12, 0.12, FANTAIL.z * 2, 0.75, FANTAIL.y0 + 1.1, 0); b(0.12, 0.12, FANTAIL.z * 2, 0.75, FANTAIL.y0 + 0.6, 0);   // rails
  for (let z = -FANTAIL.z + 0.5; z < FANTAIL.z; z += 1.6) b(0.1, 1.1, 0.1, 0.75, FANTAIL.y0 + 0.55, z);
  // gear inside, half in shadow: capstans, lockers, a hose reel
  for (const [z, w] of [[-13, 2.4], [-8.5, 1.6], [7.5, 2.2], [13.2, 1.8]]) b(2.0, 1.6, w, 9.0, FANTAIL.y0 + 0.8, z);
  for (const z of [-3, 3]) { const c = new CylinderGeometry(0.7, 0.8, 1.2, 12); c.translate(6.5, FANTAIL.y0 + 0.6, z); parts.push(c.toNonIndexed()); }
  // the two lower doors in the transom: their frames
  return mergeGeometries(parts.map((g) => { g.deleteAttribute('uv'); return g; }));
}

// sponsons: the boxes that carry the overhangs and the gun and missile mounts (shown unmanned and still)
function sponsons() {
  const parts = [];
  // each a platform in plan with well rounded outboard corners (as the photos show them), plated down its sides
  const box = (x0, x1, z0, z1, y0, y1) => {
    const r = Math.min(3.2, (x1 - x0) / 3, (z1 - z0) / 2.2), sh = new Shape();
    const pts = []; const arc = (cx, cz, a0) => { for (let k = 0; k <= 4; k++) { const a = a0 + k / 4 * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } };
    arc(x1 - r, z1 - r, 0); arc(x0 + r, z1 - r, Math.PI / 2); arc(x0 + r, z0 + r, Math.PI); arc(x1 - r, z0 + r, Math.PI * 1.5);
    pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
    const g = new ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 }), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), y0 + p.getZ(i), -p.getY(i));
    g.deleteAttribute('uv'); g.computeVertexNormals(); parts.push(g.toNonIndexed());
  };
  // port: under the angled deck's overhang, aft and forward
  box(8, 34, -30, -21, 21, DECK_UNDER - 2.2);
  box(150, 192, -44, -22, 23.5, DECK_UNDER - 2.2);
  box(60, 96, -36, -22.5, 24.5, DECK_UNDER - 2.2);
  box(240, 270, -23, -18, 22, DECK_UNDER - 2.2);
  // starboard
  box(6, 30, 21, 29, 22, DECK_UNDER - 2.2);
  box(200, 232, 22, 30.5, 23, DECK_UNDER - 2.2);
  box(270, 296, 17, 23, 24, DECK_UNDER - 2.2);
  // the struts and knees under the overhangs
  // the sponsons' sloping undersides, plated back to the hull below them
  for (const [x0, x1, ze, yt, sd] of [[8, 34, -30, 21, -1], [150, 192, -44, 23.5, -1], [60, 96, -36, 24.5, -1], [240, 270, -23, 22, -1], [6, 30, 29, 22, 1], [200, 232, 30.5, 23, 1]]) {
    const zh = sd * hb((x0 + x1) / 2, yt - 3.5), w = Math.abs(ze - zh), h = 3.5;
    const g = new BoxGeometry(x1 - x0 - 1, 0.35, Math.hypot(w, h)); g.rotateX(sd * Math.atan2(h, w)); g.translate((x0 + x1) / 2, yt - h / 2, (ze + zh) / 2); parts.push(g);
  }
  for (let x = 102; x < 186; x += 12) { if (x > PORT_LIFT.x0 - 2 && x < PORT_LIFT.x1 + 2) continue; const zs = outlineZ(x, -1); const g = new BoxGeometry(0.6, 2.6, Math.abs(zs) - 22); g.rotateX(0.3); g.translate(x, 26.6, (zs - 22) / 2 + 0.3); parts.push(g); }
  return mergeGeometries(parts.map((g) => { const n = g.index ? g.toNonIndexed() : g; if (n.attributes.uv) n.deleteAttribute('uv'); return n; }));
}

// the catwalks round the flight deck's edge, as every photo from above shows them: a narrow grated walkway hung some
// 1.7 m below the deck edge and outboard of it, a railing along its outer side on posts every 1.5 m, brackets under it
// back to the side, and the safety nets: a dark mesh sloping out and a little up from the deck edge over the walkway.
// Not at the lifts, the island, the square-cut bow and the stern's round-down.
const CATWALK_SKIP = (x, side) => x < 10 || x > 328 || (side < 0 && x > PORT_LIFT.x0 - 1 && x < PORT_LIFT.x1 + 1)
  || (side > 0 && (STBD_LIFTS.some((l) => x > l.x0 - 1 && x < l.x1 + 1) || (x > ISLAND.x0 - 2 && x < ISLAND.x1 + 2)));
function catwalks() {
  const walk = [], net = [], posts = [];
  const quad = (arr, a, b, c, d) => arr.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < OUTLINE.length; i++) {
    const [x0, z0] = OUTLINE[i], [x1, z1] = OUTLINE[(i + 1) % OUTLINE.length];
    const L = Math.hypot(x1 - x0, z1 - z0); if (L < 2) continue;
    const nx = (z1 - z0) / L, nz = -(x1 - x0) / L;   // outward
    const side = (z0 + z1) / 2 < 0 ? -1 : 1;
    const n = Math.ceil(L / 3);
    for (let k = 0; k < n; k++) {
      const u0 = k / n, u1 = (k + 1) / n, xa = x0 + (x1 - x0) * u0, za = z0 + (z1 - z0) * u0, xb = x0 + (x1 - x0) * u1, zb = z0 + (z1 - z0) * u1;
      if (CATWALK_SKIP((xa + xb) / 2, side)) continue;
      const yW = DECK - 1.7, w = 1.6;
      const P = (x, z, o, y) => [x + nx * o, y, z + nz * o];
      quad(walk, P(xa, za, 0, yW), P(xa, za, w, yW), P(xb, zb, w, yW), P(xb, zb, 0, yW));            // the grating
      quad(walk, P(xa, za, w, yW - 0.25), P(xa, za, w, yW), P(xb, zb, w, yW), P(xb, zb, w, yW - 0.25)); // its outer lip
      quad(net, P(xa, za, 0, DECK - 0.15), P(xa, za, w + 0.5, DECK + 0.2), P(xb, zb, w + 0.5, DECK + 0.2), P(xb, zb, 0, DECK - 0.15));
      // the railing's top rail just under the net's edge, and posts
      quad(walk, P(xa, za, w, yW + 1.05), P(xa, za, w, yW + 1.12), P(xb, zb, w, yW + 1.12), P(xb, zb, w, yW + 1.05));
      for (let t = 0; t < 2; t++) { const xx = xa + (xb - xa) * t * 0.5, zz = za + (zb - za) * t * 0.5; posts.push([xx + nx * w, yW, zz + nz * w, nx, nz]); }
    }
  }
  const wg = new BufferGeometry(); wg.setAttribute('position', new Float32BufferAttribute(walk, 3));
  const parts = [wg];
  for (const [x, y, z, nx, nz] of posts) {
    const g = new BoxGeometry(0.09, 1.1, 0.09); g.translate(x, y + 0.55, z); parts.push(g.toNonIndexed());
    const b = new BoxGeometry(0.12, 0.12, 1.9); b.rotateY(Math.atan2(nx, nz)); b.rotateX(0); b.translate(x - nx * 0.8, y - 0.45, z - nz * 0.8); parts.push(b.toNonIndexed());   // a bracket back to the side
  }
  const g = mergeGeometries(parts.map((q) => { if (q.attributes.uv) q.deleteAttribute('uv'); if (q.attributes.normal) q.deleteAttribute('normal'); return q; }));
  g.computeVertexNormals();
  const ng = new BufferGeometry(); ng.setAttribute('position', new Float32BufferAttribute(net, 3));
  const uv = []; for (let i = 0; i < net.length / 3; i++) { const x = net[i * 3], z = net[i * 3 + 2], y = net[i * 3 + 1]; uv.push((x + z * 0.3) / 0.35, (y - DECK + 0.15) / 0.35 * 1.2 + (Math.abs(z) % 1)); }
  ng.setAttribute('uv', new Float32BufferAttribute(uv, 2)); ng.computeVertexNormals();
  return { walk: g, net: ng };
}
// the net's mesh: a small tile of knotted cord, most of it open
function netTexture() {
  const N = 32, d = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = Math.min(i % 16, 16 - (i % 16)), b = Math.min(j % 16, 16 - (j % 16)), on = Math.min(a, b) < 1.6 ? 255 : 0;
    d.set([40, 42, 44, on], (j * N + i) * 4);
  }
  const t = new DataTexture(d, N, N, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearFilter; t.needsUpdate = true;
  return t;
}
// the port anchor, housed in its hawse high in the bow's flare: a stockless anchor, its shank up the pipe, the crown
// and the two broad flukes lying against the plating in a recess, the pipe's lip standing out round the shank
function anchorGeometry() {
  const x = 311, y = 24.5, z = -hb(x, y), parts = [];
  const lip = new CylinderGeometry(1.25, 1.35, 0.9, 16, 1, true); lip.rotateX(Math.PI / 2); lip.translate(x, y, z - 0.2); parts.push(lip.toNonIndexed());
  const shank = new BoxGeometry(0.55, 4.2, 0.55); shank.translate(x, y - 2.0, z - 0.45); parts.push(shank.toNonIndexed());
  const crown = new BoxGeometry(3.4, 0.9, 0.9); crown.translate(x, y - 4.3, z - 0.6); parts.push(crown.toNonIndexed());
  for (const s of [-1, 1]) { const f = new BoxGeometry(1.2, 2.4, 0.5); f.rotateZ(s * 0.32); f.translate(x + s * 1.3, y - 3.2, z - 0.75); parts.push(f.toNonIndexed()); }
  const g = mergeGeometries(parts.map((q) => { if (q.attributes.uv) q.deleteAttribute('uv'); return q; }));
  // lean it with the flare: the side slopes out going up
  return g;
}

// four propellers (five skewed blades, ~6.6 m across), the outer pair further forward, each on a long shaft held by a
// V-strut; two rudders, one behind each inner propeller, streamlined in section; the shafts' bossings where they leave
// the hull
export const SCREWS = [[34, -13.8], [34, 13.8], [21, -6.6], [21, 6.6]];
function running() {
  const parts = [];
  const push = (g) => { const n = g.index ? g.toNonIndexed() : g; if (n.attributes.uv) n.deleteAttribute('uv'); parts.push(n); };
  for (const [x, z] of SCREWS) {
    const yHull = keelY(x), y = yHull - 4.0, s = Math.sign(z);
    // hub and cone
    const hub = new CylinderGeometry(0.75, 1.05, 2.6, 16); hub.rotateZ(Math.PI / 2); hub.translate(x, y, z); push(hub);
    const cone = new CylinderGeometry(0.02, 0.75, 1.5, 16); cone.rotateZ(Math.PI / 2); cone.translate(x - 2.05, y, z); push(cone);
    // five blades: thin, broad, skewed back at the tips, set at a pitch
    for (let k = 0; k < 5; k++) {
      const bl = new SphereGeometry(1, 14, 8); bl.scale(0.16, 1.55, 0.78); bl.translate(0, 1.85, 0.25);
      const sk = new Matrix4().makeShear(0, 0, 0, 0.32 * s, 0, 0); bl.applyMatrix4(sk);    // skew
      bl.rotateY(0.62 * s); bl.rotateX(k * Math.PI * 2 / 5 + (z > 0 ? 0.3 : 0.9)); bl.translate(x - 0.2, y, z); push(bl);
    }
    // the shaft, rising gently forward into the hull, and its bossing
    const len = 52, rise = (keelY(x + len) - yHull) + 3.2;
    const sh = new CylinderGeometry(0.42, 0.42, len, 10); sh.rotateZ(Math.PI / 2 - Math.atan2(rise, len)); sh.translate(x + len / 2 + 1, y + rise / 2, z * 0.94); push(sh);
    // V-strut just forward of the screw: two legs from the hull to the shaft's barrel
    const bx = x + 4.5;
    const barrel = new CylinderGeometry(0.7, 0.7, 3.0, 12); barrel.rotateZ(Math.PI / 2); barrel.translate(bx, y + 0.25, z * 0.99); push(barrel);
    for (const lean of [-0.42, 0.42]) {
      const h = keelY(bx) - y + 0.5, leg = new BoxGeometry(1.8, h / Math.cos(lean), 0.35); leg.rotateX(lean); leg.translate(bx, y + h / 2, z - Math.tan(lean) * h / 2); push(leg);
    }
  }
  // the rudders: tall streamlined blades hung from the run behind the inner screws, their stocks into the hull
  for (const z of [-6.6, 6.6]) {
    const foil = new Shape(); const C = 7.6, T = 1.25;
    for (let i = 0; i <= 16; i++) { const u = i / 16, xx = C * u, tt = T * 2.6 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4); i ? foil.lineTo(xx, tt / 2) : foil.moveTo(xx, tt / 2); }
    for (let i = 16; i >= 0; i--) { const u = i / 16, xx = C * u, tt = T * 2.6 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4); foil.lineTo(xx, -tt / 2); }
    const H = 9.5, r = new ExtrudeGeometry(foil, { depth: H, bevelEnabled: false, curveSegments: 1 });
    r.rotateX(-Math.PI / 2);                 // extrude up the y axis; leading edge at +x after the flip below
    r.rotateY(Math.PI); r.translate(12 + C / 2 + 1.0, keelY(12) - H + 0.3, z); push(r);
    const stock = new CylinderGeometry(0.5, 0.5, 2.5, 10); stock.translate(12 + 1.8, keelY(12) + 0.6, z); push(stock);
  }
  return mergeGeometries(parts);
}

// ------------------------------------------------------------------ the steel
// The paint is drawn in the shader from the position on the ship, with the noise texture for its variation.
const STEEL_GLSL = /* glsl */`
  varying vec3 vSL; varying vec3 vSN;
  #ifndef UW_DECL
  uniform sampler2D uNoise; uniform float uTime;
  #endif
  uniform float uHot;
  uniform vec4 uSoot[4];
  float hn(vec2 p) { return texture2D(uNoise, p).r; }
  ${RIM_GLSL}
  vec3 steelCol(vec3 p, vec3 n, out float rough, out float hot) {
    vec2 q = abs(n.z) > 0.6 ? p.xy : (abs(n.y) > 0.6 ? p.xz : p.zy);
    // haze grey, plate by plate a little different (patches of new paint, weathered old paint)
    vec2 plate = floor(vec2(q.x / 8.0, q.y / 2.6));
    float pv = fract(sin(dot(plate, vec2(12.9898, 78.233))) * 43758.5453);
    float big = hn(q * 0.004 + 0.1), mid = hn(q * 0.03), fine = texture2D(uNoise, q * 0.4).g;
    vec3 c = vec3(0.36, 0.38, 0.405) * (0.9 + 0.12 * pv + 0.16 * (big - 0.5) + 0.08 * (fine - 0.5));
    float patchy = smoothstep(0.6, 0.66, hn(floor(q / vec2(6.0, 3.0)) * 0.11 + 0.37));
    c = mix(c, c * vec3(0.84, 0.87, 0.9), patchy * 0.8);
    // welds between the plates
    vec2 fq = fract(vec2(q.x / 8.0, q.y / 2.6));
    float weld = (1.0 - smoothstep(0.0, 0.012, min(fq.x, 1.0 - fq.x))) + (1.0 - smoothstep(0.0, 0.03, min(fq.y, 1.0 - fq.y)));
    c *= 1.0 - 0.1 * clamp(weld, 0.0, 1.0);
    // streaks of rust and grime running down from the scuppers and the gallery deck
    float col = hn(vec2(q.x * 0.11, 0.3)) * hn(vec2(q.x * 0.023, 0.71));
    float run = smoothstep(0.42, 0.75, col) * smoothstep(0.0, 1.0, (p.y - 13.0) / 14.0) * (0.6 + 0.4 * hn(vec2(q.x * 0.5, q.y * 0.02)));
    c = mix(c, vec3(0.3, 0.2, 0.14), run * 0.42);
    c *= 1.0 - 0.18 * smoothstep(0.55, 0.8, mid) * (1.0 - smoothstep(10.0, 30.0, p.y));
    rough = 0.62 + 0.18 * mid;
    // the gallery deck under the flight deck's edge: dark openings, bays and doors between the plated panels
    if (abs(n.z) > 0.55 && p.y > 22.5 && p.y < 28.8 && p.x > 8.0 && p.x < 300.0) {
      float cell = floor(p.x / 11.0); float hv = fract(sin(cell * 91.7 + (n.z > 0.0 ? 3.0 : 0.0)) * 43758.5);
      float fx = fract(p.x / 11.0), top = 23.2 + hv * 1.6;
      if (hv > 0.4 && fx > 0.1 && fx < 0.92 - hv * 0.35 && p.y > top) { c = vec3(0.03, 0.032, 0.035) * (0.5 + 0.9 * (p.y - top) / 5.0); rough = 0.95; }
      else if (hv > 0.4 && fx > 0.08 && fx < 0.94 - hv * 0.35 && p.y > top - 0.25) c *= 0.6;
    }
    // the side below the gallery: a row of small square ports at the hangar deck's level (in groups, with gaps), a
    // second sparser row lower down, scuppers weeping rust, recessed boat and stores bays with their sills, and the
    // deep shade under the flight deck's overhang
    if (abs(n.z) > 0.55 && p.y > 13.6 && p.y < 22.4) {
      float side = n.z > 0.0 ? 1.0 : 0.0;
      float grp = fract(sin(floor(p.x / 23.0) * 17.3 + side * 5.1) * 43758.5);
      vec2 cp = vec2(fract(p.x / 2.9), (p.y - 19.2) / 0.55);
      if (grp > 0.3 && abs(cp.y) < 1.0 && cp.x > 0.38 && cp.x < 0.62) { c = vec3(0.05, 0.055, 0.06); rough = 0.2; }
      vec2 cp2 = vec2(fract(p.x / 5.3 + 0.3), (p.y - 16.0) / 0.45);
      if (grp > 0.65 && abs(cp2.y) < 1.0 && cp2.x > 0.42 && cp2.x < 0.58) { c = vec3(0.05, 0.055, 0.06); rough = 0.2; }
      // scuppers just under the gallery, each with a rust tear
      float sx = fract(p.x / 7.7 + side * 0.4); float sid = floor(p.x / 7.7);
      if (abs(sx - 0.5) < 0.035 && abs(p.y - 21.6) < 0.18) c = vec3(0.04);
      else if (abs(sx - 0.5) < 0.05 * (1.0 + (21.6 - p.y) * 0.08) && p.y < 21.6) c = mix(c, vec3(0.3, 0.19, 0.12), 0.45 * exp(-(21.6 - p.y) * 0.22) * step(0.35, fract(sin(sid * 7.1) * 99.0)));
      // the overhang's shade: darkest right under the deck edge, and on the stern quarter's tall face
      c *= mix(1.0, 0.62, smoothstep(16.0, 22.3, p.y));
    }
    // the knuckle where the hull meets the gallery, and a rubbing strake
    c *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.2, abs(p.y - 22.4))) - 0.15 * (1.0 - smoothstep(0.0, 0.12, abs(p.y - 16.8)));
    // hawse pipes in the bow, with rust weeping from them
    if (p.x > 300.0 && abs(n.z) > 0.3) { vec2 d = vec2((p.x - 311.0) / 1.7, (p.y - 24.5) / 1.3); float dd = dot(d, d); if (dd < 1.0) c = vec3(0.03); else if (d.y < 0.0 && abs(d.x) < 0.8) c = mix(c, vec3(0.32, 0.18, 0.1), 0.6 * exp(d.y * 0.25)); }
    // the transom: darker below the fantail's overhang, streaked with rust from its scuppers
    if (n.x < -0.7) { c *= mix(1.0, 0.7, smoothstep(14.0, 20.5, p.y)); c = mix(c, vec3(0.3, 0.2, 0.14), 0.35 * smoothstep(0.55, 0.8, hn(vec2(p.z * 0.4, 0.2))) * smoothstep(12.0, 20.0, p.y)); }
    // the old waterline: black boot-top, red anti-fouling below, with the salt stain above
    float bt0 = 10.6 + (hn(vec2(q.x * 0.05, 0.5)) - 0.5) * 0.15, bt1 = 13.4;
    if (p.y < bt1 && abs(n.y) < 0.95) {
      c = p.y > bt0 ? vec3(0.06, 0.065, 0.07) * (0.9 + 0.2 * mid) : vec3(0.34, 0.11, 0.085) * (0.8 + 0.3 * big + 0.15 * fine);
      rough = 0.7;
    }
    if (n.y < -0.6 && p.y < 3.0) c = vec3(0.3, 0.1, 0.08) * (0.8 + 0.3 * big);
    c = mix(c, c * 1.15 + 0.04, smoothstep(13.4, 13.8, p.y) * (1.0 - smoothstep(13.8, 17.0, p.y)) * 0.6);
    // soot above and round the fires
    float s = 0.0;
    for (int i = 0; i < 4; i++) {
      vec4 S = uSoot[i]; if (S.w <= 0.0) continue;
      vec3 d = p - S.xyz; d.y = d.y > 0.0 ? d.y * 0.35 : d.y * 2.0;
      s = max(s, exp(-dot(d, d) / (S.w * S.w)) * (0.75 + 0.25 * hn(p.xy * 0.08 + p.z * 0.05)));
    }
    c = mix(c, vec3(0.025, 0.022, 0.02), clamp(s * 1.25, 0.0, 1.0));
    rough = mix(rough, 0.95, s);
    // the torn hole: blackened and blistered plates round it, soot streaming up the side above, a thin glowing edge
    hot = 0.0;
    if (p.z < -5.0) {
      vec2 hq = (p.xy - vec2(${HOLE.x.toFixed(1)}, ${HOLE.y.toFixed(1)})) / vec2(${HOLE.rx.toFixed(1)}, ${HOLE.ry.toFixed(1)});
      float ang = atan(hq.y, hq.x);
      float rim = length(hq) - rimR(ang);
      vec2 hu = hq; hu.y = hq.y > 0.0 ? hq.y * 0.45 : hq.y * 1.4; hu.x *= 1.0 + max(0.0, hq.y) * 0.25;
      float burnt = 1.0 - smoothstep(0.1, 1.9, length(hu) - 1.0 + (hn(p.xy * 0.09) - 0.5) * 0.9);
      c = mix(c, vec3(0.035, 0.03, 0.026), burnt);
      c = mix(c, vec3(0.3, 0.16, 0.09), (1.0 - smoothstep(0.0, 0.7, rim)) * smoothstep(0.5, 0.8, hn(p.xy * 0.7)) * 0.6);   // blistered, rusting
      hot = (1.0 - smoothstep(0.0, 0.07, rim)) * smoothstep(-0.14, -0.03, rim) * smoothstep(0.35, 0.65, hn(vec2(ang * 0.7, 0.4))) * (0.5 + 0.5 * hn(vec2(ang * 3.0, uTime * 0.3)));
      rough = mix(rough, 0.95, burnt);
    }
    return c;
  }`;

export function steelMaterial(U, opts = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0.1, side: opts.side ?? 0 });
  m.userData.soot = U.uSoot;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNoise = U.uNoise; sh.uniforms.uSoot = U.uSoot; sh.uniforms.uHot = U.uHot; sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSL; varying vec3 vSN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSL = position; vSN = normal;
        #ifdef USE_INSTANCING
          vSL = (instanceMatrix * vec4(position, 1.0)).xyz; vSN = mat3(instanceMatrix) * normal;
        #endif
        ${opts.offset ? `vSL += vec3(${opts.offset.map((v) => v.toFixed(2)).join(',')});` : ''}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + STEEL_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float sRough, sHot; vec3 sc = steelCol(vSL, normalize(vSN), sRough, sHot);
        ${opts.hole ? `if (vSL.z < -5.0) { vec2 hq = (vSL.xy - vec2(${HOLE.x.toFixed(1)}, ${HOLE.y.toFixed(1)})) / vec2(${HOLE.rx.toFixed(1)}, ${HOLE.ry.toFixed(1)});
          if (length(hq) < rimR(atan(hq.y, hq.x))) discard; }` : ''}
        diffuseColor.rgb *= sc ${opts.tint ? `* vec3(${opts.tint.map((v) => v.toFixed(3)).join(',')})` : ''};`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = sRough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        // the plating is not flat: each plate dished in a little between its frames (the "hungry horse" look every old
        // hull shows in low light), and dents here and there; as a bump on the shading normal
        {
          vec3 nS = normalize(vSN);
          vec2 q = abs(nS.z) > 0.6 ? vSL.xy : (abs(nS.y) > 0.6 ? vSL.xz : vSL.zy);
          vec2 f = fract(vec2(q.x / 2.6, q.y / 2.6)) * 2.0 - 1.0;   // between frames ~2.6 m apart
          float dish = (1.0 - f.x * f.x) * (1.0 - f.y * f.y);
          float dn = texture2D(uNoise, q * 0.045).g;
          float h = -dish * (0.025 + 0.03 * dn) - smoothstep(0.72, 0.92, texture2D(uNoise, q * 0.021 + 0.3).r) * 0.1 * dish;
          vec2 dH = vec2(dFdx(h), dFdy(h));
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 R1 = cross(sy, normal), R2 = cross(normal, sx);
          float det = dot(sx, R1);
          normal = normalize(abs(det) * normal - sign(det) * (dH.x * R1 + dH.y * R2) * 1.0);
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1.0, 0.36, 0.08) * sHot * uHot * 3.0;`);
  };
  m.customProgramCacheKey = () => 'steel' + (opts.hole ? 'h' : '') + (opts.tint ? 't' : '') + (opts.offset ? 'o' : '') + (opts.side ?? 0);
  return m;
}

// ------------------------------------------------------------------ the ship's hull, as a group in ship coordinates
export function buildHull(U, deckTex, underwater) {
  const group = new Group();
  const steel = underwater(steelMaterial(U, { hole: true, side: DoubleSide }), U, { tag: 'hull' });
  const hg0 = hullGeometry();
  const hull = new Mesh(hg0.g, steel); group.add(hull);
  const bulb = new Mesh(bulbGeometry(), steel); group.add(bulb);
  const plain = underwater(steelMaterial(U, { side: DoubleSide }), U, { tag: 'plain' });
  group.add(new Mesh(transomGeometry(hg0.stern), plain));
  const runGear = new Mesh(running(), underwater(steelMaterial(U, { tint: [0.75, 0.55, 0.42] }), U, { tag: 'run' })); group.add(runGear);
  const spon = new Mesh(sponsons(), underwater(steelMaterial(U, { tint: [0.72, 0.73, 0.75] }), U, { tag: 'spon' })); group.add(spon);
  const under = new Mesh(undersideGeometry(), underwater(steelMaterial(U, { tint: [0.55, 0.56, 0.58] }), U, { tag: 'und' })); group.add(under);
  group.add(new Mesh(liftGear(), underwater(steelMaterial(U, { tint: [0.6, 0.61, 0.63] }), U, { tag: 'lgear' })));
  { const cw = catwalks();
    group.add(new Mesh(cw.walk, underwater(steelMaterial(U, { tint: [0.62, 0.63, 0.65], side: DoubleSide }), U, { tag: 'walk' })));
    const nm = new MeshStandardMaterial({ map: netTexture(), alphaTest: 0.4, side: DoubleSide, roughness: 0.9, color: 0x9a9ea2 });
    const nmesh = new Mesh(cw.net, underwater(nm, U, { tag: 'net' })); group.add(nmesh);
    group.add(new Mesh(anchorGeometry(), underwater(steelMaterial(U, { tint: [0.55, 0.5, 0.48] }), U, { tag: 'anch' }))); }

  // the recesses behind the bays and the fantail: dark painted steel, lit only by what comes in at the mouth
  const recessMat = underwater(new MeshStandardMaterial({ color: 0x2a2c2f, roughness: 0.85, metalness: 0.2, side: DoubleSide }), U, { tag: 'rec' });
  const recs = [];
  for (const B of BAYS) {
    if (!B.got) continue; const { x0, x1, y0, y1 } = B.got, xm = (x0 + x1) / 2;
    let out = 0; for (let x = x0; x <= x1; x += 1) for (let y = y0; y <= y1; y += 1) out = Math.max(out, hb(x, y));
    recs.push(recess(x0, x1, y0, y1, B.side * (out + 0.3), B.side * (hb(xm, (y0 + y1) / 2) - B.d)));
    // a sill standing out under each bay, and a hood over it
    const sill = new BoxGeometry(x1 - x0 + 1.2, 0.3, 1.3); sill.translate(xm, y0 - 0.1, B.side * (hb(xm, y0) + 0.5)); recs.push(sill.toNonIndexed());
    const hood = new BoxGeometry(x1 - x0 + 1.6, 0.35, 1.6); hood.translate(xm, y1 + 0.2, B.side * (hb(xm, y1) + 0.6)); recs.push(hood.toNonIndexed());
  }
  { // the fantail: its mouth faces aft (-x)
    const g = new BoxGeometry(FANTAIL.d, FANTAIL.y1 - FANTAIL.y0, FANTAIL.z * 2).toNonIndexed(); g.translate(3 + FANTAIL.d / 2 - 0.3, (FANTAIL.y0 + FANTAIL.y1) / 2, 0);
    const p = g.attributes.position, keep = [];
    for (let t = 0; t < p.count; t += 3) { if ([0, 1, 2].every((k) => Math.abs(p.getX(t + k) - 2.7) < 1e-3)) continue; for (let k = 0; k < 3; k++) keep.push(p.getX(t + k), p.getY(t + k), p.getZ(t + k)); }
    const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(keep, 3)); o.computeVertexNormals(); recs.push(o);
    // the two lower doors in the transom, as shallow recesses
    for (const z of [-8.5, 8.5]) { const d = new BoxGeometry(1.2, 2.6, 3.2).toNonIndexed(); d.translate(3.3, 16.6, z); recs.push(d); }
  }
  group.add(new Mesh(mergeGeometries(recs.map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals(); return g; })), recessMat));
  group.add(new Mesh(fantailGeometry(), underwater(steelMaterial(U, { tint: [0.7, 0.71, 0.73] }), U, { tag: 'fant' })));

  // the flight deck itself, with its painted markings and non-skid (deck.js) and soot near the fires
  const deckMat = new MeshStandardMaterial({ map: deckTex.map, roughnessMap: deckTex.rough, roughness: 1, metalness: 0.05, color: 0xffffff, side: DoubleSide });
  deckMat.onBeforeCompile = (sh) => {
    sh.uniforms.uSoot = U.uSoot; sh.uniforms.uNoise = U.uNoise; sh.uniforms.uWet = U.uWet;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDL; varying float vSide;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDL = position; vSide = step(0.5, abs(normal.x) + abs(normal.z));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vDL; varying float vSide; uniform vec4 uSoot[4]; uniform vec4 uWet;
        #ifndef UW_DECL
        uniform sampler2D uNoise;
        #endif`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb *= 0.74;   // the non-skid is dark: darker than the haze-grey hull in every photo from above
        if (vSide > 0.5) diffuseColor.rgb = vec3(0.16, 0.165, 0.17) * (0.8 + 0.4 * texture2D(uNoise, vDL.xy * vec2(0.05, 0.6)).r);
        float s = 0.0;
        for (int i = 0; i < 4; i++) { vec4 S = uSoot[i]; if (S.w <= 0.0) continue; vec3 d = vDL - S.xyz; s = max(s, exp(-dot(d.xz, d.xz) / (S.w * S.w * 2.2))); }
        s *= 0.7 + 0.5 * texture2D(uNoise, vDL.xz * 0.05).g;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02), clamp(s, 0.0, 1.0));
        // wet: the after deck the sea is washing over, and the low port side next to it
        float wet = clamp(smoothstep(uWet.y, uWet.x, vDL.x) + smoothstep(uWet.z, uWet.w, -vDL.z) * 0.7 * smoothstep(uWet.y + 80.0, uWet.x, vDL.x), 0.0, 1.0) * smoothstep(0.1, 0.8, texture2D(uNoise, vDL.xz * 0.013).b + 0.2);
        diffuseColor.rgb *= 1.0 - 0.45 * wet;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.32, wet * 0.8);`);
  };
  const deckUW = underwater(deckMat, U, { tag: 'deck' });
  const deck = new Mesh(deckGeometry(), deckUW); group.add(deck);
  group.add(new Mesh(roundDownGeometry(), deckUW));
  // (the port lift is raised: its platform is part of the deck slab; the open door into the hangar shows under it)

  // the hangar inside: dark, lit by the fire burning in it behind the port lift's door and by the hole's fire
  const hangarMat = underwater(new MeshStandardMaterial({ color: 0x18191a, roughness: 0.9, side: BackSide }), U, { tag: 'hang' });
  hangarMat.onBeforeCompile = ((prev) => (sh, r) => {
    prev(sh, r);
    sh.uniforms.uHot = U.uHot;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHg = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHg; uniform float uHot;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 f = vHg - vec3(${((PORT_LIFT.x0 + PORT_LIFT.x1) / 2).toFixed(1)}, ${HANGAR_DECK.toFixed(1)}, -14.0);
          float g = exp(-dot(f, f) / 700.0) * smoothstep(0.3, 0.8, texture2D(uNoise, vHg.xy * 0.06 + vec2(0.0, -uTime * 0.25)).r * 0.7 + texture2D(uNoise, vHg.zy * 0.08 + vec2(uTime * 0.04, -uTime * 0.3)).g * 0.6);
          totalEmissiveRadiance += vec3(1.0, 0.32, 0.06) * g * uHot * 0.55 * (0.6 + 0.4 * smoothstep(${(HANGAR_DECK + 7).toFixed(1)}, ${HANGAR_DECK.toFixed(1)}, vHg.y)); }`);
  })(hangarMat.onBeforeCompile);
  const hg = new BoxGeometry(190, 8.0, 38); hg.translate(165, HANGAR_DECK + 4.0, 0);
  const hangar = new Mesh(hg, hangarMat); group.add(hangar);

  // white life-raft canisters in their racks along the catwalks under the deck edge
  const canG = new CylinderGeometry(0.42, 0.42, 1.5, 10); canG.rotateX(Math.PI / 2);
  const cans = [];
  const rack = (x0, x1, side, y) => { for (let x = x0; x < x1; x += 1.25) { const z = outlineZ(x, side) - side * 1.1; cans.push([x, y, z]); } };
  rack(36, 92, -1, DECK_UNDER - 1.4); rack(214, 252, -1, DECK_UNDER - 1.4); rack(262, 300, -1, DECK_UNDER - 1.4);
  rack(176, 222, 1, DECK_UNDER - 1.4); rack(30, 58, 1, DECK_UNDER - 1.4); rack(120, 140, 1, DECK_UNDER - 1.4);
  const canMat = underwater(new MeshStandardMaterial({ color: 0xd9d6cc, roughness: 0.5 }), U, { tag: 'can' });
  const canIM = new InstancedMesh(canG, canMat, cans.length);
  const m4 = new Matrix4();
  cans.forEach((c, i) => { canIM.setMatrixAt(i, m4.makeTranslation(c[0], c[1] + (i % 2) * 0.9, c[2])); });
  group.add(canIM);

  return { group, hull, deck, cans: canIM, canList: cans };
}
