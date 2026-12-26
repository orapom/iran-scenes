// The land of Dasht-e Barm: the flat oak plain under the camera (spring grass, drifts of red poppies and yellow
// mustard, a dusty track, pale limestone stones, the soft shadow of every oak), the stony foothills where the oaks
// stand closer, and the grey limestone ridge of the Zagros behind, its slopes speckled with oaks thinning toward the
// bare crest. Units are metres; the foothills and ridge are quietly brought closer (set within 700 m, at their real
// angular size) so they stay in front of the sun and moon the engine hangs 700 m away.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, MeshLambertMaterial, CanvasTexture, LinearFilter, MathUtils } from 'three';
import { simplex2, fbm2, ridged, smooth } from './noise.js';
import { U, addUniforms, hazeFrag, GLSL_NOISE, GLSL_SHADE } from './shade.js';
import { through } from '../../through.js';

const DEG = Math.PI / 180;

export function makeLand() {
  const nA = simplex2(11), nB = simplex2(23), nC = simplex2(37), nD = simplex2(41), nE = simplex2(53), nF = simplex2(67);
  // the crest of the ridge: elevation (deg) seen from the camera, by azimuth (deg, + right)
  // (a/098: a broad pale peak, a clear saddle, then a long high shoulder to the right)
  const crestDeg = (a) => 9.6 + 1.6 * fbm2(nA, a * 0.018, 0.5, 4) + 2.6 * Math.exp(-(((a + 13) / 8) ** 2)) - 1.9 * Math.exp(-(((a - 1) / 6) ** 2))
    + 1.6 * Math.exp(-(((a - 19) / 13) ** 2)) - 1.4 * Math.exp(-(((a + 38) / 12) ** 2));
  const RF = 300, RR = 470, RC = 660;      // foothills start, ridge foot, crest distance
  // a dusty track across the plain, from the near left to the far right
  const TRACK = [[-60, -6], [-30, -14], [-8, -21], [12, -27], [34, -36], [70, -52], [120, -70]];
  function trackDist(x, z) {
    let best = 1e9;
    for (let i = 0; i < TRACK.length - 1; i++) {
      const [ax, az] = TRACK[i], [bx, bz] = TRACK[i + 1], abx = bx - ax, abz = bz - az;
      const t = MathUtils.clamp(((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz), 0, 1);
      best = Math.min(best, Math.hypot(x - ax - abx * t, z - az - abz * t));
    }
    // a worn farm track is never one width: it pinches and widens, and grass grows over it in patches
    const half = 1 + 0.32 * nE(x * 0.07 + 3, z * 0.07) + 0.14 * nF(x * 0.3, z * 0.3 + 5);
    const patch = smooth(0.5, 0.85, nA(x * 0.28 + 5, z * 0.28 - 2) * 0.7 + nB(x * 0.9, z * 0.9 + 3) * 0.3);
    return best / Math.max(0.45, half) + patch * 1.1;
  }
  function height(x, z) {
    const r = Math.hypot(x, z), a = Math.atan2(x, -z) / DEG;
    // the plain: nearly flat, broad swells under a metre, small hummocks
    let h = 0.55 * fbm2(nC, x * 0.012, z * 0.012, 3) + 0.12 * nD(x * 0.09, z * 0.09) + 0.03 * nE(x * 0.6, z * 0.6);
    h += 0.004 * Math.max(0, r - 20);
    // the plain beyond the grove rolls in long low swells (a/098)
    h += smooth(35, 150, r) * 2.6 * fbm2(nB, x * 0.008 + 4, z * 0.008, 3);
    // the foothills: rolling, stony, rising from the plain
    const fh = smooth(RF - 40, RR, r);
    h += fh * (22 + 14 * fbm2(nB, x * 0.004, z * 0.004, 3)) * (1 + 0.25 * Math.sin(a * 0.09));
    h += smooth(RF - 20, RF + 140, r) * 9 * (fbm2(nF, x * 0.012, z * 0.012, 4) + 0.3);
    // the ridge: a steep face up to the crest, worn into spurs and gullies
    const top = Math.tan(crestDeg(a) * DEG) * RC + 1.6;
    const t = MathUtils.clamp((r - RR) / (RC - RR), 0, 1);
    const face = Math.pow(smooth(0, 1, t), 1.25);
    const gul = (ridged(nE, a * 0.11, t * 2.2, 4) - 0.45) * 0.3 * Math.sin(Math.PI * Math.min(1, t * 1.1));
    h = h * (1 - face) + face * top * (1 + gul) + (1 - face) * 0;
    if (r > RC) h = top * (1 + gul) - (r - RC) * 0.2;
    // rugged limestone: spurs, gullies, rock steps (strong on the face, softer on the foothills)
    const rug = smooth(RF, RR + 40, r);
    h += rug * ((ridged(nD, x * 0.011, z * 0.011, 5) - 0.45) * 12 * (0.6 + 0.8 * face * (1 - face)) + fbm2(nF, x * 0.05, z * 0.05, 3) * 3);
    return h;
  }
  // how thick the poppies are (0..1): broad drifts, densest in the foreground meadow and along the track's edges
  function poppy(x, z) {
    const r = Math.hypot(x, z);
    const d = fbm2(nA, x * 0.05 + 7, z * 0.05, 4) * 3.0 - 0.3 - smooth(60, 220, r) * 0.4 - bare(x, z) * 0.8;   // drifts with real gaps
    const td = trackDist(x, z), edge = Math.exp(-(((td - 2.2) / 1.6) ** 2)) * 0.35;
    return MathUtils.clamp(d + edge, 0, 1) * smooth(0.9, 1.6, td);
  }
  function mustard(x, z) { return MathUtils.clamp(fbm2(nB, x * 0.05 - 3, z * 0.05, 3) * 2.6 - 0.9, 0, 1); }
  // bare, grazed patches of soil and pebbles in the near meadow (a/044, a/049), and patches where the grass is short
  function bare(x, z) { const r = Math.hypot(x, z); return smooth(0.42, 0.72, fbm2(nD, x * 0.16 + 3, z * 0.16, 3) + 0.25 * nF(x * 0.6, z * 0.6)) * (1 - smooth(25, 45, r)); }
  function short(x, z) { return smooth(0.3, 0.7, fbm2(nC, x * 0.11 + 5, z * 0.11, 3) + 0.5); }
  return { height, trackDist, poppy, mustard, bare, short, crestDeg, RF, RR, RC, TRACK };
}

// ------------------------------------------------------------------ a polar grid round the camera
function* polarGridSteps(r0, r1, NR, a0, a1, NA, fn, oz = 0) {
  const pos = new Float32Array((NR + 1) * (NA + 1) * 3); const idx = []; yield;
  for (let i = 0; i <= NR; i++) {
    const t = i / NR, r = r0 * Math.pow(r1 / r0, t);
    for (let j = 0; j <= NA; j++) {
      const a = a0 + (a1 - a0) * j / NA, x = Math.sin(a) * r, z = oz - Math.cos(a) * r, k = (i * (NA + 1) + j) * 3;
      pos[k] = x; pos[k + 1] = fn(x, z); pos[k + 2] = z;
    }
   yield; } yield;
  for (let i = 0; i < NR; i++) { for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } yield; } yield;
  const g = new BufferGeometry(); yield; g.setAttribute('position', new Float32BufferAttribute(pos, 3)); yield; g.setIndex(new Uint32BufferAttribute(idx, 1)); yield;
  g.computeVertexNormals(); yield; return g;
}

// ------------------------------------------------------------------ baked oak shadows on the land
// Every oak beyond the shadow map's reach throws a soft shadow onto this map: its crown projected along the light (an
// ellipse, soft at the rim, a denser core), its trunk a short dark stroke. The grass and the ground read it.
export function bakeShadows(trees, sunDir, box) {
  const S = 2048, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  const k = S / box.size, tanEl = sunDir.y / Math.hypot(sunDir.x, sunDir.z);
  const away = { x: -sunDir.x / Math.hypot(sunDir.x, sunDir.z), z: -sunDir.z / Math.hypot(sunDir.x, sunDir.z) };
  for (const t of trees) {
    const off = t.cy / tanEl, len = Math.max(t.w, t.ry * 2 / tanEl * 0.8), wid = t.w;
    const cx = (t.x + away.x * off - box.x0) * k, cz = (t.z + away.z * off - box.z0) * k;
    if (cx < -60 || cz < -60 || cx > S + 60 || cz > S + 60) continue;
    g.save(); g.translate(cx, cz); g.rotate(Math.atan2(away.z, away.x));
    const rad = Math.max(1.5, wid * 0.5 * k);
    g.scale(len / wid, 1);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
    gr.addColorStop(0, `rgba(0,0,0,${0.62 * (t.dense ?? 1)})`); gr.addColorStop(0.7, `rgba(0,0,0,${0.5 * (t.dense ?? 1)})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rad, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  const t = new CanvasTexture(c); t.magFilter = LinearFilter; t.flipY = false;
  U.uShadeTex.value = t; U.uShadeBox.value.set(box.x0, box.z0, box.size);
  return t;
}

// ------------------------------------------------------------------ the ground
export function groundMesh(...a) { return through(groundMeshSteps(...a)); }
export function* groundMeshSteps(L, oz = 0) {
  const g = yield* polarGridSteps(0.25, 700 + oz, 280, -78 * DEG, 78 * DEG, 260, L.height, oz);
  const p = g.attributes.position, n = p.count, at = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { if (!(i & 4095)) yield; const x = p.getX(i), z = p.getZ(i); at[i * 3] = L.trackDist(x, z); at[i * 3 + 1] = L.poppy(x, z); at[i * 3 + 2] = L.mustard(x, z); }
  g.setAttribute('aLand', new Float32BufferAttribute(at, 3));
  // the broad, slow variation of the meadow, worked out once per vertex (the fragment shader adds the fine grain)
  const nV = simplex2(91), bv = new Float32Array(n);
  for (let i = 0; i < n; i++) { if (!(i & 4095)) yield; const x = p.getX(i), z = p.getZ(i); bv[i] = 0.5 + 0.5 * fbm2(nV, x * 0.03, z * 0.03, 4); }
  const bb = new Float32Array(n); for (let i = 0; i < n; i++) bb[i] = L.bare(p.getX(i), p.getZ(i));
  g.setAttribute('aBroad', new Float32BufferAttribute(bv, 1)); g.setAttribute('aBare', new Float32BufferAttribute(bb, 1));
  const m = new MeshLambertMaterial();
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.uniforms.uRF = { value: L.RF }; sh.uniforms.uRR = { value: L.RR };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aLand; attribute float aBroad; attribute float aBare; varying vec3 vLand; varying vec3 vW; varying float vBroad; varying float vBare;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvLand = aLand; vBroad = aBroad; vBare = aBare; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader, 'mix(1.0, 1.15, smoothstep(250.0, 650.0, length(vW.xz)))')
      .replace('#include <common>', `#include <common>\nvarying vec3 vLand; varying vec3 vW; varying float vBroad; varying float vBare; uniform float uRF; uniform float uRR;\n${GLSL_NOISE}\n${GLSL_SHADE}`)
      .replace('#include <color_fragment>', `
        vec2 q = vW.xz; float r = length(q);
        vec3 nrm = normalize(cross(dFdx(vW), dFdy(vW))); float slope = 1.0 - abs(nrm.y);
        float bareK = vBare;
        float n1 = vBroad * 0.6 + 0.4 * vnoise(q * 0.11), n2 = vnoise(q * 0.9), n3 = vnoise(q * 4.0), nb = vnoise(q * 0.025 + 3.0) * 0.7 + n1 * 0.3;
        // the spring meadow: deep green where it is damp, yellow-green on the swells, a few drier tawny patches
        vec3 grass = mix(vec3(0.25, 0.37, 0.08), vec3(0.42, 0.52, 0.13), n1);
        grass = mix(grass, grass * vec3(1.12, 1.15, 0.9), smoothstep(40.0, 200.0, r));   // the open plain beyond: fresh, bright
        grass = mix(grass, vec3(0.42, 0.45, 0.16), smoothstep(0.55, 0.8, nb) * 0.6);
        grass = mix(grass, vec3(0.50, 0.46, 0.26), smoothstep(0.7, 0.88, vnoise(q * 0.05 + 9.0)) * 0.45);
        grass *= 0.82 + 0.3 * n2 * (0.6 + 0.4 * n3);
        // further out the plain is a patchwork, not one green band: lush dark-green hollows, bright lime swells, worn
        // tawny and bare-soil patches where the flocks graze (a/098, a/049)
        float mid = smoothstep(45.0, 110.0, r);
        if (mid > 0.0) {
          float pa = vnoise(q * 0.018 + 5.0) * 0.65 + vnoise(q * 0.05 + 1.0) * 0.35, pb = vnoise(q * 0.045 - 2.0) * 0.6 + n2 * 0.4;
          grass = mix(grass, vec3(0.20, 0.32, 0.08), smoothstep(0.55, 0.72, pa) * 0.55 * mid);
          grass = mix(grass, vec3(0.55, 0.62, 0.18), smoothstep(0.5, 0.32, pa) * 0.45 * mid);
          grass = mix(grass, vec3(0.56, 0.50, 0.32) * (0.85 + 0.3 * n2), smoothstep(0.62, 0.78, pb) * 0.7 * mid);
        }
        // flowers seen from afar: red poppy drifts, yellow mustard, a white speckle of chamomile
        float pop = vLand.y * smoothstep(0.45, 0.75, vnoise(q * 1.7) * 0.6 + n3 * 0.4 + vLand.y * 0.3);
        grass = mix(grass, vec3(0.55, 0.07, 0.04), pop * 0.5 * smoothstep(30.0, 70.0, r));
        float mus = vLand.z * smoothstep(0.55, 0.8, vnoise(q * 2.3 + 4.0));
        grass = mix(grass, vec3(0.75, 0.66, 0.12), mus * 0.4 * smoothstep(30.0, 70.0, r));
        grass = mix(grass, vec3(0.75, 0.74, 0.62), smoothstep(0.82, 0.95, vnoise(q * 3.1 + 7.0)) * 0.25 * smoothstep(8.0, 25.0, r));
        // the track: dusty pale earth, two wheel ruts, grass down the middle
        float tr = 1.0 - smoothstep(0.9, 1.6, vLand.x);
        vec3 dust = mix(vec3(0.55, 0.47, 0.34), vec3(0.68, 0.60, 0.46), n2) * (0.88 + 0.2 * n3);
        float rut = smoothstep(0.25, 0.0, abs(vLand.x - 0.62));
        dust = mix(dust, dust * 0.82, rut);
        vec3 c = mix(grass, mix(dust, grass * 0.9, smoothstep(0.25, 0.0, vLand.x) * 0.7), tr);
        // grazed bare patches: brown soil, pebbles, grass worn thin at the edges
        if (bareK > 0.01) {
          vec3 soil = mix(vec3(0.36, 0.29, 0.20), vec3(0.50, 0.42, 0.30), n2) * (0.85 + 0.25 * n3);
          float peb = smoothstep(0.72, 0.8, vnoise(q * 9.0 + 2.0)) * 0.7 + smoothstep(0.78, 0.86, vnoise(q * 23.0)) * 0.5;
          soil = mix(soil, vec3(0.68, 0.65, 0.58) * (0.8 + 0.3 * n3), min(1.0, peb));
          c = mix(c, soil, smoothstep(0.15, 0.6, bareK + (n3 - 0.5) * 0.3));
        }
        // limestone stones in the grass, more toward the foothills
        float stony = smoothstep(uRF - 120.0, uRF + 60.0, r);
        float st = smoothstep(0.78 - 0.12 * stony, 0.86 - 0.12 * stony, vnoise(q * 2.2 + 1.3) * 0.7 + n3 * 0.3);
        c = mix(c, vec3(0.62, 0.60, 0.54) * (0.85 + 0.3 * n3), st * 0.6);
        float rockM = 0.0;
        if (r > uRF - 40.0) {
        // the foothills: thinner grass on stony soil, tawny where it is dry, grey rock showing on the steeps
        vec3 hill = mix(vec3(0.30, 0.34, 0.15), vec3(0.50, 0.47, 0.32), smoothstep(0.35, 0.7, fbmN(q * 0.03 + 1.0)));
        hill = mix(hill, vec3(0.58, 0.56, 0.50), smoothstep(0.25, 0.55, slope) * 0.6);
        hill *= 0.8 + 0.35 * fbmN(q * 0.4);
        hill = mix(hill, vec3(0.56, 0.48, 0.34), smoothstep(0.55, 0.75, vnoise(q * 0.06 + 4.0)) * 0.5);            // tawny dry patches
        hill = mix(hill, vec3(0.62, 0.60, 0.55), smoothstep(0.7, 0.85, vnoise(q * 0.5) * 0.6 + vnoise(q * 2.0) * 0.4) * 0.7); // limestone outcrops
        c = mix(c, hill, smoothstep(uRF - 30.0, uRF + 90.0, r));
        // the ridge: grey limestone in ledges (the strata dip gently), scree fans, grass on the gentler steps
        float yb = vW.y + vW.x * 0.03 + 6.0 * fbmN(q * 0.01);
        float band = fract(yb * 0.09);
        float ledge = smoothstep(0.0, 0.15, band) * (1.0 - smoothstep(0.55, 0.75, band));
        vec3 rock = mix(vec3(0.60, 0.57, 0.50), vec3(0.76, 0.72, 0.63), ledge * 0.8 + 0.2 * fbmN(q * 0.07));   // pale limestone (a/098)
        rock *= 0.82 + 0.3 * fbmN(q * vec2(0.08, 0.3) + yb * 0.1);
        rock *= 0.85 + 0.3 * vnoise(vec2(q.x * 0.09, vW.y * 0.02));   // gullies down the face
        rock = mix(rock, vec3(0.46, 0.46, 0.32), smoothstep(0.5, 0.2, slope) * 0.25 * smoothstep(0.35, 0.6, fbmN(q * 0.05)));
        rockM = smoothstep(uRR - 60.0, uRR + 40.0, r) * mix(0.75, 1.0, smoothstep(0.2, 0.5, slope));
        c = mix(c, rock, rockM);
        // oak dots on the far slopes too small to model: dark green speckle, thinning up toward the crest
        float hy = smoothstep(170.0, 40.0, vW.y);
        float dots = smoothstep(0.5, 0.66, vnoise(q * 0.32) * 0.5 + vnoise(q * 1.3) * 0.5) * smoothstep(uRF + 60.0, uRR + 30.0, r) * hy;
        c = mix(c, vec3(0.12, 0.16, 0.08), dots * 0.85);
        }
        // the oaks' shadows
        c *= mix(0.35, 1.0, oakShade(q));
        diffuseColor.rgb = c;
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        diffuseColor.rgb = mix(c, vec3(lum) * vec3(0.8, 0.88, 1.1), 0.45 * uNight);
        diffuseColor.rgb *= 1.0 + (1.0 - uNight) * rockM * 0.45;   // the bright face throws back the sky's light
        diffuseColor.rgb *= 1.0 + uNight * rockM * (0.7 + 0.9 * smoothstep(0.4, 0.65, lum));   // the pale limestone face holds the moonlight`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float kb = 1.0 - smoothstep(4.0, 30.0, length(vW.xz));
        if (kb > 0.0) { // clumps and stones in relief, close up
          float k = kb;
          float hb = vnoise(vW.xz * 6.0) * 0.6 + vnoise(vW.xz * 17.0) * 0.4;
          vec3 pv = -vViewPosition, dpx = dFdx(pv), dpy = dFdy(pv);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
          vec3 grad = sign(det) * (dFdx(hb) * r1 + dFdy(hb) * r2);
          normal = normalize(abs(det) * normal - grad * 0.02 * k);
        }`);
  };
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.renderOrder = 2;
  return mesh;
}
