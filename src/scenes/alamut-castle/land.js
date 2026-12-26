// The land round the crag: the valley floor at Gazor Khan by the car park (y ≈ 0 at the camera), the slope of
// orchards climbing to the foot of the rock, the hillside behind it, bare pinkish badland hills to the west (left)
// cut by gullies, terraced fields and more orchards to the east (right), and far off the high Alborz ridges with
// snow left on their tops. The phone's camera stands further back on the village side, so the ground runs on behind us.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Color, MathUtils } from 'three';
import { ROCK, footY } from './rock.js';

const smooth = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function makeLand(noise2, fbm) {
  const hn = noise2(8101, 256), gn = noise2(8102, 128), vn = noise2(8103, 64);
  const ridged = (x, z, oct) => { let s = 0, a = 0.5, f = 1, nrm = 0; for (let i = 0; i < oct; i++) { s += a * (1 - Math.abs(hn(x * f, z * f) * 2 - 1)); nrm += a; a *= 0.5; f *= 2.03; } return s / nrm; };
  // the rock's foot along x, so the slope meets it
  const rockFoot = (x) => footY(MathUtils.clamp(x - ROCK.x0, 0, ROCK.L));
  // the green spur where the slab's east end meets the hillside: the castle's one approach climbs it to the gate. A
  // ridge from the gate (20, -668) down to the south-east, gentle near the top, steeper below, rounded across.
  function spurH(x, z) {
    const sx = x - 20, sz = z + 668, t = sx * 0.69 + sz * 0.72, d = -sx * 0.72 + sz * 0.69;
    if (t < -40 || t > 520) return -1e9;
    const ridge = t < 0 ? 186 + t * 2.5 : t < 170 ? 186 - 0.24 * t : 145.2 - 0.55 * (t - 170);
    const ad = Math.abs(d + 8 * Math.sin(t * 0.012));
    return ridge - 0.62 * ad * ad / (ad + 22) + (fbm(vn, x * 0.02 + 3, z * 0.02, 3) - 0.5) * 7 * Math.min(1, ad / 15 + 0.3);
  }
  function heightAt(x, z) { return Math.max(heightAt0(x, z), spurH(x, z)); }
  // the bare folded hills behind the crag (beyond the slab's back slope), as bare as the west
  const behind = (x, z) => smooth(-760, -1000, z) * (1 - smooth(300, 700, x));
  function heightAt0(x, z) {
    // the valley floor and the slope up to the rock
    const up = smooth(-70, -640, z);
    let y = rockFoot(x) * Math.pow(up, 1.15) + 4 * smooth(-60, 60, z) * 0;
    // behind the rock the hill goes on rising; the slab's east end runs into it
    y += 40 * smooth(-660, -950, z) + 30 * smooth(-900, -1500, z);
    y += smooth(120, 260, x) * smooth(-420, -720, z) * 30;
    // west: bare badland hills, scored by gullies
    const west = x > -230 ? 0 : smooth(-300, -560, x + (fbm(gn, z * 0.004, 3, 2) - 0.5) * 120);
    if (west > 0) y += west * (12 + 85 * smooth(-300, -1400, z)) * (0.6 + 0.8 * ridged(x * 0.005, z * 0.005, 4));
    // further west and behind: tiers of higher bare hills, then the mountains
    if (x < -500 && z < -900) y += smooth(-500, -1400, x) * smooth(-900, -2200, z) * 260 * (0.6 + 0.6 * ridged(x * 0.0015 + 4, z * 0.0015, 4));
    if (x > 500 && z < -900) y += smooth(500, 1400, x) * smooth(-900, -2200, z) * 200 * (0.6 + 0.6 * ridged(x * 0.0015 + 9, z * 0.0015, 4));
    // east: terraced hills
    const east = x < 160 ? 0 : smooth(230, 520, x + (fbm(gn, z * 0.004 + 9, 1, 2) - 0.5) * 140);
    if (east > 0) y += east * (12 + 80 * smooth(-200, -1100, z)) * (0.8 + 0.4 * fbm(hn, x * 0.003, z * 0.003, 3));
    // behind the phone's camera: the valley dips to the river and rises again to the village
    y += -14 * smooth(90, 300, z) + 22 * smooth(380, 640, z);
    // small undulation everywhere, rougher on the bare hills
    y += (fbm(hn, x * 0.02, z * 0.02, 3) - 0.5) * (3 + 10 * west);
    if (west > 0) y += (ridged(x * 0.02 + 5, z * 0.02, 3) - 0.6) * 9 * west;
    if (west > 0) y -= Math.pow(1 - ridged(x * 0.011 + 2, z * 0.004, 3), 2) * 22 * west;   // gullies
    // badlands: knife-edged spurs between V-shaped gullies running down the slopes, in two sizes
    const bad = Math.max(west, behind(x, z));
    if (bad > 0) {
      const wx = x + (fbm(gn, x * 0.004, z * 0.004 + 5, 2) - 0.5) * 160, wz = z + (fbm(gn, x * 0.004 + 9, z * 0.004, 2) - 0.5) * 160;
      y += (Math.pow(ridged(wx * 0.007, wz * 0.0035 + 3, 3), 2.2) - 0.35) * 24 * bad;
      y += (Math.pow(ridged(wx * 0.026 + 7, wz * 0.012, 2), 2.5) - 0.3) * 5 * bad;
    }
    // the deep saddle behind the castle as seen from the views (c18, stan_image012): the near hills fall away along the
    // line of sight beyond the crag, so the valley shows deep and the far Alborz ridge stands clear over the walls
    { const perp = Math.abs(-0.64 * (x - 139) + 0.76 * (z + 507)), sd = smooth(820, 90, perp) * smooth(-780, -1050, z) * smooth(-3200, -2400, z);
      if (sd > 0) y = y * (1 - 0.75 * sd) - 70 * sd; }
    return y;
  }
  // what covers the ground: 'orchard' (under the cherries), 'field', 'bare' (badland), 'road', 'steppe'
  const roadD = (x, z) => {
    // the road comes in from the left foreground, passes the car park in front of us and climbs off to the right
    const zr = -28 + x * 0.12 + 12 * Math.sin(x * 0.01);
    return Math.abs(z - zr);
  };
  // the open ground in front of each camera: a hay meadow at the village edge (desktop), a lane and field (phone)
  const CLEAR = [[14, -212, 62, 46], [-16, 92, 50, 60]];
  const openAt = (x, z) => { let o = 0; for (const [cx, cz, rx, rz] of CLEAR) o = Math.max(o, smooth(1, 0.7, Math.hypot((x - cx) / rx, (z - cz) / rz))); return o; };
  const orchardAt = (x, z) => (1 - openAt(x, z)) * orchardAt0(x, z);
  const orchardAt0 = (x, z) => {
    if (z > 90 && z < 520) {   // behind us (the phone's foreground): the orchards and gardens of the village
      return smooth(90, 130, z) * (1 - smooth(470, 520, z)) * smooth(0.36, 0.44, fbm(vn, x * 0.009 + 7, z * 0.009, 3)) * (1 - smooth(300, 420, Math.abs(x)));
    }
    if (z > -40 || z < -660) return 0;
    const band = smooth(-40, -90, z) * (1 - smooth(-560, -640, z));
    const sides = 1 - smooth(260, 340, Math.abs(x - 20));
    const gaps = smooth(0.38, 0.46, fbm(vn, x * 0.008 + 4, z * 0.008, 3));   // fields and gaps between the orchards
    return band * sides * gaps;
  };
  let laneD = () => 1e9;
  const setLanes = (f) => { laneD = f; };
  const KNOWN = new Map(), HEX = (h) => { let c = KNOWN.get(h); if (!c) KNOWN.set(h, c = new Color(h)); return c; };   // (each tone read once, not once for every point)
  function colourAt(x, z, y, ny, c) {
    const west = smooth(-290, -520, x + (fbm(gn, z * 0.004, 3, 2) - 0.5) * 120), east = smooth(230, 480, x);
    const n1 = fbm(vn, x * 0.01, z * 0.01, 3), n2 = fbm(gn, x * 0.03, z * 0.03, 2), n3 = fbm(hn, x * 0.0025 + 3, z * 0.0025, 3);
    // the base: dry khaki-pink steppe, mottled with dark cushions of thorn and patches of grass
    c.copy(HEX('#a8937a')).lerp(TMP.copy(HEX('#9c8a6a')), n2 * 0.6).lerp(TMP.copy(HEX('#7c7a52')), smooth(0.5, 0.7, fbm(vn, x * 0.05 + 3, z * 0.05, 2)) * 0.5);
    { const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; c.multiplyScalar(0.9 + 0.14 * (h - Math.floor(h))); }
    // the orchard floor: green grass in the shade of the trees; fields: brighter green and yellow strips
    const orch = orchardAt(x, z), open = openAt(x, z);
    if ((z < -30 && z > -680) || z > 90) {
      const fld = smooth(0.45, 0.6, fbm(vn, x * 0.004 + 11, z * 0.02, 2)) * (1 - west) * (1 - orch);
      c.lerp(TMP.copy(HEX(n1 > 0.5 ? '#7f8f3d' : '#a39a55')), fld * 0.8);
    }
    c.lerp(TMP.copy(HEX('#4f6030')).lerp(TMP2.copy(HEX('#64703a')), n2), orch * 0.95);
    // the badlands: pink, ochre and red-brown bands of bare marl, pale where the gullies cut
    const bare = Math.max(west, behind(x, z));
    if (bare > 0) {
      // the marl beds of the Alamut badlands: red-brown, ochre, grey-green and pale bands, near level, of uneven
      // thickness, warped a little; dark scrub on the gentler slopes; gullies in shade-dark, spurs pale
      const yy = y + (fbm(gn, x * 0.003, z * 0.003, 2) - 0.5) * 40;
      const b1 = Math.sin(yy * 0.11 + n3 * 3) * 0.5 + 0.5, b2 = Math.sin(yy * 0.37 + 1.3) * 0.5 + 0.5, b3 = Math.sin(yy * 0.045 + 2) * 0.5 + 0.5;
      TMP.copy(HEX('#a98a72')).lerp(TMP2.copy(HEX('#8f5f4a')), smooth(0.6, 0.85, b1) * 0.75).lerp(TMP2.copy(HEX('#b9a27c')), smooth(0.55, 0.8, b3) * 0.5)
        .lerp(TMP2.copy(HEX('#8d8c72')), smooth(0.75, 0.95, b2) * smooth(0.4, 0.6, b3) * 0.6).lerp(TMP2.copy(HEX('#cdbda4')), smooth(0.85, 0.97, b2) * 0.4);
      TMP.lerp(TMP2.copy(HEX('#6f6c48')), smooth(0.88, 0.97, ny) * smooth(0.45, 0.65, n2) * 0.55);   // scrub and grass on the flats
      TMP.multiplyScalar(0.8 + 0.3 * ridged(x * 0.011 + 2, z * 0.004, 3));
      c.lerp(TMP, bare);
    }
    if (east > 0) {   // terraced fields and orchards on the east hills
      const terr = Math.sin(y * 0.6) > 0.2 ? 1 : 0.5;
      TMP.copy(HEX(n1 > 0.55 ? '#6f8037' : n1 > 0.45 ? '#9a9a58' : '#a48e70')).multiplyScalar(0.92 + 0.08 * terr);
      c.lerp(TMP, east * 0.85);
    }
    // the meadow in front of us: dry grass, a greener strip
    c.lerp(TMP.copy(HEX(n1 > 0.52 ? '#8f8a4e' : '#a39a62')), open * 0.85);
    // the road and the car park: packed pale earth and gravel
    const rd = roadD(x, z), park = smooth(26, 14, Math.hypot(x - 8, (z + 22) * 1.4));
    c.lerp(TMP.copy(HEX('#b3a28c')), Math.max(smooth(5.5, 3.5, rd), park) * (z < 200 ? 1 : 0));
    // the lanes: packed dirt with two wheel ruts and a grassy middle strip, a worn verge
    const ld = (z > -320 && z < 160 && Math.abs(x) < 140) ? laneD(x, z) : 1e9;
    if (ld < 3.5) {
      c.lerp(TMP.copy(HEX('#a08c78')).multiplyScalar(0.92 + 0.12 * n2), smooth(3.2, 2.0, ld));
      c.lerp(TMP.copy(HEX('#7d6c5c')), smooth(0.35, 0.1, Math.abs(ld - 0.85)) * 0.5);
      c.lerp(TMP.copy(HEX('#8a8450')), smooth(0.35, 0.1, ld) * 0.4);
    }
    // the spur: dry, stony ground as in stan_image020 and c10 (summer): thin straw-brown grass, green only in patches in
    // the hollows, bare red-brown earth and grey scree where it is steep or worn, broken by ledges of the rock
    { const sp = spurH(x, z) - heightAt0(x, z);
      if (sp > -2) {
        const k = smooth(-2, 6, sp), f1 = fbm(vn, x * 0.045 + 5, z * 0.045, 3), f2 = fbm(gn, x * 0.13, z * 0.13, 2), f3 = fbm(hn, x * 0.06, z * 0.06, 3);
        TMP.copy(HEX('#8e8058')).lerp(TMP2.copy(HEX('#9d8f63')), f2);                                         // straw grass
        TMP.lerp(TMP2.copy(HEX('#6d7440')), smooth(0.56, 0.7, f1) * 0.7);                                // green in the hollows
        TMP.lerp(TMP2.copy(HEX('#8c6a54')), smooth(0.5, 0.64, f3) * 0.75);                              // bare red-brown earth
        TMP.lerp(TMP2.copy(HEX('#8a8078')), smooth(0.62, 0.74, fbm(vn, x * 0.11 + 9, z * 0.11, 2)) * 0.6);   // grey scree
        TMP.lerp(TMP2.copy(HEX('#8f725f')), smooth(0.9, 0.75, ny) * 0.7);                               // steep: earth and loose stone
        TMP.multiplyScalar(0.84 + 0.26 * f2);
        c.lerp(TMP, k * 0.97);
      } }
    // the scree at the rock's foot: fallen blocks and grey-brown rubble
    c.lerp(TMP.copy(HEX('#857066')), smooth(-560, -620, z) * (1 - smooth(-680, -720, z)) * 0.7);
    // steep ground: bare earth
    c.lerp(TMP.copy(HEX('#9a7f6a')), smooth(0.8, 0.6, ny) * 0.6);
    return c;
  }
  const TMP = new Color(), TMP2 = new Color();

  // the mesh: fine near the camera and the rock, coarser out to the sides and far away
  // the drawn surface itself: the height of the mesh's own triangles at x, z, so that paths, stones and floors sit on
  // what is seen (the mesh is coarser than heightAt)
  let grid = null;
  const find = (a, v, up) => { let lo = 0, hi = a.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (up ? a[m] <= v : a[m] >= v) lo = m; else hi = m - 1; } return lo; };
  function groundY(x, z) {
    if (!grid) return heightAt(x, z);
    const { xs, zs, P, NX } = grid; if (x < xs[0] || x > xs[NX - 1] || z > zs[0] || z < zs[zs.length - 1]) return heightAt(x, z);
    const i = find(xs, x, true), j = find(zs, z, false), u = (x - xs[i]) / (xs[i + 1] - xs[i]), v = (z - zs[j]) / (zs[j + 1] - zs[j]);
    const Y = (a, b) => P[((j + b) * NX + i + a) * 3 + 1];
    // (split along b-c, as the index below)
    return u + v <= 1 ? Y(0, 0) + (Y(1, 0) - Y(0, 0)) * u + (Y(0, 1) - Y(0, 0)) * v : Y(1, 1) + (Y(0, 1) - Y(1, 1)) * (1 - u) + (Y(1, 0) - Y(1, 1)) * (1 - v);
  }
  function* terrainGeometry() {
    const xs = [], zs = [];
    // (nothing behind the phone's camera at z = 120 is ever seen)
    for (let x = -2600; x <= 2600;) { xs.push(x); const a = Math.abs(x); x += a < 260 ? 5.5 : a < 1500 ? (x < 0 ? 11 : 18) : 30; }
    for (let z = 150; z >= -2600;) { zs.push(z); z -= z > -720 ? 4.6 : z > -1900 ? 11 : 30; }
    const NX = xs.length, NZ = zs.length, P = new Float32Array(NX * NZ * 3), UV = new Float32Array(NX * NZ * 2);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = xs[i], z = zs[j];
      P[k * 3] = x; P[k * 3 + 1] = heightAt(x, z); P[k * 3 + 2] = z; UV[k * 2] = x / 6; UV[k * 2 + 1] = z / 6;
    }
    grid = { xs, zs, P, NX }; yield;
    const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let q = 0;
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; idx[q++] = a; idx[q++] = b; idx[q++] = c; idx[q++] = b; idx[q++] = d; idx[q++] = c; }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(UV, 2));
    g.setIndex(new Uint32BufferAttribute(idx, 1)); g.computeVertexNormals();
    const nrm = g.attributes.normal, C = new Float32Array(NX * NZ * 3), c = new Color();
    yield; for (let k = 0; k < NX * NZ; k++) { if (k % 22000 === 21999) yield; colourAt(P[k * 3], P[k * 3 + 2], P[k * 3 + 1], nrm.getY(k), c); C[k * 3] = c.r; C[k * 3 + 1] = c.g; C[k * 3 + 2] = c.b; }
    g.setAttribute('color', new Float32BufferAttribute(C, 3));
    yield; const BA = new Float32Array(NX * NZ);
    for (let k = 0; k < NX * NZ; k++) { const x = P[k * 3], z = P[k * 3 + 2]; BA[k] = Math.max(smooth(-290, -520, x + (fbm(gn, z * 0.004, 3, 2) - 0.5) * 120), behind(x, z)) * (spurH(x, z) > P[k * 3 + 1] - 2 ? 0 : 1); }
    g.setAttribute('aBare', new Float32BufferAttribute(BA, 1));
    return g;
  }

  // the south side of the valley, behind the set views' cameras (only added when exploring): fields by the river, then
  // folded bare hills rising to meet the ring of ranges
  function southGeometry() {
    const xs = [], zs = [146]; for (let x = -2700; x <= 2700; x += Math.abs(x) < 700 ? 22 : 50) xs.push(x); for (let z = 160; z < 2900; z += z < 700 ? 22 : 50) zs.push(z);
    const P = [], C = [], UV = [], B = [], idx = [], c = new Color(), c2 = new Color(), NX = xs.length;
    for (const z of zs) for (const x of xs) {
      const up = smooth(420, 1300, z), y = heightAt(x, z) - (z < 150 ? 0.6 : 0) + up * (30 + 230 * Math.pow(ridged(x * 0.0011 + 2, z * 0.0011, 4), 1.6)) * (1 - 0.75 * smooth(2100, 2800, z));
      const bare = Math.max(smooth(430, 640, z), smooth(-290, -520, x), smooth(230, 480, x)), n = fbm(vn, x * 0.004, z * 0.004, 3);
      c.set('#6f7a48').lerp(c2.set('#a08c68'), smooth(0.4, 0.65, n)); c2.set('#a98a72').lerp(TMP.set('#8f5f4a'), smooth(0.45, 0.7, n) * 0.7).lerp(TMP.set('#8d8c72'), smooth(0.5, 0.7, fbm(gn, x * 0.01, z * 0.01, 2)) * 0.5); c.lerp(c2, bare);
      P.push(x, y, z); C.push(c.r, c.g, c.b); UV.push(x / 6, z / 6); B.push(bare);
    }
    for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < NX; i++) { const a = j * NX + i; idx.push(a, a + NX, a + 1, a + 1, a + NX, a + NX + 1); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('uv', new Float32BufferAttribute(UV, 2)); g.setAttribute('aBare', new Float32BufferAttribute(B, 1));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  // the far ridges of the Alborz: a ring of ranges all round, from 2.6 to 9 km out, rocky grey-mauve and brown, ridged
  // and gullied, snow on the high tops and in the gullies; low behind the crag (the photos show sky over it), higher to
  // the sides. (A ring, not a band: no straight edge ever shows.)
  function mountainGeometry() {
    const NA = 900, NR = 80, P = [], C = [], idx = [], CX = -60, CZ = -500;
    const c = new Color(), rockC = new Color('#7a6c68'), rock2 = new Color('#8c7563'), snow = new Color('#eef0f2');
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {
      const th = i / NA * Math.PI * 2, v = j / (NR - 1), rad = 2600 + 6600 * Math.pow(v, 1.3);
      const x = CX + Math.cos(th) * rad, z = CZ + Math.sin(th) * rad;
      const prof = smooth(3200, 6800, rad) * (1 - 0.3 * smooth(8000, 9200, rad));
      const ridge = Math.pow(ridged(x * 0.00022 + 3, z * 0.00022 + 1.3, 5), 2.1) * 1.25;
      const side = 0.3 + 0.7 * smooth(600, 2600, Math.abs(x - CX + (z - CZ) * 0.3));
      let y = (ridge * 2100 + ridged(x * 0.0016, z * 0.0016, 4) * 420 + ridged(x * 0.005 + 2, z * 0.005, 3) * 110) * prof * side;
      // gullies down the faces and sharp crests
      y -= (1 - ridged(x * 0.0019 + 7, z * 0.0019, 3)) * 220 * prof;
      y = Math.max(0, y) + 30;
      P.push(x, y * 0.7 + 20, z);
      const gul = ridged(x * 0.004, z * 0.004, 3);
      c.copy(rockC).lerp(rock2, fbm(gn, x * 0.001, z * 0.001, 2)).multiplyScalar(0.72 + 0.4 * gul);
      // snow on the high crests and, lower down, lying in the gullies between bare ribs (c18)
      const rib = ridged(x * 0.0024 + 5, z * 0.0024 + 2, 3), gully = smooth(0.62, 0.4, rib);
      const sn = smooth(1150, 1600, y + (gully - 0.5) * 700) * (0.35 + 0.65 * gully) + smooth(1700, 2100, y) * 0.5;
      c.lerp(snow, Math.min(1, sn) * 0.95);
      C.push(c.r, c.g, c.b);
      if (j < NR - 1) { const a = j * NA + i, b = j * NA + (i + 1) % NA, cc = a + NA, d = b + NA; idx.push(a, b, cc, b, d, cc); }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
    g.setAttribute('uv', new Float32BufferAttribute(P.flatMap((v, i) => i % 3 === 1 ? [] : [v / 90]), 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  return { heightAt, groundY, spurH, orchardAt, openAt, setLanes, roadD, terrainGeometry, southGeometry, mountainGeometry };
}
