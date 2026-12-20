// The white marble statue of the poet in its lily pond beside the main walk: the seated figure carved as one surface
// (./carve.js, meshed from a signed-distance field), on its rough-pitched marble slab, on a low plinth of dark speckled
// granite standing in the water, the pond's coping just behind it. About 1.6 x life: 2.3 m from the slab to the
// turban's top. By night a small floodlight in the water in front lights it from below and to one side.
import { Vector3, BoxGeometry, Mesh, Group, MeshStandardMaterial, Float32BufferAttribute, BufferGeometry, BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { carve } from './carve.js';

export const K = 1.6;   // scale over life size
// the coarse carving's workers start as soon as this module loads, before the scene's own (main-thread) build, which
// would otherwise hold up the workers' start for a second
let EARLY = typeof window !== 'undefined' && !/[?&]still/.test(location.search) ? carve(false, true) : null;

// a rough block: a box subdivided and pushed in and out by noise, edges knocked off, the bottom left flat
function rough(x0, x1, y0, y1, z0, z1, amp, seed, seg = 6) {
  const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0, seg * 3, Math.max(2, seg), seg * 3); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const p = g.attributes.position, r = rng(seed), ph = [r() * 9, r() * 9, r() * 9];
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - cx, y = p.getY(i) - cy, z = p.getZ(i) - cz;
    const side = Math.max(Math.abs(x) / hx, Math.abs(z) / hz) > 0.999, top = y > (y1 - y0) / 2 - 1e-4;
    const n = Math.sin(x * 31 + ph[0]) * Math.sin(y * 37 + ph[1]) * Math.sin(z * 29 + ph[2]) + 0.6 * Math.sin(x * 71 + z * 63 + y * 41 + ph[1]);
    // the pitched faces bulge and pit; the top is dressed flat; the upper edge is knocked back a little
    const k = side && y > -(y1 - y0) / 2 + 1e-4 ? amp * n : 0, edge = side && top ? -amp * 1.2 : 0;
    const len = Math.hypot(x / hx, z / hz) || 1;
    p.setXYZ(i, cx + x * (1 + (k + edge) / Math.max(hx, hz) / len), cy + y + (top ? 0.004 * n : 0), cz + z * (1 + (k + edge) / Math.max(hx, hz) / len));
  }
  g.deleteAttribute('uv'); g.computeVertexNormals();
  const ng = g.toNonIndexed(), c = new Float32Array(ng.attributes.position.count * 3).fill(0.96);
  ng.setAttribute('color', new Float32BufferAttribute(c, 3)); return ng;
}

// weathering in world space (grey in the hollows and streaks, darker toward the base), and by night the small
// floodlight in the water in front of the statue, brightest low, on faces turned to it
function patch(m, U, key, lampPos, base, granite = false) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, tNoise: { value: U.noise }, uSL: { value: lampPos } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWs; varying vec3 vNs;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWs = (modelMatrix * vec4(transformed, 1.0)).xyz; vNs = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform sampler2D tNoise; uniform vec3 uSL; varying vec3 vWs; varying vec3 vNs;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec4 nz = texture2D(tNoise, vec2(vWs.x + vWs.z, vWs.y) * 0.35);
          vec4 st = texture2D(tNoise, vec2((vWs.x - vWs.z) * 0.6, vWs.y * 0.3));
          ${granite ? `
          // dark grey granite: black and white grains, a faint warm cast, polished but dusty
          vec4 g1 = texture2D(tNoise, vec2(vWs.x + vWs.z * 0.7, vWs.y + vWs.z * 0.3) * 9.0);
          vec4 g2 = texture2D(tNoise, vec2(vWs.x * 0.8 - vWs.z, vWs.y * 1.1) * 23.0);
          float gr = 0.78 + 0.5 * (g1.r - 0.5) + 0.6 * (g2.g - 0.5);
          gr += smoothstep(0.72, 0.8, g2.b) * 0.5 - smoothstep(0.7, 0.78, g1.a) * 0.4;
          diffuseColor.rgb *= clamp(gr, 0.35, 1.5);
          ` : `
          // marble: grey settles in the hollows of the carving (the vertex colour) and in soft streaks down the faces
          float cav = 1.0 - vColor.r;
          float grey = smoothstep(0.5, 0.78, st.b) * 0.1 + smoothstep(0.55, 0.8, nz.g) * 0.05 + cav * 0.35;
          diffuseColor.rgb *= 1.0 - grey * vec3(0.95, 0.95, 0.9);
          diffuseColor.rgb *= 0.96 + 0.05 * nz.a;
          // top faces collect a little dust
          diffuseColor.rgb *= 1.0 - 0.05 * smoothstep(0.6, 0.95, vNs.y);
          `}
          diffuseColor.rgb *= mix(0.78, 1.0, smoothstep(${base.toFixed(2)}, ${(base + 0.6).toFixed(2)}, vWs.y));
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec3 Ls = uSL - vWs; float dl = length(Ls); Ls /= dl;
          float lam = max(dot(vNs, Ls), 0.0);
          float fall = 1.0 / (1.0 + 0.02 * dl * dl);
          // the main lamp, and the spill of the pond's other floods that leaves no face of the white stone quite dark (c6)
          float wrap = max(dot(vNs, normalize(vec3(0.0, 0.35, 0.0) + Ls)) * 0.5 + 0.5, 0.0);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.92, 0.8) * uLamp * (3.6 * pow(lam, 1.1) * fall + 0.16 * wrap + 0.06);
        }`);
  };
  m.customProgramCacheKey = () => 'tf-statue-' + key;
}

// at (x, z) in the pond whose water is at wy, turned by yaw (0 faces +z)
export function statue(U, { x, z, wy, yaw, still = false }) {
  const group = new Group();
  const top = 0.36;   // the granite's top above the water
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const fwd = (a, b) => new Vector3(x + c * a + s * b, 0, z - s * a + c * b);   // (side, forward) in the statue's frame
  const lp = fwd(-0.9, 2.6); const lampPos = new Vector3(lp.x, wy + 0.25, lp.z);
  // the granite plinth: a plain block with a small chamfer, from under the water
  const bx = (w, d, y0, y1) => { const g = new BoxGeometry(w, y1 - y0, d); g.translate(0, (y0 + y1) / 2, 0); g.deleteAttribute('uv'); return g.toNonIndexed(); };
  const pg = mergeGeometries([bx(1.62, 2.1, wy - 0.5, wy + top - 0.02), bx(1.59, 2.07, wy + top - 0.02, wy + top)]);
  {
    // the waterline: darker and greenish up to ~8 cm over the water
    const p = pg.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const h = p.getY(i) - wy; const k = h < 0.02 ? 0.5 : h < 0.1 ? 0.6 + (h - 0.02) / 0.08 * 0.4 : 1; col[i * 3] = k * 0.96; col[i * 3 + 1] = k; col[i * 3 + 2] = k * 0.93; }
    pg.setAttribute('color', new Float32BufferAttribute(col, 3));
  }
  const pedMat = new MeshStandardMaterial({ color: 0x8a8985, roughness: 0.42, metalness: 0, vertexColors: true });
  patch(pedMat, U, 'granite', lampPos, wy, true);
  const pm = new Mesh(pg, pedMat); pm.castShadow = pm.receiveShadow = true;
  pm.position.set(x, 0, z); pm.rotation.y = yaw; group.add(pm);

  // the marble: the rough-pitched slab and the figure on it
  const y0 = wy + top;
  const slab = rough(-0.4 * K, 0.42 * K, 0, 0.1 * K, -0.45 * K, 0.7 * K, 0.025, 77, 6);
  slab.translate(0, -0.1 * K, 0);
  const marble = new MeshStandardMaterial({ color: 0xf1eee7, roughness: 0.42, metalness: 0, vertexColors: true });
  patch(marble, U, 'marble', lampPos, y0);
  const sm = new Mesh(slab, marble); sm.castShadow = sm.receiveShadow = true;
  sm.position.set(x, y0 + 0.1 * K, z); sm.rotation.y = yaw; group.add(sm);

  // the figure is carved in workers while the page fades in: first a quick coarse carving (there within the first few
  // frames), then the fine one replaces it (or at once, fine, for a still)
  const build = (parts) => {
    const g = new BufferGeometry();
    for (const k of ['pos', 'nor', 'col']) {
      const out = new Float32Array(parts.reduce((s, q) => s + q[k].length, 0)); let o = 0;
      for (const q of parts) { out.set(q[k], o); o += q[k].length; }
      g.setAttribute(k === 'pos' ? 'position' : k === 'nor' ? 'normal' : 'color', new BufferAttribute(out, 3));
    }
    const I = new Uint32Array(parts.reduce((s, q) => s + q.idx.length, 0)); let o = 0, n = 0;
    for (const q of parts) { for (let i = 0; i < q.idx.length; i++) I[o++] = q.idx[i] + n; n += q.pos.length / 3; }
    g.setIndex(new BufferAttribute(I, 1)); g.scale(K, K, K);
    const m = new Mesh(g, marble); m.castShadow = m.receiveShadow = true;
    m.position.set(x, y0 + 0.1 * K, z); m.rotation.y = yaw; return m;
  };
  let quick = still ? null : (EARLY || carve(false, true)), fine = null, qm = null, fm = null; EARLY = null;
  const step = (ms = 6) => {
    if (fm) return true;
    if (quick && !qm && quick.step(ms)) { qm = build(quick.parts); group.add(qm); quick = null; }
    if (!fine && (still || qm)) fine = carve(!!still);
    if (!fine || !fine.step(ms)) return false;
    fm = build(fine.parts); group.add(fm);
    // the coarse carving stays as the figure's stand-in in the pond's soft mirror (the fine one is ~6x the triangles)
    if (qm) { qm.visible = false; qm.castShadow = false; mirror.fine = fm; mirror.coarse = qm; }
    return true;
  };
  const mirror = { fine: null, coarse: null };
  return { group, mirror, lampPos, height: y0 + 0.1 * K + 1.44 * K, step };
}
