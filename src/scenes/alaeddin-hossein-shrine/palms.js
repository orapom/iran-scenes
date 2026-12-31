// The planting of the square: young date palms in big grey tubs with garlands (tubs.js, photo bl07), full-grown palms in the raised bed
// by the gate, clipped cypresses and shrubs in urns and stone troughs along the front (c2017-1), and the trees round the
// square (pines, cypresses, a grove of broadleaves), placed after the satellite picture.
import { BufferGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, MeshStandardMaterial, Object3D, SphereGeometry, Vector2 } from 'three';
import { rng } from '../../tex.js';
import { makeShrubs, makeTrees } from '../../lib/plants.js';
import { shared as garden } from '../../lib/plants/stage.js';
import { trees3d } from '../pishkuh/trees.js';
import './tub-thuja.js';
import './young-palm.js';
import { shared, SUN_DIR } from './context.js';
import { Bag, box } from './kit.js';
import { tub } from './tubs.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/palms', name: { fa: 'نخل‌ها، سروها و گلدان‌ها', en: 'Palms, cypresses and tubs' },
  kind: 'plant', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 140, d: 130, h: 12 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-square', 'places/alaeddin-hossein-shrine/NOTES.md#planting'],
  budget: { tris: 160000 },
};
export const TUBS = [[-9.4, 52.2, 1], [-3.8, 40.6, 0.8], [2.9, 53.2, 1.02], [-8.9, 46.5, 0.92], [-15.5, 50, 1], [-15.8, 57.5, 1], [-20.5, 49.5, 1], [-21, 57, 1], [3.6, 46.8, 0.9], [4.2, 39.6, 0.7], [-14.4, 41, 0.85], [-9, 64, 1], [-16, 65, 1]];
// tubs with clipped thuja beside the raised bed (bl08)
export const THUJA = [[6.9, 47.9, 0.95], [8.6, 48.1, 0.95], [10.4, 48.2, 1], [12.3, 48.4, 1.05]];
export const POTS = { urns: [[-13.3, 13.25], [-6.75, 13.2], [-2.95, 13.2], [2.95, 13.2], [6.75, 13.2], [13.3, 14.0]], troughs: [[-10.4, 14.6], [-4.8, 14.6], [4.8, 14.6], [10.4, 14.6], [15.2, 5.6], [15.2, -4.8]] };
const PALMS = [[5.8, 42.2, 3.9, 0.78], [8.6, 41.6, 2.8, 0.74], [11, 43.6, 3.5, 0.76]];

// one frond: a bent midrib with narrow leaflets in a shallow V, 1 m long along +z, bending down
export function frond(n = 84) {
  const P = [], C = [], at = (t) => [0, 0.42 * Math.sin(t * 1.9) - 0.5 * t * t, t], tri = (a, b, c, k) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) C.push(k, k, k * 0.92); };
  for (let i = 0; i < n; i++) { const t = 0.16 + 0.84 * i / n, t1 = t + 0.0085, a = at(t), b = at(t1), L = 0.4 * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.86) + 0.05; for (const s of [-1, 1]) tri(a, b, [s * L * 0.74, a[1] + L * (0.42 + 0.1 * (i % 3)) - L * L * 1.1, t + L * (0.7 + 0.05 * (i % 2))], 0.7 + 0.3 * (i * 7 % 5) / 4); }
  for (let i = 0; i < 5; i++) { const a = at(i / 5), b = at((i + 1) / 5), w = 0.014 * (1 - i / 6); tri([-w, a[1], a[2]], [w, a[1], a[2]], [0, b[1], b[2]], 1.25); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
// leaves against the eye are left out: standing beside a tub one looks past them
// a palm whose crown the eye stands in is left out whole; cutting single leaflets left loose tips hanging in the air
export function frondMat() { const m = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.62, color: '#6d8a4c' }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec3 cr = (modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz; if (projectionMatrix[2][3] < -0.5 && dot(cr, cr) < 3.2) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }'); }; m.customProgramCacheKey = () => 'alaeddin-frond'; return m; }
// grown date palms, leaflet by leaflet (the shared low plants): [[x, z, trunk height, scale], ...]; a palm with a shorter trunk stands deeper in the ground, so its lowest fronds lie on it
const DIM = { value: 1 };
// by night as dark as the palms beside it; `U` 1: as it is
const GLOW = { value: new Color(0, 0, 0) }, NONE = { value: new Color(0, 0, 0) };
export function dim(group, U, glow = NONE) { group.traverse((o) => { const m = o.material; if (!m?.isMeshLambertMaterial || m.userData.dim) return; m.userData.dim = m.userData.dim2 = true;
  const f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.uniforms.uDim = U; sh.uniforms.uMast = glow; sh.fragmentShader = 'uniform float uDim; uniform vec3 uMast;\n' + sh.fragmentShader.replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\ndiffuseColor.rgb *= uDim;').replace('#include <opaque_fragment>', 'outgoingLight = (outgoingLight + uMast) * uDim;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => k + '-dim4'; }); }
const TRUNKS = [5.6, 3.2, 7.6];
export const palmPlants = (L) => L.map(([x, z, h, s = 0.82], i) => { const kind = h < 2.9 ? 1 : h < 4.7 ? 0 : 2; return { species: 'date-palm', kind, x, z, s, y: Math.min(0, h - TRUNKS[kind] * s), rot: i * 2.1, straight: true }; });
export function lowPlants(ctx, plants) {
  const { U } = shared(ctx), L = makeShrubs(ctx, { plants, date: '2026-05-20', feet: false }); L.sunFrom(SUN_DIR); L.group.userData.noCollide = true; L.group.traverse((o) => { o.userData.grades = true; });
  // by night the square's few lamps leave the leaves darker than the moonlit sky would
  L.group.traverse((o) => { const m = o.material; if (!m?.isMeshLambertMaterial || m.userData.dim) return; m.userData.dim = true; const f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.uniforms.uDim = DIM; sh.fragmentShader = 'uniform float uDim;\n' + sh.fragmentShader.replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\ndiffuseColor.rgb *= mix(vSelf.y * vSelf.y * 1.5, 1.0, uDim) * uDim;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    if (uDim < 0.99) { vec3 wn = inverseTransformDirection(normal, viewMatrix); vec3 a = vec3(13.4, 9.0, 45.0) - vWp, b = vec3(-22.5, 9.0, 37.5) - vWp; float la = dot(a, a), lb = dot(b, b); totalEmissiveRadiance += diffuseColor.rgb / uDim * vec3(1.0, 0.86, 0.66) * (1.0 - uDim) * vSelf.y * (saturate(dot(wn, a) / sqrt(la) * 0.85 + 0.1) * 60.0 / (la + 40.0) + saturate(dot(wn, b) / sqrt(lb) * 0.85 + 0.1) * 60.0 / (lb + 40.0)); }   // the masts' light, from one side`); }; m.customProgramCacheKey = () => k + '-dim'; }); L.group.userData.posts = L.posts;
  L.group.userData.update = (t, dt, camera) => L.update(t, dt, camera); L.group.userData.applyColors = (col, n, sky) => { L.applyColors(col, n, sky); DIM.value = 1 - 0.55 * n; L.sunFrom(n > 0.5 && sky?.moonDir ? sky.moonDir : sky?.sunDir || SUN_DIR); }; void U; return L.group;
}
export const datePalms = (ctx, L) => lowPlants(ctx, palmPlants(L));
export function build(ctx) {
  const { M, U } = shared(ctx), G = new Group(), r = rng(77), R = (a, b) => a + (b - a) * r(), B = new Bag('tubs'), B2 = new Bag('trunks'); G.name = 'palms';
  // the tubs (tubs.js), each with a young palm of its own size: a few upright fronds, no two alike
  const young = TUBS.map(([x, z, s], i) => { tub(B, M, x, z, s, i * 0.7, z > 51); return { species: 'young-palm', kind: i, x, z, y: 0.93 * s, s: s * R(0.92, 1.12), rot: r() * 6.28, straight: true }; });
  const thuja = THUJA.map(([x, z, s], i) => { tub(B, M, x, z, s, x); return { species: 'tub-thuja', kind: i, x, z, y: 0.92 * s, rot: i * 1.7, straight: true }; }); thuja.push({ species: 'tub-thuja', kind: 3, x: 1.4, z: 82.2, y: 0.83, rot: 1 });
  const low = lowPlants(ctx, [...young, ...thuja, ...palmPlants(PALMS).map((p) => ({ ...p, species: 'bed-palm' }))]); G.add(low);
  // the raised bed beside the gate, walled in pale stone
  B.add(M.render, box(4.6, 14.5, 0, 0.62, 38.9, 39.3)); B.add(M.render, box(4.6, 14.5, 0, 0.62, 45.2, 45.6)); B.add(M.render, box(4.6, 5.0, 0, 0.62, 38.9, 45.6)); B.add(M.render, box(14.1, 14.5, 0, 0.62, 38.9, 45.6)); B.add(M.soffit, box(4.9, 14.2, 0, 0.5, 39.2, 45.3));
  // urns with clipped cypress balls, troughs of shrubs, by the front
  const urn = [[0.27, 0], [0.27, 0.05], [0.2, 0.1], [0.1, 0.22], [0.09, 0.3], [0.16, 0.38], [0.24, 0.6], [0.23, 0.82], [0.27, 0.9], [0.36, 0.96], [0.36, 1.0], [0.28, 1.0]].map(([a, b]) => new Vector2(a, b));
  for (const [x, z] of POTS.urns) { const g = new LatheGeometry(urn, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), y = p.getY(i), k = y > 0.4 && y < 0.88 ? 1 + 0.035 * Math.cos(a * 16) : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); B.add(M.urn, g.translate(x, 0, z)); }
  for (const [x, z] of POTS.troughs) { const w = x > 14 ? 0.32 : 0.75, d = x > 14 ? 0.75 : 0.32; B.add(M.render, box(x - w, x + w, 0.32, 0.4, z - d, z + d)); B.add(M.render, box(x - w * 0.86, x + w * 0.86, 0.06, 0.32, z - d * 0.8, z + d * 0.8)); B.add(M.render, box(x - w * 0.95, x + w * 0.95, 0, 0.06, z - d * 0.95, z + d * 0.95)); }
  for (const [x, z] of [[-8, 90], [15, 92]]) for (const [a, b, c, d] of [[-1.1, 1.1, 0.9, 1.1], [-1.1, 1.1, -1.1, -0.9], [-1.1, -0.9, -0.9, 0.9], [0.9, 1.1, -0.9, 0.9]]) B.add(M.render, box(x + a, x + b, -0.05, 0.45, z + c, z + d));   // stone curbs round the street's trees (D)
  G.add(B.group());
  const N = trees3d(undefined, true), T = trees3d(undefined, false), near = [], leaf = [], sun = SUN_DIR.clone(), mk = (k, x, z, h, t, y = 0) => ({ kind: k, x, y, z, h, tint: t, nk: 0.8 });
  for (const [x, z] of POTS.urns) near.push(mk('ball', x, z, 0.72, [0.1, 0.16, 0.06], 0.86)); for (const [x, z] of POTS.troughs) leaf.push(mk('bush', x - 0.3, z, 0.55, [0.2, 0.26, 0.09], 0.34), mk('bush', x + 0.3, z, 0.5, [0.22, 0.26, 0.1], 0.34));
  near.push(mk('cypress', 27.5, 47, 9.5, [0.1, 0.145, 0.075]), mk('cypress', 16.5, 46, 8, [0.1, 0.14, 0.07]), mk('pine', 21, 44, 9.8, [0.105, 0.135, 0.06]), mk('pine', 33, 41, 10, [0.105, 0.135, 0.06]), mk('cypress', -8, 90, 8.5, [0.1, 0.14, 0.07]), mk('cypress', 4.5, 81.1, 8.6, [0.075, 0.125, 0.06]), mk('cypress', 4.46, 81.14, 8.3, [0.07, 0.115, 0.055]), mk('cypress', 4.54, 81.08, 7.6, [0.08, 0.13, 0.06], 0.3), mk('cypress', 15, 92, 8, [0.1, 0.14, 0.07]), mk('pine', -47, 28.6, 10, [0.105, 0.135, 0.06]));
  for (const [x, z, h] of [[10, 60, 5.5], [14, 61, 6.5], [19, 60, 5.5], [15, 63.6, 6], [19, 65.4, 6], [24, 44, 6]]) leaf.push(mk(r() < 0.5 ? 'ash' : 'locust', x, z, h, [R(0.15, 0.2), R(0.2, 0.25), 0.08]));
  leaf.push(mk('bush', 6.6, 44.3, 1.3, [0.2, 0.25, 0.09], 0.5), mk('bush', 9.8, 44.4, 1.5, [0.18, 0.24, 0.08], 0.5), mk('bush', 12.8, 41, 1.3, [0.2, 0.25, 0.09], 0.5));
  // the orange tree inside the gate, a dense dark dome 5.4 m tall (bl08, nd22, mh-01, mh-16): the plant library's
  const wood = makeTrees(ctx, { date: '2026-05-20', trees: [{ species: 'orange', x: -3.1, z: 32.1, h: 5.4, kind: 1, rot: 0.6 }] }); wood.sunFrom(SUN_DIR); wood.group.traverse((o) => { o.userData.noCollide = o.userData.grades = true; }); dim(wood.group, DIM, GLOW); G.add(wood.group);
  // it shares light, wind and season with the trees round the shrine (yard-trees.js): no fruit on it in any month, its shadow cast once for good
  const SH = garden(ctx); for (const q of wood.forest.sets) q.when = () => ({}); wood.shadows(-3.1, 32.1); wood.shadows = () => {};
  // shrubs fill the raised bed and hide the palms' trunks (bl07, bl08)
  for (const [x, z, h, y] of [[5.4, 40.6, 2.3, 0.4], [6.9, 43.6, 2.5, 0.4], [7.4, 40.4, 2.1, 0.4], [9.7, 42.9, 2.4, 0.4], [10.2, 40.6, 2.2, 0.4], [12.3, 42.6, 2.5, 0.4], [13.2, 40.3, 2.2, 0.4], [11.6, 44.5, 1.5, 0.4], [5.6, 44.4, 1.7, 0.4]]) leaf.push(mk('bush', x, z, h, [R(0.13, 0.19), R(0.19, 0.25), 0.07], y));
  // the tall pine by the right mast: a bare leaning trunk and a broad open crown (bl07)
  near.push(mk('locust', 17.2, 44.2, 7.6, [0.1, 0.14, 0.065], 3.4)); B2.add(M.stub, new CylinderGeometry(0.15, 0.21, 6.2, 9).rotateZ(-0.02).translate(17.15, 3.1, 44.2));   // the clipped orange tree inside the gate
  // the street's conifers are dense and narrow (bl10): a dark core stands in it, so no light shows through
  for (const [x, z, h] of [[4.5, 81.1, 8.6], [-8, 90, 8.5], [15, 92, 8]]) B2.add(M.coreGreen, new CylinderGeometry(0.05, h * 0.04, h * 0.8, 12).translate(x, h * 0.53, z)); for (const [x, z, h] of [[-8, 90, 8.3], [15, 92, 7.8]]) for (const e of [-0.05, 0.05]) near.push(mk('cypress', x + e, z - e, h * (1 - Math.abs(e)), [0.075, 0.125, 0.06], e > 0 ? 0.3 : 0)); G.add(B2.group());
  N.plant(G, near, sun); T.plant(G, leaf, sun);
  // by night the masts' lamps touch the crowns
  const crowns = new Set(); G.traverse((o) => { if (o.material?.isMeshLambertMaterial && !o.material.userData.dim2) crowns.add(o.material); }); G.userData.applyColors = (col, n, sky) => { low.userData.applyColors(col, n, sky); wood.applyColors(col, n, sky); const l = U.uLamp.value; for (const m of crowns) { m.emissive.set('#6f7a3c'); m.emissiveMap = m.map; m.emissiveIntensity = 0.13 * l; } GLOW.value.set('#6f7a3c').multiplyScalar(0.13 * l); };
  G.userData.update = (t, dt, camera) => { low.userData.update(t, dt, camera); SH.sparse = true; wood.update(t, dt, camera); SH.sparse = false; if (!ctx.STILL) N.uniforms.uTime.value = T.uniforms.uTime.value = t; }; void U; void SphereGeometry; return G;
}
