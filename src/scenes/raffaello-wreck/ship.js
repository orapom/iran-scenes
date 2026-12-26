// The Raffaello: 276 m long, 30.2 m in the beam, drawing 10.4 m; a long hull with a gentle sheer rising to the bow,
// the stern stepping down in terraces of open deck, a long superstructure of two and three decks, and two funnels
// aft of midships, each a smoke pipe inside a white lattice cage (two tiers of diamonds) under a broad flat hood that
// overhangs aft. Proportions from the 1960s cutaway profile scaled to her length, and from photos in service.
//
// Ship coordinates, metres: x from the stern (0) to the stem (276), y up from the keel, z to starboard. The wreck lies
// heeled about 65 degrees onto her port side, settled into the mud, her highest steel ~7 m under the surface.
import {
  Group, Mesh, BufferGeometry, Float32BufferAttribute, InstancedMesh, CylinderGeometry, BoxGeometry, TorusGeometry,
  Matrix4, Quaternion, Vector3, Euler, MathUtils, Shape, ExtrudeGeometry, PlaneGeometry, MeshStandardMaterial, DoubleSide, Color,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { steelTexturesSteps, shipSteel } from './steel.js';
import { underwater } from './water.js';
import { rng } from '../../tex.js';
import { growth } from './growth.js';

export const L = 276, B0 = 15.1;
export const FUNNELS = [59.3, 87.5];          // x of the aft and forward funnel (0.785 and 0.683 of her length from the bow)
const SUN_DECK = 30.2;                         // top of the deckhouse the funnels stand on

// height of the hull's upper edge: terraces at the stern, level amidships, sheer rising to the bow
export function ytop(x) {
  if (x < 9) return 14.6; if (x < 19) return 17.3;
  if (x <= 200) return 20.0; const s = (x - 200) / 76; return 20 + 4.5 * s * s;
}
// half-breadth of the hull at x and height y: a cruiser stern, round in plan above the water and fine below it; a
// raked, flared bow; a flat bottom turning up through a 2.6 m bilge
function hwPlan(x, y) {
  const xs = y < 13 ? 21 * Math.pow(1 - y / 13, 1.4) : 0;
  const Ls = 22 + (y < 12 ? 30 * Math.pow(1 - y / 12, 1.2) : 0);
  if (x < xs) return 0;
  let w = 1;
  if (x < xs + Ls) { const u = (xs + Ls - x) / Ls; w = Math.sqrt(Math.max(0, 1 - u * u)); }
  const xe = 262.5 + 13.5 * Math.pow(Math.min(1, y / 24.5), 1.4), Le = 62 - 18 * Math.min(1, y / 24);
  if (x > xe) return 0;
  if (x > xe - Le) { const u = (x - (xe - Le)) / Le; w = Math.min(w, Math.pow(Math.max(0, 1 - u * u), 0.62)); }
  return B0 * w;
}
export function hw(x, y) {
  const r = 2.6, p = hwPlan(x, y);
  return y < r ? Math.max(0, p - r + Math.sqrt(r * r - (r - y) * (r - y))) : p;
}

function stations() {
  const xs = [];
  for (let x = 0; x < 30; x += 0.6) xs.push(x);
  for (let x = 30; x < 200; x += 1.5) xs.push(x);
  for (let x = 200; x <= L; x += 1.0) xs.push(x);
  xs.push(8.999, 9.001, 18.999, 19.001, L);
  return [...new Set(xs.map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
}
const YLOW = [0, 0.08, 0.3, 0.65, 1.1, 1.65, 2.3, 3.2, 4.4, 5.8, 7.4, 9.0, 10.6, 12.2, 13.6];

function grid(P, cols, rows, flip) {
  const idx = [];
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
    const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1;
    if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
  }
  return idx;
}
function geo(pos, uv, idx) {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// below the cruiser stern's overhang and ahead of the raked stem there is no hull: the lowest height at which the
// hull exists at x (so the side grid follows the underside there instead of folding into a fin on the centre plane)
function yfloor(x) {
  if (x < 21) return 13 * (1 - Math.pow(Math.max(0, x) / 21, 1 / 1.4)) + 0.05;
  if (x > 262.5) return 24.5 * Math.pow(Math.min(1, (x - 262.5) / 13.5), 1 / 1.4) + 0.05;
  return 0;
}
function hullSide(sign, xs) {
  const pos = [], uv = [], ny = YLOW.length + 1 + 8;
  for (const x of xs) {
    const top = ytop(x), yf = Math.min(yfloor(x), top);
    const ys = [...YLOW, ...Array.from({ length: 8 }, (_, k) => 14.0 + (top - 14.0) * (k + 1) / 8)];
    pos.push(x, yf, 0); uv.push(x / 9.6, -hw(x, yf) / 9.6);
    for (const y0 of ys) { const y = Math.min(Math.max(y0, yf), top), z = hw(x, y) * sign; pos.push(x, y, z); uv.push(x / 9.6, y / 9.6); }
  }
  return geo(pos, uv, grid(pos, ny, xs.length, sign < 0));
}
function hullDeck(xs) {
  const pos = [], uv = [], n = 9;
  for (const x of xs) { const y = ytop(x), w = hw(x, y); for (let i = 0; i < n; i++) { const z = -w + 2 * w * i / (n - 1); pos.push(x, y, z); uv.push(x / 9.6, z / 9.6); } }
  return geo(pos, uv, grid(pos, n, xs.length, true));
}
function stepWall(x, y0, y1) {   // the bulkhead where a stern terrace steps up
  const pos = [], uv = [], n = 9;
  for (const y of [y0, y1]) { const w = hw(x, y0); for (let i = 0; i < n; i++) { const z = -w + 2 * w * i / (n - 1); pos.push(x, y, z); uv.push(z / 9.6, y / 9.6); } }
  return geo(pos, uv, grid(pos, n, 2, false));
}

// a deckhouse: plan a rectangle whose ends are rounded (r = radius of the rounding at that end, 0 = square)
function outline(x0, x1, w, rA, rF, n = 18) {
  const pts = [];
  const end = (xc, r, dir) => { // dir -1 aft end, +1 forward end; half-ellipse of depth r and half-width w
    for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + Math.PI * k / n; pts.push([xc + dir * Math.cos(a) * r, Math.sin(a) * w * dir]); }
  };
  if (rF > 0) end(x1 - rF, rF, 1); else pts.push([x1, -w], [x1, w]);
  if (rA > 0) end(x0 + rA, rA, -1); else pts.push([x0, w], [x0, -w]);
  // long straight sides get a point every 2 m, so the walls can sag and dent
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 2));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  return out;
}
// forty years on her side: the light steel of the houses has sagged towards the seabed (local -z and -y, as she lies)
// between the stiffer frames, and is dented and buckled. Applied to house walls and decks in ship coordinates.
const SAG = noise1(77);
function noise1(seed) { const r = rng(seed), v = Array.from({ length: 512 }, () => r());
  return (x) => { const i = Math.floor(x), f = x - i, a = v[((i % 512) + 512) % 512], b = v[(((i + 1) % 512) + 512) % 512]; return a + (b - a) * f * f * (3 - 2 * f); }; }
export function warpPt(x, y, z, amp) {
    const bay = Math.sin(Math.PI * (((x % 7.2) + 7.2) % 7.2) / 7.2);              // most sag midway between frames
    const s = amp * (0.35 + 0.65 * SAG(x * 0.09 + y * 0.05)) * bay * Math.min(1, Math.max(0, (y - 19) / 6));
    const dent = (SAG(x * 0.6 + z * 0.4 + y * 0.5 + 100) - 0.5) * 0.25 * amp;
    return [x, y - s * 0.45 + dent, z - s + dent * 0.5];
}
function warp(g, amp) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...warpPt(p.getX(i), p.getY(i), p.getZ(i), amp));
  g.computeVertexNormals();
}
function house(x0, x1, w, y0, y1, rA, rF) {
  const pts = outline(x0, x1, w, rA, rF), n = pts.length, levels = Math.max(2, Math.round((y1 - y0) / 0.9) + 1);
  const pos = [], uv = [];
  let run = 0; const acc = [0];
  for (let i = 1; i <= n; i++) { const a = pts[i - 1], b = pts[i % n]; run += Math.hypot(b[0] - a[0], b[1] - a[1]); acc.push(run); }
  for (let j = 0; j < levels; j++) {
    const y = y0 + (y1 - y0) * j / (levels - 1);
    for (let i = 0; i <= n; i++) { const p = pts[i % n]; pos.push(p[0], y, p[1]); uv.push(acc[i] / 9.6, y / 9.6); }
  }
  const walls = geo(pos, uv, grid(pos, n + 1, levels, false));
  // the deck over it, overhanging 0.4 m, with a fascia
  const s = new Shape(); const o = outline(x0 - 0.4, x1 + 0.4, w + 0.4, rA > 0 ? rA + 0.4 : 0, rF > 0 ? rF + 0.4 : 0);
  o.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z)));
  const deck = new ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false });
  deck.rotateX(Math.PI / 2); deck.translate(0, y1 + 0.35, 0);
  const p = deck.attributes.position, du = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { du[i * 2] = p.getX(i) / 9.6; du[i * 2 + 1] = (p.getZ(i) + p.getY(i)) / 9.6; }
  deck.setAttribute('uv', new Float32BufferAttribute(du, 2));
  return { walls, deck };
}

// ------------------------------------------------------------------ the funnels
// a lattice member: a flat steel strip 0.45 m wide and 0.12 m thick from a to b, its face turned outwards
function strutMatrix(a, b, xc) {
  const d = new Vector3().subVectors(b, a), len = d.length(); d.normalize();
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const out = new Vector3(mid.x - xc, 0, mid.z).normalize();
  const tan = new Vector3().crossVectors(d, out).normalize(), nrm = new Vector3().crossVectors(tan, d).normalize();
  return new Matrix4().makeBasis(tan.multiplyScalar(0.45), d.multiplyScalar(len), nrm.multiplyScalar(0.12)).setPosition(mid);
}
// the cage: a tier of 24 struts leaning each way between two rings, the struts shifting two bays per tier
function cageStruts(xc, yb, broken, r) {
  const out = [], N = 24;
  const tiers = [[0, 8.2, 7.0, 5.8], [8.2, 12.6, 5.8, 5.45]];
  const P = (ang, y, rad) => new Vector3(xc + Math.cos(ang) * rad, yb + y, Math.sin(ang) * rad);
  for (const [y0, y1, r0, r1] of tiers) {
    for (let i = 0; i < N; i++) for (const dir of [-1, 1]) {
      if (r() < broken) continue;
      const a0 = i / N * Math.PI * 2, a1 = a0 + dir * 2 * Math.PI * 2 / N;
      // a few struts snapped: only the lower part remains, bent a little
      const cut = r() < broken * 1.5 ? 0.3 + r() * 0.5 : 1;
      const A = P(a0, y0, r0), Bv = P(a1, y1, r1), Bc = A.clone().lerp(Bv, cut);
      if (cut < 1) Bc.add(new Vector3((r() - 0.5) * 0.8, -r() * 0.6, (r() - 0.5) * 0.8));
      out.push(strutMatrix(A, Bc, xc));
    }
  }
  return out;
}
function funnelSolids(xc, yb, sag) {
  const parts = [];
  // the deckhouse ring it stands on, the smoke pipe inside, rings at the tier joints, the dark band under the hood
  const base = new CylinderGeometry(7.4, 7.6, 2.4, 40, 2, true); base.translate(xc, yb - 1.2, 0); parts.push(base);
  const core = new CylinderGeometry(2.5, 2.7, 13.5, 24, 6, true); core.translate(xc, yb + 6.6, 0); parts.push(core);
  for (const [y, rad] of [[0.15, 7.0], [8.2, 5.8], [12.6, 5.45]]) { const t = new TorusGeometry(rad, 0.28, 6, 48); t.rotateX(Math.PI / 2); t.translate(xc, yb + y, 0); parts.push(t); }
  const band = new CylinderGeometry(5.5, 5.45, 1.6, 40, 1, true); band.translate(xc, yb + 13.4, 0); parts.push(band);
  // the hood: a flat plate 20 m long and 12 m wide with rounded ends, overhanging 7.5 m aft and 2 m forward, its edge
  // turned down in a skirt 1.5 m deep over the funnel that thins to 0.6 m at the aft tip (as the side photos show)
  const o = outline(xc - 7.5 - 5.8, xc + 5.8 + 2, 6.0, 6.0, 5.0, 16);
  const s = new Shape(); o.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z)));
  const top = yb + 15.0;
  const plate = new ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false });
  plate.rotateX(Math.PI / 2); plate.translate(0, top, 0);
  const sp = [], n = o.length, deep = (x) => 0.6 + 0.9 * MathUtils.smoothstep(x, xc - 13.3, xc - 3);
  for (let i = 0; i < n; i++) {
    const [x0, z0] = o[i], [x1, z1] = o[(i + 1) % n];
    const a = [x0, top, z0], b = [x1, top, z1], c = [x0, top - deep(x0), z0], d = [x1, top - deep(x1), z1];
    sp.push(...a, ...c, ...b, ...b, ...c, ...d);
  }
  const skirt = new BufferGeometry(); skirt.setAttribute('position', new Float32BufferAttribute(sp, 3));
  skirt.setAttribute('uv', new Float32BufferAttribute(new Float32Array(sp.length / 3 * 2), 2)); skirt.computeVertexNormals();
  const hood = mergeGeometries([plate.toNonIndexed(), skirt]);
  // the hood has sagged at its long aft overhang, where it is no longer held
  const p = hood.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (x < xc - 5) p.setY(i, p.getY(i) - sag * Math.pow((xc - 5 - x) / 8.3, 2)); }
  hood.computeVertexNormals(); parts.push(hood);
  return parts.map((g) => { const n = g.index ? g.toNonIndexed() : g; if (!n.attributes.uv) return n;
    // re-map uv to metres so the steel texture keeps its scale
    const pp = n.attributes.position, uv = new Float32Array(pp.count * 2);
    for (let i = 0; i < pp.count; i++) { uv[i * 2] = (pp.getX(i) + pp.getZ(i)) / 9.6; uv[i * 2 + 1] = (pp.getY(i) + pp.getZ(i) * 0.5) / 9.6; }
    n.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return n; });
}

// ------------------------------------------------------------------ the whole ship
// Her back broke forward of the funnels, where the forward part settled further over and its bow dropped; the upper
// house fell in over a few frames amidships; the aft funnel's hood has sagged and some of its struts are gone.
export const BRK = 150;
const GAP = 1.4;
// the forward part, turned about the port bilge at the break: a few degrees more heel, bow down and slewed
const FORE = new Matrix4().makeTranslation(BRK, 0, -B0)
  .multiply(new Matrix4().makeRotationFromEuler(new Euler(-MathUtils.degToRad(7), MathUtils.degToRad(2.5), -MathUtils.degToRad(1.6), 'XYZ')))
  .multiply(new Matrix4().makeTranslation(-BRK, 0, B0));

// the superstructure, deck by deck (x0, x1, half-width, y0, y1, rounding aft, rounding forward)
const HOUSES = [
  [19, 30, 13.0, 17.3, 20.0, 9, 0],          // the first terrace's deckhouse, round aft
  [30, 214, 13.6, 20.0, 25.4, 10, 8],        // the long promenade house, two decks
  [40, 116, 12.2, 25.4, 28.1, 9, 0],         // the upper house (fallen in from 116 to 131)
  [131, 207, 12.2, 25.4, 28.1, 0, 7],
  [50, 100, 7.6, 28.1, SUN_DECK, 5, 5],      // the sun deck house the funnels stand on
  [196, 212, 14.4, 28.1, 31.0, 0, 4],        // the bridge, its wings out to the side
  [204, 214, 9.0, 31.0, 33.4, 0, 3],         // the wheelhouse top
];
function splitHouses() {
  const out = [];
  for (const h of HOUSES) {
    const [x0, x1, w, y0, y1, rA, rF] = h;
    if (x0 < BRK && x1 > BRK) { out.push([x0, BRK - GAP / 2, w, y0, y1, rA, 0, 0], [BRK + GAP / 2, x1, w, y0, y1, 0, rF, 1]); }
    else out.push([...h, x0 > BRK ? 1 : 0]);
  }
  return out;
}

export function* buildShipSteps(ctx, U, place) {
  const r = rng(1965); yield;
  const T = yield* steelTexturesSteps(); yield;
  // what is left of the white paint shows in patches (strongest on the houses, which faced the weather least)
  const hullMat = underwater(shipSteel(T, U, 'hull', { holes: 0.05, white: 0.7 }), U); yield;
  const houseMat = underwater(shipSteel(T, U, 'house', { holes: 0.16, white: 0.9 }), U); yield;
  const plainMat = underwater(shipSteel(T, U, 'plain', { holes: 0.08, white: 0.25, color: 0xcfc8b8, deck: true }), U); yield;   // decks: silt and turf over the teak
  const solidMat = underwater(shipSteel(T, U, 'plain', { white: 0.75 }), U); yield;
  const hoodMat = underwater(shipSteel(T, U, 'plain', { holes: 0.06, color: 0x1e1d1c, white: 0 }), U, { caustic: 0.5 }); yield;   // the hoods were black
  const poolMat = underwater(shipSteel(T, U, 'plain', { color: 0xa9bcbc, white: 0.3 }), U); yield;
  const darkMat = underwater(new MeshStandardMaterial({ color: 0x141513, roughness: 1 }), U); yield;

  const ship = new Group(); const aft = new Group(); const fore = new Group(); yield;
  fore.matrixAutoUpdate = false; yield; fore.matrix.copy(FORE); yield;
  ship.add(aft, fore); yield;
  const part = (x) => (x > BRK ? fore : aft); yield;

  const xs = stations(); yield;
  const xa = [...xs.filter((x) => x < BRK - GAP / 2), BRK - GAP / 2], xf = [BRK + GAP / 2, ...xs.filter((x) => x > BRK + GAP / 2)]; yield;
  for (const [g, X] of [[aft, xa], [fore, xf]]) {
    for (const s of [1, -1]) g.add(new Mesh(hullSide(s, X), hullMat));
    g.add(new Mesh(hullDeck(X), plainMat));
   yield; } yield;
  aft.add(new Mesh(stepWall(9, 14.6, 17.3), hullMat), new Mesh(stepWall(19, 17.3, 20), hullMat)); yield;

  const houses = splitHouses(); yield;
  for (const [x0, x1, w, y0, y1, rA, rF, f] of houses) {
    const h = house(x0, x1, w, y0, y1, rA, rF);
    warp(h.walls, 0.9);
    (f ? fore : aft).add(new Mesh(h.walls, houseMat), new Mesh(h.deck, plainMat));
   yield; } yield;

  // the pool on the stern terrace: a basin 1.8 m deep sunk into the deck (the deck's own steel is cut away over it
  // in the shader), its coping, steps down at the forward end and a ladder, the tiles grey-blue under silt
  {
    const x0 = 10.4, x1 = 17.4, w = 4.6, y = 17.3, dp = 1.8, t = 0.3; yield;
    const walls = [
      new BoxGeometry(x1 - x0, dp, t).translate((x0 + x1) / 2, y - dp / 2, w),
      new BoxGeometry(x1 - x0, dp, t).translate((x0 + x1) / 2, y - dp / 2, -w),
      new BoxGeometry(t, dp, 2 * w).translate(x0, y - dp / 2, 0),
      new BoxGeometry(t, dp, 2 * w).translate(x1, y - dp / 2, 0),
    ].map((g) => g.toNonIndexed()); yield;
    const floor = new BoxGeometry(x1 - x0, 0.2, 2 * w).translate((x0 + x1) / 2, y - dp, 0).toNonIndexed(); yield;
    aft.add(new Mesh(mergeGeometries([...walls, floor]), poolMat)); yield;
    const coping = [
      new BoxGeometry(x1 - x0 + 1, 0.16, 0.5).translate((x0 + x1) / 2, y + 0.08, w + 0.25),
      new BoxGeometry(x1 - x0 + 1, 0.16, 0.5).translate((x0 + x1) / 2, y + 0.08, -w - 0.25),
      new BoxGeometry(0.5, 0.16, 2 * w).translate(x0 - 0.25, y + 0.08, 0),
      new BoxGeometry(0.5, 0.16, 2 * w).translate(x1 + 0.25, y + 0.08, 0),
    ].map((g) => g.toNonIndexed()); yield;
    for (let k = 0; k < 3; k++) { coping.push(new BoxGeometry(0.45, 0.3, 3.2).translate(x1 - 0.4 - k * 0.45, y - 0.45 - k * 0.45, -2.2).toNonIndexed()); yield; } yield;
    // the ladder: two bent rails and rungs on the aft wall
    for (const z of [2.1, 2.7]) { coping.push(new CylinderGeometry(0.035, 0.035, 2.4, 6).translate(x0 + 0.3, y - 0.6, z).toNonIndexed(),
      new CylinderGeometry(0.035, 0.035, 0.6, 6).rotateZ(Math.PI / 2).translate(x0 + 0.05, y + 0.55, z).toNonIndexed()); yield; } yield;
    for (let k = 0; k < 4; k++) { coping.push(new BoxGeometry(0.06, 0.05, 0.6).translate(x0 + 0.3, y - 1.5 + k * 0.4, 2.4).toNonIndexed()); yield; } yield;
    aft.add(new Mesh(mergeGeometries(coping), solidMat)); yield;
  } yield;
  // doors in the steps between the terraces, most of them gone: dark openings 1 m wide
  {
    const dg = []; yield;
    for (const [x, y0] of [[9, 14.6], [19, 17.3]]) { for (const z of [-6.5, -2.2, 2.2, 6.5]) dg.push(new BoxGeometry(0.12, 2.05, 1.0).translate(x + 0.04, y0 + 1.03, z).toNonIndexed()); yield; } yield;
    aft.add(new Mesh(mergeGeometries(dg), darkMat)); yield;
  } yield;

  // funnels: solids, cage struts (instanced), hood
  const strutGeo = new BoxGeometry(1, 1, 1); yield;
  const mats = []; yield;
  FUNNELS.forEach((xc, k) => {
    const parts = funnelSolids(xc, SUN_DECK, k === 0 ? 1.6 : 0.5);
    const hood = parts.pop();
    aft.add(new Mesh(mergeGeometries(parts), solidMat), new Mesh(hood, hoodMat));
    mats.push(...cageStruts(xc, SUN_DECK, k === 0 ? 0.12 : 0.05, r));
  }); yield;
  const strutMat = underwater(shipSteel(T, U, 'plain', { color: 0xe0ddd4, white: 1.0 }), U); yield;
  const struts = new InstancedMesh(strutGeo, strutMat, mats.length); yield;
  mats.forEach((m, i) => struts.setMatrixAt(i, m)); yield; aft.add(struts); yield;

  // under the stern: the rudder, and the starboard propeller on its shaft and A-bracket (the port one was taken off by
  // salvagers, as the reports say; only its bare shaft end remains)
  {
    const rud = new BoxGeometry(6.2, 9.5, 0.9); yield; rud.translate(22.5, 5.6, 0); yield;
    const parts = [rud.toNonIndexed()]; yield;
    for (const zs of [1, -1]) {
      const shaft = new CylinderGeometry(0.45, 0.45, 26, 10); shaft.rotateZ(Math.PI / 2); shaft.translate(42, 4.2, 6.8 * zs); parts.push(shaft.toNonIndexed());
      const strut = new BoxGeometry(0.5, 5, 0.6); strut.rotateX(zs * 0.6); strut.translate(31, 2.4, 5.4 * zs); parts.push(strut.toNonIndexed());
     yield; } yield;
    const hub = new CylinderGeometry(0.7, 1.0, 1.6, 12); yield; hub.rotateZ(Math.PI / 2); yield; hub.translate(28.6, 4.2, 6.8); yield; parts.push(hub.toNonIndexed()); yield;
    for (let k = 0; k < 4; k++) {   // blades 2.9 m long, twisted a little
      const b = new BoxGeometry(0.25, 2.9, 1.5); b.translate(0, 1.9, 0); b.rotateY(0.5); b.rotateX(k * Math.PI / 2 + 0.3); b.translate(28.6, 4.2, 6.8); parts.push(b.toNonIndexed());
     yield; } yield;
    aft.add(new Mesh(mergeGeometries(parts), solidMat)); yield;
  } yield;

  // the aft mast, broken off a few metres up (the foremast lies on the seabed)
  const mast = new CylinderGeometry(0.55, 0.7, 9, 12, 4, true); yield; mast.translate(46, 28.1 + 4.5, 0); yield;
  aft.add(new Mesh(mast, solidMat)); yield;

  // davits along the promenade house, the boats long gone; some torn off
  const davit = new BoxGeometry(0.32, 3.4, 0.32); yield; davit.translate(0, 1.7, 0); yield;
  const arm = new BoxGeometry(0.28, 0.28, 2.2); yield; arm.translate(0, 3.4, 0.9); yield;
  const dGeo = mergeGeometries([davit.toNonIndexed(), arm.toNonIndexed()]); yield;
  const dav = { [aft.id]: [], [fore.id]: [] }; yield;
  for (let x = 66; x < 196; x += 8.7) { for (const s of [1, -1]) {
    if (r() < 0.3) continue;
    dav[part(x).id].push(new Matrix4().compose(new Vector3(x, 25.4, s * 13.3), new Quaternion().setFromEuler(new Euler(0, s > 0 ? 0 : Math.PI, (r() - 0.5) * 0.3)), new Vector3(1, 1, 1)));
  } yield; } yield;
  for (const g of [aft, fore]) { const L = dav[g.id]; const m = new InstancedMesh(dGeo, solidMat, L.length); L.forEach((M, i) => m.setMatrixAt(i, M)); g.add(m);  yield; } yield;

  // railings: posts along the deck edges of the terraces, half of them fallen
  const post = new BoxGeometry(0.07, 1.05, 0.07); yield; post.translate(0, 0.52, 0); yield;
  const rails = []; yield;
  const railAlong = (y, x0, x1, side, step) => { for (let x = x0; x < x1; x += step) { if (r() < 0.35) continue; const w = hw(x, y) - 0.3; rails.push(new Matrix4().compose(new Vector3(x, y, side * w), new Quaternion().setFromEuler(new Euler((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5)), new Vector3(1, 1, 1))); } }; yield;
  for (const s of [1, -1]) { railAlong(14.6, 2, 9, s, 1.4); railAlong(17.3, 9, 19, s, 1.4); railAlong(20.0, 19, 30, s, 1.4);  yield; } yield;
  const railMesh = new InstancedMesh(post, solidMat, rails.length); yield; rails.forEach((m, i) => railMesh.setMatrixAt(i, m)); yield; aft.add(railMesh); yield;
  // the top rail: lengths of tube along each terrace's curved edge, broken and missing in places, some sagging
  {
    const seg = []; const tube = new BoxGeometry(1, 0.08, 0.08); yield;
    for (const [y, xa, xb] of [[14.6, 1.5, 9], [17.3, 9, 19], [20.0, 19, 30]]) { for (const sg of [1, -1]) {
      for (let x = xa; x < xb - 0.2; x += 1.4) {
        if (r() < 0.3) continue;
        const xe = Math.min(xb, x + 1.4), a = new Vector3(x, y + 1.05, sg * (hw(x, y) - 0.3)), b = new Vector3(xe, y + 1.05 - (r() < 0.2 ? 0.5 : 0), sg * (hw(xe, y) - 0.3));
        const d = b.clone().sub(a), q = new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), d.clone().normalize());
        seg.push(new Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new Vector3(d.length(), 1, 1)));
      }
    } yield; } yield;
    const m = new InstancedMesh(tube, solidMat, seg.length); yield; seg.forEach((M, i) => m.setMatrixAt(i, M)); yield; aft.add(m); yield;
  } yield;

  // what stood on her open decks and house tops: mushroom ventilators, skylights, deck lockers, bollards and the
  // mooring capstans on the stern terraces and the foredeck, the hatch coamings forward; many knocked flat or gone
  {
    const vent = mergeGeometries([new CylinderGeometry(0.32, 0.36, 1.3, 10, 1).translate(0, 0.65, 0).toNonIndexed(),
      new CylinderGeometry(0.62, 0.4, 0.35, 12, 1).translate(0, 1.42, 0).toNonIndexed()]); yield;
    const sky = mergeGeometries([new BoxGeometry(3.2, 0.7, 2.0).translate(0, 0.35, 0).toNonIndexed(),
      new BoxGeometry(3.2, 0.5, 1.4).rotateX(0.0).translate(0, 0.95, 0).toNonIndexed()]); yield;
    const locker = new BoxGeometry(1.8, 0.7, 0.7).translate(0, 0.35, 0); yield;
    const bollard = mergeGeometries([new CylinderGeometry(0.26, 0.3, 0.75, 10).translate(-0.45, 0.37, 0).toNonIndexed(),
      new CylinderGeometry(0.26, 0.3, 0.75, 10).translate(0.45, 0.37, 0).toNonIndexed(), new BoxGeometry(1.6, 0.12, 0.7).translate(0, 0.06, 0).toNonIndexed()]); yield;
    const capstan = mergeGeometries([new CylinderGeometry(0.55, 0.75, 1.1, 14).translate(0, 0.55, 0).toNonIndexed(),
      new CylinderGeometry(0.8, 0.8, 0.12, 14).translate(0, 1.15, 0).toNonIndexed(), new CylinderGeometry(1.0, 1.05, 0.25, 14).translate(0, 0.12, 0).toNonIndexed()]); yield;
    const hatch = new BoxGeometry(6.5, 0.8, 5.5).translate(0, 0.4, 0); yield;
    const put = { vent: {}, sky: {}, locker: {}, bollard: {}, capstan: {}, hatch: {} }; yield;
    const at = (kind, x, y, z, ry = 0, fallen = 0) => {
      const g = x > BRK ? 'f' : 'a';
      const q = new Quaternion().setFromEuler(new Euler(fallen ? (r() < 0.5 ? 1.4 : -1.4) : (r() - 0.5) * 0.12, ry, (r() - 0.5) * 0.12));
      (put[kind][g] ||= []).push(new Matrix4().compose(new Vector3(x, y, z), q, new Vector3(1, 1, 1)));
    }; yield;
    const nearFunnel = (x, z) => FUNNELS.some((xc) => Math.hypot(x - xc, z) < 9); yield;
    for (const [x0, x1, w, , y1] of HOUSES) {
      const top = y1 + 0.35, n = Math.round((x1 - x0) * w / 55);
      for (let k = 0; k < n; k++) {
        const x = x0 + 3 + r() * (x1 - x0 - 6), z = (r() * 2 - 1) * (w - 1.5);
        if (nearFunnel(x, z) || (x > 116 && x < 131 && y1 > 26)) continue;
        const t = r();
        if (t < 0.5) at('vent', x, top, z, 0, r() < 0.25); else if (t < 0.7) at('sky', x, top, z * 0.5, 0); else at('locker', x, top, Math.sign(z) * (w - 1.2), 0, r() < 0.2);
      }
     yield; } yield;
    // stern terraces: bollards along the rail, a capstan each side on the lowest terrace, lockers against the steps
    for (const s of [1, -1]) {
      for (const x of [3.5, 12.5, 23]) at('bollard', x, ytop(x), s * (hw(x, ytop(x)) - 1.6), Math.PI / 2 + (r() - 0.5) * 0.2);
      at('capstan', 5.2, 14.6, s * 5.5); at('locker', 8.0, 14.6, s * 9.5, Math.PI / 2); at('locker', 18.1, 17.3, s * 9.0, Math.PI / 2);
      at('vent', 6.5, 14.6, s * 2.2); 
     yield; } yield;
    // the foredeck: windlass, capstans, bollards, two hatches
    for (const s of [1, -1]) {
      at('capstan', 258, ytop(258), s * 3.2); at('capstan', 246, ytop(246), s * 7.5);
      for (const x of [226, 240, 252]) at('bollard', x, ytop(x), s * (hw(x, ytop(x)) - 1.5), Math.PI / 2);
     yield; } yield;
    at('hatch', 222, ytop(222), 0); yield; at('hatch', 234, ytop(234), 0); yield;
    const geos = { vent, sky, locker, bollard, capstan, hatch }; yield;
    for (const [k, byG] of Object.entries(put)) { for (const [g, list] of Object.entries(byG)) {
      const m = new InstancedMesh(geos[k], k === 'sky' || k === 'hatch' ? plainMat : solidMat, list.length);
      list.forEach((M, i) => m.setMatrixAt(i, M)); (g === 'f' ? fore : aft).add(m);
    } yield; } yield;
  } yield;

  // ---------------------------------------------------------------- lay her down: heel, heading, depth
  const root = new Group(); yield; root.add(ship); yield;
  ship.rotation.order = 'YXZ'; yield;
  ship.rotation.x = -MathUtils.degToRad(place.heel); yield;    // heeled onto her port side
  ship.rotation.y = MathUtils.degToRad(place.yaw); yield;
  ship.updateMatrixWorld(true); yield;
  // place her keel amidships at the point asked, then lift or lower her so her highest steel is 7 m down
  const mid = new Vector3(L / 2, 0, 0).applyMatrix4(ship.matrixWorld); yield;
  ship.position.set(place.x - mid.x, 0, place.z - mid.z); yield;
  ship.updateMatrixWorld(true); yield;
  let top = -1e9; yield;
  const v = new Vector3(); yield;
  ship.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 5) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); top = Math.max(top, v.y); } } }); yield;
  ship.position.y = place.top - top; yield;
  ship.updateMatrixWorld(true); yield;
  // which way is down for her now, in ship coordinates (rust runs and silt follow it)
  const downL = new Vector3(0, -1, 0).transformDirection(new Matrix4().extractRotation(ship.matrixWorld).invert()); yield;
  for (const m of [hullMat, houseMat, plainMat, solidMat, hoodMat, poolMat, strutMat]) { m.userData.down.value.copy(downL); yield; } yield;

  // where growth gathers: along the deck edges, the hull's upper edge, the funnel rings and the hood rims (ship coords)
  const anchors = []; yield;
  const fa = (a) => { if (a[0] <= BRK) return a; const p = new Vector3(a[0], a[1], a[2]).applyMatrix4(FORE), n = new Vector3(a[3], a[4], a[5]).transformDirection(FORE); return [p.x, p.y, p.z, n.x, n.y, n.z]; }; yield;
  // on the house tops, along their edges (moved with the same sag as the walls, so they stay on the steel)
  for (const [x0, x1, w, y0, y1, rA, rF] of houses) { for (const [x, z] of outline(x0 + 0.4, x1 - 0.4, w - 0.4, rA > 0 ? rA - 0.4 : 0, rF > 0 ? rF - 0.4 : 0, 10)) {
    const [wx, wy, wz] = warpPt(x, y1 + 0.35, z, 0.9); anchors.push(fa([wx, wy, wz, 0, 1, 0]));
  } yield; } yield;
  for (let x = 2; x < 214; x += 1.1) { for (const sg of [1, -1]) { const y = ytop(x); anchors.push(fa([x, y, (hw(x, y) - 0.5) * sg, 0, 1, 0])); } yield; } yield;
  for (const xc of FUNNELS) { for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; for (const [y, rad, ny] of [[0.45, 7.0, 1], [8.45, 5.8, 1], [15.3, 5.6, 1]]) anchors.push([xc + Math.cos(a) * rad, SUN_DECK + y, Math.sin(a) * rad, 0, ny, 0]); } yield; } yield;
  const result = { group: root, ship, steel: T, anchors, solidMat, plainMat, houseMat, hullMat, dGeo }; yield;
  root.add(...growth(result, U, T, place.cam)); yield;
  // a point on the ship in the world (ship coords in, accounting for the break)
  result.world = (x, y, z) => { const p = new Vector3(x, y, z); if (x > BRK) p.applyMatrix4(FORE); return p.applyMatrix4(ship.matrixWorld); }; yield;
  result.update = () => {}; yield; result.applyColors = () => {}; yield;
  return result;
}
