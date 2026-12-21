// The land: the Lar plain under the camera, brown foothills, the far Alborz ridges, the Lar river winding across the
// meadow, and Damavand's cone itself with its radial gullies and snow streaks.
// Units are metres near the camera; far away the world is quietly miniaturised (the cone is 150 units high at ~850
// units) so its angular size is the real one (~10° above the horizon from the plain) inside the camera's far plane.
// Both meshes are polar grids: the land around the camera (so detail is spread evenly over the screen) and the cone
// around its summit (so gullies run straight down from the crater).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, MeshStandardMaterial, Color, Vector2, MathUtils } from 'three';
import { simplex2, fbm2, ridged, billow, softRidged, smooth } from './noise.js';
import { U, addUniforms, hazeFrag } from './shade.js';
import { erode } from './erosion.js';

const DEG = Math.PI / 180;
export const KNOLL = 3.6;
export const PEAK = { az: 11 * DEG, dist: 720, h: 160, R: 480 };
PEAK.x = Math.sin(PEAK.az) * PEAK.dist; PEAK.z = -Math.cos(PEAK.az) * PEAK.dist;

const lin = (hex) => new Color(hex); // three converts sRGB hex to linear
const C = {
  meadow: lin('#566e2c'), meadowLush: lin('#47652a'), meadowYel: lin('#80843a'), dry: lin('#9a8c5a'),
  soil: lin('#5a4a35'), ochre: lin('#a08d68'), tan: lin('#b09f80'), brown: lin('#7a6550'), rock: lin('#77695c'), darkRock: lin('#463b35'),
  cliff: lin('#8f8c86'), earth: lin('#a08a70'),
  red: lin('#7a4f3c'), scree: lin('#705d49'), volc: lin('#5a4838'), footGreen: lin('#6f8a3c'), wet: lin('#3e3a2c'), gravel: lin('#b4ad9f'),
  alb: lin('#b0927a'), albDark: lin('#6a5246'), lime: lin('#a7a196'), shale: lin('#8a5a44'), sand: lin('#c2a882'),
};

// ------------------------------------------------------------------ the river: a smooth path across the plain
function riverPath() {
  // the Lar comes out of the hills on the left, swings toward us in a wide bend across the meadow ~45-90 m ahead,
  // then winds away to the right (the photos from the plain show it in the middle distance, with pale gravel bars)
  const P = [[-560, -470], [-340, -300], [-210, -190], [-128, -112], [-78, -66], [-40, -50], [-6, -56], [20, -72], [34, -92], [58, -110], [96, -116], [140, -134], [215, -176], [360, -238], [620, -330]];
  const pts = [];
  const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    const seg = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.5);
    for (let k = 0; k < seg; k++) { const t = k / seg; pts.push(new Vector2(cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t))); }
  }
  pts.push(new Vector2(...P[P.length - 1]));
  // width: wider far away (the river collects water) and a little wobble
  // (ph_twan7_884221: the channel narrows over riffles and spreads into shallow pools at the bends, never one even width)
  const w = pts.map((p, i) => 7.5 + 3.2 * Math.sin(i * 0.045) + 2.2 * Math.sin(i * 0.13 + 1.1) + 1.2 * Math.sin(i * 0.31 + 0.4) + Math.min(9, Math.hypot(p.x, p.y) / 50));
  // distance raster (cells of 1 m around the camera, 2 m farther): only near the river matters
  const X0 = -580, Z0 = -520, CS = 1.25, NX = Math.ceil(1220 / CS), NZ = Math.ceil(530 / CS);
  const dist = new Float32Array(NX * NZ).fill(9999), wid = new Float32Array(NX * NZ).fill(5);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], pad = 16;
    const gx0 = Math.max(0, Math.floor((Math.min(a.x, b.x) - pad - X0) / CS)), gx1 = Math.min(NX - 1, Math.ceil((Math.max(a.x, b.x) + pad - X0) / CS));
    const gz0 = Math.max(0, Math.floor((Math.min(a.y, b.y) - pad - Z0) / CS)), gz1 = Math.min(NZ - 1, Math.ceil((Math.max(a.y, b.y) + pad - Z0) / CS));
    const abx = b.x - a.x, abz = b.y - a.y, L2 = abx * abx + abz * abz || 1;
    for (let gz = gz0; gz <= gz1; gz++) for (let gx = gx0; gx <= gx1; gx++) {
      const px = X0 + gx * CS, pz = Z0 + gz * CS;
      const t = MathUtils.clamp(((px - a.x) * abx + (pz - a.y) * abz) / L2, 0, 1);
      const d = Math.hypot(px - a.x - abx * t, pz - a.y - abz * t), k = gz * NX + gx;
      if (d < dist[k]) { dist[k] = d; wid[k] = w[i]; }
    }
  }
  // spread the distances over the whole raster (two chamfer passes), so far-off ground knows how far the river is
  const D1 = CS, D2 = CS * Math.SQRT2;
  const relax = (k, kk, d) => { if (dist[kk] + d < dist[k]) { dist[k] = dist[kk] + d; wid[k] = wid[kk]; } };
  for (let gz = 0; gz < NZ; gz++) for (let gx = 0; gx < NX; gx++) {
    const k = gz * NX + gx;
    if (gx > 0) relax(k, k - 1, D1);
    if (gz > 0) { relax(k, k - NX, D1); if (gx > 0) relax(k, k - NX - 1, D2); if (gx < NX - 1) relax(k, k - NX + 1, D2); }
  }
  for (let gz = NZ - 1; gz >= 0; gz--) for (let gx = NX - 1; gx >= 0; gx--) {
    const k = gz * NX + gx;
    if (gx < NX - 1) relax(k, k + 1, D1);
    if (gz < NZ - 1) { relax(k, k + NX, D1); if (gx < NX - 1) relax(k, k + NX + 1, D2); if (gx > 0) relax(k, k + NX - 1, D2); }
  }
  const sample = (arr, x, z, dflt) => {
    const fx = (x - X0) / CS, fz = (z - Z0) / CS;
    if (fx < 0 || fz < 0 || fx >= NX - 1 || fz >= NZ - 1) return dflt;
    const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz, k = iz * NX + ix;
    return (arr[k] * (1 - tx) + arr[k + 1] * tx) * (1 - tz) + (arr[k + NX] * (1 - tx) + arr[k + NX + 1] * tx) * tz;
  };
  return { pts, w, dist: (x, z) => sample(dist, x, z, 400), width: (x, z) => sample(wid, x, z, 5) };
}

// ------------------------------------------------------------------ the land's height and look
export function makeLand() {
  const nA = simplex2(11), nB = simplex2(23), nC = simplex2(37), nD = simplex2(41), nE = simplex2(53), nF = simplex2(67);
  const river = riverPath();
  let ero = () => 0;

  // returns the height, and fills `o` with what the colour needs
  function land(x, z, o, raw, fast) {
    const r = Math.hypot(x, z), az = Math.atan2(x, -z);
    // the plain: gentle swells, flat right under the camera
    let h = 0.35 * fbm2(nA, x * 0.045, z * 0.045, 3) * smooth(2, 14, r) + 1.3 * fbm2(nB, x * 0.011, z * 0.011, 3) * smooth(5, 60, r) + r * 0.005;
    h += KNOLL * Math.exp(-r / 14) * (1 - 0.15 * smooth(0, 3, r)); // we stand on a low rise, looking down over the plain
    const rd = river.dist(x, z), rw = river.width(x, z), vf = smooth(rw * 0.5 + 14, rw * 0.5 + 130, rd);
    // the plain is not a lawn: in places it is all hummocks and low stony knolls, a few metres across
    const hum = r > 22 && r < 430 ? billow(nC, x * 0.1, z * 0.1, 2) * smooth(-0.15, 0.3, fbm2(nF, x * 0.011 + 5, z * 0.011, 2)) * smooth(22, 55, r) * (1 - smooth(280, 430, r)) * smooth(rw * 0.5 + 3, rw * 0.5 + 14, rd) : 0;
    h += 0.75 * hum;
    if (fast && r < 68) { // near the camera there are no hills: plants being planted there need only this much
      const bed = 1 - smooth(rw * 0.5, rw * 0.5 + 3.5, rd);
      if (o) { o.rd = rd; o.rw = rw; o.bed = bed; o.hum = hum; }
      return h - 0.35 * bed - 0.5 * (1 - smooth(rw * 0.5, rw * 0.5 + 30, rd));
    }
    // foothills: rounded, grassed-over ridges (soft-crested noise, warped so spurs run down to the plain), lower and
    // smoother than fresh rock, as the photos from the plain show them; droplet erosion adds the fine gullies
    // (each part is worked out only where it can be non-zero: most of the grid lies on the plain)
    let foot = 0, fr = 0, cliff = 0, alb = 0, ar = 0, left = 0, wx = 0, wz = 0;
    if (r > 120) {
      wx = fbm2(nC, x * 0.002, z * 0.002, 2) * 160; wz = fbm2(nD, x * 0.002 + 7, z * 0.002, 2) * 160;
      fr = softRidged(nE, (x + wx) * 0.0028, (z + wz) * 0.0028, 4, 2.07, 0.36, 0.05);
      const famp = smooth(120, 380, r) * (18 + 26 * (0.5 + 0.5 * fbm2(nF, x * 0.0016, z * 0.0016, 2))) * (1 - 0.35 * smooth(700, 900, r)) * (1 - 0.55 * smooth(420, 640, r) * Math.exp(-Math.pow((az - PEAK.az) / (22 * DEG), 2)));
      const mid = softRidged(nB, (x - wz * 0.3) * 0.009, (z + wx * 0.3) * 0.009, 3, 2.1, 0.4, 0.03);
      const bl = billow(nE, (x + wx) * 0.003, (z + wz) * 0.003, 3);
      foot = (Math.pow(fr, 1.6) * 1.0 + bl * 0.12) * famp + (mid - 0.45) * famp * 0.08;
      // bands of grey limestone crop out along some of the hills: a step in the slope, so a line of low cliffs
      const cm = smooth(0.36, 0.5, 0.5 + 0.5 * fbm2(nD, x * 0.0032 - 4, z * 0.0032 + 2, 2)) * smooth(150, 240, r);
      // (a low, broken step, not a wall: the photos show grey ledges along long smooth slopes, fl_fl1_16)
      const lev = famp * (0.3 + 0.22 * fbm2(nA, x * 0.004 + 9, z * 0.004, 2)), cstep = smooth(lev - 3.5, lev + 3.5, foot);
      foot += cm * 5.5 * cstep;
      cliff = cm * 3.2 * cstep * (1 - cstep);
    }
    // Alborz: high ridges far away, lower right behind Damavand so the cone stands alone
    if (r > 560) {
      const behind = Math.exp(-Math.pow((az - PEAK.az) / (16 * DEG), 2));
      ar = ridged(nC, (x + wz) * 0.0019 + 3.1, (z + wx) * 0.0019, 5, 2.05, 0.42);
      // (left of the view the photos show a lower, mostly bare ridge, not a snowy spire: fl_fl1_16, ph_twan7_884221)
      const aamp = smooth(560, 860, r) * (95 + 55 * fbm2(nA, az * 3.0, 0.5, 2)) * (1 - 0.72 * behind) * (1 - 0.42 * (1 - smooth(-34 * DEG, -14 * DEG, az)));
      alb = ar * aamp;
    }
    // a rocky, layered shoulder framing the left edge (the tan ridges that close the Lar valley)
    if (r > 70 && r < 340 && Math.abs(az + 43 * DEG) < 32 * DEG) left = Math.exp(-Math.pow((az + 43 * DEG) / (11 * DEG), 2)) * smooth(70, 140, r) * (1 - smooth(230, 340, r)) * (22 + 16 * ridged(nB, x * 0.012, z * 0.012, 5));
    // the river runs on a flat valley floor: hills fall away near it
    foot *= vf; left *= vf;
    h += foot + alb * (0.3 + 0.7 * vf) + left;
    const ed = raw ? 0 : MathUtils.clamp(ero(x, z) * 0.4, -4, 4) * smooth(95, 170, r);
    h += ed;
    const bed = 1 - smooth(rw * 0.5, rw * 0.5 + 3.5, rd);
    h -= 0.35 * bed + 0.5 * (1 - smooth(rw * 0.5, rw * 0.5 + 30, rd)); // the bed, in a very shallow valley
    if (o) {
      o.ed = ed; o.r = r; o.az = az; o.foot = foot; o.fr = fr; o.alb = alb; o.ar = ar; o.left = left; o.rd = rd; o.rw = rw; o.bed = bed; o.hum = hum; o.cliff = cliff * vf;
      o.pat = fbm2(nD, x * 0.03, z * 0.03, 3); o.pat2 = fbm2(nF, x * 0.006, z * 0.006, 3);
    }
    return h;
  }
  const t0 = performance.now();
  ero = erode((x, z) => land(x, z, null, true), { x0: -1060, z0: -1170, cell: 6, nx: 354, nz: 190, drops: 30000 });
  if (/[?&]debug=1/.test(location.search)) console.log('damavand erosion', (performance.now() - t0).toFixed(0), 'ms');
  // where flowers grow: broad patches (also used for the red specks far away) and clumps inside them
  const flowers = (x, z) => MathUtils.clamp((fbm2(nF, x * 0.006, z * 0.006, 3) + 0.15) * 2.2, 0, 1) * MathUtils.clamp(0.5 + fbm2(nA, x * 0.09, z * 0.09, 3) * 1.6, 0, 1);
  // where the buttercups stand thick: broad drifts over the damp parts of the plain
  const yellow = (x, z) => MathUtils.clamp((fbm2(nB, x * 0.0085 + 3, z * 0.0085 - 7, 3) + 0.12) * 2.6, 0, 1) * MathUtils.clamp(0.55 + fbm2(nC, x * 0.05, z * 0.05, 2) * 1.2, 0, 1);
  return { land, river, flowers, yellow };
}

// ------------------------------------------------------------------ the land's material
// direct light is dimmed where the baked sun attribute says the ground lies in another slope's shadow
const SHADOW = `#include <lights_fragment_end>
        { float sh = mix(0.06, 1.0, smoothstep(0.0, 1.0, vSun)); reflectedLight.directDiffuse *= sh; reflectedLight.directSpecular *= sh; }`;

export function landMaterial(tex) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal }, uSnow: { value: lin('#f3f5f8') }, uPoppy: { value: lin('#c4201a') } };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aSnow; attribute float aPoppy; attribute float aRock; attribute float aSun; attribute float aYel; varying float vSun; varying float vYel; varying float vSnow; varying float vPoppy; varying float vRock; varying vec3 vW; varying vec3 vN; varying float vDist;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSnow = aSnow; vPoppy = aPoppy; vRock = aRock; vSun = aSun; vYel = aYel; vW = position; vN = normal; vDist = length(position.xz - cameraPosition.xz);`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>
        uniform sampler2D uDetail; uniform sampler2D uDetailN; uniform vec3 uSnow; uniform vec3 uPoppy;
        varying float vSnow; varying float vPoppy; varying float vRock; varying float vSun; varying float vYel; varying vec3 vW; varying vec3 vN; varying float vDist;`)
      .replace('#include <lights_fragment_end>', SHADOW)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 wp = vW.xz;
        vec4 dA = texture2D(uDetail, wp * 0.19);             // ~5 m
        vec4 dB = texture2D(uDetail, wp * 0.021 + 0.37);     // ~48 m
        vec4 dC = texture2D(uDetail, wp * 1.1 + 0.11);       // ~1 m, near the camera
        vec4 dS = texture2D(uDetail, vec2(wp.x * 0.05 + wp.y * 0.011, vW.y * 0.09)); // streaks running down slopes
        float nearK = 1.0 - smoothstep(6.0, 45.0, vDist);
        vec3 c = diffuseColor.rgb;
        float plain = smoothstep(30.0, 60.0, vDist) * (1.0 - smoothstep(250.0, 500.0, vDist)) * step(vSnow, 0.3);
        c *= 0.78 + 0.44 * dB.a + plain * (dB.r - 0.5) * 0.5;
        c *= 0.86 + 0.28 * dA.r + plain * (dA.g - 0.5) * 0.35;
        c = mix(c, c * vec3(1.35, 1.25, 0.55), plain * smoothstep(0.6, 0.85, dB.g) * 0.6);      // drier, yellower swathes
        // buttercups: from afar their drifts are a yellow wash over the turf, thicker and thinner in streaks
        c = mix(c, vec3(0.5, 0.46, 0.035) * (0.75 + 0.5 * dA.r), vYel * smoothstep(14.0, 45.0, vDist) * (0.3 + 0.55 * smoothstep(0.3, 0.7, dA.g)) * step(vSnow, 0.3));
        c = mix(c, c * (0.55 + 0.9 * dC.r) * vec3(1.0, 1.02, 0.9), nearK * 0.8);
        // bare rock: tilted sedimentary layers, streaks running down cliff faces (side projections), blocky light and dark
        {
          float rk = vRock * (1.0 - nearK);
          if (rk > 0.004) {                                   // most of the frame has no bare rock: skip the fetches
          vec3 wn = normalize(vN);
          float lay = vW.y * 0.06 + vW.x * 0.004 - vW.z * 0.0025 + (dB.a - 0.5) * 0.8;
          float b1 = texture2D(uDetail, vec2(lay, 0.17)).a, b2 = texture2D(uDetail, vec2(lay * 3.1, 0.61)).r;
          float strata = 0.66 + 0.55 * b1 + 0.3 * (b2 - 0.5);
          // thin beds a few metres thick, gently folded: alternate hard ledges (pale) and soft shale (dark, recessed)
          float bedY = vW.y * 0.55 - vW.x * 0.012 + (dB.a - 0.5) * 4.0 + (dA.a - 0.5) * 0.8;
          float ledge = smoothstep(0.2, 0.9, sin(bedY)) , soft = smoothstep(0.3, 1.0, sin(bedY * 0.37 + 1.7));
          strata *= (0.8 + 0.4 * ledge) * (1.0 - 0.28 * soft);
          vec4 sx = texture2D(uDetail, vec2(vW.z * 0.05, vW.y * 0.012)), sz = texture2D(uDetail, vec2(vW.x * 0.05, vW.y * 0.012));
          vec4 sxf = texture2D(uDetail, vec2(vW.z * 0.21, vW.y * 0.05) + 0.3), szf = texture2D(uDetail, vec2(vW.x * 0.21, vW.y * 0.05) + 0.3);
          float ax = abs(wn.x) / (abs(wn.x) + abs(wn.z) + 1e-4);
          float streak = mix(sz.g, sx.g, ax) * 0.6 + mix(szf.r, sxf.r, ax) * 0.4;
          float cliff = smoothstep(0.85, 0.55, wn.y);
          vec3 rc = c * strata * mix(1.0, 0.78 + 0.45 * streak, cliff);
          rc = mix(rc, rc * vec3(1.16, 0.94, 0.8), soft * 0.5);
          rc *= mix(1.0, 0.8 + 0.4 * dA.a, 1.0 - cliff);                         // blocky boulders and talus on gentler rock
          rc = mix(rc, rc * vec3(1.18, 0.98, 0.82), smoothstep(0.55, 0.8, b2) * 0.6); // iron-stained bands
          rc = mix(rc, rc * vec3(0.92, 0.96, 1.05), smoothstep(0.6, 0.85, b1) * 0.5); // grey limestone ledges
          c = mix(c, rc, rk);
          }
        }
        // snow: the vertex says how much, the noise makes the edge ragged and streaky
        float sn = smoothstep(0.485, 0.515, vSnow + (dS.g - 0.5) * 0.55 + (dA.r - 0.5) * 0.16 + (dB.r - 0.5) * 0.2);
        c = mix(c, uSnow * (0.93 + 0.1 * dA.a), sn);
        // poppies and other flowers seen from afar: red specks where the vertex says there is a patch
        float pp = smoothstep(0.62, 0.8, dA.b * (0.35 + vPoppy)) * (1.0 - nearK * 0.6) * (1.0 - sn);
        c = mix(c, uPoppy * mix(1.0, 0.85, dC.r), pp);
        // tussocks, thorn cushions and stones: an irregular fine stipple over the plain and the hills, in patches
        float tus = texture2D(uDetail, wp * 0.085 + 0.21).b * (0.3 + texture2D(uDetail, wp * 0.013).a);
        c *= 1.0 - 0.42 * smoothstep(0.3, 0.7, tus) * smoothstep(30.0, 70.0, vDist) * (1.0 - sn);
        // grey rock breaking through the turf on the hills
        float oc = smoothstep(0.6, 0.67, dB.a * 0.55 + texture2D(uDetail, wp * 0.0057 + 0.4).a * 0.55) * smoothstep(0.03, 0.3, vRock) * (1.0 - nearK) * (1.0 - sn);
        c = mix(c, vec3(0.2, 0.185, 0.17) * (0.6 + 0.8 * dA.a), oc * 0.8);
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum), 0.1 * smoothstep(60.0, 450.0, vDist));                 // colours fade a little with distance
        c = mix(c, vec3(lum) * vec3(0.9, 0.95, 1.05), 0.25 * uNight);   // moonlight leaves some colour (ph_twan7_884221)
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.5, sn);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uSnow * sn * 0.035 * uNight; // snow keeps a faint glow under the moon`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 dn = texture2D(uDetailN, wp * 0.19).xyz * 2.0 - 1.0;
          vec3 dn2 = texture2D(uDetailN, wp * 1.1 + 0.11).xyz * 2.0 - 1.0;
          dn.xy = dn.xy * 0.55 + dn2.xy * 0.6 * nearK;
          vec3 Tv = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
          vec3 Bv = normalize((viewMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
          normal = normalize(normal + (dn.x * Tv + dn.y * Bv) * (1.0 - sn * 0.6) * (1.0 - smoothstep(250.0, 600.0, vDist)));
        }`);
  };
  return m;
}

// A polar grid: shape(i, j, k, out) places vertex k (out.x/y/z); after the normals are known, paint(k, ny, out) gives
// its colour (out.c), snow (out.snow), flower amounts (out.poppy, out.yel) and bare rock (out.rock), so colour can
// follow the real slope.
function gridGeometry(nA, nR, shape, paint, pole = false) {
  const V = (nA + 1) * (nR + 1), pos = new Float32Array(V * 3), col = new Float32Array(V * 3), snow = new Float32Array(V), pop = new Float32Array(V), rock = new Float32Array(V), yel = new Float32Array(V);
  const o = { x: 0, y: 0, z: 0, c: new Color(), snow: 0, poppy: 0, rock: 0, yel: 0 };
  let k = 0;
  for (let j = 0; j <= nR; j++) for (let i = 0; i <= nA; i++, k++) { shape(i, j, k, o); pos[k * 3] = o.x; pos[k * 3 + 1] = o.y; pos[k * 3 + 2] = o.z; }
  const idx = new Uint32Array(nA * nR * 6); let n = 0;
  for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) {
    const a = j * (nA + 1) + i, b = a + 1, c = a + nA + 1, d = c + 1;
    idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(new Uint32BufferAttribute(idx, 1));
  upright(g);
  const nor = g.attributes.normal.array;
  if (pole) { // the first row is all one point (the summit): give its copies one shared normal, so no fan of seams
    let ax = 0, ay = 0, az = 0;
    for (let i = 0; i <= nA; i++) { ax += nor[i * 3]; ay += nor[i * 3 + 1]; az += nor[i * 3 + 2]; }
    const l = Math.hypot(ax, ay, az); for (let i = 0; i <= nA; i++) { nor[i * 3] = ax / l; nor[i * 3 + 1] = ay / l; nor[i * 3 + 2] = az / l; }
  }
  for (k = 0; k < V; k++) { o.yel = 0; paint(k, nor[k * 3 + 1], o); col[k * 3] = o.c.r; col[k * 3 + 1] = o.c.g; col[k * 3 + 2] = o.c.b; snow[k] = o.snow; pop[k] = o.poppy; rock[k] = o.rock; yel[k] = o.yel; }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('aSnow', new Float32BufferAttribute(snow, 1)); g.setAttribute('aPoppy', new Float32BufferAttribute(pop, 1)); g.setAttribute('aRock', new Float32BufferAttribute(rock, 1));
  g.setAttribute('aYel', new Float32BufferAttribute(yel, 1));
  return g;
}

// fix winding so faces point up (polar grids can come out either way)
function upright(g) {
  g.computeVertexNormals();
  const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i += 97) s += n.getY(i);
  if (s < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
  return g;
}

// The sun moves slowly (the real sky's clock), so its shadows are worked out on the CPU and again only when the light
// has turned a few degrees (g.userData.rebake, called by the scene): from every vertex a ray climbs toward the
// sun over the grid's own heights (toIJ turns a world x,z into grid coordinates); how nearly something blocks it gives
// a soft-edged shadow, 0 (dark) to 1 (lit). Done on every `stride`-th column and filled in between.
function bakeSun(g, nA, nR, toIJ, opts) {
  g.userData.rebake = () => bakeOnce(g, nA, nR, toIJ, opts);
  bakeOnce(g, nA, nR, toIJ, opts);
}
function bakeOnce(g, nA, nR, toIJ, { row0 = 0, stride = 4, t0 = () => 1.5, steps = 14, growth = 1.4, soft = 0.1 } = {}) {
  const P = g.attributes.position.array, W = nA + 1, V = W * (nR + 1), ij = [0, 0];
  const out = g.attributes.aSun ? g.attributes.aSun.array : new Float32Array(V);
  out.fill(1);
  const sd = U.uSunDir.value, sl = Math.hypot(sd.x, sd.z), dx = sd.x / sl, dz = sd.z / sl, tan = sd.y / sl;
  const hAt = (x, z) => {
    if (!toIJ(x, z, ij)) return -1e9;
    const fi = ij[0], fj = ij[1]; if (fi < 0 || fj < 0 || fi >= nA || fj >= nR) return -1e9;
    const i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * W + i;
    return (P[k * 3 + 1] * (1 - u) + P[k * 3 + 4] * u) * (1 - v) + (P[(k + W) * 3 + 1] * (1 - u) + P[(k + W) * 3 + 4] * u) * v;
  };
  for (let j = row0; j <= nR; j++) {
    for (let i = 0; i <= nA; i += stride) {
      const k = j * W + i, x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2];
      let s = 1, t = t0(x, z);
      for (let n = 0; n < steps; n++, t *= growth) {
        const h = hAt(x + dx * t, z + dz * t); if (h < -1e8) continue;
        const c = (y + t * tan - h) / (t * soft) + 0.2;
        if (c < s) { s = c; if (s <= 0) break; }
      }
      out[k] = Math.max(0, s);
    }
    for (let i = 0; i <= nA; i++) {
      const a = i - i % stride; if (a === i) continue;
      const b = Math.min(nA - nA % stride, a + stride), f = (i - a) / stride;
      out[j * W + i] = out[j * W + a] * (1 - f) + out[j * W + b] * f;
    }
  }
  if (g.attributes.aSun) g.attributes.aSun.needsUpdate = true; else g.setAttribute('aSun', new Float32BufferAttribute(out, 1));
}

// ------------------------------------------------------------------ the land around the camera
// a grid of the land: at(i, j, xz) places vertex (i, j) in x, z; height and colour come from the land itself
function landGeometry(L, nA, nR, at) {
  const o = {}, xz = [0, 0];
  const tmp = new Color(), tmp2 = new Color();
  const V = (nA + 1) * (nR + 1), keep = ['r', 'foot', 'fr', 'alb', 'ar', 'left', 'rd', 'rw', 'bed', 'pat', 'pat2', 'ed', 'hum', 'cliff'];
  const info = Object.fromEntries(keep.map((k) => [k, new Float32Array(V)])), Y = new Float32Array(V), XS = new Float32Array(V), ZS = new Float32Array(V);
  return gridGeometry(nA, nR, (i, j, k, out) => {
    at(i, j, xz); const x = xz[0], z = xz[1];
    const y = L.land(x, z, o);
    out.x = x; out.y = y; out.z = z; Y[k] = y; XS[k] = x; ZS[k] = z;
    for (const key of keep) info[key][k] = o[key];
  }, (k, ny, out) => {
    for (const key of keep) o[key] = info[key][k];
    const y = Y[k], x = XS[k], z = ZS[k], steep = smooth(0.95, 0.75, ny); // 0 on flat ground, 1 on slopes of ~45°
    const c = out.c;
    // the meadow
    c.copy(C.meadow).lerp(C.meadowLush, MathUtils.clamp(0.5 + o.pat * 1.2, 0, 1)).lerp(C.meadowYel, MathUtils.clamp(0.3 + o.pat2 * 1.8, 0, 0.75));
    c.lerp(C.dry, MathUtils.clamp((o.pat - 0.1) * 2.5 + o.pat2, 0, 0.6) * smooth(10, 40, o.rd - o.rw * 0.5)); // dry, thin-soiled patches away from the water
    c.lerp(C.dry, o.hum * 0.3).lerp(C.soil, MathUtils.clamp(o.hum * steep * 3, 0, 0.5));                        // hummocks: drier tops, bare flanks
    // foothills: green turf in the hollows and on gentle slopes, tan and ochre bare rock on the crests and steep faces,
    // pale scree fans where the gullies drop their load, darker where they cut
    const fk = MathUtils.clamp(o.foot / 10, 0, 1), crest = smooth(0.35, 0.8, o.fr);
    const bare = MathUtils.clamp(steep * 1.3 + crest * 0.4 + smooth(8, 30, o.foot) * 0.25 + o.pat2 * 0.5 - 0.35, 0, 1); // (measured: the hills are mostly grassed)
    tmp.copy(C.footGreen).lerp(C.meadowLush, 0.35 * (1 - steep)).lerp(C.dry, 0.25 * crest);
    tmp2.copy(C.tan).lerp(C.ochre, MathUtils.clamp(0.5 + o.pat2 * 1.4, 0, 1)).lerp(C.brown, smooth(0.6, 1, steep) * 0.45);
    tmp.lerp(tmp2, bare);
    if (o.ed > 0.15) tmp.lerp(C.tan, MathUtils.clamp(o.ed / 2.5, 0, 0.55));                    // fans of scree
    if (o.ed < -0.2) tmp.lerp(C.darkRock, MathUtils.clamp(-o.ed / 6, 0, 0.35) * (0.4 + bare)); // fresh-cut gullies
    c.lerp(tmp, smooth(0.0, 0.45, fk));
    let rock = smooth(0.0, 0.45, fk) * bare;
    // the limestone bands: grey cliff faces, a pale earthy apron of scree under them
    if (o.cliff > 0.02) { const ck = Math.min(1, o.cliff * 1.4); c.lerp(C.earth, ck * 0.4).lerp(C.cliff, ck * (0.6 + 0.4 * steep)); rock = Math.max(rock, ck); }
    // the far Alborz: brown-grey rock with darker ribs, green only low in the valleys
    const ak = MathUtils.clamp(o.alb / 25, 0, 1);
    tmp2.copy(C.alb).lerp(C.tan, MathUtils.clamp(0.4 + o.pat2, 0, 0.5) * (1 - steep)).lerp(C.albDark, smooth(0.7, 1.0, o.ar) * 0.45 + steep * 0.35);
    // the Alborz is folded sediment: grey limestone, red shale and buff sandstone in tilted beds, so bands of colour
    // run across every face (dipping gently to the east), wavering where the beds are folded
    const bed = y * 0.16 - x * 0.006 + z * 0.002 + o.pat2 * 4 + o.pat * 0.8;
    const b1 = Math.sin(bed), b2 = Math.sin(bed * 2.7 + 1.3);
    tmp2.lerp(C.shale, smooth(0.3, 0.75, b1) * 0.75).lerp(C.lime, smooth(0.2, 0.7, -b1) * 0.6).lerp(C.sand, smooth(0.5, 0.9, b2) * 0.45 * (1 - steep * 0.5));
    tmp2.multiplyScalar(0.82 + 0.26 * (0.5 + 0.5 * b2) * (0.4 + steep));
    tmp2.lerp(C.footGreen, (1 - smooth(5, 40, o.alb)) * (1 - steep) * 0.6);
    c.lerp(tmp2, ak);
    rock = Math.max(rock, ak * (0.5 + 0.5 * steep));
    if (o.left > 1) { c.lerp(tmp.copy(C.tan).lerp(C.ochre, 0.3).lerp(C.brown, steep * 0.6), MathUtils.clamp(o.left / 10, 0, 0.92) * (0.35 + 0.65 * steep)); rock = Math.max(rock, MathUtils.clamp(o.left / 10, 0, 1) * steep); }
    // river banks: a wide margin of pale gravel, wet earth in the bed
    c.lerp(C.gravel, (1 - smooth(o.rw * 0.5, o.rw * 0.5 + 1.2 + 7 * Math.max(0, o.pat + 0.15), o.rd)) * 0.85); // bars of gravel in places, turf to the water elsewhere
    c.lerp(C.wet, o.bed * 0.3);
    // snow on the high Alborz: the crests, then lingering patches in the gullies and hollows lower down (not on the
    // steepest faces), ragged at the edges (the shader breaks them up further)
    const gully = MathUtils.clamp(-o.ed / 3, 0, 1);
    out.snow = 0.5 + (y - 116) / 26 + (o.ar - 0.6) * 0.9 - steep * 0.7;
    if (ak > 0.3) out.snow = Math.max(out.snow, 0.5 + (y - 85) / 30 + gully * 1.1 + (o.pat - 0.1) * 2.4 - steep * 0.9 - 0.58);
    const open = (1 - fk) * (1 - o.bed) * smooth(o.rw * 0.5 + 3, o.rw * 0.5 + 9, o.rd);
    out.poppy = o.r < 300 ? MathUtils.clamp((o.pat2 + 0.15) * 2.2, 0, 1) * open : 0;
    out.yel = o.r < 520 ? L.yellow(x, z) * open * (1 - 0.6 * o.hum) : 0;
    out.rock = rock;
  });
}

export function landMesh(L, mat) {
  const A0 = -62 * DEG, A1 = 62 * DEG, nA = 880, nG = 250, nL = 200, nR = nG + nL, R0 = 1.5, RG = 220, R1 = 1150;
  const ring = (j) => j <= nG ? R0 * Math.pow(RG / R0, j / nG) : RG + (R1 - RG) * Math.pow((j - nG) / nL, 1.2);
  const g = landGeometry(L, nA, nR, (i, j, xz) => { const az = A0 + (A1 - A0) * i / nA, r = ring(j); xz[0] = Math.sin(az) * r; xz[1] = -Math.cos(az) * r; });
  // shadows: only beyond the flat ground near the camera; the step grows with distance, like the grid
  const lnK = nG / Math.log(RG / R0);
  bakeSun(g, nA, nR, (x, z, ij) => {
    const r = Math.hypot(x, z); if (r < R0 || r >= R1) return false;
    ij[0] = (Math.atan2(x, -z) - A0) / (A1 - A0) * nA;
    ij[1] = r <= RG ? Math.log(r / R0) * lnK : nG + nL * Math.pow((r - RG) / (R1 - RG), 1 / 1.2);
    return true;
  }, { row0: Math.floor(Math.log(40 / R0) * lnK), stride: 4, t0: (x, z) => Math.max(1.5, Math.hypot(x, z) * 0.014), steps: 13, growth: 1.42 });
  return new Mesh(g, mat);
}

// The land behind the opening view, for walking and flying (explore mode): the same land, coarser, from the camera's
// feet out to 700 m over the 236° the front grid leaves out (and a full turn within 1.5 m, where the front grid has its
// hole). No baked shadows (lit as open ground); only seen when one turns round.
export function backLandMesh(L, mat) {
  const nA = 240, nR = 120, R1 = 700, A0 = 60 * DEG, A1 = 300 * DEG;
  const ring = (j) => j === 0 ? 0 : j === 1 ? 1.5 : 1.5 + (R1 - 1.5) * Math.pow((j - 1) / (nR - 1), 1.7);
  const g = landGeometry(L, nA, nR, (i, j, xz) => {
    const az = j <= 1 ? Math.PI * 2 * i / nA - Math.PI + 1e-4 : A0 + (A1 - A0) * i / nA, r = ring(j);
    xz[0] = Math.sin(az) * r; xz[1] = -Math.cos(az) * r;
  });
  g.setAttribute('aSun', new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1));
  const m = new Mesh(g, mat); m.frustumCulled = true;
  return m;
}

// ------------------------------------------------------------------ Damavand
// The cone's look is made per pixel, from the detail noise read in the cone's own polar coordinates (angle round the
// summit, distance down the slope), so everything runs down the fall line as on the real volcano: thin dark lava ribs,
// snowfields between them with crisp ragged edges, white tongues reaching far down the gullies, loose patches below.
function coneMaterial(tex) {
  const m = new MeshStandardMaterial({ roughness: 0.93, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uSnow: { value: lin('#f4f6fa') }, uPeak: { value: new Vector2(PEAK.x, PEAK.z) },
    uRockHi: { value: lin('#665c62') }, uRockDark: { value: lin('#39333a') }, uApron: { value: lin('#a68d7b') }, uSkirt: { value: lin('#75825a') }, uRed: { value: lin('#80503e') } };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aSnow; attribute float aRock; attribute float aSun; attribute vec3 aPol; varying float vSnow; varying float vRock; varying float vSun; varying vec3 vPol; varying vec3 vW; varying float vDist;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSnow = aSnow; vRock = aRock; vSun = aSun; vPol = aPol; vW = position; vDist = length(position.xz - cameraPosition.xz);`);
    // aerial perspective: the cone stands ~15 km off and the valley air is thick low down, so its foot is a pale
    // blue-grey and only the snow cap reads crisp (fl_fl1_16, tr_gigaplaces_335612)
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('float hz = 1.0 - exp(-uHazeK * vFogDepth);',
      'float hz = 1.0 - exp(-uHazeK * vFogDepth); hz += (1.0 - hz) * 0.34 * (1.0 - smoothstep(0.0, 140.0, vW.y)) * (1.0 - 0.6 * uNight);')
      .replace('#include <common>', `#include <common>
        uniform sampler2D uDetail; uniform vec3 uSnow, uRockHi, uRockDark, uApron, uSkirt, uRed; uniform vec2 uPeak;
        varying float vSnow; varying float vRock; varying float vSun; varying vec3 vPol; varying vec3 vW; varying float vDist;
        float coneBump; float coneSnow;`)
      .replace('#include <lights_fragment_end>', SHADOW)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float th = vPol.x, rho = vPol.y, u = vPol.z;
        vec2 lp = vW.xz - uPeak;
        float pf = smoothstep(0.06, 0.26, u);                               // the polar patterns fade out at the very top
        vec4 c1 = texture2D(uDetail, lp * 0.0105);                          // broad patches
        vec4 c2 = texture2D(uDetail, lp * 0.023 + 0.3);                     // fine mottling
        th += ((c1.r - 0.5) * 0.16 + (c2.a - 0.5) * 0.03) * pf;             // nothing runs dead straight: ribs wander and fork
        vec4 s1 = texture2D(uDetail, vec2(th * 0.62, rho * 0.0015));        // ribs a few degrees apart, hundreds of metres long
        vec4 s2 = texture2D(uDetail, vec2(th * 2.1 + 0.37, rho * 0.0036));  // finer runnels
        vec4 s3 = texture2D(uDetail, vec2(th * 6.3 + 0.11, rho * 0.009));   // hair-fine streaks of scree
        float streak = mix(c1.a, s1.g * 0.62 + s2.g * 0.38, pf);
        // snow: the vertex gives the broad amount (height, the big gullies, the windward side); the noise cuts it into
        // fields, tongues and patches
        float sv = vSnow + (streak - 0.5) * 1.25 * pf + (s3.g - 0.5) * 0.1 * pf + (c2.r - 0.5) * 0.22 + (c1.a - 0.5) * 0.7 + (c2.a - 0.5) * 0.14;
        // a few long lava ribs climb almost to the summit through the snow cap, thin and dark, wandering (r4.jpg,
        // ph_twan7_884221); most of the cap between them stays whole
        float rth = vPol.x + (c1.r - 0.5) * 0.05 + (c2.a - 0.5) * 0.012;
        float rib = smoothstep(0.66, 0.78, texture2D(uDetail, vec2(rth * 0.45 + 0.13, 0.41 + rho * 0.00015)).g);
        sv -= rib * 2.6 * smoothstep(0.1, 0.24, u) * (1.0 - smoothstep(0.45, 0.6, u));
        float sn = smoothstep(0.485, 0.515, sv);
        // rock: purple-grey andesite high up with near-black ribs, paler pink-tan scree aprons lower down, rusty patches,
        // and the grey-green of thin pasture on the lowest skirts
        float ap = smoothstep(0.36, 0.62, u + (streak - 0.5) * 0.3 + (c1.a - 0.5) * 0.2);
        vec3 c = mix(uRockHi, uApron, ap);
        c = mix(c, uRed, smoothstep(0.52, 0.78, c1.r) * 0.5 * (1.0 - 0.5 * ap));
        c = mix(c, uRockDark, clamp(smoothstep(0.52, 0.34, streak) * 0.75 * pf + vRock * 0.45, 0.0, 0.85) * (1.0 - 0.55 * ap));
        c *= 0.8 + 0.26 * s2.r + 0.16 * (c2.a - 0.5) + 0.14 * (s3.g - 0.5) * pf;
        c = mix(c, uSkirt * (0.75 + 0.5 * c2.a), smoothstep(0.66, 0.95, u + (c1.a - 0.5) * 0.25));
        c = mix(c, uSnow * (0.95 + 0.07 * c2.a), sn);
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum) * vec3(0.8, 0.9, 1.15), 0.45 * uNight);
        diffuseColor.rgb = c;
        coneSnow = sn;
        coneBump = ((streak * 1.5 + s3.g * 0.1) * pf + c2.a * 0.15) * (1.0 - 0.97 * sn) + sn * 0.3;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.55, coneSnow);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uSnow * vec3(0.8, 0.9, 1.1) * coneSnow * 0.085 * uNight; // snow keeps a faint glow under the moon`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { // the ribs and runnels stand out in the raking light: tilt the normal by the slope of the pattern
          vec2 dB = vec2(dFdx(coneBump), dFdy(coneBump));
          vec3 sX = dFdx(-vViewPosition), sY = dFdy(-vViewPosition);
          vec3 R1 = cross(sY, normal), R2 = cross(normal, sX);
          float det = dot(sX, R1);
          normal = normalize(abs(det) * normal - sign(det) * (dB.x * R1 + dB.y * R2) * 0.9);
          // the wind-packed summit snowfield: the mesh's thin polar triangles shade as fine pleats all meeting at the
          // top; there the normal is eased toward the smooth cone's (the photos show an even white dome)
          vec2 rd = lp / max(length(lp), 1e-3);
          float sl = 0.58 * pow(max(1.0 - u, 0.0), 0.75);
          vec3 nw = normalize(vec3(rd.x * sl, 1.0, rd.y * sl) + vec3(c1.r - 0.5, 0.0, c2.a - 0.5) * 0.12);
          normal = normalize(mix(normal, normalize((viewMatrix * vec4(nw, 0.0)).xyz), 0.9 * (1.0 - smoothstep(0.12, 0.4, u)) * coneSnow));
        }`);
  };
  return m;
}

export function damavandMesh(tex) {
  const n1 = simplex2(301), n2 = simplex2(302), n3 = simplex2(303), n4 = simplex2(304), n5 = simplex2(305);
  const { x: cx, z: cz, h: HS, R } = PEAK;
  const th0 = Math.atan2(-cx, -cz); // the side facing the camera (θ measured with x = sinθ, z = cosθ)
  const nA = 440, nR = 210, RM = 620, span = 118 * DEG;
  const V = (nA + 1) * (nR + 1), pol = new Float32Array(V * 3), SV = new Float32Array(V), RIB = new Float32Array(V);
  const g = gridGeometry(nA, nR, (i, j, k, out) => {
    const th = th0 - span + 2 * span * i / nA, s = j / nR, rho = RM * Math.pow(s, 1.35);
    const x = cx + Math.sin(th) * rho, z = cz + Math.cos(th) * rho;
    const rel = th - th0; // <0 is the left flank on screen
    const Rt = R * (1 + 0.07 * fbm2(n1, Math.cos(th) * 1.3, Math.sin(th) * 1.3, 3) + 0.06 * Math.exp(-Math.pow((rel + 0.75) / 0.35, 2)));
    const u = rho / Rt;
    // the profile measured from photos: flanks of ~30° under the summit, easing steadily to the foot; a small blunt top
    const ur = Math.sqrt(u * u + 0.0004) - 0.02;
    const prof = u < 1 ? Math.pow(1 - ur, 1.75) : -(u - 1) * 0.25;
    let h = HS * prof;
    // the summit: a small crater with a slightly lopsided rim
    const cr = rho / 6.5; if (cr < 1.4) h -= 2.0 * Math.exp(-cr * cr * 2.2) - 0.3 * Math.exp(-Math.pow((cr - 1) / 0.3, 2)) * (1 + 0.5 * Math.sin(th * 2 + 1));
    // seen from the Lar side the south ridge runs down long on the right, with a bump part way; a smaller one on the left
    h += 12 * Math.exp(-Math.pow((rel - 0.68) / 0.3, 2)) * Math.exp(-Math.pow((u - 0.5) / 0.17, 2)) + 6 * Math.exp(-Math.pow((rel + 0.7) / 0.22, 2)) * Math.exp(-Math.pow((u - 0.6) / 0.12, 2));
    // old lava flows: thick tongues running down the cone, standing proud of the scree between them
    const wq = fbm2(n5, th * 3, rho * 0.0025, 2) * 0.9;
    const lava = Math.pow(1 - Math.abs(n1(th * 7.5 + wq * 1.6 + 3, rho * 0.0026 + 7)), 2.4);
    // radial gullies and spurs: noise stretched along the fall line, finer up high
    const q1 = n2(th * 17 + wq, rho * 0.0016);
    const q2 = n3(th * 38 + wq * 0.6, rho * 0.0032);
    const q3 = n4(th * 80 + wq * 0.3, rho * 0.007);
    const q4 = n1(th * 22 + 5.3, rho * 0.0018 + 2.1);
    const q5 = n5(th * 120 + wq * 2, rho * 0.0025);                                                                    // fine grooves
    const g1 = Math.pow(1 - Math.abs(q1), 7), g2 = Math.pow(1 - Math.abs(q2), 7), g3 = Math.pow(1 - Math.abs(q3), 5); // thin gullies
    const sp = Math.pow(1 - Math.abs(q4), 3);                                                                          // rock ribs
    const amp = 6 * smooth(0.16, 0.42, u) * (1 - 0.7 * smooth(0.35, 0.8, u)) * (1 - smooth(0.8, 1.05, u)) * (0.6 + 0.4 * Math.min(1, rho / 120));
    // gullies merge as they climb (fewer, wider ones near the top), so nothing converges to a point at the summit:
    // each finer set fades out above its own height, and the very top is a smooth, wind-packed dome
    // under the summit snowfield (above ~45% of the way down) the wind-packed snow buries the small runnels: only the
    // big gullies and a few ribs show there, in uneven places (photos r4, ph_twan7: no regular pleats near the top)
    const f1 = smooth(0.2, 0.4, u), f2 = smooth(0.3, 0.5, u), f3 = smooth(0.38, 0.58, u), f5 = smooth(0.42, 0.62, u);
    const patchy = 0.35 + 0.65 * smooth(-0.2, 0.35, fbm2(n3, th * 2.2 + 4, rho * 0.004, 2));   // stretches of flank with few gullies
    h += (-g1 * 1.0 * f1 * patchy - g2 * 0.55 * f2 - g3 * 0.25 * f3 + sp * 0.55 * f1 + q5 * 0.12 * f5 + lava * 0.9 * f1) * amp;
    const lx = x - cx, lz = z - cz;
    h += fbm2(n2, lx * 0.03, lz * 0.03, 3) * 0.6 * (1 - f2) * smooth(0.0, 0.04, u);
    out.x = x; out.y = h; out.z = z;
    // early summer snow, broadly: whole near the top, thinning to about half way down, lying longer in the big gullies
    // and on the north (left) side, blown and melted off the ribs and lava tongues. The shader does the rest.
    let sv = 0.5 + (0.43 - u) * 2.3 + (g1 * 0.5 * f1 + g2 * 0.3 * f2) * smooth(0.05, 0.15, u) - (sp * 0.4 + lava * 0.3) * f1 - rel * 0.1 + 0.14 * fbm2(n4, th * 3, 1.3, 2);
    if (u < 0.2) sv += Math.pow((0.2 - u) / 0.2, 1.5) * 1.2;
    SV[k] = sv; RIB[k] = Math.min(1, (sp * 0.7 + lava * 0.5) * f1);
    pol[k * 3] = rel; pol[k * 3 + 1] = rho; pol[k * 3 + 2] = u;
  }, (k, ny, out) => {
    const steep = smooth(0.85, 0.55, ny);
    out.c.setScalar(1); out.snow = SV[k] - steep * 0.25; out.poppy = 0; out.rock = Math.min(1, RIB[k] + steep * 0.5);
  }, true);
  g.setAttribute('aPol', new Float32BufferAttribute(pol, 3));
  bakeSun(g, nA, nR, (x, z, ij) => {
    const lx = x - cx, lz = z - cz, rho = Math.hypot(lx, lz); if (rho >= RM) return false;
    let d = Math.atan2(lx, lz) - th0; if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI;
    ij[0] = (d + span) / (2 * span) * nA; ij[1] = nR * Math.pow(rho / RM, 1 / 1.35);
    return true;
  }, { row0: 1, stride: 2, t0: () => 2, steps: 13, growth: 1.42, soft: 0.12 });
  return new Mesh(g, coneMaterial(tex));
}
