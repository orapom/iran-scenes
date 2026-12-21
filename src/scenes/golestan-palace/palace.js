// The Takht-e Marmar (Marble Throne) iwan and its wings, on the north side of the garden, facing south down the long
// pool. Real layout from the photos: a two-storey brick front about 12.7 m to the coping, almost wholly dressed in
// haft-rangi tile panels (yellow and cream grounds, cobalt borders, lion-and-sun roundels), with tall pointed windows
// in wooden sashes above and big pointed recesses with windows below, a carved stone dado. In the middle the iwan:
// a 14 m opening between two plain stone piers, with two tall twisted (rope) columns of stone carrying a deep lintel
// of latticed glass panes, a pale eave over it, and inside, the hall lined with mirror mosaic, a great pointed arch of
// star lattice at the back and the white marble throne on its platform behind a glass screen.
//
// Facade frame: x across (east +), y up from the garden paving, the front face at z = ZF. All facade parts take their
// UVs straight from x and y, so one painted sheet (60 x 15 m) covers wall, recesses, piers, platform and cornice.
import {
  Shape, Path, ExtrudeGeometry, ShapeGeometry, BoxGeometry, PlaneGeometry, CylinderGeometry, LatheGeometry, BufferGeometry, Float32BufferAttribute,
  Mesh, Group, MeshStandardMaterial, MeshPhysicalMaterial, CanvasTexture, SRGBColorSpace, Vector2, Color, LinearMipmapLinearFilter, DoubleSide,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { painter, archPts, archApex, normalCanvas } from './paint.js';
import { throne } from './throne.js';
import { marbleTextures } from './tex.js';

export const ZF = -74;
export const X0 = -30, WF = 60, HF = 15;
const ARCH_SP = 6.0 - 1.3, ARCH_SH = 0.12;   // the back arch: springing above the hall floor, pointedness
const OPEN = 7, PIER = 8.6, PLAT = 1.3, LINTEL = 9.6, EAVE = 11.2, WALLTOP = 12.1, CORN = 12.55, COPE = 12.78;
const WALL_D = 0.32;

// the bays of each wing (mirrored east and west), from refs/m15, m09 and m19: by the iwan's pier a recessed door up a
// short stair with a tall tile panel over it; then a wide bay of three round-headed timber windows on each floor, the
// lower three under one big tiled arch; a brick pier with a downpipe; a narrow bay (a tall pointed tile panel over a
// pointed niche with a door); a bay of three square-headed windows in tile fields; at the end another narrow bay
const DOOR = 1.6, DOOR_Y = 1.0, DOOR_SP = 3.6;         // the doors beside the piers: width, sill (top of the stair), springing
const TW = 1.0, TGAP = 1.55;                            // triple windows: width, centre spacing
const UP_Y = 6.75, UP_SP = 8.85;                        // upper windows: sill, springing (round heads)
const LO_Y = 1.25, LO_SP = 3.35;                        // lower windows: sill, springing
function bays() {
  const L = [];
  for (const s of [-1, 1]) {
    L.push({ s, kind: 'door', c: s * 9.9 });
    L.push({ s, kind: 'triple', c: s * 14.3 });
    L.push({ s, kind: 'narrow', c: s * 18.9 });
    L.push({ s, kind: 'square', c: s * 23.2 });
    L.push({ s, kind: 'narrow', c: s * 28.2 });
  }
  return L;
}
// the holes each bay cuts in the wall (windows and niches), in facade metres
function bayHoles(b) {
  const c = b.c, H = [];
  if (b.kind === 'door') H.push({ pts: archPts(c - DOOR / 2, c + DOOR / 2, DOOR_Y, DOOR_SP, 12, 0.3), deep: 0.6, w: DOOR });
  if (b.kind === 'narrow') H.push({ pts: archPts(c - 0.65, c + 0.65, DOOR_Y, DOOR_SP - 0.3, 12, 0.3), deep: 0.5, w: 1.3 });
  if (b.kind === 'triple') for (const e of [-TGAP, 0, TGAP]) {
    H.push({ pts: archPts(c + e - TW / 2, c + e + TW / 2, UP_Y, UP_SP, 10, 0) });
    H.push({ pts: archPts(c + e - TW / 2, c + e + TW / 2, LO_Y, LO_SP, 10, 0) });
  }
  if (b.kind === 'square') for (const e of [-TGAP, 0, TGAP]) {
    H.push({ pts: [[c + e - TW / 2, UP_Y], [c + e + TW / 2, UP_Y], [c + e + TW / 2, UP_Y + 2.45], [c + e - TW / 2, UP_Y + 2.45]] });
    H.push({ pts: [[c + e - TW / 2, LO_Y], [c + e + TW / 2, LO_Y], [c + e + TW / 2, LO_Y + 2.4], [c + e - TW / 2, LO_Y + 2.4]] });
  }
  return H;
}

// ---------------------------------------------------------------------------------------------- the painted sheet
function paintFacade() {
  const p = painter(4096, 1024, WF, HF, X0, 1711), { tile, brick, stone, dado, sash, mosaic, fill, stroke, rectPts, PAL, R, r } = p;
  // tile grounds as in the photos: mostly warm yellow and cream with blue, pink and white flowers; some pale blue
  // grounds; cobalt only in borders and small fields
  const SKYBG = '#8fb9cf', CREAMP = '#ead7c0';
  const field = (k) => k < 0.5 ? { bg: PAL.yellow[r() < 0.5 ? 0 : 2], vine: [PAL.cobalt, PAL.leaf, PAL.turq], flowers: [PAL.rose, PAL.pink, PAL.cobalt, PAL.white, PAL.red], dens: 1.25, bw: 0.07, birds: true }
    : k < 0.78 ? { bg: SKYBG, vine: [PAL.cobalt, PAL.white, PAL.leaf], flowers: [PAL.yellow[0], PAL.pink, PAL.white, PAL.rose], dens: 1.2, bw: 0.07, birds: true }
      : { bg: CREAMP, vine: [PAL.leaf, PAL.cobalt], flowers: [PAL.rose, PAL.red, PAL.cobalt, PAL.yellow[0]], dens: 1.2, bw: 0.07, birds: true };
  // the whole front: buff brick first
  brick(X0, X0 + WF, 0, WALLTOP);
  // carved stone dado along the foot of the wings, and the veranda base's front
  dado(X0, -PIER, 0, DOOR_Y); dado(PIER, X0 + WF, 0, DOOR_Y); dado(-PIER - 0.1, PIER + 0.1, 0, PLAT + 0.02, 1.05);
  // a thin tile string between the floors and the frieze under the cornice
  for (const s of [-1, 1]) {
    const xa = s < 0 ? X0 : PIER, xb = s < 0 ? -PIER : X0 + WF;
    tile(rectPts(xa, xb, 6.15, 6.4), { bg: PAL.yellow[1], vine: [PAL.cobalt], flowers: [PAL.white, PAL.rose], dens: 1.0, borderCol: PAL.navy, bw: 0.03 });
    tile(rectPts(xa, xb, 11.0, WALLTOP), { bg: PAL.cream[0], dens: 1.0, bw: 0.05, birds: true });
  }
  tile(rectPts(-PIER, PIER, EAVE + 0.2, WALLTOP), { bg: PAL.cream[1], dens: 1.0, bw: 0.05 });
  // the bays
  for (const b of bays()) {
    const c = b.c;
    if (b.kind === 'door' || b.kind === 'narrow') {
      const hw = b.kind === 'door' ? 1.05 : 0.85;
      // upper: one tall pointed panel (a vase of flowers, birds, a small scene in a roundel)
      tile(archPts(c - hw, c + hw, 6.55, 9.0, 14, 0.3), { ...field(r()), medallion: { x: c, y: 8.3, w: 0.9, h: 0.65, kind: r() < 0.5 ? 'lion' : 'rose' }, bw: 0.1 });
      // lower: a pointed niche lined with small star mosaic, a wooden door at its back
      const [n] = bayHoles(b), nw = n.w;
      tile(rectPts(c - hw - 0.05, c + hw + 0.05, DOOR_Y, 5.95), { bg: PAL.yellow[1], vine: [PAL.cobalt, PAL.leaf], flowers: [PAL.white, PAL.rose, PAL.cobalt], bw: 0.06 });
      mosaic(n.pts);
      fill(archPts(c - nw * 0.34, c + nw * 0.34, DOOR_Y, DOOR_Y + 2.0, 10, 0.3), '#5a3520', 0.12, 0.6, 0.5);
      stroke([[c, DOOR_Y], [c, DOOR_Y + 2.35]], '#2a170c', 0.03, 0.4, true);
      stroke(n.pts, PAL.white, 0.03);
      continue;
    }
    if (b.kind === 'triple') {
      // upper: a tile field round the three windows, two roundels and a small landscape panel above
      tile(rectPts(c - 2.75, c + 2.75, 6.5, 10.85), field(r()));
      for (const e of [-1.55, 1.55]) p.medallion({ x: c + e, y: 10.3, w: 0.55, h: 0.55, kind: 'rose' });
      fill(rectPts(c - 0.55, c + 0.55, 10.0, 10.6), '#9fb7b0', 0, 0.3, 0.6); stroke(rectPts(c - 0.55, c + 0.55, 10.0, 10.6), PAL.cobalt, 0.04, 0.55);
      // lower: one big round-headed tile arch over the three windows, an oval rosette at its crown
      tile(rectPts(c - 2.8, c + 2.8, DOOR_Y, 5.95), { bg: PAL.yellow[1], vine: [PAL.cobalt], flowers: [PAL.white, PAL.rose], dens: 0.9, bw: 0.05 });
      const big = archPts(c - 2.55, c + 2.55, DOOR_Y, 3.35, 16, 0.04);
      tile(big, { ...field(r() * 0.7), medallion: { x: c, y: 5.0, w: 0.75, h: 0.48, kind: 'rose' }, bw: 0.12 });
      for (const e of [-TGAP, 0, TGAP]) {
        stroke(archPts(c + e - TW / 2 - 0.08, c + e + TW / 2 + 0.08, UP_Y - 0.05, UP_SP, 10, 0), PAL.cobalt, 0.08, 0.55);
        sash(c + e - TW / 2, c + e + TW / 2, UP_Y, UP_SP, 0);
        stroke(archPts(c + e - TW / 2 - 0.08, c + e + TW / 2 + 0.08, LO_Y - 0.05, LO_SP, 10, 0), PAL.cobalt, 0.08, 0.55);
        sash(c + e - TW / 2, c + e + TW / 2, LO_Y, LO_SP, 0);
      }
      continue;
    }
    // square-headed windows: tile fields between them, top and bottom
    tile(rectPts(c - 2.75, c + 2.75, 6.5, 10.85), field(r()));
    tile(rectPts(c - 2.75, c + 2.75, DOOR_Y + 0.05, 5.95), field(r()));
    for (const e of [-TGAP, 0, TGAP]) for (const [y0, h] of [[UP_Y, 2.45], [LO_Y, 2.4]]) {
      const x0 = c + e - TW / 2;
      fill(rectPts(x0 - 0.08, x0 + TW + 0.08, y0 - 0.08, y0 + h + 0.08), '#e6dcc4', 0, 0.6, 0.55);
      p.sashRect(x0, x0 + TW, y0, y0 + h);
    }
  }
  // the iwan's stone piers: big plain blocks, a carved base
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -PIER : OPEN, xb = s < 0 ? -OPEN : PIER;
    stone(rectPts(xa - 0.02, xb + 0.02, 0, EAVE + 0.05), '#d7c4a2', 0.62);
    dado(xa, xb, 0, PLAT + 0.02, 1.6);
  }
  // the lintel over the iwan (refs/m09, f88): a grid of big panels, three rows of sixteen, each a pale grey-blue glazed
  // tile with a lozenge of flowers, set in dark wooden frames, a cobalt fillet above and below
  fill(rectPts(-OPEN, OPEN, LINTEL, EAVE + 0.2), '#2e2620', 0, 0.5, 0.5);
  { const nx = 16, ny = 3, w = 2 * OPEN / nx, h = (EAVE + 0.1 - LINTEL - 0.1) / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = -OPEN + i * w, y = LINTEL + 0.1 + j * h, cx = x + w / 2, cy = y + h / 2;
      fill(rectPts(x + 0.06, x + w - 0.06, y + 0.05, y + h - 0.05), p.pick(['#a9b5ba', '#9eadb5', '#b5bfbc']), 0, 0.25, 0.62);
      fill([[cx, y + 0.1], [x + w - 0.14, cy], [cx, y + h - 0.1], [x + 0.14, cy]], p.pick(['#e2dac6', '#d4c7a0', '#cfd5d8']), 0, 0.3, 0.66);
      for (let k = 0; k < 5; k++) p.medallion({ x: cx + R(-0.12, 0.12), y: cy + R(-0.06, 0.06), w: 0.12, h: 0.12, kind: 'rose' });
      fill([[cx, cy - 0.07], [cx + 0.1, cy], [cx, cy + 0.07], [cx - 0.1, cy]], p.pick([PAL.cobalt, PAL.rose, '#3d6b8c']), 0, 0.3, 0.7);
    }
  }
  for (const y of [LINTEL, EAVE + 0.15]) fill(rectPts(-OPEN, OPEN, y - 0.05, y + 0.05), PAL.cobalt, 0, 0.3, 0.6);
  // the cornice front: dark brick dentils on a pale ground, and the white coping
  fill(rectPts(X0, X0 + WF, WALLTOP, CORN), '#e1d6bf', 0, 0.7, 0.7);
  for (let x = X0; x < X0 + WF; x += 0.24) fill(rectPts(x, x + 0.13, WALLTOP + 0.08, CORN - 0.08), '#6a4630', 0, 0.8, 0.85);
  fill(rectPts(X0, X0 + WF, CORN, HF), '#dcdad2', 0, 0.5, 0.6);
  // grime: rain streaks from the cornice, dust settled low
  const { a } = p;
  for (let k = 0; k < 500; k++) { const x = p.X(R(X0, X0 + WF)), y0 = p.Y(R(10, WALLTOP)); a.fillStyle = `rgba(60,45,30,${R(0.02, 0.06)})`; a.fillRect(x, y0, R(1, 4), R(20, 200)); }
  const gr = a.createLinearGradient(0, p.Y(2), 0, p.Y(0)); gr.addColorStop(0, 'rgba(120,100,70,0)'); gr.addColorStop(1, 'rgba(120,100,70,0.25)'); a.fillStyle = gr; a.fillRect(0, p.Y(2), 4096, p.Y(0) - p.Y(2));
  return p;
}

// ---------------------------------------------------------------------------------------------- the mirror hall
function paintInterior() {
  // an atlas: back wall (14 x 9.7 m) on the left half; side wall (7 x 9.7) and ceiling (14 x 7, turned) on the right
  const p = painter(2048, 1024, 28, 14, 0, 2711), { fill, stroke, rectPts, R, r } = p;
  const sy = 14 / (EAVE - 0.6 - PLAT);   // the walls (9.3 m high) fill the atlas's 14 painted metres: stretch y by this
  const mirrorField = (xa, xb, ya, yb, cell = 0.2) => {
    fill(rectPts(xa, xb, ya, yb), '#3b3a36', 0, 0.2, 0.5);
    for (let y = ya; y < yb; y += cell * sy) for (let x = xa; x < xb; x += cell) {
      const k = r();
      // little mirror facets (glow channel = mirror, roughness = facet angle) in star and hexagon patterns
      const cx = x + cell / 2 + ((Math.round(y / (cell * sy)) % 2) ? cell / 2 : 0), cy = y + cell * sy / 2, q = cell * 0.6;
      const pts = []; for (let i = 0; i < 6; i++) { const t = i / 6 * 6.28 + 0.52; pts.push([cx + Math.cos(t) * q, cy + Math.sin(t) * q * sy]); }
      fill(pts, k < 0.12 ? '#c9b98a' : k < 0.5 ? '#a9aeac' : '#8d9290', 1, k, 0.7);
      stroke(pts, '#4a4236', 0.012);
    }
  };
  // back wall
  mirrorField(0, 14, 0, 14);
  // the recessed arch in the middle is cut out of this wall (see palace()); round it a frame of gilt mirror bands
  const arch = archPts(3.6, 10.4, 0, ARCH_SP * sy, 16, ARCH_SH);
  stroke(archPts(3.35, 10.65, 0, ARCH_SP * sy, 16, ARCH_SH), '#c8b47e', 0.22); stroke(archPts(3.05, 10.95, 0, ARCH_SP * sy, 16, ARCH_SH), '#2a241c', 0.08);
  void arch;
  // tall windows either side of the arch (refs/m09): dark glass in small coloured panes, framed in mirror
  for (const c of [2.0, 12.0]) {
    const n = rectPts(c - 0.75, c + 0.75, 2.0 * sy, 6.6 * sy);
    fill(n, '#1d2226', 0.5, 0.2, 0.4);
    p.clip(n, () => { for (let y = 2.0 * sy; y < 6.6 * sy; y += 0.3 * sy) for (let x = c - 0.75; x < c + 0.75; x += 0.25) if (r() < 0.25) fill(rectPts(x + 0.03, x + 0.22, y + 0.03, y + 0.27 * sy), p.pick(['#7a2a2a', '#2a4a7a', '#8a7a2a', '#2f5a3a']), 0.6, 0.2, 0.4); });
    stroke(n, '#cfc6a8', 0.12); stroke(n, '#2a241c', 0.03);
  }
  // side wall: mirror field with two niches; ceiling: a grid of mirror coffers in dark wooden frames
  mirrorField(14, 21, 0, 14, 0.2);
  for (const c of [16.0, 19.2]) { const n = archPts(c - 0.8, c + 0.8, 0.5, 7.8, 12, 0.3); fill(n, '#aeb3b1', 1, 0.4, 0.6); stroke(n, '#2a241c', 0.08); }
  fill(rectPts(21, 28, 0, 14), '#3a2a1e', 0, 0.5, 0.5);
  for (let y = 0; y < 14; y += 1.0) for (let x = 21; x < 28; x += 0.7) fill(rectPts(x + 0.06, x + 0.64, y + 0.08, y + 0.92), '#a8aaa6', 1, r(), 0.6);
  return { p, sy };
}


// The lattice at the back of the recessed arch: a few big interlocking eight-pointed stars (star-and-cross) in strips of
// mirror over dark glass with a few coloured panes, as in refs/m09 and m14.
function paintGirih(w, h) {
  const p = painter(1024, Math.round(1024 * h / w), w, h, -w / 2, 3911), { fill, stroke, rectPts, R } = p;
  fill(rectPts(-w / 2, w / 2, 0, h), '#15120e', 0.25, 0.3, 0.4);
  const s = 1.7, q = s * 0.5;
  for (let y = 0; y < h + s; y += s) for (let x = -w / 2 - s; x < w / 2 + s; x += s) {
    const cx = x, cy = y;   // a square grid: each star linked to its four neighbours by a cross bar
    for (const rot of [0, Math.PI / 4]) {
      const sq = []; for (let k = 0; k < 4; k++) { const t = rot + k * Math.PI / 2 + Math.PI / 4; sq.push([cx + Math.cos(t) * q * 0.62, cy + Math.sin(t) * q * 0.62]); }
      stroke(sq, '#bdb8a8', 0.06, 0.7); stroke(sq, '#3a3128', 0.015);
    }
    const ring = []; for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2, rr = k % 2 ? q * 0.3 : q * 0.42; ring.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]); }
    fill(ring, p.pick(['#3a1d1a', '#1c2a40', '#1d1a16', '#1d1a16', '#1d1a16', '#2a2a2a']), 0.6, 0.2, 0.5); stroke(ring, '#c9c4b4', 0.035, 0.7);
    // the cross-shaped links between stars
    for (const [dx, dy] of [[1, 0], [0, 1]]) stroke([[cx + dx * q * 0.62, cy + dy * q * 0.62], [cx + dx * (s - q * 0.62), cy + dy * (s - q * 0.62)]], '#aaa596', 0.045, 0.65, true);
    void R;
  }
  return p;
}

// ---------------------------------------------------------------------------------------------- geometry helpers
const shapeOf = (pts) => { const s = new Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; };
const pathOf = (pts) => { const h = new Path(); h.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) h.lineTo(pts[i][0], pts[i][1]); h.closePath(); return h; };
const rect = (xa, xb, ya, yb) => [[xa, ya], [xb, ya], [xb, yb], [xa, yb]];
function slab(outer, holes, zFront, depth) {
  const s = shapeOf(outer); for (const h of holes) s.holes.push(pathOf(h));
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, zFront - depth); return g.toNonIndexed();
}
function plate(outer, holes, z) { const s = shapeOf(outer); for (const h of holes) s.holes.push(pathOf(h)); const g = new ShapeGeometry(s); g.translate(0, 0, z); return g.toNonIndexed(); }
const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
function planarUV(g) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - X0) / WF; uv[i * 2 + 1] = p.getY(i) / HF; }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}

// a twisted column: six rope strands spiralling up a round shaft, a moulded base and a flared capital
function ropeColumn(h, r0) {
  const seg = 36, rings = 120, pos = [], idx = [], uvs = [];
  for (let j = 0; j <= rings; j++) {
    const y = h * j / rings;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg * Math.PI * 2, rr = r0 * (1 - 0.13 * Math.pow(0.5 + 0.5 * Math.cos(8 * t - y * 2 * Math.PI / 1.4), 0.6));
      pos.push(Math.cos(t) * rr, y, Math.sin(t) * rr); uvs.push(i / seg, y / 3.2);
    }
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  let g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); g = g.toNonIndexed();
  const base = new LatheGeometry([[0, 0], [r0 * 1.45, 0], [r0 * 1.45, 0.25], [r0 * 1.25, 0.32], [r0 * 1.3, 0.42], [r0 * 1.05, 0.55], [0, 0.55]].map(([x, y]) => new Vector2(x, y)), 28);
  const cap = new LatheGeometry([[0, 0], [r0 * 1.02, 0], [r0 * 1.15, 0.2], [r0 * 1.5, 0.55], [r0 * 1.62, 0.62], [r0 * 1.62, 0.8], [0, 0.8]].map(([x, y]) => new Vector2(x, y)), 28);
  base.translate(0, -0.02, 0); cap.translate(0, h, 0);
  return mergeGeometries([base.toNonIndexed(), g, cap.toNonIndexed()]);
}

// ---------------------------------------------------------------------------------------------- the building
export function palace(U, stoneTex) {
  const G = new Group();
  const P = paintFacade();
  const tex = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
  const map = tex(P.ca, true), dataT = tex(P.cd, false), nrm = tex(normalCanvas(P.cd, 3.0), false);

  const holesFront = [rect(-OPEN, OPEN, PLAT, LINTEL)], niches = [];
  for (const b of bays()) for (const h of bayHoles(b)) { holesFront.push(h.pts); if (h.deep) niches.push({ n: h.pts, deep: h.deep }); }
  const parts = [];
  const outer = rect(X0, X0 + WF, -0.3, WALLTOP);
  parts.push(slab(outer, holesFront, ZF, WALL_D));
  parts.push(plate(outer, [rect(-OPEN, OPEN, PLAT, LINTEL), ...niches.map((n) => n.n)], ZF - WALL_D));
  for (const n of niches) { // the door niches go deeper
    const xs = n.n.map((q) => q[0]), ys = n.n.map((q) => q[1]);
    const bb = rect(Math.min(...xs) - 0.05, Math.max(...xs) + 0.05, DOOR_Y - 0.05, Math.max(...ys) + 0.05);
    parts.push(slab(bb, [n.n], ZF - WALL_D, n.deep), plate(bb, [], ZF - WALL_D - n.deep));
  }
  // the stone piers of the iwan, the platform with its carved front, the eave, the cornice and coping
  for (const s of [-1, 1]) parts.push(box(s < 0 ? -PIER : OPEN, s < 0 ? -OPEN : PIER, 0, EAVE, ZF - WALL_D, ZF + 0.45));
  parts.push(box(-PIER - 0.1, PIER + 0.1, 0, PLAT, ZF - 7.4, ZF + 0.9));
  parts.push(box(X0, X0 + WF, WALLTOP, CORN, ZF - 1, ZF + 0.5));
  parts.push(box(X0 - 0.3, X0 + WF + 0.3, CORN, COPE, ZF - 1, ZF + 0.7));
  const geo = planarUV(mergeGeometries(parts));
  const mat = facadeMaterial(map, nrm, dataT, U);
  const front = new Mesh(geo, mat); front.castShadow = front.receiveShadow = true; G.add(front);

  // the pale eave over the iwan
  const pale = new MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.6, metalness: 0, map: stoneTex.map, normalMap: stoneTex.normalMap });
  litPatch(pale, U, 'eave');
  const eave = new Mesh(mergeGeometries([box(-PIER - 0.3, PIER + 0.3, EAVE, EAVE + 0.22, ZF - WALL_D, ZF + 1.05), box(-PIER - 0.3, PIER + 0.3, EAVE + 0.22, EAVE + 0.3, ZF - WALL_D, ZF + 0.95)]), pale);
  eave.castShadow = eave.receiveShadow = true; G.add(eave);
  // no stair in the middle: the carved base runs on unbroken; short stairs of five steps rise only to the doors
  // beside the piers and in the narrow bays (refs/m09, m15)
  const steps = [];
  for (const b of bays()) if (b.kind === 'door' || b.kind === 'narrow') {
    const hw = b.kind === 'door' ? DOOR / 2 + 0.1 : 0.75;
    for (let k = 0; k < 5; k++) steps.push(box(b.c - hw, b.c + hw, 0, DOOR_Y - k * 0.2, ZF - WALL_D, ZF + (k + 1) * 0.3));
  }
  const stepMesh = new Mesh(mergeGeometries(steps), pale); stepMesh.receiveShadow = stepMesh.castShadow = true; G.add(stepMesh);

  // the two twisted columns, of one stone each, pale and veined (no courses)
  const MARB = marbleTextures(512);
  const colMat = new MeshStandardMaterial({ color: 0xf0dcc6, roughness: 0.45, metalness: 0, map: MARB.map });
  litPatch(colMat, U, 'col');
  const cg = ropeColumn(LINTEL - PLAT - 0.8, 0.4);
  for (const x of [-3.55, 3.55]) { const m = new Mesh(cg, colMat); m.position.set(x, PLAT, ZF + 0.25); m.castShadow = m.receiveShadow = true; G.add(m); }

  // the mirror hall behind: a deep porch (refs/m09, m14): mirror-lined side walls with tall windows, a ceiling of
  // dark wooden beams with mirror coffers, and in the back wall a recessed pointed arch 1.4 m deep whose back is a
  // lattice of a few big interlocking eight-pointed stars in mirror strips over dark glass
  const I = paintInterior();
  const iMap = tex(I.p.ca, true), iData = tex(I.p.cd, false);
  const hall = [];
  const D = 7.1, zb = ZF - WALL_D - D, y0 = PLAT, y1 = EAVE - 0.6, RD = 1.4;
  const quad = (pts, uvs) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([...pts[0], ...pts[1], ...pts[2], ...pts[0], ...pts[2], ...pts[3]], 3)); g.setAttribute('uv', new Float32BufferAttribute([...uvs[0], ...uvs[1], ...uvs[2], ...uvs[0], ...uvs[2], ...uvs[3]], 2)); g.computeVertexNormals(); return g; };
  const archH = archPts(-3.4, 3.4, y0, y0 + ARCH_SP, 16, ARCH_SH);
  { // the back wall with the arch cut out; uv as the old flat wall (left half of the atlas)
    const g = plate(rect(-OPEN, OPEN, y0, y1), [archH], zb), p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + OPEN) / (2 * OPEN) * 0.5; uv[i * 2 + 1] = (p.getY(i) - y0) / (y1 - y0); }
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); hall.push(g);
  }
  { // the arch's soffit and jambs, back into the recess (mirror field from the side-wall part of the atlas)
    const pos = [], uv = []; let sA = 0; const L = archH.length;
    for (let i = 0; i < L - 1; i++) {
      const [xa, ya] = archH[i], [xb, yb2] = archH[i + 1], dl = Math.hypot(xb - xa, yb2 - ya), u0 = 0.5 + (sA / 22) * 0.25, u1 = 0.5 + ((sA + dl) / 22) * 0.25; sA += dl;
      const A = [xa, ya, zb], B = [xb, yb2, zb], C = [xb, yb2, zb - RD], Dd = [xa, ya, zb - RD];
      pos.push(...A, ...C, ...B, ...A, ...Dd, ...C);
      const v = (y) => (y - y0) / (y1 - y0);
      uv.push(u0, v(ya), u1, v(yb2) * 0.2, u1, v(yb2), u0, v(ya), u0, v(ya) * 0.2, u1, v(yb2) * 0.2);
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); hall.push(g);
  }
  hall.push(quad([[-OPEN, y0, ZF - WALL_D], [-OPEN, y0, zb], [-OPEN, y1, zb], [-OPEN, y1, ZF - WALL_D]], [[0.5, 0], [0.75, 0], [0.75, 1], [0.5, 1]]));
  hall.push(quad([[OPEN, y0, zb], [OPEN, y0, ZF - WALL_D], [OPEN, y1, ZF - WALL_D], [OPEN, y1, zb]], [[0.75, 0], [0.5, 0], [0.5, 1], [0.75, 1]]));
  hall.push(quad([[-OPEN, y1, zb], [OPEN, y1, zb], [OPEN, y1, ZF - WALL_D], [-OPEN, y1, ZF - WALL_D]], [[0.75, 0], [0.75, 1], [1, 1], [1, 0]]));
  const hallMat = mirrorMaterial(iMap, iData, U);
  hallMat.side = DoubleSide;
  const hallMesh = new Mesh(mergeGeometries(hall), hallMat); hallMesh.receiveShadow = true; G.add(hallMesh);
  { // the lattice at the back of the recess
    const gp = paintGirih(6.8, ARCH_SP + 4.2), gm = mirrorMaterial(tex(gp.ca, true), tex(gp.cd, false), U);
    const g = new PlaneGeometry(6.8, ARCH_SP + 4.2); g.translate(0, y0 + (ARCH_SP + 4.2) / 2, zb - RD);
    const m = new Mesh(g, gm); G.add(m);
  }
  // the hall's marble floor
  const floorM = new MeshStandardMaterial({ color: 0xcdbfae, roughness: 0.35, metalness: 0, map: stoneTex.map });
  litPatch(floorM, U, 'hallfloor', 0.6);
  const hf = new Mesh(new PlaneGeometry(2 * OPEN, D + RD).rotateX(-Math.PI / 2).translate(0, PLAT + 0.005, (ZF - WALL_D + zb - RD) / 2), floorM); hf.receiveShadow = true; G.add(hf);

  // the marble throne (./throne.js), its back to the recess, facing the garden
  const throneMesh = throne(MARB, (m) => litPatch(m, U, 'marble'));
  throneMesh.position.set(0, PLAT, zb + 3.75); G.add(throneMesh);
  // the great white curtains, drawn back to each side of the opening and tied, hanging from the lintel to the platform
  {
    const H = LINTEL - PLAT, cg2 = new PlaneGeometry(1.5, H, 18, 24), cp = cg2.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const u = cp.getX(i) / 1.5 + 0.5, v = cp.getY(i) / H + 0.5;
      const tie = 1 - 0.55 * Math.exp(-Math.pow((v - 0.38) / 0.16, 2));        // gathered in at the tie-back
      const flare = v < 0.38 ? 1 + 0.25 * (0.38 - v) / 0.38 : 1;
      cp.setX(i, (u - 1) * 1.5 * tie * flare);                                   // gathered toward the pier side
      cp.setZ(i, Math.sin(u * 6.28 * 3.5) * 0.09 * (0.6 + 0.4 * v) + 0.04 * Math.sin(v * 9));
    }
    cg2.computeVertexNormals();
    const cm = new MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.85, metalness: 0, side: DoubleSide });
    litPatch(cm, U, 'curtain', 0.6);
    for (const s of [-1, 1]) {
      const m = new Mesh(cg2, cm); m.position.set(s * (OPEN - 0.02), PLAT + H / 2, ZF - 0.12); if (s < 0) m.scale.x = -1;
      m.castShadow = m.receiveShadow = true; G.add(m);
    }
  }
  // the glass screen across the iwan
  const glass = new Mesh(new PlaneGeometry(2 * OPEN - 0.6, 1.15), new MeshPhysicalMaterial({ color: 0xcfe0e0, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.18, side: DoubleSide, depthWrite: false }));
  glass.position.set(0, PLAT + 0.6, ZF - 0.7); G.add(glass);

  // downpipes on the wings
  const pipes = [];
  for (const s of [-1, 1]) for (const x of [11.25, 17.45, 26.2]) { const c = new CylinderGeometry(0.09, 0.09, WALLTOP - 0.2, 8); c.translate(s * x, (WALLTOP - 0.2) / 2, ZF + 0.12); pipes.push(c.toNonIndexed()); }
  const pipeMat = new MeshStandardMaterial({ color: 0x9a9a94, roughness: 0.5, metalness: 0.4 }); litPatch(pipeMat, U, 'pipe');
  const pm = new Mesh(mergeGeometries(pipes), pipeMat); pm.castShadow = true; G.add(pm);

  // the zinc roofs behind the coping, grey and hipped
  const roofM = new MeshStandardMaterial({ color: 0x8e918f, roughness: 0.55, metalness: 0.35 });
  const prism = (xa, xb, za, zb2, y0r, y1r) => { // a hipped roof: a squashed four-sided pyramid frustum
    const g = new CylinderGeometry(0.55, 1, 1, 4, 1, false, Math.PI / 4); g.scale((xb - xa) / Math.SQRT2, y1r - y0r, (zb2 - za) / Math.SQRT2);
    g.translate((xa + xb) / 2, (y0r + y1r) / 2, (za + zb2) / 2); return g.toNonIndexed();
  };
  const rm = new Mesh(mergeGeometries([prism(-29, 29, ZF - 13, ZF - 0.6, COPE - 0.05, COPE + 0.9), prism(-12, 12, ZF - 22, ZF - 6, COPE, COPE + 1.6)]), roofM);
  rm.receiveShadow = true; G.add(rm);

  return { group: G, mat, hallMat, steps: stepMesh, layout: { OPEN, PIER, PLAT, LINTEL, EAVE, COPE, ZF } };
}

// lights the warm floodlights of the night on any standard material (more near the ground)
export function litPatch(m, U, key, k = 1) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; varying vec3 vWq;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${(0.55 * k).toFixed(3)} * (0.35 + 0.9 * exp(-max(vWq.y, 0.0) / 5.0));`);
  };
  m.customProgramCacheKey = () => 'gp-lit-' + key;
}

function facadeMaterial(map, normalMap, dataT, U) {
  const m = new MeshStandardMaterial({ map, normalMap, roughnessMap: dataT, roughness: 1, metalness: 0, normalScale: new Vector2(1, 1) });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tData: { value: dataT }, uLamp: U.uLamp, uLampCol: U.uLampCol, uNight: U.uNight, tNoise: { value: U.noise } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tData, tNoise; uniform float uLamp, uNight; uniform vec3 uLampCol; varying vec3 vWq; float gAO; vec4 gD;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        gD = texture2D(tData, vMapUv);
        // weathering: broad dull patches and faded glaze
        vec4 nz = texture2D(tNoise, vWq.xy * 0.05);
        diffuseColor.rgb *= 0.86 + 0.24 * nz.r;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))), 0.12 * smoothstep(0.4, 0.8, nz.g));
        // the recesses see less sky
        float dep = clamp((${ZF.toFixed(1)} - vWq.z) / 0.9, 0.0, 1.0);
        gAO = 1.0 - 0.45 * dep;`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= gAO; reflectedLight.indirectSpecular *= gAO;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // night: floodlights at the foot of every pier throw warm fans up the tile; the windows glow from inside
        float px = fract((vWq.x - 1.8) / 3.6) - 0.5;
        float fan = exp(-px * px * 14.0) * exp(-max(vWq.y, 0.0) / 7.5);
        float flood = 0.06 + 0.75 * fan + 0.3 * exp(-max(vWq.y, 0.0) / 2.5) + 0.12 * smoothstep(9.5, 12.4, vWq.y);
        totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * flood * 0.95;
        totalEmissiveRadiance += gD.r * vec3(1.0, 0.68, 0.36) * uLamp * (0.35 + 0.4 * nz.b);`);
  };
  m.customProgramCacheKey = () => 'gp-facade';
  return m;
}

// The mirror mosaic: thousands of small facets, each tilted its own way, flashing the bright garden and sky (by day)
// or the hall's warm lamps (by night) as the eye moves.
function mirrorMaterial(map, dataT, U) {
  const m = new MeshStandardMaterial({ map, roughness: 0.4, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tData: { value: dataT }, uLamp: U.uLamp, uNight: U.uNight, uSky: U.uSky, uGround: U.uGround });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tData; uniform float uLamp, uNight; uniform vec3 uSky, uGround; varying vec3 vWq;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= 0.28; reflectedLight.directDiffuse *= 0.55;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec4 dd = texture2D(tData, vMapUv);
          float mir = dd.r, ang = dd.g * 6.2831;
          vec3 nW = normalize(inverseTransformDirection(normal, viewMatrix));
          vec3 jit = normalize(nW + vec3(cos(ang), sin(ang * 1.7), sin(ang)) * 0.45);
          vec3 v = normalize(vWq - cameraPosition), rf = reflect(v, jit);
          // what a facet sees: the bright garden and sky out through the iwan (to the south, +z), else the dim hall
          float out_ = smoothstep(0.1, 0.7, rf.z) ;
          vec3 env = mix(uGround * 0.35, mix(uGround * 1.4, uSky * 1.6, smoothstep(-0.05, 0.35, rf.y)), out_);
          float spark = pow(max(0.0, 1.0 - abs(fract(dd.g * 37.0 + rf.x * 3.0 + rf.y * 2.0) - 0.5) * 2.0), 18.0);
          vec3 day = env * (0.18 + 1.5 * spark);
          vec3 lampC = vec3(1.0, 0.72, 0.4);
          vec3 nightC = lampC * (0.35 + 0.65 * smoothstep(-0.2, 0.6, rf.y)) * (0.5 + 3.0 * spark);
          totalEmissiveRadiance += mir * mix(day * (1.0 - uNight), nightC * 1.1, uLamp) * diffuseColor.rgb;
          totalEmissiveRadiance += (1.0 - mir) * diffuseColor.rgb * lampC * uLamp * 0.6;
        }`);
  };
  m.customProgramCacheKey = () => 'gp-mirror';
  return m;
}
