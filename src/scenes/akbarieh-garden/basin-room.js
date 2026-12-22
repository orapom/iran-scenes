// The basin room (hoz-khaneh) in the middle of the ground floor, about 20 m2 (nomination p. 300): a brick floor sunk
// round a star-shaped plastered basin, a dado of grey plaster, niches under carved gypsum cartouches, and a wide wooden
// window-door of small panes bordered with blue and yellow lozenges, one leaf open to the white room behind
// (lastsecond-14, lastsecond-20). Photos show the south half only: the vault and the north wall are estimated.
import { AdditiveBlending, CanvasTexture, CylinderGeometry, DoubleSide, Group, Matrix4, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from 'three';
import { arch, Masonry, rectangle, tubeBetween } from './geometry.js';
import { BASIN, houseGroup, K } from './plan.js';
import { roomLight, roomMaterials, tiled } from './kit.js';
import { netDome, outline, ring } from './muqarnas.js';
import { reveal, wallE, wallN, wallS, wallW } from './stairs.js';

export const meta = {
  id: 'akbarieh-garden/basin-room', name: { fa: 'حوض‌خانه', en: 'Basin room' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 4.5, d: 9.1, h: 3.8 },
  sources: ['places/akbarieh-garden/NOTES.md#the-basin-room', 'refs/lastsecond-14.jpg', 'refs/lastsecond-20.jpg'],
  budget: { tris: 45000 },
};

const { h: H, z0: Z0, z1: Z1, a0: A0, a1: A1, y: Y, sunk: SQ, gap: GAP } = BASIN, ZC = (Z0 + Z1) / 2;

// The basin's edge, clockwise from the north-west: a square with an ogee point on each side.
export function star(half = 1.12, tip = 1.66, base = 0.56) {
  const side = [[-half, half], [-base, half], [-base + 0.03, half + 0.12], [-base * 0.72, half + 0.25], [-base * 0.38, half + 0.33], [-base * 0.14, tip - 0.1], [0, tip], [base * 0.14, tip - 0.1], [base * 0.38, half + 0.33], [base * 0.72, half + 0.25], [base - 0.03, half + 0.12], [base, half]];
  const pts = [];
  for (let k = 0; k < 4; k++) { const c = Math.round(Math.cos(k * Math.PI / 2)), s = Math.round(Math.sin(k * Math.PI / 2)); for (const [x, y] of side) pts.push([x * c + y * s, -x * s + y * c]); }
  return pts;
}

// A light pooled on a wall over a lamp standing on the floor.
function pool() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 116, 1, 64, 108, 62);
  g.addColorStop(0, 'rgba(255,244,222,1)'); g.addColorStop(0.25, 'rgba(255,226,188,0.62)'); g.addColorStop(0.6, 'rgba(255,208,160,0.17)'); g.addColorStop(1, 'rgba(255,200,150,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new MeshBasicMaterial({ name: 'Floor lamp on the wall', map: new CanvasTexture(c), transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, vertexColors: true });
}

export function build(ctx) {
  const group = houseGroup(new Group()); group.name = 'Basin room';
  const room = roomLight({ lamp: [0, 2.2, ZC], win: [0, 1.6, Z1], dir: [0, 0, 1], glow: 0.3, day: 0.5 });
  const ante = roomLight({ lamp: [0, 3.4, (A0 + A1) / 2], win: [0, 1.8, A1], dir: [0, 0, 1], glow: 0.55, day: 1.3 });
  const R = roomMaterials(ctx, room), W = roomMaterials(ctx, ante), b = new Masonry(group, K), I = new Matrix4();
  R.floor.color.setRGB(1.25, 1.12, 0.98); W.floor.color.setRGB(1.3, 1.22, 1.12);
  tiled(R.floor, 0.24, 0.13); tiled(W.floor, 0.3, 0.06);
  const flat = (y, z) => new Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, z);
  const glass = [[0x1c49b8, 0x2f66e8], [0xc99a12, 0xf2c52a], [0xa9c4b8, 0xcfeadd]].map(([color, emissive], i) => new MeshStandardMaterial({ name: ['Blue', 'Yellow', 'Clear'][i] + ' panes', color, emissive, emissiveIntensity: 0.5, roughness: 0.2, vertexColors: true, side: DoubleSide, ...(i === 2 && { transparent: true, opacity: 0.62, depthWrite: false }) }));

  // ---- the floor, the sunk square and the basin
  const sq = rectangle(0, -SQ, SQ * 2, SQ * 2), edge = star(), well = rectangle(0, -0.74, 1.48, 1.48);
  b.transform = flat(Y, ZC);
  b.face(R.floor, rectangle(0, -(Z0 - Z1) / 2, H * 2, Z0 - Z1), [sq], 0, 0xe2cfb6);
  b.transform = flat(Y - 0.2, ZC); b.face(R.plaster, sq, [edge], 0, 0xb59d84);
  b.transform = flat(Y - 0.17, ZC); b.face(R.plaster, edge, [well], 0, 0xc2ab92);
  b.transform = flat(0.04, ZC); b.face(R.plaster, well, [], 0, 0xb39a80);
  b.transform = I.clone().setPosition(0, 0, ZC);
  for (const [half, y0, y1, t] of [[SQ, Y - 0.2, Y, 0x8f7f6d], [0.74, 0.04, Y - 0.17, 0xa58f78]]) for (let k = 0; k < 4; k++) {
    b.transform = new Matrix4().makeRotationY(k * Math.PI / 2).setPosition(0, 0, ZC); b.face(R.plaster, rectangle(0, y0, half * 2, y1 - y0), [], -half, t);
  }
  b.transform = flat(Y, (Z1 + A0) / 2); b.face(R.floor, rectangle(0, (Z1 - A0) / -2 - 0.02, 3.1, Z1 - A0 + 0.04), [], -0.004, 0xd8c6ae);
  // a course of bricks on edge round the sunk square
  for (let k = 0; k < 4; k++) { b.transform = new Matrix4().makeRotationY(k * Math.PI / 2).setPosition(0, 0, ZC); for (let i = 0; i < 44; i++) b.box(R.stone, (i - 21.5) * 0.081, Y - 0.018, SQ + 0.12, 0.074, 0.05, 0.24, [0xe8d2b6, 0xd9c2a6, 0xf0dcc2][i * 7 % 3]); }
  b.transform = I.clone().setPosition(0, 0, ZC);
  edge.forEach(([x, z], i) => {   // the rounded rim, with a joint here and there
    const [u, v] = edge[(i + 1) % edge.length], L = Math.hypot(u - x, v - z), y = Y - 0.04;
    b.transform = new Matrix4().makeRotationY(-Math.atan2(v - z, u - x)).setPosition((x + u) / 2, 0, ZC + (z + v) / 2);
    b.box(R.plaster, 0, (y + Y - 0.2) / 2, 0, L + 0.02, y - Y + 0.2, 0.17, 0xcab49c);
    b.add(new CylinderGeometry(0.088, 0.088, L, 12).rotateZ(Math.PI / 2).translate(0, y, 0), R.plaster, true, i % 5 ? 0xdac6ae : 0xd4c0a7); b.add(new SphereGeometry(0.0885, 12, 8).translate(-L / 2, y, 0), R.plaster, true, 0xdac6ae);
  });
  // the inlet and the outlets
  b.transform = I;
  for (const [x, y, z, r] of [[0, Y - 0.1, ZC - 1.76, 0.05], [0.04, 0.17, ZC - 0.735, 0.045], [0, Y - 0.12, ZC + 1.72, 0.09]]) b.add(new CylinderGeometry(r, r, 0.03, 14).rotateX(Math.PI / 2).translate(x, y, z), R.dark);
  b.add(new CylinderGeometry(0.17, 0.2, 0.012, 11).translate(0.05, 0.05, ZC + 0.08), R.plaster, true, 0x9a6a50);

  // ---- the walls
  const top = 3.92, half = (Z0 - Z1) / 2;
  const carve = (pts, r = 0.02) => { for (let i = 0; i < pts.length - 1; i++) b.add(tubeBetween(new CylinderGeometry(r, r, 1, 5), [...pts[i], 0.012], [...pts[i + 1], 0.012]), R.fine); };
  // a niche with a chamfered hood, and the gypsum frame with its scrolled cartouche above it
  const nook = (x) => [[x - 0.45, 1.36], [x + 0.45, 1.36], [x + 0.45, 2.16], [x + 0.27, 2.4], [x - 0.27, 2.4], [x - 0.45, 2.16]];
  const ornament = (x) => {
    b.face(R.plaster, nook(x), [], -0.34, 0xd9c9b6); reveal(b, R.plaster, nook(x), 0.34, 0xe0d2c0, false);
    carve([[x - 0.56, 1.3], [x - 0.56, 3.42], [x + 0.56, 3.42], [x + 0.56, 1.3]], 0.026); carve([[x - 0.5, 2.5], [x + 0.5, 2.5]], 0.02); carve([[x - 0.5, 3.35], [x - 0.5, 1.3]], 0.012); carve([[x + 0.5, 1.3], [x + 0.5, 3.35], [x - 0.5, 3.35]], 0.012);
    for (const s of [-1, 1]) {
      carve([[x, 2.62], [x + s * 0.15, 2.68], [x + s * 0.24, 2.8], [x + s * 0.4, 2.78], [x + s * 0.44, 2.92], [x + s * 0.32, 3.02], [x + s * 0.22, 2.96], [x + s * 0.12, 3.1], [x, 3.24]], 0.026);
      carve([[x + s * 0.05, 2.76], [x + s * 0.14, 2.86], [x + s * 0.08, 2.98], [x, 2.92]], 0.018); carve([[x + s * 0.3, 2.86], [x + s * 0.36, 2.9], [x + s * 0.31, 2.94], [x + s * 0.26, 2.9]], 0.014);
    }
    b.add(new CylinderGeometry(0.05, 0.06, 0.03, 8).rotateX(Math.PI / 2).translate(x, 2.86, 0.012), R.fine);
  };
  const dado = (list) => { for (const [x, w] of list) b.box(R.plaster, x, Y + 0.42, 0.012, w, 0.84, 0.03, 0xa39d94); };
  const wall = (T, width, holes, nooks) => { b.transform = T; b.face(R.plaster, rectangle(0, Y, width, top - Y), [...holes, ...nooks.map(nook)], 0, 0xf6e9da); nooks.forEach(ornament); };
  const bay = rectangle(0, Y + 0.02, 3.0, 3.42 - Y);
  wall(wallN(Z1), H * 2, [bay], [-2.18, 2.18]); dado([[-2.19, 1.37], [2.19, 1.37]]); reveal(b, R.plaster, bay, 0.3, 0xe9dccb);
  const lights = [-0.95, 0.95].map((x) => arch(x, 1.72, 1.0, 2.84, 0.3));
  wall(wallS(Z0), H * 2, lights, [-2.18, 2.18]); dado([[0, H * 2]]);
  for (const n of lights) { reveal(b, R.plaster, n, 0.3, 0xe9dccb, false); b.face(R.pane, n, [], -0.3, 0xd8dcd4); const x = (n[0][0] + n[1][0]) / 2; for (const k of [-0.48, -0.16, 0.16, 0.48]) b.box(R.wood, x + k, 2.42, -0.27, 0.05, 1.4, 0.05); for (const y of [1.75, 2.2, 2.65]) b.box(R.wood, x, y, -0.27, 1, 0.05, 0.05); }
  for (const [T, c] of [[wallW(-H), -ZC], [wallE(H), ZC]]) {
    const M = T.clone().multiply(new Matrix4().makeTranslation(c, 0, 0)), blind = arch(0, Y + 0.86, 1.9, 2.75, 0.75, true, 22);
    wall(M, half * 2, [blind], [-1.95, 1.95]); reveal(b, R.plaster, blind, 0.16, 0xe4d6c4, false); b.face(R.plaster, blind, [], -0.16, 0xe9dccb); dado([[0, half * 2]]); carve(blind.slice(2), 0.022);
  }
  // the low vault over a band of small cells
  b.transform = I; const at = (g) => g.translate(0, 0, ZC);
  b.add(at(ring({ cells: 24, y0: top - 0.03, y1: top + 0.34, lo: outline(H, 2.86, 0), hi: outline(H, 2.55, 1) })), R.fine, true, 0xf3e6d6);
  b.add(at(netDome({ r0: 2.62, r1: 0.05, y0: top + 0.3, y1: BASIN.top, ribs: 16, tiers: 5, relief: 0.03 })), R.fine, true, 0xf3e6d6);

  b.add(at(new CylinderGeometry(0.1, 0.03, 0.05, 16).translate(0, BASIN.top - 0.02, 0)), R.fine, true, 0xf3e6d6);

  // ---- the window-door: three panels of small panes over three leaves, the first one open
  b.transform = wallN(Z1 - 0.2);
  const bar = (x, y, w, h, d = 0.05, t = 0xb9a394) => b.box(R.wood, x, y, 0, w, h, d, t);
  const panel = (x, y, w, h, nx, ny) => {   // a border of lozenges round a grid of small panes
    const q = 0.13, iw = w - 2 * q, ih = h - 2 * q;
    for (const s of [-1, 1]) { bar(x + s * (w / 2 - 0.018), y + h / 2, 0.036, h); bar(x, y + h / 2 + s * (h / 2 - 0.018), w, 0.036); bar(x + s * iw / 2, y + h / 2, 0.022, ih); bar(x, y + h / 2 + s * ih / 2, iw, 0.022); }
    b.face(glass[2], rectangle(x, y + q, iw, ih), [], -0.012, 0xffffff);
    for (let i = 1; i < nx; i++) bar(x - iw / 2 + iw * i / nx, y + h / 2, 0.034, ih, 0.036); for (let j = 1; j < ny; j++) bar(x, y + q + ih * j / ny, iw, 0.034, 0.036);
    for (const s of [-1, 1]) for (const r of [-1, 1]) b.face(glass[0], rectangle(x + s * (w / 2 - 0.075), y + h / 2 + r * (h / 2 - 0.075) - 0.05, 0.11, 0.1), [], -0.012);
    const run = (n, len, put) => { for (let i = 0; i < n; i++) { const c = (i + 0.5) / n * len - len / 2, d = len / n / 2, [cx, cy, up] = put(c), e = 0.05; const P = (a, k) => (up ? [cx + k, cy + a] : [cx + a, cy + k]);
      for (const z of [-0.006, -0.018]) b.face(glass[1], up ? [P(0, -e), P(d * 0.9, 0), P(0, e), P(-d * 0.9, 0)] : [P(-d * 0.9, 0), P(0, -e), P(d * 0.9, 0), P(0, e)], [], z);
      b.face(glass[0], up ? rectangle(cx, cy - d, 0.1, d * 2) : rectangle(cx, cy - 0.05, d * 2, 0.1), [], -0.012);
      for (const s of [-1, 1]) for (const r of [-1, 1]) b.add(tubeBetween(new CylinderGeometry(0.008, 0.008, 1, 4), [...P(-d * s, 0), 0], [...P(0, e * r), 0]), R.wood); } };
    run(Math.round(iw / 0.17), iw, (c) => [x + c, y + 0.075, false]); run(Math.round(iw / 0.17), iw, (c) => [x + c, y + h - 0.075, false]);
    run(Math.round(ih / 0.17), ih, (c) => [x - w / 2 + 0.075, y + h / 2 + c, true]); run(Math.round(ih / 0.17), ih, (c) => [x + w / 2 - 0.075, y + h / 2 + c, true]);
  };
  const y0 = Y + 0.02, mid = 2.36, head = 3.4;
  for (const x of [-1.46, -0.49, 0.49, 1.46]) bar(x, (y0 + head) / 2, 0.09, head - y0, 0.13); for (const [y, t] of [[mid, 0.13], [head - 0.03, 0.1]]) bar(0, y, 3.0, t, 0.13); bar(0.5, y0 + 0.04, 2, 0.08, 0.13);
  for (const x of [-0.975, 0, 0.975]) panel(x, mid + 0.07, 0.87, head - mid - 0.15, 6, 4);
  for (const x of [0, 0.975]) { panel(x, y0 + 0.1, 0.87, 0.9, 3, 3); panel(x, y0 + 1.02, 0.87, mid - 0.07 - y0 - 1.02, 3, 3); }

  // ---- lamps on the floor in the corners, and the easels with old views of the house
  const wash = pool(); b.transform = I;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (H - 0.38), z = ZC + sz * (half - 0.38);
    b.add(new CylinderGeometry(0.075, 0.085, 0.07, 14).translate(x, Y + 0.035, z), R.dark); b.add(new CylinderGeometry(0.062, 0.062, 0.012, 14).translate(x, Y + 0.075, z), R.candle);
  }
  const washes = new Masonry(group, 1); wash.userData.ownUV = true;
  const card = (T, x) => { washes.transform = T; washes.add(new PlaneGeometry(2, 2.6).translate(x, Y + 1.3, 0.035), wash, false); };
  for (const s of [-1, 1]) { card(wallN(Z1), s * (H - 1)); card(wallS(Z0), s * (H - 1)); card(wallW(-H).multiply(new Matrix4().makeTranslation(-ZC, 0, 0)), s * (half - 1)); card(wallE(H).multiply(new Matrix4().makeTranslation(ZC, 0, 0)), s * (half - 1)); }
  for (const [x, z, a] of BASIN.easels) {
    b.transform = new Matrix4().makeRotationY(a).setPosition(x, Y, z);
    for (const [u, w] of [[-0.3, 0.12], [0.3, 0.12], [0, -0.42]]) b.add(tubeBetween(new CylinderGeometry(0.013, 0.013, 1, 6), [u, 0, w], [u * 0.12, 1.95, -0.08]), R.dark);
    b.box(R.dark, 0, 0.98, 0.06, 0.62, 0.03, 0.06);
    b.transform = b.transform.clone().multiply(new Matrix4().makeRotationX(-0.12).setPosition(0, 1, 0.07));
    b.box(R.wood, 0, 0.42, 0, 0.6, 0.84, 0.02, 0x8a7a70);
    for (const v of [0.22, 0.62]) { b.box(R.stone, 0, v, 0.012, 0.52, 0.34, 0.004, 0x8d6e54); b.box(R.stone, 0, v - 0.09, 0.015, 0.52, 0.14, 0.004, 0x5f4938); for (const k of [-0.15, 0, 0.15]) b.box(R.dark, k, v + 0.03, 0.016, 0.07, 0.12, 0.004); }
  }

  // ---- the white room behind it, with the way out to the rear court
  const ac = (A0 + A1) / 2, ad = A0 - A1, at2 = 4.5;
  b.transform = flat(Y, ac); b.face(W.floor, rectangle(0, -ad / 2, H * 2, ad), [], 0, 0xe9e4da);
  b.transform = wallS(A0); const back = rectangle(0, Y + 0.02, 3.0, 3.42 - Y); b.face(W.plaster, rectangle(0, Y, H * 2, at2 - Y), [back], 0); reveal(b, W.plaster, back, 0.25, 0xf0ece4);
  const out = arch(0, Y, GAP * 2, 2.62, 0.5), low = [-1.95, 1.95].map((x) => arch(x, Y, 1.3, 1.35, 0.36)), high = [-1.95, 1.95].map((x) => rectangle(x, 2.3, 0.95, 1.25));
  b.transform = wallN(A1); b.face(W.plaster, rectangle(0, Y, H * 2, at2 - Y), [out, ...low, ...high], 0); reveal(b, W.plaster, out, A1 - BASIN.back, 0xe6e0d4);
  for (const n of low) { reveal(b, W.plaster, n, 0.25, 0xddd6ca, false); b.face(W.plaster, n, [], -0.25, 0xd9d2c6); }
  for (const n of high) { reveal(b, W.plaster, n, 0.16, 0xe6e0d4, false); b.face(W.dark, n, [], -0.16); const x = (n[0][0] + n[1][0]) / 2; for (const k of [-0.45, 0, 0.45]) b.box(W.wood, x + k, 2.925, -0.12, 0.07, 1.25, 0.05); for (const y of [2.33, 2.93, 3.52]) b.box(W.wood, x, y, -0.12, 0.95, 0.06, 0.05); }
  b.transform = new Matrix4().makeTranslation(0, 0, A1 - 0.3); for (const s of [-1, 1]) { const M = new Matrix4().makeRotationY(s * 1.4).setPosition(s * GAP, 0, A1 - 0.05); b.transform = M; b.box(W.wood, -s * 0.36, (Y + 2.62) / 2, 0, 0.7, 2.6 - Y, 0.05, 0x9a8478); for (const [y, k] of [[0.95, 0.6], [1.75, 0.7]]) b.box(W.wood, -s * 0.36, y, 0, 0.46, k, 0.075, 0xc0aa9a); }
  for (const [T, c] of [[wallW(-H), -ac], [wallE(H), ac]]) { b.transform = T.clone().multiply(new Matrix4().makeTranslation(c, 0, 0)); const n = [-1.25, 1.25].map((x) => arch(x, Y, 1.7, 2.3, 0.75, true)); b.face(W.plaster, rectangle(0, Y, ad, at2 - Y), n, 0); for (const p of n) { reveal(b, W.plaster, p, 0.2, 0xe2dbcf, false); b.face(W.plaster, p, [], -0.2, 0xe6e0d5); } }
  b.transform = new Matrix4().makeRotationX(Math.PI / 2).setPosition(0, at2, ac); b.face(W.plaster, rectangle(0, -ad / 2, H * 2, ad), [], 0, 0xf2eee6);
  b.finish(false); washes.finish(false);
  group.userData.applyColors = (col, night) => { room.set(night); ante.set(night); glass.forEach((g, i) => { g.emissiveIntensity = (i === 2 ? 0.55 : 0.75) * (1 - night) + 0.12; }); wash.opacity = 0.75 + 0.25 * night; };
  return group;
}
