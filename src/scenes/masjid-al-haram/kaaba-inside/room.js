// The room inside the Kaaba, 10.15 x 8.10 m and 9 m to the cloth of the ceiling: polished white marble floor with a
// border of green marble between two thin brown bands (it steps round the stair box and breaks at the place of prayer
// by the west wall); white veined marble walls on a dark green dado, two green bands round a white frieze pierced with
// small lozenges; plaques of the restorers let into the walls (plain here: their texts are not reproduced); over that
// green silk to the ceiling, woven like the kiswa; the timber door frame and the inner reveals.
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, CanvasTexture, SRGBColorSpace } from 'three';
import { BODY, DOOR, ROOM as R } from './dims.js';
import { asEnv } from './context.js';
import { gridFace, geom, box, merge, mat, sweepRect } from './geo.js';
import { inner } from './light.js';
import { marbleSheet, wood, WEAVE_M, GOLD } from './textures.js';
import { vine, vineV, rosette } from './ornament.js';

export const meta = {
  id: 'masjid-al-haram/kaaba-room', name: { fa: 'درون کعبه: کف، دیوارها و سقف', en: 'Inside the Kaaba: floor, walls and ceiling' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 8.1, d: 10.15, h: 9 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#room'], budget: { tris: 9000 },
};

export function materials(M, weave) {
  const white = marbleSheet({ S: 1024, seed: 12, ground: [0.93, 0.915, 0.88], vein: [0.60, 0.52, 0.42], cols: 3, rows: 4, veins: 0.75 });
  const green = marbleSheet({ S: 512, seed: 31, ground: [0.075, 0.15, 0.13], vein: [0.42, 0.52, 0.47], cols: 2, rows: 2, veins: 0.7, joint: 0.9 });
  const W = wood(), e = { envMapIntensity: 1 };
  const m = {
    white: new MeshStandardMaterial({ map: white, roughness: 0.2, ...e }), green: new MeshStandardMaterial({ map: green, roughness: 0.16, ...e }),
    brown: new MeshStandardMaterial({ map: green, color: 0xffffff, roughness: 0.3, ...e }),
    wood: new MeshStandardMaterial({ map: W, color: 0x573222, roughness: 0.34, ...e }), oak: new MeshStandardMaterial({ map: W, color: 0x9a6a3a, roughness: 0.5, ...e }),
    gold: new MeshStandardMaterial({ color: 0xd9aa48, metalness: 1, roughness: 0.27, ...e }), vessel: new MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.3, ...e }),
    slab: new MeshStandardMaterial({ map: green, roughness: 0.3, ...e }), glass: new MeshStandardMaterial({ color: 0xcfe0dc, metalness: 0.3, roughness: 0.12, ...e }),
    cloth: new MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, envMapIntensity: 0.5 }),
  };
  m.brown.map = marbleSheet({ S: 256, seed: 37, ground: [0.42, 0.31, 0.17], vein: [0.68, 0.56, 0.36], cols: 8, rows: 8, veins: 1, joint: 0.6, bond: false });
  for (const k of Object.keys(m)) if (k !== 'cloth') inner(m[k], M, k === 'white' || k === 'green' ? 'polish' : '');
  inner(m.cloth, M, 'cloth', { uniforms: { tW: { value: weave } }, map: `vec3 kW = texture2D(tW, vM / ${(WEAVE_M * 0.62).toFixed(3)}).rgb; float kS = abs(fract(vM.x / 0.98) - 0.5);
    diffuseColor.rgb = mix(vec3(0.042, 0.092, 0.060), vec3(0.135, 0.205, 0.145), kW.r) * (0.8 + 0.4 * kW.g) * (1.0 - 0.45 * smoothstep(0.482, 0.496, kS));`, rough: 'float roughnessFactor = mix(0.92, 0.55, kW.r);' });
  return m;
}

const uvScale = (g, k) => { const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) / k, U.getY(i) / k); return g; };
// the four walls and the stair box's two faces, seen from inside: { m: placement, x0, x1 (along), holes }
export function wallRuns() {
  const { hx, hz, y0, stair: s } = R, dz = DOOR.z, o = DOOR.w / 2 + 0.02;
  return {
    east: { m: mat(hx, y0, 0, -Math.PI / 2), x: [s.z1, hz], holes: [[dz - o, -1, dz + o, DOOR.h]] },       // local x = z
    south: { m: mat(0, y0, hz, Math.PI), x: [-hx, hx], holes: [] },                                          // local x = -x
    west: { m: mat(-hx, y0, 0, Math.PI / 2), x: [-hz, hz], holes: [] },                                      // local x = -z
    north: { m: mat(0, y0, -hz, 0), x: [-hx, s.x0], holes: [] },
    boxSouth: { m: mat(0, y0, s.z1, 0), x: [s.x0, hx], holes: [[2.95, -1, 3.8, 2.25]], ext: [s.x0 - 0.05, hx] },          // Bab al-Tawba's face
    boxWest: { m: mat(s.x0, y0, 0, -Math.PI / 2), x: [-hz, s.z1], holes: [], ext: [-hz, s.z1 + 0.05] },
  };
}

function floorBorder(list, d0, d1, y) {   // a strip between d0 and d1 (metres from the border's outer line), stepping round the stair box
  const a = 0.62, { hx, hz, y0, stair: s } = R, pt = (d) => { const e = a + d; return [[-hx + e, -hz + e], [s.x0 - e, -hz + e], [s.x0 - e, s.z1 + e], [hx - e, s.z1 + e], [hx - e, hz - e], [-hx + e, hz - e]]; };
  const A = pt(d0), B = pt(d1), n = A.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, q = (p, r, u, v) => { list.push(uvScale(geom([p[0], y0 + y, p[1], r[0], y0 + y, r[1], u[0], y0 + y, u[1], v[0], y0 + y, v[1]], [p[0], p[1], r[0], r[1], u[0], u[1], v[0], v[1]], [0, 2, 1, 0, 3, 2]), 2.2)); };
    if (i === 5) { const g0 = 2.0, g1 = 2.32; q(A[i], [A[i][0], g1], [B[i][0], g1], B[i]); q([A[i][0], g0], A[j], B[j], [B[i][0], g0]); } else q(A[i], A[j], B[j], B[i]);
  }
}

export function build(env) {
  env = asEnv(env);
  const { M, mats: m } = env, G = new Group(); G.name = 'kaaba-room';
  const { hx, hz, y0, h } = R, W = wallRuns(), L = { white: [], green: [], brown: [], cloth: [], oak: [], gold: [], slab: [] };
  const put = (k, g, w) => { if (w) g.applyMatrix4(w.m); L[k].push(g); };
  // floor (and its strip under the doorway)
  L.white.push(uvScale(geom([-hx, y0, hz, hx, y0, hz, hx, y0, -hz, -hx, y0, -hz], [-hx, hz, hx, hz, hx, -hz, -hx, -hz], [0, 1, 2, 0, 2, 3]), 2.4));
  floorBorder(L.brown, 0, 0.055, 0.003); floorBorder(L.green, 0.11, 0.34, 0.003); floorBorder(L.brown, 0.4, 0.455, 0.003);
  for (const w of Object.values(W)) {
    const X = w.ext || w.x, wall = (a, b, k, z = 0) => put(k, uvScale(gridFace(w.x, [a, b], 1.2, w.holes, () => z), k === 'white' ? 2.4 : 1.4), w);
    // dado: a deep plinth, its ogee top; then marble, the two bands and the frieze
    wall(R.dado, R.band1[0], 'white'); wall(R.band1[1], R.band2[0], 'white');
    const segs = w.holes.length ? [[X[0], w.holes[0][0]], [w.holes[0][2], X[1]]] : [X];
    for (const [a, b] of segs) { if (b - a < 0.02) continue; const c = (a + b) / 2, l = b - a; put('green', uvScale(box(l, 0.42, 0.05, c, 0.21, 0.025), 1.2), w); put('green', box(l, 0.05, 0.035, c, 0.445, 0.0175), w); put('green', box(l, 0.07, 0.055, c, 0.51, 0.0275), w); put('green', box(l, 0.03, 0.02, c, 0.555, 0.01), w); }
    const full = X[1] - X[0], mid = (X[0] + X[1]) / 2;
    for (const [a, b] of [R.band1, R.band2]) { put('green', box(full, b - a, 0.045, mid, (a + b) / 2, 0.0225), w); put('green', box(full, 0.035, 0.065, mid, b - 0.017, 0.0325), w); }
    // the green silk, in faint folds, a little proud of the marble
    put('cloth', gridFace(w.ext ? [X[0] + (X[0] < w.x[0] ? 0.015 : 0), X[1] - (X[1] > w.x[1] ? 0.015 : 0)] : w.x, [R.band2[1], h], 0.33, [], (x, y) => 0.03 + 0.012 * Math.sin(x * 6.4) * Math.sin(x * 1.7 + y * 0.4) + 0.006 * Math.sin(x * 13 + y)), w);
  }
  // the ceiling's cloth: sewn widths sagging a little between the seams, drawn down round two boxed beams
  const ceil = gridFace([-hz, hz], [-hx, hx], 0.33, [[-R.stair.z1, R.stair.x0, hz + 1, hx + 1]],   /* open over the stair */
    (x) => -0.05 * Math.abs(Math.sin((x + 50) / 0.98 * Math.PI)) - 0.012 * Math.sin(x * 11)); ceil.applyMatrix4(mat(0, y0 + h, 0, Math.PI / 2, 1, Math.PI / 2)); L.cloth.push(ceil);
  for (const [x, w0] of [[0, 0.42], [-hx + 0.18, 0.36], [hx - 0.18, 0.36]]) { const l = x > 1 ? hz - R.stair.z1 : hz * 2, b = box(w0, 0.24, l, x, y0 + h - 0.1, hz - l / 2), U = b.attributes.uv, P = b.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, P.getZ(i), P.getX(i) + P.getY(i)); L.cloth.push(b); }
  // the doorway: timber frame on the room's side, marble reveals back to the leaves
  { const o = DOOR.w / 2, x1 = BODY.hx - DOOR.set - 0.08, xm = (hx + x1) / 2, d = x1 - hx;
    L.oak.push(box(0.07, DOOR.h + 0.16, 0.16, hx - 0.03, y0 + (DOOR.h + 0.16) / 2, DOOR.z - o - 0.06), box(0.07, DOOR.h + 0.16, 0.16, hx - 0.03, y0 + (DOOR.h + 0.16) / 2, DOOR.z + o + 0.06), box(0.07, 0.17, DOOR.w + 0.28, hx - 0.03, y0 + DOOR.h + 0.08, DOOR.z));
    L.oak.push(box(d, DOOR.h + 0.1, 0.04, xm, y0 + DOOR.h / 2, DOOR.z - o - 0.022), box(d, DOOR.h + 0.1, 0.04, xm, y0 + DOOR.h / 2, DOOR.z + o + 0.022), box(d, 0.04, DOOR.w, xm, y0 + DOOR.h + 0.02, DOOR.z)); L.white.push(uvScale(box(d + 0.06, 0.03, DOOR.w, xm + 0.02, y0 - 0.013, DOOR.z), 2)); }
  // the plaques: [wall, along, centre height, w, h, tint]. Five on the west wall, three on the door wall, one by Bab al-Tawba
  const plaque = [['west', -3.6, 1.85, 0.62, 0.86, 0x67795a], ['west', -2.16, 1.95, 0.62, 0.62, 0x15181a], ['west', -0.5, 2.05, 1.12, 0.86, 0x76844e], ['west', 0.95, 1.95, 0.36, 0.78, 0x5c6a4a], ['west', 2.05, 1.95, 0.6, 0.6, 0x4d5640], ['west', 3.5, 1.95, 0.32, 0.9, 0x55664f],
    ['east', 1.62, 1.85, 0.36, 1.12, 0x51695c], ['east', 0.1, 1.95, 0.74, 1.05, 0x9a8a68], ['east', -1.45, 1.95, 0.46, 0.62, 0x4d5644], ['boxSouth', 2.2, 1.75, 0.7, 1.45, 0xa6b8a6]];
  for (const [w, x, y, pw, ph, tint] of plaque) {
    const mt = plain(pw, ph, tint, M); const p = new Mesh(new PlaneGeometry(pw, ph), mt); p.applyMatrix4(W[w].m.clone().multiply(mat(x, y, 0.012))); G.add(p);
    put('slab', box(pw + 0.03, ph + 0.03, 0.01, x, y, 0.004), W[w]);
  }
  // the framed embroidery on the west wall's cloth
  { const p = new Mesh(new PlaneGeometry(1.35, 0.86), embroideryPiece(M)); p.applyMatrix4(W.west.m.clone().multiply(mat(-0.35, 5.35, 0.07))); G.add(p); }
  // the pierced lozenges of the frieze: pairs, over the door, on the stair box and at the south end of the west wall
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ebe6da'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#17150f'; g.save(); g.translate(32, 32); g.rotate(Math.PI / 4); for (const [a, b] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) g.fillRect(a - 9, b - 9, 18, 18); g.fillStyle = '#ebe6da'; g.fillRect(-7, -7, 14, 14); g.fillStyle = '#17150f'; g.fillRect(-4, -4, 8, 8); g.restore();
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; const lz = inner(new MeshStandardMaterial({ map: t, roughness: 0.4 }), M), list = [], y = (R.band1[1] + R.band2[0]) / 2;
    const at = (w, x) => { const g2 = new PlaneGeometry(0.19, 0.19).translate(x, y, 0.004); g2.applyMatrix4(W[w].m); list.push(g2); };
    for (let i = 0; i < 6; i++) at('boxSouth', 1.9 + i * 0.36); for (const x of [-4.4, -3.75, -3.4, -2.75, -2.4, -1.75, -1.4]) at('west', x); for (const x of [2.1, 2.4, 3.05, 3.35, 4.0, 4.3]) at('east', x);
    G.add(new Mesh(merge(list), lz)); }
  for (const [k, l] of Object.entries(L)) if (l.length) { const o = new Mesh(merge(l), m[k]); o.name = k; G.add(o); }
  return G;
}

// a plaque with a cut border and empty field
function plain(w, h, tint, M) {
  const S = 256, c = document.createElement('canvas'); c.width = Math.round(S * w); c.height = Math.round(S * h); const g = c.getContext('2d'), W = c.width, H = c.height, hex = '#' + tint.toString(16).padStart(6, '0');
  g.fillStyle = hex; g.fillRect(0, 0, W, H); const f = (n) => ((Math.sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
  for (let i = 0; i < W * H / 14; i++) { g.fillStyle = f(i) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'; g.fillRect(f(i + 0.3) * W, f(i + 0.7) * H, 2 + f(i + 0.1) * 5, 1.5); }
  g.strokeStyle = 'rgba(20,18,10,0.55)'; g.lineWidth = 2; g.strokeRect(9, 9, W - 18, H - 18); g.strokeStyle = 'rgba(255,250,220,0.35)'; g.strokeRect(11, 11, W - 18, H - 18);
  g.strokeStyle = g.fillStyle = 'rgba(20,18,10,0.4)'; vine(g, 14, 14, W - 28, 16, { seed: 3, lw: 0.1 }); vine(g, 14, H - 30, W - 28, 16, { seed: 4, lw: 0.1 }); g.lineWidth = 1.5; g.strokeRect(14, 34, W - 28, H - 68);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return inner(new MeshStandardMaterial({ map: t, roughness: 0.3 }), M);
}
function embroideryPiece(M) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 408; const g = c.getContext('2d'); g.fillStyle = '#7d1420'; g.fillRect(0, 0, 640, 408); g.fillStyle = '#15120c'; g.fillRect(34, 34, 572, 340); g.fillStyle = g.strokeStyle = GOLD; g.lineWidth = 4; g.strokeRect(42, 42, 556, 324); g.strokeRect(20, 20, 600, 368);
  vine(g, 50, 48, 540, 60, { seed: 8, lw: 0.09 }); vine(g, 50, 300, 540, 60, { seed: 9, lw: 0.09 }); vine(g, 130, 116, 380, 176, { seed: 10, rows: 3, lw: 0.09 }); for (const x of [92, 548]) rosette(g, x, 204, 38, 10);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return inner(new MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.2 }), M);
}
