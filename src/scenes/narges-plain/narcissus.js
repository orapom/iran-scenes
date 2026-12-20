// The narcissus field. Every plant is grown once on the CPU (clumps of bulbs, each with its strap leaves and, most of
// them, a flowering scape topped by a papery spathe and an umbel of flowers on pedicels of different lengths, a few
// buds among them and an older flower going over), then drawn at the detail its distance needs:
//   < ~3.4 m   leaves, scapes, spathes and pedicels as one mesh of their own (no two alike); flowers at full detail
//   ~3.4-11 m  instanced leaf tufts and scapes; flowers with fewer rows
//   ~11-28 m   tufts; each flower a small six-pointed star with its cup
//   ~28-75 m   tufts; each umbel a camera-facing card on which a few flowers are drawn
// All of it bends to the same wind (shade.js), rooted where it grows, so the whole field moves as one in a gust.
import {
  BufferGeometry, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, Mesh, MeshStandardMaterial, MeshLambertMaterial, Matrix4,
  Quaternion, Vector3, Group, DoubleSide, PlaneGeometry, ShaderMaterial, MathUtils,
} from 'three';
import { rng } from '../../tex.js';
import { U, WIND, addUniforms, hazeFrag, GLSL_NOISE } from './shade.js';
import { Builder, flowerGeometry, budGeometry, starGeometry } from './flowerGeo.js';

const DEG = Math.PI / 180, UP = new Vector3(0, 1, 0);

// ------------------------------------------------------------------ materials
const VERT_HEAD = /* glsl */`
  vec4 wpos = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    wpos = instanceMatrix * wpos;
  #endif
  wpos = modelMatrix * wpos;
  float H = max(aRoot.w, 0.05), hy = wpos.y;
  #ifdef IS_HEAD
    vec4 cen = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); hy = cen.y;
  #endif
  float kk = clamp((hy - aRoot.y) / H, 0.0, 1.35);
  vec2 wd = windAt(aRoot.xyz);
  vec2 off = wd * kk * kk * H * 0.5;
  #ifdef IS_HEAD
    off += vec2(sin(uTime * 4.7 + aHead.z * 40.0), cos(uTime * 3.9 + aHead.z * 31.0)) * 0.0022 * (0.3 + length(wd)) * kk;
  #endif
  wpos.xz += off; wpos.y -= dot(off, off) / H * 0.6;
  vW = wpos.xyz; vH = hy - aRoot.y;
  vec4 mvPosition = viewMatrix * wpos;
  gl_Position = projectionMatrix * mvPosition;`;

// light through a thin, pale surface when the sun is behind it (and a little, always: petals are not opaque)
const TRANS = /* glsl */`
  vec3 Vd = normalize(vW - cameraPosition);
  float back = pow(clamp(dot(Vd, uSunDir), 0.0, 1.0), 2.5);
  float behind = clamp(-dot(normal, (viewMatrix * vec4(uSunDir, 0.0)).xyz) * 0.7 + 0.45, 0.0, 1.0);`;

// full PBR for the nearest flowers; the many smaller ones a step farther are lit the cheaper way (same colours)
function headMaterial(cheap = false) {
  const m = cheap ? new MeshLambertMaterial({ side: DoubleSide }) : new MeshStandardMaterial({ side: DoubleSide, roughness: 0.5, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.defines = { ...(sh.defines || {}), IS_HEAD: '' };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${WIND}\nattribute float aPart; attribute vec2 aUV; attribute vec4 aRoot; attribute vec4 aHead;
        varying float vPart; varying vec2 vUV; varying vec4 vHead; varying vec3 vW; varying float vH;`)
      .replace('#include <project_vertex>', `vPart = aPart; vUV = aUV; vHead = aHead;\n${VERT_HEAD}`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying float vPart; varying vec2 vUV; varying vec4 vHead; varying vec3 vW; varying float vH;\n${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `
        float age = vHead.x, tint = vHead.y, sd = vHead.z, dist = length(vW - cameraPosition);
        vec3 c; float trans = 0.0, rough = 0.5;
        if (vPart < 0.5) {            // tepal
          float u = vUV.x, v = vUV.y;
          // (k026, k019: clean white, only the claw green-cream and the thin margins faintly creamy)
          c = vec3(0.955, 0.95, 0.915) * (0.96 + 0.06 * sd);
          c = mix(vec3(0.80, 0.82, 0.58), c, smoothstep(0.02, 0.2, v));             // green-cream at the claw
          c *= 0.9 + 0.1 * smoothstep(0.0, 0.35, v);                                   // in the cup's shadow at the base
          float f = fwidth(u * 9.0) + fwidth(v * 3.0);
          float vein = pow(abs(sin((u * 9.0 + sd * 7.0 + v * v * 1.3) * 3.1416)), 6.0);
          c *= 1.0 - 0.07 * vein * (1.0 - smoothstep(0.25, 0.9, f)) * smoothstep(0.05, 0.3, v);
          c *= 1.0 - 0.06 * (1.0 - smoothstep(0.0, 0.12, abs(u))) * (1.0 - smoothstep(0.2, 0.9, f));   // the midrib
          c = mix(c, c * vec3(1.0, 0.98, 0.9), smoothstep(0.6, 1.0, abs(u)) * 0.35);   // thinner, creamier margins
          // going over: cream, then papery tan from the margins and tip in
          c = mix(c, vec3(0.80, 0.70, 0.45), smoothstep(0.1, 0.8, age) * 0.75);
          c = mix(c, vec3(0.45, 0.32, 0.17), smoothstep(0.45, 1.0, age) * smoothstep(0.3, 1.0, abs(u) * 0.6 + v * 0.7));
          trans = 0.85 * (1.0 - 0.6 * age); rough = 0.42;
          // dew: a few drops on the nearest flowers, each a tiny bright bead
          vec2 dc = vec2(u * 4.0, v * 6.0) + sd * 13.0; vec2 cid = floor(dc);
          float dh = h21(cid + 3.1); float dd = length(fract(dc) - 0.5 - (vec2(h21(cid), h21(cid + 7.0)) - 0.5) * 0.5);
          float drop = step(0.985, dh) * smoothstep(0.22, 0.12, dd) * (1.0 - smoothstep(0.8, 1.8, dist));
          c = mix(c, c * 0.8, drop * 0.5);
          totalDrop = drop * smoothstep(0.17, 0.0, dd);
        } else if (vPart < 1.5) {     // the cup, outside
          vec3 gold = vec3(0.95, 0.56, 0.03), orange = vec3(0.93, 0.42, 0.01);
          c = mix(gold, orange, tint * 0.8 + 0.1);
          c = mix(c, vec3(0.92, 0.80, 0.45), smoothstep(7.0, 16.0, dist) * 0.45);
          c = mix(c, c * vec3(1.0, 0.8, 0.6), smoothstep(0.75, 1.0, vUV.y) * 0.6);   // the rim a shade deeper
          c = mix(c * vec3(0.95, 1.05, 0.9), c, smoothstep(0.0, 0.4, vUV.y));
          c *= 0.92 + 0.1 * sin(vUV.x * 6.2832 * 18.0);                               // fine pleats
          c = mix(c, vec3(0.45, 0.22, 0.05), smoothstep(0.3, 1.0, age));
          trans = 0.8; rough = 0.55;
        } else if (vPart < 2.5) {     // the cup's inside and floor: deeper, in its own shade
          // the throat lies in deep shade, the inside of the rim lit (k026: the cup reads as a bowl, not a ring)
          c = mix(vec3(0.84, 0.40, 0.01), vec3(0.95, 0.50, 0.015), smoothstep(0.0, 0.9, vUV.y)) * mix(1.0, 0.9, tint);
          c = mix(c, vec3(0.92, 0.80, 0.45), smoothstep(7.0, 16.0, dist) * 0.45);
          c = mix(c, vec3(0.35, 0.18, 0.04), smoothstep(0.3, 1.0, age));
          trans = 0.6 + 0.5 * vUV.y;
        } else if (vPart < 3.5) {     // the tube: greenish white
          c = mix(vec3(0.72, 0.78, 0.55), vec3(0.45, 0.58, 0.30), vUV.y * vUV.y);
          trans = 0.4;
        } else if (vPart < 4.5) {     // the ovary
          c = vec3(0.17, 0.30, 0.09); trans = 0.2;
        } else if (vPart < 5.5) {     // anthers
          c = vec3(0.88, 0.52, 0.05); trans = 0.6;
        } else {                      // the bud
          float v = vUV.y;
          c = mix(vec3(0.40, 0.55, 0.28), vec3(0.85, 0.85, 0.62), smoothstep(0.25, 0.6, v));
          c = mix(c, vec3(0.93, 0.88, 0.60), smoothstep(0.7, 1.0, v) * 0.6);
          c *= 1.0 - 0.12 * pow(abs(sin(vUV.x * 3.1416 * 6.0)), 8.0) * step(0.4, v);   // the folded tepals' seams
          trans = 0.6;
        }
        // by moonlight: petals keep a slightly warm white (the eye still reads them white), cups a faint gold
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum) * vec3(1.06, 1.0, 0.9), (vPart < 0.5 || vPart > 5.5 ? 0.3 : 0.25) * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;')
      .replace('void main() {', 'void main() {\n  float totalDrop = 0.0;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${TRANS}
        totalEmissiveRadiance += diffuseColor.rgb * uSunCol * trans * (mix(0.24, 0.05, uNight) + mix(0.8, 1.6, uNight) * back * behind);
        totalEmissiveRadiance += uSunCol * totalDrop * 2.5 * (0.3 + back);
        // a little sky light on the petals' faces that look up, so the far side is dark but not black
        if (vPart < 0.5) totalEmissiveRadiance += diffuseColor.rgb * vec3(0.025, 0.03, 0.045) * uNight * (0.5 + 0.5 * normal.y);`);
  };
  return m;
}

function vegMaterial() {
  const m = new MeshLambertMaterial({ side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${WIND}\nattribute float aPart; attribute vec2 aUV; attribute vec4 aRoot; attribute float aSeed;
        varying float vPart; varying vec2 vUV; varying float vSeed; varying vec3 vW; varying float vH;`)
      .replace('#include <project_vertex>', `vPart = aPart; vUV = aUV; vSeed = aSeed;\n${VERT_HEAD}`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying float vPart; varying vec2 vUV; varying float vSeed; varying vec3 vW; varying float vH;\n${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `
        float sd = vSeed, dist = length(vW - cameraPosition);
        vec3 c; float trans = 0.3, rough = 0.6;
        float ao = vPart > 3.5 ? mix(0.55, 1.0, smoothstep(0.0, 0.1, vH)) : mix(0.32, 1.0, smoothstep(0.0, 0.26, vH));                    // deep in the clump it is dark
        if (vPart < 0.5) {            // strap leaf: glaucous blue-green, waxy
          float u = vUV.x, v = vUV.y;
          vec3 g1 = vec3(0.41, 0.56, 0.44), g2 = vec3(0.45, 0.58, 0.38), g3 = vec3(0.39, 0.55, 0.47);   // lighter glaucous (LATER, p-004)
          c = sd < 0.33 ? mix(g1, g3, sd * 3.0) : mix(g1, g2, (sd - 0.33) * 1.5);
          c *= 0.88 + 0.2 * vnoise(vec2(sd * 50.0, v * 3.0));
          float f = fwidth(u * 5.0);
          c *= 1.0 - 0.1 * pow(abs(sin(u * 5.0 * 3.1416)), 4.0) * (1.0 - smoothstep(0.3, 1.0, f));   // fine ribs
          // the channelled face lies darker; the rolled margins catch the sky as a light edge (waxy bloom)
          c *= mix(0.85, 1.0, smoothstep(0.35, 0.8, abs(u)));
          c = mix(c, vec3(0.50, 0.58, 0.55), smoothstep(0.72, 0.97, abs(u)) * 0.55 * (1.0 - smoothstep(0.4, 1.0, f)));
          c = mix(c, c * vec3(1.15, 1.15, 1.05), (1.0 - smoothstep(0.0, 0.2, abs(u))) * 0.3);         // the keel
          // a few older leaves: the tip yellowing, then dry and brown
          float tip = smoothstep(0.945, 0.95, sd) * smoothstep(0.75, 0.95, v);
          c = mix(c, mix(vec3(0.42, 0.37, 0.14), vec3(0.32, 0.22, 0.11), step(0.985, sd)), tip);
          trans = 0.45; rough = 0.5 - 0.1 * step(0.5, fract(sd * 7.0));
        } else if (vPart < 1.5) {     // the scape: two-edged, ribbed, a little lighter
          c = vec3(0.13, 0.24, 0.11) * (0.9 + 0.2 * pow(abs(sin(vUV.x * 3.1416 * 6.0)), 2.0));
          c = mix(c, vec3(0.22, 0.30, 0.15), smoothstep(0.85, 1.0, vUV.y));
          trans = 0.4; rough = 0.45;
        } else if (vPart < 2.5) {     // the spathe: papery, see-through, dry brown streaks
          c = vec3(0.64, 0.58, 0.42) * (0.85 + 0.2 * vnoise(vec2(vUV.x * 6.0, vUV.y * 30.0)));
          c = mix(c, vec3(0.38, 0.28, 0.15), smoothstep(0.55, 0.9, vnoise(vec2(vUV.x * 3.0 + sd * 9.0, vUV.y * 4.0))) * 0.6);
          trans = 1.0; rough = 0.7;
        } else if (vPart < 3.5) {     // pedicels
          c = vec3(0.22, 0.34, 0.13); trans = 0.4;
        } else if (vPart < 4.5) {     // fresh winter grass between the clumps: bright green, paler and drier at some tips
          c = mix(vec3(0.20, 0.36, 0.07), vec3(0.34, 0.46, 0.11), sd) * (0.75 + 0.4 * vUV.y);
          c = mix(c, vec3(0.45, 0.42, 0.22), smoothstep(0.8, 1.0, vUV.y) * step(0.7, fract(sd * 13.0)) * 0.7);
          trans = 0.6; rough = 0.6;
        } else {                      // low weeds: rosettes of small darker leaves
          c = mix(vec3(0.12, 0.22, 0.07), vec3(0.20, 0.30, 0.10), sd);
          trans = 0.4;
        }
        c *= ao;
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum) * vec3(0.75, 0.88, 1.1), 0.55 * uNight);
        diffuseColor.rgb = c;
        // dew on the nearest leaves
        vec2 dc = vec2(vUV.x * 3.0, vUV.y * 40.0) + sd * 31.0; vec2 cid = floor(dc);
        float dd = length(fract(dc) - 0.5); float drop = step(0.985, h21(cid)) * smoothstep(0.2, 0.05, dd) * (1.0 - smoothstep(0.6, 1.4, dist)) * step(vPart, 0.5);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${TRANS}
        totalEmissiveRadiance += diffuseColor.rgb * uSunCol * vec3(0.9, 1.05, 0.6) * trans * 0.9 * back * behind * (1.0 - 0.8 * uNight);
        totalEmissiveRadiance += uSunCol * drop * 1.6 * (0.25 + back);
        // by night the moon stands ahead, so the near leaves face away from it: the moonlit sky still lifts them a
        // little, and their waxy edges catch the moon (k019: leaf silhouettes stay apart from one another)
        float nearN = 1.0 - smoothstep(1.5, 9.0, dist);
        totalEmissiveRadiance += c * vec3(0.045, 0.05, 0.06) * uNight * nearN * (0.6 + 0.4 * smoothstep(0.2, 0.9, abs(vUV.x)));
        totalEmissiveRadiance += uSunCol * vec3(0.5, 0.6, 0.75) * uNight * nearN * 0.05 * smoothstep(0.8, 1.0, abs(vUV.x)) * step(vPart, 0.5);`);
  };
  return m;
}

// ------------------------------------------------------------------ growing the plants
// A leaf: rises from the bulb's neck, leaning out, arching over toward its blunt tip and twisting as it goes.
function addLeaf(B, base, az, lean, len, wid, twist, droop, root, seed, NV, NA) {
  const ex = { aRoot: root, aSeed: [seed] };
  const dir = new Vector3(), pos = base.clone(), side = new Vector3(), nrm = new Vector3(), step = len / NV;
  const out = new Vector3(Math.sin(az), 0, -Math.cos(az));
  const rows = [];
  for (let j = 0; j <= NV; j++) {
    const s = j / NV, ang = lean + droop * s * s * 1.4;       // angle from vertical: grows toward the tip
    dir.copy(UP).multiplyScalar(Math.cos(ang)).addScaledVector(out, Math.sin(ang)).normalize();
    // the flat face starts facing the clump's centre, then twists
    side.crossVectors(UP, out).normalize().applyAxisAngle(dir, twist * s);
    nrm.crossVectors(side, dir).normalize();
    rows.push({ p: pos.clone(), side: side.clone(), n: nrm.clone(), s });
    pos.addScaledVector(dir, step);
  }
  const b = B.p.length / 3;
  for (const r of rows) {
    const w = wid * 0.5 * (r.s > 0.86 ? Math.sqrt(Math.max(0.0, 1 - Math.pow((r.s - 0.86) / 0.14, 2))) : 1) * (0.75 + 0.25 * Math.min(1, r.s * 6));
    for (let i = 0; i <= NA; i++) {
      const u = i / NA * 2 - 1, ch = (1 - u * u) * wid * 0.12;    // channelled: the middle sits lower than the edges
      B.v(r.p.x + r.side.x * w * u - r.n.x * ch, r.p.y + r.side.y * w * u - r.n.y * ch, r.p.z + r.side.z * w * u - r.n.z * ch, 0, u, r.s, ex);
    }
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NA; i++) { const a = b + j * (NA + 1) + i, c = a + NA + 1; B.idx.push(a, c, a + 1, a + 1, c, c + 1); }
}

// a tube along a list of points (scape, pedicel), radius rx x ry (two-edged when they differ)
function addTube(B, pts, rx, ry, part, root, seed, NS, taper = 0) {
  const ex = { aRoot: root, aSeed: [seed] }, b = B.p.length / 3, t = new Vector3(), a1 = new Vector3(), a2 = new Vector3();
  pts.forEach((p, j) => {
    t.copy(pts[Math.min(pts.length - 1, j + 1)]).sub(pts[Math.max(0, j - 1)]).normalize();
    a1.set(1, 0, 0).cross(t).normalize(); if (a1.lengthSq() < 0.1) a1.set(0, 0, 1); a2.crossVectors(t, a1).normalize();
    const k = 1 - taper * j / (pts.length - 1);
    for (let i = 0; i <= NS; i++) {
      const ph = i / NS * Math.PI * 2, cx = Math.cos(ph) * rx * k, cy = Math.sin(ph) * ry * k;
      B.v(p.x + a1.x * cx + a2.x * cy, p.y + a1.y * cx + a2.y * cy, p.z + a1.z * cx + a2.z * cy, part, i / NS, j / (pts.length - 1), ex);
    }
  });
  for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < NS; i++) { const a = b + j * (NS + 1) + i, c = a + NS + 1; B.idx.push(a, c, a + 1, a + 1, c, c + 1); }
}

// the spathe: a papery bract from the top of the scape, split and hanging down one side, its margins curling
function addSpathe(B, top, az, len, root, seed) {
  const ex = { aRoot: root, aSeed: [seed] }, b = B.p.length / 3, NV = 5, NA = 2;
  const out = new Vector3(Math.sin(az), 0, -Math.cos(az)), side = new Vector3(Math.cos(az), 0, Math.sin(az));
  for (let j = 0; j <= NV; j++) {
    const s = j / NV, ang = 0.25 + s * 1.9;   // starts up beside the umbel, falls outward and down
    const p = top.clone().addScaledVector(out, Math.sin(ang * 0.9) * len * 0.45 * s).addScaledVector(UP, Math.cos(ang * 0.8) * len * 0.5 * s - len * 0.1 * s);
    const w = 0.004 * (1 - s * 0.85);
    for (let i = 0; i <= NA; i++) { const u = i / NA * 2 - 1; B.v(p.x + side.x * w * u + out.x * Math.abs(u) * 0.0015, p.y, p.z + side.z * w * u + out.z * Math.abs(u) * 0.0015, 2, u, s, ex); }
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NA; i++) { const a = b + j * (NA + 1) + i, c = a + NA + 1; B.idx.push(a, c, a + 1, a + 1, c, c + 1); }
}

// leaf tufts for the middle and far field: one clump's worth of leaves per variant
function tuftGeometry(seed, nLeaves, NV, NA) {
  const r = rng(seed), B = new Builder();
  for (let k = 0; k < nLeaves; k++) {
    const az = r() * Math.PI * 2, bx = (r() - 0.5) * 0.12, bz = (r() - 0.5) * 0.12, len = 0.2 + r() * 0.15, outer = r(), arch = outer > 0.6 && r() < 0.6;
    const sd = r();
    addLeaf(B, new Vector3(bx, 0, bz), az, 0.03 + outer * 0.24, len + (arch ? 0.05 : 0), 0.009 + r() * 0.006 + (arch ? 0.003 : 0), (r() - 0.5) * 3, arch ? 0.8 + r() * 0.9 : 0.03 + outer * 0.2, [0, 0, 0, 0.4], sd, NV, NA);
  }
  const g = B.geometry(); g.deleteAttribute('aRoot');
  return g;
}

// a patch of the short grass and weeds that fill the gaps between the clumps: ~0.4 m across, 4-14 cm tall
function grassGeometry(seed) {
  const r = rng(seed), B = new Builder(), from = [];
  const nb = 26 + Math.floor(r() * 12);
  for (let k = 0; k < nb; k++) {
    const bx = (r() - 0.5) * 0.4, bz = (r() - 0.5) * 0.4;
    from.push(B.p.length / 3);
    addLeaf(B, new Vector3(bx, -0.005, bz), r() * Math.PI * 2, 0.1 + r() * 0.45, 0.05 + r() * r() * 0.13, 0.003 + r() * 0.003, (r() - 0.5) * 2, 0.08 + r() * 0.35, [0, 0, 0, 0.12], r(), 3, 1);
  }
  const nGrass = B.p.length / 3;
  for (let k = 0; k < 3 + Math.floor(r() * 4); k++) {   // a weed rosette or two
    const bx = (r() - 0.5) * 0.3, bz = (r() - 0.5) * 0.3, n = 4 + Math.floor(r() * 4), a0 = r() * 6;
    for (let j = 0; j < n; j++) addLeaf(B, new Vector3(bx, -0.003, bz), a0 + j / n * 6.283, 1.05 + r() * 0.3, 0.03 + r() * 0.03, 0.012 + r() * 0.008, 0, 0.2, [0, 0, 0, 0.12], r(), 2, 1);
  }
  for (let i = 0; i < B.part.length; i++) B.part[i] = i < nGrass ? 4 : 5;
  const g = B.geometry(); g.deleteAttribute('aRoot');
  return g;
}

// a plain scape for the middle field: a slim tube 1 m tall on the y axis (scaled per instance)
function scapeGeometry() {
  const B = new Builder();
  addTube(B, [0, 0.35, 0.7, 1].map((y) => new Vector3(0, y, 0)), 0.0026, 0.0019, 1, [0, 0, 0, 1], 0.5, 5);
  const g = B.geometry(); g.deleteAttribute('aRoot'); g.deleteAttribute('aSeed');
  g.setAttribute('aSeed', new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(0.5), 1));
  return g;
}

// ------------------------------------------------------------------ the far field: umbels drawn on cards
function cardMaterial() {
  return new ShaderMaterial({
    uniforms: { ...U, fogColor: { value: null } },
    transparent: false, alphaToCoverage: true, side: DoubleSide,
    vertexShader: /* glsl */`
      ${WIND}
      attribute vec4 aRoot; attribute vec4 aCard;   // card: centre xyz is aRoot.xyz + (0, aCard.x, 0); aCard.y size, aCard.z seed, aCard.w age
      varying vec2 vUv; varying float vSeed; varying float vDist; varying float vPix; varying float vAge;
      uniform float uPix;
      void main() {
        vec2 wd = windAt(aRoot.xyz);
        vec3 c = aRoot.xyz + vec3(wd.x * aCard.x * 0.5, aCard.x, wd.y * aCard.x * 0.5);
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 p = c + (right * (uv.x - 0.5) + up * (uv.y - 0.5)) * aCard.y;
        vUv = uv; vSeed = aCard.z; vAge = aCard.w;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        vDist = -mv.z;
        vPix = aCard.y / vDist * uPix;         // the card's size in pixels
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uHaze; uniform float uHazeK; uniform float uNight; uniform vec3 uSunCol;
      varying vec2 vUv; varying float vSeed; varying float vDist; varying float vPix; varying float vAge;
      float h11(float x) { return fract(sin(x * 91.7) * 43758.5453); }
      void main() {
        // four to seven flowers in a loose cluster; each a white disc with a gold centre
        vec2 p = vUv - 0.5; float a = 0.0, gold = 0.0;
        for (int i = 0; i < 7; i++) {
          float fi = float(i);
          if (fi > 3.0 + floor(h11(vSeed + 0.3) * 4.0)) break;
          vec2 c = vec2(h11(vSeed * 3.1 + fi * 1.7) - 0.5, h11(vSeed * 5.3 + fi * 2.9) - 0.5) * 0.55;
          float d = length(p - c), r = 0.13 + 0.05 * h11(vSeed + fi);
          float aa = 0.5 / max(vPix, 1.0);
          a = max(a, 1.0 - smoothstep(r - aa, r + aa, d));
          gold = max(gold, 1.0 - smoothstep(r * 0.24 - aa, r * 0.24 + aa, d));
        }
        // too small to show the gold apart: blend it in
        float tiny = smoothstep(9.0, 3.0, vPix);
        vec3 white = vec3(0.86, 0.85, 0.79), cup = vec3(0.86, 0.60, 0.18);
        vec3 col = mix(white, cup, gold * (1.0 - tiny * 0.7));
        col = mix(col, mix(white, cup, 0.04), tiny * 0.7);
        col = mix(col, vec3(0.72, 0.62, 0.40), vAge * 0.6);
        col *= mix(1.0, 0.8, smoothstep(24.0, 55.0, vDist));   // far off, the white sits among leaves and shade
        col *= uSunCol * 0.55 + vec3(0.42, 0.45, 0.5) * mix(1.0, 0.22, uNight);
        float lum = dot(col, vec3(0.3, 0.55, 0.15));
        col = mix(col, vec3(lum) * vec3(0.6, 0.65, 0.78), uNight * 0.85);
        col *= 1.0 - uNight * 0.3 * smoothstep(20.0, 50.0, vDist);   // by night the far band does not outshine the near flowers
        float hz = 1.0 - exp(-uHazeK * vDist);
        col = mix(col, uHaze, clamp(hz, 0.0, 0.97));
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

// ------------------------------------------------------------------ the field
export function narcissusField(L, { a0 = -50 * DEG, a1 = 50 * DEG, near = 2.7, mid = 7.5, star = 13.5, far = 76, density = 15 } = {}) {
  let r = rng(4242);
  const group = new Group();
  const vegB = new Builder();
  const heads = { f0: [[], [], [], []], f1: [[], [], []], fade0: [[], []], bud0: [[], []], bud1: [[]], star: [[], []] };
  const scapesMid = [], tuftsMid = [], tuftsFar = [], cards = [];
  const q = new Quaternion(), m4 = new Matrix4(), sv = new Vector3(), Z = new Vector3(0, 0, 1), tmp = new Vector3();

  // a flower's matrix: origin at its centre, +z along its facing, rolled about it
  const headMatrix = (pos, face, roll, s) => {
    q.setFromUnitVectors(Z, face); const qr = new Quaternion().setFromAxisAngle(Z, roll); q.multiply(qr);
    return m4.compose(pos, q, sv.setScalar(s)).clone();
  };

  // sample clumps: uniform in area over the wedge, thinned by how thick the field is there
  const area = 0.5 * (a1 - a0) * (far * far - 0.36 * 0.36);
  const N = Math.round(area * density);
  let nClumps = 0;
  // and as many again close to the camera, where the photographs show nothing but leaves and flowers
  const NN = Math.round(0.5 * (a1 - a0) * (near * near - 0.36 * 0.36) * density * 1.0);
  for (let n = 0; n < N + NN; n++) {
    if (n === N) r = rng(4247);   // the near clumps from their own stream, so changes far away leave them be
    const rr = n < N ? Math.sqrt(0.36 * 0.36 + r() * (far * far - 0.36 * 0.36)) : Math.sqrt(0.36 * 0.36 + r() * (near * near - 0.36 * 0.36)), az = a0 + (a1 - a0) * r();
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, f = L.cover(x, z), fb = L.bloom(x, z);
    if (r() > f) continue;
    // in the far field the plants only need to be drawn so thickly
    // farther out fewer clumps are drawn, each standing for several (more bulbs, a wider tuft)
    const keep = rr < near ? 1 : rr < mid ? 0.6 : rr < star ? 0.42 : 0.24;
    if (r() > keep) continue;
    nClumps++;
    const y = L.height(x, z), jit = (r() - 0.5) * 1.2;
    const lodD = rr + jit;
    const nb = Math.min(9, Math.round((1 + Math.floor(r() * r() * 5)) / keep));
    if (lodD >= near) {
      // middle and far: a leaf tuft for the clump
      const s = (0.85 + r() * 0.3) * (1 + Math.min(nb, 6) * 0.07);
      const mat = new Matrix4().compose(new Vector3(x, y - 0.01, z), q.setFromAxisAngle(UP, r() * Math.PI * 2), sv.set(s * (1 + nb * 0.12), 0.85 + r() * 0.3, s * (1 + nb * 0.12)));
      // far out, one tuft in two is enough over the canopy-coloured ground (the kept ones a little wider)
      if (lodD < star) tuftsMid.push({ m: mat, root: [x, y, z, 0.32 * s], v: Math.floor(r() * 64) });
      else if (r() < 0.55) { mat.scale(sv.set(1.25, 1, 1.25)); tuftsFar.push({ m: mat, root: [x, y, z, 0.32 * s], v: Math.floor(r() * 64) }); }
    }
    for (let b = 0; b < nb; b++) {
      const bx = x + (r() - 0.5) * 0.14 * Math.sqrt(nb), bz = z + (r() - 0.5) * 0.14 * Math.sqrt(nb), by = L.height(bx, bz);
      const flowering = r() < 0.86 * fb, H = 0.3 + r() * 0.16, sd = r();
      const root = [bx, by, bz, H];
      if (lodD < near) {
        const nl = 7 + Math.floor(r() * 4), az0 = r() * Math.PI * 2;
        for (let k = 0; k < nl; k++) {
          // leaves rise together from the neck in two loose ranks, nearly upright; a few outer ones arch over
          const az2 = az0 + (k % 2) * Math.PI + (r() - 0.5) * 1.6, outer = r(), arch = outer > 0.6 && r() < 0.6, len = 0.22 + r() * 0.2 + (arch ? 0.06 : 0);
          // width varies leaf to leaf, the outer arching ones broadest (p-005); they bend over and lie across the next clump
          addLeaf(vegB, new Vector3(bx + (r() - 0.5) * 0.02, by - 0.01, bz + (r() - 0.5) * 0.02), az2, 0.03 + outer * 0.22, len, 0.007 + r() * r() * 0.009 + (arch ? 0.004 : 0),
            (r() - 0.5) * 3.0, arch ? 0.8 + r() * 1.1 : 0.03 + outer * 0.2, root, r(), 9, 2);
        }
      }
      if (!flowering) continue;
      // the scape: rises with a slight lean and curve to the umbel
      const lean = r() * 0.12, laz = r() * Math.PI * 2;
      const ld = new Vector3(Math.sin(laz), 0, -Math.cos(laz));
      const pts = [];
      for (let j = 0; j <= 8; j++) { const s = j / 8; pts.push(new Vector3(bx, by - 0.02, bz).addScaledVector(UP, H * s).addScaledVector(ld, H * lean * s * s)); }
      const top = pts[8];
      if (lodD < near) {
        addTube(vegB, pts, 0.0028, 0.002, 1, root, sd, 6, 0.15);
        addSpathe(vegB, top, laz + (r() - 0.5) * 2, 0.035 + r() * 0.015, root, r());
      } else if (lodD < 14) {
        const sc = new Matrix4().makeBasis(new Vector3(1, 0, 0), tmp.copy(top).sub(pts[0]), new Vector3(0, 0, 1));
        sc.setPosition(pts[0]); scapesMid.push({ m: sc, root });
      }
      // the umbel: open flowers facing out all round on pedicels of different lengths, a few buds, one going over
      const nf = 2 + Math.floor(r() * 4 + r() * 4);
      const nbud = r() < 0.5 ? Math.floor(r() * 3) : 0;
      const a00 = r() * Math.PI * 2;
      if (lodD >= star) {
        // far: one card per umbel, set at the umbel's height
        cards.push({ root: [bx, by, bz], h: H + 0.02, size: 0.05 + nf * 0.006, seed: r() * 100, age: r() < 0.1 ? 0.6 : 0 });
        continue;
      }
      for (let i = 0; i < nf + nbud; i++) {
        const isBud = i >= nf;
        const az2 = a00 + i * 2.4 + (r() - 0.5) * 0.6;
        const horiz = new Vector3(Math.sin(az2), 0, -Math.cos(az2));
        const pq = r(), pl = isBud ? 0.01 + pq * 0.012 : 0.012 + pq * pq * 0.036;
        const el = isBud ? -0.7 - r() * 0.6 : -0.35 + r() * 0.95;            // buds nod; flowers face out, some up, some down
        const face = horiz.clone().multiplyScalar(Math.cos(el)).addScaledVector(UP, Math.sin(el)).normalize();
        // pedicel: up out of the spathe, then bending out to the flower
        const p0 = top.clone(), p1 = top.clone().addScaledVector(UP, pl * 0.55).addScaledVector(horiz, pl * 0.25);
        const p2 = top.clone().addScaledVector(UP, pl * 0.7 + Math.sin(el) * pl * 0.2).addScaledVector(horiz, pl * 0.75);
        const tubeL = isBud ? 0.013 : 0.0155;
        const hp = p2.clone().addScaledVector(face, tubeL);
        const hd = Math.hypot(hp.x, hp.z) + jit;
        const s = 0.9 + r() * 0.2, roll = r() * Math.PI * 2;
        const fade = !isBud && i === 0 && r() < 0.35 ? 0.55 + r() * 0.45 : 0;
        const rec = { m: headMatrix(hp, face, roll, s), root, a: [fade, r(), r(), 0] };
        if (lodD < near) {
          addTube(vegB, [p0, p1, p2], 0.0009, 0.0009, 3, root, sd, 3);
          // the very nearest at full detail; the rest of these clumps with fewer rows (the pedicels stay real)
          const full = Math.hypot(hp.x, hp.z) < 1.65;
          if (isBud) (full ? heads.bud0[Math.floor(r() * 2)] : heads.bud1[0]).push(rec);
          else if (fade > 0) heads.fade0[Math.floor(r() * 2)].push(rec);
          else (full ? heads.f0[Math.floor(r() * 4)] : heads.f1[Math.floor(r() * 3)]).push(rec);
        } else if (hd < mid) {
          if (isBud) heads.bud1[0].push(rec); else heads.f1[Math.floor(r() * 3)].push(rec);
        } else if (!isBud) heads.star[Math.floor(r() * 2)].push(rec);
      }
    }
  }

  // grass and weeds over the near ground, thickest where the narcissus thins
  const grass = [[], [], [], []];
  for (let k = 0; k < 1000; k++) {
    const rr = Math.sqrt(0.3 + r() * (6 * 6 - 0.3)), az = a0 + (a1 - a0) * r();
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, f = L.field(x, z);
    if (r() < f * (rr < 4 ? 0.15 : 0.55)) continue;
    const y = L.height(x, z), s = (0.8 + r() * 0.6) * (1 + rr * 0.04);
    const mat = new Matrix4().compose(new Vector3(x, y, z), q.setFromAxisAngle(UP, r() * Math.PI * 2), sv.set(s, 0.7 + r() * 0.6, s));
    grass[k % 4].push({ m: mat, root: [x, y, z, 0.12] });
  }
  const hm = headMaterial(), hmc = headMaterial(true), vm = vegMaterial();
  // the near plants, each one of a kind
  const veg = new Mesh(vegB.geometry(), vm); veg.frustumCulled = false; veg.renderOrder = -5; group.add(veg);

  const inst = (geo, list, mat, extra, order = 0) => {
    if (!list.length) return null;
    const mesh = new InstancedMesh(geo, mat, list.length);
    const ra = new Float32Array(list.length * 4), ha = extra ? new Float32Array(list.length * 4) : null;
    list.forEach((e, i) => { mesh.setMatrixAt(i, e.m); ra.set(e.root, i * 4); if (ha) ha.set(e.a, i * 4); });
    geo.setAttribute('aRoot', new InstancedBufferAttribute(ra, 4));
    if (ha) geo.setAttribute('aHead', new InstancedBufferAttribute(ha, 4));
    mesh.frustumCulled = false; mesh.renderOrder = order; group.add(mesh); return mesh;
  };
  heads.f0.forEach((l, k) => inst(flowerGeometry(100 + k, 0), l, hm, true, -6));
  heads.fade0.forEach((l, k) => inst(flowerGeometry(200 + k, 0, 0.8), l, hm, true, -6));
  heads.bud0.forEach((l, k) => inst(budGeometry(300 + k, 0), l, hm, true, -6));
  heads.f1.forEach((l, k) => inst(flowerGeometry(400 + k, 1), l, hmc, true, -4));
  heads.bud1.forEach((l, k) => inst(budGeometry(500 + k, 1), l, hmc, true));
  heads.star.forEach((l, k) => inst(starGeometry(600 + k), l, hmc, true, -2));
  inst(scapeGeometry(), scapesMid, vm, false, -4);
  grass.forEach((l, k) => inst(grassGeometry(900 + k), l, vm, false, -3));
  // tufts: 8 middle variants and 6 cheaper far ones; each instance is rotated and sized on its own
  const tm = [], tf = [];
  for (let k = 0; k < 8; k++) tm.push([]); for (let k = 0; k < 6; k++) tf.push([]);
  tuftsMid.forEach((t) => tm[t.v % 8].push(t)); tuftsFar.forEach((t) => tf[t.v % 6].push(t));
  tm.forEach((l, k) => inst(tuftGeometry(700 + k, 12 + (k % 4) * 3, 5, 1), l, vm, false, -3));
  tf.forEach((l, k) => inst(tuftGeometry(800 + k, 7 + (k % 3) * 2, 2, 1), l, vm, false, -2));
  // the far cards
  if (cards.length) {
    const g = new PlaneGeometry(1, 1), n = cards.length;
    const ig = new (class extends BufferGeometry {})();
    ig.index = g.index; ig.setAttribute('position', g.attributes.position); ig.setAttribute('uv', g.attributes.uv);
    const ra = new Float32Array(n * 4), ca = new Float32Array(n * 4);
    cards.forEach((c, i) => { ra.set([...c.root, 0], i * 4); ca.set([c.h, c.size, c.seed, c.age], i * 4); });
    ig.setAttribute('aRoot', new InstancedBufferAttribute(ra, 4)); ig.setAttribute('aCard', new InstancedBufferAttribute(ca, 4));
    const cm = cardMaterial(); cm.uniforms.uPix = { value: 1000 };
    const mesh = new InstancedMesh(ig, cm, n); mesh.frustumCulled = false; group.add(mesh);
    group.userData.cardMat = cm;
  }
  group.userData.stats = { clumps: nClumps, near: heads.f0.flat().length, mid: heads.f1.flat().length, star: heads.star.flat().length, cards: cards.length, vegVerts: vegB.p.length / 3, tufts: tuftsMid.length + tuftsFar.length };
  return group;
}
