// The dry steppe grass of the citadel: soft wild barley and brome gone to seed, straw to ochre, with a few green weeds and
// small yellow flowers. Thick just inside the citadel wall, in front of the classic viewpoint; over the rest of the
// site thin tufts in tiles that show only when one is near (about 1.3 million triangles in the opening view).
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Group, Object3D, Color, DoubleSide, MeshLambertMaterial, MathUtils, Sphere, Vector3 } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { EYE } from './plan.js';
import { heightAt, wallS, siteFree } from './land.js';
import { shared } from './shared.js';
import { inCells } from '../../lib/cells.js';

export const meta = {
  id: 'soltaniyeh/grass', name: { fa: 'علف خشک دشت', en: 'Dry steppe grass' }, kind: 'plant', place: 'soltaniyeh', made: 'code',
  size: { w: 360, d: 432, h: 1.6 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 6400000 },
};
const ss = MathUtils.smoothstep;
const WIND = `uniform float uTime;
  vec2 windAt(vec3 p) { float g = sin(p.x * 0.31 + uTime * 1.3) * 0.5 + sin(p.z * 0.27 - uTime * 0.9 + p.x * 0.09) * 0.35 + sin((p.x + p.z) * 0.83 + uTime * 2.7) * 0.15; return vec2(0.8, 0.35) * (0.35 + 0.65 * g); }`;

// a tuft: fine bending stems, each with a soft bristly head (a narrow spindle and a few awns), leaf blades at its foot
function tuft(seed, stems, segs, leaves, awns) {
  const r = rng(seed), pos = [], nor = [], aT = [], idx = [];
  const blade = (ox, oz, yaw, h, w, lean, n, head) => {
    const cx = Math.cos(yaw), sx = Math.sin(yaw), base = pos.length / 3, at = (t) => [ox + sx * lean * h * t * t, h * t - lean * h * t * t * 0.3, oz + cx * lean * h * t * t];
    for (let i = 0; i <= n; i++) { const t = i / n, q = at(t), ww = head && t > 0.74 ? w * 1.7 * Math.sin(Math.min(1, (t - 0.74) / 0.26) * Math.PI * 0.9 + 0.25) : w * (1 - 0.55 * t); for (const s of [-1, 1]) { pos.push(q[0] + cx * s * ww, q[1], q[2] - sx * s * ww); nor.push(sx * 0.35, 0.87, cx * 0.35); aT.push(head && t > 0.74 ? 1.15 : t); } }
    for (let i = 0; i < n; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    if (head) for (let q = 0; q < awns; q++) { const p = at(0.78 + 0.2 * q / awns), k = pos.length / 3, ya = yaw + (r() - 0.5) * 2.6, L = 0.05 + r() * 0.05; pos.push(p[0], p[1], p[2], p[0] + 0.0022, p[1] + 0.006, p[2], p[0] + Math.sin(ya) * L * 0.6, p[1] + L * 0.8, p[2] + Math.cos(ya) * L * 0.6); for (let j = 0; j < 3; j++) { nor.push(sx * 0.3, 0.9, cx * 0.3); aT.push(1.15); } idx.push(k, k + 1, k + 2); }
  };
  for (let b = 0; b < stems; b++) { const a = r() * 6.283, q = Math.sqrt(r()) * 0.2; blade(Math.cos(a) * q, Math.sin(a) * q, r() * 6.283, 0.45 + r() * 0.55, 0.0019 + r() * 0.0011, 0.1 + r() * 0.5, segs, true); }
  for (let b = 0; b < leaves; b++) blade((r() - 0.5) * 0.3, (r() - 0.5) * 0.3, r() * 6.283, 0.16 + r() * 0.3, 0.003 + r() * 0.0025, 0.5 + r() * 0.8, 3, false);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('aT', new Float32BufferAttribute(aT, 1)); g.setIndex(idx); return g;
}
function material(U) {
  const m = new MeshLambertMaterial({ side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uTime: U.uTime });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${WIND}\nattribute float aT; varying float vT; varying float vR;`)
      .replace('#include <project_vertex>', `vT = aT; vec4 wpos = modelMatrix * instanceMatrix * vec4(transformed, 1.0); vec3 root = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vR = fract(sin(dot(root.xz + position.xz * 3.0, vec2(12.9898, 78.233))) * 43758.5453);
        float k = min(aT, 1.0); k = k * k * length(instanceMatrix[1].xyz); vec2 wd = windAt(root + transformed * 2.0); wpos.xz += wd * k * 0.17; wpos.y -= dot(wd, wd) * k * 0.04;
        // never thinner than about a pixel, so far stems do not sparkle
        vec4 mvPosition = viewMatrix * wpos; gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT; varying float vR;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= mix(0.42, 1.04, smoothstep(0.0, 0.75, vT)) * (0.86 + 0.28 * vR);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.10, 1.02, 0.86) + 0.03, step(1.05, vT));`);
  };
  return m;
}
const GOLD = ['#d3a963', '#c99a55', '#dcb877', '#b98a4a', '#d0ab6a', '#e2c589', '#c4884a'].map((h) => new Color(h)), GREEN = ['#7c8442', '#6c7a3a', '#8a8f4c'].map((h) => new Color(h));

export function build(ctx) {
  const S = shared(ctx), U = S.U, m = material(U), G = new Group(); G.name = meta.id;
  const nD = noise2(734, 16), nG = noise2(733, 32), o = new Object3D(), c = new Color(), small = ctx.renderer?.domElement && Math.min(innerWidth, innerHeight) < 600;
  const put = (mesh, n, x, z, s, wide, r) => {
    const dens = fbm(nD, x / 9 + 2, z / 9 + 2, 3);
    o.position.set(x, heightAt(x, z) - 0.03, z); o.rotation.set((r() - 0.5) * 0.3, r() * 6.283, (r() - 0.5) * 0.3); o.scale.set(s * wide, s * (0.8 + r() * 0.5), s * wide); o.updateMatrix(); mesh.setMatrixAt(n, o.matrix);
    c.copy(GOLD[Math.floor(r() * 7)]); const gr = MathUtils.clamp((fbm(nG, x / 26 + 5, z / 26 + 5, 3) - 0.53) * 4, 0, 1);
    if (r() < gr * 0.55) c.lerp(GREEN[Math.floor(r() * 3)], 0.35 + r() * 0.5); c.multiplyScalar(0.8 + r() * 0.3 + (dens - 0.5) * 0.2); mesh.setColorAt(n, c);
  };
  // ---- the thick stand inside the wall, a fan in front of the viewpoint
  const fan = (geo, count, r0, r1, az, seed, scale) => {
    const mesh = new InstancedMesh(geo, m, count), r = rng(seed); let n = 0, guard = 0;
    while (n < count && guard++ < count * 12) {
      const q = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * r()), a = (r() - 0.5) * 2 * az * Math.min(1, 0.5 + 9 / q), x = EYE[0] + Math.sin(a) * q, z = EYE[2] - Math.cos(a) * q, s0 = -wallS(x, z);
      if (s0 < 0.55 || !siteFree(x, z, 0.3)) continue;
      const dens = fbm(nD, x / 9 + 2, z / 9 + 2, 3); if (r() > 0.3 + dens * 1.25) continue;
      const edge = ss(s0, 0.3, 5);
      put(mesh, n++, x, z, scale * (0.7 + r() * 0.6) * (0.7 + dens * 0.6) * MathUtils.lerp(0.42, 1, edge), 1 + Math.max(0, q - 26) / 40, r);
    }
    mesh.count = n; G.add(inCells(mesh, { cells: 48, pad: 0.5 }));
  };
  const k = small ? 0.65 : 1;
  fan(tuft(17, 16, 4, 4, 2), Math.round(5000 * k), 12.6, 27, 0.42, 93, 0.44);
  fan(tuft(18, 13, 3, 0, 0), Math.round(5400 * k), 26, 58, 0.3, 94, 0.55);
  // ---- the site: thin tufts in 36 m tiles
  const T = 36, lite = tuft(19, 9, 3, 3, 0), tiles = [];
  for (let tx = -5; tx < 5; tx++) for (let tz = -3; tz < 9; tz++) {
    const x0 = tx * T, z0 = tz * T, r = rng(9000 + tx * 57 + tz * 131), pts = [];
    for (let i = 0; i < 900; i++) { const x = x0 + r() * T, z = z0 + r() * T; if (Math.hypot(x, z) < 36 || !siteFree(x, z, 0.5) || Math.abs(wallS(x, z)) < 0.8) continue; if (r() < fbm(nD, x / 13 + 7, z / 13 + 7, 3) * 1.5 - 0.12) pts.push([x, z]); }
    if (!pts.length) continue;
    const mesh = new InstancedMesh(lite, m, pts.length); pts.forEach(([x, z], n) => put(mesh, n, x, z, 0.5 + r() * 0.45, 1.35, r));
    mesh.boundingSphere = new Sphere(new Vector3(x0 + T / 2, 0.5, z0 + T / 2), T * 0.75); mesh.userData.c = [x0 + T / 2, z0 + T / 2]; mesh.visible = false; tiles.push(mesh); G.add(mesh);
  }
  // ---- small yellow flowers among it, few
  { const g = new BufferGeometry(), pos = [], nor = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = (i + 1) / 6 * 6.283; pos.push(0, 0.012, 0, Math.cos(b) * 0.016, 0, Math.sin(b) * 0.016, Math.cos(a) * 0.016, 0, Math.sin(a) * 0.016); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
    const fm = new MeshLambertMaterial({ color: 0xe8b51c, side: DoubleSide }); fm.onBeforeCompile = (sh) => { sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${WIND}`).replace('#include <project_vertex>', 'vec4 wpos = modelMatrix * instanceMatrix * vec4(transformed, 1.0); wpos.xz += windAt((modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz) * 0.09; vec4 mvPosition = viewMatrix * wpos; gl_Position = projectionMatrix * mvPosition;'); };
    const N = 280, mesh = new InstancedMesh(g, fm, N), r = rng(57), nP = noise2(58, 16); let n = 0, guard = 0;
    while (n < N && guard++ < 20000) { const q = 14 + r() * 30, a = (r() - 0.5) * 0.7, x = Math.sin(a) * q, z = EYE[2] - Math.cos(a) * q; if (-wallS(x, z) < 1.5 || !siteFree(x, z, 0.5) || fbm(nP, x / 4 + 1, z / 4 + 1, 3) < 0.54 + r() * 0.12) continue; const s = 0.3 + r() * 0.45; o.position.set(x, heightAt(x, z) + 0.16 + r() * 0.24, z); o.rotation.set(0.9 + (r() - 0.5) * 0.9, r() * 6.283, 0); o.scale.setScalar(s); o.updateMatrix(); mesh.setMatrixAt(n++, o.matrix); }
    mesh.count = n; mesh.frustumCulled = false; G.add(mesh); }
  G.userData.update = (t, dt, cam) => { if (!cam) return; for (const q of tiles) q.visible = Math.hypot(cam.position.x - q.userData.c[0], cam.position.z - q.userData.c[1]) < 88 && cam.fov > 20; };
  return G;
}
