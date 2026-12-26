// The Persian oak (Quercus brantii) of Dasht-e Barm, grown in code. Each tree is a skeleton grown from its seed: one to
// three short, thick, leaning stems that fork low into a few twisting limbs, each limb forking again and again (with
// side shoots) into the fine twigs that hold the leaves, all bent back inside a broad, rounded, lumpy crown. The wood
// is one tube mesh per tree (rings follow every limb, the trunk flares into its roots and bulges where it is old),
// shaded with furrowed, plated grey bark and lichen. The leaves are real leaves: every twig tip carries a sprig, a
// short shoot with eight or so toothed leaves clustered at its end (as oak leaves are), instanced by the thousand and
// lit as part of the crown, so its outside is lit and its inside and underside dark, with light coming through the
// thin leaves when the sun stands behind them and sky showing through the gaps between the clumps.
import {
  BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, InstancedMesh, InstancedBufferAttribute, Mesh,
  MeshStandardMaterial, MeshLambertMaterial, MeshDepthMaterial, RGBADepthPacking, CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter,
  DoubleSide, Object3D, Vector3, Quaternion, Matrix4, Color, MathUtils,
} from 'three';
import { rng } from '../../tex.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { simplex2 } from './noise.js';
import { U, WIND, addUniforms, hazeFrag, GLSL_NOISE } from './shade.js';
import { growCrown, crownCore } from './crown.js';
import { sprayTexture, sprayGeometry, SPRAY_VARIANTS, SPRAY_M } from './spray.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const UP = V(0, 1, 0);

// ------------------------------------------------------------------ the skeleton
// o: { seed, h (height, m), w (crown width, m), stems, trunkH (to the first fork), r0 (trunk radius at breast height),
//      lean (deg), gnarl (0..1), depth (levels of forking), twig (radius where twigs end) }
export function growOak(o) {
  const r = rng(o.seed), nz = simplex2(o.seed + 7);
  const R = (a, b) => a + (b - a) * r();
  const limbs = [], tips = [];
  // the crown's envelope: a broad dome, lumpy (some directions reach further), its underside lifted by grazing
  const cy = o.h * 0.6, ry = o.h * 0.41, rx = o.w * 0.5;
  const lump = (d) => 1 + 0.16 * nz(Math.atan2(d.x, d.z) * 1.6, d.y * 1.4) + 0.07 * nz(Math.atan2(d.x, d.z) * 4 + 9, d.y * 3);
  const envQ = (p) => { // 0 at the centre, 1 on the envelope
    const d = V(p.x / rx, (p.y - cy) / ry, p.z / rx), l = d.length();
    return l / lump(d.normalize());
  };
  const perp = (d) => { const a = Math.abs(d.y) < 0.9 ? UP : V(1, 0, 0); return V().crossVectors(d, a).normalize(); };

  function limb(p0, d0, len, rad, depth, parentFrac) {
    const pts = [p0.clone()], rads = [rad], dir = d0.clone();
    const n = Math.max(2, Math.min(14, Math.round(len / (depth === 0 ? 0.14 : depth < 2 ? 0.24 : 0.2))));
    const step = len / n, p = p0.clone();
    const taper = depth === 0 ? 0.78 : 0.86;
    const wob = V(R(-1, 1), R(-1, 1), R(-1, 1)).normalize();
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      // gnarl: crooked, twisting limbs (old Persian oaks wander in every direction)
      wob.add(V(R(-1, 1), R(-1, 1), R(-1, 1)).multiplyScalar(0.55)).normalize();
      dir.addScaledVector(wob, o.gnarl * (depth === 0 ? 0.07 : depth < 2 ? 0.13 : 0.24));
      // light-seeking: thick limbs reach out and up, fine shoots turn up at their tips; long low limbs sag
      // and outward from the crown's middle, so the limbs fill a broad dome rather than one side
      const out = V(p.x, (p.y - cy) * 0.5, p.z); const ol = out.length();
      if (depth >= 1 && depth <= 4 && ol > 1e-3) dir.addScaledVector(out.multiplyScalar(1 / ol), envQ(p) < 0.8 ? 0.12 : 0.03);
      dir.y += depth <= 1 ? 0.02 : depth >= o.depth - 1 ? 0.07 : 0.035;
      if (depth >= 2 && dir.y < 0.2 && p.y < cy) dir.y -= 0.02 * (1 - t);
      // stay inside the crown: past 90% of the envelope, bend back toward its middle
      const q = envQ(p);
      if (q > 0.88 && depth >= 1) dir.addScaledVector(V(-p.x, cy - p.y, -p.z).normalize(), (q - 0.88) * 2.2);
      dir.normalize();
      p.addScaledVector(dir, step);
      pts.push(p.clone()); rads.push(rad * (1 - (1 - taper) * t));
    }
    const L = { pts, rads, depth, frac: parentFrac };
    limbs.push(L);
    const rEnd = rads[n];
    // a rounded end past the last ring, so no tube shows an open mouth where its children branch off
    pts.push(p.clone().addScaledVector(dir, rEnd * 0.7)); rads.push(rEnd * 0.25);
    if (depth >= o.depth || rEnd < o.twig) {
      // a last shoot: it thins to a fine twig at its tip, where the leaves sit
      for (let i = 1; i <= n; i++) rads[i] = MathUtils.lerp(rad, Math.min(rad, 0.005), Math.pow(i / n, 0.8));
      tips.push({ p: p.clone(), d: dir.clone(), q: envQ(p) }); return;
    }
    // forks at the end: two or three, the main one carrying on
    const nf = depth === 0 ? o.forks0 : (r() < 0.35 ? 3 : 2);
    const roll = R(0, Math.PI * 2);
    for (let k = 0; k < nf; k++) {
      let nd;
      if (depth === 0) {
        // the main limbs: spread evenly round the tree (whatever way the trunk leans), 35-60 degrees off the vertical,
        // leaning away from the trunk's own lean a little so the crown sits over the root
        const az = roll + k * (Math.PI * 2 / nf) + R(-0.35, 0.35), el = MathUtils.degToRad(R(34, 60));
        nd = V(Math.sin(el) * Math.cos(az), Math.cos(el), Math.sin(el) * Math.sin(az)).addScaledVector(V(-p.x, 0, -p.z), 0.12).normalize();
      } else {
        const ang = MathUtils.degToRad(R(22, 46)) * (k === 0 ? 0.5 : 1);
        const ax = perp(dir).applyAxisAngle(dir, roll + k * (Math.PI * 2 / nf) + R(-0.4, 0.4));
        nd = dir.clone().applyAxisAngle(ax, ang).normalize();
      }
      const share = Math.pow(1 / nf, 1 / 2.4) * (k === 0 ? 1.06 : R(0.82, 0.96));
      const nl = depth === 0 ? R(0.36, 0.48) * o.w * 0.5 : len * R(0.6, 0.74);
      limb(p.clone().addScaledVector(dir, -rEnd * 0.9), nd, Math.max(0.18, nl), rEnd * share * (depth === 0 ? 1.15 : 1), depth + 1, 0);
    }
    // side shoots along the limb (more on the outer limbs): they fill the crown with smaller twig systems
    if (depth >= 1 && depth <= o.depth - 1) {
      const ns = depth >= 3 ? 3 : 2;
      for (let s = 0; s < ns; s++) {
        const t = R(0.35, 0.85), i = Math.round(t * n);
        const sp = pts[i], sd = V().subVectors(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)]).normalize();
        const ax = perp(sd).applyAxisAngle(sd, R(0, Math.PI * 2));
        const nd = sd.clone().applyAxisAngle(ax, MathUtils.degToRad(R(45, 70)));
        limb(sp.clone(), nd, len * R(0.38, 0.55), rads[i] * R(0.42, 0.55), depth + 2, t);
      }
    }
  }

  // the stems: short, thick, leaning; several from one root for coppiced or old trees
  for (let s = 0; s < o.stems; s++) {
    const a = R(0, Math.PI * 2) + s * 2.1, lean = MathUtils.degToRad(o.lean * R(0.6, 1.2) + (s ? R(8, 18) : 0));
    const d = V(Math.sin(lean) * Math.cos(a), Math.cos(lean), Math.sin(lean) * Math.sin(a));
    const off = o.stems > 1 ? V(Math.cos(a) * o.r0 * 0.7, 0, Math.sin(a) * o.r0 * 0.7) : V();
    const rr = o.r0 * (s ? R(0.6, 0.8) : 1) / Math.sqrt(o.stems * 0.7);
    limb(off.setY(-0.15), d, o.trunkH * (s ? R(0.8, 1.05) : 1), rr * 1.08, 0, 0);
  }
  return { limbs, tips, cy, ry, rx, h: o.h };
}

// ------------------------------------------------------------------ wood: tubes along every limb
export function woodGeometry(T, o, sides = (r) => (r > 0.18 ? 20 : r > 0.08 ? 12 : r > 0.035 ? 8 : r > 0.015 ? 5 : 3)) {
  const nz = simplex2(o.seed + 31);
  const pos = [], nor = [], bark = [], sway = [], idx = [];
  const tmp = V(), N = V(), B = V();
  for (const L of T.limbs) {
    const { pts, rads, depth } = L;
    if (rads[0] < o.minWood) continue;
    const ns = sides(rads[0]);
    // parallel-transported frame along the limb
    let t0 = V().subVectors(pts[1], pts[0]).normalize();
    // start each ring's seam (where the bark pattern closes) on the side facing away from the camera
    if (o.away) { N.copy(o.away).addScaledVector(t0, -o.away.dot(t0)); if (N.lengthSq() < 1e-4) N.copy(Math.abs(t0.y) < 0.9 ? UP : V(1, 0, 0)).cross(t0); N.normalize(); }
    else N.copy(Math.abs(t0.y) < 0.9 ? UP : V(1, 0, 0)).cross(t0).normalize();
    let vlen = 0; const base = pos.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const tan = V().subVectors(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize();
      // transport N onto the new tangent
      const ax = V().crossVectors(t0, tan); const s = ax.length();
      if (s > 1e-5) N.applyAxisAngle(ax.normalize(), Math.asin(Math.min(1, s)));
      t0 = tan; B.crossVectors(tan, N).normalize();
      if (i > 0) vlen += pts[i].distanceTo(pts[i - 1]);
      let rad = rads[i];
      const p = pts[i];
      for (let k = 0; k <= ns; k++) {
        const a = (k / ns) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        let rr = rad;
        if (depth === 0) {
          // the trunk: flares into its roots (lobed buttresses), and bulges and twists where it is old
          const hgt = Math.max(0, p.y + 0.15);
          // (noise read on a circle, so it closes round the trunk without a seam)
          const flare = Math.exp(-hgt / 0.28) * (0.4 + 0.3 * Math.max(0, Math.sin(a * 4 + o.seed)) + 0.2 * nz(ca * 0.9 + 3, sa * 0.9));
          rr *= 1 + flare + 0.13 * nz(ca * 0.8 + vlen * 0.3, sa * 0.8 + vlen * 0.9) + 0.06 * nz(ca * 2.5 + 7, sa * 2.5 + vlen * 3);
        } else if (rad > 0.06) rr *= 1 + 0.1 * nz(ca * 0.7 + depth * 7, sa * 0.7 + vlen * 1.4 + depth * 3.3);
        tmp.copy(N).multiplyScalar(ca).addScaledVector(B, sa);
        pos.push(p.x + tmp.x * rr, p.y + tmp.y * rr, p.z + tmp.z * rr);
        nor.push(tmp.x, tmp.y, tmp.z);
        bark.push(a * rad, vlen, rad, depth);      // around (m), along (m), radius, level
        sway.push(MathUtils.clamp(p.y / T.h, 0, 1.2), o.phase, T.h);
      }
    }
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < ns; k++) {
      const a = base + i * (ns + 1) + k, b = a + ns + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aBark', new Float32BufferAttribute(bark, 4)); g.setAttribute('aSway', new Float32BufferAttribute(sway, 3));
  g.setIndex(new Uint32BufferAttribute(idx, 1));
  return g;
}

// ------------------------------------------------------------------ the leaf (drawn once) and the sprig
// One Quercus brantii leaf: oblong, widest near the middle, rounded at the base, pointed, with 9-12 pairs of sharp
// bristle-tipped teeth, a pale midrib and straight parallel veins running out to the teeth. Grey values only (the
// tree's colour comes from the instance), alpha for the outline. The right-hand strip is solid twig.
function leafTexture() {
  const W = 128, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), r = rng(4411);
  const lw = 112, top = 4, bot = 250, mid = 58;      // leaf box; midrib at x = mid
  const halfW = (t) => (lw / 2 - 3) * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.97 + 0.03)), 0.8) * (t < 0.5 ? 0.82 + 0.36 * t : 1); // t: 0 base .. 1 apex
  const nT = 11, outline = [];
  for (const side of [1, -1]) {
    const ptsS = [];
    for (let i = 0; i <= nT * 4; i++) {
      const t = i / (nT * 4), w = halfW(t), ph = (t * nT) % 1;
      const tooth = t > 0.08 && t < 0.97 ? (ph < 0.7 ? ph / 0.7 : (1 - ph) / 0.3) * 6.5 * (0.5 + 0.5 * Math.sin(Math.PI * t)) : 0;
      ptsS.push([mid + side * (w + tooth - 3), bot - t * (bot - top) - (ph > 0.6 && ph < 0.75 ? 2 : 0)]);
    }
    outline.push(side > 0 ? ptsS : ptsS.reverse());
  }
  g.beginPath(); g.moveTo(mid, bot + 4);
  for (const [x, y] of outline[0]) g.lineTo(x, y);
  g.lineTo(mid, top - 3);
  for (const [x, y] of outline[1]) g.lineTo(x, y);
  g.closePath();
  const grd = g.createLinearGradient(0, 0, lw, 0);
  grd.addColorStop(0, 'rgb(150,150,150)'); grd.addColorStop(0.5, 'rgb(205,205,205)'); grd.addColorStop(1, 'rgb(150,150,150)');
  g.fillStyle = grd; g.fill();
  g.save(); g.clip();
  // the leathery surface: soft blotches
  for (let k = 0; k < 260; k++) { const x = r() * lw, y = r() * H, s = 3 + r() * 9, l = 150 + r() * 90; g.fillStyle = `rgba(${l},${l},${l},0.12)`; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.fill(); }
  // veins: straight and parallel, from the midrib out to each tooth
  g.strokeStyle = 'rgba(235,235,235,0.75)'; g.lineWidth = 1.3;
  for (const side of [1, -1]) for (let i = 1; i < nT; i++) {
    const t = (i + 0.62) / nT, y0 = bot - (t - 0.1) * (bot - top), y1 = bot - t * (bot - top);
    g.beginPath(); g.moveTo(mid, y0); g.lineTo(mid + side * halfW(t) * 0.97, y1); g.stroke();
  }
  // the margin a little darker (the leaf curls under there)
  g.restore();
  g.strokeStyle = 'rgba(95,95,95,0.55)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(mid, bot + 4); for (const [x, y] of outline[0]) g.lineTo(x, y); g.lineTo(mid, top - 3); for (const [x, y] of outline[1]) g.lineTo(x, y); g.closePath(); g.stroke();
  // midrib and petiole
  g.strokeStyle = 'rgb(240,240,232)'; g.lineWidth = 3; g.beginPath(); g.moveTo(mid, H); g.lineTo(mid, top + 8); g.stroke();
  // the twig strip
  g.fillStyle = 'rgb(255,255,255)'; g.fillRect(120, 0, 8, H);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}

// A sprig: a short shoot (local +y, 0..len) with leaves set round it at 2/5 phyllotaxis, crowded toward its tip, each
// leaf on a short stalk, angled out, folded a little along its midrib and drooping toward its tip.
function sprigGeometry(seed, nLeaf = 8, len = 0.2, leafL = 0.095, shoot = true) {
  const r = rng(seed), pos = [], nor = [], uv = [], aL = [], idx = [];
  const push = (p, n, u, v, t, k) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(u, v); aL.push(t, k); return pos.length / 3 - 1; };
  // the shoot itself: a thin triangular prism (uses the solid strip of the texture)
  const tw = 0.0045;
  for (let k = 0; k < (shoot ? 3 : 0); k++) {
    const a0 = (k / 3) * Math.PI * 2, a1 = ((k + 1) / 3) * Math.PI * 2;
    const n0 = V(Math.cos(a0 + 0.5), 0, Math.sin(a0 + 0.5));
    const v0 = push(V(Math.cos(a0) * tw, 0, Math.sin(a0) * tw), n0, 0.97, 0.1, 0, 0), v1 = push(V(Math.cos(a1) * tw, 0, Math.sin(a1) * tw), n0, 0.97, 0.1, 0, 0);
    const v2 = push(V(Math.cos(a0) * tw * 0.5, len, Math.sin(a0) * tw * 0.5), n0, 0.97, 0.9, 0, 0), v3 = push(V(Math.cos(a1) * tw * 0.5, len, Math.sin(a1) * tw * 0.5), n0, 0.97, 0.9, 0, 0);
    idx.push(v0, v1, v2, v1, v3, v2);
  }
  for (let i = 0; i < nLeaf; i++) {
    const f = i / (nLeaf - 1);
    const y = len * (0.25 + 0.75 * Math.pow(f, 0.55));             // crowded toward the tip
    const az = i * 2.4 + r() * 0.5;
    const L = leafL * (0.75 + 0.4 * r()) * (i === nLeaf - 1 ? 0.85 : 1), Wd = L * 0.46;
    const up = MathUtils.degToRad(i >= nLeaf - 2 ? 20 + r() * 20 : 45 + r() * 30);   // tip leaves point up along the shoot
    // leaf frame: out = direction of the midrib; side = across the blade; nrm = the blade's face
    const out = V(Math.sin(up) * Math.cos(az), Math.cos(up), Math.sin(up) * Math.sin(az)).normalize();
    const side = V().crossVectors(out, UP).normalize(); if (side.lengthSq() < 0.1) side.set(1, 0, 0);
    side.applyAxisAngle(out, (r() - 0.5) * 0.8);
    const nrm = V().crossVectors(side, out).normalize(); if (nrm.y < 0) { nrm.negate(); side.negate(); }
    const base = V(0, y, 0).addScaledVector(out, 0.012);
    const fold = 0.22 + r() * 0.15, droop = 0.18 + r() * 0.25;
    // 3 rows (base, middle, tip) x 3 columns (left edge, midrib, right edge)
    const rows = [0, 1], vid = [];
    for (const s of rows) {
      const along = V().copy(out).multiplyScalar(L * s).addScaledVector(nrm, -droop * L * s * s * 0.7);
      for (const c of [-1, 0, 1]) {
        const p = V().copy(base).add(along).addScaledVector(side, c * Wd * 0.5).addScaledVector(nrm, Math.abs(c) * fold * Wd * 0.5);
        const n = V().copy(nrm).addScaledVector(side, -c * fold * 0.8).normalize();
        vid.push(push(p, n, (c * 0.5 + 0.5) * (112 / 128), s * (246 / 256) + 4 / 256, s, (i + 1) / nLeaf));
      }
    }
    for (let a = 0; a < 1; a++) for (let b = 0; b < 2; b++) {
      const v00 = vid[a * 3 + b], v01 = vid[a * 3 + b + 1], v10 = vid[(a + 1) * 3 + b], v11 = vid[(a + 1) * 3 + b + 1];
      idx.push(v00, v01, v10, v01, v11, v10);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aLeaf', new Float32BufferAttribute(aL, 2));
  g.setIndex(idx);
  return g;
}

// ------------------------------------------------------------------ materials
// the wind on a tree: the whole crown leans with the gusts and rocks slowly, more the higher up (k = height fraction)
const SWAY = /* glsl */`
${WIND}
vec3 treeSway(vec3 w, vec3 s) {
  float k = s.x * s.x * (s.z / 8.0);
  vec2 g = windAt(vec3(w.x * 0.3, 0.0, w.z * 0.3));
  vec2 rock = vec2(sin(uTime * 0.83 + s.y), cos(uTime * 0.61 + s.y * 1.7)) * 0.035;
  vec2 d = (g * 0.11 + rock) * k;
  return vec3(d.x, -dot(d, d) * 0.4, d.y);
}`;

function woodMaterial(litY = 99) {
  const m = new MeshLambertMaterial();
  m.customProgramCacheKey = () => 'barm-wood';
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); sh.uniforms.uLitY = { value: litY };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 aBark; attribute vec3 aSway; varying vec4 vBark; varying vec3 vWp;\n${SWAY}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 wsw = (modelMatrix * vec4(transformed, 1.0)).xyz;
        transformed += treeSway(wsw, aSway); vBark = aBark; vWp = wsw;`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying vec4 vBark; varying vec3 vWp; uniform float uLitY;\n${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `
        // Persian oak bark: grey-brown, split by deep, wavy, roughly vertical furrows into long plates that are cut
        // again across into blocks; old trunks paler grey with lichen on the plates; young limbs smoother and darker
        vec2 b = vBark.xy; float rad = vBark.z;
        float deep = smoothstep(0.02, 0.16, rad);
        float warp = vnoise(b * vec2(2.2, 0.9)) * 2.6 + vnoise(b * vec2(9.0, 3.0)) * 0.8;
        float ridge = vnoise(vec2(b.x * 10.0 + warp, b.y * 1.9)) * 0.75 + vnoise(vec2(b.x * 23.0 + warp * 2.0, b.y * 4.0)) * 0.25;
        float block = vnoise(vec2(b.x * 9.0 + warp, b.y * 9.5) + 11.0);
        float crack = smoothstep(0.08, 0.0, abs(vnoise(b * vec2(16.0, 5.0) + 23.0) - 0.5));   // a net of fine fissures across the plates
        float plate = smoothstep(0.34, 0.6, ridge) * mix(1.0, smoothstep(0.15, 0.45, block), 0.45) * (1.0 - 0.45 * crack);
        float hB = mix(0.55 + 0.2 * vnoise(b * 30.0), plate, deep);
        vec3 furrow = vec3(0.055, 0.048, 0.04);
        vec3 plateC = mix(vec3(0.14, 0.13, 0.11), vec3(0.21, 0.195, 0.17), vnoise(b * vec2(6.0, 3.0) + 3.0));
        plateC = mix(plateC, vec3(0.26, 0.20, 0.14), smoothstep(0.78, 0.9, vnoise(b * vec2(3.0, 1.6) + 5.0)) * 0.5);   // exposed wood only at small scars (a/038)
        vec3 c = mix(furrow, plateC, hB);
        float lich = smoothstep(0.58, 0.8, fbmN(b * 2.2 + 17.0)) * plate * deep;
        c = mix(c, vec3(0.30, 0.31, 0.27), lich * 0.22 * smoothstep(0.5, 0.7, vnoise(b * 7.0)));                                                    // pale grey-green lichen
        c = mix(c, vec3(0.13, 0.115, 0.095), (1.0 - deep) * 0.75);                                           // twigs: darker, smooth
        c *= (0.93 + 0.14 * vnoise(b * vec2(1.5, 1.5) + 9.0)) * (0.8 + 0.4 * vnoise(b * vec2(40.0, 14.0)));
        c *= mix(1.0, 0.6, smoothstep(0.4, -0.2, vWp.y));                                                // earth-dark at the foot
        diffuseColor.rgb = c;
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        diffuseColor.rgb = mix(c, vec3(lum) * vec3(0.8, 0.88, 1.1), 0.4 * uNight);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= mix(1.0, 0.12, smoothstep(uLitY - 0.6, uLitY + 0.4, vWp.y));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 nW = inverseTransformDirection(normal, viewMatrix);
          vec3 amb = mix(vec3(0.42, 0.46, 0.28), vec3(0.55, 0.62, 0.72), nW.y * 0.5 + 0.5);
          totalEmissiveRadiance += diffuseColor.rgb * amb * 0.38 * (1.0 - uNight) * mix(1.0, 0.4, smoothstep(uLitY - 0.3, uLitY + 0.9, vWp.y));
          // by night a thin moonlit edge along the limbs on the moon's side, so the fork reads against the dark (b/055)
          vec3 vdW = normalize(cameraPosition - vWp);
          float rim = pow(1.0 - abs(dot(nW, vdW)), 2.0) * smoothstep(-0.2, 0.6, dot(nW, uSunDir));
          totalEmissiveRadiance += vec3(0.55, 0.62, 0.8) * rim * 0.22 * uNight; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { // the furrows in relief (view space bump from the bark height)
          vec3 pv = -vViewPosition, dpx = dFdx(pv), dpy = dFdy(pv);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
          vec3 grad = sign(det) * (dFdx(hB) * r1 + dFdy(hB) * r2);
          normal = normalize(abs(det) * normal - grad * 0.14 * (0.3 + deep));
        }`);
  };
  return m;
}

function leafMaterials(tex, spray = false) {
  const vert = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec2 aLeaf; attribute vec3 aSway; attribute vec4 aCrown; varying vec2 vLeaf; varying float vOcc; varying vec3 vCrownN;\n${SWAY}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vLeaf = aLeaf; vOcc = aCrown.w;
        vec3 root = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        // each leaf flutters on its stalk; the sprig rocks a little; then the whole crown sways
        float ph = aSway.y * 7.0 + aLeaf.y * 11.0 + root.x * 1.3 + root.z * 0.7;
        float fl = sin(uTime * 5.3 + ph) * 0.6 + sin(uTime * 8.7 + ph * 1.7) * 0.4;
        transformed += normal * fl * 0.016 * aLeaf.x;
        transformed.x += sin(uTime * 1.9 + ph * 0.3) * 0.012 * transformed.y;
      `)
      .replace('#include <project_vertex>', `
        vec4 wq = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        wq.xyz += treeSway(root, aSway);
        vec4 mvPosition = viewMatrix * wq;
        gl_Position = projectionMatrix * mvPosition;`);
  };
  const m = new MeshLambertMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: true, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); vert(sh);
    // the crown's own normal: from its middle out through the sprig, tilted up; leaves are lit mostly as part of it
    sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
        vec3 rootW = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vCrownN = normalize(normalize(rootW - aCrown.xyz) + vec3(0.0, 0.35, 0.0));
        vec3 leafN = normalize(mat3(modelMatrix * instanceMatrix) * objectNormal);
        transformedNormal = normalize(mat3(viewMatrix) * normalize(mix(leafN, vCrownN, 0.62)));`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying vec2 vLeaf; varying float vOcc; varying vec3 vCrownN;`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <map_fragment>', `
        vec4 tx = texture2D(map, vMapUv);
        float twig = ${spray ? '1.0 - step(0.5, tx.g)' : 'step(0.92, vMapUv.x)'};
        // upper side glossy dark green, underside grey-green and felted (the leaf turns its back to us often)
        vec3 col = diffuseColor.rgb * mix(0.62, 1.12, tx.r);
        if (!gl_FrontFacing) col = mix(col, vec3(dot(col, vec3(0.3, 0.6, 0.1))) * vec3(1.05, 1.12, 0.95) * 1.25, 0.55);
        col = mix(col, vec3(0.20, 0.17, 0.13), twig);
        col = mix(col, vec3(dot(col, vec3(0.3, 0.55, 0.15))) * vec3(0.8, 0.9, 1.05), 0.55 * uNight);
        diffuseColor = vec4(col, tx.a);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= vOcc;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { // light through the leaves when the sun (or the moon) stands behind them: strongest on the side of each
          // clump turned to the sun, yellow-green; the shaded side takes the grey-green of the sky
          vec3 vd = normalize(cameraPosition - vWorldPos);
          float back = pow(max(0.0, dot(-vd, uSunDir)), 2.0);
          float sunSide = smoothstep(-0.15, 0.75, dot(vCrownN, uSunDir));
          float outer = smoothstep(0.45, 0.95, vOcc) * (1.0 - twig);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.1, 1.2, 0.55) * uSunCol * (0.05 + 0.5 * back) * (0.25 + 0.75 * sunSide) * outer * mix(1.0, 0.3, uNight);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(0.48, 0.6, 0.6) * (0.14 + 0.12 * max(0.0, vCrownN.y)) * vOcc * (1.0 - uNight);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(0.5, 0.6, 0.85) * (0.12 + 0.3 * back) * sunSide * outer * uNight;   // the moonlit rim, brightest where the moon stands behind
        }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = gl_FrontFacing ? 0.5 : 0.9;`);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos;')
      .replace('gl_Position = projectionMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition; vWorldPos = wq.xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos;');
  };
  m.customProgramCacheKey = () => 'barm-leaf' + spray;
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: tex, alphaTest: 0.5, side: DoubleSide });
  depth.onBeforeCompile = (sh) => { addUniforms(sh); vert(sh); };
  return { m, depth };
}

// the deep foliage behind the outer leaves: dark, shaded leaf masses, speckled (leaves and the gaps between them),
// darker underneath, swaying with the crown
function coreMaterial() {
  const m = new MeshLambertMaterial();
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec3 aSway; attribute float aUp; varying vec3 vCw; varying float vUp;\n${SWAY}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 wsw = (modelMatrix * vec4(transformed, 1.0)).xyz;
        transformed += treeSway(wsw, aSway); vCw = wsw; vUp = aUp;`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying vec3 vCw; varying float vUp;\n${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `
        float sp = vnoise(vCw.xy * 13.0 + vCw.z * 4.0) * 0.3 + vnoise(vCw.xz * 17.0 + vCw.y * 3.0) * 0.3 + vnoise(vCw.zy * 31.0 + vCw.x * 7.0) * 0.4;   // a speckle of leaves and holes, never a smooth hull
        vec3 c = vec3(0.075, 0.105, 0.05) * mix(0.3, 1.35, smoothstep(0.3, 0.72, sp)) * mix(0.55, 1.0, smoothstep(-0.7, 0.4, vUp));
        diffuseColor.rgb = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.8, 0.9, 1.1), 0.4 * uNight);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * vec3(0.55, 0.65, 0.6) * 0.3 * (1.0 - uNight);`);
  };
  return m;
}

// ------------------------------------------------------------------ a stand of oaks
// specs: [{ x, z, y, rot, h, w, stems, trunkH, r0, lean, gnarl, depth, twig, seed, sprigs (per tip), leafScale,
//          minWood, tint }]
export function* oakStandSteps(specs) {
  const tex = leafTexture(); yield;
  const wmat = woodMaterial(); yield; const { m: lmat, depth: ldepth } = leafMaterials(tex); yield; const coreMat = coreMaterial(); yield;
  const stex = sprayTexture(); yield; const { m: smat, depth: sdepth } = leafMaterials(stex, true); yield;
  const sprays = [], restCores = []; yield;
  const wdepth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }); yield;
  wdepth.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aSway;\n${SWAY}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += treeSway((modelMatrix * vec4(transformed, 1.0)).xyz, aSway);`);
  }; yield;
  const woods = [], sprigData = []; yield;
  const out = { meshes: [], trees: [] }; yield;
  const q = new Quaternion(); const m4 = new Matrix4(); const sc = V(); yield; const o3 = new Object3D(); yield;
  for (const s of specs) {
    const o = Object.assign({ stems: 1, trunkH: 1.8, r0: 0.3, lean: 10, gnarl: 0.6, depth: 6, twig: 0.006, forks0: 3, sprigs: 2, leafScale: 1, minWood: 0.004, phase: s.seed * 0.37 }, s);
    yield; const T = o.crown ? growCrown(o) : growOak(o); yield;
    // the direction away from the camera (at the origin), in the tree's own frame
    o.away = V(o.x, 0, o.z).normalize().applyAxisAngle(UP, -(o.rot || 0));
    const g = o.lod ? woodGeometry(T, o, (r) => (r > 0.12 ? 10 : r > 0.05 ? 7 : r > 0.02 ? 5 : 3)) : woodGeometry(T, o);
    const wm = new Mesh(g, o.crown ? woodMaterial(o.y + T.base) : wmat); wm.customDepthMaterial = wdepth;
    wm.position.set(o.x, o.y, o.z); wm.rotation.y = o.rot || 0; wm.castShadow = !!o.shadow; wm.receiveShadow = !o.crown;
    wm.updateMatrixWorld(); woods.push(wm); if (o.shadow) out.meshes.push(wm);
    const r = rng(o.seed + 99);
    const crownC = V(0, T.cy, 0).applyMatrix4(wm.matrixWorld);
    if (o.crown) {
      // the dark inner foliage, and the leaves clump by clump: each clump lit as a small dome of its own
      const cg = crownCore(T, o.coreShrink ?? 0.5, o.coreCap ?? 0.8, o.lod ? (o.lod > 1 ? 2 : 3) : 4);
      const cp = cg.attributes.position, sw = new Float32Array(cp.count * 3);
      for (let i = 0; i < cp.count; i++) sw.set([MathUtils.clamp(cp.getY(i) / T.h, 0, 1.2), o.phase, T.h], i * 3);
      cg.setAttribute('aSway', new Float32BufferAttribute(sw, 3));
      const core = new Mesh(cg, coreMat); core.customDepthMaterial = wdepth;
      core.position.copy(wm.position); core.rotation.copy(wm.rotation); core.castShadow = !!o.shadow; core.receiveShadow = false;
      core.renderOrder = -3;
      if (o.shadow) out.meshes.push(core); else { core.updateMatrixWorld(); const g2 = cg.clone(); g2.applyMatrix4(core.matrixWorld); restCores.push(g2); }
      const cC = V(T.off.x, T.cy, T.off.z);
      // the sprigs: a dense outer skin on every clump (that is what you see of an oak's crown: leaf masses packed edge
      // to edge), and one sprig at each shoot tip inside, where the clumps meet and the light gets in
      const spots = [];
      for (const c of T.clumps) {
        const outT = V().subVectors(c.p, cC).normalize();
        const n = Math.round((o.fill ?? 40) * c.r * c.r * (c.inner ? 0.6 : 1));
        for (let i = 0, g = 0; i < n && g < n * 6; g++) {
          const d = V(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); const l = d.length(); if (l > 1 || l < 0.2) continue; d.multiplyScalar(1 / l);
          if (d.dot(outT) < -0.15 && r() < 0.85) continue;            // the side turned into the crown is hidden
          const p = c.p.clone().addScaledVector(d, c.r * (0.55 + 0.3 * r()));
          if (p.y < T.base) continue;
          let hid = false;
          for (const c2 of T.clumps) if (c2 !== c && c2.p.distanceToSquared(p) < (c2.r * 0.72) ** 2) { hid = true; break; }
          if (hid) continue;
          i++; spots.push({ p, d: d.clone().lerp(outT, 0.3).normalize(), c, q: Math.min(1, T.envQ(p)), skin: true });
        }
      }
      for (const tp of T.tips) if (o.sprigs > 0 && tp.end && r() < 0.6) spots.push({ p: tp.p, d: tp.d, c: tp.clump, q: tp.q, skin: false });
      for (const sp of spots) {
        const c = sp.c;
        if (sp.skin) {
          // a spray standing out of the clump: its shoot points outward (and a little up), turned any way about it
          const p = sp.p;
          const outC = V().subVectors(p, c.p).normalize(), outT = V().subVectors(p, cC).normalize();
          const d = outC.clone().multiplyScalar(0.75).addScaledVector(outT, 0.3).add(V(r() - 0.5, r() * 0.4, r() - 0.5).multiplyScalar(0.8)).normalize();
          q.setFromUnitVectors(UP, d).multiply(new Quaternion().setFromAxisAngle(UP, r() * 6.28));
          const wp = p.clone().applyMatrix4(wm.matrixWorld), wq = q.clone().premultiply(wm.quaternion);
          const ls = (o.sprayScale ?? 1) * (0.6 + r() * 0.65);
          m4.compose(wp, wq, sc.set(ls, ls, ls));
          const tipP = p.clone().addScaledVector(d, SPRAY_M * ls * 0.6);
          const inC = MathUtils.clamp(tipP.distanceTo(c.p) / c.r, 0, 1.3), face = outC.dot(outT);
          const depthC = MathUtils.smoothstep(Math.min(1, T.envQ(tipP)), 0.5, 0.98);
          const under = MathUtils.clamp((p.y - T.base) / (T.cy - T.base + 0.8), 0, 1);
          const occ = MathUtils.clamp((0.3 + 0.7 * depthC) * (0.62 + 0.38 * Math.min(1, inC)) * (0.85 + 0.15 * face) * (0.6 + 0.4 * under) * c.shade, 0.2, 1.1);
          const fresh = r() < 0.3 ? r() : 0;
          const col = new Color().setRGB(0.25, 0.32, 0.17).lerp(new Color(0.42, 0.48, 0.22), fresh * 0.7).multiplyScalar(0.88 + r() * 0.24);
          const cw = c.p.clone().lerp(cC, 0.3).applyMatrix4(wm.matrixWorld);
          // sprays on the far side of the crown, behind its dark core, are never seen from our fixed view: drop them
          // (the near oaks keep them for their shadow only)
          const toCam = wp.clone().multiplyScalar(-1).setY(1.6 - wp.y).normalize(), outW = outT.clone().applyQuaternion(wm.quaternion);
          const back = outW.dot(toCam) < -0.22;
          if (back && !o.shadow) continue;
          sprays.push({ m: m4.clone(), crown: cw, occ, col, sway: [MathUtils.clamp(p.y / T.h, 0, 1.2), o.phase, T.h], shadow: !!o.shadow, back, v: Math.floor(r() * SPRAY_VARIANTS) });
          continue;
        }
        {
          const p = sp.p.clone().add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.12 * o.leafScale));
          // out of the clump (toward the light outside it), along the shoot, and a little up
          const outC = V().subVectors(p, c.p).normalize(), outT = V().subVectors(p, cC).normalize();
          const d = sp.d.clone().multiplyScalar(0.55).addScaledVector(outC, 0.45).addScaledVector(outT, 0.2).add(V(r() - 0.5, r() * 0.5, r() - 0.5).multiplyScalar(0.7)).normalize();
          q.setFromUnitVectors(UP, d).multiply(new Quaternion().setFromAxisAngle(UP, r() * 6.28));
          const wp = p.clone().applyMatrix4(wm.matrixWorld), wq = q.clone().premultiply(wm.quaternion);
          const ls = o.leafScale * (0.8 + r() * 0.4);
          m4.compose(wp, wq, sc.set(ls, ls, ls));
          // light: deep in the crown or on a clump's inner side darker; the underside darkest; each clump its own tone
          const inC = MathUtils.clamp(p.distanceTo(c.p) / c.r, 0, 1.1), face = outC.dot(outT);
          const depthC = MathUtils.smoothstep(sp.q, 0.5, 0.98);
          const under = MathUtils.clamp((p.y - T.base) / (T.cy - T.base + 0.8), 0, 1);
          const occ = MathUtils.clamp((0.42 + 0.58 * depthC) * (0.7 + 0.3 * inC) * (0.85 + 0.15 * face) * (0.6 + 0.4 * under) * c.shade, 0.2, 1.1);
          const fresh = r() < 0.35 ? r() : 0;
          const col = new Color().setRGB(0.25, 0.32, 0.17).lerp(new Color(0.42, 0.48, 0.22), fresh * 0.8).multiplyScalar(0.88 + r() * 0.24);
          // the clump's middle, pushed toward the crown's middle: leaves are lit by the clump's dome and the crown's
          const cw = c.p.clone().lerp(cC, 0.3).applyMatrix4(wm.matrixWorld);
          sprigData.push({ m: m4.clone(), crown: cw, occ, col, sway: [MathUtils.clamp(p.y / T.h, 0, 1.2), o.phase, T.h], shadow: !!o.shadow, lod: o.lod ?? 0 });
        }
      }
      out.trees.push({ x: o.x, z: o.z, y: o.y, h: o.h, w: o.w, cy: T.cy, ry: T.ry, tips: T.tips.length, limbs: T.limbs.length, nodes: T.nodes, clumps: T.clumps.length, verts: g.attributes.position.count });
      continue;
    }
    for (const tp of T.tips) {
      // a few sprigs round each twig tip, pointing out along the shoot and toward the light outside the crown
      for (let k = 0; k < o.sprigs; k++) {
        const p = tp.p.clone().add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.28 * o.leafScale));
        const outw = V(p.x, p.y - T.cy, p.z).normalize();
        const d = tp.d.clone().multiplyScalar(0.6).addScaledVector(outw, 0.5).add(V(r() - 0.5, r() * 0.6, r() - 0.5).multiplyScalar(0.7)).normalize();
        q.setFromUnitVectors(UP, d).multiply(new Quaternion().setFromAxisAngle(UP, r() * 6.28));
        const wp = p.clone().applyMatrix4(wm.matrixWorld), wq = q.clone().premultiply(wm.quaternion);
        const ls = o.leafScale * (0.8 + r() * 0.4);
        m4.compose(wp, wq, sc.set(ls, ls, ls));
        // how deep in the crown (darker inside and underneath)
        const qq = Math.min(1, tp.q), under = MathUtils.clamp((p.y - (T.cy - T.ry * 0.6)) / (T.ry * 1.2), 0, 1);
        const occ = (0.45 + 0.55 * Math.pow(MathUtils.smoothstep(qq, 0.35, 1.0), 1.3)) * (0.7 + 0.3 * under);
        // leaf colour: the crowns read grey-green; fresh spring shoots paler and yellower at the tips
        const fresh = r() < 0.3 ? r() : 0;
        const col = new Color().setRGB(0.25, 0.32, 0.19).lerp(new Color(0.40, 0.46, 0.24), fresh * 0.8).multiplyScalar(0.85 + r() * 0.3);
        if (o.tint) col.multiply(o.tint);
        sprigData.push({ m: m4.clone(), crown: crownC, occ, col, sway: [MathUtils.clamp(p.y / T.h, 0, 1.2), o.phase, T.h], shadow: !!o.shadow, lod: o.lod ?? 0 });
      }
    }
    out.trees.push({ x: o.x, z: o.z, y: o.y, h: o.h, w: o.w, cy: T.cy, ry: T.ry, tips: T.tips.length, limbs: T.limbs.length, verts: g.attributes.position.count });
   yield; } yield;
  // two instanced sprig meshes: one casts shadows (the near trees), one does not
  // the wood of every tree that casts no live shadow goes into one mesh (one draw)
  { const rest = woods.filter((w) => !w.castShadow).map((w) => { const g = w.geometry.clone(); g.applyMatrix4(w.matrixWorld); return g; }); yield;
    if (rest.length) { const wm = new Mesh(mergeGeometries(rest), wmat); wm.receiveShadow = true; wm.frustumCulled = false; out.meshes.push(wm); } } yield;
  if (restCores.length) { const cm = new Mesh(mergeGeometries(restCores), coreMat); cm.frustumCulled = false; cm.renderOrder = -3; out.meshes.push(cm); }
  // instanced sprig meshes by detail (near: eight leaves and a shoot; middle: six; far: five, no shoot) and by
  // whether they cast into the shadow map
  const LOD = [[12, 0.22, 0.092, true], [8, 0.22, 0.1, false], [6, 0.2, 0.1, false]]; yield;
  for (const [lod, sh] of [[0, true], [1, true], [1, false], [2, false], [0, false], [2, true]]) {
    const list = sprigData.filter((s) => s.shadow === sh && s.lod === lod); if (!list.length) continue;
    const geo = sprigGeometry(17 + lod, ...LOD[lod]);
    const n = list.length, cr = new Float32Array(n * 4), sw = new Float32Array(n * 3);
    const im = new InstancedMesh(geo, lmat, n);
    list.forEach((s, i) => {
      im.setMatrixAt(i, s.m); im.setColorAt(i, s.col);
      cr.set([s.crown.x, s.crown.y, s.crown.z, s.occ], i * 4); sw.set(s.sway, i * 3);
    });
    geo.setAttribute('aCrown', new InstancedBufferAttribute(cr, 4)); geo.setAttribute('aSway', new InstancedBufferAttribute(sw, 3));
    im.customDepthMaterial = ldepth; im.castShadow = sh; im.receiveShadow = sh; im.frustumCulled = false;
    im.renderOrder = -2;   // leaves first: the wood they hide is then skipped by the depth test
    out.meshes.push(im);
    out['sprigs' + lod + (sh ? 's' : '')] = n;
   yield; } yield;
  out.shadowOnly = []; yield;
  for (let v = 0; v < SPRAY_VARIANTS; v++) { for (const [sh, bk] of [[true, false], [false, false], [true, true]]) {
    const list = sprays.filter((s) => s.v === v && s.shadow === sh && !!s.back === bk); if (!list.length) continue;
    const geo = sprayGeometry(v), n = list.length, cr = new Float32Array(n * 4), sw = new Float32Array(n * 3);
    const im = new InstancedMesh(geo, smat, n);
    list.forEach((s, i) => { im.setMatrixAt(i, s.m); im.setColorAt(i, s.col); cr.set([s.crown.x, s.crown.y, s.crown.z, s.occ], i * 4); sw.set(s.sway, i * 3); });
    geo.setAttribute('aCrown', new InstancedBufferAttribute(cr, 4)); geo.setAttribute('aSway', new InstancedBufferAttribute(sw, 3));
    im.customDepthMaterial = sdepth; im.castShadow = sh; im.receiveShadow = sh; im.frustumCulled = false; im.renderOrder = -2;
    out.meshes.push(im); out['sprays' + v + (sh ? 's' : '') + (bk ? 'b' : '')] = n; if (bk) out.shadowOnly.push(im);
  } yield; } yield;
  return out;
}
