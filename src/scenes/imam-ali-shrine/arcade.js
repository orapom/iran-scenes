// The kit of one bay of the courtyard's two-storey arcade, in the bay's own frame: x along the side (bay centre at
// 0), y up from the paving, the courtyard face at z = 0 and the building running back into -z. A bay is:
//   - the tiled front (one painted sheet, arcade-sheet.js) with the two arched openings cut through it;
//   - below, the iwan: a pointed-vaulted recess (ARC.low), white plaster with painted medallions (n13), its back wall
//     pierced by the door of the room behind and an arched window over it (e06), some closed by a wooden screen (a02);
//   - the room behind (each a domed chamber, HAYD p.3), plastered, carpeted, enterable;
//   - above, the gallery: a recess (ARC.up) lined with yellow-ground tile, a railing, a door and window at the back;
//   - the roof over it all, and the plain outer face behind.
// arcades.js lays the bays out along the four sides and merges them per material.
import { Shape, Path, ShapeGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute, Matrix4, Vector3, Mesh, TubeGeometry, CatmullRomCurve3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { archPts, rectPts, nicheGeometry } from '../../lib/shrine/arch.js';
import { ARC, ARC_D as DEPTH, WALL_H } from './plan.js';
import { SHEET_W, SHEET_H, LOW_W, LOW_H, LOW_V, LOW_ARC } from './arcade-sheet.js';

const toShape = (pts, Cls = Shape) => { const s = new Cls(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };

// openings that stand on the face's bottom edge (doors, arches) become notches in its outline: as holes they would leave
// slivers across the threshold, which stop a visitor
function notched(outer, holes) {
  const yb = Math.min(...outer.map((p) => p[1])), low = holes.filter((h) => h[0][1] <= yb + 1e-4 && h[h.length - 1][1] <= yb + 1e-4), rest = holes.filter((h) => !low.includes(h)); if (!low.length) return [outer, holes];
  const out = [], left = new Set(low); outer.forEach((p, i) => { out.push(p); const q = outer[(i + 1) % outer.length]; if (Math.abs(p[1] - yb) > 1e-4 || Math.abs(q[1] - yb) > 1e-4) return; const right = q[0] > p[0], [a, b] = right ? [p[0], q[0]] : [q[0], p[0]];
    const on = low.filter((h) => h[0][0] >= a - 1e-4 && h[h.length - 1][0] <= b + 1e-4).sort((g, h) => (g[0][0] - h[0][0]) * (right ? 1 : -1)); for (const h of on) { left.delete(h); out.push(...(right ? h : [...h].reverse())); } });
  return [out, [...rest, ...left]];
}
// a flat face in the plane z, facing +z (flip: facing -z), with holes; uv in metres, or mapped with uvFn(x, y)
export function faceGeometry(outer, holes, z = 0, uvFn = null, flip = false) {
  const xs = outer.map((p) => p[0]), ys = outer.map((p) => p[1]), rect = outer.length === 4 && new Set(xs).size === 2 && new Set(ys).size === 2;
  if (rect && holes.length && !outer.strip) {   // a wall with doors: upright strips, one round each opening, so that no triangle of the wall reaches across a doorway (the walking grid blocks a triangle's whole footprint)
    const X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys), G = [];
    for (const h of holes.map((h) => ({ a: Math.min(...h.map((p) => p[0])), b: Math.max(...h.map((p) => p[0])), hs: [h] })).sort((p, q) => p.a - q.a)) { const l = G[G.length - 1]; if (l && h.a < l.b + 0.1) { l.b = Math.max(l.b, h.b); l.hs.push(...h.hs); } else G.push(h); }
    const out = []; let x = X0; const strip = (a, b, hs) => { if (b - a < 1e-4) return; const o = [[a, Y0], [a, Y1], [b, Y1], [b, Y0]]; o.strip = true; out.push(faceGeometry(o, hs, z, uvFn, flip)); };
    for (const g of G) { const a = Math.max(X0, g.a - 0.03), b = Math.min(X1, g.b + 0.03); strip(x, a, []); strip(a, b, g.hs); x = b; } strip(x, X1, []);
    return mergeGeometries(out);
  }
  [outer, holes] = notched(outer, holes); const s = toShape(outer); for (const h of holes) s.holes.push(toShape(h, Path));
  const g = new ShapeGeometry(s, 4);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, z);
    if (uvFn) { const [u, v] = uvFn(x, y); uv.setXY(i, u, v); }
  }
  if (flip) { const idx = g.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 2]; idx[i + 2] = t; } }
  g.computeVertexNormals();
  return g.toNonIndexed();
}

// a box with outward faces (or inward, for a room seen from inside), uv in metres
export function boxGeometry(x0, x1, y0, y1, z0, z1, inward = false, openZ = false) {
  let g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (openZ) { g.clearGroups(); const a = g.index.array; g.setIndex(Array.from(a.slice(0, 24))); }
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    uv.setXY(i, ax > 0.5 ? p.getZ(i) : p.getX(i), ay > 0.5 ? p.getZ(i) : p.getY(i));
  }
  if (inward) {
    const idx = g.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 2]; idx[i + 2] = t; }
    for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  }
  return g.toNonIndexed();
}

// the outline of a big door through a bay (an arched doorway, w wide, h high)
export const doorPts = (w, h) => archPts(-w / 2, w / 2, 0, h - w * 0.42, h, 10);

// a panel closing an opening (its outline pts) at the plane z, its uv 0..1 over the panel's own box
export function panelGeometry(pts, z) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return faceGeometry(pts, [], z, (x, y) => [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)]);
}

// one bay: lists of geometries by material, in the bay frame.
//   kind 'bay': iwan + room behind + gallery; 'door': a side gate, its iwan opens through to the street;
//   'entry': a doorway through the wall behind (into the riwaq); 'screen': the iwan closed by a wood-and-glass screen
//   (the offices of a03, n13); 'blind': shallow tiled panels in both storeys (the shrine's own faces, a07)
//   depth: how far back the building runs; o.door [w, h]; o.lw: the arches' width
export function bayGeometries(w, kind = 'bay', depth = DEPTH, o = {}) {
  const L = ARC.low, U = ARC.up, hw = w / 2, y1 = ARC.band[1], G = { front: [], niche: [], low: [], panel: [], panelLow: [], upBack: [], lowBack: [], plaster: [], room: [], floor: [], wood: [], glass: [], roof: [], outer: [], led: [], dark: [], rail: [], deck: [], rug: [], screen: [], passage: [], stoneIn: [] };
  const lw = o.lw || Math.min(L.w, w - 0.9), blind = kind === 'blind', entry = kind === 'entry', gate = kind === 'door', bare = kind === 'niche';
  const low = archPts(-lw / 2, lw / 2, 0, L.spring, L.apex, 12), up = archPts(-lw / 2, lw / 2, y1, U.spring, U.apex, 12);
  G.front.push(faceGeometry(rectPts(-hw, hw, 0, WALL_H), [low, up], 0, (x, y) => [o.tint === undefined ? x / w + 0.5 : (x / w + 0.5 + o.tint) / 3, y / SHEET_H]));   // tint: which third of the courtyard's sheet
  // ---- the ground storey
  const d = blind ? 0.55 : L.d, T = 0.4, backArch = archPts(-lw / 2, lw / 2, 0, L.spring, L.apex, 12);
  if (blind || gate || entry) G.niche.push(nicheGeometry({ w: lw, spring: L.spring, apex: L.apex, d, back: false })); else G.low.push(lowUv(foldedVault({ w: lw, spring: L.spring, apex: L.apex, d }), L.spring, d));
  G.floor.push(boxGeometry(-lw / 2, lw / 2, -0.02, 0.02, -d, 0));
  if (blind) G.panelLow.push(panelGeometry(backArch, -d));
  else if (entry || gate) {
    const [dw, dh] = o.door || (gate ? [2.8, 4.0] : [2.2, 3.4]), D = doorPts(dw, dh);
    G.niche.push(faceGeometry(backArch, [D], -d));
    G[gate ? 'passage' : 'plaster'].push(passageUv(gate, nicheGeometry({ w: dw, spring: dh - dw * 0.42, apex: dh, d: depth - d + 0.02, back: false })).translate(0, 0, -d));
    G.floor.push(boxGeometry(-dw / 2, dw / 2, -0.02, 0.02, -depth, -d));
    for (const s of [-1, 1]) G.wood.push(boxGeometry(s * dw / 2 - 0.05, s * dw / 2 + 0.05, 0, dh - dw * 0.42, -d - dw / 2, -d - 0.02));
  } else {
    const dw = 0.55, dh = 2.15, win = archPts(-0.62, 0.62, 2.45, 3.25, 3.75, 6), door = rectPts(-dw, dw, 0, dh);
    G.lowBack.push(faceGeometry(backArch, [door, win], -d, (x, y) => [x / 3.8 + 0.5, y / 4.95]));
    G.plaster.push(boxGeometry(-dw, dw, 0, dh, -d - T, -d, true, true));
    for (const s of [-1, 1]) G.wood.push(boxGeometry(s * (dw + 0.05) - 0.06, s * (dw + 0.05) + 0.06, 0, dh + 0.1, -d - 0.05, -d + 0.05)); G.wood.push(boxGeometry(-dw, dw, dh, dh + 0.1, -d - 0.05, -d + 0.05));
    G.glass.push(faceGeometry(win, [], -d - 0.1)); G.wood.push(...barred(win, -d - 0.04, 3.25, 13));
    if (kind === 'screen') {
      // the arch closed by a wooden screen: a fan of boards over glazed panes, one door open
      G.screen.push(...screen(lw, L.spring - 0.55, L.spring, L.apex)); G.wood.push(...fanRibs(lw, L.spring - 0.55, L.spring, L.apex));
    }
    // the room behind: plastered, a shallow dome over the square, a carpeted floor; its door leaves stand open
    if (bare) { G.wood.push(boxGeometry(-dw, dw, 0, dh, -d - 0.1, -d - 0.04)); } else {
    const rx = hw - 0.35, rz0 = -d - T, rz1 = -depth + 0.5, rh = 4.1;
    G.room.push(...roomShell(rx, rh, rz1, rz0, dw, dh));
    G.floor.push(boxGeometry(-rx, rx, -0.02, 0.02, rz1, rz0), boxGeometry(-dw, dw, -0.02, 0.02, rz0, -d));
    { const r = faceGeometry(rectPts(-rx + 0.25, rx - 0.25, -rz0 + 0.3, -rz1 - 0.2), [], 0.035, (x, y) => [(x + rx) / (2 * rx), (y + rz0) / (rz0 - rz1)]).rotateX(-Math.PI / 2); G.rug.push(r); }
    for (const s of [-1, 1]) G.wood.push(boxGeometry(s * (dw + 0.02) - 0.03, s * (dw + 0.02) + 0.03, 0, dh, rz0 - 0.55, rz0));
    // (grade D: no photo of the rooms) a white dado, a cornice under the vault
    G.stoneIn.push(boxGeometry(-rx, rx, 0, 1.0, rz1, rz1 + 0.04)); for (const s of [-1, 1]) G.stoneIn.push(boxGeometry(s < 0 ? -rx : rx - 0.04, s < 0 ? -rx + 0.04 : rx, 0, 1.0, rz1, rz0), boxGeometry(s < 0 ? -rx : rx - 0.09, s < 0 ? -rx + 0.09 : rx, rh - 0.12, rh, rz1, rz0)); G.stoneIn.push(boxGeometry(-rx, rx, rh - 0.12, rh, rz1, rz1 + 0.09)); }
  }
  // ---- the gallery above: a deep recess with a door and an arched window, a railing in front (n13)
  const shut = blind || entry, ud = shut ? 0.4 : U.d, upBack = archPts(-lw / 2, lw / 2, y1, U.spring, U.apex, 12);
  G.niche.push(shut ? nicheGeometry({ w: lw, spring: U.spring, apex: U.apex, d: ud, y0: y1, back: false }) : foldedVault({ w: lw, spring: U.spring, apex: U.apex, d: ud, y0: y1 }));
  G.deck.push(boxGeometry(-lw / 2, lw / 2, y1 - 0.04, y1, -ud, 0));
  if (shut) G.panel.push(panelGeometry(upBack, -ud));
  else {
    // the back wall (c08): a small door and over it a wooden lattice window, both looking into the upper room
    const win = archPts(-0.55, 0.55, y1 + 2.15, y1 + 2.95, y1 + 3.4, 6), ud0 = rectPts(-0.45, 0.45, y1 - 0.01, y1 + 1.85);
    G.upBack.push(faceGeometry(upBack, [win, ud0], -ud, (x, y) => [x / 3.8 + 0.5, (y - y1) / 4.2]));
    G.wood.push(...lattice(win, -ud - 0.1, 9, 7)); for (const s of [-1, 1]) G.wood.push(boxGeometry(s * 0.48 - 0.05, s * 0.48 + 0.05, y1, y1 + 1.93, -ud - 0.12, -ud + 0.04)); G.wood.push(boxGeometry(-0.53, 0.53, y1 + 1.85, y1 + 1.95, -ud - 0.12, -ud + 0.04));
    G.wood.push(boxGeometry(-lw / 2, lw / 2, y1 + 0.94, y1 + 1.02, -0.22, -0.12), boxGeometry(-lw / 2, lw / 2, y1 + 0.1, y1 + 0.16, -0.21, -0.13));
    G.plaster.push(boxGeometry(-lw / 2, lw / 2, y1, y1 + 0.1, -0.24, -0.02));
    // the upper room (HAYD: 78 rooms on the upper floor): plastered, carpeted, its door ajar
    if (o.upper !== false && !bare) { const rx = hw - 0.35, z0 = -ud - 0.35, z1 = -depth + 0.5; G.room.push(...roomShell(rx, 3.5, z1, z0, 0.45, 1.85).map((g) => g.translate(0, y1, 0))); G.plaster.push(boxGeometry(-0.45, 0.45, y1, y1 + 1.85, z0, -ud, true, true)); G.deck.push(boxGeometry(-rx, rx, y1 - 0.04, y1, z1, -ud));
      G.rug.push(faceGeometry(rectPts(-rx + 0.25, rx - 0.25, -z0 + 0.25, -z1 - 0.25), [], y1 + 0.02, (x, y) => [(x + rx) / (2 * rx), (y + z0) / (z0 - z1)]).rotateX(-Math.PI / 2).translate(0, 0, 0)); fixRug(G.rug[G.rug.length - 1], y1 + 0.02); G.wood.push(boxGeometry(0.4, 0.46, y1, y1 + 1.83, z0 - 0.85, z0)); }
  }
  if (!shut) { G.wood.push(boxGeometry(-0.012, 0.012, U.apex - 0.42, U.apex - 0.05, -0.62, -0.596)); G.led.push(boxGeometry(-0.13, 0.13, U.apex - 0.47, U.apex - 0.42, -0.74, -0.48)); }   // its lamp, hung under the vault's point (c08)
  // ---- roof, outer face, and the light strips along each arch (white, one side of the arch, n13)
  if (!o.noRoof) G.roof.push(boxGeometry(-hw, hw, WALL_H - 0.3, WALL_H, -depth, 0.12));
  if (!entry && !blind && !o.noOuter) G.outer.push(faceGeometry(rectPts(-hw, hw, 0, WALL_H - 0.3), gate ? [doorPts(...(o.door || [2.8, 4.0]))] : [], -depth, (x, y) => [x / w + 0.5, y / WALL_H], true));
  for (const [y0, sp, ap] of [[0.9, L.spring, L.apex], [y1 + 0.5, U.spring, U.apex]]) G.led.push(ribbon(archPts(-lw / 2 - 0.05, lw / 2 + 0.05, y0, sp, ap + 0.05, 14).slice(1, -1), 0.05, 0.05));
  return G;
}

// an iwan's lining on its own sheet (arcade-sheet.js paintPlaster): the side walls at its left, the vault laid flat beside them.
// The sheet's material repeats every 1.9, so a place on the sheet (0..1) is given times 1.9
const lowUv = (g, spring, d) => { const p = g.attributes.position, uv = g.attributes.uv; let L = 0, first = -1; for (let i = 0; i < p.count; i += 3) { if (Math.min(p.getY(i), p.getY(i + 1), p.getY(i + 2)) < spring - 0.5) { if (first < 0) first = i; } else for (let k = 0; k < 3; k++) L = Math.max(L, uv.getX(i + k)); }
  for (let i = 0; i < p.count; i++) i >= first ? uv.setXY(i, uv.getX(i) / LOW_W * 1.9, uv.getY(i) / LOW_H * 1.9) : uv.setXY(i, (LOW_V + 0.03 + uv.getX(i) / L * LOW_ARC) / LOW_W * 1.9, (0.02 + uv.getY(i) / d * (LOW_H - 0.04)) / LOW_H * 1.9); return g; };
// the uvs of a gate's passage: wall panels of 2.4 x 4 m, and above them on the same sheet 1.2 m of the vault's gold net (arcade-sheet.js paintPassage)
export const passageUv = (on, g) => { if (on) { const uv = g.attributes.uv; const n = g.attributes.normal; for (let i = 0; i < uv.count; i++) n.getY(i) < -0.05 ? uv.setXY(i, uv.getX(i) / 2.4, (4.03 + 1.14 * Math.min(1, uv.getY(i) / 6)) / 5.2) : uv.setXY(i, uv.getX(i) / 2.4, Math.min(3.98, uv.getY(i)) / 5.2); } return g; };
// a face turned flat by rotateX keeps its plane's z as height: set the height outright
const fixRug = (g, y) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, y); };

// an iwan's inside (c08, c12, e25): straight side walls, then a pointed vault that comes down toward the back, folded into
// flat facets between ribs; its back edge is the arch at 0.72 of its rise (backRise), where the painted back wall begins
export function foldedVault({ w, spring, apex, d, y0 = 0, n = 12, m = 4, fold = 0.07 }) {
  const P = [], U = [], hw = w / 2, A = archPts(-hw, hw, y0, spring, apex, n / 2).slice(1, -1), N = A.length - 1, at = (i, j) => { const [x, y] = A[i], t = j / m, k = 1 - 0.0 * t, e = (i + j) % 2 && i > 0 && i < N && j > 0 && j < m ? 1 : 0; return [x * (1 - fold * e), spring + (y - spring) * k * (1 - fold * 1.3 * e), -d * t]; };
  let L = 0; for (let i = 0; i < N; i++) { const l = Math.hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1]); for (let j = 0; j < m; j++) for (const [a, b] of (i + j) % 2 ? [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] : [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { P.push(...at(i + a, j + b)); U.push(L + a * l, (j + b) / m * d); } L += l; }
  for (const s of [-1, 1]) { const q = [[s * hw, y0, 0], [s * hw, y0, -d], [s * hw, spring, -d], [s * hw, spring, 0]]; for (const k of s < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { P.push(...q[k]); U.push(-q[k][2], q[k][1]); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals();
  // facets face the hollow
  const p = g.attributes.position, v = g.attributes.normal; for (let i = 0; i < p.count; i += 3) { const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; if (v.getX(i) * -cx + v.getY(i) * ((y0 + spring) / 2 - cy) < 0) { for (const at of [p, g.attributes.uv]) { const s = at.itemSize; for (let k = 0; k < s; k++) { const t = at.array[(i + 1) * s + k]; at.array[(i + 1) * s + k] = at.array[(i + 2) * s + k]; at.array[(i + 2) * s + k] = t; } } } }
  g.computeVertexNormals(); return g;
}

// thin wooden glazing bars over a window outline (its box), nx panes across and ny high
export function lattice(pts, z, nx, ny) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), out = [ribbon([...pts, pts[0]], 0.09, z + 0.02)];
  for (let i = 1; i < nx; i++) { const x = x0 + (x1 - x0) * i / nx; out.push(ribbon([[x, y0], [x, y1 - Math.abs(x - (x0 + x1) / 2) * 0.75 - 0.03]], 0.035, z)); }
  for (let j = 1; j < ny; j++) { const y = y0 + (y1 - y0) * j / ny; out.push(ribbon([[x0, y], [x1, y]], 0.035, z)); }
  return out;
}

// the ground iwans' window (c12): a frame, one post in the middle, a rail where the arch begins, and thin upright bars behind
export function barred(pts, z, spring, n) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), c = (x0 + x1) / 2;
  const top = (x) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [p, q] = pts[i + 1], l = Math.min(a, p), r = Math.max(a, p); if (r - l > 1e-4 && x >= l && x <= r && Math.max(b, q) > y0 + 0.1) return b + (q - b) * (x - a) / (p - a); } return spring; };
  const out = [ribbon([...pts, pts[0]], 0.13, z + 0.02), ribbon([[c, y0], [c, y1]], 0.075, z + 0.01), ribbon([[x0, spring], [x1, spring]], 0.06, z + 0.01)];
  for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; out.push(ribbon([[x, y0], [x, top(x)]], 0.02, z)); }
  return out;
}

// the wood-and-glass screen of a closed arch: posts, rails, and the fan of boards under the arch
function screen(w, rail, spring, apex) {
  const out = [], hw = w / 2 - 0.02, z = -0.14, c = [0, rail];
  out.push(boxGeometry(-hw, hw, rail - 0.12, rail + 0.12, z - 0.05, z + 0.05), boxGeometry(-hw, -0.62, 0, 0.7, z - 0.03, z + 0.02), boxGeometry(0.62, hw, 0, 0.7, z - 0.03, z + 0.02));   // its middle leaf stands open
  for (let i = 0; i <= 4; i++) { const x = -hw + 0.06 + i * (2 * hw - 0.12) / 4; if (i !== 2) out.push(boxGeometry(x - 0.06, x + 0.06, 0, rail, z - 0.05, z + 0.05)); }
  for (const s of [-1, 1]) out.push(boxGeometry(s < 0 ? -hw : 0.62, s < 0 ? -0.62 : hw, 1.75, 1.83, z - 0.03, z + 0.03), boxGeometry(s * 0.62 - 0.05, s * 0.62 + 0.05, 0, rail, z - 0.05, z + 0.05));
  const pts = archPts(-hw, hw, rail, spring, apex - 0.03, 10);
  for (let i = 0; i < pts.length - 1; i++) {   // the fan: boards from the middle of the rail out to the arch, each a shallow V
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], mx = (ax + bx) / 2, my = (ay + by) / 2, P = [c[0], c[1], z, bx, by, z - 0.03, mx, my, z + 0.09, c[0], c[1], z, mx, my, z + 0.09, ax, ay, z - 0.03];
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(12), 2)); g.computeVertexNormals(); out.push(g);
  }
  return out;
}

// the dark joints of the fan (a02) and the frame along the arch
function fanRibs(w, rail, spring, apex) {
  const hw = w / 2 - 0.02, pts = archPts(-hw, hw, rail, spring, apex - 0.03, 10), out = [ribbon(pts, 0.12, -0.06)], half = archPts(-hw * 0.3, hw * 0.3, rail, rail + 0.3, rail + 0.62, 6);
  for (let i = 1; i < pts.length - 1; i++) out.push(ribbon([[0, rail + 0.12], pts[i]], 0.028, -0.045)); out.push(ribbon(half, 0.05, -0.04)); return out;
}

// a room seen from inside: three walls, the front wall with its door, and a shallow domed ceiling
export function roomShell(rx, rh, z1, z0, dw, dh) {
  const out = [];
  out.push(faceGeometry(rectPts(-rx, rx, 0, rh), [], z1, null));                                   // back wall
  out.push(faceGeometry(rectPts(-rx, rx, 0, rh), [rectPts(-dw, dw, 0, dh)], z0, null, true));       // front wall, seen from the room
  for (const s of [-1, 1]) out.push(faceGeometry(rectPts(0, z0 - z1, 0, rh), [], 0, null).rotateY(-s * Math.PI / 2).translate(s * rx, 0, s > 0 ? z1 : z0));
  const c = new BufferGeometry(), P = [], U = [], n = 8, at = (i, j) => { const u = i / n * 2 - 1, v = j / n * 2 - 1; return [u * rx, rh + 0.85 * (1 - u * u) * (1 - v * v), (z0 + z1) / 2 + v * (z0 - z1) / 2]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const p = at(i + a, j + b); P.push(...p); U.push(p[0], p[2]); }
  c.setAttribute('position', new Float32BufferAttribute(P, 3)); c.setAttribute('uv', new Float32BufferAttribute(U, 2)); c.computeVertexNormals(); out.push(c);
  return out;
}

// a thin flat strip along a polyline in the plane z (facing +z)
export function ribbon(pts, wid, z) {
  const P = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * wid / 2, ny = dx / l * wid / 2;
    P.push(x0 - nx, y0 - ny, z, x1 - nx, y1 - ny, z, x1 + nx, y1 + ny, z, x0 - nx, y0 - ny, z, x1 + nx, y1 + ny, z, x0 + nx, y0 + ny, z);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3));
  const N = new Float32Array(P.length); for (let i = 2; i < N.length; i += 3) N[i] = 1; g.setAttribute('normal', new Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2));
  return g;
}

// the matrix that puts a bay frame onto a side of the courtyard: origin o + t * run, x along t, z along n (inward)
export function bayMatrix(frame, run, lift = 0) {
  const [ox, oz] = frame.o, [tx, tz] = frame.t, [nx, nz] = frame.n;
  return new Matrix4().makeBasis(new Vector3(tx, 0, tz), new Vector3(0, 1, 0), new Vector3(nx, 0, nz)).setPosition(ox + tx * run, lift, oz + tz * run);
}
export { SHEET_W };

// merge lists of geometries by material key into meshes under a group; opts: { mats, shadow: [keys], noCollide: [keys] }
export function meshesOf(acc, mats, { shadow = ['front', 'roof'], noCollide = ['led', 'glass', 'rug'], name = '' } = {}) {
  const out = {};
  for (const [k, list] of Object.entries(acc)) {
    if (!list.length || !mats[k]) continue;
    const m = new Mesh(mergeGeometries(list.map((x) => { for (const a of Object.keys(x.attributes)) if (!['position', 'normal', 'uv', mats[k].vertexColors ? 'color' : 'uv'].includes(a)) x.deleteAttribute(a); return x.index ? x.toNonIndexed() : x; })), mats[k]);
    m.name = `${name}-${k}`; m.castShadow = shadow.includes(k); m.receiveShadow = k !== 'led'; if (noCollide.includes(k)) m.userData.noCollide = true;
    out[k] = m;
  }
  return out;
}
// gather a bay's lists into acc, moved by the matrix m
export function gather(acc, G, m) { for (const [k, list] of Object.entries(G)) for (const g of list) (acc[k] ||= []).push(g.clone().applyMatrix4(m)); }

// a cable moulding along an outline (a11): three strands twisted round one another, `r` thick, a turn every `pitch` metres
export function twisted(pts, r = 0.12, pitch = 0.42) {
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const n = Math.round(L / 0.05), g = new TubeGeometry(new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(x, y, 0.05)), false, 'catmullrom', 0.02), n, r, 12, false), p = g.attributes.position, q = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 13), k = i % 13, w = r * 0.34 * (Math.pow(Math.abs(Math.cos(1.5 * (k / 12 * Math.PI * 2 + ring * L / n / pitch * Math.PI * 2 / 3))), 0.7) - 0.7); p.setXYZ(i, p.getX(i) + q.getX(i) * w, p.getY(i) + q.getY(i) * w, p.getZ(i) + q.getZ(i) * w); }
  g.computeVertexNormals(); return g;
}
