// The city's ruins as they stand: low walls of rubble laid in gypsum mortar, broken to ragged tops, round the
// columns (the rooms on both sides of the street, the vaulted chamber to the E, as in b010, b023, b041) and in long
// straight lines across the ruin field along the turned street grid; the restored north rampart with its
// half-round towers beside the palace. Walls are merged into one mesh each for stone and for mortar-rich rubble.
import { Mesh, BoxGeometry, CylinderGeometry, Matrix4, Euler, Vector3, Quaternion, SphereGeometry, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundY, fbm, GRID } from './site.js';

const q = new Quaternion(), e = new Euler(), M = new Matrix4(), S = new Vector3(1, 1, 1), P = new Vector3();

// a wall from (x0, z0) to (x1, z1), h high and t thick, its top broken by noise (and sunk into the ground)
function wallGeo(x0, z0, x1, z1, h, t, seed, rough = 0.45) {
  const len = Math.hypot(x1 - x0, z1 - z0), segs = Math.max(2, Math.round(len / 0.7));
  const g = new BoxGeometry(len, h + 0.6, t, segs, 1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    if (y > 0) {
      const u = (x / len + 0.5) * len;
      const drop = (fbm(u * 0.35 + seed, seed * 1.7, 3) - 0.35) * h * rough * 2 + (fbm(u * 1.8 + seed, 3.1, 2) - 0.5) * 0.25;
      p.setY(i, y - Math.max(0, drop));
    }
    p.setZ(i, p.getZ(i) * (1 + (fbm(x * 0.6 + seed, y * 0.6, 2) - 0.5) * 0.25));
  }
  g.computeVertexNormals();
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, base = Math.min(groundY(x0, z0), groundY(x1, z1), groundY(cx, cz));
  e.set(0, -Math.atan2(z1 - z0, x1 - x0), 0); q.setFromEuler(e); P.set(cx, base + (h + 0.6) / 2 - 0.6, cz);
  g.applyMatrix4(M.compose(P, q, S));
  return g;
}

// a barrel-vaulted chamber, half buried (b023, b041: the vault to the E of the columns)
function vaultGeo(x, z, rot, w, l, seed) {
  const y = groundY(x, z);
  const shell = new CylinderGeometry(w / 2 + 0.6, w / 2 + 0.6, l, 16, 1, true, 0, Math.PI);
  const p = shell.attributes.position;
  for (let i = 0; i < p.count; i++) { const n = 1 + (fbm(p.getX(i) * 0.8 + seed, p.getY(i) * 0.8, 2) - 0.5) * 0.12; p.setXYZ(i, p.getX(i) * n, p.getY(i), p.getZ(i) * n); }
  shell.rotateZ(Math.PI / 2); shell.rotateX(-Math.PI / 2);
  shell.rotateY(rot); shell.translate(x, y - 0.4, z); shell.computeVertexNormals();
  const end = new BoxGeometry(w + 1.4, w / 2 + 0.8, 0.8); end.rotateY(rot); end.translate(x + Math.sin(rot) * l / 2, y + 0.0, z + Math.cos(rot) * l / 2);
  return [shell, end];
}

export function city(rubbleMat, rnd) {
  const geos = [];
  const W = (x0, z0, x1, z1, h, t = 0.9, r = 0.45) => geos.push(wallGeo(x0, z0, x1, z1, h * (Math.hypot((x0 + x1) / 2, (z0 + z1) / 2) < 40 ? 0.7 : 1), t, geos.length * 3.7 + 1, r));
  // ---- round the columns (from b010: rooms left of the street, a wall across behind, walls close at the right)
  W(-12, -9, 2, -9.5, 1.8); W(2, -9.5, 2.5, -20, 1.6); W(-12, -9, -12.5, -22, 1.4);
  W(-9, -13, -1, -13.2, 1.2, 0.8); W(-20, -6, -13, -6, 1.0, 0.7);
  W(9, -18, 9.5, -3, 1.9, 1.0, 0.5); W(9.6, 1.5, 10, 14, 2.1, 1.0, 0.5);      // the long wall across the view behind the columns
  W(10, -6, 22, -6.5, 1.7); W(10, 6, 21, 6.5, 1.9); W(21, -6.5, 21.5, 6.5, 1.5);
  W(3, 6.5, 9, 6.6, 1.6, 0.9); W(5, 9, 5.3, 17, 2.4, 1.1, 0.3); W(5.3, 17, 14, 17.5, 2.0);
  W(-6, 4.5, -2.5, 6, 0.8, 1.2, 0.6);     // the low rubble heap in the near foreground (b010 bottom)
  W(-9, 7, -9.5, 15, 1.1); W(-9.5, 15, -1, 15.5, 1.3);
  const vs = vaultGeo(13, 2.5, Math.PI / 2, 3.4, 6, 5); geos.push(...vs);
  // ---- the ruin field: long lines along the turned grid, broken into lengths, lower further off
  const c = Math.cos(GRID), s = Math.sin(GRID);
  for (let i = 0; i < 170; i++) {
    const u = -250 + rnd() * 900, v = -320 + rnd() * 560;     // grid coordinates: u along bearing 55, v along 145
    const x = u * c + v * s, z = -u * s + v * c;
    if (Math.hypot(x, z) < 30 || Math.hypot(x - 520, z + 190) < 75) continue;
    const along = rnd() < 0.5, L = 6 + rnd() * 30, h = 0.5 + rnd() * 1.6;
    const dx = along ? c : s, dz = along ? -s : c;
    W(x, z, x + dx * L, z + dz * L, h, 0.8 + rnd() * 0.5, 0.55);
  }
  // ---- the north rampart: a rubble wall ~5.5 m with half-round towers every ~11.5 m (satellite, b021, f182)
  const RAMP = [[428, -288], [662, -267], [750, -215]];
  const towers = [];
  for (let k = 0; k < RAMP.length - 1; k++) {
    const [ax, az] = RAMP[k], [bx, bz] = RAMP[k + 1], L = Math.hypot(bx - ax, bz - az);
    W(ax, az, bx, bz, 5.5, 2.4, 0.18);
    const n = Math.floor(L / 11.5), nx = (bz - az) / L, nz = -(bx - ax) / L;   // the outward side (N)
    for (let i = 0; i <= n; i++) {
      const t = (i + 0.5) / (n + 1), x = ax + (bx - ax) * t - nx * 2.2, z = az + (bz - az) * t - nz * 2.2;
      const tw = new CylinderGeometry(3.7, 3.9, 6.2, 14); tw.translate(x, groundY(x, z) + 2.5, z); towers.push(tw);
    }
  }
  const all = mergeGeometries([...geos.map((g) => g.index ? g.toNonIndexed() : g).map((g) => { g.deleteAttribute('uv'); return g; }), ...towers.map((g) => { const n = g.toNonIndexed(); n.deleteAttribute('uv'); return n; })]);
  const mesh = new Mesh(all, rubbleMat); mesh.castShadow = mesh.receiveShadow = true;
  // stones lying about near the camera
  const G = new Group(); G.add(mesh);
  const st = new SphereGeometry(1, 6, 4), stones = [];
  for (let i = 0; i < 120; i++) {
    const a = rnd() * Math.PI * 2, d = 3 + rnd() * 26, x = -14.9 + 8 + Math.cos(a) * d, z = -1.8 + Math.sin(a) * d;
    if (Math.hypot(x, z) < 3.5) continue;
    const r = 0.12 + Math.pow(rnd(), 2) * 0.35, g = st.clone(); g.scale(r * (1 + rnd() * 0.6), r * 0.7, r); g.rotateY(rnd() * 3); g.translate(x, groundY(x, z) + r * 0.2, z); stones.push(g);
  }
  const sm = new Mesh(mergeGeometries(stones.map((g) => { const n = g.toNonIndexed(); n.deleteAttribute('uv'); return n; })), rubbleMat); sm.castShadow = sm.receiveShadow = true; G.add(sm);
  return G;
}
