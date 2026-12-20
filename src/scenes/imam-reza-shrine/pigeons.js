// The shrine's pigeons, which belong to the place as much as the gold: rock pigeons, blue-grey with two dark bars on
// each wing, a darker head and tail band and the green-and-violet sheen on the neck, a few nearly white or chequered
// darker. A flock circles between the gold dome and the minaret, wheeling and banking, rising and falling; now and then
// a few drop out of it to land on the paving, peck about, and fly back up. Others sit along the arcade's coping, the
// top of the iwan's frame and the Saqqakhaneh's cornice, bobbing their heads. By night they fly on under the
// floodlights, lit warm from below. (The shared flock of the other scenes is sent out of sight; these replace it.)
//
// One instanced mesh. Each bird is ~0.32 m long with a 0.66 m span; per instance: aPh (wing-beat phase), aFl (how hard
// it flaps: 0 when gliding or sitting) and aFold (1 = wings spread, 0 = folded along the back).
import {
  InstancedMesh, InstancedBufferAttribute, SphereGeometry, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Object3D, Vector3, Color, Euler,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';

const BODY = new Color('#8e939c'), DARK = new Color('#3e4248'), NECK = new Color('#4f6a5e'), BAR = new Color('#2e3136'), LIGHT = new Color('#b9bdc4');

function pigeonGeometry() {
  const parts = [];
  const paint = (g, col, wing = 0) => {
    const n = g.attributes.position.count;
    g.setAttribute('color', new Float32BufferAttribute(new Array(n).fill(0).flatMap(() => [col.r, col.g, col.b]), 3));
    g.setAttribute('aWing', new Float32BufferAttribute(new Array(n).fill(wing), 1));
    if (g.attributes.uv) g.deleteAttribute('uv');
    return g.index ? g.toNonIndexed() : g;
  };
  parts.push(paint(new SphereGeometry(0.058, 8, 6).scale(1, 0.9, 2.5).translate(0, 0, -0.01), BODY));
  parts.push(paint(new SphereGeometry(0.04, 7, 5).scale(1, 1.1, 1.2).translate(0, 0.045, 0.12), NECK));
  parts.push(paint(new SphereGeometry(0.03, 7, 5).translate(0, 0.075, 0.165), DARK));
  // the beak, the tail fan
  const tri = (pts, col, wing = 0) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); return paint(g, col, wing); };
  parts.push(tri([[-0.008, 0.07, 0.19], [0.008, 0.07, 0.19], [0, 0.066, 0.215]], new Color('#2a2624')));
  parts.push(tri([[-0.03, 0.01, -0.12], [0.03, 0.01, -0.12], [0.055, 0.0, -0.24], [-0.03, 0.01, -0.12], [0.055, 0.0, -0.24], [-0.055, 0.0, -0.24]], DARK));
  // the wings: each a long tapered blade with a dark bar band; aWing = signed reach (for the beat and the fold)
  for (const s of [-1, 1]) {
    const w = (x, z) => [s * x, 0.02, z];
    const A = w(0.04, 0.06), B = w(0.04, -0.06), C = w(0.2, 0.05), D = w(0.2, -0.07), E = w(0.33, 0.0), F = w(0.3, -0.06);
    const inner = tri(s > 0 ? [A, B, D, A, D, C] : [A, D, B, A, C, D], BODY, s * 0.6);
    const bar = tri(s > 0 ? [C, D, F, C, F, E] : [C, F, D, C, E, F], BAR, s * 1.0);
    // per vertex reach
    for (const g of [inner, bar]) { const p = g.attributes.position, a = g.attributes.aWing; for (let i = 0; i < p.count; i++) a.setX(i, p.getX(i)); }
    parts.push(inner, bar);
  }
  return mergeGeometries(parts);
}

// where birds sit: along the coping of both arcades, on the iwan frame's top, the Saqqakhaneh's cornice
function perches(r, HALF, IW, H, SAQ) {
  const L = [];
  for (let i = 0; i < 46; i++) { let x = (r() * 2 - 1) * (HALF - 2); if (Math.abs(x) < IW + 0.5) x += Math.sign(x || 1) * (IW + 1); L.push([x, 12.1, 0.02 + r() * 0.08, r() < 0.6 ? Math.PI * (r() < 0.5 ? 0.5 : -0.5) : r() * 6.28]); }
  for (let i = 0; i < 12; i++) L.push([(r() * 2 - 1) * (IW - 0.6), H + 0.32, 0.75, r() * 6.28]);
  for (let i = 0; i < 10; i++) { const a = r() * Math.PI * 2; L.push([SAQ.x + Math.cos(a) * (SAQ.R + 0.75), 5.45, SAQ.z + Math.sin(a) * (SAQ.R + 0.75), a + Math.PI / 2]); }
  return L;
}

export function pigeons(scene, { HALF, IW, H, SAQ, center = new Vector3(-10, 30, -16) }) {
  const r = rng(4242);
  const geo = pigeonGeometry();
  const NF = 54, perch = perches(r, HALF, IW, H, SAQ), NP = perch.length, NG = 14, N = NF + NP + NG;
  const aPh = new Float32Array(N), aFl = new Float32Array(N), aFold = new Float32Array(N);
  geo.setAttribute('aPh', new InstancedBufferAttribute(aPh, 1)); geo.setAttribute('aFl', new InstancedBufferAttribute(aFl, 1)); geo.setAttribute('aFold', new InstancedBufferAttribute(aFold, 1));
  const U = { uT: { value: 0 }, uLamp: { value: 0 } };
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWing, aPh, aFl, aFold; uniform float uT; varying float vUnder;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (aWing != 0.0) {
          float reach = abs(transformed.x), s = sign(aWing);
          // the beat: the wing swings about the shoulder, the tip lagging a little
          float ang = aFl * (0.15 + 0.85 * sin(uT * 13.0 + aPh - reach * 3.0)) * 0.95 + (1.0 - aFl) * 0.08;
          transformed.x = s * reach * cos(ang); transformed.y += reach * sin(ang);
          // folded: the wing lies along the back
          transformed.x = mix(s * 0.05, transformed.x, aFold);
          transformed.y = mix(0.045, transformed.y, aFold);
          transformed.z = mix(transformed.z * 0.6 - reach * 0.45, transformed.z, aFold);
        }
        vUnder = clamp(-objectNormal.y, 0.0, 1.0);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying float vUnder;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // by night, the floodlights from below catch their bellies and wings
        totalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(1.0, 0.82, 0.58) * (0.35 + 0.9 * vUnder);
        // by day: the pale underwings and belly lit by the bright marble and the sky's bounce, so from below a
        // circling pigeon reads light grey with whitish wings against the blue, not a black hawk
        totalEmissiveRadiance += (1.0 - uLamp) * (diffuseColor.rgb * vec3(0.62, 0.66, 0.74) * (0.25 + 0.75 * vUnder) + vec3(0.08, 0.085, 0.09) * vUnder);`);
  };
  mat.customProgramCacheKey = () => 'irs-pigeon';
  const mesh = new InstancedMesh(geo, mat, N);
  mesh.frustumCulled = false; mesh.castShadow = true;
  // per-bird plumage: most blue-grey, some darker chequers, a few pale
  const c = new Color();
  for (let i = 0; i < N; i++) {
    const k = r(); c.setRGB(1, 1, 1);
    if (k < 0.12) c.setRGB(0.62, 0.62, 0.66); else if (k < 0.2) c.setRGB(1.35, 1.33, 1.3); else c.setRGB(0.92 + r() * 0.12, 0.92 + r() * 0.12, 0.95 + r() * 0.1);
    mesh.setColorAt(i, c); aPh[i] = r() * 6.28;
  }
  scene.add(mesh);

  // the flyers: each on its own circle round the flock's centre (radius, height, speed and phase of its own)
  const fly = Array.from({ length: NF }, () => ({ R: 9 + r() * 10, y: r() * 10 - 3, w: 0.42 + r() * 0.12, ph: r() * 6.28, bob: r() * 6.28, el: 0.6 + r() * 0.3 }));
  // the ones that come down: each has a spot on the paving and its own 26 s cycle
  const grd = Array.from({ length: NG }, () => ({ x: -20 + r() * 38, z: 4 + r() * 22, off: r(), ry: r() * 6.28, R: 16 + r() * 8, ph: r() * 6.28 }));
  const d = new Object3D(), p = new Vector3(), q = new Vector3(), e = new Euler();
  const place = (i, pos, yaw, pitch, roll, sc = 1) => { d.position.copy(pos); e.set(pitch, yaw, roll, 'YXZ'); d.rotation.copy(e); d.scale.setScalar(sc); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); };
  // perched birds: placed once, their heads bob in update
  perch.forEach(([x, y, z, ry], k) => { const i = NF + k; aFl[i] = 0; aFold[i] = 0; place(i, p.set(x, y, z), ry, 0, 0); });
  const circ = (t, f, out) => {
    const a = f.ph + t * f.w * (f.R > 20 ? 0.8 : 1);
    const cy = center.y + f.y + Math.sin(t * 0.23 + f.bob) * 3;
    out.set(center.x + Math.cos(a) * f.R * 1.25, cy, center.z + Math.sin(a) * f.R * f.el);
    return a;
  };

  return {
    mesh,
    update(t) {
      U.uT.value = t;
      for (let i = 0; i < NF; i++) {
        const f = fly[i], a = circ(t, f, p);
        // heading along the circle (counter-clockwise seen from above), banked into the turn
        const yaw = Math.atan2(-Math.sin(a) * f.R * 1.25, Math.cos(a) * f.R * f.el);
        const glide = Math.sin(t * 0.7 + f.bob * 3) > 0.35 ? 0.15 : 1;
        aFl[i] = glide; aFold[i] = 1;
        place(i, p, yaw, Math.cos(t * 0.23 + f.bob) * 0.15, 0.45);
      }
      for (let k = 0; k < NG; k++) {
        const g = grd[k], i = NF + NP + k, s = ((t / 26 + g.off) % 1 + 1) % 1;
        const top = q; const a = circ(t, { ...g, y: 0, w: 0.45, bob: g.ph, el: 0.8 }, top); void a;
        const ground = p.set(g.x, 0.0, g.z);
        let pos, yaw = g.ry, pitch = 0, fl = 0, fold = 0, sc = 1;
        if (s < 0.12) { // gliding down
          const u = s / 0.12, uu = u * u * (3 - 2 * u); pos = top.clone().lerp(ground, uu); pos.y += Math.sin(u * Math.PI) * 2;
          yaw = Math.atan2(ground.x - top.x, ground.z - top.z); pitch = 0.35; fl = u > 0.85 ? 1 : 0.1; fold = 1;
        } else if (s < 0.7) { // on the paving, walking a little and pecking
          const u = (s - 0.12) / 0.58; pos = ground.clone(); pos.x += Math.sin(u * 5 + g.ph) * 0.4; pos.z += u * 0.8;
          pitch = Math.max(0, Math.sin(t * 5 + g.ph)) > 0.8 ? 0.5 : 0; yaw = g.ry + Math.sin(u * 3) * 0.8;
        } else if (s < 0.8) { // taking off, climbing steeply
          const u = (s - 0.7) / 0.1; pos = ground.clone().lerp(top, u * u); yaw = Math.atan2(top.x - ground.x, top.z - ground.z); pitch = -0.5; fl = 1; fold = 1;
        } else { pos = top.clone(); sc = 0; } // back with the flock (its place there is taken by the circling birds)
        aFl[i] = fl; aFold[i] = fold;
        place(i, pos, yaw, pitch, 0, sc);
      }
      // the sitters: an occasional head bob shows as a small pitch
      for (let k = 0; k < NP; k++) if ((k * 7 + Math.floor(t * 1.5)) % 11 === 0) { const [x, y, z, ry] = perch[k]; place(NF + k, p.set(x, y, z), ry, Math.sin(t * 9 + k) > 0 ? 0.25 : 0, 0); }
      mesh.instanceMatrix.needsUpdate = true; geo.attributes.aFl.needsUpdate = true; geo.attributes.aFold.needsUpdate = true;
    },
    setNight(k) { U.uLamp.value = k; },
  };
}
