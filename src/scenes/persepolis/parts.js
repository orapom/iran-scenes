// Persepolis: the carved stone pieces as geometry, in metres. Column parts (bell base, fluted shaft, the composite
// capital with its palm bells and vertical double volutes, the double-bull protome), the lamassu piers of the Gate of
// All Nations, doorway frames with Egyptian-style cornices, stepped merlons. Organic pieces are roughened with noise
// so they read as weathered stone rather than clean primitives.
import {
  BufferGeometry, Float32BufferAttribute, BoxGeometry, SphereGeometry, CylinderGeometry, ConeGeometry,
  Matrix4, Quaternion, Vector3, Euler,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tnoise } from './ptex.js';
import * as sd from './sdf.js';
const { noise3 } = sd;

const V = (x, y, z) => new Vector3(x, y, z);

// keep only position/normal/uv so everything merges
export function clean(g) {
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.index) { const n = g.attributes.position.count, idx = []; for (let i = 0; i < n; i++) idx.push(i); g.setIndex(idx); }
  g.clearGroups(); return g;
}
export function merge(list) { return mergeGeometries(list.map(clean), false); }
export function place(g, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
  g.applyMatrix4(new Matrix4().compose(V(...p), new Quaternion().setFromEuler(new Euler(...r)), V(...s))); return g;
}
export const box = (w, h, d, p, r) => place(new BoxGeometry(w, h, d), { p, r });
export const ellip = (c, rad, r = [0, 0, 0], ws = 22, hs = 14) => place(new SphereGeometry(1, ws, hs), { p: c, r, s: rad });
// a box with rounded edges (radius r), finely divided so it can be eroded
export function rbox(x0, x1, y0, y1, z0, z1, r = 0.2, seg = 6, rot = null) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0, g = new BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal;
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, c = new Vector3(), q = new Vector3();
  for (let i = 0; i < p.count; i++) {
    q.set(p.getX(i), p.getY(i), p.getZ(i));
    c.set(Math.max(-hx, Math.min(hx, q.x)), Math.max(-hy, Math.min(hy, q.y)), Math.max(-hz, Math.min(hz, q.z)));
    q.sub(c); const l = q.length() || 1; q.multiplyScalar(r / l);
    p.setXYZ(i, c.x + q.x, c.y + q.y, c.z + q.z); n.setXYZ(i, q.x / r, q.y / r, q.z / r);
  }
  if (rot) g.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(...rot)));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
}
// a cylinder (or cone) from a to b
export function cyl(a, b, r0, r1, seg = 14) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length();
  const g = new CylinderGeometry(r1, r0, L, seg, 1, false);
  const q = new Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  g.applyMatrix4(new Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, V(1, 1, 1)));
  return g;
}
// box mapping: uv from the position on the face plane, `m` metres per texture repeat
export function boxMap(g, m = 1, off = [0, 0]) {
  const p = g.attributes.position, n = g.attributes.normal, uv = [];
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ay >= ax && ay >= az) uv.push(x / m + off[0], z / m + off[1]);
    else if (ax >= az) uv.push(z / m + off[0], y / m + off[1]);
    else uv.push(x / m + off[0], y / m + off[1]);
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
// weathering: push vertices along their normals by 3D-ish noise
const tcache = {};
export function erode(g, amp, freq, seed = 3) {
  const n = tcache[seed] ||= tnoise(seed), p = g.attributes.position, nm = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * freq, y = p.getY(i) * freq, z = p.getZ(i) * freq;
    const d = (n(x, y) + n(y + 31.7, z) + n(z + 7.3, x + 3.1) - 1.5) * 0.66 + (n(x * 3.1, z * 3.1 + y) - 0.5) * 0.35;
    p.setXYZ(i, p.getX(i) + nm.getX(i) * d * amp, p.getY(i) + nm.getY(i) * d * amp, p.getZ(i) + nm.getZ(i) * d * amp);
  }
  g.computeVertexNormals(); return g;
}

// a surface of revolution: rings [[y, r, v?]], `segs` round; mod(theta, t, r) may reshape each vertex's radius
export function revolve(rings, segs, mod) {
  const pos = [], uv = [], idx = [], y0 = rings[0][0], y1 = rings[rings.length - 1][0];
  rings.forEach(([y, r, vv], k) => {
    const t = (y - y0) / (y1 - y0 || 1);
    for (let j = 0; j <= segs; j++) {
      const th = (j / segs) * Math.PI * 2, rr = mod ? mod(th, t, r, k) : r;
      pos.push(Math.sin(th) * rr, y, Math.cos(th) * rr); uv.push(j / segs, vv ?? t);
    }
  });
  const W = segs + 1;
  for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < segs; j++) {
    const a = k * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ the Apadana column
export const COL = { base: 2.15, shaft: 12.6, cap: 5.8, bull: 2.5, r0: 0.8, r1: 0.71 };
export const DRUMS = [0.085, 0.18, 0.27, 0.36, 0.445, 0.53, 0.615, 0.70, 0.785, 0.87, 0.94]; // drum joints up the shaft (fractions)

// the bell base on its two-stepped square plinth, with a horizontally fluted torus on top
export function columnBase() {
  const bell = revolve(
    Array.from({ length: 22 }, (_, k) => { const t = k / 21, y = 0.66 + t * 1.2; return [y, t < 0.04 ? 1.24 : 0.83 + 0.38 * Math.pow(1 - t, 2.1), t]; }),
    96, (th, t, r) => r * (1 + (t > 0.06 && t < 0.86 ? 0.035 * Math.pow(Math.abs(Math.sin(th * 12)), 0.6) * (1 - t) : 0) - (Math.abs(t - 0.9) < 0.025 ? 0.02 : 0)));
  const torus = revolve(Array.from({ length: 14 }, (_, k) => { const t = k / 13, y = 1.86 + t * 0.29; return [y, 0.83 + 0.12 * Math.sin(Math.PI * t) - 0.012 * Math.abs(Math.sin(t * Math.PI * 4)), t]; }), 96);
  return merge([boxMap(box(3.1, 0.36, 3.1, [0, 0.18, 0]), 2), boxMap(box(2.62, 0.3, 2.62, [0, 0.51, 0]), 2), bell, torus]);
}

// the shaft: 48 flutes with narrow fillets, a slight taper, shallow grooves at the drum joints. Unit height: scale y.
export function columnShaft(H = COL.shaft) {
  const rings = [];
  const ys = [0, 1]; for (const j of DRUMS) ys.push(j - 0.004, j, j + 0.004); ys.sort((a, b) => a - b);
  for (const t of ys) { const isJ = DRUMS.some((j) => Math.abs(j - t) < 1e-6); rings.push([t * H, (COL.r0 + (COL.r1 - COL.r0) * t) * (isJ ? 0.985 : 1), t]); }
  return revolve(rings, 192, (th, t, r) => {
    const ph = (th / (Math.PI * 2) * 48) % 1;
    const f = ph > 0.07 && ph < 0.93 ? Math.sin(Math.PI * (ph - 0.07) / 0.86) : 0;
    return r * (1 - 0.038 * f);
  });
}

// the composite capital: drooping palm leaves, a neck, an upright palm bell, the block with four pairs of vertical
// double volutes, the abacus. Height COL.cap.
export function columnCapital() {
  const droop = revolve(Array.from({ length: 16 }, (_, k) => { const t = k / 15; return [t * 1.1, 0.72 + 0.36 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.1)), 0.8) * (1 - 0.35 * t), t]; }), 96,
    (th, t, r) => r * (1 + 0.07 * Math.pow(Math.abs(Math.cos(th * 8)), 2) * (1 - t)));
  const neck = revolve([[1.1, 0.68], [1.17, 0.7], [1.25, 0.66]], 64);
  const bell = revolve(Array.from({ length: 14 }, (_, k) => { const t = k / 13; return [1.25 + t * 1.35, 0.66 + 0.55 * Math.pow(t, 1.7), t]; }), 96,
    (th, t, r) => r * (1 + 0.04 * Math.abs(Math.cos(th * 10)) * t));
  const parts = [droop, neck, bell, box(2.5, 0.16, 2.5, [0, 2.68, 0]), box(1.3, 2.8, 1.3, [0, 4.16, 0])];
  columnCapital.parts = parts.slice(0, 4);
  for (let f = 0; f < 4; f++) {
    const a = f * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a), px = Math.cos(a), pz = -Math.sin(a);
    for (const s of [-0.34, 0.34]) {
      const cx = dx * 0.68 + px * s, cz = dz * 0.68 + pz * s;
      parts.push(cyl([cx, 3.05, cz], [cx, 5.25, cz], 0.16, 0.16, 10));
      for (const yy of [3.02, 5.3]) { // the scroll eyes, top and bottom, facing out
        parts.push(cyl([cx - dx * 0.2, yy, cz - dz * 0.2], [cx + dx * 0.16, yy, cz + dz * 0.16], 0.27, 0.27, 16));
      }
    }
  }
  parts.push(box(1.95, 0.26, 1.95, [0, 5.67, 0]));
  return weather(merge(parts), 5);
}
// what weather and earthquakes left of most capitals: the palm leaves and the bell, a broken stub of the block above
export function columnCapitalLow() {
  const full = columnCapital.parts.slice(0, 4).map((g) => g.clone());
  full.push(box(1.2, 0.9, 1.25, [0.05, 3.1, -0.02], [0.05, 0.3, 0.08]));
  return weather(merge(full), 6, 0.09);
}
// soften a crisp carving: every vertex pushed in or out a little by smooth noise, more at the top
function weather(g, seed, amp = 0.05) {
  const n = noise3(seed), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - (n(x * 2.3 + 3, y * 2.3, z * 2.3) * 0.75 + n(x * 7, y * 7, z * 7) * 0.25) * amp * (1 + y * 0.25); p.setXYZ(i, x * k, y, z * k); }
  g.computeVertexNormals(); return g;
}

// the double bull: two kneeling forequarters back to back along x, the saddle between their necks for the beam.
// Sculpted as one smooth field: deep chests with rows of stylised curls, dewlaps, folded forelegs with hooves, heads
// with brows, ears, eyes and forward-curving horns. Symmetric in x (the two bulls) and in z (left and right).
export function bulls() {
  const n = noise3(9);
  const saddle = sd.rbox([0, 0.6, 0], [0.95, 0.6, 0.58], 0.1);
  const body = sd.ellipsoid([1.25, 0.95, 0], [0.8, 0.85, 0.62]), chest = sd.ellipsoid([1.75, 0.95, 0], [0.5, 0.8, 0.58]);
  const neck = sd.cone([1.4, 1.35, 0], [2.02, 1.8, 0], 0.62, 0.46), dew = sd.ellipsoid([1.98, 1.12, 0], [0.34, 0.6, 0.3]);
  const collar = sd.cone([1.72, 1.2, 0], [1.98, 1.96, 0], 0.66, 0.5);
  const skull = sd.ellipsoid([2.2, 1.9, 0], [0.44, 0.38, 0.38]), face = sd.cone([2.25, 1.86, 0], [2.8, 1.46, 0], 0.33, 0.22);
  const muzzle = sd.ellipsoid([2.86, 1.4, 0], [0.19, 0.24, 0.26]), brow = sd.ellipsoid([2.38, 1.98, 0.2], [0.14, 0.07, 0.12]);
  const ear = sd.cone([2.05, 2.0, 0.32], [2.0, 1.95, 0.78], 0.09, 0.05), eye = sd.ellipsoid([2.42, 1.9, 0.3], [0.09, 0.07, 0.06]);
  const horn = sd.chain([[[2.12, 2.16, 0.22], 0.1], [[2.2, 2.34, 0.42], 0.085], [[2.4, 2.5, 0.52], 0.07], [[2.66, 2.55, 0.46], 0.05], [[2.84, 2.66, 0.34], 0.03]]);
  const leg = sd.chain([[[1.5, 0.82, 0.36], 0.27], [[1.66, 0.26, 0.4], 0.2], [[2.18, 0.2, 0.38], 0.15]]);
  const hoof = sd.ellipsoid([2.3, 0.2, 0.38], [0.16, 0.17, 0.16]);
  const nost = sd.ellipsoid([3.02, 1.38, 0.12], [0.05, 0.05, 0.05]);
  const f = (x0, y, z0) => {
    const x = Math.abs(x0), z = Math.abs(z0);
    let d = saddle(x, y, z0);
    let b = sd.smin(body(x, y, z0), chest(x, y, z0), 0.2);
    b = sd.smin(b, neck(x, y, z0), 0.2);
    // the chest, the dewlap and the collar carry rows of tight round curls; the rest of the beast is smooth
    let dw = sd.smin(dew(x, y, z0), collar(x, y, z0), 0.1);
    if (dw < 0.08 && x > 1.75) dw -= 0.026 * Math.max(0, Math.cos(y * 34) * Math.cos(z0 * 34 + (Math.floor(y * 34 / Math.PI) & 1) * Math.PI));
    b = sd.smin(b, dw, 0.12);
    let hd = sd.smin(skull(x, y, z0), face(x, y, z0), 0.12); hd = sd.smin(hd, muzzle(x, y, z0), 0.08);
    hd = sd.smin(hd, brow(x, y, z), 0.04); hd = sd.smin(hd, eye(x, y, z), 0.02); hd = sd.smax(hd, -nost(x, y, z), 0.02);
    hd = sd.smin(hd, ear(x, y, z), 0.05); hd = sd.smin(hd, horn(x, y, z), 0.04);
    b = sd.smin(b, hd, 0.12);
    b = sd.smin(b, sd.smin(leg(x, y, z), hoof(x, y, z), 0.05), 0.1);
    d = sd.smin(d, b, 0.12);
    return d + (n(x0 * 9, y * 9, z0 * 9) - 0.5) * 0.012 + (n(x0 * 2.5 + 7, y * 2.5, z0 * 2.5) - 0.5) * 0.02;
  };
  return boxMap(sd.mesh(f, [-3.1, -0.06, -0.86, 3.1, 2.82, 0.86], 0.05), 1.6);
}

// a human-headed winged bull of the Gate, in pier coordinates: the pier is x∈[0,2.2], z∈[-3.4,3]; its inner face (x=0)
// looks into the passage (x<0), its outer end (z=3) out of the gate. B: the top of the plinth. As at the real gate the
// beast is carved out of the pier itself: the forequarters stand free at the pier's end (chest, the two forelegs, the
// long squared beard in rows of curls, the human head under a tall crown ringed with horns and topped with a band of
// feathers), the body runs back along the inner face in high relief, a hind leg and the tail at the back. The face
// itself is long broken away.
const beastCache = {};
export function lamassu(B = 1.5, kind = 'man') {
  const seed = 1, n = noise3(seed + 20), X = 1.1;
  // ---------------------------------------------------------------- the body, meshed at 5 cm
  const torso = sd.ellipsoid([-0.02, B + 2.85, -0.5], [0.5, 1.22, 2.9]), haunch = sd.ellipsoid([-0.02, B + 2.85, -2.4], [0.5, 1.2, 1.0]);
  const fore = sd.ellipsoid([X, B + 3.2, 2.55], [1.08, 1.0, 1.0]), chest = sd.ellipsoid([X, B + 3.1, 3.25], [0.84, 0.82, 0.55]);
  // the forelegs: a broad forearm, the knee, a lean cannon with its tendon behind, the fetlock, a cloven hoof
  const legs = [0.5, 1.7].map((xl) => sd.chain([[[xl, B + 2.5, 3.1], 0.44], [[xl, B + 1.32, 3.3], 0.3], [[xl, B + 0.62, 3.36], 0.22], [[xl, B + 0.4, 3.4], 0.24]]));
  const knees = [0.5, 1.7].map((xl) => sd.ellipsoid([xl, B + 1.3, 3.34], [0.3, 0.22, 0.32]));
  const tend = [0.5, 1.7].map((xl) => sd.cone([xl, B + 1.2, 3.12], [xl, B + 0.5, 3.18], 0.11, 0.1));
  const fets = [0.5, 1.7].map((xl) => sd.ellipsoid([xl, B + 0.42, 3.4], [0.27, 0.17, 0.27]));
  const hooves = [0.5, 1.7].map((xl) => sd.cone([xl, B + 0.3, 3.44], [xl, B + 0.02, 3.52], 0.25, 0.32));
  const hind = sd.chain([[[-0.15, B + 2.3, -2.5], 0.55], [[-0.32, B + 1.25, -2.8], 0.3], [[-0.34, B + 0.55, -2.66], 0.22], [[-0.34, B + 0.2, -2.55], 0.27]]);
  const sideLeg = sd.chain([[[-0.15, B + 2.0, 1.9], 0.45], [[-0.3, B + 1.1, 2.15], 0.28], [[-0.3, B + 0.5, 2.2], 0.22], [[-0.3, B + 0.2, 2.25], 0.27]]);
  const neck = sd.cone([X, B + 3.45, 2.95], [X, B + 4.3, 3.3], 0.88, 0.6);
  const tail = sd.chain([[[-0.45, B + 3.3, -3.25], 0.12], [[-0.55, B + 1.8, -3.4], 0.09], [[-0.55, B + 1.0, -3.36], 0.16]]);
  const curls = (x, y, z, f, a) => a * Math.max(0, Math.cos(y * f) * Math.cos((x + z) * f + (Math.floor(y * f / Math.PI) & 1) * Math.PI));
  const panel = sd.rbox([X, B + 3.3, 3.76], [0.45, 0.8, 0.1], 0.05); // the square panel of curls on the chest
  // the beast is as thick as the pier: its flank, hind leg and tail show in relief on both of the pier's long faces
  const fb = (x0, y, z) => {
    const x = z < 2.3 ? X - Math.abs(x0 - X) : x0;
    let b = sd.smin(torso(x, y, z), haunch(x, y, z), 0.4);
    b = sd.smin(b, sd.smin(fore(x0, y, z), chest(x0, y, z), 0.35), 0.45);
    for (let k = 0; k < 2; k++) {
      let l = sd.smin(sd.smin(legs[k](x, y, z), knees[k](x, y, z), 0.14), tend[k](x, y, z), 0.08);
      l = sd.smin(l, fets[k](x, y, z), 0.08);
      let h = sd.smax(hooves[k](x, y, z), B - y, 0.02);
      h = sd.smax(h, -(Math.abs(x - [0.5, 1.7][k]) - 0.015 + (3.62 - z) * 0.08), 0.01); // the cleft of the hoof
      b = sd.smin(b, sd.smin(l, h, 0.05), 0.16);
    }
    b = sd.smin(b, hind(x, y, z), 0.22); b = sd.smin(b, sideLeg(x, y, z), 0.2);
    b = sd.smin(b, tail(x, y, z), 0.08);
    b = sd.smin(b, neck(x, y, z), 0.3);
    // the belly fringe and the flank in rows of small locks, as carved
    if (b < 0.08 && y < B + 2.25 && y > B + 1.55 && z < 2.6) b -= curls(x, y, z, 24, 0.03);
    else if (b < 0.08 && x < 0.3 && y < B + 2.7 && y > B + 2.25 && z < 2.0) b -= curls(x, y, z, 26, 0.016);
    // the chest between and above the forelegs in rows of tight curls
    { let pn = panel(x0, y, z); if (pn < 0.06) { const c = 0.15, oy = Math.floor(y / c), ox = (x0 + (oy & 1) * c * 0.5) / c, du = (ox - Math.floor(ox) - 0.5), dv = (y / c - oy - 0.5), rr = Math.hypot(du, dv) / 0.48; if (rr < 1) pn -= 0.04 * (1 - rr * rr); } b = sd.smin(b, pn, 0.05); }
    // bands round the knees
    if (z > 2.9 && Math.abs(y - B - 1.3) < 0.2 && b < 0.05) b -= 0.02 * Math.abs(Math.sin((y - B - 1.1) * 31.4));
    // weathering: the skin of the stone pitted, and spalled away in patches
    const sp = n(x0 * 2.6 + 11, y * 2.6, z * 2.6);
    return b + (n(x0 * 4.5, y * 4.5, z * 4.5) - 0.5) * 0.03 + (n(x0 * 1.8 + 3, y * 1.8, z * 1.8) - 0.5) * 0.03 + Math.max(0, sp - 0.68) * 0.16;
  };
  const body = beastCache.body || (beastCache.body = sd.mesh(fb, [-1.05, B - 0.05, -3.75, 3.25, B + 4.2, 4.35], 0.066));

  // ---------------------------------------------------------------- the head, beard and crown, meshed at 2.5 cm
  const head = sd.ellipsoid([X, B + 4.85, 3.45], [0.46, 0.56, 0.5]);
  const brows = [-1, 1].map((sx) => sd.cone([X + sx * 0.05, B + 5.02, 3.93], [X + sx * 0.3, B + 4.98, 3.84], 0.05, 0.035));
  const eyes = [-1, 1].map((sx) => sd.ellipsoid([X + sx * 0.17, B + 4.9, 3.93], [0.095, 0.042, 0.04]));
  const sockets = [-1, 1].map((sx) => sd.ellipsoid([X + sx * 0.17, B + 4.9, 3.97], [0.13, 0.07, 0.05]));
  const nose = sd.cone([X, B + 4.98, 3.95], [X, B + 4.74, 4.05], 0.05, 0.08);
  const mous = [-1, 1].map((sx) => sd.chain([[[X, B + 4.64, 4.0], 0.055], [[X + sx * 0.2, B + 4.62, 3.97], 0.05], [[X + sx * 0.33, B + 4.66, 3.9], 0.04], [[X + sx * 0.37, B + 4.74, 3.86], 0.03]]));
  const lip = sd.ellipsoid([X, B + 4.55, 3.98], [0.12, 0.04, 0.05]);
  const BT = B + 4.52, BB = B + 2.7, beard = sd.rbox([X, (BT + BB) / 2, 3.84], [0.42, (BT - BB) / 2, 0.18], 0.07);
  const hair = sd.ellipsoid([X, B + 4.45, 3.0], [0.8, 0.62, 0.55]);
  const rolls = [-1, 1].map((sx) => sd.cone([X + sx * 0.72, B + 3.95, 3.25], [X + sx * 0.52, B + 3.92, 3.6], 0.13, 0.12));
  const ears = [-1, 1].map((sx) => sd.ellipsoid([X + sx * 0.49, B + 4.84, 3.34], [0.08, 0.21, 0.14]));
  const rings = [-1, 1].map((sx) => sd.ellipsoid([X + sx * 0.5, B + 4.55, 3.36], [0.05, 0.07, 0.07]));
  const crown = sd.cylY([X, 0, 3.42], 0.5, B + 5.1, B + 5.86, 0.04), rim = sd.cylY([X, 0, 3.42], 0.58, B + 5.84, B + 6.08, 0.04), cbase = sd.cylY([X, 0, 3.42], 0.55, B + 5.05, B + 5.2, 0.03);
  // a snail curl: a round boss with a spiral groove, in a cell of size c centred at (cu, cv)
  const snail = (du, dv, c) => { const rr = Math.hypot(du, dv) / (c * 0.48); if (rr > 1) return 0; return (1 - rr * rr) * 0.8 + 0.2 * Math.max(0, Math.sin(Math.atan2(dv, du) + rr * 9)) * (1 - rr); };
  const fh = (x, y, z) => {
    let hd = sd.smin(head(x, y, z), neck(x, y, z), 0.25);
    hd = sd.smax(hd, z - 3.97, 0.06);                               // the face is a broad flat plane
    hd = sd.smax(hd, -sockets[0](x, y, z), 0.02); hd = sd.smax(hd, -sockets[1](x, y, z), 0.02);
    for (let k = 0; k < 2; k++) { hd = sd.smin(hd, eyes[k](x, y, z), 0.015); hd = sd.smin(hd, brows[k](x, y, z), 0.03); }
    // the nose and the fore part of the face are broken away, the break rough
    let ns = nose(x, y, z); ns = sd.smax(ns, -(4.0 + (n(x * 14, y * 14, z * 14) - 0.5) * 0.05 - z), 0.01); hd = sd.smin(hd, ns, 0.03);
    // mustache: twisted strands, curled up at the ends
    for (let k = 0; k < 2; k++) { let m = mous[k](x, y, z); if (m < 0.02) m -= 0.008 * Math.abs(Math.sin((x - X) * 90 + y * 40)); hd = sd.smin(hd, m, 0.02); }
    hd = sd.smin(hd, lip(x, y, z), 0.02);
    // ears with earrings
    for (let k = 0; k < 2; k++) { hd = sd.smin(hd, ears[k](x, y, z), 0.03); hd = sd.smin(hd, rings[k](x, y, z), 0.01); }
    // the hair: snail curls in rows, behind the ears, ending in a roll of big curls on each shoulder
    let hr = hair(x, y, z);
    if (hr < 0.06) { const c = 0.11, oy = Math.floor(y / c), ox = (x + z + (oy & 1) * c * 0.5) / c; hr -= 0.055 * snail((ox - Math.floor(ox) - 0.5) * c, (y / c - oy - 0.5) * c, c); }
    for (let k = 0; k < 2; k++) { let r = rolls[k](x, y, z); if (r < 0.04) { const t = (z - 3.25) / 0.09; r -= 0.04 * Math.max(0, Math.cos((t - Math.floor(t)) * Math.PI * 2)); } hr = sd.smin(hr, r, 0.03); }
    hd = sd.smin(hd, hr, 0.06);
    // the beard: six tiers, snail curls and wavy strands by turns, each tier a little proud of the one below
    let bd = beard(x, y, z);
    if (bd < 0.06 && y > BB && y < BT) {
      const tq = (BT - y) / ((BT - BB) / 7), ti = Math.floor(tq), tf = tq - ti;
      if (ti % 2 === 0) { const c = 0.105, cx = (x - X) / c + 0.5 * (ti & 2 ? 1 : 0); bd -= 0.06 * snail((cx - Math.floor(cx) - 0.5) * c, (tf - 0.5) * (BT - BB) / 7, c * 1.25) - 0.01; }
      else bd -= 0.026 * Math.pow(Math.abs(Math.sin((x - X) * 60 + Math.sin(y * 30) * 0.8)), 0.7);
      bd += 0.02 * Math.max(0, 1 - Math.min(tf, 1 - tf) / 0.08) + ti * 0.004;   // the grooves between the tiers
    }
    hd = sd.smin(hd, bd, 0.05);
    // the crown: a band of rosettes at its foot, three pairs of horns wrapping round to the front, upright feathers on top
    let c = sd.smin(sd.smin(crown(x, y, z), rim(x, y, z), 0.03), cbase(x, y, z), 0.02);
    if (c < 0.08) {
      const a = Math.atan2(z - 3.42, x - X);
      if (y < B + 5.22) c -= 0.025 * Math.max(0, Math.cos(a * 16)) * Math.max(0, Math.cos((y - B - 5.12) * 30));
      for (const yh of [B + 5.34, B + 5.52, B + 5.7]) { const t = Math.abs(y - yh - 0.07 * Math.sin(a)) / 0.05; c -= 0.055 * Math.max(0, 1 - t * t); }
      if (y > B + 5.86) c -= 0.04 * Math.pow(Math.abs(Math.cos(a * 18)), 0.6) * Math.min(1, (y - B - 5.86) / 0.05);
    }
    hd = sd.smin(hd, c, 0.03);
    return hd - 0.008 + (n(x * 11, y * 11, z * 11) - 0.5) * 0.012 + (n(x * 2.2 + 5, y * 2.2, z * 2.2) - 0.5) * 0.02;
  };
  // the bulls of the west door: the heads long broken away to a stump with a rough face, the dewlap below still in
  // its rows of tight curls
  const stump = sd.ellipsoid([X, B + 4.6, 3.2], [0.58, 0.52, 0.62]);
  const fbull = (x, y, z) => {
    let hd = sd.smin(stump(x, y, z), neck(x, y, z), 0.3);
    hd = sd.smax(hd, z - 3.6 - (n(x * 2.2, y * 2.2, 1.7) - 0.5) * 0.35, 0.1);   // broken off, the break rough
    return hd - 0.008 + (n(x * 11, y * 11, z * 11) - 0.5) * 0.03 + (n(x * 2.2 + 5, y * 2.2, z * 2.2) - 0.5) * 0.12;
  };
  const hm = beastCache[kind] || (beastCache[kind] = kind === 'man' ? sd.mesh(fh, [X - 0.86, B + 2.6, 2.3, X + 0.86, B + 6.15, 4.3], 0.031) : sd.mesh(fbull, [X - 0.9, B + 3.3, 2.3, X + 0.9, B + 5.4, 4.2], 0.045));
  return boxMap(mergeGeometries([body.clone(), hm.clone()].map((g) => { g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }), false), 2.5);
}

// the wing, in relief on the pier's inner face: from the shoulder it sweeps back and up toward the top of the pier, its
// tip turned up; small scale-like coverts along the top, then long primaries lying along the wing in rows.
export function lamassuWing(B = 1.5, seed = 1) {
  const n = noise3(seed + 30);
  const f = (x, y, z) => {
    const t = Math.min(1, Math.max(0, (1.75 - z) / 4.75));
    const yLo = B + 3.55 + 3.4 * Math.pow(t, 1.7), yUp = B + 5.0 + 3.1 * Math.pow(t, 0.75) + 0.4 * Math.sin(Math.PI * t);
    const dz = Math.max(z - 1.75 - 0.25 * (yUp - y) / 2, -3.0 - z), dy = Math.max(yLo - y, y - yUp);
    let d = Math.max(Math.max(dz, dy), Math.abs(x + 0.09) - 0.11);
    if (d < 0.08) {
      const q = (y - yLo) / Math.max(0.3, yUp - yLo), along = (1.75 - z) / 4.75;
      if (q > 0.58) { // coverts: overlapping rounded scales in staggered rows
        const row = Math.floor(q * 16), fq = q * 16 - row, cz = (z + (row & 1) * 0.09) / 0.18, fz = cz - Math.floor(cz) - 0.5;
        const rr = Math.hypot(fz * 1.2, (fq - 0.3) * 1.1); d -= 0.05 * Math.max(0, 1 - rr * rr * 2.4) - 0.012;
      } else {        // primaries: long feathers lying along the wing, each with its rib, their tips scalloped and staggered
        const band = Math.floor(q * 5), fq = q * 5 - band, tip = 0.15 + band * 0.09 + 0.04 * Math.sin(band * 2.3);
        const prof = Math.sin(Math.PI * fq), rib = Math.max(0, 1 - Math.abs(fq - 0.5) / 0.06);
        d -= 0.055 * Math.pow(prof, 0.6) - 0.035 + rib * 0.01;
        const sub = Math.abs(Math.sin((z * 3.2 + q * 6) * Math.PI)); d += 0.012 * Math.pow(1 - sub, 4); // the vanes split into blades
        if (along < tip) d += (tip - along) * 0.6 * (1 - Math.pow(prof, 2)); // rounded tips at the shoulder end
      }
      d += (n(x * 6, y * 6, z * 6) - 0.5) * 0.02;
    }
    return d;
  };
  return boxMap(sd.mesh(f, [-0.3, B + 3.3, -3.15, 0.08, B + 8.75, 2.2], 0.05), 2.5);
}

// ------------------------------------------------------------------ dressed blocks
// merge keeping a per-vertex colour (each block its own tone)
export function mergeC(list) {
  return mergeGeometries(list.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); g.clearGroups(); return g; }), false);
}
// one block of the masonry, its arrises worn round, one to three corners broken away, the faces pitted; tone [r,g,b]
export function stoneBlock(x0, x1, y0, y1, z0, z1, r, tone, chips = 1, wear = 0.02) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0, seg = Math.max(3, Math.min(8, Math.round(Math.max(w, h, d) / 0.4)));
  const rad = Math.min(0.025 + r() * 0.035, w / 3, h / 3, d / 3);
  const g = rbox(x0, x1, y0, y1, z0, z1, rad, seg), p = g.attributes.position;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
  for (let k = 0; k < chips; k++) { // a broken corner: the stone spalled back toward the block's heart
    const qx = r() < 0.5 ? x0 : x1, qy = r() < 0.5 ? y0 : y1, qz = r() < 0.5 ? z0 : z1, rc = 0.1 + Math.pow(r(), 2) * Math.min(0.6, Math.min(w, h, d) * 0.5);
    for (let i = 0; i < p.count; i++) {
      const dx = p.getX(i) - qx, dy = p.getY(i) - qy, dz = p.getZ(i) - qz, dd = Math.hypot(dx, dy, dz);
      if (dd >= rc) continue;
      const vx = cx - p.getX(i), vy = cy - p.getY(i), vz = cz - p.getZ(i), vl = Math.hypot(vx, vy, vz), f = (rc - dd) * 0.6 / vl;
      p.setXYZ(i, p.getX(i) + vx * f, p.getY(i) + vy * f, p.getZ(i) + vz * f);
    }
  }
  erode(g, wear, 2.6, 300 + Math.floor(r() * 6));
  const c = []; for (let i = 0; i < p.count; i++) c.push(tone[0], tone[1], tone[2]);
  g.setAttribute('color', new Float32BufferAttribute(c, 3));
  return g;
}
const blockTone = (r, base = 1) => {
  const t = base * (0.92 + r() * 0.14), q = r();
  return q < 0.2 ? [t * 1.04, t * 1.0, t * 0.94] : q < 0.4 ? [t * 0.95, t * 0.96, t * 0.97] : [t, t, t];
};

// ------------------------------------------------------------------ the Gate of All Nations: one pier with its bull-man
// Pier footprint x∈[0,2.2], z∈[-3.4,3]; the inner face (x=0) looks into the passage, the outer end (z=+3) out of the gate.
// Built as the real one is, of huge dressed blocks in courses of uneven height (some a block thick, some two), worn,
// chipped at the corners, a few sunk back or lost from the face; the bull-man is carved out of its outer end. It
// stands on a plinth of large worn slabs of the same stone. Returns { stone, plinth, body, wing } (stone and plinth
// carry vertex colours).
const lamassuG = {}; let wingG = null;
export function gatePier(seed = 1, kind = 'man') {
  const r = rngP(seed * 977 + 13), S = [], B = 1.5, top0 = 9.3 + (seed % 2) * 0.9, gap = 0.012;
  const Z0 = -3.4, Z1 = 3.0;
  let y = B;
  while (y < top0 - 0.3) {
    const hc = Math.min(top0 - y, 1.0 + r() * 0.9);
    // cut the course into blocks along z (2 to 3.5 m long); one block across the 2.2 m thickness, sometimes two
    let z = Z0; const two = r() < 0.2, xs = two ? [0, 0.9 + r() * 0.4, 2.2] : [0, 2.2];
    while (z < Z1 - 0.05) {
      let L = 2.2 + r() * 2.4; if (Z1 - (z + L) < 1.2) L = Z1 - z;
      for (let k = 0; k < xs.length - 1; k++) {
        const lost = r() < 0.05, inset = lost ? 0.1 + r() * 0.2 : r() < 0.15 ? 0.015 + r() * 0.04 : 0; // a block sunk back or spalled off the face
        S.push(stoneBlock(xs[k] + gap + (k === 0 ? inset : 0), xs[k + 1] - gap - (k === xs.length - 2 ? inset * 0.3 : 0), y + 0.002, y + hc - 0.002, z + gap, z + L - gap, r, blockTone(r), Math.floor(r() * 2.6), 0.02));
      }
      z += L;
    }
    y += hc;
  }
  // broken top: the upper courses, a block missing here and there, the rest slightly shifted by earthquakes
  const top = seed === 1
    ? [[2.2, 1.05, 2.7, 1.1, 0, -2.0], [2.15, 1.05, 2.1, 1.08, 0, 0.45], [1.3, 1.05, 1.5, 0.7, 0, 2.3], [2.2, 0.95, 2.5, 1.1, 1.0, -2.1], [1.4, 0.95, 1.6, 1.4, 1.0, 0.0], [1.5, 0.8, 1.6, 1.05, 1.9, -2.5]]
    : [[2.2, 1.05, 3.2, 1.1, 0, -1.8], [2.2, 1.05, 1.6, 1.12, 0, 0.7], [2.2, 0.95, 2.2, 1.1, 1.0, -2.3], [1.2, 0.95, 1.5, 0.65, 1.0, -0.3], [2.0, 0.7, 1.4, 1.1, 1.85, -2.6]];
  for (const [w, h, d, x, yy, z] of top) {
    const dx = Math.sin(x * 7 + yy) * 0.04;
    S.push(stoneBlock(x - w / 2 + dx, x + w / 2 + dx, top0 + yy + 0.01, top0 + yy + h - 0.02, z - d / 2 + 0.02, z + d / 2 - 0.02, r, blockTone(r), 3 + Math.floor(r() * 2), 0.06));
  }
  // the plinth: two courses of big slabs, rounder with wear, a little paler where feet have polished them
  const P = [];
  for (const [y0, y1] of [[0, 0.7], [0.7, B]]) {
    let z = -3.9;
    while (z < 4.4 - 0.05) {
      let L = 1.6 + r() * 1.6; if (4.4 - (z + L) < 0.8) L = 4.4 - z;
      P.push(stoneBlock(-1.0 + gap, 2.4 - gap, y0 + gap, y1 - gap, z + gap, z + L - gap, r, blockTone(r, 1.04), 1 + Math.floor(r() * 3), 0.025));
      z += L;
    }
  }
  if (!lamassuG[kind]) lamassuG[kind] = lamassu(B, kind);
  let wing = null;
  if (kind === 'man') { // the wing on both long faces of the pier
    if (!wingG) { const a = lamassuWing(B), b = a.clone(), bp = b.attributes.position, ix = b.index; for (let i = 0; i < bp.count; i++) bp.setX(i, 2.2 - bp.getX(i)); for (let i = 0; i < ix.count; i += 3) { const t = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, t); } b.computeVertexNormals(); wingG = merge([a, b]); }
    wing = wingG.clone();
  }
  return { stone: boxMap(mergeC(S), 6, [seed * 0.37, 0]), plinth: boxMap(mergeC(P), 6, [0.5, 0.2]), body: lamassuG[kind].clone(), wing };
}
// a small seeded random, so each pier gets its own blocks
function rngP(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// a doorway: two jambs and (if whole) a lintel with a cavetto cornice. Opening w wide, h high; jambs t thick, d deep.
export function doorway({ w = 2.5, h = 5.6, t = 1.1, d = 2.0, lintel = true, broken = 0 } = {}) {
  const J = [], C = [];
  const hl = h - broken * 0.8;
  J.push(box(t, h, d, [-(w + t) / 2, h / 2, 0]), box(t, hl, d, [(w + t) / 2, hl / 2, 0]));
  if (lintel) {
    C.push(box(w + 2 * t, 0.9, d, [0, h + 0.45, 0]));
    C.push(box(w + 2 * t + 0.25, 0.18, d + 0.25, [0, h + 1.0, 0]));     // the roll
    C.push(box(w + 2 * t + 0.6, 0.22, d + 0.6, [0, h + 1.2, 0]));      // the gorge, flaring
    C.push(box(w + 2 * t + 0.9, 0.16, d + 0.9, [0, h + 1.38, 0]));
  }
  return { jambs: merge(J), cornice: C.length ? boxMap(merge(C), 2) : null };
}

// a stepped merlon (Achaemenid crenellation), centred on x, standing on y=0, facing ±z
export function merlon(w = 0.9, h = 1.0, d = 0.4) {
  const steps = 4, P = [];
  for (let k = 0; k < steps; k++) { const ww = w * (1 - k / steps * 0.8), hh = h / steps; P.push(box(ww, hh, d, [0, hh * (k + 0.5), 0])); }
  return boxMap(merge(P), 1.5);
}
