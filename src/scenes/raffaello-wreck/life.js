// What lives on and around the wreck now (the province's environment office calls her a habitat for "millions of
// fish"; the documentary frames show jacks schooling over the plating and moon jellies drifting by): a loose school of
// silvery jacks milling round the funnels, a tight ball of small baitfish in the lee of the hull, a few dark groupers
// and snappers along the steel, and moon jellies pulsing in the upper water. Fish move on smooth looping paths (a
// milling school is close to that) and beat their tails in the vertex shader.
import {
  Group, InstancedMesh, BufferGeometry, Float32BufferAttribute, InstancedBufferAttribute, MeshStandardMaterial,
  Matrix4, Quaternion, Vector3, Euler, Mesh, SphereGeometry, TorusGeometry, CylinderGeometry, Color, DoubleSide, MathUtils,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { underwater } from './water.js';
import { rng } from '../../tex.js';

// a fish 1 m long along +x (nose at +0.5): an ellipse-section body, deep and laterally compressed, counter-shaded
// (dark back, pale belly), with a forked or rounded tail, dorsal and anal fins and two pectoral fins; colours per
// species. 'aAlong' (0 nose .. 1 tail tip) drives the tail beat.
function fishGeometry(sp) {
  const { depth, width, fork, back, belly, fin, spots = 0, stripe = null } = sp;
  const pos = [], col = [], along = [], idx = [], R = 12, S = 10;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (let i = 0; i <= R; i++) {
    const u = i / R, x = 0.5 - u * 0.78;
    const prof = Math.pow(Math.sin(Math.min(1, u * 1.08 + 0.02) * Math.PI), 0.75) * (1 - 0.55 * u * u);
    const h = depth / 2 * prof, w = width / 2 * prof;
    for (let j = 0; j < S; j++) {
      const a = j / S * Math.PI * 2, y = Math.cos(a) * h, z = Math.sin(a) * w;
      pos.push(x, y + (u < 0.15 ? -h * 0.15 * (0.15 - u) / 0.15 : 0), z); along.push(u * 0.78);
      const t = MathUtils.smoothstep(y / (h || 1), -0.35, 0.45);   // 0 belly .. 1 back
      let c = mix(belly, back, t);
      if (stripe && Math.abs(y / (h || 1) - 0.05) < 0.12 && u > 0.12 && u < 0.85) c = mix(c, stripe, 0.7);
      if (spots && (Math.sin(x * 61 + y * 13) * Math.sin(y * 57 - x * 9 + z * 30) > 0.55)) c = mix(c, [0.62, 0.36, 0.18], spots);
      if (u < 0.08) c = c.map((v) => v * 0.85);   // the head a little darker
      col.push(...c);
    }
  }
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) {
    const a = i * S + j, b = i * S + (j + 1) % S, c = a + S, d = b + S; idx.push(a, c, b, b, c, d);
  }
  const tri = (pts, al) => { const b0 = pos.length / 3; pts.forEach((p, k) => { pos.push(...p); along.push(al[k]); col.push(...fin); }); idx.push(b0, b0 + 1, b0 + 2); };
  const quad = (pts, al) => { const b0 = pos.length / 3; pts.forEach((p, k) => { pos.push(...p); along.push(al[k]); col.push(...fin); }); idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); };
  // tail: forked (jacks, sardines) or rounded (groupers)
  if (fork > 0.12) quad([[-0.27, 0, 0], [-0.5, fork, 0], [-0.42, 0, 0], [-0.5, -fork, 0]], [0.78, 1, 0.92, 1]);
  else quad([[-0.27, depth * 0.1, 0], [-0.47, depth * 0.38, 0], [-0.5, -depth * 0.38, 0], [-0.27, -depth * 0.1, 0]], [0.78, 1, 1, 0.78]);
  tri([[0.1, depth * 0.47, 0], [-0.12, depth * 0.66, 0], [-0.22, depth * 0.36, 0]], [0.42, 0.62, 0.7]);        // dorsal
  tri([[-0.05, -depth * 0.44, 0], [-0.16, -depth * 0.6, 0], [-0.22, -depth * 0.32, 0]], [0.55, 0.65, 0.7]);    // anal
  for (const sg of [1, -1]) tri([[0.24, -depth * 0.08, sg * width * 0.45], [0.1, -depth * 0.2, sg * width * 1.6], [0.12, -depth * 0.02, sg * width * 1.3]], [0.2, 0.3, 0.3]);   // pectorals
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('aAlong', new Float32BufferAttribute(along, 1)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function fishMaterial(U, metal, rough) {
  const m = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, metalness: metal, roughness: rough, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = U.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aAlong; attribute float aPhase; uniform float uT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        // the body bends in a travelling wave, most at the tail
        float beat = sin(uT * (7.0 + fract(aPhase * 7.3) * 4.0) + aPhase * 6.2832 - aAlong * 5.0);
        transformed.z += beat * 0.12 * aAlong * aAlong + sin(aPhase * 40.0) * 0.04 * aAlong;`);
  };
  m.customProgramCacheKey = () => 'fish2';
  return underwater(m, U, { caustic: 0.5 });
}

// Gulf species: yellowtail scad / jacks (silver, blue-grey back, yellow tail and a yellow lateral line), sardines
// for the bait ball (silver, blue-green back), orange-spotted groupers (brown, orange spots, rounded tail)
const JACK = { depth: 0.34, width: 0.14, fork: 0.24, back: [0.36, 0.45, 0.5], belly: [0.86, 0.88, 0.86], fin: [0.85, 0.75, 0.3], stripe: [0.8, 0.72, 0.36] };
const SARDINE = { depth: 0.2, width: 0.09, fork: 0.17, back: [0.3, 0.45, 0.48], belly: [0.88, 0.9, 0.9], fin: [0.7, 0.75, 0.75] };
const GROUPER = { depth: 0.3, width: 0.17, fork: 0.0, back: [0.36, 0.32, 0.24], belly: [0.6, 0.55, 0.46], fin: [0.4, 0.33, 0.25], spots: 0.75 };

function school(U, geo, mat, n, seed, spec) {
  const g = geo.clone();
  const r = rng(seed), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) ph[i] = r();
  g.setAttribute('aPhase', new InstancedBufferAttribute(ph, 1));
  const mesh = new InstancedMesh(g, mat, n); mesh.frustumCulled = false;
  const fish = Array.from({ length: n }, () => ({
    rad: spec.rad * (0.55 + r() * 0.75), y: (r() - 0.5) * spec.thick, ang: r() * Math.PI * 2,
    w: spec.speed * (0.85 + r() * 0.3) / spec.rad, size: spec.size * (0.8 + r() * 0.45), wob: r() * 10, ecc: 0.55 + r() * 0.3,
    dir: spec.mixed && r() < 0.15 ? -1 : 1,
    off: new Vector3((r() - 0.5) * spec.rad * 0.5, (r() - 0.5) * spec.thick * 0.4, (r() - 0.5) * spec.rad * 0.5),   // a loose school, not a ring
  }));
  const col = new Color();
  for (let i = 0; i < n; i++) mesh.setColorAt(i, col.setScalar(0.82 + r() * 0.3));
  return { mesh, fish, spec };
}

export function life(ctx, U, ship, spots) {
  const group = new Group();
  const jackGeo = fishGeometry(JACK), baitGeo = fishGeometry(SARDINE), grouperGeo = fishGeometry(GROUPER);
  const jackMat = fishMaterial(U, 0.15, 0.38), baitMat = fishMaterial(U, 0.2, 0.32), grouperMat = fishMaterial(U, 0.0, 0.7);

  // centres in the world: one school of jacks passing close to the lens, the rest round the funnels and along the steel
  const schools = [
    Object.assign(school(U, jackGeo, jackMat, 60, 15, { rad: 4.0, thick: 2.2, speed: 1.8, size: 0.55, mixed: true }), { c: spots.near, tilt: 0.3 }),
    Object.assign(school(U, jackGeo, jackMat, 160, 11, { rad: 9, thick: 5, speed: 2.2, size: 0.6, mixed: true }), { c: spots.funnels, tilt: 0.25 }),
    Object.assign(school(U, jackGeo, jackMat, 110, 12, { rad: 7, thick: 4, speed: 2.0, size: 0.55, mixed: true }), { c: spots.stern, tilt: -0.2 }),
    Object.assign(school(U, baitGeo, baitMat, 380, 13, { rad: 4, thick: 3.4, speed: 1.6, size: 0.2 }), { c: spots.bait, tilt: 0.5 }),
    Object.assign(school(U, grouperGeo, grouperMat, 12, 14, { rad: 12, thick: 3, speed: 0.5, size: 0.8, mixed: true }), { c: spots.hull, tilt: 0.1 }),
  ];
  for (const s of schools) group.add(s.mesh);

  // moon jellies: a translucent bell with four pale horseshoe gonads and a fringe, pulsing
  const bell = new SphereGeometry(0.22, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.45);
  const fringe = new CylinderGeometry(0.21, 0.23, 0.05, 24, 1, true); fringe.translate(0, 0.05, 0);
  const jm = new MeshStandardMaterial({ color: 0xdfe8f0, transparent: true, opacity: 1, roughness: 0.3, depthWrite: false, side: DoubleSide, emissive: 0x0a1418 });
  jm.onBeforeCompile = (sh) => {   // nearly clear where seen face-on, milky at the rim
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      float rimJ = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
      gl_FragColor.a = 0.03 + 0.3 * pow(rimJ, 3.0);`);
  };
  jm.customProgramCacheKey = () => 'jelly';
  const jellyMat = underwater(jm, U, { caustic: 0.2 });
  const gonadMat = underwater(new MeshStandardMaterial({ color: 0xd8b8d8, transparent: true, opacity: 0.16, roughness: 0.5, depthWrite: false }), U, { caustic: 0.2 });
  const gon = []; for (let k = 0; k < 4; k++) { const t = new TorusGeometry(0.05, 0.01, 6, 14, Math.PI * 1.5); t.rotateX(Math.PI / 2); t.rotateY(k * Math.PI / 2); t.translate(Math.cos(k * Math.PI / 2 + 0.6) * 0.07, 0.14, Math.sin(k * Math.PI / 2 + 0.6) * 0.07); gon.push(t.toNonIndexed()); }
  const gonGeo = mergeGeometries(gon);
  const r = rng(21);
  const jellies = [].map(   // the one moon jelly read as a dark cut-out against the sand from above, so none now
  ([x, y, z]) => {
    const j = new Group(); j.add(new Mesh(bell, jellyMat), new Mesh(fringe, jellyMat), new Mesh(gonGeo, gonadMat));
    j.position.set(x, y, z); j.rotation.set((r() - 0.5) * 0.6, r() * 6, (r() - 0.5) * 0.6); group.add(j);
    return { j, base: new Vector3(x, y, z), ph: r() * 6, s: 0.8 + r() * 0.6 };
  });

  const m = new Matrix4(), q = new Quaternion(), e = new Euler(), p = new Vector3(), sc = new Vector3(), tan = new Vector3(), X = new Vector3(1, 0, 0);
  function step(t) {
    for (const s of schools) {
      const { fish, mesh, c, tilt } = s;
      for (let i = 0; i < fish.length; i++) {
        const f = fish[i], a = f.ang + t * f.w * f.dir;
        const rr = f.rad * (1 + 0.12 * Math.sin(t * 0.3 + f.wob));
        p.set(Math.cos(a) * rr, f.y + Math.sin(a * 2 + f.wob) * 0.35 + Math.sin(t * 0.2 + f.wob) * 0.5, Math.sin(a) * rr * f.ecc);
        tan.set(-Math.sin(a) * rr, Math.cos(a * 2 + f.wob) * 0.7 * f.w, Math.cos(a) * rr * f.ecc).multiplyScalar(f.dir).normalize();
        // tilt the whole ring a little so the school is not a flat disc
        p.applyAxisAngle(X, tilt); tan.applyAxisAngle(X, tilt);
        p.add(c).add(f.off);
        q.setFromUnitVectors(X, tan);
        m.compose(p, q, sc.setScalar(f.size)); mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
    for (const J of jellies) {
      const k = Math.max(0, Math.sin(t * 1.3 * J.s + J.ph));
      J.j.scale.set(1 + 0.12 * k, 1 - 0.18 * k, 1 + 0.12 * k);
      J.j.position.set(J.base.x + Math.sin(t * 0.07 + J.ph) * 0.8, J.base.y + Math.sin(t * 0.11 + J.ph) * 0.4 + t * 0.0, J.base.z);
    }
  }
  step(4.2);
  return {
    group,
    update(t) { if (!ctx.STILL) step(t); },
    applyColors() {},
  };
}
