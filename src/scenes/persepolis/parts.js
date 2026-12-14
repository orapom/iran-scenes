// Persepolis: the carved stone pieces as geometry, in metres. Column parts (bell base, fluted shaft, the composite
// capital with its palm bells and vertical double volutes, the double-bull protome), the lamassu piers of the Gate of
// All Nations, doorway frames with Egyptian-style cornices, stepped merlons. Organic pieces are roughened with noise
// so they read as weathered stone rather than clean primitives.
import {
  BufferGeometry, Float32BufferAttribute, BoxGeometry, SphereGeometry, CylinderGeometry, ConeGeometry, ExtrudeGeometry, Shape,
  Matrix4, Quaternion, Vector3, Euler,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tnoise } from './ptex.js';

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

// the double bull: two kneeling forequarters back to back along x, the saddle between their necks for the beam
export function bulls() {
  const P = [rbox(-0.85, 0.85, 0, 1.22, -0.62, 0.62, 0.1, 4)];                       // the saddle block between them
  for (const sx of [-1, 1]) {
    const X = (a, b) => sx > 0 ? [a, b] : [-b, -a];
    const rb = (x0, x1, y0, y1, z0, z1, r, seg, rz = 0) => P.push(rbox(...X(x0, x1), y0, y1, z0, z1, r, seg, rz ? [0, 0, -sx * rz] : null));
    rb(0.55, 1.9, 0.12, 1.5, -0.66, 0.66, 0.42, 6);                                    // forequarters
    rb(1.3, 2.2, 0.95, 2.05, -0.5, 0.5, 0.34, 6, 0.38);                                // neck, leaning out
    rb(1.95, 2.8, 1.62, 2.18, -0.31, 0.31, 0.2, 5, 0.22);                              // head
    rb(2.55, 2.98, 1.46, 1.88, -0.26, 0.26, 0.14, 4, 0.3);                             // muzzle
    for (const z of [-1, 1]) {
      P.push(ellip([sx * 2.05, 2.08, z * 0.42], [0.09, 0.06, 0.2], [z * 0.3, 0, 0], 10, 6));                   // ears
      P.push(cyl([sx * 2.08, 2.12, z * 0.2], [sx * 2.2, 2.45, z * 0.3], 0.075, 0.05, 8));                     // horns, curving forward
      P.push(cyl([sx * 2.2, 2.45, z * 0.3], [sx * 2.42, 2.58, z * 0.26], 0.05, 0.02, 8));
      P.push(ellip([sx * 2.35, 1.95, z * 0.29], [0.07, 0.05, 0.04], [0, 0, 0], 8, 6));                         // eyes
      rb(1.3, 1.66, -0.02, 0.62, z > 0 ? 0.18 : -0.52, z > 0 ? 0.52 : -0.18, 0.12, 3);                        // foreleg folded under
      rb(1.45, 2.42, -0.02, 0.27, z > 0 ? 0.2 : -0.5, z > 0 ? 0.5 : -0.2, 0.11, 3);
      rb(2.3, 2.56, -0.02, 0.3, z > 0 ? 0.19 : -0.51, z > 0 ? 0.51 : -0.19, 0.06, 2);                         // hoof
    }
    // the stylised curls: rows of knobs down the front of the neck and the chest
    for (let row = 0; row < 7; row++) for (let k = 0; k < 6; k++) {
      const t = row / 6, y = 0.55 + t * 1.2, x = 1.83 + t * 0.28 + (row > 3 ? 0.06 : 0), z = (k - 2.5) * 0.17 * (1 - t * 0.25);
      P.push(ellip([sx * x, y, z], [0.045, 0.06, 0.06], [0, 0, 0], 6, 4));
    }
  }
  return boxMap(erode(merge(P), 0.012, 3.0, 9), 1.6);
}

// ------------------------------------------------------------------ the Gate of All Nations: one pier with its bull-man
// Pier footprint x∈[0,2.2], z∈[-3,3]; the inner face (x=0) looks into the passage, the outer end (z=+3) out of the gate.
// Returns { stone, wing } geometries (wing: the feathered wing in relief, for its own material).
export function gatePier(seed = 1, human = true) {
  const S = [];
  const pier = box(2.2, 8.4, 6.4, [1.1, 0.6 + 4.2, -0.2]);
  S.push(boxMap(pier, 8 / 1, [seed * 0.37, 0]));
  // broken top: a few blocks of uneven height
  // broken top: the upper courses, a block missing here and there, the rest slightly shifted by earthquakes
  const top = seed === 1
    ? [[2.2, 1.05, 2.7, 1.1, 9.0, -2.0], [2.15, 1.05, 2.1, 1.08, 9.0, 0.45], [1.3, 1.05, 1.5, 0.7, 9.0, 2.3], [2.2, 0.95, 2.5, 1.1, 10.0, -2.1], [1.4, 0.95, 1.6, 1.4, 10.0, 0.0], [1.5, 0.8, 1.6, 1.05, 10.9, -2.5]]
    : [[2.2, 1.05, 3.2, 1.1, 9.0, -1.8], [2.2, 1.05, 1.6, 1.12, 9.0, 0.7], [2.2, 0.95, 2.2, 1.1, 10.0, -2.3], [1.2, 0.95, 1.5, 0.65, 10.0, -0.3], [2.0, 0.7, 1.4, 1.1, 10.85, -2.6]];
  for (const [w, h, d, x, y, z] of top) S.push(boxMap(box(w, h - 0.02, d - 0.03, [x + (Math.sin(x * 7 + y) * 0.04), y + h / 2, z], [0, Math.sin(z * 3 + y) * 0.015, 0]), 8, [seed * 0.37, 0]));
  S.push(boxMap(box(2.6, 0.6, 7.6, [1.0, 0.3, 0.1]), 8)); // pedestal
  // the bull, carved from the pier's own blocks in flat Achaemenid planes: its body in high relief along the inner
  // face, its forequarters, legs and bearded head standing out of the outer end
  const body = [];
  body.push(rbox(-0.55, 0.4, 2.7, 4.6, -3.1, 2.8, 0.4));                     // body
  body.push(rbox(-0.4, 2.0, 2.7, 4.9, 2.4, 3.95, 0.45));                      // forequarters
  body.push(rbox(-0.2, 1.9, 4.5, 5.8, 2.5, 3.9, 0.4));                        // chest rising to the head
  for (const x of [0.3, 1.5]) { body.push(rbox(x - 0.29, x + 0.29, 0.62, 3.0, 3.25, 3.85, 0.12, 3)); body.push(rbox(x - 0.34, x + 0.34, 0.6, 0.92, 3.2, 3.98, 0.08, 2)); }
  for (const z of [-2.6, -1.6]) body.push(rbox(-0.5, -0.05, 0.62, 2.9, z - 0.28, z + 0.28, 0.12, 3));
  body.push(cyl([-0.55, 3.6, -3.1], [-0.6, 1.1, -3.35], 0.13, 0.16, 8));      // tail
  if (human) {
    body.push(rbox(0.45, 1.45, 4.9, 6.1, 3.5, 4.05, 0.15, 4));                // the squared beard, in rows of curls
    body.push(rbox(0.5, 1.4, 5.9, 6.85, 2.95, 3.85, 0.3, 5));                 // the head (the face long since broken)
    body.push(rbox(0.35, 1.55, 5.3, 6.45, 2.5, 3.3, 0.35, 4));                // the hair on the shoulders
    body.push(cyl([0.95, 6.75, 3.3], [0.95, 8.0, 3.3], 0.6, 0.68, 20));         // the tall crown
    body.push(cyl([0.95, 7.95, 3.3], [0.95, 8.25, 3.3], 0.76, 0.76, 20));
    body.push(cyl([0.95, 7.0, 3.3], [0.95, 7.25, 3.3], 0.66, 0.67, 20));       // its band of rosettes
  } else {
    body.push(rbox(0.45, 1.45, 5.3, 6.4, 3.4, 4.6, 0.3, 4));
    for (const z of [-1, 1]) body.push(cyl([0.95 + z * 0.4, 6.3, 3.6], [0.95 + z * 0.9, 7.1, 3.9], 0.12, 0.04, 8));
  }
  const bodyG = boxMap(erode(merge(body), 0.05, 2.2, seed + 5), 2.5);
  // the wing: rises from the shoulder and sweeps back along the inner face
  const sh = new Shape();
  sh.moveTo(2.2, 4.0); sh.bezierCurveTo(1.6, 5.4, 0.4, 6.7, -1.2, 7.6); sh.bezierCurveTo(-2.2, 8.15, -2.9, 8.5, -3.2, 8.9);
  sh.bezierCurveTo(-3.0, 7.6, -2.9, 6.6, -2.6, 5.6); sh.bezierCurveTo(-1.6, 5.1, -0.2, 4.6, 1.0, 3.9); sh.lineTo(2.2, 4.0);
  const wing = new ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 14 });
  wing.rotateY(-Math.PI / 2); wing.translate(0.02, 0, 0); // the shape's x now runs along z, extruded toward -x
  const uv = wing.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.2, uv.getY(i) / 2.2);
  return { stone: merge(S), body: bodyG, wing: clean(wing) };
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
