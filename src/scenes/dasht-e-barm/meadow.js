// The spring meadow of the oak plain: thick, knee-to-shin-high grass (fine blades with a few seed heads of wild
// barley and brome), red poppies in drifts, yellow wild mustard, white chamomile, and grey limestone stones half sunk
// in the turf. Everything rooted sways in the same wind; all of it lies in the oaks' shadows.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshLambertMaterial, MeshStandardMaterial, Object3D, Color, DoubleSide, FrontSide, MathUtils, IcosahedronGeometry, Group } from 'three';
import { rng } from '../../tex.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { simplex2 } from './noise.js';
import { WIND, addUniforms, hazeFrag, GLSL_SHADE, GLSL_NOISE } from './shade.js';

const DEG = Math.PI / 180;

// a tuft: a handful of tapering, curving blades, and now and then a slim stem with a seed head
function tuftGeometry(seed, blades = 9, segs = 4) {
  const r = rng(seed), pos = [], nor = [], aT = [], aR = [], idx = [];
  const blade = (ox, oz, yaw, h, w, lean, rnd, head) => {
    const cx = Math.cos(yaw), sx = Math.sin(yaw), base = pos.length / 3;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, ww = (head ? w * 0.35 : w * (1 - Math.pow(t, 1.5))) + 0.0005, y = h * t, f = lean * h * t * t;
      for (const sgn of [-1, 1]) {
        if (i === segs && sgn === 1 && !head) break;
        const across = (i === segs && !head) ? 0 : sgn * ww;
        pos.push(ox + cx * across + sx * f, y, oz - sx * across + cx * f);
        const nx = sx * 0.5, ny = 0.8, nz = cx * 0.5, l = Math.hypot(nx, ny, nz);
        nor.push(nx / l, ny / l, nz / l); aT.push(t); aR.push(head ? rnd + 2 : rnd);
      }
    }
    if (head) { // a seed head: a narrow spindle continuing the stem
      for (let i = 0; i < segs; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const top = pos.length / 3, hl = 0.07 + r() * 0.05, hx = sx * lean * h, hz = cx * lean * h;
      for (let i = 0; i <= 3; i++) {
        const t = i / 3, hw = 0.0065 * Math.sin(Math.PI * (0.15 + 0.85 * t)) + 0.0008;
        for (const sgn of [-1, 1]) { pos.push(ox + hx + cx * sgn * hw + sx * 0.02 * t, h + hl * t, oz + hz - sx * sgn * hw + cx * 0.02 * t); nor.push(sx * 0.5, 0.8, cx * 0.5); aT.push(1); aR.push(rnd + 4); }
      }
      for (let i = 0; i < 3; i++) { const a = top + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      return;
    }
    for (let i = 0; i < segs - 1; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const a = base + (segs - 1) * 2; idx.push(a, a + 1, a + 2);
  };
  // every blade turned within 60 degrees of +z: the tufts are turned to face the camera and drawn one-sided
  for (let b = 0; b < blades; b++) blade((r() - 0.5) * 0.16, (r() - 0.5) * 0.16, (r() - 0.5) * 2.1, 0.09 + r() * r() * 0.2, 0.0026 + r() * 0.0022, 0.1 + r() * 0.35, r(), false);
  if (r() < 0.3) blade((r() - 0.5) * 0.06, (r() - 0.5) * 0.06, (r() - 0.5) * 2.1, 0.3 + r() * 0.18, 0.0025, 0.06 + r() * 0.12, r(), true);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aT', new Float32BufferAttribute(aT, 1)); g.setAttribute('aR', new Float32BufferAttribute(aR, 1));
  g.setIndex(idx); return g;
}

// a sway material for anything rooted that bends in the wind (aT: height fraction along the plant)
function swayMaterial(colorFrag, emissiveFrag = '', side = DoubleSide) {
  const m = new MeshLambertMaterial({ side });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${WIND}\nattribute float aT; attribute float aR; varying float vT; varying float vR; varying float vDist; varying vec2 vXZ;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vT = aT; vR = aR;
        vec3 root = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float tall = length(instanceMatrix[1].xyz);
        vec2 wd = windAt(root + vec3(fract(aR) * 0.6, 0.0, 0.0));
        float kk = aT * aT * tall * 0.3;
        // bend in instance space: push along the wind (approximate: ignore the instance's rotation for direction)
        mat3 imR = mat3(instanceMatrix); vec3 push = transpose(imR) * vec3(wd.x, 0.0, wd.y) / dot(imR[0], imR[0]);   // (rotation x scale: its inverse, near enough)
        transformed += push * kk * tall; transformed.y -= dot(wd, wd) * kk * 0.25;
        vXZ = root.xz; vDist = length(root.xz - cameraPosition.xz);`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying float vT; varying float vR; varying float vDist; varying vec2 vXZ;\n${GLSL_SHADE}\n${GLSL_NOISE}`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${colorFrag}\ndiffuseColor.rgb *= mix(0.42, 1.0, oakShade(vXZ));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${emissiveFrag}`);
  };
  m.customProgramCacheKey = () => 'barm-sway' + side + colorFrag + emissiveFrag;   // each variant its own program
  return m;
}

export function* meadowSteps(L, { r1 = 60, a0 = -62 * DEG, a1 = 62 * DEG, oz = 0 } = {}) {
  const group = new Group(); yield;
  // ---------------------------------------------------------------- grass
  const gm = swayMaterial(`
    diffuseColor.rgb *= vColor.rgb;
    float head = step(1.5, vR);
    diffuseColor.rgb *= mix(mix(0.55, 1.08, smoothstep(0.0, 0.85, vT)), 1.0, head);         // dark at the root, bright at the tips
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.62, 0.38) * (0.8 + 0.3 * fract(vR)), step(3.5, vR) * 0.8);   // pale seed heads
    diffuseColor.rgb *= 1.0 - 0.12 * smoothstep(30.0, 60.0, vDist);
    float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(0.75, 0.9, 1.2), 0.5 * uNight);`,
  `totalEmissiveRadiance += diffuseColor.rgb * vec3(0.5, 0.7, 0.2) * smoothstep(0.35, 1.0, vT) * mix(0.28, 0.0, uNight) * oakShade(vXZ);`, FrontSide); yield;
  const r = rng(91); yield; const o = new Object3D(); const c = new Color(); yield;
  const greens = ['#78a42a', '#88b232', '#6e9a28', '#94bc3c', '#80aa30', '#9cc244', '#74a02c'].map((h) => new Color(h)); yield;
  const yg = [new Color('#9ab232'), new Color('#a6b83a'), new Color('#b0bd48')]; yield;
  const nW = simplex2(717); yield;
  // two layers: fine tufts close by, fewer, coarser and wider ones further out (the ground's colour carries on beyond)
  const layers = [
    { geos: [tuftGeometry(7, 11, 3), tuftGeometry(8, 11, 3), tuftGeometry(9, 10, 3)], count: 11000, r0: 0.8, r1: 16, wide: 19 },
    { geos: [tuftGeometry(10, 8, 2), tuftGeometry(11, 7, 2)], count: 5000, r0: 15, r1: r1, wide: 10 },
  ]; yield;
  for (const ly of layers) {
    const per = Math.ceil(ly.count / ly.geos.length);
    for (const geo of ly.geos) {
      const mesh = new InstancedMesh(geo, gm, per); let n = 0, tries = 0;
      while (n < per && tries < per * 3) {
        tries++;
        // near to far (stratified), so the nearest tufts are drawn first and hide the rest from the depth test
        const rr = ly.r0 + (ly.r1 - ly.r0) * Math.pow(Math.min(1, (n + r()) / per), ly.r0 < 1 ? 1.3 : 1.6), az = a0 + (a1 - a0) * r();
        const x = Math.sin(az) * rr, z = oz - Math.cos(az) * rr, td = L.trackDist(x, z);
        if (td < 1.0 && r() < 0.85) continue;
        const bk = L.bare(x, z); if (r() < bk * 1.1) continue;
        const shortK = 1 - 0.6 * L.short(x, z) - 0.35 * bk;
        const y = L.height(x, z);
        const fade = 1 - 0.7 * Math.pow(MathUtils.smoothstep(rr, r1 * 0.5, r1), 1.2);
        const wide = 1 + rr / ly.wide, s = 0.75 + r() * 0.5, trk = td < 1.6 ? 0.5 : 1;
        o.position.set(x, y - 0.02, z); o.rotation.set((r() - 0.5) * 0.25, Math.atan2(-x, oz - z), (r() - 0.5) * 0.25);
        o.scale.set(s * wide, s * (0.6 + r() * 0.7) * fade * trk * shortK * (1 + rr / 80), s * wide); o.updateMatrix();
        mesh.setMatrixAt(n, o.matrix);
        c.copy(greens[Math.floor(r() * greens.length)]).lerp(greens[Math.floor(r() * greens.length)], r());
        if (r() < 0.3 + 0.4 * Math.max(0, nW(x * 0.04, z * 0.04))) c.lerp(yg[Math.floor(r() * 3)], 0.3 + r() * 0.5);
        c.multiplyScalar(0.8 + r() * 0.35);
        mesh.setColorAt(n, c); n++;
      }
      mesh.count = n; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.renderOrder = -1;
      if (ly.r0 > 1) group.userData.far = (group.userData.far || []).concat([[mesh, n]]);   // the outer grass (thinned at night)
      group.add(mesh);
    }
   yield; } yield;
  // ---------------------------------------------------------------- flowers
  group.add(yield* flowersSteps(L, oz)); yield;
  group.add(stones(L, oz)); yield;
  return group;
}

// the poppy: a slim hairy stem, a little crooked, four broad crinkled petals cupped round a dark heart; mustard: a
// branched stalk with a loose head of small yellow flowers; chamomile: a low clump of white daisies
function poppyGeometry(tilt = 0, seed = 1, open = 1, bud = false) {
  const pos = [], nor = [], aT = [], aR = [], idx = [];
  const add = (x, y, z, nx, ny, nz, t, part) => { pos.push(x, y, z); const l = Math.hypot(nx, ny, nz) || 1; nor.push(nx / l, ny / l, nz / l); aT.push(t); aR.push(part); return pos.length / 3 - 1; };
  const r = rng(seed);
  const H = bud ? 0.36 : 0.42, S = 6, sw = 0.0035, bow = (r() - 0.5) * 0.12, bowZ = (r() - 0.5) * 0.08;
  // the stem: a long slack curve (never straight); a bud's stem hooks over at the top so the bud hangs (a/052)
  const stemAt = (t) => bud
    ? [bow * Math.sin(t * 2.2) + 0.05 * Math.max(0, t - 0.75) / 0.25, H * t - 0.07 * Math.pow(Math.max(0, t - 0.8) / 0.2, 2), bowZ * t * t]
    : [bow * Math.sin(t * 2.4) * (1 - tilt), H * t - 0.04 * tilt * t * t, bowZ * t * t + 0.09 * tilt * t * t];
  for (const [ax, az] of [[1, 0], [0, 1]]) {
    const b = pos.length / 3;
    for (let i = 0; i <= S; i++) { const t = i / S, [cx, y, cz] = stemAt(t); add(cx - ax * sw, y, cz - az * sw, az, 0.3, ax, t, 0); add(cx + ax * sw, y, cz + az * sw, az, 0.3, ax, t, 0); }
    for (let i = 0; i < S; i++) { const a = b + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const top = stemAt(1);
  if (bud) {
    // a hairy, egg-shaped green bud hanging from the hook
    const bl = 0.022, bw = 0.008, b0 = pos.length / 3, NS = 5;
    for (let j = 0; j <= 3; j++) for (let k = 0; k <= NS; k++) {
      const v = j / 3, a = k / NS * Math.PI * 2, w = bw * Math.sin(Math.PI * (0.1 + 0.85 * v)) + 0.001;
      add(top[0] + Math.cos(a) * w, top[1] - bl * v, top[2] + Math.sin(a) * w, Math.cos(a), 0.2, Math.sin(a), 0.6 + 0.4 * v, 0);
    }
    for (let j = 0; j < 3; j++) for (let k = 0; k < NS; k++) { const a = b0 + j * (NS + 1) + k, c = a + NS + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  } else {
    // the head's frame: its axis tipped from +y toward +z by tilt*70 degrees
    const ta = tilt * 70 * DEG, ct = Math.cos(ta), st = Math.sin(ta);
    const head = (x, y, z) => [top[0] + x, top[1] + y * ct - z * st, top[2] + y * st + z * ct];
    const PL = 0.038, PW = 0.066;
    for (let p = 0; p < 4; p++) {
      // four unequal petals, overlapping, each crumpled like tissue with a wavy rim; a half-open cup stands them up
      const ang = p * Math.PI / 2 + (p % 2) * 0.15 + 0.3 + (r() - 0.5) * 0.45, ca = Math.cos(ang), sa = Math.sin(ang), b = pos.length / 3;
      const NU = 4, NV = 3, op = open * (0.8 + r() * 0.4), pw = PW * (0.8 + r() * 0.35) * (p % 2 ? 0.9 : 1), pl = PL * (0.85 + r() * 0.3), ph = r() * 6.3;
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
        const v = j / NV, u = i / NU - 0.5;
        const rad = 0.004 + pl * v, tilt2 = (14 + 46 * v * v) * op * DEG;
        const width = pw * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.58) / 0.62, 2))) * u;
        const crumple = 0.006 * Math.sin(u * 15 + ph + v * 8) * v + 0.004 * Math.sin(v * 12 + ph * 2) * v + 0.004 * Math.sin(u * 7 + ph) * v * v;
        const out = Math.sin(tilt2) * rad, up = Math.cos(tilt2) * rad * 0.8 + 0.008 * Math.abs(u) * 2 * v * (1.4 - op) + crumple;
        const [x, y, z] = head(ca * out - sa * width, up, sa * out + ca * width);
        const [nx, ny, nz] = head(-ca * 0.6, 0.8, -sa * 0.6).map((q, k) => q - top[k]);
        add(x, y, z, nx + Math.sin(u * 15 + ph) * 0.3, ny, nz + Math.cos(v * 12 + ph) * 0.3, 1 + v * 0.02, 1);
      }
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = b + j * (NU + 1) + i, c = a + NU + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    }
    { const b = pos.length / 3, s = 0.007;
      const c0 = head(0, 0.017, 0); add(c0[0], c0[1], c0[2], 0, 1, 0, 1, 2);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, q = head(Math.cos(a) * s, 0.01, Math.sin(a) * s); add(q[0], q[1], q[2], Math.cos(a), 0.5, Math.sin(a), 1, 2); }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 3, b + 4, b, b + 4, b + 1); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aT', new Float32BufferAttribute(aT, 1)); g.setAttribute('aR', new Float32BufferAttribute(aR, 1));
  g.setIndex(idx); return g;
}

function headsGeometry(seed, kind) {
  const r = rng(seed), pos = [], nor = [], aT = [], aR = [], idx = [];
  const add = (x, y, z, t, part, ny = 1) => { pos.push(x, y, z); nor.push(0, ny, 0); aT.push(t); aR.push(part); return pos.length / 3 - 1; };
  const n = kind === 'mustard' ? 3 : 5;
  for (let f = 0; f < n; f++) {
    const a = r() * 6.283, d = (kind === 'mustard' ? 0.02 : 0.04) + r() * 0.08, ox = Math.cos(a) * d * 0.4, oz = Math.sin(a) * d * 0.4;
    const hy = kind === 'mustard' ? 0.38 + r() * 0.25 : 0.12 + r() * 0.12;
    const hx = Math.cos(a) * d, hz = Math.sin(a) * d, w = 0.003;
    const s0 = add(ox - w, 0, oz, 0, 0), s1 = add(ox + w, 0, oz, 0, 0), s2 = add(hx, hy, hz, 1, 0); idx.push(s0, s1, s2);
    const s3 = add(ox, 0, oz - w, 0, 0), s4 = add(ox, 0, oz + w, 0, 0); idx.push(s3, s4, s2);
    const florets = kind === 'mustard' ? 4 : 1;
    for (let k = 0; k < florets; k++) {
      const fx = hx + (kind === 'mustard' ? (r() - 0.5) * 0.05 : 0), fz = hz + (kind === 'mustard' ? (r() - 0.5) * 0.05 : 0), fy = hy + (kind === 'mustard' ? r() * 0.06 : 0);
      const rad = kind === 'mustard' ? 0.007 + r() * 0.003 : 0.011 + r() * 0.004, tx = (r() - 0.5) * 0.6, tz = (r() - 0.5) * 0.6;
      const c = add(fx, fy + 0.002, fz, 1.0, 1);
      const rim = []; for (let q = 0; q < 6; q++) { const b = q / 6 * 6.283, px = Math.cos(b) * rad, pz = Math.sin(b) * rad; rim.push(add(fx + px, fy + px * tx + pz * tz, fz + pz, 1.02, 1)); }
      for (let q = 0; q < 6; q++) idx.push(c, rim[(q + 1) % 6], rim[q]);
      if (kind === 'daisy') { const e = add(fx, fy + 0.006, fz, 1.0, 2); for (let q = 0; q < 6; q += 2) idx.push(e, rim[(q + 2) % 6], rim[q]); }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aT', new Float32BufferAttribute(aT, 1)); g.setAttribute('aR', new Float32BufferAttribute(aR, 1));
  g.setIndex(idx); return g;
}

function* flowersSteps(L, oz) {
  const m = swayMaterial(`
    vec3 stem = vec3(0.10, 0.17, 0.04) * mix(0.5, 1.0, vT);
    vec3 c = vR < 0.5 ? stem : (vR < 1.5 ? vColor.rgb : vColor.rgb * vec3(0.06, 0.05, 0.05) + vec3(0.0));
    if (vR > 0.5 && vR < 1.5) { float pv = clamp((vT - 1.0) / 0.02, 0.0, 1.0); c *= mix(0.25, 1.0, smoothstep(0.08, 0.45, pv)); }
    float lum = dot(c, vec3(0.3, 0.55, 0.15));
    float pet = step(0.5, vR) * step(vR, 1.5) * step(vColor.g * 2.0, vColor.r);   // poppy petals
    c = mix(c, mix(vec3(lum) * vec3(0.8, 0.85, 1.0), c * vec3(0.42, 0.22, 0.26) + vec3(0.025, 0.025, 0.04), pet), mix(0.65, 1.0, pet) * uNight) * (1.0 - 0.1 * uNight);   // under the moon red goes dark wine-red, not black
    diffuseColor.rgb = c;`,
  `if (vR > 0.5 && vR < 1.5) totalEmissiveRadiance += diffuseColor.rgb * mix(0.3, 0.0, uNight) * oakShade(vXZ);`); yield;
  const g = new Group(); const o = new Object3D(); const c = new Color(); const r = rng(123); yield;
  const PC = ['#d42a1c', '#c4201a', '#de3a22', '#b8180f']; yield;
  const kinds = [
    { geo: poppyGeometry(0, 3), count: 2200, w: (x, z) => L.poppy(x, z), cols: PC, s: [0.6, 0.92], r1: 60, drift: true },
    { geo: poppyGeometry(0.15, 8, 1.15), count: 1100, w: (x, z) => L.poppy(x, z), cols: PC, s: [0.6, 0.92], r1: 50, drift: true },
    { geo: poppyGeometry(0.75, 5), count: 1700, w: (x, z) => L.poppy(x, z), cols: PC, s: [0.6, 0.9], r1: 45, drift: true, face: true },
    { geo: poppyGeometry(0.1, 9, 0.38), count: 800, w: (x, z) => L.poppy(x, z), cols: PC, s: [0.6, 0.85], r1: 30, drift: true },   // half-open cups
    { geo: poppyGeometry(0, 11, 1, true), count: 700, w: (x, z) => L.poppy(x, z), cols: PC, s: [0.7, 1.0], r1: 16, drift: true },   // nodding buds
    { geo: headsGeometry(5, 'mustard'), count: 1700, w: (x, z) => L.mustard(x, z), cols: ['#e8cc2a', '#f0d63a', '#d9bd22'], s: [0.8, 1.2], r1: 55 },
    { geo: headsGeometry(6, 'daisy'), count: 1900, w: (x, z) => Math.min(1, L.mustard(z + 40, x) * 1.4), cols: ['#f2efe6', '#ebe8dc'], s: [0.8, 1.1], r1: 35 },
  ]; yield;
  for (const k of kinds) {
    const mesh = new InstancedMesh(k.geo, m, k.count); let n = 0, tries = 0;
    const cols = k.cols.map((h) => new Color(h));
    while (n < k.count && tries < k.count * 30) {
      tries++;
      const rr = 2.4 + (k.r1 - 2.4) * Math.pow(Math.min(1, (n + r()) / k.count), 1.6), az = (-60 + 120 * r()) * DEG;
      const x = Math.sin(az) * rr, z = oz - Math.cos(az) * rr, w = k.w(x, z);
      if (k.drift ? r() > 0.008 + 1.05 * MathUtils.smoothstep(w, 0.3, 0.8) : r() > 0.03 + w * w * 1.1) continue;
      if (L.trackDist(x, z) < 1.1) continue;
      if (r() < L.bare(x, z) * 1.3) continue;
      const far = 1 + rr / 75, s = k.s[0] + r() * (k.s[1] - k.s[0]);
      o.position.set(x, L.height(x, z) - 0.02, z); o.rotation.set((r() - 0.5) * 0.3, k.face ? Math.atan2(-x, oz - z) + (r() - 0.5) * 1.4 : r() * 6.28, (r() - 0.5) * 0.3);
      o.scale.set(s * far, s * (0.8 + r() * 0.45) * Math.sqrt(far), s * far); o.updateMatrix();
      mesh.setMatrixAt(n, o.matrix); mesh.setColorAt(n, c.copy(cols[Math.floor(r() * cols.length)]).multiplyScalar(0.85 + r() * 0.25)); n++;
    }
    mesh.count = n; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.renderOrder = -1;
    g.add(mesh);
   yield; } yield;
  return g;
}

// grey limestone: weathered, rounded stones half sunk in the grass, pitted and stained, lichen on top
function stones(L, oz) {
  const ico = new IcosahedronGeometry(1, 3); ico.deleteAttribute('normal'); ico.deleteAttribute('uv');
  const geo = mergeVertices(ico), p = geo.attributes.position, nS = simplex2(333);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const d = 1 + 0.22 * nS(x * 1.3 + 2, y * 1.3 + z) + 0.1 * nS(x * 3.1, z * 3.1 - y) + 0.04 * nS(x * 7, y * 7 + z * 3);
    p.setXYZ(i, x * d, Math.max(y * d * 0.62, -0.3), z * d);
  }
  geo.computeVertexNormals();
  const m = new MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying vec3 vWs;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vWs = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying vec3 vO; varying vec3 vWs;\n${GLSL_NOISE}\n${GLSL_SHADE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float n1 = fbmN(vO.xz * 3.0 + vO.y * 2.0), n2 = vnoise(vO.xy * 14.0 + vO.z * 5.0);
        vec3 c = mix(vec3(0.48, 0.46, 0.42), vec3(0.68, 0.66, 0.60), n1) * (0.85 + 0.25 * n2) * vColor.rgb;
        c = mix(c, vec3(0.30, 0.27, 0.22), smoothstep(0.05, -0.2, vO.y) * 0.7);                 // earth-stained foot
        c = mix(c, vec3(0.20, 0.19, 0.17), smoothstep(0.72, 0.85, vnoise(vO.xz * 9.0)) * 0.5);    // pits
        c = mix(c, vec3(0.58, 0.60, 0.50), smoothstep(0.6, 0.8, fbmN(vO.xz * 5.0 + 3.0)) * smoothstep(0.2, 0.6, vO.y) * 0.6); // lichen
        c *= mix(0.42, 1.0, oakShade(vWs.xz));
        diffuseColor.rgb = c;
        diffuseColor.rgb = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.8, 0.88, 1.1), 0.45 * uNight);`);
  };
  const count = 700, mesh = new InstancedMesh(geo, m, count), o = new Object3D(), c = new Color(), r = rng(808);
  let n = 0;
  while (n < count) {
    const rr = 2.5 + 110 * Math.pow(r(), 1.3), az = (-62 + 124 * r()) * DEG;
    const x = Math.sin(az) * rr, z = oz - Math.cos(az) * rr;
    const big = r() < 0.04 && rr > 8, s = big ? 0.25 + r() * 0.3 : 0.05 + r() * r() * 0.16;
    o.position.set(x, L.height(x, z) - s * 0.25, z); o.rotation.set((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5);
    o.scale.set(s * (0.8 + r() * 0.6), s * (0.6 + r() * 0.5), s * (0.8 + r() * 0.6)); o.updateMatrix();
    mesh.setMatrixAt(n, o.matrix); mesh.setColorAt(n, c.setScalar(0.85 + r() * 0.3)); n++;
  }
  mesh.castShadow = false; mesh.receiveShadow = true; mesh.frustumCulled = false;
  return mesh;
}
