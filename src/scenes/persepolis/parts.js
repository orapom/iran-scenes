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
export function erode(g, amp, freq, seed = 3) {
  const n = tnoise(seed), p = g.attributes.position, nm = g.attributes.normal;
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
  return merge(parts);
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
  return boxMap(sd.mesh(f, [-3.1, -0.06, -0.86, 3.1, 2.82, 0.86], 0.04), 1.6);
}

// a human-headed winged bull of the Gate, in pier coordinates: the pier is x∈[0,2.2], z∈[-3.4,3]; its inner face (x=0)
// looks into the passage (x<0), its outer end (z=3) out of the gate. B: the top of the plinth. As at the real gate the
// beast is carved out of the pier itself: the forequarters stand free at the pier's end (chest, the two forelegs, the
// long squared beard in rows of curls, the human head under a tall crown ringed with horns and topped with a band of
// feathers), the body runs back along the inner face in high relief, a hind leg and the tail at the back. The face
// itself is long broken away.
export function lamassu(B = 1.5, seed = 1) {
  const n = noise3(seed + 20), X = 1.1;
  const torso = sd.ellipsoid([0.1, B + 2.85, -0.5], [0.92, 1.22, 2.9]), haunch = sd.ellipsoid([0.1, B + 2.85, -2.4], [0.86, 1.2, 1.0]);
  const fore = sd.ellipsoid([X, B + 2.85, 2.55], [1.12, 1.25, 1.05]), chest = sd.ellipsoid([X, B + 2.55, 3.3], [0.9, 1.05, 0.62]);
  const legs = [0.48, 1.72].map((xl) => sd.chain([[[xl, B + 2.05, 3.15], 0.46], [[xl, B + 1.15, 3.32], 0.32], [[xl, B + 0.75, 3.34], 0.28], [[xl, B + 0.3, 3.36], 0.3]]));
  const knees = [0.48, 1.72].map((xl) => sd.ellipsoid([xl, B + 1.0, 3.36], [0.3, 0.2, 0.3]));
  const hooves = [0.48, 1.72].map((xl) => sd.ellipsoid([xl, B + 0.16, 3.5], [0.3, 0.17, 0.4]));
  const hind = sd.chain([[[-0.15, B + 2.3, -2.5], 0.55], [[-0.32, B + 1.25, -2.8], 0.3], [[-0.34, B + 0.55, -2.66], 0.24], [[-0.34, B + 0.2, -2.55], 0.27]]);
  const sideLeg = sd.chain([[[-0.15, B + 2.0, 1.9], 0.45], [[-0.3, B + 1.1, 2.15], 0.28], [[-0.3, B + 0.5, 2.2], 0.24], [[-0.3, B + 0.2, 2.25], 0.27]]);
  const neck = sd.cone([X, B + 3.45, 2.95], [X, B + 4.3, 3.3], 0.88, 0.6);
  const head = sd.ellipsoid([X, B + 4.78, 3.45], [0.46, 0.56, 0.5]);
  const beard = sd.rbox([X, B + 3.98, 3.8], [0.5, 0.78, 0.26], 0.12), mous = sd.ellipsoid([X, B + 4.6, 3.88], [0.4, 0.14, 0.14]);
  const hair = sd.ellipsoid([X, B + 4.35, 2.98], [0.78, 0.55, 0.5]);
  const ears = [X - 0.5, X + 0.5].map((xe) => sd.ellipsoid([xe, B + 4.82, 3.32], [0.1, 0.24, 0.14]));
  const crown = sd.cylY([X, 0, 3.42], 0.5, B + 5.1, B + 6.0, 0.05), rim = sd.cylY([X, 0, 3.42], 0.6, B + 5.86, B + 6.08, 0.05), base = sd.cylY([X, 0, 3.42], 0.55, B + 5.05, B + 5.2, 0.04);
  const tail = sd.chain([[[-0.45, B + 3.3, -3.25], 0.12], [[-0.55, B + 1.8, -3.4], 0.09], [[-0.55, B + 1.0, -3.36], 0.16]]);
  const curls = (x, y, z, f, a) => a * Math.max(0, Math.cos(y * f) * Math.cos((x + z) * f + (Math.floor(y * f / Math.PI) & 1) * Math.PI));
  const f = (x, y, z) => {
    let b = sd.smin(torso(x, y, z), haunch(x, y, z), 0.4);
    b = sd.smin(b, sd.smin(fore(x, y, z), chest(x, y, z), 0.35), 0.45);
    for (let k = 0; k < 2; k++) b = sd.smin(b, sd.smin(sd.smin(legs[k](x, y, z), knees[k](x, y, z), 0.12), hooves[k](x, y, z), 0.06), 0.16);
    b = sd.smin(b, hind(x, y, z), 0.22); b = sd.smin(b, sideLeg(x, y, z), 0.2);
    b = sd.smin(b, tail(x, y, z), 0.08);
    b = sd.smin(b, neck(x, y, z), 0.3);
    // the flank and belly in rows of small locks, as carved
    if (b < 0.08 && x < 0.3 && y < B + 2.6 && y > B + 1.6 && z < 2.0) b -= curls(x, y, z, 26, 0.018);
    let bd = sd.smin(beard(x, y, z), mous(x, y, z), 0.08);
    if (bd < 0.1) bd -= curls(x, y, z, 24, 0.045) + 0.02 * Math.max(0, Math.cos(y * 2 * Math.PI / 0.19));
    let hr = hair(x, y, z); if (hr < 0.1) hr -= curls(x, y, z, 20, 0.04);
    b = sd.smin(b, sd.smin(bd, hr, 0.08), 0.1);
    let hd = sd.smin(head(x, y, z), sd.smin(ears[0](x, y, z), ears[1](x, y, z), 0.01), 0.05);
    if (z > 3.75 && y > B + 4.45) hd = sd.smax(hd, -(n(x * 3, y * 3, z * 3) * 0.22 + 3.86 - z), 0.04); // the broken face
    b = sd.smin(b, hd, 0.1);
    // the crown: a drum ringed with three pairs of horns, a flaring band of upright feathers on top
    let c = sd.smin(sd.smin(crown(x, y, z), rim(x, y, z), 0.04), base(x, y, z), 0.03);
    if (c < 0.1) {
      const a = Math.atan2(z - 3.42, x - X);
      for (const yh of [B + 5.32, B + 5.52, B + 5.72]) c -= 0.05 * Math.max(0, 1 - Math.abs(y - yh - 0.06 * Math.cos(a)) / 0.045); // the horns, curving round to the front
      if (y > B + 5.86) c -= 0.035 * Math.max(0, Math.cos(a * 22));
    }
    b = sd.smin(b, c, 0.04);
    return b + (n(x * 9, y * 9, z * 9) - 0.5) * 0.02 + (n(x * 1.8 + 3, y * 1.8, z * 1.8) - 0.5) * 0.035;
  };
  return boxMap(sd.mesh(f, [-1.05, B - 0.05, -3.75, 2.25, B + 6.15, 4.35], 0.06), 2.5);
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
    if (d < 0.05) {
      const q = (y - yLo) / Math.max(0.3, yUp - yLo);
      if (q > 0.62) d += 0.025 * Math.max(0, Math.cos(z * 30 + Math.floor(q * 14) * 1.6) * Math.cos(q * 14 * Math.PI)); // coverts
      else { const fq = q * 5 - Math.floor(q * 5); d += 0.045 * Math.pow(1 - fq, 3) + 0.012 * Math.max(0, Math.cos(z * 9 + q * 40)); } // primaries
      d += (n(x * 6, y * 6, z * 6) - 0.5) * 0.02;
    }
    return d;
  };
  return boxMap(sd.mesh(f, [-0.3, B + 3.3, -3.15, 0.08, B + 8.75, 2.2], 0.045), 2.5);
}

// ------------------------------------------------------------------ the Gate of All Nations: one pier with its bull-man
// Pier footprint x∈[0,2.2], z∈[-3.4,3]; the inner face (x=0) looks into the passage, the outer end (z=+3) out of the gate.
// Returns { stone, plinth, body, wing } geometries.
let lamassuG = null, wingG = null;
export function gatePier(seed = 1) {
  const S = [], B = 1.5, top0 = 13.4;
  S.push(boxMap(box(2.2, top0, 6.4, [1.1, top0 / 2, -0.2]), 8, [seed * 0.37, 0]));
  // broken top: the upper courses, a block missing here and there, the rest slightly shifted by earthquakes
  const top = seed === 1
    ? [[2.2, 1.05, 2.7, 1.1, 0, -2.0], [2.15, 1.05, 2.1, 1.08, 0, 0.45], [1.3, 1.05, 1.5, 0.7, 0, 2.3], [2.2, 0.95, 2.5, 1.1, 1.0, -2.1], [1.4, 0.95, 1.6, 1.4, 1.0, 0.0], [1.5, 0.8, 1.6, 1.05, 1.9, -2.5]]
    : [[2.2, 1.05, 3.2, 1.1, 0, -1.8], [2.2, 1.05, 1.6, 1.12, 0, 0.7], [2.2, 0.95, 2.2, 1.1, 1.0, -2.3], [1.2, 0.95, 1.5, 0.65, 1.0, -0.3], [2.0, 0.7, 1.4, 1.1, 1.85, -2.6]];
  for (const [w, h, d, x, y, z] of top) S.push(boxMap(box(w, h - 0.02, d - 0.03, [x + (Math.sin(x * 7 + y) * 0.04), top0 + y + h / 2, z], [0, Math.sin(z * 3 + y) * 0.015, 0]), 8, [seed * 0.37, 0]));
  // the plinth the bull stands on: dark grey stone, its edges worn
  const plinth = boxMap(merge([box(3.4, B - 0.25, 8.3, [0.7, (B - 0.25) / 2, 0.25]), box(3.3, 0.25, 8.2, [0.7, B - 0.125, 0.25])]), 4);
  if (!lamassuG) { lamassuG = lamassu(B); wingG = lamassuWing(B); }
  return { stone: merge(S), plinth: clean(plinth), body: lamassuG.clone(), wing: wingG.clone() };
}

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
