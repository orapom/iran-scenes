// The grounds round the buildings at their true plan (OpenStreetMap outlines, Map 2-29): the paved walks, the lawn beds
// in stone kerbs with their roses and big old trees, the eight-sided pool and its long channel, the round basin on the
// crossing walks, the lamps and the garden walls (refs/x/f37, f43, f50; refs3/flickr_f79).
import { Shape, Path, ShapeGeometry, ExtrudeGeometry, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { alone } from '../alone.js';
import { garden } from '../garden.js';
import { lamps } from '../lamps.js';
import { spillPatch } from '../materials.js';
import { siteMaterials, tiled, lathe } from './kit.js';
import { box } from '../geo.js';
import { STONE_M } from '../tex.js';
import { BEDS, POND, FOUNT, WALLS, FLOOR_POLY, LAMPS } from './plan.js';

export const meta = {
  id: 'golestan-palace/grounds', name: { fa: 'باغ‌ها و گذرهای کاخ', en: 'Gardens and walks of the palace' }, kind: 'terrain', place: 'golestan-palace', made: 'code',
  size: { w: 285, d: 160, h: 4.4 }, sources: ['places/golestan-palace/NOTES.md#site-map'], budget: { tris: 120000 },
};
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
const edge = (P, x, z) => { let d = 1e9; for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); } return d; };
const outline = (P, C = Shape) => { const s = new C(); s.moveTo(P[0][0], -P[0][1]); for (const [x, z] of P.slice(1)) s.lineTo(x, -z); s.closePath(); return s; };
const flat = (P, y, k = 1) => { const g = new ShapeGeometry(outline(P)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return planar(g.toNonIndexed(), k); };
const planar = (g, k = 1) => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * k; uv[i * 2 + 1] = p.getZ(i) * k; } g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g; };
// a kerb of width w and height h along the outline, on its inner side (d > 0) or outer side (d < 0)
function kerb(P, w, h) {
  const area = P.reduce((s, [x, z], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * z; }, 0), sg = Math.sign(area);
  const Q = P.map(([x, z], i) => { const [px, pz] = P[(i + P.length - 1) % P.length], [nx, nz] = P[(i + 1) % P.length], n = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az) || 1; return [-(bz - az) / l * sg, (bx - ax) / l * sg]; }, a = n(px, pz, x, z), b = n(x, z, nx, nz), k = Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]); return [x + (a[0] + b[0]) / k * w, z + (a[1] + b[1]) / k * w]; });
  const s = outline(P); s.holes.push(outline(Q, Path)); const g = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return tiled(g.toNonIndexed(), STONE_M);
}
const circle = (x, z, r, n = 40) => Array.from({ length: n }, (_, k) => [x + Math.cos(k / n * 6.2832) * r, z + Math.sin(k / n * 6.2832) * r]);

function waterMaterial(U) {
  const m = new MeshStandardMaterial({ color: 0x2f6f70, roughness: 0.12, metalness: 0 }), t = { value: 0 };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uSky: U.uSky, tNoise: { value: U.noise }, uT: t });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSky; uniform sampler2D tNoise; uniform float uT; varying vec3 vWq;')
      .replace('#include <normal_fragment_maps>', `vec2 rp = texture2D(tNoise, vWq.xz * 0.21 + uT * 0.02).rg + texture2D(tNoise, vWq.xz * 0.37 - uT * 0.027).gb - 1.0; normal = normalize(normal + (viewMatrix * vec4(rp.x, 0.0, rp.y, 0.0)).xyz * 0.12);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uSky * (0.03 + 0.55 * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0)) * (0.8 + 0.5 * rp.x);`);
  };
  m.customProgramCacheKey = () => 'gp-pond'; m.userData.t = t; return m;
}
// where the trees, roses and lamps stand: [{kind, x, y, z, h, tint}] for ../trees.js, lamps as [x, z, scale]
export function planting() {
  const r = rng(7117), R = (a, b) => a + r() * (b - a), L = [], T = [], green = () => (r() < 0.45 ? [0.29, 0.39, 0.12] : r() < 0.4 ? [0.17, 0.27, 0.11] : [0.24, 0.34, 0.12]);
  for (const [id, P] of Object.entries(BEDS)) {
    const xs = P.map((p) => p[0]), zs = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), area = (x1 - x0) * (z1 - z0), want = id === 'j' || id === 'l' ? 0 : Math.max(1, Math.round(area / 190));
    for (let k = 0, n = 0; k < 400 && n < want; k++) { const x = R(x0, x1), z = R(z0, z1); if (!inside(P, x, z) || edge(P, x, z) < 2 || T.some((t) => Math.hypot(t.x - x, t.z - z) < 7.5)) continue; const q = r(), kind = q < 0.6 ? 'chenar' : q < 0.75 ? 'pine' : q < 0.88 ? 'poplar' : 'elm';
      T.push({ kind, x, y: 0.1, z, h: kind === 'poplar' ? R(9, 14) : R(14, 22), tint: kind === 'chenar' ? green() : kind === 'elm' ? [0.22, 0.32, 0.14] : [0.11, 0.19, 0.1], wk: kind === 'poplar' ? 1.8 : 1 }); n++; }
    // a clipped hedge or roses along the edge
    let len = 0; for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], l = Math.hypot(bx - ax, bz - az); for (let s = 0; s < l; s += 2.1) { len += 2.1; const x = ax + (bx - ax) * s / l, z = az + (bz - az) * s / l; let best = null; for (let k = 0; k < 8; k++) { const a = k * 0.785, px = x + Math.cos(a) * 0.9, pz = z + Math.sin(a) * 0.9; if (inside(P, px, pz)) { const e = edge(P, px, pz); if (!best || e > best[2]) best = [px, pz, e]; } }
      if (best) L.push({ kind: 'bush', x: best[0], y: 0.05, z: best[1], h: R(0.55, 0.85), tint: [0.24, 0.36, 0.14], wk: 1.1, flowers: r() < 0.6 ? 'red' : 'pink' }); } }
  }
  return { trees: T, plants: [...T, ...L], lamps: LAMPS.map(([x, z]) => [x, z, 1]) };
}
export function grounds(U, stone, like, PL) {   // like: the front garden's own paving and lawn materials
  const M = siteMaterials(U, stone), G = new Group(), add = (g, m, sh = true) => { const o = new Mesh(g, m); o.receiveShadow = true; o.castShadow = sh; G.add(o); return o; };
  const pave = add(flat(FLOOR_POLY, -0.005), like.pave, false), lawn = add(mergeGeometries(Object.values(BEDS).map((P) => flat(P, 0.12, 1 / 66))), like.lawn, false);
  const kerbM = spillPatch(new MeshStandardMaterial({ map: stone.map, normalMap: stone.normalMap, color: 0xd6cbb6, roughness: 0.85 }), U, 'kerb', 0.6), kerbs = add(mergeGeometries(Object.values(BEDS).map((P) => kerb(P, 0.16, 0.17))), kerbM);
  const ring = circle(FOUNT.x, FOUNT.z, FOUNT.r), rims = add(mergeGeometries([kerb(POND, 0.34, 0.42), kerb(ring, 0.4, 0.5), lathe([[0, 0], [0.5, 0], [0.32, 0.3], [0.2, 0.9], [0.24, 1.05], [1.05, 1.3], [1.12, 1.4], [1.0, 1.4], [0.2, 1.2], [0.12, 1.75], [0.45, 1.9], [0.48, 1.97], [0, 1.95]], FOUNT.x, 0, FOUNT.z, 24)]), kerbM);
  const wm = waterMaterial(U), water = add(mergeGeometries([flat(POND, 0.31), flat(ring, 0.38)]), wm, false);
  // one may not wade: the pools' whole outline stops the walk
  const stop = mergeGeometries([POND, ring].map((P) => { const g = new ExtrudeGeometry(outline(P), { depth: 1.2, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; })), stopM = new Mesh(stop, new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); G.add(stopM);
  // the garden walls: brick with a stone foot and a tile coping
  const wb = [], ws = []; for (const run of WALLS) for (let i = 0; i + 1 < run.length; i++) { const [ax, az] = run[i], [bx, bz] = run[i + 1], l = Math.hypot(bx - ax, bz - az), a = -Math.atan2(bz - az, bx - ax), put = (g) => g.rotateY(a).translate(ax, 0, az); wb.push(put(tiled(box(0, l, 0, 4.2, -0.25, 0.25)))); ws.push(put(tiled(box(-0.05, l + 0.05, 0, 0.7, -0.32, 0.32), STONE_M)), put(tiled(box(-0.05, l + 0.05, 4.2, 4.36, -0.34, 0.34), STONE_M))); }
  const walls = [add(mergeGeometries(wb), M.brick), add(mergeGeometries(ws), M.stone)];
  const LM = lamps(U, PL.lamps); G.add(LM.group, LM.glow); LM.glow.userData.noCollide = true;
  return { group: G, ground: [pave, lawn, kerbs], solids: [rims, stopM, ...walls], posts: [...PL.lamps.map(([x, z]) => [x, z, 0.3]), ...PL.trees.map((t) => [t.x, t.z, Math.max(0.25, t.h * 0.026)])], setNight: LM.setNight, update(t) { wm.userData.t.value = t; }, water };
}
export function build() { return alone((U, stone) => { const P = garden(U, stone).parts, g = grounds(U, stone, { pave: P.pave.material, lawn: P.lawn.material }, planting()); g.group.position.set(-110, 0, 38); return g.group; }); }
