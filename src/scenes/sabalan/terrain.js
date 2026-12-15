// The land: the high summer pastures on Sabalan's north side under the camera (turf, boulder fields, a snow-melt
// stream), the green spurs and the dark rounded foothill that hide the mountain's base, and the massif itself about a
// kilometre off: a wide, ragged wall of summits, the main peak left of centre, a saddle, the twin summits on the right
// (Heram-Dagh), long ridges falling away to both edges, snow lying deep in the gullies between dark lava ribs.
// Units are metres near the camera; far away the world is quietly miniaturised (the massif stands ~230 units high at
// ~1000 units) so its angular size is what the photos from the pastures show, inside the camera's far plane.
// One polar grid around the camera carries all of it, so detail is spread evenly over the screen.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, MeshStandardMaterial, Color, Vector2, MathUtils } from 'three';
import { simplex2, fbm2, ridged, billow, softRidged, smooth } from './noise.js';
import { U, addUniforms, hazeFrag } from './shade.js';
import { erode } from './erosion.js';

const DEG = Math.PI / 180;
export const KNOLL = 2.2;
export const CAM_Y = KNOLL + 1.65;

// The skyline, measured from the classic photos (the massif from the north: main summit at 312/770 px, the twin
// summits at 505 and 610 px a little lower, the left ridge falling evenly to the frame edge, the right one in steps),
// as (azimuth°, elevation° above the eye) at the crest line, for a view from the pastures ~9 km out.
const SKY = [[-75, 0.8], [-62, 1.7], [-50, 2.6], [-40, 3.7], [-31, 5.0], [-24, 6.4], [-18, 8.0], [-13.5, 9.6], [-10, 11.1], [-7.6, 12.2],
  [-6, 12.7], [-4.6, 12.2], [-2.6, 11.4], [-0.6, 11.1], [1.6, 10.2], [4.2, 9.0], [6.2, 8.6], [8.4, 9.5], [10.4, 10.8], [11.6, 11.25],
  [13.0, 10.9], [14.8, 10.2], [16.6, 10.7], [18.0, 11.0], [19.6, 10.4], [22, 9.1], [25.5, 7.9], [30, 6.5], [36, 5.0], [44, 3.6], [54, 2.5], [66, 1.6], [78, 0.9]];
const SPINE = 1000; // distance of the crest line
export const PEAKS = [{ az: -6 * DEG, el: 12.7 * DEG }, { az: 11.6 * DEG, el: 11.25 * DEG }, { az: 18 * DEG, el: 11 * DEG }];

const lin = (hex) => new Color(hex); // three converts sRGB hex to linear
const C = {
  meadow: lin('#4d6e27'), meadowLush: lin('#3f6424'), meadowYel: lin('#748432'), dry: lin('#8a8656'),
  soil: lin('#4e4334'), brown: lin('#6e5e4c'), scree: lin('#7a7068'), screeRed: lin('#7c5a48'),
  dome: lin('#2a4126'), domeHi: lin('#3a5030'), spur: lin('#4d6a33'), lowSlope: lin('#4a5a3c'),
  rockHi: lin('#56575a'), rockDark: lin('#2c2c30'), rockRed: lin('#62483e'), tuff: lin('#7a726a'),
  wet: lin('#33352a'), gravel: lin('#a39f95'),
};

// ------------------------------------------------------------------ the stream: a smooth path down the pasture
function streamPath() {
  // it comes off the mountain right of the fore-dome, winds down through the pasture, swings across in front of us
  // ~30-50 m out and leaves on the left (the snow-melt brooks of the Sabalan pastures, a few metres wide)
  const P = [[150, -900], [118, -700], [92, -520], [96, -400], [70, -300], [78, -220], [52, -150], [58, -104], [34, -72], [10, -54], [-14, -44], [-34, -46], [-58, -38], [-92, -42], [-140, -30], [-210, -40], [-330, -20]];
  const pts = [];
  const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    const seg = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.2);
    for (let k = 0; k < seg; k++) { const t = k / seg; pts.push(new Vector2(cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t))); }
  }
  pts.push(new Vector2(...P[P.length - 1]));
  const w = pts.map((p, i) => 3.2 + 0.9 * Math.sin(i * 0.05) + 0.6 * Math.sin(i * 0.17) - Math.min(2.3, Math.max(0, -p.y - 110) / 140));
  const X0 = -360, Z0 = -720, CS = 1.0, NX = Math.ceil(620 / CS), NZ = Math.ceil(730 / CS);
  const dist = new Float32Array(NX * NZ).fill(9999), wid = new Float32Array(NX * NZ).fill(3);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], pad = 10;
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
  return { pts, w, dist: (x, z) => sample(dist, x, z, 400), width: (x, z) => sample(wid, x, z, 3) };
}

// the crest height for an azimuth: the measured skyline, linear between points (crests stay crisp)
function crestEl(az) {
  const a = az / DEG;
  if (a <= SKY[0][0]) return SKY[0][1] * DEG;
  for (let i = 1; i < SKY.length; i++) if (a <= SKY[i][0]) {
    const [a0, e0] = SKY[i - 1], [a1, e1] = SKY[i], t = (a - a0) / (a1 - a0);
    return (e0 + (e1 - e0) * t) * DEG;
  }
  return SKY[SKY.length - 1][1] * DEG;
}

// ------------------------------------------------------------------ the land's height and look
export function makeLand() {
  const nA = simplex2(11), nB = simplex2(23), nC = simplex2(37), nD = simplex2(41), nE = simplex2(53), nF = simplex2(67), nG = simplex2(79);
  const river = streamPath();
  let ero = () => 0;

  // the massif: a crest line ~1 km off, its height set so each azimuth shows the measured elevation; in front of it
  // the face falls toward us (steep under the summits, easing out), cut by spurs and gullies along the fall line
  function massif(x, z, r, az, o) {
    const crestR = SPINE * (1 + 0.04 * Math.sin(az * 3.1 + 0.6)) + 50 * Math.exp(-Math.pow((az + 0.1) / 0.12, 2));
    const el = crestEl(az);
    const Hs = crestR * Math.tan(el) + CAM_Y;                    // the crest height at this azimuth
    const dd = crestR - r;                                       // how far in front of the crest
    const wq = fbm2(nG, x * 0.004, z * 0.004, 2);
    const reach = Hs * (1.75 + 0.35 * wq);                       // horizontal reach of the face (~28° on average)
    let prof;
    if (dd >= 0) { const u = Math.min(1, dd / reach); prof = Math.pow(1 - u, 1.55) * (1 - 0.12 * u * (1 - u)); }
    else prof = Math.max(0, 1 - Math.pow(-dd / (Hs * 1.4), 1.2));
    const u = MathUtils.clamp(dd / reach, 0, 1);
    // spurs and gullies running down the face: noise stretched along the fall line (here, roughly radial)
    const t = az * crestR;                                       // across-slope coordinate
    const q1 = nB(t * 0.018 + wq * 2.2, dd * 0.0045), q2 = nC(t * 0.045 + wq, dd * 0.009), q3 = nE(t * 0.11 + wq * 0.5, dd * 0.02);
    const g1 = Math.pow(1 - Math.abs(q1), 5), g2 = Math.pow(1 - Math.abs(q2), 5), sp = Math.pow(1 - Math.abs(nD(t * 0.026 + 3.3, dd * 0.006)), 3);
    const rb = Math.max(Math.pow(1 - Math.abs(nA(t * 0.05 + wq * 1.5 + 9, dd * 0.004)), 9), 0.8 * Math.pow(1 - Math.abs(nG(t * 0.12 + wq + 4, dd * 0.008)), 10));
    const amp = Hs * (0.04 + 0.035 * smooth(0.2, 0.5, u)) * smooth(0.0, 0.12, u) * (1 - smooth(0.7, 1.0, u));
    const rough = (-g1 * 1.0 - g2 * 0.45 + sp * 0.8 + rb * 0.6 + q3 * 0.12 + ridged(nF, t * 0.02, dd * 0.008, 3) * 0.5) * amp;
    const h = Hs * prof + rough;
    if (o) { o.mu = u; o.rib = Math.min(1, rb * 1.2 + Math.max(0, sp - 0.5)) * smooth(0.01, 0.1, u); o.gul = Math.max(g1, g2 * 0.7) * smooth(0.02, 0.15, u); o.Hs = Hs; }
    return h;
  }

  // returns the height, and fills `o` with what the colour needs
  function land(x, z, o, raw, fast) {
    const r = Math.hypot(x, z), az = Math.atan2(x, -z);
    // the pasture: gentle swells, flat right under the camera, rising slowly toward the mountain
    let h = 0.3 * fbm2(nA, x * 0.05, z * 0.05, 3) * smooth(2, 12, r) + 1.6 * fbm2(nB, x * 0.012, z * 0.012, 3) * smooth(5, 60, r);
    h += Math.max(0, -z - 30) * 0.022 * smooth(20, 80, r);
    h += KNOLL * Math.exp(-r / 12) * (1 - 0.15 * smooth(0, 3, r));
    const rd = river.dist(x, z), rw = river.width(x, z);
    // hummocks and the low mounds the old boulder fields make
    const hum = r > 14 && r < 520 ? billow(nC, x * 0.11, z * 0.11, 2) * smooth(-0.2, 0.3, fbm2(nF, x * 0.012 + 5, z * 0.012, 2)) * smooth(14, 45, r) * smooth(rw * 0.5 + 2, rw * 0.5 + 10, rd) : 0;
    h += 0.6 * hum;
    const vf = smooth(rw * 0.5 + 5, rw * 0.5 + 60, rd);              // the stream runs in a shallow trough
    if (fast && r < 68) {
      const bed = 1 - smooth(rw * 0.5, rw * 0.5 + 1.6, rd);
      if (o) { o.rd = rd; o.rw = rw; o.bed = bed; o.hum = hum; }
      return h - 0.45 * bed - 1.1 * (1 - vf);
    }
    // the green spurs of the lower mountain: soft rounded ridges running down toward us, higher with distance
    let spur = 0, sr = 0, dome = 0, mas = 0, side = 0, wx = 0, wz = 0;
    if (r > 90) {
      wx = fbm2(nC, x * 0.0025, z * 0.0025, 2) * 120; wz = fbm2(nD, x * 0.0025 + 7, z * 0.0025, 2) * 120;
      sr = softRidged(nE, (x + wx) * 0.005, (z + wz) * 0.0022, 3, 2.07, 0.3, 0.12); // stretched across: ridges run toward us
      const famp = smooth(90, 330, r) * (6 + 18 * smooth(200, 700, r)) * (0.6 + 0.4 * (0.5 + 0.5 * fbm2(nF, x * 0.002, z * 0.002, 2)));
      spur = Math.pow(sr, 1.5) * famp + billow(nB, (x + wx) * 0.004, (z + wz) * 0.004, 3) * famp * 0.25;
      // the dark rounded foothill in front of the massif's base (the photos all show it, a smooth whale-back)
      const da = (az - 0.5 * DEG) / (23 * DEG), dr = (r - 600) / 170;
      dome = 66 * Math.exp(-da * da - dr * dr) * (1 + 0.06 * fbm2(nA, x * 0.01, z * 0.01, 2));
      // a closer grassy ridge low on the right, where the Shirvan-Darreh valley opens
      const sa = (az - 40 * DEG) / (14 * DEG), srr = (r - 280) / 110;
      side = 24 * Math.exp(-sa * sa - srr * srr) * (0.75 + 0.5 * sr);
    }
    if (r > 420) mas = massif(x, z, r, az, o);
    spur *= vf; side *= vf;
    const base = h + (spur + side) * (1 - 0.75 * smooth(15, 80, mas));
    // the foothill and the massif rise out of the spurs: the higher one wins, blended softly
    const top = Math.max(dome, mas), low = Math.min(dome, mas);
    const blend = top + Math.max(0, low - Math.abs(dome - mas)) * 0.35;
    h = base + blend;
    const ed = raw ? 0 : MathUtils.clamp(ero(x, z) * 0.6, -9, 6) * smooth(120, 260, r) * (1 - 0.8 * smooth(8, 40, dome) * (dome > mas ? 1 : 0)) * (1 - 0.65 * smooth(90, 190, mas));
    h += ed;
    const bed = 1 - smooth(rw * 0.5, rw * 0.5 + 1.6, rd);
    h -= (0.45 * bed + 1.1 * (1 - vf)) * (1 - 0.7 * smooth(140, 300, r));
    if (o) {
      o.ed = ed; o.r = r; o.az = az; o.spur = spur; o.sr = sr; o.dome = dome; o.mas = mas; o.rd = rd; o.rw = rw; o.bed = bed; o.hum = hum; o.side = side;
      o.domeWin = dome > mas ? 1 : 0;
      o.pat = fbm2(nD, x * 0.03, z * 0.03, 3); o.pat2 = fbm2(nF, x * 0.006, z * 0.006, 3);
      if (r <= 420) { o.mu = 1; o.rib = 0; o.gul = 0; o.Hs = 0; }
    }
    return h;
  }
  const t0 = performance.now();
  ero = erode((x, z) => land(x, z, null, true), { x0: -900, z0: -1250, cell: 5, nx: 360, nz: 200, drops: 36000 });
  if (/[?&]debug=1/.test(location.search)) console.log('sabalan erosion', (performance.now() - t0).toFixed(0), 'ms');
  const flowers = (x, z) => MathUtils.clamp((fbm2(nF, x * 0.008, z * 0.008, 3) + 0.15) * 2.2, 0, 1) * MathUtils.clamp(0.5 + fbm2(nA, x * 0.09, z * 0.09, 3) * 1.6, 0, 1);
  const yellow = (x, z) => MathUtils.clamp((fbm2(nB, x * 0.009 + 3, z * 0.009 - 7, 3) + 0.04) * 2.4, 0, 1) * MathUtils.clamp(0.55 + fbm2(nC, x * 0.05, z * 0.05, 2) * 1.2, 0, 1);
  return { land, river, flowers, yellow };
}

// ------------------------------------------------------------------ the land's material
const SHADOW = `#include <lights_fragment_end>
        { float sh = mix(0.07, 1.0, smoothstep(0.0, 1.0, vSun)); reflectedLight.directDiffuse *= sh; reflectedLight.directSpecular *= sh; }`;

export function landMaterial(tex) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal }, uSnow: { value: lin('#f4f6fa') }, uPoppy: { value: lin('#e2c21c') }, uRockDark: { value: C.rockDark } };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aSnow; attribute float aPoppy; attribute float aRock; attribute float aSun; attribute float aYel; attribute float aMas; attribute float aFan; varying float vFan; varying float vSun; varying float vYel; varying float vSnow; varying float vPoppy; varying float vRock; varying float vMas; varying vec3 vW; varying vec3 vN; varying float vDist;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSnow = aSnow; vPoppy = aPoppy; vRock = aRock; vSun = aSun; vYel = aYel; vMas = aMas; vFan = aFan; vW = position; vN = normal; vDist = length(position.xz - cameraPosition.xz);`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>
        uniform sampler2D uDetail; uniform sampler2D uDetailN; uniform vec3 uSnow; uniform vec3 uPoppy; uniform vec3 uRockDark;
        varying float vSnow; varying float vPoppy; varying float vRock; varying float vSun; varying float vYel; varying float vMas; varying float vFan; varying vec3 vW; varying vec3 vN; varying float vDist;
        float landSnow;`)
      .replace('#include <lights_fragment_end>', SHADOW)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 wp = vW.xz;
        vec4 dA = texture2D(uDetail, wp * 0.19);             // ~5 m
        vec4 dB = texture2D(uDetail, wp * 0.021 + 0.37);     // ~48 m
        vec4 dC = texture2D(uDetail, wp * 1.1 + 0.11);       // ~1 m, near the camera
        float az = atan(vW.x, -vW.z), rr = length(vW.xz);
        // streaks running straight down the massif's face (its fall line is roughly toward us): angle across, height along
        vec4 dS = texture2D(uDetail, vec2(az * 3.2 + (dB.a - 0.5) * 0.05, vW.y * 0.006));
        vec4 dS2 = texture2D(uDetail, vec2(az * 11.0 + (dA.a - 0.5) * 0.02 + 0.37, vW.y * 0.02));
        float nearK = 1.0 - smoothstep(6.0, 45.0, vDist);
        vec3 c = diffuseColor.rgb;
        float plain = smoothstep(30.0, 60.0, vDist) * (1.0 - smoothstep(250.0, 500.0, vDist)) * step(vSnow, 0.3);
        c *= 0.8 + 0.4 * dB.a + plain * (dB.r - 0.5) * 0.5;
        c *= 0.86 + 0.28 * dA.r + plain * (dA.g - 0.5) * 0.35;
        // yellow flower drifts seen from afar: a wash over the turf, thicker and thinner in streaks
        c = mix(c, vec3(0.52, 0.45, 0.04) * (0.75 + 0.5 * dA.r), vYel * smoothstep(14.0, 45.0, vDist) * (0.3 + 0.55 * smoothstep(0.3, 0.7, dA.g)) * step(vSnow, 0.3));
        c = mix(c, c * (0.55 + 0.9 * dC.r) * vec3(1.0, 1.02, 0.9), nearK * 0.8);
        // bare rock on the massif and the spurs: dark lava ribs, grey-violet andesite, rusty tuff, scree streaks
        {
          float rk = vRock * (1.0 - nearK);
          if (rk > 0.004) {
            vec3 wn = normalize(vN);
            float streak = dS.g * 0.6 + dS2.g * 0.4;
            float cliff = smoothstep(0.85, 0.55, wn.y);
            vec3 rc = c * (0.72 + 0.5 * streak) * mix(1.0, 0.85 + 0.3 * dA.a, cliff);
            rc = mix(rc, uRockDark * (0.8 + 0.4 * dA.r), smoothstep(0.45, 0.25, streak) * 0.3 * vMas);   // darker runnels
            rc = mix(rc, rc * vec3(1.25, 0.95, 0.78), smoothstep(0.58, 0.8, dB.r) * 0.55);               // rusty tuff
            rc *= mix(1.0, 0.8 + 0.4 * dA.a, 1.0 - cliff);
            c = mix(c, rc, rk);
          }
        }
        // snow: the vertex says how much; streaks down the fall line cut it into tongues, ribs stay bare
        // the lava ribs: long dark lines running from the crests far down the face, forking and wandering
        float ribT = texture2D(uDetail, vec2(vFan * 0.075 + (dB.a - 0.5) * 0.02, vW.y * 0.0017)).g * 0.75 + texture2D(uDetail, vec2(vFan * 0.23 + 0.4, vW.y * 0.004)).g * 0.25;
        float ribL = smoothstep(0.62, 0.7, ribT) * vMas;
        float deep = smoothstep(0.7, 1.15, vSnow);   // high up the snow lies unbroken: only the ribs cut it
        float sv = -ribL * 0.7 + vSnow + ((dS.g - 0.5) * 0.45 + (dS2.g - 0.5) * 0.22) * vMas * (1.0 - 0.75 * deep) + (dA.r - 0.5) * 0.14 + (dB.r - 0.5) * 0.22;
        float sn = smoothstep(0.48, 0.52, sv);
        landSnow = sn;
        c = mix(c, uRockDark * (0.75 + 0.5 * dA.a), ribL * (1.0 - sn) * 0.6 * smoothstep(-0.2, 0.4, vSnow));
        // snow in the shade of its own ridges goes blue-grey (the photos show strong blue shadows on the snowfields)
        c = mix(c, uSnow * (0.92 + 0.1 * dA.a) * mix(vec3(1.0), vec3(0.86, 0.9, 1.0), smoothstep(0.6, 0.2, vSun)), sn);
        // flowers seen from afar: specks where the vertex says there is a patch
        float pp = smoothstep(0.62, 0.8, dA.b * (0.35 + vPoppy)) * (1.0 - nearK * 0.6) * (1.0 - sn);
        c = mix(c, uPoppy * mix(1.0, 0.85, dC.r), pp);
        // tussocks, cushions and stones: an irregular stipple over the pasture and the spurs
        float tus = texture2D(uDetail, wp * 0.085 + 0.21).b * (0.3 + texture2D(uDetail, wp * 0.013).a);
        c *= 1.0 - 0.4 * smoothstep(0.3, 0.7, tus) * smoothstep(30.0, 70.0, vDist) * (1.0 - sn);
        // grey boulders breaking through the turf (the pastures are strewn with them)
        float oc = smoothstep(0.6, 0.67, dB.a * 0.55 + texture2D(uDetail, wp * 0.0057 + 0.4).a * 0.55) * smoothstep(0.03, 0.3, vRock + 0.15 * smoothstep(60.0, 120.0, vDist) * (1.0 - vMas)) * (1.0 - nearK) * (1.0 - sn);
        c = mix(c, vec3(0.2, 0.195, 0.19) * (0.6 + 0.8 * dA.a), oc * 0.75);
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum), 0.08 * smoothstep(60.0, 450.0, vDist));
        c = mix(c, vec3(lum) * vec3(0.8, 0.9, 1.15), 0.45 * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.55, landSnow);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uSnow * vec3(0.8, 0.9, 1.1) * landSnow * 0.075 * uNight; // snow keeps a faint glow under the moon`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 dn = texture2D(uDetailN, wp * 0.19).xyz * 2.0 - 1.0;
          vec3 dn2 = texture2D(uDetailN, wp * 1.1 + 0.11).xyz * 2.0 - 1.0;
          dn.xy = dn.xy * 0.55 + dn2.xy * 0.6 * nearK;
          vec3 Tv = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
          vec3 Bv = normalize((viewMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
          normal = normalize(normal + (dn.x * Tv + dn.y * Bv) * (1.0 - landSnow * 0.6) * (1.0 - smoothstep(250.0, 600.0, vDist)));
          // the ribs and runnels of the massif stand out in the raking light: tilt the normal by the streak pattern
          float bump = (dS.g * 0.7 + dS2.g * 0.3) * vMas * (1.0 - 0.97 * landSnow);
          vec2 dBm = vec2(dFdx(bump), dFdy(bump));
          vec3 sX = dFdx(-vViewPosition), sY = dFdy(-vViewPosition);
          vec3 R1 = cross(sY, normal), R2 = cross(normal, sX);
          float det = dot(sX, R1);
          normal = normalize(abs(det) * normal - sign(det) * (dBm.x * R1 + dBm.y * R2) * 1.4 * vMas);
        }`);
  };
  return m;
}

function gridGeometry(nA, nR, shape, paint) {
  const V = (nA + 1) * (nR + 1), pos = new Float32Array(V * 3), col = new Float32Array(V * 3), snow = new Float32Array(V), pop = new Float32Array(V), rock = new Float32Array(V), yel = new Float32Array(V), mas = new Float32Array(V), fan = new Float32Array(V);
  const o = { x: 0, y: 0, z: 0, c: new Color(), snow: 0, poppy: 0, rock: 0, yel: 0, mas: 0, fan: 0 };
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
  for (k = 0; k < V; k++) { o.yel = 0; o.mas = 0; paint(k, nor[k * 3 + 1], o); col[k * 3] = o.c.r; col[k * 3 + 1] = o.c.g; col[k * 3 + 2] = o.c.b; snow[k] = o.snow; pop[k] = o.poppy; rock[k] = o.rock; yel[k] = o.yel; mas[k] = o.mas; fan[k] = o.fan; }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('aSnow', new Float32BufferAttribute(snow, 1)); g.setAttribute('aPoppy', new Float32BufferAttribute(pop, 1)); g.setAttribute('aRock', new Float32BufferAttribute(rock, 1));
  g.setAttribute('aYel', new Float32BufferAttribute(yel, 1)); g.setAttribute('aMas', new Float32BufferAttribute(mas, 1)); g.setAttribute('aFan', new Float32BufferAttribute(fan, 1));
  return g;
}

function upright(g) {
  g.computeVertexNormals();
  const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i += 97) s += n.getY(i);
  if (s < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
  return g;
}

// The sun never moves, so shadows are worked out once: from every vertex a ray climbs toward the sun over the grid's
// own heights; how nearly something blocks it gives a soft-edged shadow, 0 (dark) to 1 (lit).
function bakeSun(g, nA, nR, toIJ, { row0 = 0, stride = 4, t0 = () => 1.5, steps = 14, growth = 1.4, soft = 0.1 } = {}) {
  const P = g.attributes.position.array, W = nA + 1, V = W * (nR + 1), out = new Float32Array(V).fill(1), ij = [0, 0];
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
  g.setAttribute('aSun', new Float32BufferAttribute(out, 1));
}

// ------------------------------------------------------------------ the land around the camera
export function landMesh(L, mat) {
  const A0 = -64 * DEG, A1 = 64 * DEG, nA = 960, nG = 240, nL = 300, nR = nG + nL, R0 = 1.5, RG = 220, R1 = 1260;
  const ring = (j) => j <= nG ? R0 * Math.pow(RG / R0, j / nG) : RG + (R1 - RG) * Math.pow((j - nG) / nL, 1.15);
  const o = {};
  const tmp = new Color(), tmp2 = new Color();
  const V = (nA + 1) * (nR + 1), keep = ['r', 'spur', 'sr', 'dome', 'mas', 'rd', 'rw', 'bed', 'pat', 'pat2', 'ed', 'hum', 'side', 'mu', 'rib', 'gul', 'Hs', 'domeWin'];
  const info = Object.fromEntries(keep.map((k) => [k, new Float32Array(V)])), Y = new Float32Array(V), XS = new Float32Array(V), ZS = new Float32Array(V);
  const g = gridGeometry(nA, nR, (i, j, k, out) => {
    const az = A0 + (A1 - A0) * i / nA, r = ring(j);
    const x = Math.sin(az) * r, z = -Math.cos(az) * r;
    for (const key of keep) o[key] = 0;
    const y = L.land(x, z, o);
    out.x = x; out.y = y; out.z = z; Y[k] = y; XS[k] = x; ZS[k] = z;
    for (const key of keep) info[key][k] = o[key] || 0;
  }, (k, ny, out) => {
    for (const key of keep) o[key] = info[key][k];
    const y = Y[k], x = XS[k], z = ZS[k], steep = smooth(0.95, 0.72, ny);
    const c = out.c;
    // the pasture: fresh green, lusher in the hollows and along the water, yellower on the swells
    c.copy(C.meadow).lerp(C.meadowLush, MathUtils.clamp(0.5 + o.pat * 1.2, 0, 1)).lerp(C.meadowYel, MathUtils.clamp(0.2 + o.pat2 * 1.6, 0, 0.6));
    c.lerp(C.dry, MathUtils.clamp((o.pat - 0.15) * 2.0 + o.pat2 * 0.8, 0, 0.45) * smooth(10, 40, o.rd - o.rw * 0.5));
    c.lerp(C.dry, o.hum * 0.22).lerp(C.soil, MathUtils.clamp(o.hum * steep * 3, 0, 0.5));
    // spurs: turf on the gentle slopes, bare brown earth and scree where it is steep, scree fans under the gullies
    const sk = MathUtils.clamp((o.spur + o.side) / 8, 0, 1);
    const bare = MathUtils.clamp(steep * 1.4 + smooth(0.6, 0.95, o.sr) * 0.3 + o.pat2 * 0.4 - 0.45, 0, 1);
    tmp.copy(C.spur).lerp(C.meadowLush, 0.3 * (1 - steep)).lerp(C.meadowYel, MathUtils.clamp(o.pat2 + 0.2, 0, 0.4));
    tmp2.copy(C.brown).lerp(C.scree, MathUtils.clamp(0.5 + o.pat2 * 1.4, 0, 1));
    tmp.lerp(tmp2, bare);
    if (o.ed > 0.2) tmp.lerp(C.scree, MathUtils.clamp(o.ed / 3, 0, 0.45));
    if (o.ed < -0.3) tmp.lerp(C.soil, MathUtils.clamp(-o.ed / 6, 0, 0.35));
    c.lerp(tmp, smooth(0.0, 0.5, sk));
    let rock = smooth(0.0, 0.5, sk) * bare * 0.7;
    // the foothill: a dark, even green whale-back (dense turf), a few bare scars
    const dk = MathUtils.clamp(o.dome / 18, 0, 1) * (o.domeWin ? 1 : 0);
    tmp.copy(C.dome).lerp(C.domeHi, MathUtils.clamp(0.4 + o.pat2 * 1.5, 0, 0.6) * (1 - steep)).lerp(C.brown, steep * 0.35);
    c.lerp(tmp, dk);
    // the massif: grey and violet andesite with dark lava ribs, rusty tuff bands, pale scree aprons low down,
    // and thin pasture on the lowest slopes
    let mk = MathUtils.clamp(o.mas / 25, 0, 1) * (o.domeWin ? 0 : 1);
    if (mk > 0) {
      const lowGreen = smooth(0.4, 0.85, o.mu) * (1 - steep * 0.5);
      tmp2.copy(C.rockHi).lerp(C.tuff, MathUtils.clamp(0.3 + o.pat2 * 1.2, 0, 0.6)).lerp(C.rockRed, smooth(0.2, 0.6, o.pat) * 0.5);
      tmp2.lerp(C.rockDark, o.rib * 0.6 + steep * 0.2);
      tmp2.lerp(C.scree, smooth(0.3, 0.6, o.mu) * 0.25 * (1 - o.rib));
      tmp2.lerp(C.lowSlope, lowGreen * 0.85);
      c.lerp(tmp2, mk);
      rock = Math.max(rock, mk * (1 - lowGreen * 0.8));
    }
    // stream banks: a margin of pale gravel and wet earth
    const farS = smooth(140, 320, o.r);
    c.lerp(C.gravel, (1 - smooth(o.rw * 0.5, o.rw * 0.5 + 1.4 + 1.2 * (0.5 + o.pat), o.rd)) * 0.8 * (1 - farS));
    c.lerp(C.wet, o.bed * (0.35 + 0.5 * farS));
    // snow: early summer, the photos' cover: the whole upper massif, ragged tongues reaching far down the gullies,
    // ribs and the steepest faces bare; old patches linger in hollows of the spurs
    let sv = -1;
    if (o.mas > 30 && !o.domeWin) {
      const hRel = (y - 118) / 30;
      sv = Math.min(0.5 + hRel + (o.pat2 + o.pat * 0.5) * 0.9, 1.2) + o.gul * 0.5 - o.rib * 0.45 - steep * 0.3;
    }
    out.snow = sv;
    const open = (1 - sk) * (1 - o.bed) * smooth(o.rw * 0.5 + 1.5, o.rw * 0.5 + 5, o.rd) * (1 - mk) * (1 - dk);
    out.poppy = o.r < 320 ? MathUtils.clamp((o.pat2 + 0.15) * 2.2, 0, 1) * open : 0;
    out.yel = o.r < 520 ? L.yellow(x, z) * open * (1 - 0.6 * o.hum) : 0;
    out.rock = rock;
    out.mas = mk;
    // the fan: where a point lies round the nearest summit, spread out with depth below it, so the ribs the shader
    // draws radiate from the summits and converge toward them, as on the real faces
    const az = Math.atan2(x, -z); let best = 1e9;
    for (const p of PEAKS) { const d = Math.abs(az - p.az); if (d < best) { best = d; const Hp = SPINE * Math.tan(p.el) + CAM_Y; out.fan = (az - p.az) * SPINE / Math.max(20, Hp - y + 28) + p.az * 40; } }
  });
  const lnK = nG / Math.log(RG / R0);
  bakeSun(g, nA, nR, (x, z, ij) => {
    const r = Math.hypot(x, z); if (r < R0 || r >= R1) return false;
    ij[0] = (Math.atan2(x, -z) - A0) / (A1 - A0) * nA;
    ij[1] = r <= RG ? Math.log(r / R0) * lnK : nG + nL * Math.pow((r - RG) / (R1 - RG), 1 / 1.15);
    return true;
  }, { row0: Math.floor(Math.log(30 / R0) * lnK), stride: 3, t0: (x, z) => Math.max(1.5, Math.hypot(x, z) * 0.012), steps: 14, growth: 1.4 });
  return new Mesh(g, mat);
}
