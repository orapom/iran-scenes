// The land of the Jereh narcissus field: the silty field under the camera (a gently rolling alluvial terrace, soil
// showing between the clumps, a trodden path), the pale stony rangeland that rises behind the konar trees, and the
// layered grey limestone ridges of the southern Zagros that close the valley. Units are metres; the ridges are
// quietly miniaturised (set at 600-1000 m with their real angular height) so they fit inside the far plane.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, MeshStandardMaterial, Color, MathUtils } from 'three';
import { simplex2, fbm2, ridged, smooth } from './noise.js';
import { U, addUniforms, hazeFrag, GLSL_NOISE } from './shade.js';
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter } from 'three';
import { noise2, rng } from '../../tex.js';

// A 4 m tile of the field's soil, baked once: r fine grain, g crust (0 in a crack), b scattered bits (0.5 litter,
// 1 pebble), a height for the bump (clods and pebbles raised, cracks sunk) — also used coarse for broad patches.
function soilTexture(S = 512) {
  const oct = [8, 16, 32, 64, 128].map((p, i) => [noise2(71 + i, p), p]);
  const crack = noise2(91, 24), crack2 = noise2(92, 48), rr = rng(93);
  const data = new Uint8Array(S * S * 4), bits = new Float32Array(S * S);
  // pebbles and leaves: little blobs stamped into the tile (wrapping)
  for (let k = 0; k < 700; k++) {
    const cx = rr() * S, cy = rr() * S, peb = rr() < 0.45, rad = peb ? 1 + rr() * 2.2 : 1.5 + rr() * 3, el = 0.5 + rr() * 0.6;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy * el) / rad; if (d > 1) continue;
      const i = ((Math.floor(cy + dy) + S) % S) * S + ((Math.floor(cx + dx) + S) % S); bits[i] = peb ? 1 : Math.max(bits[i], 0.5);
    }
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let f = 0, a = 0.5, n = 0; for (const [no, p] of oct) { f += a * no(x / S * p, y / S * p); n += a; a *= 0.55; } f /= n;
    const c1 = Math.abs(crack(x / S * 24, y / S * 24) - 0.5), c2 = Math.abs(crack2(x / S * 48, y / S * 48) - 0.5);
    const cr = Math.min(1, Math.min(c1 / 0.035, 1) * (0.6 + 0.4 * Math.min(c2 / 0.04, 1)));
    const i = y * S + x, b = bits[i];
    const h = f * 0.75 + cr * 0.03 + (b > 0.9 ? 0.12 : b > 0.4 ? 0.04 : 0);
    data[i * 4] = f * 255; data[i * 4 + 1] = cr * 255; data[i * 4 + 2] = b * 255; data[i * 4 + 3] = Math.min(1, h) * 255;
  }
  const t = new DataTexture(data, S, S); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true;
  t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}

const DEG = Math.PI / 180;

// ------------------------------------------------------------------ height, field and path
export function makeLand() {
  const nA = simplex2(11), nB = simplex2(23), nC = simplex2(37), nD = simplex2(41), nE = simplex2(53);
  // the trodden path: from behind the camera on the right it bends left through the field toward a gap in the trees
  const PATH = [[3.4, 2], [3.1, -3], [2.2, -8], [0.6, -14], [-1.6, -21], [-3.2, -29], [-4.4, -38], [-5.6, -52], [-7.5, -70]];
  function pathDist(x, z) {
    let best = 1e9;
    for (let i = 0; i < PATH.length - 1; i++) {
      const [ax, az] = PATH[i], [bx, bz] = PATH[i + 1], abx = bx - ax, abz = bz - az;
      const t = MathUtils.clamp(((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz), 0, 1);
      best = Math.min(best, Math.hypot(x - ax - abx * t, z - az - abz * t));
    }
    return best;
  }
  // where the field ends: an irregular edge 34-75 m out, under and just beyond the konar band
  const edge = (x, z) => {
    const a = Math.atan2(x, -z);
    return 46 + 14 * nA(a * 2.2, 3.1) + 8 * nB(a * 6, 7.7) + Math.max(0, a / DEG - 30) * 0.9;
  };
  function height(x, z) {
    const r = Math.hypot(x, z);
    // the terrace: almost flat, low swells a few decimetres high, small hummocks where clumps of bulbs sit
    let h = 0.22 * fbm2(nC, x * 0.045, z * 0.045, 3) + 0.02 * nD(x * 0.6, z * 0.6) + 0.012 * nE(x * 2.3, z * 2.3);
    h += 0.004 * r; // the field rises very slightly toward the trees
    // the stony rangeland behind: rises from ~80 m, higher on the right, a low saddle left of centre
    const a = Math.atan2(x, -z) / DEG;
    const side = 0.35 + 0.65 * smooth(-30, 35, a) + 0.25 * fbm2(nA, a * 0.03, 1.7, 2);
    h += smooth(58, 210, r) * (11 + 4 * fbm2(nB, x * 0.006, z * 0.006, 3)) * side;   // (p-002: the low warm stony rise)
    h += smooth(90, 300, r) * 2.2 * fbm2(nE, x * 0.03, z * 0.03, 3);
    // and falls away again into the valley floor before the ridges
    h -= smooth(380, 520, r) * 10;
    return h;
  }
  // 0..1: how thickly the narcissus plants (leaves) grow here
  function cover(x, z) {
    const r = Math.hypot(x, z), e = edge(x, z);
    // the edge thins out raggedly, deeper in some places than others (p-004: no level line where the field ends)
    let d = 1 - smooth(e - 12 - 10 * Math.max(0, nB(x * 0.05, z * 0.05)), e + 2, r);
    const patch = fbm2(nD, x * 0.09 + 4, z * 0.09, 3);                      // thinner patches, grassy openings
    d *= MathUtils.clamp(0.95 + patch * 1.1, 0.12, 1);
    return MathUtils.clamp(d, 0, 1);
  }
  // 0..1: how many of those plants flower: across the far field broad dark leafy pockets where few do (p-004)
  function bloom(x, z) {
    const r = Math.hypot(x, z);
    const pocket = fbm2(nE, x * 0.06 + 9, z * 0.11 - 3, 3);
    let b = MathUtils.lerp(1, MathUtils.clamp(0.6 + pocket * 2.4, 0.1, 1), smooth(12, 28, r));
    // far off, depth stacks on the screen, so pockets that vary with depth average out into a level white line:
    // there the leafy stretches run along the azimuth (wide gaps in the far band, as in p-004)
    const az = fbm2(nC, Math.atan2(x, -z) * 13 + 2, 0.4 + r * 0.006, 3);
    b *= MathUtils.lerp(1, MathUtils.clamp(0.3 + az * 3.0, 0.0, 1), smooth(15, 30, r));
    return b;
  }
  const field = (x, z) => cover(x, z) * bloom(x, z);
  return { height, field, cover, bloom, edge, pathDist, PATH };
}

// ------------------------------------------------------------------ the ground mesh (a polar grid round the camera)
function polarGrid(r0, r1, NR, a0, a1, NA, fn) {
  const pos = new Float32Array((NR + 1) * (NA + 1) * 3), idx = [];
  for (let i = 0; i <= NR; i++) {
    const t = i / NR, r = r0 * Math.pow(r1 / r0, t);
    for (let j = 0; j <= NA; j++) {
      const a = a0 + (a1 - a0) * j / NA, x = Math.sin(a) * r, z = -Math.cos(a) * r, k = (i * (NA + 1) + j) * 3;
      pos[k] = x; pos[k + 1] = fn(x, z); pos[k + 2] = z;
    }
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
    const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(new Uint32BufferAttribute(idx, 1));
  g.computeVertexNormals(); return g;
}

export function groundMesh(L) {
  const g = polarGrid(0.2, 560, 300, -70 * DEG, 70 * DEG, 260, L.height);
  // per vertex: how thick the field is (for the shade under the leaves) and how far the path is
  const p = g.attributes.position, n = p.count, fa = new Float32Array(n), pa = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i); fa[i] = L.cover(x, z); pa[i] = L.pathDist(x, z); }
  g.setAttribute('aField', new Float32BufferAttribute(fa, 1)); g.setAttribute('aPath', new Float32BufferAttribute(pa, 1));
  const m = new MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
  const gtex = soilTexture();
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); sh.uniforms.uSoil = { value: gtex };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aField; attribute float aPath; varying float vField; varying float vPath; varying vec3 vW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvField = aField; vPath = aPath; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying float vField; varying float vPath; varying vec3 vW; uniform sampler2D uSoil;\n${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `
        float r = length(vW.xz);
        vec2 q = vW.xz;
        // the baked soil tile (4 m): fine grain, crust cracks, pebbles and litter, height; and a second, coarse lookup
        vec4 t1 = texture2D(uSoil, q * 0.25), t2 = texture2D(uSoil, q * 0.043 + 0.37);
        float n1 = vnoise(q * 0.35) * 0.6 + t2.r * 0.4;
        // silty alluvial soil, pale and dry on top
        vec3 soil = mix(vec3(0.30, 0.245, 0.18), vec3(0.45, 0.38, 0.29), n1);
        soil *= 0.82 + 0.3 * t1.r;
        soil *= mix(0.95, 1.0, t1.g);                                                   // crust cracks (faint: LATER)
        float near = 1.0 - smoothstep(6.0, 16.0, r);
        soil = mix(soil, vec3(0.46, 0.42, 0.36) * (0.8 + 0.3 * t1.r), step(0.75, t1.b) * near * 0.6);   // limestone pebbles
        soil = mix(soil, vec3(0.42, 0.32, 0.18) * (0.8 + 0.4 * t1.r), step(0.35, t1.b) * step(t1.b, 0.65) * 0.5);  // dry leaves, straw
        // the path: trodden smooth and paler
        // short fresh winter grass and seedlings over most of the ground, the soil showing in small patches
        float gn = vnoise(q * 1.7) * 0.5 + vnoise(q * 6.0) * 0.3 + t1.r * 0.2;
        float grass = smoothstep(0.35, 0.6, gn + 0.25 * (t2.a - 0.5)) * mix(0.95, 0.6, smoothstep(20.0, 50.0, r));
        vec3 c = mix(soil, mix(vec3(0.14, 0.24, 0.06), vec3(0.26, 0.36, 0.10), t1.r) * (0.8 + 0.4 * vnoise(q * 23.0)), grass);
        // under the narcissus the ground lies in the leaves' shade, littered with old leaves
        c = mix(c, c * vec3(0.62, 0.66, 0.58), smoothstep(0.1, 0.9, vField));
        // far away, where single plants can no longer be told apart, it takes the colour of the canopy
        float fade = smoothstep(9.0, 30.0, r) * vField;
        c = mix(c, vec3(0.13, 0.20, 0.15) * (0.8 + 0.4 * t2.r), fade * 0.9);
        // beyond the field: the stony rangeland, pale limestone grit with dry grass and green flushes after rain
        float range = smoothstep(55.0, 100.0, r);
        vec3 rl = mix(vec3(0.50, 0.45, 0.35), vec3(0.66, 0.60, 0.49), t2.r);
        rl = mix(rl, vec3(0.34, 0.36, 0.19), smoothstep(0.5, 0.8, t2.a) * 0.55);
        rl *= 0.85 + 0.25 * t1.r;
        rl = mix(rl, vec3(0.74, 0.68, 0.57), step(0.75, t1.b) * 0.5);                    // loose limestone stones
        c = mix(c, rl, range * (1.0 - vField));
        diffuseColor.rgb = c;
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        diffuseColor.rgb = mix(c, vec3(lum) * vec3(0.8, 0.88, 1.1), 0.45 * uNight);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { // clods, cracks and grit from the baked height, strong near, gone far (view space throughout)
          float k = 1.0 - smoothstep(3.0, 14.0, length(vW.xz));
          float hb = texture2D(uSoil, vW.xz * 0.25).a;
          vec3 pv = -vViewPosition, dpx = dFdx(pv), dpy = dFdy(pv);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
          vec3 grad = sign(det) * (dFdx(hb) * r1 + dFdy(hb) * r2);
          normal = normalize(abs(det) * normal - grad * 0.018 * k);
        }`);
  };
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2; // after the plants that hide most of it
  return mesh;
}

// ------------------------------------------------------------------ the ridges
// Two ranges: a near ridge of folded grey limestone (strata in long ledges, cliffs, scrub of wild almond and konar
// in green dots on the ledges) ~4-6° above the horizon, and a farther, bluer one behind it.
export function ridgeMesh(L, { r0, r1, seed, crest, base, tone, hazeMul = 7 }) {
  const nA = simplex2(seed), nB = simplex2(seed + 1), nC = simplex2(seed + 2);
  const crestAt = (a) => crest[0] + (crest[1] - crest[0]) * (0.5 + 0.5 * fbm2(nA, a * 1.3, 0.3, 4)) + crest[2] * Math.max(0, nB(a * 3.1, 2.2));
  const h = (x, z) => {
    const r = Math.hypot(x, z), a = Math.atan2(x, -z);
    const t = MathUtils.clamp((r - r0) / (r1 - r0), 0, 1);
    const top = crestAt(a) * r1 / 1.0 * Math.tan(DEG);       // crest height in units for that elevation angle at r1
    // a front face rising from the valley floor to the crest, worn into spurs and gullies
    const prof = Math.pow(smooth(0.0, 0.85, t), 0.8) - 0.25 * smooth(0.85, 1.0, t);
    const gul = ridged(nC, a * 14, t * 2.5, 3) - 0.5;
    return base + top * prof * (1 + 0.1 * gul * Math.sin(t * Math.PI));
  };
  const g = polarGrid(r0, r1, 60, -72 * DEG, 72 * DEG, 300, h);
  const m = new MeshStandardMaterial({ roughness: 1, metalness: 0 });
  const toneC = new Color(tone);
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); sh.uniforms.uTone = { value: toneC }; sh.uniforms.uHazeMul = { value: hazeMul };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('uHazeK * vFogDepth', 'uHazeK * uHazeMul * vFogDepth')
      .replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform vec3 uTone; uniform float uHazeMul;\n${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `
        vec3 nrm = normalize(cross(dFdx(vW), dFdy(vW)));
        float slope = 1.0 - abs(nrm.y);
        // strata: long ledges that follow the fold (gently dipping), warped
        float y = vW.y + vW.x * 0.012 + 4.0 * fbmN(vW.xz * 0.008);
        float band = fract(y * 0.07);
        float ledge = smoothstep(0.0, 0.12, band) * (1.0 - smoothstep(0.55, 0.7, band));
        vec3 rock = mix(vec3(0.40, 0.38, 0.35), vec3(0.62, 0.58, 0.51), ledge);
        rock *= 0.85 + 0.25 * fbmN(vW.xz * 0.15 + vec2(y * 0.2, 0.0));
        // scrub on the flatter ledges: dark green dots of wild almond and konar
        float scrub = smoothstep(0.55, 0.78, vnoise(vW.xz * 0.6 + y * 0.5)) * (1.0 - smoothstep(0.45, 0.8, slope));
        vec3 c = mix(rock, vec3(0.22, 0.26, 0.17), scrub * 0.85);
        // greener grass flush on the gentle lower slopes in winter
        c = mix(c, vec3(0.42, 0.44, 0.28), smoothstep(0.55, 0.15, slope) * 0.35 * smoothstep(0.6, 0.3, fbmN(vW.xz * 0.03)));
        c *= uTone;
        diffuseColor.rgb = c;
        diffuseColor.rgb = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.7, 0.8, 1.05), 0.5 * uNight) * (1.0 + 0.8 * uNight);`);
  };
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3 + (r0 > 800 ? 1 : 0); // last: mostly hidden behind trees
  return mesh;
}
