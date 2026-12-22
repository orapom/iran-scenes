// The city's ruins as they stand. Round the columns: the excavated blocks of narrow parallel rooms seen on the
// satellite picture (geo/sat18_cols_zoom.jpg: rooms ~2 m wide inside, 6-8 m long, long axes at bearing ~70, walls
// ~0.9 m) E, N and SW of the columns, with the open trodden ground round the monument; one room in the E block keeps
// its barrel vault, a small dark arched door at its W end (b041, b023). The near walls are built stone by stone:
// pale limestone rubble, rounded and angular, in rough courses proud of a grey gypsum-and-earth mortar core (b049,
// b057, b041), their tops broken in steps with stones lying loose on them, grass on the tops, fallen stones heaped
// at their feet. Farther off (the ruin field along the turned street grid, the north rampart with its half-round
// towers) the walls are the core alone, textured with the same rubble (city-tex.js), half buried in their talus.
import {
  Mesh, BoxGeometry, CylinderGeometry, IcosahedronGeometry, Matrix4, Euler, Vector3, Quaternion, Group, InstancedMesh,
  Color, MeshStandardMaterial, MeshBasicMaterial, Shape, Path, ExtrudeGeometry, BufferGeometry, Float32BufferAttribute, DoubleSide,
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundY as groundY0, fbm, GRID, CAM } from './site.js';
import { rubbleTex, RUBBLE_TILE } from './city-tex.js';
import { WIND } from './landscape.js';

const D2R = Math.PI / 180;
// the ground's height, remembered at 5 cm (the walls' corners and faces ask for the same points many times)
const GY = new Map();
function groundY(x, z) {
  const k = Math.round(x * 20) * 1000003 + Math.round(z * 20);
  let v = GY.get(k); if (v === undefined) { v = groundY0(x, z); GY.set(k, v); }
  return v;
}
const q = new Quaternion(), q2 = new Quaternion(), e = new Euler(), M = new Matrix4(), S = new Vector3(), P = new Vector3(), Y = new Vector3(0, 1, 0);

// ------------------------------------------------------------------ stone shapes (unit size; instances scale them)
// rounded-angular blocks: an icosahedron pushed half way to a cube, then dented by noise. Near: 80 tris, smooth;
// farther: 20 tris, faceted
function stoneGeo(seed, det) {
  let g = new IcosahedronGeometry(0.5, det); g.deleteAttribute('uv'); g.deleteAttribute('normal');
  if (det > 0) g = mergeVertices(g);
  const p = g.attributes.position, h = (k) => { const s = Math.sin(seed * 91.7 + k * 37.3) * 43758.5; return s - Math.floor(s); };
  // broken, split limestone (b049, f279): a block knocked about by many flat fracture planes, so it has crisp
  // faces and arrises and no rounded pillow corners; corners and edges taken off at random depths, one or two
  // deep cuts making wedge and slab shapes, the face side (+z) a single broad split face
  const cuts = [];
  for (let k = 0; k < 9; k++) {
    const a = h(k) * 6.283, b = (h(k + 9) - 0.5) * 2.2;
    cuts.push([Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), (k < 2 ? 0.27 : 0.34) + h(k + 20) * 0.12]);
  }
  cuts.push([0.18 * (h(40) - 0.5), 0.18 * (h(41) - 0.5), 1, 0.41 + h(42) * 0.06]);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
    // all the way to a block where the fracture planes give the shape (320 tris); the coarser levels only part
    // way, so they do not read as bricks in the middle distance
    const k = det > 1 ? 1 : 0.6;
    x += (x * 0.5 / m - x) * k; y += (y * 0.5 / m - y) * k; z += (z * 0.5 / m - z) * k;
    const n = 0.97 + fbm(x * 2.2 + seed * 7.3, y * 2.2 + z * 1.9 + seed, 2) * 0.06;
    x *= n; y *= n; z *= n;
    for (const [cx, cy, cz, d] of cuts) {
      const l = Math.hypot(cx, cy, cz), t = (x * cx + y * cy + z * cz) / l - d;
      if (t > 0) { x -= cx / l * t; y -= cy / l * t; z -= cz / l * t; }
    }
    p.setXYZ(i, x, y, z);
  }
  // flat facets: broken limestone has crisp faces and arrises
  if (g.index) g = g.toNonIndexed();
  g.computeVertexNormals();
  return g;
}

// a grass tuft: blades leaning out from a root (vertex attribute aT = height along the blade, for the wind)
function tuftGeo(rnd, blades, h0, h1, r) {
  const pos = [], at = [];
  for (let b = 0; b < blades; b++) {
    const a = rnd() * 6.283, d = rnd() * r, x = Math.cos(a) * d, z = Math.sin(a) * d, h = h0 + rnd() * (h1 - h0);
    const lean = 0.2 + rnd() * 0.45, w = 0.012 + rnd() * 0.01, ca = Math.cos(a + 1.57) * w, sa = Math.sin(a + 1.57) * w;
    const tx = x + Math.cos(a) * h * lean, tz = z + Math.sin(a) * h * lean;
    pos.push(x - ca, 0, z - sa, x + ca, 0, z + sa, tx, h, tz); at.push(0, 0, 1);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new Float32BufferAttribute(at, 1));
  g.computeVertexNormals();
  return g;
}
function grassMat() {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; attribute float aT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 rW = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float sw = (sin(uWind * 2.1 + rW.x * 0.6 + rW.z * 0.4) * 0.6 + sin(uWind * 3.7 + rW.z) * 0.4) * 0.05 * aT;
        transformed.x += sw; transformed.z += sw * 0.5;`);
  };
  m.customProgramCacheKey = () => 'bsp-city-grass';
  return m;
}

// ------------------------------------------------------------------ one wall
// The top: the wall's full height worn down in broad dips, broken in steps of a course or two, lower at broken ends.
function profile(len, h, seed, rough, ends) {
  return (u) => {
    const n = fbm(u * 0.21 + seed, seed * 0.7, 3), n2 = fbm(u * 1.1 + seed * 2.3, 1.7, 2);
    let y = h * (1 - rough * Math.max(0, (n - 0.36) * 2.3));
    const eu = Math.min(ends[0] ? 99 : u, ends[1] ? 99 : len - u);
    y *= 0.45 + 0.55 * Math.min(1, eu / 1.4);
    // deep U-shaped breaks here and there, the wall down to a third of its height (b041 left, b049)
    const nb = fbm(u * 0.42 + seed * 3.3, 9.1, 2);
    if (nb > 0.58) y *= 1 - Math.min(0.68, (nb - 0.58) * 3.6);
    // ragged: single stones and short runs standing up or gone (b041, b049)
    const n3 = fbm(u * 3.1 + seed * 1.9, 4.2, 2);
    y = Math.floor(y / 0.23) * 0.23 + 0.12 + (n2 - 0.5) * 0.3 + (n3 - 0.5) * 0.32;
    return Math.max(0.12, y);
  };
}

// collects the stone, tuft and core pieces of every wall, then makes the meshes
class Builder {
  constructor(rnd) {
    this.rnd = rnd; this.core = []; this.stones = Array.from({ length: 18 }, () => []); this.tufts = [];
    this.camX = CAM.x; this.camZ = CAM.z;
  }
  // a stone: (cx, cy, cz) in the wall's frame (u along, y up from the ground, w across); the wall frame turned by yaw
  stone(W, u, y, w, sx, sy, sz, rx, ry, rz, tone, ground) {
    const r = this.rnd, x = W.ax + W.dx * u + W.nx * w, z = W.az + W.dz * u + W.nz * w;
    const gy = ground ?? (W.gy && Math.abs(w) < 0.8 ? W.gy(u) : groundY(x, z));
    e.set(rx, ry, rz); q2.setFromEuler(e); q.setFromAxisAngle(Y, W.yaw).multiply(q2);
    P.set(x, gy + y, z); S.set(sx, sy, sz); M.compose(P, q, S);
    const d = Math.hypot(x - this.camX, z - this.camZ), lod = d < 12 ? 0 : d < 26 ? 6 : 12, v = Math.floor(r() * 6);
    // the stone's colour: cream-grey, some ochre-stained, some grey-crusted, the lowest courses dirtier
    const k = r(), dirt = y < 0.45 ? 0.88 + y * 0.27 : 1;
    let R = 1, G = 0.97, B = 0.92;
    // (b049, f279: grey-weathered and lichen-dark stones among the pale ones, a few ochre, a few fresh white breaks)
    if (k < 0.1) { G = 0.92; B = 0.78; } else if (k < 0.42) { R = 0.93; G = 0.94; B = 0.93; } else if (k < 0.56) { R = 0.76; G = 0.77; B = 0.76; }
    else if (k < 0.62) { R = 0.66; G = 0.66; B = 0.63; } else if (k < 0.7) { R = 1.08; G = 1.08; B = 1.06; }
    const t = tone * dirt;
    this.stones[lod + v].push([M.elements.slice(), [R * t, G * t, B * t]]);
  }
  tuft(x, y, z, s, green) {
    const r = this.rnd;
    this.tufts.push([x, y, z, s, r() * 6.3, green]);
  }
  // a wall from A to B, h high, t thick; opts: rough (how deep the top is broken), stones (build it stone by
  // stone), ends ([broken at A, broken at B]: false where the wall runs on into a corner), talus
  wall(ax, az, bx, bz, h, t = 0.9, o = {}) {
    const r = this.rnd, len = Math.hypot(bx - ax, bz - az); if (len < 0.3) return;
    const dx = (bx - ax) / len, dz = (bz - az) / len;
    const W = { ax, az, dx, dz, nx: -dz, nz: dx, yaw: -Math.atan2(dz, dx) };
    // the ground along the wall's centre line every 25 cm (the faces and the talus use it: the field is near level
    // across a wall's thickness, and the ground is the slowest thing to ask)
    const gc = new Map();
    W.gy = (u) => { const k = Math.round(u * 4); let v = gc.get(k); if (v === undefined) { v = groundY(ax + dx * k / 4, az + dz * k / 4); gc.set(k, v); } return v; };
    const seed = r() * 40, prof = profile(len, h, seed, o.rough ?? 0.45, o.ends ?? [true, true]);
    const stones = o.stones ?? Math.hypot((ax + bx) / 2 - this.camX, (az + bz) / 2 - this.camZ) < 55;
    const inset = stones ? 0.035 : 0, tc = t - inset * 2, tone = 0.86 + r() * 0.16;
    // ---- the core: mortar and small stones (the rubble texture), its top a little under the stones' broken top
    const segs = Math.max(2, Math.ceil(len / (stones ? 0.3 : 1.1))), g = new BoxGeometry(len, 1, tc, segs, 1, 1);
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i) + len / 2, ly = p.getY(i), lz = p.getZ(i), ny = n.getY(i), nz = n.getZ(i);
      const uu = Math.min(len, Math.max(0, lx)), jag = stones ? Math.max(0, fbm(uu * 0.9 + seed * 3, lz * 2 + 5, 2) - 0.55) * 1.4 : 0;
      // far walls (core only): the top ragged across the thickness and along, never a flat box lid
      const top = stones ? prof(uu) - 0.1 + jag : prof(uu) * (0.72 + 0.5 * fbm(uu * 0.8 + seed * 3, lz * 1.6 + 5, 2));
      const yy = ly > 0 ? top : -0.7;
      // UVs in metres along the face (the courses stay level)
      if (Math.abs(nz) > 0.5) uv.setXY(i, lx / RUBBLE_TILE, yy / RUBBLE_TILE);
      else if (Math.abs(ny) > 0.5) uv.setXY(i, lx / RUBBLE_TILE, lz / RUBBLE_TILE);
      else uv.setXY(i, lz / RUBBLE_TILE + seed, yy / RUBBLE_TILE);
      const x = ax + dx * lx + W.nx * lz, z = az + dz * lx + W.nz * lz;
      p.setXYZ(i, x, W.gy(lx) + yy, z);
      const hs = Math.sin(x * 12.9898 + z * 78.233 + yy * 3.7) * 43758.5, c = tone * (yy < 0.3 ? 0.88 : 1) * (0.92 + (hs - Math.floor(hs)) * 0.14);
      col[i * 3] = c; col[i * 3 + 1] = c * 0.98; col[i * 3 + 2] = c * 0.95;
    }
    g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    this.core.push(g);
    const tk = stones ? 0.22 : 0.4, tw = o.talusW ?? 0.9 + (seed % 1) * 0.8;
    // where the upper wall has slumped, its core lies banked in a sloping heap against the faces, up to ~3/4 of
    // the height (b041 left and right, b010 foreground)
    const bank = (u) => 1 + (stones ? 2.4 : 0.8) * Math.max(0, fbm(u * 0.24 + seed * 3, 7.7, 2) - 0.48) * 2.2;
    const tH = (u) => o.talus ? prof(u) * tk * bank(u) : 0;
    if (o.talus) this.talus(W, len, prof, t, seed, tw, tk, stones, bank);
    if (!stones) return;
    // ---- face stones, course by course, on both faces
    const lean = (r() - 0.5) * 0.16;
    for (const side of [-1, 1]) {
      // two kinds of facing (b049, f279, b041): squared blocks in level courses low down (0.5-1.1 m), and above them
      // random rubble: stones of every size and shape, tilted, set loosely in a lot of mortar, no running courses
      const yLow = 0.5 + r() * 0.6;
      let y = -0.12, c = 0;
      while (y < h + 0.3) {
        const low = y < yLow, ch = low ? 0.22 + r() * 0.12 : 0.1 + r() * 0.16;
        let u = r() * 0.3 - 0.15;
        while (u < len) {
          // mixed sizes (b049, f279): now and then a big slab spanning two courses, many middling stones, some small;
          // the mortar between them shows in joints of 1.5-6 cm (wider in the rubble above)
          const big = r() < (low ? 0.1 : 0.16), L = big ? 0.42 + r() * 0.4 : low ? 0.28 + r() * 0.34 : 0.1 + Math.pow(r(), 1.4) * 0.42;
          const uc = u + L / 2, gap = low ? 0.012 + Math.pow(r(), 2) * 0.035 : 0.02 + Math.pow(r(), 1.5) * 0.08; u += L + gap;
          if (uc < 0.05 || uc > len - 0.05) continue;
          // the courses wander a little up and down along the wall; in the rubble each stone sits at its own height
          const yc = y + ch / 2 + (fbm(uc * 0.6 + seed, c * 1.3, 2) - 0.5) * 0.1 + (r() - 0.5) * (low ? 0.035 : ch * 0.7);
          const top = prof(uc);
          if (yc > top) continue;                              // above the broken top
          if (yc + ch / 2 < tH(uc) - 0.06) continue;           // buried in the talus
          const edge = yc + ch / 2 > top - 0.02;               // the topmost stone: often gone, set askew
          if (r() < (edge ? 0.25 : 0.045)) {                   // a stone fallen out: the core shows, a dark hole
            if (r() < 0.35) { const ww = side * (t / 2 + 0.02), x = ax + dx * uc + W.nx * ww, z = az + dz * uc + W.nz * ww; this.tuft(x, W.gy(uc) + yc - ch * 0.4, z, 0.4 + r() * 0.4, r() < 0.6); }
            continue;
          }
          // whole patches of facing fallen away, the core of mortar and small stones bare (b041, b023), more low
          // down where the wall has been undercut and up near the broken top
          if (fbm(uc * 0.55 + seed * 5 + side * 17, yc * 0.9 + seed, 2) + (yc > top - 0.5 ? 0.06 : 0) > 0.64) continue;
          // the faces bulge and lean where the core has settled (b041, b049): a slow swell along and up the wall
          const bulge = (fbm(uc * 0.35 + seed * 2 + side * 9, yc * 0.45, 2) - 0.5) * 0.22 + (yc / Math.max(1, h)) * lean * side;
          const d = 0.2 + r() * 0.14, out = r() * (low ? 0.03 : 0.05) + bulge, sh = low ? 0.78 + r() * 0.24 : 0.6 + r() * 0.75;
          // the rubble: squat, tall and wedge stones, tilted up to ~20 deg in the face
          const tilt = low ? 0.3 : 0.7, ar = low ? 1 : 0.7 + r() * 0.6;
          this.stone(W, uc, yc + (big ? ch * 0.35 : 0), side * (t / 2 - d / 2 + out), L * (0.9 + r() * 0.1) * ar, ch * (big ? 1.6 : sh), d,
            (r() - 0.5) * (edge ? 0.4 : 0.2), (r() - 0.5) * 0.16 + (side < 0 ? Math.PI : 0), (r() - 0.5) * (edge ? 0.45 : tilt), tone * (0.84 + r() * 0.24));
          // grass and small weeds rooted in the joints of the face (b049, f279)
          if (!low && r() < 0.022) { const ww = side * (t / 2 + 0.03), x = ax + dx * uc + W.nx * ww, z = az + dz * uc + W.nz * ww; this.tuft(x, W.gy(uc) + yc - ch * 0.5, z, 0.35 + r() * 0.45, r() < 0.7); }
          // small pinning stones wedged in the wider joints
          if (gap > 0.03 && r() < 0.6) {
            const s = 0.06 + r() * 0.06;
            this.stone(W, uc + L / 2 + gap / 2, yc + (r() - 0.5) * ch * 0.6, side * (t / 2 - 0.05 + out), s * 1.3, s, 0.1, r(), r() * 0.5 + (side < 0 ? Math.PI : 0), r(), tone * (0.8 + r() * 0.25));
          }
        }
        y += ch + 0.006; c++;
      }
    }
    // ---- the broken ends: stones across the wall's thickness
    for (const [end, us] of [[0, 1], [len, -1]]) {
      const top = prof(Math.min(len, Math.max(0, end + us * 0.2)));
      let y = -0.1;
      while (y < top - 0.05) {
        const ch = 0.17 + r() * 0.12; let w = -t / 2 + 0.02;
        while (w < t / 2 - 0.08) {
          const L = 0.22 + r() * 0.3, wc = Math.min(t / 2 - L / 2, w + L / 2); w += L + 0.02;
          if (r() < 0.08) continue;
          const d = 0.22 + r() * 0.1;
          this.stone(W, end + us * (d / 2 - 0.03 - r() * 0.05), y + ch / 2, wc, d, ch * 0.92, L * 0.92, (r() - 0.5) * 0.2, (r() - 0.5) * 0.2, (r() - 0.5) * 0.2, tone * (0.7 + r() * 0.34));
        }
        y += ch + 0.015;
      }
    }
    // ---- loose stones lying on the broken top, and grass and weeds growing there
    for (let u = 0.15; u < len - 0.1; u += 0.22 + r() * 0.3) {
      if (r() < 0.3) continue;
      const top = prof(u) - 0.1, L = 0.22 + r() * 0.26;
      this.stone(W, u, top + 0.06, (r() - 0.5) * (t - 0.3), L, 0.12 + r() * 0.12, 0.2 + r() * 0.22, (r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.5, tone * (0.68 + r() * 0.34));
      // grass and weeds thick on the tops, where dust has gathered between the stones (b041, b049, b023)
      for (let g = r() < 0.75 ? 1 + Math.floor(r() * 2.2) : 0; g > 0; g--) {
        const x = ax + dx * (u + (r() - 0.5) * 0.3) + W.nx * (r() - 0.5) * t, z = az + dz * (u + (r() - 0.5) * 0.3) + W.nz * (r() - 0.5) * t;
        this.tuft(x, groundY(x, z) + top + 0.04, z, 0.6 + r() * 0.9, r() < 0.45);
      }
    }
    // ---- fallen stones heaped at the foot, more where the top has come down
    const nF = Math.round(len * (o.talus ? 3.4 : 1.6));
    for (let i = 0; i < nF; i++) {
      const u = r() * len, drop = Math.max(0, h - prof(u)), side = r() < 0.5 ? -1 : 1;
      if (r() > 0.35 + drop * 0.5 + (o.talus ? (bank(u) - 1) * 0.5 : 0)) continue;
      const w = side * (t / 2 + 0.05 + Math.pow(r(), 1.5) * (0.7 + drop * 0.6)), s = 0.12 + Math.pow(r(), 1.5) * 0.3;
      // on the talus slope where there is one
      const bk = o.talus ? bank(u) : 1, onT = o.talus ? tH(u) * Math.max(0, 1 - (Math.abs(w) - t / 2) / (tw * (0.6 + 0.4 * bk))) : 0;
      this.stone(W, u, onT + s * 0.2 + Math.max(0, 0.25 - Math.abs(w) * 0.2) * drop, w, s * (1 + r() * 0.5), s * 0.7, s, r() * 3, r() * 6.3, r() * 3, tone * (0.64 + r() * 0.36));
      if (r() < 0.3) { const x = ax + dx * u + W.nx * w, z = az + dz * u + W.nz * w; this.tuft(x, groundY(x, z), z, 0.8 + r() * 0.8, r() < 0.5); }
    }
  }
  // the talus of a far wall: low slopes of fallen rubble either side, grassed over in parts (the rubble texture)
  talus(W, len, prof, t, seed, wid, tk, near, bank) {
    const segs = Math.max(2, Math.ceil(len / (near ? 0.7 : 1.6))), pos = [], uvs = [], col = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = len * i / segs, bk = bank(u), hT = prof(u) * tk * bk, wd = wid * (0.6 + 0.4 * bk);
      const pts = [[-t / 2 - wd, -0.12], [-t / 2 - 0.02, hT], [t / 2 + 0.02, hT], [t / 2 + wd, -0.12]];
      for (const [w, y] of pts) {
        const x = W.ax + W.dx * u + W.nx * w, z = W.az + W.dz * u + W.nz * w;
        // laid flat on the ground at a finer scale (the courses read as small tumbled stones and grit, not stripes)
        pos.push(x, W.gy(u) + y, z); uvs.push(x * 1.7 / RUBBLE_TILE + seed, z * 2.3 / RUBBLE_TILE);
        // near walls: an earthy slope (the stones lie on it as their own pieces); far: pale rubble half grassed
        // where the core has slumped the heap is pale broken mortar and rubble, not earth
        const f = fbm(x * 0.5, z * 0.5, 2), hb = near ? Math.min(1, (bk - 1) / 1.2) * (y > 0 ? 1 : 0.5) : 0;
        const c = (near ? 0.5 + f * 0.2 : 0.72 + f * 0.25) * (1 - hb) + (0.8 + f * 0.14) * hb;
        col.push(c, c * (near ? 0.93 + hb * 0.04 : 0.97), c * (near ? 0.8 + hb * 0.12 : 0.9));
      }
      if (i < segs) for (const k of [0, 2]) { const a = i * 4 + k, b = a + 1, c2 = a + 4, d = a + 5; idx.push(a, c2, b, b, c2, d); }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
    g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx);
    // both slopes face up and out; make sure the winding gives upward normals
    g.computeVertexNormals();
    const nn = g.attributes.normal; let up = 0; for (let i = 0; i < nn.count; i++) up += nn.getY(i);
    if (up < 0) { for (let i = 0; i < idx.length; i += 3) { const tmp = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = tmp; } g.setIndex(idx); g.computeVertexNormals(); }
    this.core.push(g.toNonIndexed());
  }
}

// ------------------------------------------------------------------ the vaulted room (b041, b023)
// A barrel vault ~2 m span springing 1.2 m over the dug floor, its shell 0.55 m of rubble, 6.5 m long, a W end wall
// with a door 0.76 m wide under a round head, its sill 0.55 m up (b041, b023); stones of the shell's outer face in rings, grass on its back.
function vault(B, ox, oz, yawDeg, len, coreMat) {
  const r = B.rnd, a = 1.0, th = 0.55, hs = 1.2, out = [];
  const yaw = yawDeg * D2R, dx = Math.sin(yaw), dz = -Math.cos(yaw);   // along (bearing yawDeg)
  const gy = groundY(ox + dx * len / 2, oz + dz * len / 2);
  const W = { ax: ox, az: oz, dx, dz, nx: -dz, nz: dx, yaw: -Math.atan2(dz, dx) };
  // the shell's outer form, lofted section by section (b041, b023): not a clean half tube but a lumpy rubble mass,
  // its haunches banked out where the field's earth and fallen core lie against them, low swells and hollows
  // along its back; the sections close on the end wall's outline at the W end and on a plain cap at the E end
  const R0 = a + th, NA = 22, NS = Math.max(6, Math.ceil(len / 0.3)), sk = r() * 30;
  const sec = (u) => {
    const ends = Math.min(1, u / 0.5, (len - u) / 0.5), pts = [];
    const fx = (side) => R0 + 0.55 + fbm(u * 0.7 + sk + side, 3.1, 2) * 0.5;
    pts.push([-fx(0) * (0.4 + 0.6 * ends) - R0 * (1 - ends) * 0.6, -0.7, -1]);
    pts.push([-(R0 + 0.35 + 0.25 * fbm(u * 0.9 + sk, 1.3, 2)) * (0.3 + 0.7 * ends) - R0 * (1 - ends) * 0.7, 0.35, -1]);
    for (let k = 0; k <= NA; k++) {
      const t = Math.PI * (1 - k / NA), sn = Math.sin(t), haunch = 0.62 * Math.pow(Math.max(0, 1 - sn / 0.55), 2);
      const lump = (fbm(u * 0.85 + sk, t * 1.6 + 4.2, 3) - 0.5) * 0.34 + (fbm(u * 2.3 + sk * 2, t * 4.1, 2) - 0.5) * 0.1;
      const rr = R0 + (lump + haunch) * ends;
      pts.push([Math.cos(t) * rr, hs + sn * rr, t]);
    }
    pts.push([(R0 + 0.35 + 0.25 * fbm(u * 0.9 + sk, 6.3, 2)) * (0.3 + 0.7 * ends) + R0 * (1 - ends) * 0.7, 0.35, -1]);
    pts.push([fx(9) * (0.4 + 0.6 * ends) + R0 * (1 - ends) * 0.6, -0.7, -1]);
    return pts;
  };
  const vp = [], vuv = [], vc = [], vi = [], NP = NA + 5;
  for (let i = 0; i <= NS; i++) {
    const u = len * i / NS, pts = sec(u); let arc = 0;
    pts.forEach(([x, y], k) => {
      if (k) arc += Math.hypot(x - pts[k - 1][0], y - pts[k - 1][1]);
      vp.push(x, y, u); vuv.push(u / RUBBLE_TILE, arc / RUBBLE_TILE);
      // earth and grass over the crown and the banked haunches, the rubble bare on the steeper flanks
      const earth = Math.max(0, fbm(u * 0.6 + sk, arc * 0.5, 2) - 0.42) * 2.2 * (y > hs + 0.9 || y < 0.6 ? 1 : 0.35);
      const c = 0.88 + (fbm(u * 3 + sk, arc * 3, 2) - 0.5) * 0.12, e2 = Math.min(1, earth);
      vc.push(c * (1 - e2) + 0.6 * e2, c * 0.98 * (1 - e2) + 0.56 * e2, c * 0.94 * (1 - e2) + 0.4 * e2);
    });
    if (i < NS) for (let k = 0; k < NP - 1; k++) { const A = i * NP + k, Bq = A + NP; vi.push(A, Bq, A + 1, A + 1, Bq, Bq + 1); }
  }
  // the W end: a ring from the outer section to the end wall's outline (the end wall itself carries the door)
  const ring = (u, inner) => {
    const pts = sec(u), base = vp.length / 3;
    pts.forEach(([x, y, t]) => { vp.push(x, y, u); vuv.push(x / RUBBLE_TILE, y / RUBBLE_TILE); vc.push(0.86, 0.84, 0.8); });
    pts.forEach(([x, y, t]) => {
      const q2 = inner ? (t < 0 ? [Math.sign(x) * R0, y] : [Math.cos(t) * R0, hs + Math.sin(t) * R0]) : [0, hs * 0.6];
      vp.push(q2[0], q2[1], u); vuv.push(q2[0] / RUBBLE_TILE, q2[1] / RUBBLE_TILE); vc.push(0.86, 0.84, 0.8);
    });
    for (let k = 0; k < NP - 1; k++) { const A = base + k, Bq = base + NP + k; vi.push(A, A + 1, Bq, A + 1, Bq + 1, Bq); }
  };
  ring(0, true); ring(len, false);
  const shell = new BufferGeometry();
  shell.setAttribute('position', new Float32BufferAttribute(vp, 3)); shell.setAttribute('uv', new Float32BufferAttribute(vuv, 2));
  shell.setAttribute('color', new Float32BufferAttribute(vc, 3)); shell.setIndex(vi);
  // the W end wall with its door
  const fw = new Shape();
  fw.moveTo(-a - th, -0.7); fw.lineTo(-a - th, hs); fw.absarc(0, hs, a + th, Math.PI, 0, true); fw.lineTo(a + th, -0.7); fw.closePath();
  const door = new Path(), dw = 0.38, dh = 1.22, sill = 0.55;
  door.moveTo(-dw, sill); door.lineTo(-dw, dh); door.absarc(0, dh, dw, Math.PI, 0, true); door.lineTo(dw, sill); door.closePath();
  fw.holes.push(door);
  const face = new ExtrudeGeometry(fw, { depth: 0.55, bevelEnabled: false, curveSegments: 18 }); face.translate(0, 0, -0.55);
  // the dark inside, seen through the door
  const ins = new Shape(); ins.moveTo(-a + 0.02, -0.5); ins.lineTo(-a + 0.02, hs); ins.absarc(0, hs, a - 0.02, Math.PI, 0, true); ins.lineTo(a - 0.02, -0.5); ins.closePath();
  const dark = new ExtrudeGeometry(ins, { depth: 0.3, bevelEnabled: false, curveSegments: 12 }); dark.translate(0, 0, 0.9);
  // place: shape x = across (W.n), shape y = up, extrude z = along
  const place = (g, uvScale) => {
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const sx = p.getX(i), sy = p.getY(i), sz = p.getZ(i);
      p.setXYZ(i, ox + dx * sz + W.nx * sx, gy + sy, oz + dz * sz + W.nz * sx);
      if (uv && uvScale) uv.setXY(i, uv.getX(i) / RUBBLE_TILE, uv.getY(i) / RUBBLE_TILE);
    }
    g.computeVertexNormals();
    return g;
  };
  {
    const g = place(shell, false), n = g.attributes.normal;
    // make sure the outer faces point out (the loft's winding is not checked by hand)
    let up = 0; for (let i = 0; i < n.count; i++) up += n.getY(i);
    if (up < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const tmp = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = tmp; } g.computeVertexNormals(); }
    B.core.push(g.toNonIndexed());
    const f = place(face, true); f.setAttribute('color', new Float32BufferAttribute(new Float32Array(f.attributes.position.count * 3).fill(0.9), 3));
    B.core.push(f.index ? f.toNonIndexed() : f);
  }
  const dm = new Mesh(place(dark), new MeshBasicMaterial({ color: 0x0c0a08 })); out.push(dm);
  // stones showing in the rubble where the earth has washed off: set flush in the mass, a few cm proud, tilted
  // every way (no rings: the outer face of the shell was never coursed)
  for (let i = 0; i < 90; i++) {
    const u = 0.2 + r() * (len - 0.4), pts = sec(u), k = 2 + Math.floor(r() * (NA + 1)), [px, py, t] = pts[k], s2 = 0.14 + Math.pow(r(), 1.5) * 0.24;
    const rr = Math.hypot(px, py - hs) + 0.01;
    B.stone(W, u, py - Math.sin(t) * 0.05, px - Math.cos(t) * 0.05, s2 * (1 + r() * 0.4), s2 * 0.6, s2, Math.PI / 2 - t + (r() - 0.5) * 0.3, r() * 6.3, (r() - 0.5) * 0.3, 0.66 + r() * 0.22, gy);
  }
  const R = R0 + 0.05;
  // voussoirs round the door, and the end wall's face stones
  for (let k = 0; k < 9; k++) {
    const t = Math.PI * (k + 0.5) / 9, rr = dw + 0.14;
    B.stone(W, -0.6, dh + Math.sin(t) * rr, Math.cos(t) * rr, 0.3, 0.26, 0.16, Math.PI / 2 - t, 0, 0, 0.85 + r() * 0.2, gy);
  }
  for (let y = -0.1; y < hs + a + th - 0.1;) {
    const ch = 0.17 + r() * 0.1; let w = -a - th;
    while (w < a + th) {
      const L = 0.2 + r() * 0.3, wc = w + L / 2; w += L + 0.02;
      const yc = y + ch / 2, rr = Math.hypot(wc, Math.max(0, yc - hs));
      if (rr > a + th - 0.08 || (Math.abs(wc) < dw + 0.28 && ((yc < dh && yc > sill - 0.12) || Math.hypot(wc, yc - dh) < dw + 0.28))) continue;
      if (r() < 0.06) continue;
      B.stone(W, -0.56 + r() * 0.04, yc, wc, 0.2, ch * 0.92, L * 0.92, (r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.12, 0.75 + r() * 0.3, gy);
    }
    y += ch + 0.015;
  }
  // grass on the vault's back
  for (let i = 0; i < 170; i++) {
    const u = 0.1 + r() * (len - 0.2), pts = sec(u), [px, py] = pts[2 + Math.floor(Math.pow(r(), 0.8) * (NA + 1))], x = ox + dx * u + W.nx * px, z = oz + dz * u + W.nz * px;
    B.tuft(x, gy + py - 0.03, z, 0.8 + r() * 1.1, r() < 0.55);
  }
  return out;
}

// ------------------------------------------------------------------ a block of narrow parallel rooms
// origin at the block's corner; rooms side by side along bearing `vb`, each `len` long along bearing `ub`
function rooms(B, ox, oz, ub, vb, n, len, h, o = {}) {
  const r = B.rnd, U = [Math.sin(ub * D2R), -Math.cos(ub * D2R)], V = [Math.sin(vb * D2R), -Math.cos(vb * D2R)];
  const at = (u, v) => [ox + U[0] * u + V[0] * v, oz + U[1] * u + V[1] * v];
  const pitch = 2.1 + 0.9, skip = o.skip ?? [];
  // the long walls between the rooms
  for (let k = 0; k <= n; k++) {
    if (skip.includes('L' + k)) continue;
    const v = k * pitch, l0 = r() < 0.3 ? r() * 1.5 : 0, l1 = len - (r() < 0.3 ? r() * 2 : 0);
    const hk = h * (0.7 + r() * 0.55), tk = 0.9 + r() * 0.5, tw = 0.35 + r() * 0.5;
    // a breach now and then: the wall broken through to a low stump of rubble (b041, b010)
    if (r() < 0.4 && l1 - l0 > 4) {
      const b0 = l0 + 1.2 + r() * (l1 - l0 - 3.6), b1 = b0 + 0.8 + r() * 1.4;
      B.wall(...at(l0, v), ...at(b0, v), hk, tk, { rough: 0.6, ends: [l0 > 0, true], talus: true, talusW: tw });
      B.wall(...at(b0 + 0.1, v), ...at(b1 - 0.1, v), 0.35 + r() * 0.3, tk, { rough: 0.9, ends: [true, true], talus: true, talusW: tw + 0.3 });
      B.wall(...at(b1, v), ...at(l1, v), hk * (0.75 + r() * 0.3), tk, { rough: 0.6, ends: [true, l1 < len], talus: true, talusW: tw });
    } else B.wall(...at(l0, v), ...at(l1, v), hk, tk, { rough: 0.6, ends: [l0 > 0, l1 < len], talus: true, talusW: tw });
  }
  // the end walls across them (the W one with a gap where a door was, and broken)
  for (const [u, nm] of [[0, 'A'], [len, 'B']]) {
    if (skip.includes(nm)) continue;
    const segs = [];
    for (let k = 0; k < n; k++) if (!skip.includes(nm + k)) segs.push(k);
    // runs of rooms whose end wall stands, as one wall each
    let s = 0;
    while (s < segs.length) {
      let e2 = s; while (e2 + 1 < segs.length && segs[e2 + 1] === segs[e2] + 1) e2++;
      // long end walls broken into lengths of different heights with breaches down to low stumps between them
      // (b010: the wall behind the columns stands in broken piers, not one even band)
      const v0 = segs[s] * pitch, v1 = (segs[e2] + 1) * pitch, tk = 1.0 + r() * 0.4;
      for (let a0 = v0; a0 < v1 - 0.2;) {
        const a1 = Math.min(v1, a0 + 3 + r() * 4.5), last = a1 >= v1 - 0.3;
        B.wall(...at(u, a0), ...at(u, last ? v1 : a1), h * (0.55 + r() * 0.65), tk, { rough: 0.6, ends: [a0 > v0, !last], talus: true, talusW: 0.35 + r() * 0.5 });
        if (last) break;
        const g = 0.8 + r() * 1.4, b1 = Math.min(v1, a1 + g);
        B.wall(...at(u, a1 + 0.1), ...at(u, b1 - 0.1), 0.3 + r() * 0.35, tk, { rough: 0.9, ends: [true, true], talus: true, talusW: 0.8 });
        a0 = b1;
      }
      s = e2 + 1;
    }
  }
  return at;
}

export function city(stoneMat, rnd) {
  const G = new Group(), B = new Builder(rnd);
  const t0 = performance.now(), rt = rubbleTex(512), tTex = performance.now() - t0;
  const coreMat = new MeshStandardMaterial({ color: new Color('#fff4e0').multiplyScalar(1.25), map: rt.map, normalMap: rt.normalMap, roughness: 0.96, vertexColors: true });

  // ---- the blocks round the columns (satellite, b041, b070)
  // E block: 7 rooms, their W end wall across the view ~10 m behind the columns
  rooms(B, 9.6, -11.2, 70, 160, 7, 7.5, 2.2);
  // S block, 3-6 m SE of the monument (satellite: dark rooms at x 2..10, z 2..9): the vault in its first room, seen
  // between the columns from b041's spot (NW) and right of them from b023's (WNW), its door in the W end
  // the vault runs ~125 (b041: its door end faces the NW spot squarely, its flank going away right of it; b023)
  const atS = rooms(B, 1.6, 3.4, 70, 160, 3, 7.2, 2.1, { skip: ['A0', 'A1', 'L0', 'L1', 'L2'] });
  // its door 2 m along the room from the block's W end (b041: just left of the right column from the NW spot)
  const [vx, vz] = atS(2.3, 1.6);
  // broken rubble piers and heaps between the vault and the monument's base (b041: 1-1.8 m stumps behind the right base)
  B.wall(...atS(0.1, 0.1), ...atS(0.2, 1.1), 1.7, 1.1, { rough: 0.8, talus: true, talusW: 0.6 });
  B.wall(...atS(0.4, 2.3), ...atS(0.3, 3.4), 1.2, 1.0, { rough: 0.9, talus: true, talusW: 0.8 });
  B.wall(...atS(-0.2, 4.4), ...atS(1.9, 4.6), 0.9, 1.0, { rough: 0.9, talus: true, talusW: 0.7 });
  G.add(...vault(B, vx, vz, 125, 6.6, coreMat));
  // NE block, between the street and the N blocks (b010: rooms and stumps right up to the monument, b041 left)
  rooms(B, -1.0, -19.5, 70, 160, 4, 8, 1.9, { skip: ['B1', 'L2'] });
  // N block: two rows of rooms
  rooms(B, 1.5, -41, 70, 160, 6, 8, 1.7, { skip: ['B2', 'B3'] });
  rooms(B, 10.6, -44.5, 70, 160, 5, 8.5, 1.5, { skip: ['L5'] });
  // SW block: two rows, to the right of the classic frame (in it on a phone)
  rooms(B, -17.5, 5.5, 70, 160, 4, 6, 1.7, { skip: ['A1', 'A2'] });
  rooms(B, -11.2, 3.2, 70, 160, 4, 6.5, 1.9, { skip: ['B'] });
  // the walls edging the open ground round the columns, and the near broken walls in front (b010's foreground)
  B.wall(-13, -9.2, -1.5, -12.6, 1.5, 0.9, { rough: 0.6 });
  B.wall(-14.5, -6.5, -12.8, -16, 1.1, 0.85, { rough: 0.7 });
  B.wall(-9.5, -15.5, -3.2, -17.3, 0.9, 0.8, { rough: 0.7 });
  B.wall(-15.5, 1.6, -14.6, 4.4, 0.6, 0.8, { rough: 0.8 });

  // the middle field (b010: rooms and walls all across the field out to ~100 m, lower and half buried farther off)
  for (const [x, z, n, l, h] of [[34, -30, 4, 7, 1.3], [40, -12, 3, 6, 1.1], [52, -46, 5, 8, 1.2], [58, -22, 4, 7, 1.0], [30, 9, 3, 6, 1.2], [70, -6, 5, 8, 1.0], [76, -40, 4, 9, 0.9], [46, 18, 3, 7, 1.0],
    [26, -21, 3, 6.5, 1.2], [30, -52, 5, 8, 1.0], [62, -62, 4, 7, 0.9], [90, -22, 4, 8, 0.8], [96, -54, 3, 7, 0.8], [112, -4, 5, 8, 0.8], [86, 8, 3, 6, 0.8]]) {
    rooms(B, x, z, 70, 160, n, l, h, { skip: ['L' + Math.floor(rnd() * n), 'B' + Math.floor(rnd() * n)] });
  }
  const tNear = performance.now();
  // ---- the ruin field: low broken lines along the turned grid, half buried in their own talus
  const c = Math.cos(GRID), s = Math.sin(GRID);
  for (let i = 0; i < 170; i++) {
    const u = -250 + rnd() * 900, v = -320 + rnd() * 560;     // grid coordinates: u along bearing 55, v along 145
    const x = u * c + v * s, z = -u * s + v * c;
    if (Math.hypot(x - 2, z + 12) < 45 || Math.hypot(x - 520, z + 190) < 75) continue;
    const along = rnd() < 0.5, L = 6 + rnd() * 30, h = 0.3 + rnd() * 0.6;
    const dx = along ? c : s, dz = along ? -s : c;
    // broken into lengths with gaps
    for (let a0 = 0; a0 < L;) {
      const l = 2 + rnd() * 7, a1 = Math.min(L, a0 + l);
      B.wall(x + dx * a0, z + dz * a0, x + dx * a1, z + dz * a1, h * (0.6 + rnd() * 0.6), 0.8 + rnd() * 0.4, { rough: 0.7, talus: true, talusW: 1.2 + rnd() * 1.2, stones: false });
      a0 = a1 + 1.5 + rnd() * 5;
    }
  }
  // ---- the north rampart: a rubble wall ~5.5 m with half-round towers every ~11.5 m (satellite, b021, f182), as it
  // stands: breached, its top broken down unevenly, some towers standing near full height, others slumped to stumps
  const RAMP = [[428, -288], [662, -267], [750, -215]];
  for (let k = 0; k < RAMP.length - 1; k++) {
    const [ax, az] = RAMP[k], [bx, bz] = RAMP[k + 1], L = Math.hypot(bx - ax, bz - az), ex = (bx - ax) / L, ez = (bz - az) / L;
    for (let a0 = 0; a0 < L;) {
      const l = Math.min(L - a0, 10 + rnd() * 28), hh = 2.6 + rnd() * 3.2;
      B.wall(ax + ex * a0, az + ez * a0, ax + ex * (a0 + l), az + ez * (a0 + l), hh, 2.4, { rough: 0.75, stones: false, ends: [true, true], talus: true, talusW: 2.5 + rnd() * 2 });
      a0 += l + (rnd() < 0.55 ? 2 + rnd() * 7 : 0.01);
    }
    const n = Math.floor(L / 11.5), nx = (bz - az) / L, nz = -(bx - ax) / L;   // the outward side (N)
    for (let i = 0; i <= n; i++) {
      const t = (i + 0.5) / (n + 1), x = ax + (bx - ax) * t - nx * 2.2, z = az + (bz - az) * t - nz * 2.2;
      const th = rnd() < 0.3 ? 1.2 + rnd() * 1.5 : 3.2 + rnd() * 3.4, rr = 3.4 + rnd() * 0.6;
      const tw = new CylinderGeometry(rr * 0.94, rr, th, 18, 3), p = tw.attributes.position, uv = tw.attributes.uv;
      // the top broken, not a flat drum
      for (let j = 0; j < p.count; j++) {
        const ang = Math.atan2(p.getZ(j), p.getX(j));
        if (p.getY(j) > th / 2 - 0.01) p.setY(j, th / 2 - (fbm(ang * 1.3 + i * 3.1, i, 2) * 1.6) * Math.min(1, th / 3));
        uv.setXY(j, ang * 3.8 / RUBBLE_TILE, p.getY(j) / RUBBLE_TILE);
      }
      tw.translate(x, groundY(x, z) + th / 2 - 0.6, z);
      tw.setAttribute('color', new Float32BufferAttribute(new Float32Array(p.count * 3).fill(0.8 + rnd() * 0.16), 3));
      B.core.push(tw.toNonIndexed());
    }
  }

  const tField = performance.now();
  // ---- meshes: the cores in one mesh, the stones in 12 instanced meshes (6 shapes x 3 distances), the tufts
  const cores = mergeGeometries(B.core.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); return n; }));
  const cm = new Mesh(cores, coreMat); cm.castShadow = cm.receiveShadow = true; G.add(cm);
  // within 12 m 320 tris (crisp fracture faces), to 26 m 80, beyond 20
  const geos = [2, 1, 0].flatMap((det) => [0, 1, 2, 3, 4, 5].map((k) => stoneGeo(k + 1, det)));
  // past 26 m a stone is a few pixels: a plain matt stone (no triplanar detail) costs far less
  const farStone = new MeshStandardMaterial({ color: new Color('#e0d8c8'), roughness: 0.93 });
  const col = new Color();
  B.stones.forEach((list, k) => {
    if (!list.length) return;
    const im = new InstancedMesh(geos[k], k < 12 ? stoneMat : farStone, list.length);
    list.forEach(([m, c2], i) => { M.fromArray(m); im.setMatrixAt(i, M); im.setColorAt(i, col.setRGB(c2[0], c2[1], c2[2])); });
    im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); G.add(im);
  });
  if (B.tufts.length) {
    const tg = tuftGeo(rnd, 22, 0.08, 0.26, 0.09), tm = new InstancedMesh(tg, grassMat(), B.tufts.length);
    B.tufts.forEach(([x, y, z, sc, ry, green], i) => {
      e.set(0, ry, 0); q.setFromEuler(e); P.set(x, y, z); S.set(sc, sc * (0.7 + (i % 5) * 0.12), sc); M.compose(P, q, S); tm.setMatrixAt(i, M);
      col.setRGB(0.55, 0.47, 0.28); if (green) col.lerp(new Color(0.2, 0.26, 0.09), 0.75); col.multiplyScalar(0.8 + (i % 7) * 0.05); tm.setColorAt(i, col);
    });
    tm.receiveShadow = true; G.add(tm);
  }
  GY.clear();
  G.userData.counts = { ms: Math.round(performance.now() - t0), texMs: Math.round(tTex), nearMs: Math.round(tNear - t0 - tTex), fieldMs: Math.round(tField - tNear), stones: B.stones.map((l) => l.length), tufts: B.tufts.length, coreTris: cores.attributes.position.count / 3 };
  return G;
}
