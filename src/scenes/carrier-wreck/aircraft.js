// What the deck carries, modelled from photos of carrier decks (no unit markings, numbers, flags or emblems on any):
// - the twin-engined strike fighter (18.3 m long, 13.6 m span, 9.9 m with the outer wings folded up): long pointed nose,
//   bubble canopy, the leading-edge extensions along the forward fuselage, square intakes under them, trapezoid wings,
//   twin fins canted outwards, all-moving tailplanes;
// - the radar plane (17.6 m, 24.6 m span; folded, the wings swing back along the fuselage): the 7.3 m saucer on two
//   pylons over the fuselage, two turboprops with eight-bladed propellers, the tailplane with four fins;
// - the naval helicopter with its four main rotor blades folded back over the tail and the tail pylon folded;
// - the deck's tow tractor (low, yellow), stores crates, and the white life-raft canisters.
// Each is one geometry with vertex colours, nose along +x, up +y, origin at the wheels' contact on the deck.
import { BufferGeometry, Float32BufferAttribute, BoxGeometry, CylinderGeometry, SphereGeometry, Matrix4, Euler, Vector3, Color, Quaternion } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const GREY = new Color(0.3, 0.315, 0.335), GREY2 = new Color(0.2, 0.21, 0.225),   // light gull grey, linear: mid-grey on the dark deck, not white
  GREYD = new Color(0.17, 0.18, 0.195), DARK = new Color(0.05, 0.06, 0.07),
  BLACK = new Color(0.03, 0.03, 0.03), WHITE = new Color(0.55, 0.55, 0.53), YEL = new Color(0.62, 0.48, 0.1), RUST = new Color(0.3, 0.22, 0.15);

function paint(g, c) {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new Float32BufferAttribute(a, 3));
  return g;
}
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz, 'XYZ')), new Vector3(1, 1, 1)));
const box = (sx, sy, sz) => new BoxGeometry(sx, sy, sz);

// a body lofted through elliptical sections [x, halfWidth, halfHeight, yCentre], with smooth normals (the true normals
// of each elliptical ring, tilted by the body's taper), so fuselages read round, not faceted
function loft(secs, seg = 18) {
  const pos = [], nor = [];
  const ring = (s, i) => {
    const a0 = secs[Math.max(0, i - 1)], a1 = secs[Math.min(secs.length - 1, i + 1)];
    const dx = a1[0] - a0[0] || 1, slopeW = (a1[1] - a0[1]) / dx, slopeH = (a1[2] - a0[2]) / dx;
    const out = [];
    for (let k = 0; k < seg; k++) {
      const a = k / seg * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      const ny = sn / Math.max(0.02, s[2]), nz = c / Math.max(0.02, s[1]), l = Math.hypot(ny, nz);
      const nx = -(slopeW * c * c + slopeH * sn * sn);
      const n = new Vector3(nx, ny / l, nz / l).normalize();
      out.push({ p: [s[0], s[3] + sn * s[2], c * s[1]], n: [n.x, n.y, n.z] });
    }
    return out;
  };
  const rings = secs.map(ring);
  const put = (v) => { pos.push(...v.p); nor.push(...v.n); };
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < seg; k++) {
    const a = rings[i][k], b = rings[i][(k + 1) % seg], c = rings[i + 1][k], d = rings[i + 1][(k + 1) % seg];
    put(a); put(c); put(b); put(b); put(c); put(d);
  }
  const cap = (r, s, flip) => { const nn = [flip ? -1 : 1, 0, 0].map((x, j) => j === 0 ? -x : 0); for (let k = 0; k < seg; k++) { const a = r[k], b = r[(k + 1) % seg], c = { p: [s[0], s[3], 0] };
    for (const v of flip ? [a, b, c] : [a, c, b]) { pos.push(...v.p); nor.push(...nn); } } };
  cap(rings[0], secs[0], false); cap(rings[rings.length - 1], secs[secs.length - 1], true);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  return g;
}
// a canopy: dark tinted glass that mirrors the sky on its upper curve (a pale band) and the dark sea low down
function glassPaint(g) {
  g = paint(g, DARK); const n = g.attributes.normal, c = g.attributes.color;
  for (let i = 0; i < n.count; i++) {
    const up = Math.max(0, n.getY(i)), k = Math.pow(up, 2.5), rim = Math.max(0, 1 - Math.abs(n.getY(i) - 0.55) * 4);
    c.setXYZ(i, 0.07 + 0.32 * k + 0.25 * rim, 0.085 + 0.38 * k + 0.27 * rim, 0.1 + 0.44 * k + 0.3 * rim);
  }
  return g;
}
// a charred hulk: every colour burnt towards soot-black, ash-grey and rust, patchily
function char(g, seed) {
  const c = g.attributes.color, p = g.attributes.position;
  for (let i = 0; i < c.count; i++) {
    const n = Math.sin(p.getX(i) * 1.7 + seed) * Math.sin(p.getZ(i) * 2.3 + seed * 2) * 0.5 + 0.5, h = Math.sin(p.getX(i) * 0.4 + p.getZ(i) * 0.9 + seed * 3) * 0.5 + 0.5;
    const r = n > 0.62 ? [0.16, 0.09, 0.05] : h > 0.7 ? [0.2, 0.2, 0.19] : [0.035, 0.032, 0.03];
    c.setXYZ(i, r[0] * (0.8 + 0.4 * h), r[1] * (0.8 + 0.4 * h), r[2] * (0.8 + 0.4 * h));
  }
  return g;
}
// a flat surface (wing, fin, tailplane): planform quad [rootLE, rootTE, tipTE, tipLE] in (x, z), thickness at root and tip
function slab(p, tr, tt) {
  const v = [], th = [tr, tr, tt, tt];
  for (let i = 0; i < 4; i++) v.push([p[i][0], th[i] / 2, p[i][1]]);
  for (let i = 0; i < 4; i++) v.push([p[i][0], -th[i] / 2, p[i][1]]);
  const f = [[0, 3, 2], [0, 2, 1], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]];
  const pos = []; for (const t of f) for (const i of t) pos.push(...v[i]);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}
const wheel = (r, w) => { const g = new CylinderGeometry(r, r, w, 10); g.rotateX(Math.PI / 2); return g; };

// ------------------------------------------------------------------ the strike fighter, wings folded
export function fighter(folded = true, broken = false) {
  const parts = [];
  const Y = 1.75;   // fuselage centre above the deck
  parts.push(paint(loft([[9.15, 0.02, 0.02, Y + 0.05], [8.4, 0.3, 0.3, Y + 0.05], [7.0, 0.55, 0.55, Y + 0.08], [5.2, 0.7, 0.68, Y + 0.12],
    [3.0, 0.95, 0.75, Y + 0.05], [0.5, 1.35, 0.8, Y], [-3.0, 1.45, 0.78, Y], [-6.0, 1.3, 0.62, Y + 0.05], [-8.2, 1.1, 0.5, Y + 0.05], [-9.1, 1.0, 0.42, Y + 0.05]]), GREY));
  parts.push(glassPaint(loft([[6.3, 0.02, 0.02, Y + 0.6], [5.5, 0.36, 0.36, Y + 0.66], [4.3, 0.44, 0.48, Y + 0.68], [3.2, 0.34, 0.34, Y + 0.62], [2.6, 0.05, 0.05, Y + 0.56]], 16)));   // canopy, a tinted bubble mirroring the sky
  parts.push(paint(at(box(0.08, 0.12, 0.9), 2.4, Y + 0.85, 0), GREYD));   // the canopy frame
  for (const x of [-1.5, -4.5, -7.0]) parts.push(paint(at(box(0.06, 0.03, 2.4 - Math.abs(x) * 0.08), x, Y + 0.8 - Math.abs(x) * 0.02, 0), GREYD));   // panel seams across the spine
  parts.push(paint(at(box(1.2, 0.04, 0.45), 7.6, Y + 0.38, 0, 0, 0, -0.25), GREY2));   // the radome's seam, a shade darker (the radome itself is painted the same grey)
  // the leading-edge extensions along the nose, the intakes under them
  for (const s of [1, -1]) {
    parts.push(paint(at(slab([[6.0, 0.6 * s], [0.2, 0.9 * s], [0.4, 2.2 * s], [0.9, 2.3 * s]], 0.2, 0.06), 0, Y + 0.1, 0), GREY));
    parts.push(paint(at(box(3.2, 0.95, 0.85), 1.0, Y - 0.6, s * 1.25), GREY2));
    parts.push(paint(at(box(0.15, 0.75, 0.65), 2.6, Y - 0.6, s * 1.25), BLACK));
  }
  // wings: inner panels fixed, outer panels hinged up at the fold line
  for (const s of [1, -1]) {
    parts.push(paint(at(slab([[1.0, 1.2 * s], [-4.2, 1.2 * s], [-3.9, 4.95 * s], [-1.6, 4.95 * s]], 0.32, 0.16), 0, Y - 0.05, 0), GREY));
    const outer = slab([[0, 0], [-2.3, 0], [-1.9, 1.85 * s], [-0.95, 1.85 * s]], 0.16, 0.08);
    if (folded) at(outer, 0, 0, 0, s * -1.45, 0, 0); else at(outer, 0, 0, 0);
    at(outer, -1.6, Y - 0.05, 4.95 * s);
    parts.push(paint(outer, GREY));
    // tailplanes
    parts.push(paint(at(slab([[-6.6, 1.0 * s], [-9.0, 1.0 * s], [-9.3, 3.4 * s], [-8.3, 3.4 * s]], 0.2, 0.08), 0, Y - 0.05, 0), GREY));
    // the twin fins, canted out 20 degrees
    const fin = slab([[-4.6, 0], [-8.4, 0], [-9.1, 3.0], [-7.4, 3.0]], 0.22, 0.1); fin.rotateX(-Math.PI / 2); fin.rotateX(s * -0.35);
    at(fin, 0, Y + 0.45, s * 1.05); parts.push(paint(fin, GREY));
    // exhausts
    parts.push(paint(at(wheel(0.52, 0.9), -9.3, Y - 0.05, s * 0.55, 0, Math.PI / 2, 0), DARK));
  }
  // landing gear
  parts.push(paint(at(box(0.18, 1.3, 0.18), 6.3, 0.75, 0), DARK)); parts.push(paint(at(wheel(0.33, 0.25), 6.3, 0.33, 0), BLACK));
  for (const s of [1, -1]) { parts.push(paint(at(box(0.25, 1.2, 0.25), -1.8, 0.75, s * 1.6), DARK)); parts.push(paint(at(wheel(0.48, 0.32), -1.8, 0.48, s * 1.75), BLACK)); }
  if (broken) {
    // burnt out: the canopy gone, one outer wing and a fin fallen off, the back broken so the tail sags to the deck,
    // the nose gear collapsed; all of it charred
    const keep = parts.filter((g, i) => !BROKEN_DROP.has(i));
    const tailDown = new Matrix4().makeTranslation(-3.5, Y, 0).multiply(new Matrix4().makeRotationZ(0.13)).multiply(new Matrix4().makeTranslation(3.5, -Y, 0));
    for (const g of keep) { const p = g.attributes.position; let cx = 0; for (let i = 0; i < p.count; i++) cx += p.getX(i); if (cx / p.count < -3.5) g.applyMatrix4(tailDown); }
    const all = mergeGeometries(keep); all.rotateZ(-0.06); all.translate(0, -0.3, 0);
    return char(all, 3.1);
  }
  return mergeGeometries(parts);
}
// the fighter's parts (in the order pushed) that a burnt hulk has lost: the canopy and its frame, the port outer wing,
// one fin, the nose gear
const BROKEN_DROP = new Set([1, 2, 19, 21, 23, 24]);

// ------------------------------------------------------------------ the radar plane, wings folded back
export function radarPlane() {
  const parts = [], W = new Color(0.36, 0.38, 0.4), Y = 1.6;
  parts.push(paint(loft([[8.7, 0.05, 0.05, Y + 0.3], [7.8, 0.75, 0.7, Y + 0.3], [5.5, 1.05, 1.1, Y + 0.45], [2, 1.1, 1.25, Y + 0.5], [-3, 1.0, 1.15, Y + 0.55],
    [-6.5, 0.7, 0.8, Y + 0.85], [-8.6, 0.35, 0.4, Y + 1.2]]), W));
  parts.push(paint(at(box(1.6, 0.45, 1.6), 6.8, Y + 0.95, 0), DARK));   // flight deck windows
  // the saucer on its two pylons
  const dome = new CylinderGeometry(3.65, 3.65, 0.75, 40); dome.translate(-1.2, Y + 3.9, 0); parts.push(paint(dome, WHITE));
  const band = new CylinderGeometry(3.67, 3.67, 0.22, 40); band.translate(-1.2, Y + 3.9, 0); parts.push(paint(band, GREY2));
  for (const x of [0.2, -2.6]) { const p = box(0.6, 2.4, 0.5); p.translate(x, Y + 2.5, 0); parts.push(paint(p, W)); }
  // wing roots with the nacelles and propellers; the outer wings folded back alongside the fuselage
  for (const s of [1, -1]) {
    parts.push(paint(at(slab([[2.2, 1.0 * s], [-0.8, 1.0 * s], [-0.6, 4.0 * s], [2.0, 4.0 * s]], 0.5, 0.45), 0, Y + 1.15, 0), W));
    parts.push(paint(loft([[4.6, 0.25, 0.25, 0], [3.6, 0.6, 0.7, 0], [0, 0.6, 0.75, -0.1], [-2.8, 0.3, 0.35, 0]], 10).translate(0, Y + 0.75, 3.1 * s), W));
    for (let b = 0; b < 8; b++) { const bl = box(0.12, 2.0, 0.32); bl.translate(0, 1.0, 0); bl.rotateX(b * Math.PI / 4 + 0.2); bl.translate(4.75, Y + 0.75, 3.1 * s); parts.push(paint(bl, DARK)); }
    const outer = slab([[0, 0], [-2.4, 0], [-1.8, 8.3], [-0.4, 8.3]], 0.4, 0.2);
    outer.rotateX(-s * Math.PI / 2 * 0.0); outer.rotateY(s * 2.2); at(outer, -0.4, Y + 1.9, 4.1 * s, s * -1.2, 0, 0);
    parts.push(paint(outer, W));
  }
  // tailplane with four fins
  parts.push(paint(at(slab([[-6.8, -3.95], [-8.6, -3.95], [-8.6, 3.95], [-6.8, 3.95]], 0.25, 0.25), 0, Y + 1.2, 0), W));
  for (const z of [-3.9, -1.3, 1.3, 3.9]) { const f = slab([[-6.6, 0], [-8.7, 0], [-8.9, 2.6], [-7.6, 2.6]], 0.2, 0.12); f.rotateX(-Math.PI / 2); at(f, 0, Y + 1.0, z); parts.push(paint(f, W)); }
  parts.push(paint(at(box(0.25, 1.4, 0.25), 6.0, 0.7, 0), DARK)); parts.push(paint(at(wheel(0.35, 0.3), 6.0, 0.35, 0), BLACK));
  for (const s of [1, -1]) parts.push(paint(at(wheel(0.5, 0.35), 0.6, 0.5, s * 2.9), BLACK));
  return mergeGeometries(parts);
}

// ------------------------------------------------------------------ the helicopter, blades and tail folded
export function helicopter() {
  const parts = [], Y = 1.6;
  parts.push(paint(loft([[6.2, 0.2, 0.3, Y + 0.3], [5.6, 0.95, 0.95, Y + 0.45], [4.0, 1.18, 1.25, Y + 0.55], [0, 1.2, 1.3, Y + 0.6], [-2.6, 1.0, 1.05, Y + 0.75],
    [-4.0, 0.5, 0.6, Y + 1.1], [-8.5, 0.32, 0.4, Y + 1.25]]), GREY));
  parts.push(paint(at(box(1.4, 0.8, 2.2), 5.3, Y + 0.85, 0), DARK));   // cockpit glazing
  for (const s of [1, -1]) parts.push(paint(at(box(1.8, 1.0, 0.1), 1.6, Y + 0.7, s * 1.2), DARK));   // cabin door windows
  parts.push(paint(at(box(4.0, 0.9, 1.6), 0.6, Y + 2.0, 0), GREY));   // engines and gearbox fairing
  parts.push(paint(at(new CylinderGeometry(0.35, 0.45, 0.8, 10), 0.8, Y + 2.8, 0), DARK));
  // the folded tail pylon, swung forward along the starboard side
  const tail = slab([[0, 0], [-1.8, 0], [-2.4, 3.0], [-1.0, 3.0]], 0.35, 0.2); tail.rotateX(-Math.PI / 2); at(tail, -8.0, Y + 1.3, 0.9, 0, 2.6, 0); parts.push(paint(tail, GREY));
  // four main blades folded back over the tail boom
  for (let b = 0; b < 4; b++) { const bl = box(8.0, 0.08, 0.52); bl.translate(-4.0, 0, 0); at(bl, 0.8, Y + 3.15 - b * 0.12, (b - 1.5) * 0.45, 0, (b - 1.5) * 0.05, 0); parts.push(paint(bl, GREY2)); }
  // wheels
  parts.push(paint(at(wheel(0.3, 0.25), -6.2, 0.3, 0), BLACK));
  for (const s of [1, -1]) { parts.push(paint(at(wheel(0.42, 0.3), 3.6, 0.42, s * 1.45), BLACK)); parts.push(paint(at(box(0.25, 1.0, 0.25), 3.6, 0.9, s * 1.3), DARK)); }
  return mergeGeometries(parts);
}

// ------------------------------------------------------------------ deck gear
export function tractor() {
  const parts = [];
  parts.push(paint(at(box(3.7, 0.9, 2.0), 0, 0.75, 0), YEL));
  parts.push(paint(at(box(1.2, 0.6, 1.6), -0.9, 1.45, 0), YEL));
  parts.push(paint(at(box(0.1, 0.5, 1.4), 1.85, 0.75, 0), DARK));
  for (const x of [-1.2, 1.2]) for (const z of [-1.0, 1.0]) parts.push(paint(at(wheel(0.42, 0.35), x, 0.42, z), BLACK));
  parts.push(paint(at(box(0.6, 0.12, 0.25), 2.2, 0.55, 0), RUST));
  return mergeGeometries(parts);
}
export function crates() {
  const parts = [], c1 = new Color(0.4, 0.42, 0.36), c2 = new Color(0.46, 0.38, 0.26);
  parts.push(paint(at(box(2.4, 1.3, 1.3), 0, 0.65, 0), c1));
  parts.push(paint(at(box(2.0, 1.1, 1.2), 0.2, 1.85, 0.05, 0, 0.1, 0), c2));
  parts.push(paint(at(box(1.3, 1.0, 1.2), -0.3, 0.5, 1.5, 0, -0.2, 0), c1));
  return mergeGeometries(parts);
}
export function canister() {
  const g = new CylinderGeometry(0.42, 0.42, 1.5, 12); g.rotateX(Math.PI / 2); g.translate(0, 0.42, 0);
  const bands = new CylinderGeometry(0.44, 0.44, 0.1, 12); bands.rotateX(Math.PI / 2); bands.translate(0, 0.42, 0.45);
  return mergeGeometries([paint(g, WHITE), paint(bands, new Color(0.15, 0.15, 0.15))]);
}
// an inflated life raft, empty, its orange canopy up (the rafts burst from their canisters as the ship goes down)
export function raft() {
  const ring = new CylinderGeometry(1.6, 1.6, 0.45, 18); ring.translate(0, 0.22, 0);
  const can = new SphereGeometry(1.45, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5); can.scale(1, 0.75, 1); can.translate(0, 0.42, 0);
  return mergeGeometries([paint(ring, new Color(0.08, 0.08, 0.09)), paint(can, new Color(0.85, 0.32, 0.06))]);
}
