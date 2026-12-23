// The city's ruins as they stand, away from the columns: the ruin field's low broken lines along the turned street grid, half buried in their
// talus, their walls the core alone, textured with rubble (city-tex.js); the north rampart with its half-round towers (city/wall.js). The
// rooms round the columns are in rooms/, put in here.
import {
  Mesh, BoxGeometry, IcosahedronGeometry, Matrix4, Euler, Vector3, Quaternion, Group, InstancedMesh,
  Color, MeshStandardMaterial, MeshBasicMaterial, Shape, Path, ExtrudeGeometry, BufferGeometry, Float32BufferAttribute, DoubleSide,
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundY as groundY0, fbm, GRID, CAM } from './site.js';
import { rubbleTex, RUBBLE_TILE } from './city-tex.js';
import { WIND } from './landscape.js';
import { cityWall } from './city/wall.js';
import { across, trackAt } from './bank/course.js';
import { rooms } from './rooms/index.js';
import { rng } from '../../tex.js';
import { digDist } from './dig.js';
import { taken } from './neighbours/plan.js';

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
    this.rnd = rnd; this.low = []; this.core = []; this.stones = Array.from({ length: 18 }, () => []); this.tufts = [];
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

// in steps, a rest between them
export function* city(stoneMat, rnd) {
  const G = new Group(), B = new Builder(rnd);
  const t0 = performance.now(), rt = rubbleTex(512), tTex = performance.now() - t0;
  const coreMat = new MeshStandardMaterial({ color: new Color('#fff4e0').multiplyScalar(1.25), map: rt.map, normalMap: rt.normalMap, roughness: 0.96, vertexColors: true });

  // ---- round the columns: the measured rooms, lanes and bath, their own files (rooms/)
  const ROOMS = yield* rooms(stoneMat, rng(2664)); G.add(ROOMS);
  yield; const tNear = performance.now();
  // ---- the ruin field: low broken lines along the turned grid, half buried in their own talus
  const c = Math.cos(GRID), s = Math.sin(GRID);
  for (let i = 0; i < 170; i++) {
    const u = -250 + rnd() * 900, v = -320 + rnd() * 560;     // grid coordinates: u along bearing 55, v along 145
    const x = u * c + v * s, z = -u * s + v * c;
    if (Math.hypot(x - 2, z + 12) < 52 || Math.hypot(x - 520, z + 190) < 75) continue;
    const along = rnd() < 0.5, L = 6 + rnd() * 30, h = 0.3 + rnd() * 0.6;
    const dx = along ? c : s, dz = along ? -s : c;
    // broken into lengths with gaps
    for (let a0 = 0; a0 < L;) {
      const l = 2 + rnd() * 7, a1 = Math.min(L, a0 + l);
      const n0 = B.core.length, away = across(x + dx * a0, z + dz * a0) || across(x + dx * a1, z + dz * a1) || Math.min(trackAt(x + dx * a0, z + dz * a0), trackAt(x + dx * (a0 + a1) / 2, z + dz * (a0 + a1) / 2), trackAt(x + dx * a1, z + dz * a1)) < 3 || [0, 0.5, 1].some((t) => taken(x + dx * (a0 + (a1 - a0) * t), z + dz * (a0 + (a1 - a0) * t), 2));   // (none on the tracks, none beyond the river's bank, none in the buildings round the palace)
      B.wall(x + dx * a0, z + dz * a0, x + dx * a1, z + dz * a1, h * (0.6 + rnd() * 0.6), 0.8 + rnd() * 0.4, { rough: 0.7, talus: true, talusW: 1.2 + rnd() * 1.2, stones: false }); if (away) B.core.length = n0; else B.low.push([x + dx * a0, z + dz * a0, x + dx * a1, z + dz * a1]);
      a0 = a1 + 1.5 + rnd() * 5;
    }
  }
  // ---- the north rampart with its half-round towers: ./city/wall.js, one outline for both states
  G.add(cityWall('today'));

  yield; const tField = performance.now();
  // ---- meshes: the cores in one mesh, the stones in 12 instanced meshes (6 shapes x 3 distances), the tufts
  const cores = mergeGeometries(B.core.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); return n; }));
  const cm = new Mesh(cores, coreMat); cm.castShadow = cm.receiveShadow = true; G.add(cm);
  // within 12 m 320 tris (crisp fracture faces), to 26 m 80, beyond 20
  const geos = [2, 1, 0].flatMap((det) => [0, 1, 2, 3, 4, 5].map((k) => stoneGeo(k + 1, det)));
  // past 26 m a stone is a few pixels: a plain matt stone (no triplanar detail) costs far less
  const farStone = new MeshStandardMaterial({ color: new Color('#e0d8c8'), roughness: 0.93 });
  const col = new Color(); yield;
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
  GY.clear(); G.userData.low = B.low;   // the field's low walls (bank/gate.js: in the way of a visitor)
  G.userData.rooms = ROOMS.userData; G.userData.counts = { ms: Math.round(performance.now() - t0), texMs: Math.round(tTex), nearMs: Math.round(tNear - t0 - tTex), fieldMs: Math.round(tField - tNear), stones: B.stones.map((l) => l.length), tufts: B.tufts.length, coreTris: cores.attributes.position.count / 3 };
  return G;
}
