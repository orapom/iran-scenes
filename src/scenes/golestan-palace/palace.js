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

export const ZF = -74;
export const X0 = -30, WF = 60, HF = 15;
const OPEN = 7, PIER = 8.6, PLAT = 1.3, LINTEL = 9.6, EAVE = 11.2, WALLTOP = 12.1, CORN = 12.55, COPE = 12.78;
const WALL_D = 0.32;

// the bays of each wing (mirrored east and west)
function bays() {
  const L = [];
  for (const s of [-1, 1]) {
    L.push({ s, kind: 'door', c: s * 9.8 });
    for (let i = 0; i < 5; i++) L.push({ s, kind: 'bay', c: s * (11.3 + 1.8 + i * 3.6) });
  }
  return L;
}
const UPW = 1.2, UP_Y = 7.0, UP_SP = 8.85;      // upper windows
const LOW = 2.6, LOW_Y = 1.0, LOW_SP = 3.4;     // lower recesses
const WINW = 1.3, WIN_Y = 1.55, WIN_SP = 3.35;  // the window inside a lower recess
const DOOR = 1.6, DOOR_SP = 2.6;                // the arched doors beside the piers

// ---------------------------------------------------------------------------------------------- the painted sheet
function paintFacade() {
  const p = painter(4096, 1024, WF, HF, X0, 1711), { tile, brick, stone, dado, sash, mosaic, fill, stroke, rectPts, PAL, R, r } = p;
  // the whole front: buff brick first
  brick(X0, X0 + WF, 0, WALLTOP);
  // carved stone dado along the foot of the wings, and the platform's front
  dado(X0, -PIER, 0, 1.0); dado(PIER, X0 + WF, 0, 1.0); dado(-PIER - 0.1, PIER + 0.1, 0, PLAT + 0.02, 1.05);
  // the floor band and the frieze under the cornice
  for (const s of [-1, 1]) {
    const xa = s < 0 ? X0 : PIER, xb = s < 0 ? -PIER : X0 + WF;
    tile(rectPts(xa, xb, 5.6, 6.15), { bg: PAL.cobalt, vine: [PAL.white, PAL.turq], flowers: [PAL.white, PAL.yellow[0], PAL.rose], dens: 1.4, borderCol: PAL.navy, bw: 0.05 });
    tile(rectPts(xa, xb, 10.75, WALLTOP), { bg: PAL.cream[0], dens: 1.1, bw: 0.06, birds: true });
  }
  tile(rectPts(-PIER, PIER, EAVE + 0.2, WALLTOP), { bg: PAL.cream[1], dens: 1.1, bw: 0.06 });
  // the bays
  for (const b of bays()) {
    const c = b.c;
    if (b.kind === 'door') {
      // upper: one tall panel with the lion and sun; lower: an arched door in a mosaic niche
      tile(archPts(c - 1.05, c + 1.05, 4.4, 9.2, 14, 0.3), { medallion: { x: c, y: 8.0, w: 1.3, h: 0.95, kind: 'lion' }, bw: 0.12 });
      tile(rectPts(c - 1.2, c + 1.2, 1.0, 4.25), { bg: PAL.blueBg, vine: [PAL.white, PAL.yellow[0]], flowers: [PAL.pink, PAL.white, PAL.yellow[0]], bw: 0.08 });
      const np = archPts(c - DOOR / 2, c + DOOR / 2, 0, DOOR_SP, 12, 0.3);
      mosaic(np);
      // the door itself, wooden, at the back of the niche
      fill(archPts(c - 0.55, c + 0.55, 0, 2.2, 10, 0.3), '#4a2a18', 0.15, 0.6, 0.5);
      stroke([[c, 0], [c, 2.6]], '#2a170c', 0.03, 0.4, true);
      stroke(np, PAL.white, 0.03); stroke(archPts(c - DOOR / 2 - 0.1, c + DOOR / 2 + 0.1, 1.0, DOOR_SP, 12, 0.3), PAL.cobalt, 0.1, 0.55, true);
      continue;
    }
    // brick piers between bays carry a narrow upright strip of tile
    for (const e of [-1.8, 1.8]) tile(rectPts(c + e - 0.12, c + e + 0.12, 1.1, 10.6), { bg: PAL.turq, vine: [PAL.white], flowers: [PAL.white, PAL.yellow[0]], dens: 1.6, bw: 0.03, borderCol: PAL.navy });
    // upper storey: a framed tile field round the window, the window in its cobalt arch
    { const k = r(); // the panels round the upper windows: blue grounds, yellow grounds and pale grounds with pink roses
      tile(rectPts(c - 1.45, c + 1.45, 6.4, 10.6), k < 0.38 ? { bg: PAL.blueBg, vine: [PAL.white, PAL.yellow[0], PAL.turq], flowers: [PAL.pink, PAL.white, PAL.yellow[0], PAL.rose], dens: 1.3, bw: 0.1, birds: true }
        : k < 0.7 ? { bg: PAL.yellow[0], flowers: [PAL.rose, PAL.pink, PAL.cobalt, PAL.white], bw: 0.1, birds: true }
          : { bg: PAL.pinkBg, vine: [PAL.leaf, PAL.cobalt], flowers: [PAL.rose, PAL.red, PAL.cobalt, PAL.yellow[0]], dens: 1.2, bw: 0.1, birds: true }); }
    const up = archPts(c - UPW / 2, c + UPW / 2, UP_Y, UP_SP, 12, 0.22);
    tile(archPts(c - UPW / 2 - 0.22, c + UPW / 2 + 0.22, UP_Y - 0.2, UP_SP, 12, 0.22), { bg: PAL.cobalt, vine: [PAL.white, PAL.turq], flowers: [PAL.white, PAL.yellow[0]], border: false });
    sash(c - UPW / 2, c + UPW / 2, UP_Y, UP_SP);
    stroke(up, '#f2ecdc', 0.025);
    // two roundels in the frieze over each bay
    for (const e of [-0.75, 0.75]) p.medallion({ x: c + e, y: 11.4, w: 0.55, h: 0.55, kind: 'rose' });
    // lower storey: a big pointed recess dressed in tile, with a window in it
    const lo = archPts(c - LOW / 2, c + LOW / 2, LOW_Y, LOW_SP, 14, 0.24);
    tile(rectPts(c - 1.5, c + 1.5, 1.0, 5.5), { bg: r() < 0.5 ? PAL.blueBg : PAL.yellow[2], vine: [PAL.white, PAL.turq, PAL.leaf], flowers: [PAL.pink, PAL.rose, PAL.white, PAL.yellow[0]], bw: 0.08, medallion: r() < 0.5 ? { x: c, y: 5.05, w: 0.7, h: 0.5, kind: 'rose' } : null });
    tile(lo, { bg: r() < 0.5 ? PAL.pinkBg : PAL.yellow[1], flowers: [PAL.rose, PAL.cobalt, PAL.pink, PAL.red], bw: 0.1, medallion: { x: c, y: archApex(LOW, LOW_SP, 0.24) - 0.6, w: 0.75, h: 0.55, kind: r() < 0.4 ? 'lion' : 'rose' } });
    sash(c - WINW / 2, c + WINW / 2, WIN_Y, WIN_SP);
  }
  // the iwan's stone piers: big plain blocks, a carved base
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -PIER : OPEN, xb = s < 0 ? -OPEN : PIER;
    stone(rectPts(xa - 0.02, xb + 0.02, 0, EAVE + 0.05), '#d7c4a2', 0.62);
    dado(xa, xb, 0, PLAT + 0.02, 1.6);
  }
  // the lintel over the iwan: a frieze of small tiles and mirror (grey-blue and white star tiles framed in cobalt,
  // with bits of mirror catching the light), as in the close photos
  fill(rectPts(-OPEN, OPEN, LINTEL, EAVE + 0.2), '#5d6f86', 0, 0.3, 0.5);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 56; i++) {
    const w = 2 * OPEN / 56, h = (EAVE + 0.2 - LINTEL) / 6, x = -OPEN + i * w, y = LINTEL + j * h, cx = x + w / 2, cy = y + h / 2;
    const st = []; for (let k = 0; k < 16; k++) { const t = k / 16 * 6.28, rr = k % 2 ? 0.45 : 1; st.push([cx + Math.cos(t) * w * 0.48 * rr, cy + Math.sin(t) * h * 0.48 * rr]); }
    fill(st, (i + j) % 2 ? '#e8e4d8' : p.pick(['#8fa3b8', '#b8c4cc', '#d9c27a']), r() < 0.3 ? 0.35 : 0, 0.2, 0.62);
  }
  for (const y of [LINTEL, LINTEL + 0.45, EAVE - 0.35, EAVE + 0.2]) fill(rectPts(-OPEN, OPEN, y - 0.05, y + 0.05), PAL.cobalt, 0, 0.3, 0.6);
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
  const mirrorField = (xa, xb, ya, yb, cell = 0.32) => {
    fill(rectPts(xa, xb, ya, yb), '#3b3a36', 0, 0.2, 0.5);
    for (let y = ya; y < yb; y += cell * sy) for (let x = xa; x < xb; x += cell) {
      const k = r();
      // little mirror facets (glow channel = mirror, roughness = facet angle) in star and hexagon patterns
      const cx = x + cell / 2, cy = y + cell * sy / 2, q = cell * 0.46;
      const pts = []; for (let i = 0; i < 6; i++) { const t = i / 6 * 6.28 + 0.52; pts.push([cx + Math.cos(t) * q, cy + Math.sin(t) * q * sy]); }
      fill(pts, k < 0.1 ? '#c9b98a' : '#9fa4a3', 1, k, 0.7);
      stroke(pts, '#2a241c', 0.02);
    }
  };
  // back wall
  mirrorField(0, 14, 0, 14);
  // the great pointed arch of star lattice in the middle, with dark glass behind
  const arch = archPts(3.4, 10.6, 0, 7.2, 16, 0.3);
  fill(arch, '#16130f', 0.3, 0.3, 0.4);
  p.clip(arch, () => {
    const s = 1.0;
    for (let y = 0; y < 14; y += s * sy) for (let x = 3; x < 11; x += s) {
      const cx = x + s / 2, cy = y + s * sy / 2, pts = [];
      for (let i = 0; i < 16; i++) { const t = i / 16 * 6.28, rr = i % 2 ? 0.26 : 0.48; pts.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * sy]); }
      stroke(pts, '#e8e2d2', 0.035);
      if (r() < 0.25) fill([[cx - 0.08, cy - 0.08], [cx + 0.08, cy - 0.08], [cx + 0.08, cy + 0.08], [cx - 0.08, cy + 0.08]], p.pick(['#8a2a2a', '#2a4a8a', '#a08a2a']), 0.4, 0.2, 0.4);
    }
  });
  stroke(arch, '#b8a678', 0.18); stroke(archPts(3.1, 10.9, 0, 7.2, 16, 0.3), '#2a241c', 0.06);
  // tall arched mirror niches either side, smaller panels above
  for (const c of [1.6, 12.4]) {
    const n = archPts(c - 0.9, c + 0.9, 0.8, 7.5, 12, 0.3);
    fill(n, '#bfc3c0', 1, 0.5, 0.6); p.clip(n, () => { for (let k = 0; k < 120; k++) { const x = c + R(-0.9, 0.9), y = R(0.8, 10); fill([[x, y], [x + 0.25, y], [x + 0.25, y + 0.35], [x, y + 0.35]], '#8f9593', 1, r(), 0.55); } });
    stroke(n, '#2a241c', 0.08);
  }
  // side wall: mirror field with two niches; ceiling: a grid of mirror coffers in dark wooden frames
  mirrorField(14, 21, 0, 14, 0.3);
  for (const c of [16.0, 19.2]) { const n = archPts(c - 0.8, c + 0.8, 0.5, 7.8, 12, 0.3); fill(n, '#aeb3b1', 1, 0.4, 0.6); stroke(n, '#2a241c', 0.08); }
  fill(rectPts(21, 28, 0, 14), '#3a2a1e', 0, 0.5, 0.5);
  for (let y = 0; y < 14; y += 1.0) for (let x = 21; x < 28; x += 0.7) fill(rectPts(x + 0.06, x + 0.64, y + 0.08, y + 0.92), '#a8aaa6', 1, r(), 0.6);
  return { p, sy };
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
      const t = i / seg * Math.PI * 2, rr = r0 * (1 - 0.075 * (0.5 + 0.5 * Math.cos(6 * t - y * 2 * Math.PI / 1.1)));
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
  for (const b of bays()) {
    if (b.kind === 'door') { const n = archPts(b.c - DOOR / 2, b.c + DOOR / 2, 0, DOOR_SP, 12, 0.3); holesFront.push(n); niches.push({ c: b.c, n }); continue; }
    holesFront.push(archPts(b.c - UPW / 2, b.c + UPW / 2, UP_Y, UP_SP, 12, 0.22));
    holesFront.push(archPts(b.c - LOW / 2, b.c + LOW / 2, LOW_Y, LOW_SP, 14, 0.24));
  }
  const parts = [];
  const outer = rect(X0, X0 + WF, -0.3, WALLTOP);
  parts.push(slab(outer, holesFront, ZF, WALL_D));
  parts.push(plate(outer, [rect(-OPEN, OPEN, PLAT, LINTEL), ...niches.map((n) => n.n)], ZF - WALL_D));
  for (const n of niches) { // the door niches go deeper
    const bb = rect(n.c - DOOR / 2 - 0.05, n.c + DOOR / 2 + 0.05, -0.3, archApex(DOOR, DOOR_SP, 0.3) + 0.05);
    parts.push(slab(bb, [n.n], ZF - WALL_D, 0.6), plate(bb, [], ZF - WALL_D - 0.6));
  }
  // the stone piers of the iwan, the platform with its carved front, the eave, the cornice and coping
  for (const s of [-1, 1]) parts.push(box(s < 0 ? -PIER : OPEN, s < 0 ? -OPEN : PIER, 0, EAVE, ZF - WALL_D, ZF + 0.45));
  parts.push(box(-PIER - 0.1, PIER + 0.1, 0, PLAT, ZF - 7.4, ZF + 1.6));
  parts.push(box(X0, X0 + WF, WALLTOP, CORN, ZF - 1, ZF + 0.5));
  parts.push(box(X0 - 0.3, X0 + WF + 0.3, CORN, COPE, ZF - 1, ZF + 0.7));
  const geo = planarUV(mergeGeometries(parts));
  const mat = facadeMaterial(map, nrm, dataT, U);
  const front = new Mesh(geo, mat); front.castShadow = front.receiveShadow = true; G.add(front);

  // the pale eave over the iwan, and the steps up to it
  const pale = new MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.6, metalness: 0, map: stoneTex.map, normalMap: stoneTex.normalMap });
  litPatch(pale, U, 'eave');
  const eave = new Mesh(mergeGeometries([box(-PIER - 0.3, PIER + 0.3, EAVE, EAVE + 0.22, ZF - WALL_D, ZF + 1.05), box(-PIER - 0.3, PIER + 0.3, EAVE + 0.22, EAVE + 0.3, ZF - WALL_D, ZF + 0.95)]), pale);
  eave.castShadow = eave.receiveShadow = true; G.add(eave);
  const steps = []; for (let k = 0; k < 4; k++) steps.push(box(-3.2 - k * 0.15, 3.2 + k * 0.15, 0, PLAT - k * 0.325, ZF + 1.6, ZF + 1.6 + (k + 1) * 0.36));
  const stepMesh = new Mesh(mergeGeometries(steps), pale); stepMesh.receiveShadow = stepMesh.castShadow = true; G.add(stepMesh);

  // the two twisted columns
  const colMat = new MeshStandardMaterial({ color: 0xead2bd, roughness: 0.5, metalness: 0, map: stoneTex.map, normalMap: stoneTex.normalMap });
  litPatch(colMat, U, 'col');
  const cg = ropeColumn(LINTEL - PLAT - 0.8, 0.4);
  for (const x of [-3.55, 3.55]) { const m = new Mesh(cg, colMat); m.position.set(x, PLAT, ZF + 0.25); m.castShadow = m.receiveShadow = true; G.add(m); }

  // the mirror hall behind
  const I = paintInterior();
  const iMap = tex(I.p.ca, true), iData = tex(I.p.cd, false);
  const hall = [];
  const D = 7.1, zb = ZF - WALL_D - D, y0 = PLAT, y1 = EAVE - 0.6;
  const quad = (pts, uvs) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([...pts[0], ...pts[1], ...pts[2], ...pts[0], ...pts[2], ...pts[3]], 3)); g.setAttribute('uv', new Float32BufferAttribute([...uvs[0], ...uvs[1], ...uvs[2], ...uvs[0], ...uvs[2], ...uvs[3]], 2)); g.computeVertexNormals(); return g; };
  hall.push(quad([[-OPEN, y0, zb], [OPEN, y0, zb], [OPEN, y1, zb], [-OPEN, y1, zb]], [[0, 0], [0.5, 0], [0.5, 1], [0, 1]]));
  hall.push(quad([[-OPEN, y0, ZF - WALL_D], [-OPEN, y0, zb], [-OPEN, y1, zb], [-OPEN, y1, ZF - WALL_D]], [[0.5, 0], [0.75, 0], [0.75, 1], [0.5, 1]]));
  hall.push(quad([[OPEN, y0, zb], [OPEN, y0, ZF - WALL_D], [OPEN, y1, ZF - WALL_D], [OPEN, y1, zb]], [[0.75, 0], [0.5, 0], [0.5, 1], [0.75, 1]]));
  hall.push(quad([[-OPEN, y1, zb], [OPEN, y1, zb], [OPEN, y1, ZF - WALL_D], [-OPEN, y1, ZF - WALL_D]], [[0.75, 0], [0.75, 1], [1, 1], [1, 0]]));
  const hallMat = mirrorMaterial(iMap, iData, U);
  const hallMesh = new Mesh(mergeGeometries(hall), hallMat); hallMesh.receiveShadow = true; G.add(hallMesh);

  // the marble throne: a white platform on carved figures, a lattice back, under glass
  const marble = new MeshStandardMaterial({ color: 0xf0ece2, roughness: 0.35, metalness: 0, map: stoneTex.map });
  litPatch(marble, U, 'marble');
  const th = [box(-2.6, 2.6, PLAT, PLAT + 0.9, zb + 1.0, zb + 3.6), box(-2.8, 2.8, PLAT + 0.9, PLAT + 1.05, zb + 0.9, zb + 3.75), box(-1.2, 1.2, PLAT + 1.05, PLAT + 2.6, zb + 1.0, zb + 1.3), box(-2.7, -2.5, PLAT + 1.05, PLAT + 1.8, zb + 1.0, zb + 3.7), box(2.5, 2.7, PLAT + 1.05, PLAT + 1.8, zb + 1.0, zb + 3.7)];
  for (let k = 0; k < 7; k++) { const c = new CylinderGeometry(0.16, 0.2, 0.85, 8); c.translate(-2.2 + k * 0.73, PLAT + 0.45, zb + 3.7); th.push(c.toNonIndexed()); const hd = new CylinderGeometry(0.09, 0.11, 0.25, 8); hd.translate(-2.2 + k * 0.73, PLAT + 1.2, zb + 3.7); th.push(hd.toNonIndexed()); }
  for (const x of [-1.6, -1.0, 1.0, 1.6]) { const c = new CylinderGeometry(0.1, 0.12, 0.55, 8); c.translate(x, PLAT + 1.35, zb + 3.6); th.push(c.toNonIndexed()); }
  const throne = new Mesh(mergeGeometries(th), marble); throne.castShadow = throne.receiveShadow = true; G.add(throne);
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
  for (const s of [-1, 1]) for (const x of [11.15, 18.5, 25.7]) { const c = new CylinderGeometry(0.09, 0.09, WALLTOP - 0.2, 8); c.translate(s * x, (WALLTOP - 0.2) / 2, ZF + 0.12); pipes.push(c.toNonIndexed()); }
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

  return { group: G, mat, hallMat, layout: { OPEN, PIER, PLAT, LINTEL, EAVE, COPE, ZF } };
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
