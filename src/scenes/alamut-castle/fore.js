// The near ground at the edge of Gazor Khan, where each view stands: a dirt lane with wheel ruts running off between
// the orchards toward the rock, a dry-stone field wall of rounded river stones along it, wild grass in tufts (dry
// straw and green, swaying), thistles, and loose stones along the lane's edges.
import {
  BufferGeometry, Float32BufferAttribute, InstancedMesh, Object3D, Color, MeshStandardMaterial, DoubleSide, IcosahedronGeometry,
  InstancedBufferAttribute, Vector3,
} from 'three';

// a tuft: blades fanned out from one root, each a thin tapered strip bent outward
function tuftGeometry(r, blades = 10) {
  const P = [], C = [], idx = [];
  for (let b = 0; b < blades; b++) {
    const a = r() * 6.28, lean = 0.2 + r() * 0.6, h = 0.3 + r() * 0.5, w = 0.014 + r() * 0.014, base = P.length / 3;
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, x0 = dx * 0.06 * r(), z0 = dz * 0.06 * r();
    const segs = 2;
    for (let k = 0; k <= segs; k++) {
      const t = k / segs, out = lean * t * t * h, y = h * t * (1 - 0.25 * lean * t), ww = w * (1 - t * 0.95);
      P.push(x0 + dx * out - px * ww, y, z0 + dz * out - pz * ww, x0 + dx * out + px * ww, y, z0 + dz * out + pz * ww);
      C.push(t, t);
      if (k < segs) { const q = base + k * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aT', new Float32BufferAttribute(C, 1));
  g.setIndex(idx); g.computeVertexNormals();
  // light the blades as if they faced up, so they do not flicker dark when seen edge-on
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  return g;
}

export function makeFore({ scene, land, r, noise2, fbm, views, inView, stoneMap, stoneNormal }) {
  const R = (a, b) => a + r() * (b - a);
  const uniforms = { uTime: { value: 0 } };
  const o = new Object3D(), col = new Color();
  // the lanes and the walls, given as polylines in each view's ground
  const lanes = views.flatMap((v) => v.lanes || []);
  const laneD = (x, z) => {
    let best = 1e9;
    for (const L of lanes) for (let i = 0; i < L.length - 1; i++) {
      const [ax, az] = L[i], [bx, bz] = L[i + 1], ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)));
      best = Math.min(best, Math.hypot(x - ax - ex * t, z - az - ez * t));
    }
    return best;
  };

  // ------------------------------------------------ the dry-stone walls
  const sg = new IcosahedronGeometry(1, 1), sp = sg.attributes.position, sn = noise2(9101, 32);
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i), k = 0.8 + sn(x * 2 + 5, y * 2 + z * 1.3) * 0.4; sp.setXYZ(i, x * k, y * k, z * k); }
  sg.computeVertexNormals();
  const stoneMat = new MeshStandardMaterial({ map: stoneMap, normalMap: stoneNormal, roughness: 0.95, metalness: 0 });
  const stones = [];
  for (const v of views) for (const W of v.walls || []) {
    for (let i = 0; i < W.length - 1; i++) {
      const [ax, az] = W[i], [bx, bz] = W[i + 1], len = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bz - az, bx - ax);
      for (let course = 0; course < 4; course++) {
        const sz = (course === 3 ? 0.2 : 0.3 - course * 0.03) * R(0.7, 1.35);
        for (let d = R(0, 0.3); d < len; d += sz * R(1.5, 2.1)) {
          if (course === 3 && r() < 0.45) continue;   // the top course half fallen
          if (r() < 0.04 && course > 0) { d += 1.2; continue; }   // a gap where stones have tumbled
          const x = ax + (bx - ax) * d / len + R(-0.08, 0.08), z = az + (bz - az) * d / len + R(-0.08, 0.08), y = land.heightAt(x, z);
          if (!inView(x, y + 0.5, z, 0.1)) continue;
          stones.push({ x, y: y + 0.1 + course * 0.25 + R(-0.06, 0.06), z, s: [sz * R(0.8, 1.6), sz * R(0.45, 0.9), sz * R(0.7, 1.2)], ry: ang + R(-0.6, 0.6), c: R(0.6, 1.2), tone: r() });
        }
      }
    }
  }
  // loose stones along the lanes' edges and in the grass
  for (const v of views) for (let k = 0; k < 500; k++) {
    const a = R(-0.9, 0.9), dd = R(3, 40), x = v.pos.x + Math.sin(v.yaw + a) * dd, z = v.pos.z - Math.cos(v.yaw + a) * dd;
    if (laneD(x, z) > 3.5 && r() < 0.6) continue;
    const y = land.heightAt(x, z), s = Math.pow(r(), 2.5) * 0.35 + 0.04;
    if (!inView(x, y, z, 0.05)) continue;
    stones.push({ x, y: y - s * 0.3, z, s: [s * R(0.9, 1.4), s * R(0.5, 0.9), s * R(0.9, 1.3)], ry: R(0, 6.28), c: R(0.75, 1.15), tone: r() });
  }
  const sm = new InstancedMesh(sg, stoneMat, stones.length);
  const tones = [[0.4, 0.35, 0.32], [0.34, 0.32, 0.31], [0.46, 0.4, 0.34], [0.3, 0.26, 0.25], [0.5, 0.43, 0.39], [0.38, 0.36, 0.3]];
  stones.forEach((S, i) => {
    o.position.set(S.x, S.y, S.z); o.scale.set(...S.s); o.rotation.set(R(-0.2, 0.2), S.ry, R(-0.2, 0.2)); o.updateMatrix(); sm.setMatrixAt(i, o.matrix);
    const t = tones[Math.floor(S.tone * tones.length)]; sm.setColorAt(i, col.setRGB(t[0] * S.c, t[1] * S.c, t[2] * S.c));
  });
  scene.add(sm);

  // ------------------------------------------------ the wild grass
  const tg = tuftGeometry(r), tufts = [];
  const gn = noise2(9102, 64);
  for (const v of views) for (let k = 0; k < (v.grass || 6000); k++) {
    const a = R(-0.75, 0.75), dd = 2.5 + Math.pow(r(), 1.8) * 45, x = v.pos.x + Math.sin(v.yaw + a) * dd, z = v.pos.z - Math.cos(v.yaw + a) * dd;
    const ld = laneD(x, z);
    if (ld < 1.6 || (ld < 2.6 && r() < 0.6)) continue;   // the lane is bare, its middle strip has a few tufts
    const pat = fbm(gn, x * 0.08, z * 0.08, 2);
    if (r() > 0.35 + pat) continue;
    const y = land.heightAt(x, z);
    if (!inView(x, y + 0.3, z, 0.05)) continue;
    const dry = Math.min(1, Math.max(0, (fbm(gn, x * 0.03 + 9, z * 0.03, 2) - 0.25) * 2.5)) * R(0.6, 1);
    const h = R(0.5, 1.1) * (0.6 + pat * 0.6);
    tufts.push({ x, y: y - 0.05, z, h, w: R(0.8, 1.4), ry: R(0, 6.28), dry, k: R(0.8, 1.15) });
  }
  const grassMat = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.9, metalness: 0 });
  grassMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute float aT; varying float vT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vT = aT;
        vec3 wp0 = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float sway = sin(uTime * 1.6 + wp0.x * 0.35 + wp0.z * 0.2) * 0.6 + sin(uTime * 3.7 + wp0.x * 1.3) * 0.25;
        transformed.x += sway * aT * aT * 0.12; transformed.z += sway * aT * aT * 0.05;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.55 + 0.6 * vT;');
  };
  const gm = new InstancedMesh(tg, grassMat, tufts.length);
  const dryC = new Color('#b8a670'), dryC2 = new Color('#9c8a58'), greenC = new Color('#6f7a3a'), tmp = new Color();
  tufts.forEach((T, i) => {
    o.position.set(T.x, T.y, T.z); o.rotation.set(0, T.ry, 0); o.scale.set(T.w, T.h, T.w); o.updateMatrix(); gm.setMatrixAt(i, o.matrix);
    tmp.copy(greenC).lerp(r() < 0.5 ? dryC : dryC2, T.dry).multiplyScalar(T.k); gm.setColorAt(i, tmp);
  });
  gm.frustumCulled = false; scene.add(gm);

  return { laneD, uniforms, stoneMat, grassMat, counts: { stones: stones.length, tufts: tufts.length } };
}
