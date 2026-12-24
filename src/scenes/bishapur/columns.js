// The two votive columns (Apasay's monument, AD 266) on the W side of the city's N-S street, measured on the photos
// against the shafts' 0.70 m foot (b106, b041, b023, b070): one platform of slabs 0.27 m high (~7.0 x 3.3 m) under
// both; on it, per column, a lower step of blocks (2.6 m square, 0.5 m) and an upper step (1.95 m, 0.47 m), then the
// attic base on its square plinth slab (1.3 m, 0.28 m; 0.51 m with the mouldings), a shaft 6.2 m long, one stone in 270 (report of 1936), broken into six pieces today, (0.70 m across at the foot, 0.60 m at the
// astragal) and the capital (0.74 m): about 8.6 m in all. Centres 3.2 m apart on a SW-NE line. The N column keeps a
// worn Corinthian capital; the S column's capital is a broken lump overhanging to one side. In front of the pair, in the
// middle of the platform's SE side, a lower pedestal (b070, b041): the inscription says the columns flanked a statue of the
// king. Two states from one geometry: 'complete' the same stones whole (W: how much of the weathering shows), with the
// capitals as carved (sculta/gen-whole.mjs) and, on the pedestal, a conjectural statue of the king (statue.js: nothing of it was found). The carved and broken
// stone (capitals, bases) is modelled in sculta (./sculta/); the blocks and the drums are built here with their
// chipped edges, pits, eroded pockets and slightly shifted drums (the kink in b041, b106).
import { Group, Mesh, MeshStandardMaterial, BoxGeometry, LatheGeometry, Vector2, BufferAttribute, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadSculta, loadWhole, hasWhole, scultaGeometry } from './sculta/load.js';
import { kingStatue } from './statue.js';
import { loadStatue } from './sculta/load.js';
import { groundY } from './site.js';
import { AXIS } from './rooms/plan.js';
import { stone as writtenShaft, FACE, TOP } from './letters/shapur-text.js';

// opened in the complete state: its capitals are fetched along with the rest, so they are usually there for the first frame
if (typeof location !== 'undefined' && /[?&]era=complete/.test(location.search)) { loadWhole().catch(() => {}); loadStatue().catch(() => {}); }
await loadSculta();

export const meta = {
  id: 'bishapur/columns', name: { fa: 'ستون‌های یادبود شاپور', en: 'The votive columns' },
  kind: 'building', place: 'bishapur', made: 'sculta', generator: 'src/scenes/bishapur/sculta/gen-cols.mjs',
  size: { w: 7.0, d: 7.0, h: 8.7 },
  sources: ['b041', 'b070', 'b106', 'b023', 'places/bishapur/NOTES.md#votive-columns'],
  budget: { tris: 150000 },
};
let W = 1;   // the weathering: 1 today, a trace when complete

export const PAIR = { axis: AXIS, half: 1.6 };   // SW-NE, bearing 51.6 (rooms/plan.js: the measured plan on the satellite picture; it stood at 45 until 23 Dec 2026), half the distance between the centres
export const H = { plat: 0.27, step1: 0.5, step2: 0.47, base: 0.51, shaft: 6.2, cap: 0.74 };

// small deterministic 3D value noise (for the stone's damage; same position -> same offset, so shared edges stay shut)
function hash(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, t) => a + (b - a) * t;
  const c = (i, j, k) => hash(xi + i, yi + j, zi + k);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
const fbm3 = (x, y, z, o = 3) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f, z * f); a *= 0.5; f *= 2.03; } return s / (1 - Math.pow(0.5, o)); };
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// a dressed block, weathered: corners and edges rounded away by a varying amount (chips), faces eroded by a few cm;
// vertex colour: the block's own tone, darker low down and in the hollows, a grey crust on the top
function block(w, h, d, seed, o = {}) {
  const fine = o.fine ? 4 : 0, sx = Math.max(2, Math.round(w / 0.12)) + fine, sy = Math.max(2, Math.round(h / 0.12)) + fine, sz = Math.max(2, Math.round(d / 0.12)) + fine;
  const g = new BoxGeometry(w, h, d, sx, sy, sz), p = g.attributes.position, n = p.count, col = new Float32Array(n * 3), fn = g.attributes.normal.array.slice();
  // fine: two rows of points close to every arris (1.4 and 4.5 cm in), so that the worn edge and the joint's shadow are sharp
  if (fine) { const at = (v, L, s) => { const i = Math.round((v / L + 0.5) * s), e = [0, 0.014, 0.045]; return i < 3 ? -L / 2 + e[i] : i > s - 3 ? L / 2 - e[s - i] : -L / 2 + 0.045 + (L - 0.09) * (i - 2) / (s - 4); }; for (let i = 0; i < n; i++) p.setXYZ(i, at(p.getX(i), w, sx), at(p.getY(i), h, sy), at(p.getZ(i), d, sz)); }
  const r = rng(seed * 7 + 3), tone = (o.tone ?? 1) * (0.98 + r() * 0.24), warm = r() * 0.05, hx = w / 2, hy = h / 2, hz = d / 2, off = seed * 3.7;
  const chip = (o.chip ?? 0.035) * (W < 1 ? 0.35 : 1);
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const R = chip * (0.25 + 4.2 * Math.pow(fbm3(x * 2.6 + off, y * 2.6, z * 2.6 + off, 2), 5));   // mostly sharp arrises, broken away in places   // the edge's rounding radius here
    const qx = Math.max(-hx + R, Math.min(hx - R, x)), qy = Math.max(-hy + R, Math.min(hy - R, y)), qz = Math.max(-hz + R, Math.min(hz - R, z));
    let dx = x - qx, dy = y - qy, dz = z - qz; const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
    const ero = W * (0.012 * Math.pow(fbm3(x * 4 + off, y * 4 - off, z * 4, 3), 2) + 0.09 * Math.max(0, fbm3(x * 2.2 - off, y * 2.2, z * 2.2 + off, 3) - 0.54) + 0.035 * Math.pow(Math.max(0, vnoise(x * 6 + off, y * 6, z * 6 - off) - 0.6) * 2.5, 2) + 0.006 * vnoise(x * 25, y * 25, z * 25));
    const nx = qx + dx * (Math.min(L, R) - ero), ny = qy + dy * (Math.min(L, R) - ero), nz = qz + dz * (Math.min(L, R) - ero);
    p.setXYZ(i, nx, ny, nz);
    const low = Math.min(1, (y + hy) / 0.25), top = Math.max(0, dy), cav = Math.min(1, ero / 0.02);
    const edge = ((Math.abs(x) > hx - R) + (Math.abs(y) > hy - R) + (Math.abs(z) > hz - R)) >= 2 ? 1 : 0;   // on an edge: the joint's shadow
    let k = tone * (0.84 + 0.18 * low) * (1 - 0.2 * cav) * (1 - 0.12 * edge);   // the foot of each block darker (splash, damp), the hollows and joints dark
    const grey = W * (0.45 + top * 0.35) * Math.max(0, fbm3(x * 3 + off, y * 3, z * 3, 3) - 0.3) * 2.2, lich = W * Math.max(0, vnoise(x * 9 - off, y * 9, z * 9) - 0.7) * 3.3;
    const pore = W * Math.pow(vnoise(x * 30 + off, y * 30, z * 30), 7) * 1.8;   // dark pores
    if (fine) { const a = Math.abs(fn[i * 3]) > 0.5 ? (fn[i * 3] > 0 ? 1 : 0) : Math.abs(fn[i * 3 + 2]) > 0.5 ? (fn[i * 3 + 2] > 0 ? 3 : 2) : -1; if (a >= 0 && o.joint?.[a]) k *= W < 1 ? 0.5 : 0.3; }   // a face inside a joint
    k *= (1 - lich * 0.35) * (1 - 0.16 * grey) * (1 - Math.min(0.5, pore));
    col[i * 3] = k * (1 + warm) * (1 - grey * 0.24); col[i * 3 + 1] = k * (1 - grey * 0.15); col[i * 3 + 2] = k * (1 - warm * 0.6 - grey * 0.02);
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
const placed = (g, x, y, z, ry = 0, rx = 0, rz = 0) => { g.rotateX(rx); g.rotateZ(rz); g.rotateY(ry); g.translate(x, y, z); return g; };

// a course of blocks filling a w x d rectangle (rows along x), its top at y0 + h; rows of ~rowD deep, blocks of
// random length; `skip(row, col)` leaves a block out (for the S column's displaced block)
function laid(list, w, d, h, y0, cx, cz, seed, o = {}) {
  const r = rng(seed), rows = Math.max(1, Math.round(d / (o.rowD ?? 0.66))), rd = d / rows, gap = W < 1 ? 0.007 : 0.024;
  for (let j = 0; j < rows; j++) {
    let x = -w / 2; const z = -d / 2 + rd * (j + 0.5);
    let c = 0; const inner = (a, b) => ({ ...o, joint: [a > -w / 2 + 0.01, b < w / 2 - 0.01, j > 0, j < rows - 1] });
    while (x < w / 2 - 0.05) {
      let L = (o.lenLo ?? 0.6) + r() * (o.lenHi ?? 0.35); if (w / 2 - (x + L) < 0.35) L = w / 2 - x;
      const sk = W === 1 && o.skip && o.skip(j, c, rows);
      const bx = cx + x + L / 2, bz = cz + z;
      if (sk) list.push(placed(block(L - gap, h - 0.006, rd - gap, Math.floor(r() * 1e6), { ...o, joint: null }), bx + sk[0], y0 + h / 2 + sk[1], bz + sk[2], sk[3], sk[4], sk[5]));
      else {   // set a little out of true: sunk or lifted by a cm or two, tilted, turned (b070, b041)
        const sink = (r() - 0.6) * (o.sink ?? 0.03) * W;
        list.push(placed(block(L - gap, h - 0.006 + (r() - 0.5) * 0.02 * W, rd - gap, Math.floor(r() * 1e6), inner(x, x + L)), bx + (r() - 0.5) * 0.015 * W, y0 + h / 2 + sink, bz + (r() - 0.5) * 0.015 * W, (r() - 0.5) * 0.02 * W, (r() - 0.5) * 0.014 * W, (r() - 0.5) * 0.014 * W));
      }
      x += L; c++;
    }
  }
}

// a shaft of drums: radius from 0.35 at the foot (a short flare, the apophyge) to 0.30 under the astragal; each drum
// shifted a little sideways; the stone pitted, with eroded pockets, vertical runnels and chipped drum edges
// losses: the stone broken out of this column, [angle, height, half width (rad), half height, depth]; bands: the pale
// mortar of the modern repairs, [height, half height] (b023, b041, f047, f050; heights read against the shaft)
// text: the stretch that bears the inscription, [angle, half width (rad), from, to]: dressed even and still sound (c51, c53); sockets: square holes cut for something once fixed there, [angle, height, half size, depth] (c53, c62)
function shaft(drums, seed, kink, open, losses = [], bands = [], text = null, sockets = []) {
  const r = rng(seed), geos = [], calm = text ? 0.45 : 1; let y0 = 0, shx = 0, shz = 0;   // (the inscribed shaft is the sounder of the two: straight, with sharp small pits, c53, c62)
  const Rat = (y) => { const t = y / H.shaft; return 0.35 - 0.05 * t + 0.006 * Math.sin(Math.PI * t) + 0.03 * Math.exp(-y / 0.05); };
  drums.forEach((L, di) => {
    const pts = [], top = di === drums.length - 1, ny = Math.max(6, Math.round(L / 0.025));
    for (let i = 0; i <= ny; i++) {
      const y = L * i / ny; let rr = Rat(y0 + y);
      if (top && y > L - 0.13 && y < L - 0.05) rr += 0.035 * Math.sin(Math.PI * (y - (L - 0.13)) / 0.08);   // the astragal
      pts.push(new Vector2(rr, y));
    }
    // ends: shut joints get no cap (an open tube, so no shading ring shows where none is seen in the photos); open
    // joints a chamfered cap, which reads as the dark broken line of a joint
    if (di > 0 && open.includes(di - 1)) { pts[0] = new Vector2(pts[0].x - 0.015, 0.012); pts.unshift(new Vector2(0.001, 0), new Vector2(pts[0].x - 0.01, 0)); }
    if (open.includes(di)) { pts[pts.length - 1] = new Vector2(pts[pts.length - 1].x - 0.015, L - 0.012); pts.push(new Vector2(pts[pts.length - 1].x - 0.01, L), new Vector2(0.001, L)); }
    const g = new LatheGeometry(pts, text ? 88 : 56), p = g.attributes.position, n = p.count, col = new Float32Array(n * 3);
    // the drums sit true on the shut joints (one continuous surface, the same noise across the joint, so no band shows
    // there); a drum over an open joint shifts by a cm or two, the kink drum by 3 cm, and the drums above follow it
    if (di > 0 && open.includes(di - 1)) { shx += (di === kink ? 0.03 : (r() - 0.5) * 0.02) * W; shz += (r() - 0.5) * 0.02 * W; }
    const off = seed * 11.3, sx = shx, sz = shz;
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), R = Math.hypot(x, z); if (R < 0.01) { p.setY(i, y + y0); col.set([0.7, 0.68, 0.64], i * 3); continue; }   // (a joint's middle; left at its own drum's height until 23 Dec 2026, it made a pale cone inside the shaft)
      const Y = y0 + y, ux = x / R, uz = z / R;
      // erosion: broad pockets, finer pits, vertical runnels (stretched noise), chips round the drum's ends
      const pocket = Math.max(0, fbm3(ux * 1.8 + off, Y * 1.6, uz * 1.8, 3) - 0.44) * 0.16;
      const pit = Math.pow(vnoise(ux * 22 + off, Y * 22, uz * 22), 4) * 0.028 + Math.pow(vnoise(ux * 9 - off, Y * 7, uz * 9), 6) * 0.03;
      const runnel = Math.pow(Math.max(0, vnoise(ux * 9 + off, Y * 0.9, uz * 9) - 0.55), 1.5) * 0.06;
      const eLo = di > 0 && open.includes(di - 1) ? y : 9, eHi = open.includes(di) ? L - y : 9, e = Math.min(eLo, eHi), chipZone = Math.max(0, 1 - e / 0.07);
      const chip = chipZone * chipZone * Math.max(0, fbm3(ux * 4 + off, Y * 3, uz * 4, 2) - 0.42) * 0.12;
      const scar = Math.pow(Math.max(0, vnoise(ux * 5 + off * 0.3, Y * 0.5, uz * 5) - 0.68), 1.2) * 0.12;
      // thin cracks (b041, b127)
      const crk = Math.max(0, 1 - Math.abs(vnoise(ux * 3 + off, Y * 0.7 + ux * 0.8, uz * 3) - 0.5) / 0.018) * (vnoise(ux * 2 - off, Y * 0.3, uz * 2) > 0.5 ? 1 : 0);
      let sound = 0; if (text) { let da = Math.atan2(uz, ux) - text[0]; da -= Math.round(da / 6.283) * 6.283; const e = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; sound = e(text[1] - Math.abs(da), -0.35, 0) * e(Y, text[2] - 0.2, text[2]) * e(text[3] + 0.2 - Y, 0, 0.2); }
      const d = W * (1 - 0.94 * sound) * calm * Math.min(0.09, pocket * 0.8 + pit * 0.8 + runnel + chip + scar + 0.006 * crk);
      let lost = 0, hol = 0; for (const [a, h, wa, wh, dp] of losses) { let da = Math.atan2(uz, ux) - a; da -= Math.round(da / 6.283) * 6.283; const q = Math.hypot(da / wa, (Y - h) / wh) + (fbm3(ux * 4 + off, Y * 4, uz * 4, 3) - 0.5) * 0.9; if (q < 1) lost = Math.max(lost, dp * Math.min(1, (1 - q) * 7) * (0.75 + 0.5 * vnoise(ux * 7, Y * 9, uz * 7))); }
      for (const [a, h, hs, dp] of sockets) { let da = Math.atan2(uz, ux) - a; da -= Math.round(da / 6.283) * 6.283; const q = Math.max(Math.abs(da * R), Math.abs(Y - h)) - hs - (vnoise(ux * 9, Y * 12, uz * 9) - 0.5) * 0.03; if (q < 0.012) { const t = Math.min(1, (0.012 - q) / 0.024); lost = Math.max(lost, dp * t); hol = Math.max(hol, t); } }
      let mend = 0; for (const [h, wh] of bands) mend = Math.max(mend, 1 - Math.min(1, Math.max(0, Math.abs(Y - h + (vnoise(ux * 3 + h, 2, uz * 3) - 0.5) * 0.08) - wh) / 0.015));
      const nr = Math.max(0.05, R - d * (1 - mend) - lost);
      p.setXYZ(i, ux * nr + sx, y + y0, uz * nr + sz);
      // colour: cream-buff, darker and browner low down, grey crust and paler fresh breaks in patches, rust stains
      const crust = W * Math.max(0, fbm3(ux * 2.5 - off, Y * 0.8, uz * 2.5, 3) - 0.5) * 2;
      const stain = W * Math.max(0, vnoise(ux * 3 + off, Y * 0.35, uz * 3) - 0.6) * 2.5;
      const low = W * Math.max(0, 1 - Y / 1.2);
      const pale = W * Math.max(0, fbm3(ux * 1.6 + off, Y * 0.45, uz * 1.6 - off, 3) - 0.52) * 3;   // fresh pale breaks in big patches
      const streak = W * Math.max(0, vnoise(ux * 7 - off, Y * 0.12, uz * 7) - 0.62) * 2.6 * calm;           // dark vertical streaks (rain runs)
      let k = (1.12 + 0.12 * pale) * (1 - 0.18 * streak) * (1 - 0.45 * crk * W) - 0.42 * Math.min(1, d / 0.035) - 0.2 * low - (e < 0.008 ? 0.14 : 0);
      const pore = W * Math.pow(vnoise(ux * 48 + off, Y * 40, uz * 48), 8) * 1.3 + Math.pow(vnoise(ux * 17 - off, Y * 15, uz * 17), 12) * 0.9 * W;   // dark pores and holes
      k *= 1 - Math.min(0.4, pore); if (W < 1 && (di > 0 && y < 0.004 || !top && y > L - 0.004)) k *= 0.8;   // (whole: the drums' fine joints)
      // big zones: ochre-orange (iron-stained, the sunlit faces of b041, b070) and cool grey (lichen crust) along the shaft
      const ochre = W * Math.max(0, fbm3(ux * 1.1 + off, Y * 0.32, uz * 1.1 + off, 3) - 0.45) * 2.4, greyZ = W * Math.max(0, fbm3(ux * 1.3 - off, Y * 0.4 + 7, uz * 1.3, 3) - 0.55) * 2.6;
      const R0 = k * (1 - crust * 0.2 + stain * 0.08 + ochre * 0.08 - greyZ * 0.16), G0 = k * (1 - crust * 0.13 - stain * 0.04 - ochre * 0.03 - greyZ * 0.1), B0 = k * (1 + crust * 0.04 + pale * 0.05 - stain * 0.2 - low * 0.08 - 0.02 - ochre * 0.1 - greyZ * 0.01);
      const f = lost > 0.012 ? (0.86 - 0.3 * Math.min(1, lost / 0.12)) * (1 - 0.45 * hol) : 1, g3 = 1.0 + 0.1 * vnoise(ux * 9, Y * 9, uz * 9);
      col[i * 3] = (R0 * (1 - mend) + g3 * 0.98 * mend) * f; col[i * 3 + 1] = (G0 * (1 - mend) + g3 * mend) * f; col[i * 3 + 2] = (B0 * (1 - mend) + g3 * 1.06 * mend) * f;
    }
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.deleteAttribute('normal'); g.deleteAttribute('uv');
    geos.push(g); y0 += L;
  });
  // weld the shut joints (same positions and colours on both rims) so the normals run smoothly across them
  const m = mergeVertices(mergeGeometries(geos), 1e-4); m.computeVertexNormals();
  m.userData.top = [shx, shz];
  return m;
}

// a broken piece of stone lying about: a flattened, faceted lump
function chunk(s, seed) {
  const r = rng(seed);
  return block(s * (1.6 + r() * 1.2), s * (0.7 + r() * 0.6), s * (1.2 + r() * 0.8), seed, { chip: s * 0.3, tone: 0.78 });
}

// a tuft of dry grass in a joint or at the platform's foot: thin blades leaning out, both faces (the stone material
// is one-sided), straw to olive (b041, b070: grass in the joints and round the slab)
function tuft(x, y, z, size, seed) {
  const r = rng(seed), pos = [], col = [], n = 7 + Math.floor(r() * 7);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, lean = 0.25 + r() * 0.6, h = size * (0.5 + r() * 0.7), w = 0.012 + r() * 0.01;
    const bx = x + Math.cos(a) * r() * size * 0.25, bz = z + Math.sin(a) * r() * size * 0.25;
    const tx = bx + Math.cos(a) * h * lean, tz = bz + Math.sin(a) * h * lean, ty = y + h * (1 - lean * 0.35);
    const px = -Math.sin(a) * w, pz = Math.cos(a) * w;
    const g = r(), dry = r() < 0.6, c0 = dry ? [0.55 + g * 0.2, 0.5 + g * 0.15, 0.3] : [0.33 + g * 0.1, 0.42 + g * 0.12, 0.18];
    const tri = [[bx - px, y - 0.02, bz - pz], [bx + px, y - 0.02, bz + pz], [tx, ty, tz]];
    for (const t of [tri, [tri[0], tri[2], tri[1]]]) for (let k = 0; k < 3; k++) { pos.push(...t[k]); const f = k === 2 ? 1.15 : 0.55; col.push(c0[0] * f, c0[1] * f, c0[2] * f); }
  }
  const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new Float32BufferAttribute(col, 3));
  geo.computeVertexNormals(); return geo;
}

// the S capital as it broke: a wedge, whole on its N side, split away in a steep uneven slope to the S (b023, b041, f069)
function broken(g, turn) {   // turn: how far the capital is turned from the world's axes
  const p = g.attributes.position, c = g.attributes.color, sx = -Math.sin(turn), sz = -Math.cos(turn);   // N in the capital's own frame
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = x * sx + z * sz, e = -x * sz + z * sx, top = 0.46 + n * 1.25 - Math.max(0, n - 0.22) * 1.6 + e * 0.12 + (fbm3(x * 6 + 3, 1, z * 6, 3) - 0.5) * 0.3;
    if (y > top) { p.setY(i, top + (y - top) * 0.12); const k = 1.05 + 0.2 * fbm3(x * 14, 2, z * 14, 2); c.setXYZ(i, Math.max(c.getX(i), 0.62) * k, Math.max(c.getY(i), 0.6) * k, Math.max(c.getZ(i), 0.55) * k); }
  }
  g.computeVertexNormals(); return g;
}

export function columns(mat, matBlocks, era = 'today') {
  const complete = era === 'complete'; W = complete ? 0.1 : 1;
  const course = (l, w, d, h, y, cx, cz, seed, o) => laid(l, w, d, h, y, cx, cz, seed, { ...o, fine: true });
  const G = new Group(), C = Math.cos(PAIR.axis), S = Math.sin(PAIR.axis);
  // local frame: u along the pair (+u to the NE), v across; world x = u*C + v*S, z = -u*S + v*C (rotation.y = axis)
  const blocks = [];
  // the platform: slabs ~1 m long in rows of ~0.8 m, 7.0 x 3.3 m, its top 0.27 m up (sunk a little in the ground)
  course(blocks, 7.0, 3.3, H.plat + 0.1, -0.1, 0, 0, 41, { rowD: 0.82, lenLo: 0.6, lenHi: 0.7, chip: 0.04, tone: 0.8, sink: 0.05 });
  for (const k of [-1, 1]) {
    const cu = k * PAIR.half;
    // the lower step; on the S column one block of the outer row is pushed out and tipped (b070)
    course(blocks, 2.6, 2.6, H.step1, H.plat, cu, 0, k > 0 ? 51 : 52, {
      rowD: 0.65, chip: 0.024, lenLo: 0.45, lenHi: 0.6, tone: 0.88,
      skip: k < 0 ? (j, c, rows) => (j === rows - 1 && c === 1 ? [0.02, 0.0, 0.14, 0.06, 0.05, -0.04] : null) : null,
    });
    course(blocks, 1.95, 1.95, H.step2, H.plat + H.step1, cu, 0, k > 0 ? 61 : 62, { rowD: 0.65, chip: 0.024, lenLo: 0.55, lenHi: 0.4, tone: 0.92 });
  }
  // the statue's pedestal in the middle of the SE side: a slab of the platform's own height, on it a block ~1.1 x 1.0 m,
  // split down the middle today; the two smaller cubes of today, one tipped against the S step, one fallen off the platform,
  // came from here or from beside it (b070), where they stood is not known
  course(blocks, 2.05, 1.6, H.plat + 0.06, -0.1, 0, 2.42, 43, { rowD: 0.8, lenLo: 0.85, lenHi: 0.3, chip: 0.04, tone: 0.84, sink: 0.04 });
  if (complete) course(blocks, 1.12, 1.0, 0.56, H.plat - 0.04, 0, 2.4, 44, { rowD: 1.0, lenLo: 0.55, lenHi: 0.02, tone: 0.92 });
  else {
    blocks.push(placed(block(0.56, 0.54, 0.98, 77, { chip: 0.07 }), -0.3, H.plat + 0.23, 2.4, 0.03, 0.02, 0.05), placed(block(0.53, 0.5, 0.96, 79, { chip: 0.08 }), 0.29, H.plat + 0.2, 2.42, -0.05, -0.02, -0.06));
    blocks.push(placed(block(0.62, 0.4, 0.5, 78, { chip: 0.06 }), -1.42, H.plat + 0.26, 1.72, 0.3, 0.32, 0.05), placed(block(0.62, 0.44, 0.46, 80, { chip: 0.06 }), 1.62, 0.17, 2.15, 0.5, 0.12, -0.16));
  }
  if (complete) { const st = kingStatue(mat, () => G.userData.onready?.()); st.position.set(2.4 * S, H.plat + 0.52, 2.4 * C); st.rotation.y = PAIR.axis + Math.PI; G.add(st); }   // on the pedestal, looking out between the columns to the open square (NW): SE of it the vaulted rooms stand 3 m off
  const bg = mergeGeometries(blocks);
  const B = new Mesh(bg, matBlocks); B.rotation.y = PAIR.axis; G.add(B);

  const WR = writtenShaft(mat, era, () => G.userData.onready?.());   // the NE shaft bears the inscription
  const caps = [], y1 = H.plat + H.step1 + H.step2;
  for (const k of [-1, 1]) {   // -1: SW, 1: NE
    const C1 = new Group(); C1.position.set(k * PAIR.half * C, y1, -k * PAIR.half * S); C1.rotation.y = PAIR.axis + (k > 0 ? 0.08 : -0.1);
    const base = new Mesh(complete ? new BufferGeometry() : scultaGeometry(k > 0 ? 'baseN' : 'baseS', { aoMin: 0.3, tint: [0.86, 0.84, 0.8] }), mat);
    const sh = new Mesh(shaft(complete ? [6.2] : k > 0 ? [1.32, 1.44, 0.695, 1.095, 0.95, 0.7] : [1.25, 1.1, 1.2, 0.9, 1.05, 0.7], k > 0 ? 5 : 9, k > 0 ? -1 : 2, complete || k > 0 ? [] : [1, 3, 4],
      complete ? [] : k > 0 ? [[-0.9, 3.7, 0.4, 0.2, 0.07], [-2.5, 5.35, 0.2, 0.12, 0.09], [1.75, 1.6, 0.6, 0.42, 0.035], [1.0, 1.35, 0.35, 0.16, 0.05]]
        : [[2.45, 4.15, 0.42, 0.24, 0.12], [-2.7, 3.35, 0.4, 0.17, 0.1], [2.2, 2.3, 0.4, 0.2, 0.06], [-2.3, 5.75, 0.17, 0.11, 0.1], [2.6, 5.4, 0.3, 0.15, 0.06]],
      complete ? [] : k > 0 ? [[2.8, 0.09]] : [[3.02, 0.06], [4.7, 0.03]], k > 0 ? [FACE, 1.2, TOP - 1.42, TOP + 0.35] : null,
      complete ? [] : k > 0 ? [[1.57, 5.4, 0.08, 0.15], [1.5, 2.26, 0.085, 0.13]] : [[1.62, 5.45, 0.075, 0.12]]), k > 0 ? WR.material : mat);
    sh.position.y = H.base;
    const cap = new Mesh(complete ? new BufferGeometry() : k > 0 ? scultaGeometry('capN', { aoMin: 0.1, aoPow: 1.7, tint: [0.95, 0.92, 0.86] }) : broken(scultaGeometry('capS', { aoMin: 0.2, aoPow: 1.4, tint: [0.95, 0.92, 0.86] }), 2.2 + PAIR.axis - 0.1), mat);
    cap.position.set(sh.geometry.userData.top[0], H.base + H.shaft - 0.01, sh.geometry.userData.top[1]); cap.rotation.y = k > 0 ? 0.12 : 2.2;
    if (complete) { cap.rotation.y = 0; base.visible = cap.visible = false; caps.push([base, cap, sh]); sh.position.y = 0; sh.scale.y = 1 + H.base / H.shaft; }
    C1.add(base, sh, cap); G.add(C1);
  }

  G.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  if (complete) {   // the whole capitals and bases come in their own file, fetched only for this state; until it is there the shafts stand
    // without them, drawn down to the step: a piece of the ruin is never shown here
    const fit = () => { const b = scultaGeometry('baseW', { aoMin: 0.45 }), c = scultaGeometry('capW', { aoMin: 0.22, aoPow: 1.3 }); for (const [x, y, z] of caps) { z.position.y = H.base; z.scale.y = 1; x.geometry = b; y.geometry = c; x.visible = y.visible = true; } G.userData.onready?.(); };
    if (hasWhole()) fit(); else G.userData.ready = loadWhole().then(fit);
    return G;
  }

  // broken pieces round the monument (b041, b010): fragments of blocks and drums in the dust
  const r = rng(808), ch = [];
  const spots = [[4.3, 0.6], [3.9, -2.1], [-4.4, 1.5], [-3.8, -1.9], [0.5, 2.6], [-1.2, -2.7], [2.2, 2.8], [5.1, -0.8]];
  for (const [u, v] of spots) { const s = 0.16 + r() * 0.2; ch.push(placed(chunk(s, Math.floor(r() * 1000)), u, groundY(u * C + v * S, -u * S + v * C) + s * 0.12, v, r() * 6, (r() - 0.5) * 0.4, (r() - 0.5) * 0.4)); }
  // (the earth drifts of passes 2-3 read as flat brown discs; the platform's sunk edge and the tufts below do the contact)
  const cm = new Mesh(mergeGeometries(ch), matBlocks); cm.rotation.y = PAIR.axis; G.add(cm);
  // grass tufts along the platform's foot, at the foot of the lower steps and in a few joints
  const tf = [], rt = rng(919);
  for (let i = 0; i < 46; i++) { const side = Math.floor(rt() * 4), t = rt() * 2 - 1; const u = side < 2 ? t * 3.55 : (side === 2 ? 3.55 : -3.55) + (rt() - 0.5) * 0.1, v = side < 2 ? (side ? 1.7 : -1.7) + (rt() - 0.5) * 0.1 : t * 1.7; tf.push(tuft(u, 0.0, v, 0.14 + rt() * 0.2, i * 13 + 1)); }
  for (let i = 0; i < 18; i++) { const k = rt() < 0.5 ? -1 : 1, side = Math.floor(rt() * 4), t = rt() * 2 - 1, e = 1.32; const u = k * PAIR.half + (side < 2 ? t * e : (side === 2 ? e : -e)), v = side < 2 ? (side ? e : -e) : t * e; tf.push(tuft(u, H.plat - 0.01, v, 0.1 + rt() * 0.12, i * 31 + 5)); }
  const tm = new Mesh(mergeGeometries(tf), matBlocks); tm.rotation.y = PAIR.axis; tm.receiveShadow = true; G.add(tm);

  G.traverse((o) => { if (o.isMesh && o !== G.children[G.children.length - 1]) { o.castShadow = true; o.receiveShadow = true; } });
  return G;
}

export function build(ctx = {}) { return columns(ctx.mat || new MeshStandardMaterial({ vertexColors: true, color: 0xf3e6d0, roughness: 0.9 }), ctx.mat || new MeshStandardMaterial({ vertexColors: true, color: 0xe9e0d0, roughness: 0.93 }), ctx.era); }
