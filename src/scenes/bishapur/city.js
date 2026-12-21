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
  // a few flat fracture faces cut off at random (broken, split limestone), the face side (+z) flattest
  const cuts = [];
  for (let k = 0; k < 4; k++) {
    const a = h(k) * 6.283, b = (h(k + 9) - 0.5) * 2.6;
    cuts.push([Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), 0.39 + h(k + 20) * 0.09]);
  }
  cuts.push([0.1 * (h(40) - 0.5), 0.1 * (h(41) - 0.5), 1, 0.42 + h(42) * 0.05]);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), k = 0.93 + 0.07 * h(30);
    x += (x * 0.5 / m - x) * k; y += (y * 0.5 / m - y) * k; z += (z * 0.5 / m - z) * k;
    const n = 0.95 + fbm(x * 2.2 + seed * 7.3, y * 2.2 + z * 1.9 + seed, 2) * 0.1;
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
    // ragged: single stones and short runs standing up or gone (b041, b049)
    const n3 = fbm(u * 3.1 + seed * 1.9, 4.2, 2);
    y = Math.floor(y / 0.23) * 0.23 + 0.12 + (n2 - 0.5) * 0.3 + (n3 - 0.5) * 0.32;
    return Math.max(0.12, y);
  };
}

// collects the stone, tuft and core pieces of every wall, then makes the meshes
class Builder {
  constructor(rnd) {
    this.rnd = rnd; this.core = []; this.stones = Array.from({ length: 12 }, () => []); this.tufts = [];
    this.camX = CAM.x; this.camZ = CAM.z;
  }
  // a stone: (cx, cy, cz) in the wall's frame (u along, y up from the ground, w across); the wall frame turned by yaw
  stone(W, u, y, w, sx, sy, sz, rx, ry, rz, tone, ground) {
    const r = this.rnd, x = W.ax + W.dx * u + W.nx * w, z = W.az + W.dz * u + W.nz * w;
    const gy = ground ?? (W.gy && Math.abs(w) < 0.8 ? W.gy(u) : groundY(x, z));
    e.set(rx, ry, rz); q2.setFromEuler(e); q.setFromAxisAngle(Y, W.yaw).multiply(q2);
    P.set(x, gy + y, z); S.set(sx, sy, sz); M.compose(P, q, S);
    const d = Math.hypot(x - this.camX, z - this.camZ), lod = d < 26 ? 0 : 6, v = Math.floor(r() * 6);
    // the stone's colour: cream-grey, some ochre-stained, some grey-crusted, the lowest courses dirtier
    const k = r(), dirt = y < 0.45 ? 0.88 + y * 0.27 : 1;
    let R = 1, G = 0.97, B = 0.92;
    if (k < 0.12) { G = 0.92; B = 0.78; } else if (k < 0.55) { R = 0.95; G = 0.95; B = 0.93; } else if (k < 0.64) { R = 1.07; G = 1.07; B = 1.05; }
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
      const top = prof(uu) - (stones ? 0.1 - jag : 0);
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
    if (o.talus) this.talus(W, len, prof, t, seed, tw, tk, stones);
    if (!stones) return;
    // ---- face stones, course by course, on both faces
    const lean = (r() - 0.5) * 0.16;
    for (const side of [-1, 1]) {
      let y = -0.12, c = 0;
      while (y < h + 0.3) {
        const ch = (c < 2 ? 0.22 : 0.15) + r() * 0.13;
        let u = r() * 0.3 - 0.15;
        while (u < len) {
          const big = r() < 0.08, L = big ? 0.5 + r() * 0.3 : (c < 2 ? 0.28 : 0.2) + Math.pow(r(), 1.4) * 0.4, uc = u + L / 2; u += L + 0.008 + r() * 0.02;
          if (uc < 0.05 || uc > len - 0.05) continue;
          // the courses wander a little up and down along the wall
          const yc = y + ch / 2 + (fbm(uc * 0.6 + seed, c * 1.3, 2) - 0.5) * 0.1 + (r() - 0.5) * 0.035;
          const top = prof(uc);
          if (yc > top) continue;                              // above the broken top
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
          const d = 0.2 + r() * 0.14, out = r() * 0.025 + bulge, sh = 0.86 + r() * 0.16;
          this.stone(W, uc, yc + (big ? ch * 0.3 : 0), side * (t / 2 - d / 2 + out), L * (0.93 + r() * 0.1), ch * (big ? 1.5 : sh), d,
            (r() - 0.5) * (edge ? 0.4 : 0.16), (r() - 0.5) * 0.12 + (side < 0 ? Math.PI : 0), (r() - 0.5) * (edge ? 0.4 : 0.14), tone * (0.86 + r() * 0.2));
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
    const nF = Math.round(len * (o.talus ? 2.6 : 1.6));
    for (let i = 0; i < nF; i++) {
      const u = r() * len, drop = Math.max(0, h - prof(u)), side = r() < 0.5 ? -1 : 1;
      if (r() > 0.35 + drop * 0.5) continue;
      const w = side * (t / 2 + 0.05 + Math.pow(r(), 1.5) * (0.7 + drop * 0.6)), s = 0.12 + Math.pow(r(), 1.5) * 0.3;
      // on the talus slope where there is one
      const onT = o.talus ? prof(u) * tk * Math.max(0, 1 - (Math.abs(w) - t / 2) / tw) : 0;
      this.stone(W, u, onT + s * 0.2 + Math.max(0, 0.25 - Math.abs(w) * 0.2) * drop, w, s * (1 + r() * 0.5), s * 0.7, s, r() * 3, r() * 6.3, r() * 3, tone * (0.64 + r() * 0.36));
      if (r() < 0.3) { const x = ax + dx * u + W.nx * w, z = az + dz * u + W.nz * w; this.tuft(x, groundY(x, z), z, 0.8 + r() * 0.8, r() < 0.5); }
    }
  }
  // the talus of a far wall: low slopes of fallen rubble either side, grassed over in parts (the rubble texture)
  talus(W, len, prof, t, seed, wid, tk, near) {
    const segs = Math.max(2, Math.ceil(len / (near ? 0.7 : 1.6))), pos = [], uvs = [], col = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = len * i / segs, hT = prof(u) * tk;
      const pts = [[-t / 2 - wid, -0.12], [-t / 2 - 0.02, hT], [t / 2 + 0.02, hT], [t / 2 + wid, -0.12]];
      for (const [w, y] of pts) {
        const x = W.ax + W.dx * u + W.nx * w, z = W.az + W.dz * u + W.nz * w;
        // laid flat on the ground at a finer scale (the courses read as small tumbled stones and grit, not stripes)
        pos.push(x, W.gy(u) + y, z); uvs.push(x * 1.7 / RUBBLE_TILE + seed, z * 2.3 / RUBBLE_TILE);
        // near walls: an earthy slope (the stones lie on it as their own pieces); far: pale rubble half grassed
        const f = fbm(x * 0.5, z * 0.5, 2), c = near ? 0.5 + f * 0.2 : 0.72 + f * 0.25;
        col.push(c, c * (near ? 0.93 : 0.97), c * (near ? 0.8 : 0.9));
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
  // profile in (across, up): legs and the round shell
  const sh = new Shape();
  sh.moveTo(-a - th, -0.7); sh.lineTo(-a - th, hs); sh.absarc(0, hs, a + th, Math.PI, 0, true); sh.lineTo(a + th, -0.7);
  sh.lineTo(a, -0.7); sh.lineTo(a, hs); sh.absarc(0, hs, a, 0, Math.PI, false); sh.lineTo(-a, -0.7); sh.closePath();
  const shell = new ExtrudeGeometry(sh, { depth: len, bevelEnabled: false, curveSegments: 18 });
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
  for (const g of [place(shell, true), place(face, true)]) {
    const c = new Float32Array(g.attributes.position.count * 3).fill(0.9); g.setAttribute('color', new Float32BufferAttribute(c, 3));
    B.core.push(g.index ? g.toNonIndexed() : g);
  }
  const dm = new Mesh(place(dark), new MeshBasicMaterial({ color: 0x0c0a08 })); out.push(dm);
  // the shell's outer face: rings of stones laid radially
  const R = a + th + 0.03;
  for (let u = 0.1; u < len - 0.1;) {
    const L = 0.24 + r() * 0.3; u += L / 2;
    for (let th0 = 0.05; th0 < Math.PI - 0.05;) {
      const hh = (0.18 + r() * 0.1) / R, tc = th0 + hh / 2; th0 += hh + 0.01;
      if (r() < 0.12) continue;
      const w = Math.cos(tc) * R, y = hs + Math.sin(tc) * R;
      B.stone(W, u, y - 0.1, w, L * 0.94, 0.24, hh * R * 0.92, Math.PI / 2 - tc + (r() - 0.5) * 0.1, 0, 0, 0.7 + r() * 0.25, gy);
    }
    u += L / 2 + 0.02;
  }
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
  for (let i = 0; i < 90; i++) {
    const u = r() * len, t = 0.5 + r() * 2.1, w = Math.cos(t) * R, x = ox + dx * u + W.nx * w, z = oz + dz * u + W.nz * w;
    B.tuft(x, gy + hs + Math.sin(t) * R + 0.08, z, 0.8 + r(), r() < 0.6);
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
      B.wall(...at(u, segs[s] * pitch), ...at(u, (segs[e2] + 1) * pitch), h * (0.75 + r() * 0.45), 1.0 + r() * 0.4, { rough: 0.6, ends: [false, false], talus: true, talusW: 0.35 + r() * 0.5 });
      s = e2 + 1;
    }
  }
  return at;
}

export function city(stoneMat, rnd) {
  const G = new Group(), B = new Builder(rnd);
  const t0 = performance.now(), rt = rubbleTex(512), tTex = performance.now() - t0;
  const coreMat = new MeshStandardMaterial({ color: new Color('#e9e2d3'), map: rt.map, normalMap: rt.normalMap, roughness: 0.96, vertexColors: true });

  // ---- the blocks round the columns (satellite, b041, b070)
  // E block: 7 rooms, their W end wall across the view ~10 m behind the columns
  rooms(B, 9.6, -11.2, 70, 160, 7, 7.5, 2.2);
  // S block, 3-6 m SE of the monument (satellite: dark rooms at x 2..10, z 2..9): the vault in its first room, seen
  // between the columns from b041's spot (NW) and right of them from b023's (WNW), its door in the W end
  const atS = rooms(B, 1.6, 3.4, 70, 160, 3, 7.2, 2.1, { skip: ['A0', 'L0', 'L1'] });
  const [vx, vz] = atS(0, 1.5);
  G.add(...vault(B, vx, vz, 70, 6.8, coreMat));
  // N block: two rows of rooms
  rooms(B, 1.5, -41, 70, 160, 6, 8, 1.7, { skip: ['B2', 'B3'] });
  rooms(B, 10.6, -44.5, 70, 160, 5, 8.5, 1.5, { skip: ['L5'] });
  // SW block: two rows, to the right of the classic frame (in it on a phone)
  rooms(B, -17.5, 5.5, 70, 160, 4, 6, 1.7, { skip: ['A1', 'A2'] });
  rooms(B, -11.2, 3.2, 70, 160, 4, 6.5, 1.9, { skip: ['B'] });
  // the walls edging the open ground round the columns, and the near broken walls in front (b010's foreground)
  B.wall(-13, -9.2, -1.5, -12.6, 1.5, 0.9, { rough: 0.6 });
  B.wall(-1.5, -12.6, 1.6, -20.5, 1.3, 0.9, { rough: 0.6, ends: [false, true] });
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
  // ---- meshes: the cores in one mesh, the stones in 12 instanced meshes (6 shapes x near/far), the tufts
  const cores = mergeGeometries(B.core.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); return n; }));
  const cm = new Mesh(cores, coreMat); cm.castShadow = cm.receiveShadow = true; G.add(cm);
  const geos = [0, 1, 2, 3, 4, 5].map((k) => stoneGeo(k + 1, 1)).concat([0, 1, 2, 3, 4, 5].map((k) => stoneGeo(k + 1, 0)));
  // past 26 m a stone is a few pixels: a plain matt stone (no triplanar detail) costs far less
  const farStone = new MeshStandardMaterial({ color: new Color('#e0d8c8'), roughness: 0.93 });
  const col = new Color();
  B.stones.forEach((list, k) => {
    if (!list.length) return;
    const im = new InstancedMesh(geos[k], k < 6 ? stoneMat : farStone, list.length);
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
