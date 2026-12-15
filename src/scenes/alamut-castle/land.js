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
  function heightAt(x, z) {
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
  function colourAt(x, z, y, ny, c) {
    const west = smooth(-290, -520, x + (fbm(gn, z * 0.004, 3, 2) - 0.5) * 120), east = smooth(230, 480, x);
    const n1 = fbm(vn, x * 0.01, z * 0.01, 3), n2 = fbm(gn, x * 0.03, z * 0.03, 2), n3 = fbm(hn, x * 0.0025 + 3, z * 0.0025, 3);
    // the base: dry khaki-pink steppe, mottled with dark cushions of thorn and patches of grass
    c.set('#a8937a').lerp(TMP.set('#9c8a6a'), n2 * 0.6).lerp(TMP.set('#7c7a52'), smooth(0.5, 0.7, fbm(vn, x * 0.05 + 3, z * 0.05, 2)) * 0.5);
    { const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; c.multiplyScalar(0.9 + 0.14 * (h - Math.floor(h))); }
    // the orchard floor: green grass in the shade of the trees; fields: brighter green and yellow strips
    const orch = orchardAt(x, z), open = openAt(x, z);
    if ((z < -30 && z > -680) || z > 90) {
      const fld = smooth(0.45, 0.6, fbm(vn, x * 0.004 + 11, z * 0.02, 2)) * (1 - west) * (1 - orch);
      c.lerp(TMP.set(n1 > 0.5 ? '#7f8f3d' : '#a39a55'), fld * 0.8);
    }
    c.lerp(TMP.set('#4f6030').lerp(TMP2.set('#64703a'), n2), orch * 0.95);
    // the badlands: pink, ochre and red-brown bands of bare marl, pale where the gullies cut
    if (west > 0) {
      const band = Math.sin(y * 0.09 + n3 * 6) * 0.5 + 0.5;
      TMP.set('#b8937c').lerp(TMP2.set('#9d6b58'), smooth(0.55, 0.8, band)).lerp(TMP2.set('#cdb69b'), smooth(0.4, 0.15, band) * 0.6);
      TMP.lerp(TMP2.set('#8a8a62'), smooth(0.92, 0.98, ny) * 0.35);   // a little grass on the flats
      TMP.multiplyScalar(0.78 + 0.32 * ridged(x * 0.011 + 2, z * 0.004, 3));   // gullies dark, spurs pale
      c.lerp(TMP, west);
    }
    if (east > 0) {   // terraced fields and orchards on the east hills
      const terr = Math.sin(y * 0.6) > 0.2 ? 1 : 0.5;
      TMP.set(n1 > 0.55 ? '#6f8037' : n1 > 0.45 ? '#9a9a58' : '#a48e70').multiplyScalar(0.92 + 0.08 * terr);
      c.lerp(TMP, east * 0.85);
    }
    // the meadow in front of us: dry grass, a greener strip
    c.lerp(TMP.set(n1 > 0.52 ? '#8f8a4e' : '#a39a62'), open * 0.85);
    // the road and the car park: packed pale earth and gravel
    const rd = roadD(x, z), park = smooth(26, 14, Math.hypot(x - 8, (z + 22) * 1.4));
    c.lerp(TMP.set('#b3a28c'), Math.max(smooth(5.5, 3.5, rd), park) * (z < 200 ? 1 : 0));
    // the lanes: packed dirt with two wheel ruts and a grassy middle strip, a worn verge
    const ld = (z > -320 && z < 160 && Math.abs(x) < 140) ? laneD(x, z) : 1e9;
    if (ld < 3.5) {
      c.lerp(TMP.set('#a08c78').multiplyScalar(0.92 + 0.12 * n2), smooth(3.2, 2.0, ld));
      c.lerp(TMP.set('#7d6c5c'), smooth(0.35, 0.1, Math.abs(ld - 0.85)) * 0.5);
      c.lerp(TMP.set('#8a8450'), smooth(0.35, 0.1, ld) * 0.4);
    }
    // the scree at the rock's foot: fallen blocks and grey-brown rubble
    c.lerp(TMP.set('#857066'), smooth(-560, -620, z) * (1 - smooth(-680, -720, z)) * 0.7);
    // steep ground: bare earth
    c.lerp(TMP.set('#9a7f6a'), smooth(0.8, 0.6, ny) * 0.6);
    return c;
  }
  const TMP = new Color(), TMP2 = new Color();

  // the mesh: fine near the camera and the rock, coarser out to the sides and far away
  function terrainGeometry() {
    const xs = [], zs = [];
    // (nothing behind the phone's camera at z = 120 is ever seen)
    for (let x = -2600; x <= 2600;) { xs.push(x); const a = Math.abs(x); x += a < 260 ? 4.2 : a < 900 ? 10 : 28; }
    for (let z = 150; z >= -2600;) { zs.push(z); z -= z > -720 ? 3.5 : z > -1200 ? 10 : 28; }
    const NX = xs.length, NZ = zs.length, P = new Float32Array(NX * NZ * 3), UV = new Float32Array(NX * NZ * 2);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = xs[i], z = zs[j];
      P[k * 3] = x; P[k * 3 + 1] = heightAt(x, z); P[k * 3 + 2] = z; UV[k * 2] = x / 6; UV[k * 2 + 1] = z / 6;
    }
    const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let q = 0;
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; idx[q++] = a; idx[q++] = b; idx[q++] = c; idx[q++] = b; idx[q++] = d; idx[q++] = c; }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(UV, 2));
    g.setIndex(new Uint32BufferAttribute(idx, 1)); g.computeVertexNormals();
    const nrm = g.attributes.normal, C = new Float32Array(NX * NZ * 3), c = new Color();
    for (let k = 0; k < NX * NZ; k++) { colourAt(P[k * 3], P[k * 3 + 2], P[k * 3 + 1], nrm.getY(k), c); C[k * 3] = c.r; C[k * 3 + 1] = c.g; C[k * 3 + 2] = c.b; }
    g.setAttribute('color', new Float32BufferAttribute(C, 3));
    return g;
  }

  // the far ridges of the Alborz: a band of mountains far out, rocky grey-mauve with snow on the tops and in the gullies
  function mountainGeometry() {
    const NX = 360, NZ = 60, P = [], C = [], idx = [];
    const c = new Color(), rockC = new Color('#7d6f6c'), rock2 = new Color('#8f7c70'), snow = new Color('#eef0f2');
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const u = i / (NX - 1), v = j / (NZ - 1), x = -9000 + 18000 * u, z = -2600 - 6000 * v;
      const ridge = Math.pow(ridged(x * 0.00022 + 3, 1.3, 5), 1.6), crest = Math.sin(Math.min(1, v * 1.25) * Math.PI);
      // low behind the crag (where the photos show only sky over it), high off to the sides
      const side = 0.22 + 0.78 * smooth(700, 2300, Math.abs(x - 60 * 0));
      let y = (ridge * 2700 + ridged(x * 0.002, z * 0.002, 3) * 160) * crest * (0.6 + 0.6 * smooth(-2600, -5200, z)) * side + 60;
      // gullies down the faces
      y -= (1 - ridged(x * 0.0016 + 7, z * 0.0009, 3)) * 140 * crest;
      P.push(x, y, z);
      const gul = ridged(x * 0.004, z * 0.002, 3);
      c.copy(rockC).lerp(rock2, fbm(gn, x * 0.001, z * 0.001, 2)).multiplyScalar(0.82 + 0.3 * gul);   // ribs lit, gullies dark
      const sn = smooth(1150, 1500, y + (gul - 0.5) * 500);
      c.lerp(snow, sn * 0.95);
      C.push(c.r, c.g, c.b);
      if (i < NX - 1 && j < NZ - 1) { const a = j * NX + i, b = a + 1, cc = a + NX, d = cc + 1; idx.push(a, b, cc, b, d, cc); }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
    g.setAttribute('uv', new Float32BufferAttribute(P.flatMap((v, i) => i % 3 === 1 ? [] : [v / 90]), 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  return { heightAt, orchardAt, openAt, setLanes, roadD, terrainGeometry, mountainGeometry };
}
