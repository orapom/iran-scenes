// The rooms inside the tomb, as rebuilt in 1968 (sources and grades in places/tomb-of-ferdowsi/NOTES.md, "The hall
// under the terrace"): a square hall as wide as the terrace, its floor 4.2 m under the garden, reached by the two
// sunken stairs on the west; twenty twenty-sided marble columns 0.70 m thick and 4.60 m high, eight round the well over
// the grave and twelve in an outer ring, white beams between them, concrete screens of triangles closing the outer
// ring's corners; the grave on its two low steps under the chandelier; reliefs of the Shahnameh along the walls. Over the
// well, a gallery level with the platform outside (its door in the west side), eight columns more, walls of mosaic tile
// and marble, then the tiled shaft of the cube, stepping in twice to a tiled square 22 m above the floor.
import { Group, Mesh, CylinderGeometry, BoxGeometry, PlaneGeometry, TorusGeometry, SphereGeometry, MeshBasicMaterial, DoubleSide, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FLOOR, HALL, TER, WELL, TOMB } from './plan.js';
import { bake, lit } from './glow.js';
import { wallMarble, floorMarble, columnMarble, tileField, tileBorder, tileCeiling } from './interior-tex.js';
import { relief } from './relief.js';
import { chandelier } from './chandelier.js';
import { glows } from './lamps.js';
import { worldY, Y, DOOR, T } from './tomb.js';
import { WINDOWS, WIN_Y } from './terrace.js';

export const meta = {
  id: 'tomb-of-ferdowsi/hall', name: { fa: 'تالار آرامگاه', en: 'The hall and gallery' },
  kind: 'building', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 28.6, d: 28.2, h: 22.4 },
  sources: ['places/tomb-of-ferdowsi/NOTES.md#the-hall-under-the-terrace'], budget: { tris: 420000 },
};
const F0 = FLOOR, W = HALL.half, mir = [-1, 1];

// a flat panel standing or lying in space, cut into ~0.7 m cells for the baked light: corner o, edges u and v (vectors),
// uvs in metres
function panel(o, u, v, cell = 0.7, uv0 = [0, 0]) {
  const lu = Math.hypot(...u), lv = Math.hypot(...v), nu = Math.max(1, Math.ceil(lu / cell)), nv = Math.max(1, Math.ceil(lv / cell)), g = new PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, t = g.attributes.uv, n = g.attributes.normal;
  const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...c);
  for (let i = 0; i < p.count; i++) { const a = p.getX(i) + 0.5, b = p.getY(i) + 0.5; p.setXYZ(i, o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b); t.setXY(i, uv0[0] + a * lu, uv0[1] + b * lv); n.setXYZ(i, c[0] / L, c[1] / L, c[2] / L); }
  return g.toNonIndexed();
}
// a box with its faces cut into cells
function bx(xa, xb, ya, yb, za, zb, cell = 0.8) { const w = xb - xa, h = yb - ya, d = zb - za, q = (l) => Math.max(1, Math.ceil(l / cell)); const g = new BoxGeometry(w, h, d, q(w), q(h), q(d)); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)) > 0.5, ay = Math.abs(n.getY(i)) > 0.5; t.setXY(i, ax ? p.getZ(i) : p.getX(i), ay ? p.getZ(i) : p.getY(i)); } return g.toNonIndexed(); }
// a wall in the plane x = c or z = c, facing inward, with openings [a0, a1, y0, y1] along it
function wall(axis, c, a0, a1, y0, y1, holes = [], cell) {
  const s = c > 0 ? -1 : 1, L = [], put = (p, q, ya, yb) => { if (q - p < 1e-3 || yb - ya < 1e-3) return;
    if (axis === 'x') L.push(s > 0 ? panel([c, ya, q], [0, 0, p - q], [0, yb - ya, 0], cell, [-q, ya]) : panel([c, ya, p], [0, 0, q - p], [0, yb - ya, 0], cell, [p, ya]));
    else L.push(s > 0 ? panel([p, ya, c], [q - p, 0, 0], [0, yb - ya, 0], cell, [p, ya]) : panel([q, ya, c], [p - q, 0, 0], [0, yb - ya, 0], cell, [-q, ya])); };
  let a = a0; for (const [h0, h1, ya, yb] of holes.slice().sort((p, q) => p[0] - q[0])) { put(a, h0, y0, y1); put(h0, h1, y0, ya); put(h0, h1, yb, y1); a = h1; } put(a, a1, y0, y1); return L;
}
// the concrete screen of triangles, L long and H high, standing in the x-y plane from the origin: two rows of
// triangles pointing up and down by turns, with a rail at the foot, the middle and the top (r066, r070)
function lattice(L, H, rows = 2, t = 0.13) {
  const P = [], bar = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), g = new BoxGeometry(l, w, t); g.rotateZ(Math.atan2(y1 - y0, x1 - x0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); P.push(g.toNonIndexed()); };
  const rh = H / rows, n = Math.max(1, Math.round(L / (rh * 1.05))), p = L / n; for (let j = 0; j <= rows; j++) bar(0, j * rh + (j ? j === rows ? -0.045 : 0 : 0.045), L, j * rh + (j ? j === rows ? -0.045 : 0 : 0.045), 0.09);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const y0 = j * rh, y1 = y0 + rh, a = i * p, up = j % 2 === 0; bar(a, up ? y0 : y1, a + p / 2, up ? y1 : y0, 0.075); bar(a + p / 2, up ? y1 : y0, a + p, up ? y0 : y1, 0.075);
    // the small inner bars that turn each opening into three
    const m = (y0 + y1) / 2; bar(a + p * 0.25, m, a + p * 0.5, up ? y0 : y1, 0.045); bar(a + p * 0.75, m, a + p * 0.5, up ? y0 : y1, 0.045); }
  return mergeGeometries(P.map((g) => { g.deleteAttribute('uv'); return g; }));
}

export function build(ctx) {
  const root = new Group(), low = new Group(), up = new Group(), H1 = F0 + HALL.colH, ceil = HALL.ceil, a = HALL.a, c = HALL.c, d = HALL.d, w = HALL.well, G = HALL.gallery, gw = HALL.galHalf, uT = HALL.upTop;
  root.add(low, up);
  const M = { wall: lit({ map: wallMarble() }), floor: lit({ map: floorMarble(), transparent: true, opacity: 0.86 }), col: lit({ map: columnMarble() }), white: lit({ color: 0xe9e4da }), conc: lit({ color: 0xb9ab98 }), tile: lit({ map: tileField() }), border: lit({ map: tileBorder() }), dark: lit({ color: 0x77716a }), pink: lit({ color: 0xd2ab90 }) };
  const cornerAO = (x, y, z) => { const q = Math.min(W - Math.abs(x), W - Math.abs(z)), h = Math.min(Math.abs(y - F0), Math.abs(ceil - y)); return 0.72 + 0.28 * Math.min(1, Math.max(q, 0) / 1.1 + 0.25) * Math.min(1, h / 0.5 + 0.55); };
  const put = (parent, list, mat, ao) => { const g = mergeGeometries(list.map((q) => { const r = q.index ? q.toNonIndexed() : q; if (!mat.map) r.deleteAttribute('uv'); return r; })), m = new Mesh(bake(g, ao), mat); parent.add(m); return m; };

  // ================================================================== the hall
  const floor = put(low, [panel([-W, F0, W], [2 * W, 0, 0], [0, 0, -2 * W], 0.7, [0, 0])], M.floor, cornerAO);
  floor.renderOrder = 2;
  // the thresholds of the two doors
  const sill = put(low, mir.map((m) => bx(-TER.half - 0.02, -W + 0.01, F0 - 0.1, F0, Math.min(m * WELL.door[0], m * WELL.door[1]), Math.max(m * WELL.door[0], m * WELL.door[1]))), M.dark);
  const winH = () => mir.flatMap((m) => WINDOWS.map(([p, q]) => [Math.min(m * p, m * q), Math.max(m * p, m * q), WIN_Y[0], WIN_Y[1]])), D = WELL.door;
  const doors = mir.map((m) => [Math.min(m * D[0], m * D[1]), Math.max(m * D[0], m * D[1]), F0, F0 + WELL.doorH]);
  // two tall windows beside each door look into the sunken stair (r008)
  const talls = mir.flatMap((m) => [[5.9, 6.6], [6.95, 7.65]].map(([p, q]) => [Math.min(m * p, m * q), Math.max(m * p, m * q), F0 + 1.75, F0 + 3.6]));
  const walls = put(low, [...wall('x', W, -W, W, F0, ceil, winH()), ...wall('x', -W, -W, W, F0, ceil, [...doors, ...talls]), ...wall('z', W, -W, W, F0, ceil), ...wall('z', -W, -W, W, F0, ceil)], M.wall, cornerAO);
  // a plinth course along the walls' foot; the doors' linings
  put(low, [bx(W - 0.04, W, F0, F0 + 0.14, -W, W), bx(-W, W, F0, F0 + 0.14, W - 0.04, W), bx(-W, W, F0, F0 + 0.14, -W, -W + 0.04), bx(-W, -W + 0.04, F0, F0 + 0.14, -D[0], D[0]), bx(-W, -W + 0.04, F0, F0 + 0.14, D[1], W), bx(-W, -W + 0.04, F0, F0 + 0.14, -W, -D[1])], M.dark);
  const lining = put(low, mir.flatMap((m) => { const z0 = m * D[0], z1 = m * D[1], x0 = -TER.half + 0.38, x1 = -W + 0.04; return [bx(x0, x1, F0, F0 + WELL.doorH + 0.1, Math.min(z0, z0 - m * 0.1), Math.max(z0, z0 - m * 0.1)), bx(x0, x1, F0, F0 + WELL.doorH + 0.1, Math.min(z1, z1 + m * 0.1), Math.max(z1, z1 + m * 0.1)), bx(x0, x1, F0 + WELL.doorH, F0 + WELL.doorH + 0.1, Math.min(z0, z1), Math.max(z0, z1))]; }), M.dark);
  // the windows' glass, bright by day
  const sky = new MeshBasicMaterial({ color: 0xd6e4ee, fog: false }), frame = lit({ color: 0x23262a });
  { const L = [], B = []; for (const x of mir) for (const [z0, z1, y0, y1] of [...(x > 0 ? winH() : talls)]) { L.push(panel(x > 0 ? [W + 0.07, y0, z0] : [-W - 0.07, y0, z1], [0, 0, x > 0 ? z1 - z0 : z0 - z1], [0, y1 - y0, 0], 9)); const n = Math.max(1, Math.round((z1 - z0) / 0.36)); for (let k = 0; k <= n; k++) { const z = z0 + (z1 - z0) * k / n; B.push(bx(x * (W + 0.04) - 0.02, x * (W + 0.04) + 0.02, y0, y1, z - 0.02, z + 0.02, 9)); } B.push(bx(x * (W + 0.04) - 0.02, x * (W + 0.04) + 0.02, y1 - 0.04, y1, z0, z1, 9), bx(x * (W + 0.04) - 0.02, x * (W + 0.04) + 0.02, y0, y0 + 0.04, z0, z1, 9)); }
    low.add(new Mesh(mergeGeometries(L), sky)); put(low, B, frame); }

  // ---- the twenty columns: their feet and heads marked by a thin white band
  const COL = [...mir.flatMap((s) => mir.flatMap((t) => [[s * a, t * c], [s * c, t * a], [s * a, t * d], [s * d, t * a], [s * d, t * d]]))];
  const shaft = (x, z, y0, h) => { const g = new CylinderGeometry(HALL.colR, HALL.colR, h, 20, 9, true).toNonIndexed(); g.computeVertexNormals(); const t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i), t.getY(i) * h / 4.6 + (x * 7.3 % 1)); g.translate(x, y0 + h / 2, z); return g; };
  const colAO = (x, y) => (y < 1.2 ? 0.8 + 0.2 * Math.min(1, (y - F0) / 0.4) : 1);
  const cols = put(low, COL.map(([x, z]) => shaft(x, z, F0, HALL.colH - 0.06)), M.col, colAO);
  put(low, COL.map(([x, z]) => new CylinderGeometry(HALL.colR + 0.025, HALL.colR + 0.005, 0.06, 20).translate(x, H1 - 0.03, z)), M.white);

  // ---- the ceiling: beams on the columns' lines out to the walls, white slabs between
  const beam = 0.52 / 2, B = [];
  for (const s of mir) { for (const q of [a, d]) { B.push(bx(s * q - beam, s * q + beam, H1, ceil, c + beam, W), bx(s * q - beam, s * q + beam, H1, ceil, -W, -c - beam)); B.push(bx(c + beam, W, H1, ceil, s * q - beam, s * q + beam), bx(-W, -c - beam, H1, ceil, s * q - beam, s * q + beam)); if (q === d) { B.push(bx(s * q - beam, s * q + beam, H1, ceil, -c - beam, c + beam), bx(-c - beam, c + beam, H1, ceil, s * q - beam, s * q + beam)); } }
    B.push(bx(-c - beam, c + beam, H1, ceil, s * c - beam, s * c + beam), bx(s * c - beam, s * c + beam, H1, ceil, -c + beam, c - beam)); }
  put(low, B, M.white, cornerAO);
  const slabs = [panel([-W, ceil, -W], [2 * W, 0, 0], [0, 0, W - w]), panel([-W, ceil, w], [2 * W, 0, 0], [0, 0, W - w]), panel([-W, ceil, -w], [W - w, 0, 0], [0, 0, 2 * w]), panel([w, ceil, -w], [W - w, 0, 0], [0, 0, 2 * w])];
  put(low, slabs, M.white, cornerAO);

  // ---- the screens in the corners of the outer ring
  const sL = d - a - 2 * HALL.colR - 0.02, sc = lattice(sL, 1.45, 3), S = [];
  for (const s of mir) for (const t of mir) { const p = sc.clone(); p.translate(a + HALL.colR + 0.01, F0, 0); const q = p.clone(); p.scale(s, 1, 1); p.translate(0, 0, t * d); if (s < 0) flip(p); q.rotateY(-Math.PI / 2); q.scale(1, 1, t); if (t < 0) flip(q); q.translate(s * d, 0, 0); p.computeVertexNormals(); q.computeVertexNormals(); S.push(p, q); }
  const screens = put(low, S, M.conc, colAO);

  // ---- the grave: two low steps of dark granite, the block of rosy marble 0.90 x 1.54 x 0.5 m, a sheet of glass on it
  const steps = put(low, [bx(-2.3, 2.3, F0, F0 + 0.16, -2.6, 2.6), bx(-1.45, 1.45, F0 + 0.16, F0 + 0.34, -1.75, 1.75)], M.dark);
  const gy = F0 + 0.34, grave = put(low, [bx(-0.45, 0.45, gy, gy + 0.53, -0.77, 0.77, 0.3), bx(-0.4, 0.4, gy + 0.53, gy + 0.56, -0.72, 0.72, 0.3)], M.pink);
  { const gl = new Mesh(new BoxGeometry(0.86, 0.012, 1.5), new MeshBasicMaterial({ color: 0xbfe0d8, transparent: true, opacity: 0.35, fog: false })); gl.position.set(0, gy + 0.575, 0); low.add(gl);
    // posts and red ropes round it (r066)
    const P = [], R = []; for (const s of mir) for (const t of mir) P.push(new CylinderGeometry(0.025, 0.025, 0.92, 12).translate(s * 1.15, gy + 0.46, t * 1.45), new CylinderGeometry(0.15, 0.16, 0.03, 18).translate(s * 1.15, gy + 0.015, t * 1.45), new SphereGeometry(0.045, 12, 8).translate(s * 1.15, gy + 0.95, t * 1.45));
    put(low, P, lit({ color: 0xc9ccd0 }));
    const rope = (x0, z0, x1, z1) => { for (let k = 0; k < 12; k++) { const f = (u) => [x0 + (x1 - x0) * u, gy + 0.86 - 0.28 * (1 - (2 * u - 1) ** 2), z0 + (z1 - z0) * u], p = f(k / 12), q = f((k + 1) / 12), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), m = new CylinderGeometry(0.02, 0.02, l * 1.04, 7); m.applyMatrix4(new Matrix4().lookAt({ x: q[0], y: q[1], z: q[2] }, { x: p[0], y: p[1], z: p[2] }, { x: 0, y: 1, z: 0.001 }).multiply(new Matrix4().makeRotationX(Math.PI / 2))); m.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); R.push(m); } };
    for (const s of mir) { rope(s * 1.15, -1.45, s * 1.15, 1.45); rope(-1.15, s * 1.45, 1.15, s * 1.45); } put(low, R, lit({ color: 0xa02226 })); }

  // ---- the reliefs in their glass cases, the plain verse tablet and the gilt medallion on the east wall, the wall lamps
  const RL = [], caseG = [], caseE = [], frameAt = (axis, cc, u, y, rw, rh) => { const s = Math.sign(cc), q = (du, dd, dw, h0, h1) => (axis === 'x' ? bx(Math.min(cc, cc - s * dd), Math.max(cc, cc - s * dd), h0, h1, u + du, u + du + dw, 9) : bx(u + du, u + du + dw, h0, h1, Math.min(cc, cc - s * dd), Math.max(cc, cc - s * dd), 9)); caseE.push(q(-rw / 2 - 0.12, 0.4, rw + 0.24, y - 0.14, y - 0.04)); caseG.push(axis === 'x' ? new PlaneGeometry(rw + 0.24, rh + 0.16).rotateY(-s * Math.PI / 2).translate(cc - s * 0.4, y + rh / 2 + 0.02, u) : new PlaneGeometry(rw + 0.24, rh + 0.16).rotateY(s > 0 ? Math.PI : 0).translate(u, y + rh / 2 + 0.02, cc - s * 0.4)); };
  const place = (m, axis, cc, u, y, rw, rh, cased = true) => { m.position.y = y; const s = Math.sign(cc); if (axis === 'x') { m.rotation.y = -s * Math.PI / 2; m.position.x = cc - s * 0.02; m.position.z = u - s * rw / 2; } else { m.rotation.y = s > 0 ? Math.PI : 0; m.position.z = cc - s * 0.02; m.position.x = u + s * rw / 2; } low.add(m); if (cased) frameAt(axis, cc, u, y, rw, rh); };
  const ry = F0 + 1.35;
  place(relief('court', 3.1, 1.3, { seed: 7 }), 'x', W, -2.6, ry, 3.1, 1.3); place(relief('dragon', 3.1, 1.3, { seed: 9 }), 'x', W, 2.6, ry, 3.1, 1.3);
  const lab = relief('labours', 9.4, 1.35, { seed: 12, cell: 0.019 }); place(lab, 'z', W, 0, ry, 9.4, 1.35); const lab2 = relief('labours', 9.4, 1.35, { seed: 33, cell: 0.019 }); lab2.scale.x = -1; lab2.material = lit({ side: DoubleSide }); place(lab2, 'z', -W, 0, ry, 9.4, 1.35); lab2.position.x += 9.4;
  put(low, caseE, M.white); { const m = new Mesh(mergeGeometries(caseG), new MeshBasicMaterial({ color: 0xbfe9ea, transparent: true, opacity: 0.07, depthWrite: false, fog: false, side: DoubleSide })); m.renderOrder = 3; low.add(m); }
  // the tablet: its real verses could not be read off the photos, so its two columns stay plain
  put(low, [bx(W - 0.05, W, F0 + 1.25, F0 + 2.95, -0.42, 0.42, 0.4), bx(W - 0.062, W - 0.04, F0 + 1.35, F0 + 2.72, -0.36, -0.03, 0.4), bx(W - 0.062, W - 0.04, F0 + 1.35, F0 + 2.72, 0.03, 0.36, 0.4)], lit({ color: 0xe0dcc6 }));
  // the medallion of the millenary: interlaced gilt scrolls in a ring, 0.9 m across
  { const L = [], my = F0 + 3.95; for (let k = 0; k < 8; k++) { const q = new TorusGeometry(0.15, 0.03, 8, 22, 4.6), an = k * Math.PI / 4; q.rotateZ(an + 0.8); q.translate(Math.cos(an) * 0.29, Math.sin(an) * 0.29, 0); L.push(q); } for (let k = 0; k < 4; k++) { const q = new TorusGeometry(0.1, 0.026, 8, 18, 5); q.rotateZ(k * Math.PI / 2); q.translate(Math.cos(k * Math.PI / 2 + 0.7) * 0.11, Math.sin(k * Math.PI / 2 + 0.7) * 0.11, 0.012); L.push(q); }
    L.push(new TorusGeometry(0.43, 0.035, 8, 40), new TorusGeometry(0.24, 0.022, 8, 30));
    const g = mergeGeometries(L); g.rotateY(-Math.PI / 2); g.translate(W - 0.05, my, 0); put(low, [g], lit({ color: 0xd29a3c })); }
  // the wall lamps: a pointed lantern of pale glass in a dark frame
  const LP = [], LG = [], LI = [], at = (x, z, ax, s) => { const y = F0 + 3.3; const g = new CylinderGeometry(0.17, 0.02, 0.2, 4).rotateY(Math.PI / 4).scale(ax ? 0.75 : 1.2, 1, ax ? 1.2 : 0.75).translate(x, y, z); LG.push(g); LI.push(new CylinderGeometry(0.185, 0.175, 0.02, 4).rotateY(Math.PI / 4).scale(ax ? 0.75 : 1.2, 1, ax ? 1.2 : 0.75).translate(x, y + 0.11, z)); LP.push(x, y + 0.06, z); };
  for (const z of [3.9, -3.9, 7.8, -7.8]) at(W - 0.16, z, true); for (const s of mir) for (const x of [-8, -2.7, 2.7, 8]) at(x, s * (W - 0.16), false);
  low.add(new Mesh(mergeGeometries(LG), new MeshBasicMaterial({ color: 0xffd9a0, fog: false }))); put(low, LI, frame); { const h = glows(LP, 1.3, 0xffc88a); h.visible = true; h.material.opacity = 0.55; h.material.fog = false; low.add(h); }

  // ================================================================== the gallery and the shaft
  const gf = [panel([-gw, G, gw], [2 * gw, 0, 0], [0, 0, -(gw - w)], 0.7), panel([-gw, G, -w], [2 * gw, 0, 0], [0, 0, -(gw - w)], 0.7), panel([-gw, G, w], [gw - w, 0, 0], [0, 0, -2 * w], 0.7), panel([w, G, w], [gw - w, 0, 0], [0, 0, -2 * w], 0.7)];
  const passX = -T.lowW / 2 * TOMB.kx, dz = DOOR.hw * TOMB.kx, dy = worldY(DOOR.y1);
  gf.push(panel([passX, G, dz], [-gw - passX + 0.001, 0, 0], [0, 0, -2 * dz], 0.7));
  const gm = lit({ map: M.floor.map }), galFloor = put(up, gf, gm);
  put(up, mir.flatMap((s) => [bx(-w, w, ceil - 0.02, G, s > 0 ? w - 0.02 : -w, s > 0 ? w : -w + 0.02)]).concat(mir.map((s) => bx(s > 0 ? w - 0.02 : -w, s > 0 ? w : -w + 0.02, ceil - 0.02, G, -w, w))), M.white);   // the slab's edge round the well
  put(up, [bx(passX + 0.1, -gw, G, dy, dz, dz + 0.05), bx(passX + 0.1, -gw, G, dy, -dz - 0.05, -dz), bx(passX + 0.1, -gw, dy, dy + 0.05, -dz, dz)], M.wall);
  // the balustrade: the same lattice, two rows
  const rl = lattice(2 * w - 0.1, 0.95, 2, 0.12), R4 = []; for (let k = 0; k < 4; k++) { const q = rl.clone(); q.translate(-w + 0.05, G, w + 0.07); q.rotateY(k * Math.PI / 2); R4.push(q); }
  const rails = put(up, R4, M.conc);
  const cols2 = put(up, mir.flatMap((s) => mir.flatMap((t) => [shaft(s * a, t * c, G, uT - G), shaft(s * c, t * a, G, uT - G)])), M.col);
  // its walls: three tiled panels between palm-stem borders, marble over them; the marble ceiling round the shaft
  const tY = G + 2.45, tiles = [], stems = [], marble = [];
  const dH = [[-dz, dz, G, dy]];
  for (const [ax, cc] of [['x', gw], ['x', -gw], ['z', gw], ['z', -gw]]) {
    const door = ax === 'x' && cc < 0, cuts = [-gw, -gw + 0.36, -2.18, -1.82, 1.82, 2.18, gw - 0.36, gw];
    for (let i = 0; i < 7; i++) (i % 2 ? tiles : stems).push(...wall(ax, cc, cuts[i], cuts[i + 1], G + 0.1, tY, door && i === 3 ? [[-dz, dz, G + 0.1, dy]] : []));
    marble.push(...wall(ax, cc, -gw, gw, tY, uT, door ? [] : []), ...wall(ax, cc, -gw, gw, G, G + 0.1, door ? [[-dz, dz, G, G + 0.1]] : []));
  }
  const gWalls = put(up, tiles, M.tile), gStem = put(up, stems, M.border), gMar = put(up, marble, M.wall);
  const s0 = w - 0.05, s1 = 2.7, s2 = 1.55, y1 = worldY(Y.cube1) - 0.3, y2 = worldY(Y.att1) - 0.3, y3 = worldY(Y.att2) - 0.35;
  const under = (hi, ho, y) => [panel([-ho, y, -ho], [2 * ho, 0, 0], [0, 0, ho - hi]), panel([-ho, y, hi], [2 * ho, 0, 0], [0, 0, ho - hi]), panel([-ho, y, -hi], [ho - hi, 0, 0], [0, 0, 2 * hi]), panel([hi, y, -hi], [ho - hi, 0, 0], [0, 0, 2 * hi])];
  put(up, [...under(s0, gw, uT), ...under(s1, s0, y1), ...under(s2, s1, y2)], M.wall);
  const shaftT = [], shaftB = []; for (const [h, ya, yb] of [[s0, uT, y1], [s1, y1, y2], [s2, y2, y3]]) for (const [ax, cc] of [['x', h], ['x', -h], ['z', h], ['z', -h]]) { const e = 0.3; shaftT.push(...wall(ax, cc, -h + e, h - e, ya + 0.12, yb)); shaftB.push(...wall(ax, cc, -h, -h + e, ya + 0.12, yb), ...wall(ax, cc, h - e, h, ya + 0.12, yb)); }
  put(up, shaftT, M.tile); put(up, shaftB, M.border);
  put(up, [[s0, uT], [s1, y1], [s2, y2]].flatMap(([h, y]) => [['x', h], ['x', -h], ['z', h], ['z', -h]].flatMap(([ax, cc]) => wall(ax, cc, -h, h, y, y + 0.12))), M.conc);
  { const t = panel([-s2, y3, -s2], [2 * s2, 0, 0], [0, 0, 2 * s2]); const q = t.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, q.getX(i) / (2 * s2), q.getY(i) / (2 * s2)); put(up, [t], lit({ map: tileCeiling() })); }
  const ch = chandelier(y3 - 1.6 + 0.4); ch.position.y = -0.4; up.add(ch);

  // ---- the plaques on the sunken stairs' walls: three on each, on pins (s186-s190, s217, s227)
  const stair = new Group(); root.add(stair);
  mir.forEach((m, i) => ['bull', 'duel', 'camp'].forEach((n, k) => { const z = m * (6.9 + k * 1.75), y = F0 + (Math.abs(z) - WELL.land) * (-F0 / (WELL.z1 - WELL.land)) + 1.25, q = relief(n, 1.15, 1.1, { seed: 40 + i * 3 + k, cell: 0.017, depth: 0.45, tint: [0.86, 0.92, 0.84], glow: [0.9, 0.95, 1.0], soft: 1.0 }); q.rotation.y = -Math.PI / 2; q.position.set(TER.half * -1 - 0.012, y, z - 0.575); stair.add(q); }));

  // ---- the polished floor's reflection: the hall once more, upside down under it
  const mirror = new Group(); for (const m of [walls, cols, screens, steps, grave, lab]) { const q = new Mesh(m.geometry, m.material); m.updateMatrix(); q.applyMatrix4(m.matrix); mirror.add(q); }
  for (const o of low.children.slice()) if (o.isMesh && (o.material === M.white || o.material.isMeshBasicMaterial && o.material === sky)) { const q = new Mesh(o.geometry, o.material); mirror.add(q); }
  mirror.scale.y = -1; mirror.position.y = 2 * F0 - 0.002; low.add(mirror); mirror.traverse((o) => { o.userData.noCollide = true; });

  root.userData = { low, up, stair, floor, sill, galFloor,
    solidsLow: [walls, cols, screens, steps, grave, lining, ...low.children.filter((o) => o.isMesh && o.material === M.dark)], solidsUp: [rails, cols2, gWalls, gStem, gMar],
    applyColors(col, night) { sky.color.setRGB(0.8 * (1 - night) + 0.012, 0.88 * (1 - night) + 0.016, 0.94 * (1 - night) + 0.03); } };
  return root;
}
function flip(g) { const p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { const x = p.getX(i + 1), y = p.getY(i + 1), z = p.getZ(i + 1); p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, x, y, z); } }
