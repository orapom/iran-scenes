// The south side of the Enghelab (Atiq) courtyard, either side of the gold iwan: a two-storey arcade dressed in
// Safavid tile, measured from the photos taken across the courtyard. Each bay (4.5 m) is a framed panel with a
// pointed niche on each floor: below, a niche with a door or a lattice screen at the back and a small stalactite hood;
// above, a deeper loggia niche with a pale stalactite hood, a small arched window and potted plants on its sill.
// Geometric strapwork pilasters part the bays, a tile band runs between the floors and a tile parapet with a white
// coping caps it at 12.1 m. Next to the iwan on each side is a wider bay (7.2 m) with a two-storey arch: on the left
// its lower half holds gilded doors between black stone piers, on the right the great steel-lattice window of the tomb
// chamber in its gold frame.
//
// Frame: x east (right in the view), y up from the paving, the arcade's face at z = 0, the courtyard toward +z.
// All arcade surfaces take UVs from x and y on one painted sheet (93 x 12.2 m) that repeats every 93 m (20.67 bays),
// so the bays beyond the sheet line up with their holes.
import {
  Shape, Path, ShapeGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Group, MeshStandardMaterial,
  CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, RepeatWrapping, Vector2, Vector3, Color, InstancedMesh, Object3D, IcosahedronGeometry, DoubleSide, PlaneGeometry, CylinderGeometry,
} from 'three';
import { goldMaterial } from './gold.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { painter, archPts, archApex, rectPts, normalCanvas, PAL } from './paint.js';

export const HALF = 52.25;                // the courtyard is 104.5 m east-west
export const IW = 7.8;                    // half-width of the iwan's frame (pishtaq)
export const SPEC = [7.8 + 4.5, 7.8 + 4.5 + 7.2];   // the wide bays: |x| from 12.3 to 19.5
export const PITCH = 4.5;
export const Y = { low: 4.75, band: 5.45, up: 10.9, top: 12.1 };
const SX0 = -46.5, SW = 93, SH = 12.2;
const WALL = 0.35;

// the bays, each { c, w, kind }
export function bays() {
  const L = [];
  for (const s of [-1, 1]) {
    L.push({ c: s * (IW + 2.25), w: PITCH, kind: 'bay', s, i: 0 });
    L.push({ c: s * (SPEC[0] + 3.6), w: 7.2, kind: s < 0 ? 'window' : 'passage', s });
    for (let k = 0, x = SPEC[1]; x + PITCH <= HALF - 0.6; k++, x += PITCH) L.push({ c: s * (x + PITCH / 2), w: PITCH, kind: 'bay', s, i: k + 1 });
  }
  return L;
}
// the niche openings of a bay (in the front slab) and how deep each goes
const UPW = 3.0, UP_SP = 8.6, UP_SH = 0.12, UP_D = 1.15;
const LOW = 3.1, LOW_SP = 2.6, LOW_SH = 0.12, LOW_D = 0.85;
const SPW = 5.0, SP_SP = 7.9, SP_SH = 0.05, SP_D = 1.6;
function niches(b) {
  if (b.kind === 'bay') return [
    { pts: archPts(b.c - UPW / 2, b.c + UPW / 2, Y.band + 0.3, UP_SP, 12, UP_SH), d: UP_D, up: true },
    { pts: archPts(b.c - LOW / 2, b.c + LOW / 2, 0, LOW_SP, 12, LOW_SH), d: LOW_D, up: false },
  ];
  return [
    { pts: archPts(b.c - SPW / 2, b.c + SPW / 2, Y.band + 0.3, SP_SP, 14, SP_SH), d: SP_D, up: true, big: true },
    { pts: rectPts(b.c - 2.45, b.c + 2.45, 0, 4.3), d: 0.7, up: false, big: true },
  ];
}

// ---------------------------------------------------------------------------------------------- the painted sheet
function paintSheet() {
  const p = painter(8192, 1024, SW, SH, SX0, 4417);
  const { fill, stroke, arabesque, strap, fillet, frieze, muqarnas, lattice, frame, R, r, pick, a } = p;
  // the whole front first: fine navy arabesque, so nothing is ever bare
  arabesque(rectPts(SX0, SX0 + SW, 0, SH), { dens: 0.5, border: false, S: 0.9 });
  // a niche's back wall and hood as the photos show them: a pale stalactite hood over the upper part, below it a field of
  // small tile lighter than the front (grey-blue ground, white stars) round a dark arched window
  const nicheBack = (pts, spring, hoodH, v, glow) => {
    void 0;
    arabesque(pts, { border: false, bg: ['#4f6a9a', '#45608f', '#56719f'][v % 3], style: 2, S: 0.36, glow });
    const b = p.bbox(pts);
    muqarnas(archPts(b.xa, b.xb, spring - hoodH, spring, 12, UP_SH), { rows: Math.round((hoodH + (b.xb - b.xa) * 0.5) / 0.34), base: spring - hoodH, glow: glow + 0.35, cell: ['#e2e0d8', '#d9dbd9', '#e6e1d4'][v % 3], line: '#4a5e92', shade: '90,110,150' });
  };
  for (const b of bays()) {
    if (Math.abs(b.c) - b.w / 2 > -SX0 + 0.01) continue;
    const xa = b.c - b.w / 2, xb = b.c + b.w / 2;
    // each bay is its own panel: the tile-makers varied the ground and the scroll from bay to bay
    const v = ((b.i ?? 0) * 7 + (b.s > 0 ? 3 : 0) + (b.kind === 'bay' ? 0 : 5)) % 5;
    const bgA = PAL.cobalt[v], bgB = PAL.cobalt[(v + 2) % 5];
    // marble skirting, a little stained along the paving
    fill(rectPts(xa, xb, 0, 0.55), '#d6d4cd', 0, 0.35, 0.62);
    for (let i = 0; i < 8; i++) { a.fillStyle = `rgba(90,85,75,${R(0.04, 0.1)})`; a.fillRect(p.X(R(xa, xb)), p.Y(R(0.05, 0.3)), R(0.2, 0.8) * p.P, R(0.05, 0.25) * p.PY); }
    stroke([[xa, 0.55], [xb, 0.55]], '#a9a59c', 0.03, 0.5, true);
    if (b.kind === 'bay') {
      // as c2 and c14 show each bay: a lapis spandrel panel; the niche framed by a grey-lavender geometric band and
      // white fillets; inside it a white stalactite hood over the top third, and under the hood the back wall of
      // dark tile holding a tall pointed window (dark wood frame and glass) above the sill with its pots
      const up = archPts(b.c - UPW / 2, b.c + UPW / 2, Y.band + 0.3, UP_SP, 12, UP_SH);
      arabesque(rectPts(xa + 0.26, xb - 0.26, Y.band + 0.05, Y.up - 0.05), { bg: bgA, style: [0, 3, 1, 3, 0][v], S: [1.0, 1.25, 1.15, 1.1, 0.9][v], v });
      arabesque(up, { border: false, bg: ['#26336a', '#2a3872', '#233064'][v % 3], style: (v + 1) % 2, S: 0.42, glow: 0.12 });
      const spU = archApex(UPW, UP_SP, UP_SH);
      muqarnas(archPts(b.c - UPW / 2, b.c + UPW / 2, UP_SP - 0.55, UP_SP, 12, UP_SH), { rows: Math.round((spU - UP_SP + 0.55) / 0.36), base: UP_SP - 0.55, glow: 0.5, cell: ['#eeece6', '#e8e9e8', '#efebe2'][v % 3], line: '#7586b2', shade: '120,132,160' });
      stroke(up, '#7f8fb4', 0.3, 0.68); stroke(up, '#3a4c86', 0.1); stroke(up, PAL.white, 0.04, 0.7);
      const wTop = UP_SP - 0.75, win = archPts(b.c - 0.62, b.c + 0.62, Y.band + 0.55, wTop - 0.62, 10, 0.2);
      fill(archPts(b.c - 0.74, b.c + 0.74, Y.band + 0.5, wTop - 0.6, 10, 0.2), '#3a2c22', 0.05, 0.5, 0.7);
      fill(win, '#161b24', 0.95, 0.12, 0.35);
      // the glazing bars and a faint sky in the glass
      stroke([[b.c, Y.band + 0.55], [b.c, wTop]], '#3a2c22', 0.06, 0.65, true);
      for (let y = Y.band + 1.1; y < wTop - 0.4; y += 0.55) stroke([[b.c - 0.62, y], [b.c + 0.62, y]], '#3a2c22', 0.04, 0.65, true);
      p.a.save(); p.path(p.a, win); p.a.clip(); const gg = p.a.createLinearGradient(0, p.Y(wTop), 0, p.Y(Y.band + 0.5)); gg.addColorStop(0, 'rgba(120,140,170,0.25)'); gg.addColorStop(1, 'rgba(20,25,35,0)'); p.a.fillStyle = gg; p.a.fill(); p.a.restore();
      fill(rectPts(b.c - UPW / 2, b.c + UPW / 2, Y.band + 0.3, Y.band + 0.5), '#cfcbc0', 0, 0.4, 0.6);
      // lower floor: a white stalactite hood over a dark doorway (a wooden door or a dark lattice screen)
      const lo = archPts(b.c - LOW / 2, b.c + LOW / 2, 0, LOW_SP, 12, LOW_SH);
      arabesque(rectPts(xa + 0.26, xb - 0.26, 0.55, Y.low - 0.05), { bg: bgB, style: [1, 4, 3, 0, 4][v], S: [1.05, 0.8, 1.1, 1.0, 0.9][v], v: v + 1 });
      arabesque(lo, { border: false, bg: '#26336a', style: v % 2, S: 0.4, glow: 0.12 });
      const spL = archApex(LOW, LOW_SP, LOW_SH);
      muqarnas(archPts(b.c - LOW / 2, b.c + LOW / 2, LOW_SP - 0.35, LOW_SP, 12, LOW_SH), { rows: Math.round((spL - LOW_SP + 0.35) / 0.34), base: LOW_SP - 0.35, glow: 0.55, cell: ['#eeece6', '#e8e9e8', '#efebe2'][(v + 1) % 3], line: '#7586b2', shade: '120,132,160' });
      stroke(lo, '#7f8fb4', 0.28, 0.68); stroke(lo, '#3a4c86', 0.09); stroke(lo, PAL.white, 0.04, 0.7);
      if ((b.i + (b.s > 0 ? 1 : 0)) % 2 === 0) {
        const dp = archPts(b.c - 0.85, b.c + 0.85, 0, 2.05, 10, 0.2);
        fill(archPts(b.c - 1.0, b.c + 1.0, 0, 2.1, 10, 0.2), '#c9c3b2', 0.2, 0.35, 0.6);
        fill(dp, '#2a1c14', 0.05, 0.6, 0.45);
        stroke([[b.c, 0], [b.c, 2.7]], '#160e09', 0.03, 0.4, true);
        for (let y = 0.3; y < 2.1; y += 0.42) for (const sd of [-1, 1]) stroke(rectPts(b.c + sd * 0.12, b.c + sd * 0.7, y, y + 0.32), '#4a3020', 0.02, 0.55);
      } else {
        fill(archPts(b.c - 1.0, b.c + 1.0, 0.45, LOW_SP - 0.4, 10, 0.2), '#15191f', 0.9, 0.3, 0.3);
        // (c2 left: some lower bays hold gilded grilles, the others dark steel ones)
        const gilt = (b.i % 3) === 1;
        if (gilt) fill(archPts(b.c - 1.0, b.c + 1.0, 0.45, LOW_SP - 0.4, 10, 0.2), '#3a2e18', 0.9, 0.3, 0.3);
        lattice(archPts(b.c - 0.9, b.c + 0.9, 0.5, LOW_SP - 0.45, 10, 0.2), { hole: gilt ? '#2a2112' : '#141820', glow: 0.9, s: gilt ? 0.16 : 0.2, bar: gilt ? '#d6ae58' : '#8f9ab4' });
      }
      frame(rectPts(xa, xb, 0.55, Y.up), 0.22, { s: 0.1, bg: '#6e7a96', c1: '#2c3a6c', c2: '#d9d2bf', c3: '#4b8fa6' });
    } else {
      // the wide bay: a big two-storey arch with a deep blue stalactite hood; under the dome (left) the bay of the
      // steel-lattice window, its lower part gilded with three small arches; on the right a deep passage
      const up = archPts(b.c - SPW / 2, b.c + SPW / 2, Y.band + 0.3, SP_SP, 14, SP_SH);
      arabesque(rectPts(xa + 0.26, xb - 0.26, Y.band + 0.05, Y.up - 0.05), { bg: '#1c2a64', style: 1, S: 1.3, v: 9 });
      stroke(up, PAL.pale, 0.36, 0.68); stroke(up, '#5d7fae', 0.12); fillet(up, 0.06);
      fill(up, '#24346c', 0.2, 0.35, 0.5);
      const spA = archApex(SPW, SP_SP, SP_SH);
      // (round 7, c2 x230-455): the big niche's back is arabesque tile (no stalactite honeycomb), with a tall pointed
      // window in the middle, dark glass behind white tracery (a mullion, two pointed lights and a roundel over them)
      arabesque(archPts(b.c - SPW / 2 + 0.1, b.c + SPW / 2 - 0.1, Y.band + 0.4, SP_SP, 14, SP_SH), { border: false, bg: '#23306a', style: 0, S: 0.7, v: 4, glow: 0.2 });
      const wl = b.c - 1.15, wr = b.c + 1.15, wb = Y.band + 0.55, ws = SP_SP - 0.9;
      fill(archPts(wl - 0.14, wr + 0.14, wb - 0.1, ws, 12, 0.2), '#d9d6cc', 0.1, 0.4, 0.7);
      fill(archPts(wl, wr, wb, ws, 12, 0.2), '#141a26', 0.95, 0.12, 0.35);
      stroke([[b.c, wb], [b.c, ws + 0.2]], '#e6e3da', 0.07, 0.7, true);
      for (const [l, r] of [[wl + 0.1, b.c - 0.06], [b.c + 0.06, wr - 0.1]]) stroke(archPts(l, r, wb, ws - 0.2, 8, 0.2), '#e6e3da', 0.05, 0.7);
      p.a.strokeStyle = '#e6e3da'; p.a.lineWidth = 0.05 * p.M; p.a.beginPath(); p.a.arc(p.X(b.c), p.Y(ws + 0.55), 0.38 * p.M, 0, 6.29); p.a.stroke();
      for (let y = wb + 0.5; y < ws - 0.3; y += 0.5) stroke([[wl, y], [wr, y]], '#cfcac0', 0.025, 0.7, true);
      // the spandrels over the arch: two small yellow-and-white stars (c2)
      for (const sd of [-1, 1]) { const cx = b.c + sd * (SPW / 2 + 0.2), cy = Y.up - 0.55; fill([[cx - 0.3, cy], [cx, cy + 0.3], [cx + 0.3, cy], [cx, cy - 0.3]], '#c9a24e', 0.1, 0.4, 0.7); fill([[cx - 0.15, cy], [cx, cy + 0.15], [cx + 0.15, cy], [cx, cy - 0.15]], '#e8e4d8', 0.1, 0.4, 0.7); }
      // the frieze under it
      frieze(b.c - 2.45, b.c + 2.45, 4.3, Y.low, { bg: '#1b2a66' });
      for (const sd of [-1, 1]) {
        fill(rectPts(b.c + sd * 2.45, b.c + sd * 3.1, 0, Y.band), '#2a2a2e', 0, 0.25, 0.7);
        fill(rectPts(b.c + sd * 2.55, b.c + sd * 3.0, 1.7, 2.05), '#1f6d45', 0.5, 0.3, 0.72);
      }
      frame(rectPts(xa, xb, 0.55, Y.up), 0.3);
      void spA;
    }
  }
  // the band between the floors: a run of small geometric tile, with a white fillet each side
  for (const [xa, xb] of [[SX0, -IW], [IW, SX0 + SW]]) {
    strap(rectPts(xa, xb, Y.low, Y.band), { s: 0.16, bg: '#26326a', c1: '#a9b4cc', c2: '#b99a52', c3: '#4b8fa6' });
    fillet([[xa, Y.low], [xb, Y.low]], 0.05); fillet([[xa, Y.band], [xb, Y.band]], 0.05);
    // the parapet: in the photos a band of small geometric tile (no writing) under a pale coping
    strap(rectPts(xa, xb, Y.up + 0.08, Y.top - 0.18), { s: 0.2, bg: '#2a3770', c1: '#8e9cbc', c2: '#5d7fae', c3: '#d6d9df' });
    fillet([[xa, Y.up + 0.08], [xb, Y.up + 0.08]], 0.04);
    fill(rectPts(xa, xb, Y.top - 0.18, SH), '#e8e6df', 0, 0.55, 0.7);
    p.weather(xa, xb, Y.top - 0.2, 2.5);
  }
  return p;
}

// ---------------------------------------------------------------------------------------------- geometry helpers
const shapeOf = (pts) => { const s = new Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; };
const pathOf = (pts) => { const s = new Path(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; };
function plate(outer, holes, z) { const s = shapeOf(outer); for (const h of holes) s.holes.push(pathOf(h)); const g = new ShapeGeometry(s); g.translate(0, 0, z); return g.toNonIndexed(); }
export const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
// the reveal of a niche: its outline swept back from the face to the niche's back, faces looking inward
function reveal(pts, z0, z1) {
  const pos = [], nrm = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    // the outline runs up the left jamb, over and down the right: inward is to its right (nx, ny) flipped
    const q = [[ax, ay, z0], [bx, by, z1], [bx, by, z0], [ax, ay, z0], [ax, ay, z1], [bx, by, z1]];
    for (const v of q) { pos.push(...v); nrm.push(nx, ny, 0); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nrm, 3)); return g;
}
function planarUV(g) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - SX0) / SW; uv[i * 2 + 1] = p.getY(i) / SH; }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
function revealUV(g) { // around the reveal: u along x+y (the strap repeats), v across its depth
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + p.getY(i)) / 1.2; uv[i * 2 + 1] = -p.getZ(i) / 1.2; }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}

// the reveals' tile: white and light-blue star-and-cross strapwork on navy (repeats every 1.2 m)
function revealTexture() {
  const p = painter(256, 256, 1.2, 1.2, 0, 77);
  p.strap(rectPts(0, 1.2, 0, 1.2), { s: 0.15, bg: '#2a376a', c1: '#6f84ac', c2: '#41728e', c3: '#b9c2d4' });
  const t = new CanvasTexture(p.ca); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}

// ---------------------------------------------------------------------------------------------- the arcade
export function arcade(U, env) {
  const G = new Group();
  const P = paintSheet();
  const tex = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.wrapS = RepeatWrapping; return t; };
  const map = tex(P.ca, true), dataT = tex(P.cd, false), nrm = tex(normalCanvas(P.cd, 2.2), false);

  const front = [], backs = [], revs = [];
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -HALF : IW, xb = s < 0 ? -IW : HALF;
    const holes = [];
    for (const b of bays()) if (b.s === s) for (const n of niches(b)) {
      holes.push(n.pts);
      backs.push(plate(n.pts, [], -WALL - n.d));
      revs.push(reveal(n.pts, 0, -WALL - n.d));
    }
    front.push(plate(rectPts(xa, xb, 0, Y.top), holes, 0));
    // the coping: a white moulding standing a little proud, and the flat roof behind
    front.push(box(xa, xb, Y.top - 0.18, Y.top, -0.4, 0.12));
  }
  // the black stone piers of the wide bays
  for (const b of bays()) if (b.kind !== 'bay') for (const sd of [-1, 1]) { const cx = b.c + sd * 2.775; front.push(box(cx - 0.33, cx + 0.33, 0, Y.band, -0.1, 0.22)); }
  const geo = planarUV(mergeGeometries([...front, ...backs]));
  const mat = facadeMaterial(map, nrm, dataT, U);
  const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true; G.add(m);

  const rt = revealTexture();
  const rmat = facadeMaterial(rt, null, null, U, 'reveal');
  const rm = new Mesh(revealUV(mergeGeometries(revs)), rmat); rm.receiveShadow = true; G.add(rm);

  // the flat roofs behind the parapet (plaster grey), with the upper rooms' boxes and the light poles
  const roofMat = new MeshStandardMaterial({ color: 0xbdb9b0, roughness: 0.9 });
  const roofs = [box(-HALF, -IW, Y.top - 0.6, Y.top - 0.2, -14, -0.4), box(IW, HALF, Y.top - 0.6, Y.top - 0.2, -14, -0.4)];
  G.add(new Mesh(mergeGeometries(roofs), roofMat));

  // potted plants on the upper sills: small round shrubs, three or four to a niche
  const pots = [], leaves = [];
  const dummy = new Object3D();
  for (const b of bays()) if (b.kind === 'bay') for (let k = 0; k < 3; k++) {
    const x = b.c - 0.85 + k * 0.85 + (k % 2 ? 0.06 : -0.04), z = -WALL - UP_D + 0.45;
    pots.push([x, Y.band + 0.3, z]);
  }
  // individual planters (c7, c10): a round glazed pot each, and in it a leafy plant of several small clumps, darker and
  // more varied than a single lump; not every pot the same plant
  const shrubG = new IcosahedronGeometry(0.13, 1);
  const shrubM = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  // by night the niche lamps behind light the plants (no black blobs on the sills)
  shrubM.onBeforeCompile = (sh) => { sh.uniforms.uLamp = U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(0.7, 0.75, 0.6);'); };
  shrubM.customProgramCacheKey = () => 'irs-shrub';
  const NC = 6, shrubs = new InstancedMesh(shrubG, shrubM, pots.length * NC);
  const greens = [0x3e5f30, 0x4a6b36, 0x34522a, 0x587a3c, 0x2f4a2a, 0x6a7f3a].map((h) => new Color(h));
  let n = 0;
  pots.forEach(([x, y, z], pi) => {
    const tall = (pi * 5) % 4 === 0, g0 = greens[(pi * 7) % greens.length];
    for (let j = 0; j < NC; j++) {
      const a2 = j / NC * 6.28 + pi, rr = j === 0 ? 0 : 0.1 + 0.03 * ((j * 3 + pi) % 3);
      dummy.position.set(x + Math.cos(a2) * rr, y + 0.36 + (j === 0 ? (tall ? 0.32 : 0.16) : 0.06 + 0.05 * ((j + pi) % 3)), z + Math.sin(a2) * rr);
      const sc = tall ? 1.1 : 0.9; dummy.scale.set(sc, sc * (tall && j === 0 ? 1.8 : 1.0), sc); dummy.rotation.set(j + pi, j * 0.7, 0); dummy.updateMatrix();
      shrubs.setMatrixAt(n, dummy.matrix); shrubs.setColorAt(n, g0.clone().multiplyScalar(0.8 + 0.4 * ((j * 13 + pi) % 5) / 5)); n++;
    }
  });
  shrubs.castShadow = true; G.add(shrubs);
  const potM = new MeshStandardMaterial({ color: 0xb06a44, roughness: 0.45 });
  const potGs = pots.map(([x, y, z], pi) => { const g = new CylinderGeometry(0.15, 0.11, 0.3, 10); g.translate(x, y + 0.15, z); if (pi % 3 === 0) potM.color.set(0xb06a44); return g.toNonIndexed(); });
  G.add(new Mesh(mergeGeometries(potGs), potM));

  // the fittings of the two wide bays' lower openings. Left, under the dome: the steel-lattice window of the tomb
  // chamber (c12, c7), a gilded screen with three pointed arches of fine steel grille, green-lit behind at night.
  // Right: a deep passage, dark by day, lamplit by night.
  for (const b of bays()) if (b.kind !== 'bay') {
    const steel = b.kind === 'window';
    const fp = painter(512, 448, 4.9, 4.3, b.c - 2.45, steel ? 61 : 62);
    if (steel) {
      fp.fill(rectPts(b.c - 2.45, b.c + 2.45, 0, 4.3), '#ffffff', 0, 0.3, 0.7);
      // gilded panelling with a lattice frieze over the arches
      for (let x = b.c - 2.35; x < b.c + 2.3; x += 0.38) fp.stroke(rectPts(x, x + 0.3, 0.1, 0.5), '#9a8a5a', 0.02, 0.55);
      fp.lattice(rectPts(b.c - 2.3, b.c + 2.3, 3.75, 4.2), { hole: '#3a3220', glow: 0.5, s: 0.14, bar: '#ffffff' });
      for (let k = -1; k <= 1; k++) {
        const cx = b.c + k * 1.55, ar = archPts(cx - 0.65, cx + 0.65, 0.6, 2.75, 12, 0.18);
        fp.fill(archPts(cx - 0.75, cx + 0.75, 0.55, 2.75, 12, 0.18), '#e8dcc0', 0, 0.25, 0.75);
        fp.fill(ar, '#1f3a2c', 1.0, 0.4, 0.3);
        fp.a.save(); fp.path(fp.a, ar); fp.a.clip(); fp.d.save(); fp.path(fp.d, ar); fp.d.clip();
        fp.a.strokeStyle = '#c8ccc8'; fp.d.strokeStyle = fp.data(0, 0.25, 0.7); fp.a.lineWidth = fp.d.lineWidth = 0.03 * fp.M;
        for (const g of [fp.a, fp.d]) { g.beginPath(); for (let x = cx - 0.7; x <= cx + 0.7; x += 0.12) { g.moveTo(fp.X(x), fp.Y(0.6)); g.lineTo(fp.X(x), fp.Y(3.6)); } for (let y = 0.6; y <= 3.6; y += 0.12) { g.moveTo(fp.X(cx - 0.7), fp.Y(y)); g.lineTo(fp.X(cx + 0.7), fp.Y(y)); } g.stroke(); }
        fp.a.restore(); fp.d.restore();
        fp.stroke(ar, '#8a7a4a', 0.05, 0.75);
      }
      const ft = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
      const greenGlow = { value: new Color(0.55, 1.0, 0.7) };
      const fm = goldMaterial(U, { map: ft(fp.ca, true), normalMap: ft(normalCanvas(fp.cd, 2), false) }, env, { key: 'gold-fit-window', data: ft(fp.cd, false), glowCol: new Color(0.45, 1.0, 0.6), rough: 0.2, flood: 1.4, floodY: new Vector3(0, 6, 0.3) });
      void greenGlow;
      const pg = new PlaneGeometry(4.9, 4.3); pg.translate(b.c, 2.15, -WALL - 0.7 + 0.03);
      const mm = new Mesh(pg, fm); mm.receiveShadow = true; G.add(mm);
    } else {
      fp.fill(rectPts(b.c - 2.45, b.c + 2.45, 0, 4.3), '#23262e', 0.25, 0.7, 0.5);
      fp.muqarnas(archPts(b.c - 2.45, b.c + 2.45, 3.3, 3.9, 12, 0.1), { rows: 3, base: 3.3, cell: '#3c4a7a', line: '#9fb0d0', shade: '10,15,40', glow: 0.5, dots: false });
      fp.fill(archPts(b.c - 1.2, b.c + 1.2, 0, 2.6, 12, 0.18), '#0f1116', 0.9, 0.8, 0.3);
      fp.fill(archPts(b.c - 0.6, b.c + 0.6, 0, 2.0, 12, 0.18), '#5a4a32', 1.0, 0.6, 0.3);
      const t = new CanvasTexture(fp.ca); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
      const pm = facadeMaterial(t, null, new CanvasTexture(fp.cd), U, 'passage');
      const pg = new PlaneGeometry(4.9, 4.3); pg.translate(b.c, 2.15, -WALL - 0.7 + 0.03);
      G.add(new Mesh(pg, pm));
    }
  }

  return { group: G, mat, rmat, sheet: P };
}

// The tile material: the painted sheet with its relief and roughness; recesses see less sky; at night the niche backs
// glow (lamps inside them light the white hoods and the lattices), and there is a low warm wash from the courtyard
// lamps and the gold of the iwan.
export function facadeMaterial(map, normalMap, dataT, U, key = 'arc') {
  const m = new MeshStandardMaterial({ map, normalMap: normalMap || null, roughnessMap: dataT || null, roughness: dataT ? 1 : 0.32, metalness: 0, envMapIntensity: 0.85, shadowSide: DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tData: { value: dataT }, uLamp: U.uLamp, uNight: U.uNight, tNoise: { value: U.noise }, uNicheCol: U.uNicheCol, uWashCol: U.uWashCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tData, tNoise; uniform float uLamp, uNight; uniform vec3 uNicheCol, uWashCol; varying vec3 vWq; float gAO; vec4 gD; vec3 gTile; float gMir;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        gD = ${dataT ? 'texture2D(tData, vMapUv)' : 'vec4(0.0, 0.35, 0.5, 1.0)'};
        vec4 nz = texture2D(tNoise, vWq.xy * 0.04 + vWq.z * 0.02);
        diffuseColor.rgb *= (0.9 + 0.18 * nz.r) * ${key === 'reveal' ? '0.55' : key === 'pishtaq' ? '0.62' : '0.8'};
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))), 0.5 + 0.1 * smoothstep(0.45, 0.8, nz.g));
        // c2: from the courtyard the faience mixes to a muted blue-grey; the white cells and rosettes are glazed off-white
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.27, 0.32) * 0.8, 0.16);
        // silvery mirror-work in the niche hoods (c7, c10): the pale cells deep in a niche are faced with mirror glass
        gMir = smoothstep(0.35, 0.8, -vWq.z) * smoothstep(0.32, 0.5, dot(diffuseColor.rgb, vec3(0.33)));
        float dep = clamp(-vWq.z / 1.4, 0.0, 1.0);
        gAO = 1.0 - 0.68 * dep;
        // each glazed tile (20 cm) sits a hair askew and was fired a touch different: a random tilt and polish per tile
        vec3 tc = floor(vWq / 0.2 + 0.001);
        gTile = fract(sin(vec3(dot(tc, vec3(12.99, 78.23, 37.71)), dot(tc, vec3(39.35, 11.13, 83.17)), dot(tc, vec3(73.1, 27.9, 51.3)))) * 43758.55);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 pw = (gTile - 0.5) * 0.09; vec3 pv = mat3(viewMatrix) * pw; normal = normalize(normal + pv - dot(pv, normal) * normal); }
        gMir *= 1.0 - smoothstep(0.2, 0.45, length(fwidth(vWq)) / 0.06);
        if (gMir > 0.01) { vec3 fc = floor(vWq / 0.06); vec3 fh = fract(sin(vec3(dot(fc, vec3(12.99, 78.23, 37.71)), dot(fc, vec3(39.35, 11.13, 83.17)), dot(fc, vec3(73.1, 27.9, 51.3)))) * 43758.55); vec3 pv = mat3(viewMatrix) * ((fh - 0.5) * 0.7 * gMir); normal = normalize(normal + pv - dot(pv, normal) * normal); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(clamp(roughnessFactor * (0.45 + 0.35 * gTile.z), 0.06, 1.0), 0.06, gMir);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= gAO; reflectedLight.indirectSpecular *= gAO;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float inNiche = smoothstep(0.25, 0.6, -vWq.z);
          float glow = gD.r * inNiche;
          // c5: some bays are lit pink-red inside, some white, most warm
          ${key === 'arc' ? `float axb = abs(vWq.x), bayI = (axb < 12.3 ? 0.0 : axb < 19.5 ? 1.0 : 2.0 + floor((axb - 19.5) / 4.5)) + (vWq.x < 0.0 ? 40.0 : 0.0);
          float bayH = fract(sin(bayI * 12.9898 + 3.1) * 43758.55);
          vec3 nc = bayH < 0.22 ? vec3(1.15, 0.38, 0.5) : bayH < 0.4 ? vec3(0.95, 0.97, 1.05) : uNicheCol;` : 'vec3 nc = uNicheCol;'}
          // the niche lamps: brightest at the back, under the hood
          totalEmissiveRadiance += uLamp * glow * nc * (0.55 + 0.25 * nz.b) * mix(vec3(1.0), diffuseColor.rgb * 1.6, 0.55);
          // a soft glow spilling onto the reveals and the face around each niche
          totalEmissiveRadiance += uLamp * diffuseColor.rgb * nc * 0.22 * inNiche * (1.0 - gD.r);
          // the general wash: lamps on the paving and the gold's glow, strongest low down
          float wash = 0.1 + 0.3 * exp(-max(vWq.y, 0.0) / 3.0) + 0.12 * smoothstep(9.5, 12.0, vWq.y);
          totalEmissiveRadiance += uLamp * diffuseColor.rgb * uWashCol * wash;
          // floodlights (c5, itto night): lamps set low in front of each pier throw a pool of white light up the tiles,
          // bright at the foot, fading upward and between the bays; the roof floodlights opposite add a weaker wash on
          // the upper storey, so every pattern stays readable but the wall is never evenly lit
          ${key === 'pishtaq' || key === 'reveal' ? `
          float pool = 0.55 + 0.45 * exp(-pow(vWq.x / 6.5, 2.0));
          float rise = 0.2 + 1.25 * exp(-max(vWq.y, 0.0) / 6.0);` : `
          float bx = fract((abs(vWq.x) - 0.45) / 4.5);
          float pool = 0.18 + 0.82 * pow(1.0 - abs(bx - 0.5) * 2.0, 2.2) * (0.85 + 0.3 * fract(sin(floor((abs(vWq.x) - 0.45) / 4.5) * 17.3) * 91.7));
          float rise = 0.14 + 1.5 * exp(-max(vWq.y, 0.0) / 3.0) + 0.16 * smoothstep(7.0, 11.8, vWq.y);`}
          totalEmissiveRadiance += uLamp * (diffuseColor.rgb * vec3(0.95, 1.0, 1.1) * 0.8 + vec3(0.01, 0.012, 0.018)) * pool * rise * (1.0 - 0.5 * smoothstep(0.2, 1.0, -vWq.z));
        }`);
  };
  m.customProgramCacheKey = () => 'irs-facade-' + key;
  return m;
}
