// What a walker has at the feet anywhere on the ruin field: short turf in ragged patches, dry stalks, leafy weeds with yellow, white and red flowers, and
// stones of the fallen town, thick on the mounds (b053, b085, b089, f268, f274). It goes with the visitor: squares of 6 m round the eye, each always
// planted the same way, so that nothing changes when one comes back. Shrinks away towards the edge of its reach. Not drawn in the set view.
import { BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, Matrix4, MeshStandardMaterial, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WIND, rockGeo } from '../landscape.js';
import { fbm, groundY } from '../site.js';
import { mulberry } from '../palace/plan.js';

export const meta = {
  id: 'bishapur/meadow', name: { fa: 'علف، گل و سنگ‌های دشت زیر پا', en: 'Grass, flowers and stones underfoot' }, kind: 'plant', place: 'bishapur', made: 'code',
  size: { w: 62, d: 62, h: 0.7 }, sources: ['b053', 'b085', 'b089', 'f268', 'f274'], budget: { tris: 900000 },
};
const CELL = 6, REACH = 31;
// blades: n of them, h high, l how far they lean out, w wide, R the tuft's own radius
// (thin: each blade a single triangle)
function tuft(r, n, h0, h1, lean, w0, R, thin = false) {
  const P = [], T = [], N = []; for (let b = 0; b < n; b++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * R, x = Math.cos(a) * d, z = Math.sin(a) * d, h = h0 + Math.pow(r(), 1.6) * (h1 - h0), l = h * lean * (0.4 + r()), w = w0 * (0.6 + 0.8 * r()), e = a + (r() - 0.5) * 1.8, ca = -Math.sin(e) * w, sa = Math.cos(e) * w, mx = x + Math.cos(e) * l * 0.4, mz = z + Math.sin(e) * l * 0.4, tx = x + Math.cos(e) * l, tz = z + Math.sin(e) * l, my = h * 0.62;
    if (thin) { P.push(x - ca, 0, z - sa, x + ca, 0, z + sa, tx, h * 0.96, tz); T.push(0, 0, 1); const nx = Math.cos(e) * 0.35, nz = Math.sin(e) * 0.35; for (let i = 0; i < 3; i++) N.push(nx, 0.93, nz); continue; }
    P.push(x - ca, 0, z - sa, x + ca, 0, z + sa, mx + ca * 0.8, my, mz + sa * 0.8, x - ca, 0, z - sa, mx + ca * 0.8, my, mz + sa * 0.8, mx - ca * 0.8, my, mz - sa * 0.8, mx - ca * 0.8, my, mz - sa * 0.8, mx + ca * 0.8, my, mz + sa * 0.8, tx, h * 0.96, tz); T.push(0, 0, 0.6, 0, 0.6, 0.6, 0.6, 0.6, 1);
    const nx = Math.cos(e) * 0.35, nz = Math.sin(e) * 0.35; for (let i = 0; i < 9; i++) N.push(nx, 0.93, nz);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('aT', new Float32BufferAttribute(T, 1)); return g;
}
// a leafy herb: small leaves all over a low cushion
function herb(r, n) {
  const P = [], T = [], N = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.2, y = (0.035 + 0.17 * (1 - (d / 0.21) ** 2)) * (0.45 + 0.55 * r()), x = Math.cos(a) * d, z = Math.sin(a) * d, t = r() * 6.283, l = 0.018 + r() * 0.026, w = l * 0.32, u = [Math.cos(t), (r() - 0.35) * 0.9, Math.sin(t)], v = [-Math.sin(t), (r() - 0.5) * 0.5, Math.cos(t)]; const pt = (p, q) => P.push(x + u[0] * p + v[0] * q, y + u[1] * p, z + u[2] * p + v[2] * q); pt(-l, 0); pt(0, w); pt(l, 0); pt(-l, 0); pt(l, 0); pt(0, -w); const k = 0.35 + y / 0.2 * 0.65; for (let j = 0; j < 6; j++) { T.push(k); N.push(x * 2.2, 0.85, z * 2.2); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('aT', new Float32BufferAttribute(T, 1)); return g;
}
// a flowering weed's heads, over the leaves
function heads(r, n) { const L = []; for (let i = 0; i < n; i++) { const g = new IcosahedronGeometry(0.009 + r() * 0.007, 0), a = r() * 6.283, d = Math.sqrt(r()) * 0.17; g.scale(1.25, 0.55, 1.25); g.translate(Math.cos(a) * d, 0.15 + r() * 0.13, Math.sin(a) * d); g.deleteAttribute('uv'); g.setAttribute('aT', new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); L.push(g); } return mergeGeometries(L); }
function grassMat(plain) {
  const m = new MeshStandardMaterial({ roughness: 0.9, side: plain ? 0 : 2 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uWind;${plain ? '' : ' attribute float aT; varying float vT;'}`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 rW = instanceMatrix[3].xyz; float far1 = smoothstep(${REACH - 2}.0, ${REACH - 15}.0, distance(rW.xz, cameraPosition.xz) + 5.0 * fract(sin(rW.x * 12.9 + rW.z * 78.2) * 43758.5)); transformed *= far1;
      ${plain ? '' : 'vT = aT; float sw = (sin(uWind * 2.1 + rW.x * 0.6 + rW.z * 0.4) * 0.6 + sin(uWind * 3.7 + rW.z) * 0.4) * 0.045 * aT; transformed.x += sw; transformed.z += sw * 0.5;'}`);
    if (!plain) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.42 + 0.7 * vT;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  m.customProgramCacheKey = () => 'bsp-meadow' + plain; return m;
}
// free(x, z): how well things grow there, 0 where the ground is built on, trodden or planted by another part; y(x, z): the ground as it is drawn
// far: ../far/index.js, which draws the squares in sight, the farther ones with fewer blades; K's copies are kept here, square by square
export function build({ free = () => 1, y = groundY, far } = {}) {
  const r = mulberry(771), G = new Group(), o = new Object3D(), c = new Color(), zero = new Matrix4().makeScale(0, 0, 0), blades = grassMat(false), stone = grassMat(true); G.name = 'meadow';
  // per square: how many at most, the shape
  const K = [['turf', 190, tuft(r, 44, 0.04, 0.17, 1.0, 0.0042, 0.36, true), blades], ['stalks', 22, tuft(r, 22, 0.16, 0.5, 0.42, 0.0021, 0.12), blades], ['weeds', 20, herb(r, 130), blades], ['flowers', 12, heads(r, 9), blades], ['stones', 24, rockGeo(r, 1), stone], ['pebbles', 30, rockGeo(r, 0), stone]];
  const R = Math.ceil(REACH / CELL), max = (2 * R + 1) ** 2, slots = [], where = new Map(), M = K.map(([name, n, g, m]) => {
    const im = new InstancedMesh(g, m, 1); im.name = 'meadow-' + name; im.setMatrixAt(0, zero); im.setColorAt(0, c); im.instanceMatrix.setUsage(DynamicDrawUsage); im.frustumCulled = false; im.receiveShadow = true; im.userData.noCollide = im.userData.whole = true; G.add(im);
    return far.add({ like: im, mats: new Float32Array(n * max * 16), cols: new Float32Array(n * max * 3), cells: Array.from({ length: max }, (_, i) => ({ a: i * n, n: 0, x: 0, y: 0, z: 0, r: CELL * 0.75 + 0.6, s: name === 'stones' ? 0.2 : name === 'pebbles' ? 0.045 : 1.3 })) });
  }); for (let i = max - 1; i >= 0; i--) slots.push(i);
  const plant = (slot, ci, cj) => {
    const q = mulberry(((ci + 4000) * 8009 + cj + 4000) >>> 0), n = K.map(() => 0), put = (k, x, z, s, sy, tilt, col, up = 0) => { const i = slot * K[k][1] + n[k]; if (n[k] >= K[k][1]) return; n[k]++; o.position.set(x, y(x, z) + up, z); o.rotation.set((q() - 0.5) * tilt, q() * 6.283, (q() - 0.5) * tilt); o.scale.set(s, sy, s); o.updateMatrix(); o.matrix.toArray(M[k].mats, i * 16); c.setRGB(...col).toArray(M[k].cols, i * 3); };
    const place = () => [(ci + q()) * CELL, (cj + q()) * CELL], b = () => 0.72 + q() * 0.55, tone = (a, k) => a.map((v) => v * k);
    const cx = (ci + 0.5) * CELL, cz = (cj + 0.5) * CELL; let any = 0; for (const [dx, dz] of [[0, 0], [2, 2], [-2, 2], [2, -2], [-2, -2]]) any = Math.max(any, free(cx + dx, cz + dz)); 
    if (any > 0) {
      for (let i = 0; i < 250; i++) { const [x, z] = place(), g = free(x, z), wet = fbm(x * 0.05 + 9, z * 0.05, 3); if (g <= 0 || fbm(x * 0.34, z * 0.34, 3) + g * 0.12 < 0.34 + q() * 0.26) continue; const s = 0.8 + q() * 0.8, dry = q() < 0.72 - wet * 0.7 ? 1 : 0; put(0, x, z, s, s * (0.7 + q() * 0.7), 0.3, tone(dry ? [0.62, 0.52, 0.27] : [0.235, 0.32, 0.09], b()), -0.015); }
      for (let i = 0; i < 34; i++) { const [x, z] = place(), g = free(x, z); if (g <= 0 || fbm(x * 0.17 + 5, z * 0.17, 3) < 0.36 + q() * 0.2) continue; const s = 0.7 + q() * 0.8; put(1, x, z, s, s * (0.7 + q() * 0.6), 0.25, tone(q() < 0.7 ? [0.82, 0.68, 0.36] : [0.36, 0.43, 0.15], b()), -0.02); }
      for (let i = 0; i < 38; i++) { const [x, z] = place(), g = free(x, z), f = fbm(x * 0.11 + 31, z * 0.11, 2); if (g <= 0 || f < 0.36 + q() * 0.22) continue; const s = 0.6 + q() * q() * 1.7, sy = s * (0.6 + q() * 0.6), a = n[2]; put(2, x, z, s, sy, 0.3, tone(q() < 0.75 ? [0.2, 0.3, 0.085] : [0.33, 0.37, 0.15], b()), -0.01); if (n[2] > a && q() < 0.6) { const h = q(); put(3, x, z, s, sy, 0, h < 0.7 ? [0.92, 0.72, 0.09] : h < 0.88 ? [0.85, 0.85, 0.78] : [0.75, 0.06, 0.03]); } }
      for (let i = 0; i < 80; i++) { const [x, z] = place(), g = free(x, z), f = fbm(x * 0.075 + 2, z * 0.075, 3) + (fbm(x * 0.4, z * 0.4 + 8, 2) - 0.5) * 0.4; if (g <= 0 || f < 0.40 + q() * 0.18) continue; const k = i < 32 ? 4 : 5, s = k === 4 ? 0.05 + Math.pow(q(), 3) * 0.24 : 0.018 + q() * 0.035; put(k, x, z, s, s * (0.75 + q() * 0.4), 0.7, tone([0.86, 0.72, 0.53], 0.62 + q() * 0.5), s * 0.08); }
    }
    for (const [k, v] of M.entries()) { const e = v.cells[slot]; e.n = n[k]; e.x = cx; e.y = y(cx, cz); e.z = cz; v.changed(slot); }
  };
  let todo = [], ai = NaN, aj = NaN;
  G.userData = {
    get busy() { return todo.length > 0; },
    near(cam, ms = 3) {
      const p = cam.position, i0 = Math.floor(p.x / CELL), j0 = Math.floor(p.z / CELL);
      if (i0 !== ai || j0 !== aj) {
        ai = i0; aj = j0; for (const [k, s] of where) { const [i, j] = k.split(',').map(Number); if (Math.abs(i - i0) > R || Math.abs(j - j0) > R) { where.delete(k); slots.push(s); for (const v of M) { v.cells[s].n = 0; v.changed(s); } } }
        todo = []; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) if (Math.hypot(i, j) * CELL < REACH + 3 && !where.has((i0 + i) + ',' + (j0 + j))) todo.push([i0 + i, j0 + j, i * i + j * j]); todo.sort((a, b) => b[2] - a[2]);
      }
      const t = performance.now(); while (todo.length && performance.now() - t < ms) { const [i, j] = todo.pop(), s = slots.pop(); if (s === undefined) { todo = []; break; } where.set(i + ',' + j, s); plant(s, i, j); }
    },
  };
  return G;
}
