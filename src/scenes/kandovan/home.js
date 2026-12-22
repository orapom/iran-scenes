// A home in the rock one can walk into: the front of plaster and stone with its open lattice door, and behind it the room
// hewn in the tuff, 6.4 x 8.2 m and 2.55 m high, rounded where wall meets ceiling, tool-marked and whitened: carpets edge
// to edge, a korsi with its quilt, cushions along the benches, the raised sleeping floor with its bedding, shelves cut in
// the wall with samovar and pots, a kitchen counter, a heater, bulbs in the ceiling (a-12, a-15, mn-2831662, mn-2831667).
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three';
import { heights } from './heights.js';
import { Geo } from './geo.js';
import { wall, hue, drum } from './houses.js';
import { wallMaterial, plainMaterial } from './walls.js';
import { CELL, cellUV, openingsMaterial } from './openings.js';
import { bakeLamps, indoors, patch, tuffMaterial, GLSL } from './mats.js';
import { rng, noise2 } from '../../tex.js';

export const meta = {
  id: 'kandovan/cave-home', name: { fa: 'خانه‌ای در دل صخره', en: 'A home inside the rock' }, kind: 'building', place: 'kandovan', made: 'code',
  size: { w: 7.4, d: 9, h: 4.6 }, sources: ['places/kandovan/NOTES.md#the-homes-in-the-rock'], budget: { tris: 16000 },
};

// a knotted carpet of the region: border bands, a field with a stepped medallion; all colours from the interior photographs
function carpetSheet() {
  const W = 512, H = 768, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(6201);
  const col = ['#6a2826', '#262a3a', '#b8a88a', '#80432f', '#3f5048', '#927048'], p = 4, nx = W / p, ny = H / p;
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const ex = Math.min(x, nx - 1 - x), ey = Math.min(y, ny - 1 - y), e = Math.min(ex, ey), along = ex < ey ? y : x; let k = 0;
    if (e < 2) k = 1; else if (e < 4) k = 2; else if (e < 16) { const u = along % 14, v = e - 10, q = Math.abs(u - 7) + Math.abs(v); k = q < 2 ? 2 : q < 4 ? 0 : q < 6 ? 5 : 1; } else if (e < 18) k = 2; else if (e < 21) k = (along >> 1) % 2 ? 3 : 2; else {
      const mx = Math.abs(x - nx / 2), my = Math.abs(y - ny / 2) * 0.66, m = mx + my, s = Math.floor(m / 3) * 3; k = s < 6 ? 2 : s < 12 ? 3 : s < 18 ? 1 : s < 33 ? (((x >> 1) * 7 + (y >> 1) * 5) % 11 < 2 ? 5 : 1) : s < 36 ? 2 : 0;
      if (k === 0) { const a = ((x % 18) - 9), b = ((y % 22) - 11), q = Math.abs(a) + Math.abs(b); if (q < 2) k = 2; else if (q < 4) k = 4; else if (Math.abs(a) < 1 && Math.abs(b) < 7) k = 5; } }
    const d = new Color(col[k]).multiplyScalar(0.86 + r() * 0.24); g.fillStyle = `#${d.getHexString()}`; g.fillRect(x * p, y * p, p, p);
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}

export function build(ctx, env = { lamps: [] }) {
  const T = heights(), H = T.home, g = new Group(), r = rng(6202), R = (a, b) => a + r() * (b - a), n = noise2(6203, 64), up = new Vector3(0, 1, 0), hw = H.w / 2;
  const O = new Vector3(H.x, H.y, -H.d), inn = [], w = (x, y, v) => [H.x + x, H.y + y, -H.d - v];
  for (const [x, v, i] of [[-1.5, 2.6, 1.6], [1.4, 3.2, 1.5], [-0.4, 6.4, 1.5], [2.2, 6.6, 1.1]]) { const p = w(x, H.h - 0.28, v); inn.push({ x: p[0], y: p[1], z: p[2], I: i * 0.8, L: 3.3, c: [1, 0.86, 0.68] }); }

  // ---- the front: outside plaster over stone, a door standing open, two windows and one over them
  const out = { mud: new Geo(), rubble: new Geo() }, plain = new Geo(), wins = new Geo({ aLit: 1 }), wood = hue('#6d553b'), white = hue('#c9bda9'), X = new Vector3(1, 0, 0), F = new Vector3(0, 0, 1);
  const door = { x: -0.55, y: 0.02, w: 1.1, h: 2.1, cell: -1, door: 1 }, wl = { x: -2.55, y: 0.85, w: 1.25, h: 1.05, cell: CELL.wood, lit: 1 }, wr = { x: 1.3, y: 0.85, w: 1.25, h: 1.05, cell: CELL.wood, lit: 1 }, hi = { x: -0.6, y: 2.95, w: 1.2, h: 0.9, cell: CELL.blue, lit: 0.8 };
  for (const G of [out.mud, out.rubble, plain, wins]) G.setFrame(O, X, up, F);
  wall(out.rubble, wins, plain, -3.9, 3.9, -0.8, 0.8, [{ ...door, h: 0.78, open: 't' }], hue('#978874'), 1, { reveal: 0.3, fine: 0.4 });
  wall(out.mud, wins, plain, -3.9, 3.9, 0.8, 4.9, [{ ...door, y: 0.8, h: 1.32, open: 'b' }, wl, wr, hi], white, 2, { lintel: wood, reveal: 0.3, fine: 0.4 });
  { // the door's leaf, swung in
    const a = 1.25, L = new Vector3(Math.cos(a), 0, -Math.sin(a)), N = new Vector3(Math.sin(a), 0, Math.cos(a)); wins.setFrame(O.clone().add(new Vector3(-0.5, 0.03, -0.3)), L, up, N); const u = cellUV(CELL.lattice);
    wins.quad([0, 0, 0], [1.0, 0, 0], [1.0, 2.04, 0], [0, 2.04, 0], [0, 0, 1], u, [1, 1, 1], { aLit: 0 }); }
  out.rubble.setFrame(O, X, up, F); for (let k = 0; k < 2; k++) out.rubble.box(-0.95 - k * 0.15, 0.95 + k * 0.15, -0.6, -0.02 - k * 0.12, 0, 0.4 + k * 0.35, 'flrt', (f, x, y, z) => (f === 't' ? [x, z] : [x + z, y]), (f) => [0.37, 0.32, 0.26].map((v) => v * (f === 't' ? 1.1 : 0.8)));
  env.lamps.push({ x: H.x + 0.9, y: H.y + 2.35, z: -H.d + 0.35, I: 1.9, L: 4, c: [1, 0.68, 0.34], bulb: 0.9 });

  // ---- the room: a rounded box hewn in the rock, with shelves cut into its sides
  const P = [], N = [], I = [], rr = 0.55, hx = hw - rr, y1 = H.h - rr, v0 = 0.3, l = H.l;
  const shape = (x, y, v) => { const cx = Math.min(hx, Math.max(-hx, x)), cy = Math.min(y1, y), cv = Math.min(l - rr, v); let dx = x - cx, dy = y - cy, dv = v - cv; const q = Math.hypot(dx, dy, dv); if (q > rr) { const k = rr / q; dx *= k; dy *= k; dv *= k; } const o = q || 1, m = (n(x * 0.9 + v * 0.7 + 5, y * 1.1 + v * 0.3) - 0.5) * 0.14 + (n(x * 3.1 + v * 2.7, y * 3.3 + 9) - 0.5) * 0.045; return [cx + dx + (dx / o) * m, cy + dy + (dy / o) * m, cv + dv + (dv / o) * m]; };
  const shelves = [[1, -1, 0.95, 1.75, 3.4, 4.7], [1, 1, 1.0, 1.7, 2.6, 3.8], [1, -1, 1.0, 1.7, 5.7, 6.9]];   // [side wall, side, y0, y1, v0, v1]
  const grid = (nu, nv, f, skip) => { const b = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (skip && skip((i + 0.5) / nu, (j + 0.5) / nv)) continue; const a = b + j * (nu + 1) + i; I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } };
  for (const s of [-1, 1]) {
    const D = l - v0, nu = 40, nv = 14; grid(nu, nv, (a, b) => { const v = s < 0 ? v0 + (1 - a) * D : v0 + a * D; return shape(s * hw, b * H.h, v); }, (a, b) => { const v = s < 0 ? v0 + (1 - a) * D : v0 + a * D, y = b * H.h; return shelves.some((q) => q[1] === s && y > q[2] && y < q[3] && v > q[4] && v < q[5]); });
  }
  grid(30, 14, (a, b) => shape(-hw + a * H.w, b * H.h, l)); grid(30, 40, (a, b) => shape(-hw + a * H.w, H.h, l - b * (l - v0)));
  for (const [, s, a, b, c, d] of shelves) { const x0 = s * (hw - 0.14), x1 = s * (hw + 0.36), q = (...v) => { const k = P.length / 3; for (const p of v) P.push(...p); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }, e = 0.13;
    const A = [[a - e, c - e], [a - e, d + e], [b + e, d + e], [b + e, c - e]], B = [[a, c], [a, d], [b - 0.05, d - 0.05], [b - 0.05, c + 0.05]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, p = [[x0, A[i][0], A[i][1]], [x0, A[j][0], A[j][1]], [x1, B[j][0], B[j][1]], [x1, B[i][0], B[i][1]]]; q(...(s > 0 ? p : p.reverse())); } const p = B.map(([y, v]) => [x1, y, v]); q(...(s > 0 ? p : p.reverse())); }
  for (let i = 0; i < P.length; i += 3) { const p = w(P[i], P[i + 1], P[i + 2]); P[i] = p[0]; P[i + 1] = p[1]; P[i + 2] = p[2]; }
  const rg = new BufferGeometry(); rg.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); rg.setIndex(I); rg.computeVertexNormals();
  // every face must look into the room
  { const p = rg.attributes.position, c = new Vector3(...w(0, 1.2, l / 2)), a = new Vector3(), b = new Vector3(), d = new Vector3(); for (let i = 0; i < I.length; i += 3) { a.fromBufferAttribute(p, I[i]); b.fromBufferAttribute(p, I[i + 1]).sub(a); d.fromBufferAttribute(p, I[i + 2]).sub(a); b.cross(d); if (b.dot(a.clone().sub(c)) > 0) [I[i], I[i + 1]] = [I[i + 1], I[i]]; } rg.setIndex(I); rg.computeVertexNormals(); }
  const rockIn = indoors(tuffMaterial({ color: 'float hew = kn3(vWP * vec3(9.0, 4.0, 9.0)); c = mix(c, vec3(0.62, 0.575, 0.5) * (0.72 + 0.5 * a.r), 0.78 - 0.4 * smoothstep(0.55, 0.8, n1)); c *= 0.9 + 0.16 * hew;', bump: 1.6 }), 1.4);

  // ---- what stands in it
  const wd = new Geo(), cl = new Geo(), rug = new Geo(), no = () => [0, 0], brown = hue('#7a5531'), dark = hue('#4c3522');
  for (const G of [wd, cl, rug]) G.setFrame(O, X, up, F);   // z in this frame runs out of the rock: −v
  const box = (G, x0, x1, a, b, va, vb, c, faces = 'flrtb') => G.box(x0, x1, a, b, -vb, -va, faces, no, (f) => c.map((q) => q * (f === 't' ? 1 : 0.82)));
  // the floor: boards of the lower part, the raised sleeping floor behind (one step of 0.24 m)
  for (let x = -hw; x < hw - 0.01; x += 0.2) { box(wd, x, x + 0.193, -0.3, 0.02, -0.35, 5.2, brown.map((v) => v * R(0.7, 1.05) * 0.75), 't'); box(wd, x, x + 0.193, 0, 0.26, 5.2, l, brown.map((v) => v * R(0.75, 1.1) * 0.75), 'tf'); }
  const carpet = (x0, x1, va, vb, y, t = [1, 1, 1], turn) => rug.quad([x0, y, -va], [x1, y, -va], [x1, y, -vb], [x0, y, -vb], [0, 1, 0], turn ? [[0, 0], [0, 1], [1, 1], [1, 0]] : [[0, 0], [1, 0], [1, 1], [0, 1]], t);
  carpet(-2.35, 0.1, 0.75, 4.6, 0.032); carpet(0.2, 2.4, 0.75, 4.5, 0.032, [1.05, 0.85, 0.8]); carpet(-2.1, 1.0, 5.4, 7.7, 0.272, [0.9, 0.95, 1.1], true);
  // benches along the side walls with their cushions
  for (const s of [-1, 1]) {
    const a = s < 0 ? -hw + 0.02 : hw - 0.72, b = a + 0.7; box(wd, a, b, 0, 0.36, 0.7, s < 0 ? 5.1 : 2.4, brown); const e = s < 0 ? 5.0 : 2.3; carpet(a + 0.03, b - 0.03, 0.75, e, 0.372, [1.1, 0.8, 0.7]);
    for (let v = 0.95; v < e - 0.5; v += 0.82) cushion(cl, s < 0 ? a + 0.13 : b - 0.13, 0.38, -v - 0.3, 0.13, 0.4, 0.33, hue(['#7d2f30', '#6b2f38', '#574048'][Math.floor(r() * 3)]));
  }
  // the korsi: a low table over the brazier, under a quilt, mattresses round it
  { const cx = -0.35, cv = 2.75; quilt(cl, r, cx, -cv, 0.62, 0.62, 0.42, 0.95); for (const [dx, dv, a, b] of [[-1.2, 0, 0.32, 0.85], [1.2, 0, 0.32, 0.85], [0, 1.2, 0.85, 0.32]]) cushion(cl, cx + dx, 0.03, -(cv + dv), a, 0.12, b, hue('#4a3f55')); drum(wd, cx - 0.15, 0.47, -cv, 0.17, 0.015, [0.5, 0.42, 0.3], 14); for (const [a, b] of [[-0.2, 0.05], [-0.08, -0.06], [-0.22, -0.07]]) drum(wd, cx + a, 0.485, -cv + b, 0.028, 0.055, [0.5, 0.2, 0.08], 8); }
  // the bedding on the raised floor, folded quilts, and an arched plank door in the back wall
  cushion(cl, -2.0, 0.27, -6.9, 0.85, 0.2, 1.0, hue('#6d2350')); cushion(cl, -2.0, 0.46, -7.55, 0.7, 0.13, 0.22, hue('#b9b2ac')); for (let k = 0; k < 4; k++) cushion(cl, 0.9, 0.27 + k * 0.13, -7.65, 0.5, 0.14, 0.26, hue(['#9a2a44', '#2f4a6e', '#c0a878', '#7a1c30'][k]));
  for (let k = 0; k < 6; k++) { const x = -0.55 + k * 0.183, h = 1.35 + 0.42 * Math.sqrt(Math.max(0, 1 - ((k - 2.5) / 3.2) ** 2)); box(wd, x, x + 0.178, 0.26, 0.26 + h, l - 0.17, l - 0.05, brown.map((v) => v * R(0.75, 1.1)), 'flrt'); } for (const y of [0.7, 1.4]) box(wd, -0.55, 0.54, y, y + 0.1, l - 0.2, l - 0.15, dark, 'ftd');
  // the kitchen: counter, cupboard over it, sink, kettle; the paraffin heater before it
  box(wd, hw - 0.72, hw - 0.1, 0, 0.88, 2.75, 5.0, brown); box(wd, hw - 0.76, hw - 0.08, 0.88, 0.93, 2.7, 5.05, [0.5, 0.47, 0.42]); for (let v = 2.8; v < 4.9; v += 0.55) box(wd, hw - 0.735, hw - 0.71, 0.1, 0.8, v, v + 0.5, dark, 'l'); box(wd, hw - 0.5, hw - 0.1, 1.55, 2.1, 4.0, 5.1, brown.map((v) => v * 0.9));
  drum(wd, hw - 0.4, 0.93, -3.2, 0.1, 0.17, [0.6, 0.6, 0.58], 12); drum(wd, 1.75, 0.03, -4.75, 0.2, 0.1, [0.16, 0.2, 0.18], 14); drum(wd, 1.75, 0.13, -4.75, 0.15, 0.42, [0.25, 0.33, 0.29], 14); drum(wd, 1.75, 0.55, -4.75, 0.17, 0.06, [0.5, 0.5, 0.48], 14);
  // on the shelves: samovar, pots, plates, an oil lamp
  const S = (s, y, v, f) => f(s * (hw + 0.1), y, -v); S(-1, 0.95, 3.75, (x, y, z) => { const b = [0.55, 0.36, 0.12]; drum(wd, x, y, z, 0.1, 0.05, b, 12); drum(wd, x, y + 0.05, z, 0.13, 0.27, b, 14); drum(wd, x, y + 0.32, z, 0.08, 0.06, b, 12); drum(wd, x, y + 0.38, z, 0.07, 0.1, [0.5, 0.1, 0.1], 12); });
  S(-1, 0.95, 4.25, (x, y, z) => { drum(wd, x, y, z, 0.12, 0.2, hue('#8a4a2c'), 12); }); S(1, 1.0, 2.95, (x, y, z) => { for (let k = 0; k < 6; k++) drum(wd, x, y + k * 0.018, z, 0.13, 0.014, [0.55, 0.62, 0.64], 14); drum(wd, x, y, z - 0.45, 0.11, 0.16, hue('#3d6b66'), 12); }); S(-1, 1.0, 6.2, (x, y, z) => { drum(wd, x, y, z, 0.07, 0.09, [0.45, 0.3, 0.1], 12); drum(wd, x, y + 0.09, z, 0.045, 0.2, [0.6, 0.62, 0.55], 10); });
  // bags and small kilims on the walls
  for (const [s, v, y, a, b] of [[1, 5.75, 1.05, 0.9, 0.75], [-1, 2.2, 1.15, 0.85, 0.7]]) { const x = s * (hw - 0.11); rug.quad([x, y, -v], [x, y, -v - a], [x, y + b, -v - a], [x, y + b, -v], [-s, 0, 0], [[0, 0], [1, 0], [1, 0.6], [0, 0.6]], [1, 1, 1]); }
  // bulbs
  for (const q of inn) wd.quad([q.x - H.x - 0.07, q.y - H.y + 0.18, q.z + H.d + 0.07], [q.x - H.x - 0.07, q.y - H.y + 0.18, q.z + H.d - 0.07], [q.x - H.x + 0.07, q.y - H.y + 0.18, q.z + H.d - 0.07], [q.x - H.x + 0.07, q.y - H.y + 0.18, q.z + H.d + 0.07], [0, -1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], [9, 8, 6.4]);
  // the inside of the front wall
  const inF = new Geo(), dummy = new Geo({ aLit: 1 }); inF.setFrame(O.clone().add(new Vector3(0, 0, -0.3)), new Vector3(-1, 0, 0), up, new Vector3(0, 0, -1)); const flip = (h) => ({ ...h, x: -h.x - h.w }); wall(inF, dummy, plain, -hw - 0.3, hw + 0.3, 0, H.h + 0.1, [door, wl, wr].map(flip).map((h) => ({ ...h, cell: -1 })), hue('#c9bda9'), 3, { reveal: 0.01, fine: 0.4 });

  const matIn = (side) => indoors(patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side }), { vHead: 'varying vec3 vWP;', vMain: 'vWP = (modelMatrix * vec4(position, 1.0)).xyz;', fHead: `varying vec3 vWP; ${GLSL}`, color: 'diffuseColor.rgb *= 0.82 + 0.3 * kn3(vWP * vec3(30.0, 30.0, 5.0));' }, 'homeplain'), 1.4);
  const mW = matIn(2), mC = indoors(new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: 2 }), 1.4), mR = indoors(new MeshStandardMaterial({ map: carpetSheet(), vertexColors: true, roughness: 0.98, side: 2 }), 1.4), mP = indoors(new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 1.4);
  const add = (geo, m, lamps) => { const q = new Mesh(bakeLamps(geo, lamps), m); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const room = add(rg, rockIn, inn), wm = add(wd.build(), mW, inn), cm = add(cl.build(), mC, inn), rm = add(rug.build(), mR, inn), fi = add(inF.build(), mP, inn);
  const o1 = add(out.mud.build(), wallMaterial('mud'), env.lamps), o2 = add(out.rubble.build(), wallMaterial('rubble'), env.lamps), o3 = add(plain.build(), plainMaterial(), env.lamps), o4 = add(wins.build(), openingsMaterial(), env.lamps); rm.userData.noCollide = true; o4.userData.noCollide = true;
  // what is walked on: the floor and its step, a plain sheet
  const fg = new Geo(); fg.setFrame(O, X, up, F); const c1 = [0.2, 0.15, 0.1]; fg.box(-0.55, 0.55, -0.1, 0.015, -0.4, 0.05, 't', no, () => c1); fg.box(-hw, hw, -0.1, 0.015, -5.2, -0.3, 't', no, () => c1); fg.box(-hw, hw, -0.1, 0.255, -l, -5.2, 't', no, () => c1); const floor = new Mesh(bakeLamps(fg.build(), inn), mW); floor.receiveShadow = true; g.add(floor);
  g.userData.ground = [floor, o2]; g.userData.solids = [room, wm, cm, fi, o1]; g.userData.applyColors = null; void o3;
  return g;
}
// a stuffed thing: a box with swollen faces (half sizes a, b; height h), standing on y
function cushion(G, x, y, z, a, h, b, c) {
  const n = 4, q = (f, nn) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => f(u / n * 2 - 1, v / n * 2 - 1)); G.quad(p[0], p[1], p[2], p[3], nn, [[0, 0], [0, 0], [0, 0], [0, 0]], p.map((k) => c.map((t) => t * (0.62 + 0.45 * (k[1] - y) / h)))); } }, s = (u, v) => 1 + 0.12 * (1 - u * u) * (1 - v * v), e = (u) => 1 - 0.07 * u * u;
  const m = y + h / 2; q((u, v) => [x + a * u * e(v), m + h / 2 * s(u, v) * (1 - 0.25 * Math.max(u * u, v * v)), z - b * v * e(u)], [0, 1, 0]);
  q((u, v) => [x + a * u * e(1), m + h / 2 * v * 0.76, z + b * s(u, v) * 0.96], [0, 0, 1]); q((u, v) => [x - a * u * e(1), m + h / 2 * v * 0.76, z - b * s(u, v) * 0.96], [0, 0, -1]);
  q((u, v) => [x + a * s(u, v) * 0.96, m + h / 2 * v * 0.76, z - b * u * e(1)], [1, 0, 0]); q((u, v) => [x - a * s(u, v) * 0.96, m + h / 2 * v * 0.76, z + b * u * e(1)], [-1, 0, 0]);
}
// the quilt over the korsi: a table top and a skirt that spreads in folds on the floor, in stripes
function quilt(G, r, x, z, a, b, h, spread) {
  const C = ['#5e2c2a', '#94845f', '#36404f', '#75402f', '#443543'].map((c) => hue(c)), n = 16, ring = (t) => Array.from({ length: n * 4 }, (_, i) => { const s = Math.floor(i / n), f = i % n / n * 2 - 1, k = 1 + t * (spread - 0.62) / 0.62 + t * 0.09 * Math.sin(i * 1.7), y = 0.03 + (h) * (1 - t) ** 0.8, p = [[f, 1], [1, -f], [-f, -1], [-1, f]][s]; return [x + p[0] * a * k, y, z + p[1] * b * k]; });
  const T = [0, 0.15, 0.4, 0.7, 1].map(ring), Z = [[0, 0], [0, 0], [0, 0], [0, 0]]; for (let j = 0; j < T.length - 1; j++) for (let i = 0; i < n * 4; i++) { const k = (i + 1) % (n * 4), s = Math.floor(i / n), nn = [[0, 0.5, 0.86], [0.86, 0.5, 0], [0, 0.5, -0.86], [-0.86, 0.5, 0]][s]; G.quad(T[j + 1][i], T[j + 1][k], T[j][k], T[j][i], nn, Z, C[(s % 2 ? j + (i >> 2) : i >> 1) % C.length].map((v) => v * (i % 2 ? 1 : 0.85))); }
  for (let i = 0; i < 12; i++) { const x0 = x - a + 2 * a * i / 12, x1 = x0 + 2 * a / 12; G.quad([x0, 0.03 + h, z + b], [x1, 0.03 + h, z + b], [x1, 0.03 + h, z - b], [x0, 0.03 + h, z - b], [0, 1, 0], Z, C[i % C.length]); } void r;
}
