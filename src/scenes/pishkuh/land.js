// The land: the park's own ground at 1.2 m with everything levelled into it (relief.js), the hills round it from the
// 8 m grid, the plain under the city (60 m, painted from the city's cell map) and the ranges to 60 km (a polar sector,
// a quarter of a degree wide and 75-1000 m deep a cell). Colours by what the ground is there: brown soil, grey-green
// schist, dark rock where it is steep, thin spring grass, pale gravel.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Color, ClampToEdgeWrapping, Group, Sphere, Vector3 } from 'three';
import { GRIDS, RIDGES, heightAt, curve, groundClass, runs } from './grid.js';
import { CITY } from './data.js';
import { SANDLOT, GRAVEL, CIRCLE, TERRACE, inPoly, polyDist } from './site.js';
import { groundY, parkGrid, PARK, CUT } from './relief.js';
import { shared, hazy } from './shared.js';
import { noise2, fbm } from '../../tex.js';
import { through } from '../../through.js';

export const meta = {
  id: 'pishkuh/land', name: { fa: 'زمین پارک، دشت و کوه‌ها', en: 'The slope, the plain and the ranges' }, kind: 'terrain', place: 'pishkuh', made: 'code',
  size: { w: 120000, d: 124000, h: 1500 }, sources: ['places/pishkuh/SOURCES.md', 'places/pishkuh/NOTES.md#land'], budget: { tris: 760000 },
};
const nA = noise2(501, 256), nB = noise2(502, 256), nC = noise2(503, 256), sat = (t) => Math.min(1, Math.max(0, t));
const C = Object.fromEntries(Object.entries({ soil: '#a39479', soil2: '#8c7e65', schist: '#8b937c', schist2: '#999d85', rock: '#7d7667', rust: '#8a7863', grass: '#7f8a55', dry: '#aba170', gravel: '#c3b6a0', sand: '#c2ad90', lawn: '#7c9148', litter: '#8a7a5e' }).map(([k, v]) => [k, new Color(v)]));
function tint(x, z, slope, c) {
  // the class map's 6 m cells, read with a wandering offset so no cell edge shows
  const wx = (nA(x * 0.13, z * 0.13) - 0.5) * 9, wz = (nB(x * 0.13, z * 0.13) - 0.5) * 9, g = groundClass(x + wx, z + wz), g2 = groundClass(x - wz * 0.7, z + wx * 0.7), n = fbm(nB, x * 0.03, z * 0.03, 4), m = nC(x * 0.11, z * 0.11), q = fbm(nA, x * 0.35, z * 0.35, 2);
  c.copy(C.soil).lerp(C.soil2, sat((n - 0.35) * 2.2)); const mixG = (k) => { if (k === 1) c.lerp(n > 0.5 ? C.schist : C.schist2, 0.42); else if (k === 2) c.lerp(slope > 0.35 ? C.rock : C.litter, 0.4); else if (k === 3) c.lerp(C.gravel, 0.35); else if (k === 4) c.lerp(C.grass, 0.45); };
  mixG(g); mixG(g2);
  c.lerp(C.grass, sat((m - 0.36) * 1.5 + (q - 0.5) * 1.2 + 0.12) * 0.62); if (m < 0.3) c.lerp(C.dry, (0.3 - m) * 1.1);
  let rock = sat((slope - 0.62) * 2.2 + (n - 0.5) * 1.4 + (g === 2 ? 0.12 : 0)); if (x < 75 && z > 5) rock = Math.max(rock, sat(slope * 1.6 + (n - 0.55)));
  if (rock > 0) c.lerp(n > 0.57 ? C.rust : C.rock, rock * 0.85);
  return rock;
}
function geometry(pos, col, aux, idx) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setAttribute('aux', new Float32BufferAttribute(aux, 1)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function* parkGeometrySteps() {
  const { H, LOW, NX, NZ } = parkGrid(); yield; const pos = []; const col = []; const aux = []; const idx = []; const c = new Color(); yield;
  for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) {
    const x = PARK.x0 + i * PARK.c, z = PARK.z0 + j * PARK.c, k = j * NX + i, y = H[k], sx = (H[j * NX + Math.min(NX - 1, i + 1)] - H[j * NX + Math.max(0, i - 1)]) / 2.4, sz = (H[Math.min(NZ - 1, j + 1) * NX + i] - H[Math.max(0, j - 1) * NX + i]) / 2.4;
    let rock = tint(x, z, Math.hypot(sx, sz), c);
    if (inPoly(x, z, SANDLOT)) { c.lerp(C.sand, 0.85); rock = 0; } else if (inPoly(x, z, GRAVEL)) { c.lerp(C.gravel, 0.8); rock = 0; }
    if (x > 288 && x < 366 && z > -186 && z < -98) { const d = polyDist(x, z, TERRACE); if (d > 0 && d < 15) { if (z < -146 && x < 332 || d > 8.6) c.lerp(C.lawn, 0.8); else { c.lerp(C.rust, 0.35); if (nB(x * 0.13, z * 0.13) > 0.5 && d > 2.5) c.lerp(C.schist, 0.6); } rock *= 0.4; } }
    // darker under walls and at the foot of steep cuts
    pos.push(x, y - curve(x, z) - (LOW[k] ? CUT : 0), z); col.push(c.r, c.g, c.b); aux.push(rock);
    if (i < NX - 1 && j < NZ - 1) idx.push(k, k + NX, k + 1, k + 1, k + NX, k + NX + 1);
  } yield; } yield;
  return geometry(pos, col, aux, idx);
}
// a rectangular grid; colorAt(x, z, y, slope, c) gives the rock share; holeAt cuts what a finer mesh covers; skirt sinks its rim
function gridGeometry(x0, z0, dx, nx, nz, hAt, colorAt, holeAt, sink = () => 0) {
  const pos = [], col = [], aux = [], idx = [], c = new Color(), H = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) H[j * nx + i] = hAt(x0 + i * dx, z0 + j * dx);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * dx, z = z0 + j * dx, k = j * nx + i, y = H[k], sx = (H[j * nx + Math.min(nx - 1, i + 1)] - H[j * nx + Math.max(0, i - 1)]) / (2 * dx), sz = (H[Math.min(nz - 1, j + 1) * nx + i] - H[Math.max(0, j - 1) * nx + i]) / (2 * dx);
    const rock = colorAt(x, z, y, Math.hypot(sx, sz), c) || 0; pos.push(x, y - sink(x, z) - curve(x, z), z); col.push(c.r, c.g, c.b); aux.push(rock);
    if (i < nx - 1 && j < nz - 1 && !holeAt(x, z, x + dx, z + dx)) idx.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
  }
  return geometry(pos, col, aux, idx);
}
function ridgeGeometry(colorAt, covered) {
  const R = RIDGES, M = GRIDS[1], inside = (x, z) => x > M.x0 && x < M.x1 && z > M.z0 && z < M.z1, pos = [], col = [], aux = [], idx = [], c = new Color(), rat = Math.pow(R.r1 / R.r0, 1 / (R.nr - 1));
  for (let i = 0; i < R.nr; i++) { const r = R.r0 * Math.pow(rat, i); for (let j = 0; j < R.nb; j++) {
    const b = (R.b0 + R.db * j) * Math.PI / 180, x = Math.sin(b) * r, z = -Math.cos(b) * r, k = i * R.nb + j, y = R.h[k], s = Math.hypot((R.h[Math.min(R.nr - 1, i + 1) * R.nb + j] - R.h[Math.max(0, i - 1) * R.nb + j]) / (2 * r * (rat - 1)), (R.h[i * R.nb + Math.min(R.nb - 1, j + 1)] - R.h[i * R.nb + Math.max(0, j - 1)]) / (2 * r * R.db * 0.01745));
    aux.push(colorAt(x, z, y, s, c) || 0); pos.push(x, y - curve(x, z) - (inside(x, z) ? 5 : 0), z); col.push(c.r, c.g, c.b);
    if (i && j && !covered(x, z)) idx.push(k - R.nb - 1, k - R.nb, k - 1, k - R.nb, k, k - 1);
  } }
  return geometry(pos, col, aux, idx);
}

// ---- the city's ground from above, from its cell map: lanes and yards, gardens, asphalt, open lots
export const cityCells = () => runs(CITY.rle, CITY.nx * CITY.nz);
function cityTexture(cells) {
  const S = 2, W = CITY.nx * S, H = CITY.nz * S, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), im = g.createImageData(W, H), d = im.data, pal = [[172, 156, 130], [158, 146, 128], [104, 112, 78], [112, 110, 106], [160, 152, 138]];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = cells[(j >> 1) * CITY.nx + (i >> 1)], p = pal[v], n = (nA(i * 0.31, j * 0.31) - 0.5) * 26 + (nB(i * 0.05, j * 0.05) - 0.5) * 24, o = (j * W + i) * 4; d[o] = p[0] + n; d[o + 1] = p[1] + n; d[o + 2] = p[2] + n * 0.9; d[o + 3] = v ? 255 : 80; }
  g.putImageData(im, 0, 0);
  const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; t.wrapS = t.wrapT = ClampToEdgeWrapping; return t;
}
// soil or rock, sampled in world metres at two scales, fading with distance; steep rock sampled from the side
function groundMaterial(soil, rock) {
  const nm = new MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, map: soil.map, normalMap: soil.normalMap });
  nm.onBeforeCompile = (sh) => {
    sh.uniforms.rockMap = { value: rock.map }; sh.uniforms.rockN = { value: rock.normalMap };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aux; varying float vAux; varying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAux = aux; vWp = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D rockMap; uniform sampler2D rockN; varying float vAux; varying vec3 vWp;')
      .replace('#include <map_fragment>', `
        float vd = length(cameraPosition - vWp), far = smoothstep(60.0, 420.0, vd), rk = clamp(vAux * 1.4, 0.0, 1.0);
        vec2 uA = vWp.xz / 2.3, uB = vWp.xz / 19.0 + 0.37, uR = vec2(vWp.x + vWp.z * 0.6, vWp.y * 1.3 + vWp.z * 0.35);
        vec3 sB = texture2D(map, uB).rgb, soilT = mix(texture2D(map, uA).rgb, sB, 0.4 + 0.6 * far), rkT = mix(texture2D(rockMap, uR / 5.0).rgb, texture2D(rockMap, uR / 27.0).rgb, 0.5 + 0.3 * far);
        float big = texture2D(map, vWp.xz / 97.0).g;
        diffuseColor.rgb *= mix(soilT * 1.17, rkT * 1.25, rk) * (0.86 + 0.2 * big);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 pt = mix(texture2D(normalMap, uA).xyz * 2.0 - 1.0, (texture2D(rockN, uR / 5.0).xyz * 2.0 - 1.0) * 1.7, rk) * (1.0 - far * 0.75);
        vec3 nWd = normalize((vec4(normal, 0.0) * viewMatrix).xyz), tg = normalize(cross(vec3(0.0, 0.0, 1.0), nWd)), bt = cross(nWd, tg);
        normal = normalize((viewMatrix * vec4(normalize(nWd + (tg * pt.x + bt * pt.y) * 0.8), 0.0)).xyz);`);
  };
  return nm;
}
// one surface cut into squares of `size` metres that share its vertices, so what is out of the frame is not drawn
function tiled(geo, mat, size, shadow = false) {
  const P = geo.attributes.position.array, I = geo.index.array, bins = new Map(), g = new Group();
  for (let i = 0; i < I.length; i += 3) { const k = Math.floor(P[I[i] * 3] / size) * 4096 + Math.floor(P[I[i] * 3 + 2] / size); let b = bins.get(k); if (!b) bins.set(k, b = []); b.push(I[i], I[i + 1], I[i + 2]); }
  geo.computeBoundingBox();
  for (const b of bins.values()) {
    const q = new BufferGeometry(); for (const n of Object.keys(geo.attributes)) q.setAttribute(n, geo.attributes[n]); q.setIndex(b); q.boundingBox = geo.boundingBox;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of b) for (let c = 0; c < 3; c++) { const x = P[v * 3 + c]; if (x < lo[c]) lo[c] = x; if (x > hi[c]) hi[c] = x; }
    q.boundingSphere = new Sphere(new Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2), Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
    const m = new Mesh(q, mat); m.receiveShadow = shadow; g.add(m);
  }
  return g;
}
export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const { tex, U } = shared(ctx); yield; const g = new Group(); const [N, MID, FAR] = GRIDS; const nm = groundMaterial(tex.soil, tex.rock); yield;
  const park = tiled(yield* parkGeometrySteps(), nm, 90, true); yield; park.name = 'park'; yield; g.add(park); yield;
  const hills = tiled(gridGeometry(N.x0, N.z0, 8, N.nx, N.nz, heightAt, (x, z, y, s, c) => { const k = tint(x, z, s, c); if (Math.hypot(x - CIRCLE.c[0], z - CIRCLE.c[1]) < 44) c.lerp(C.gravel, 0.5); return k; }, (a, b, c, d) => a > PARK.x0 + 1 && c < PARK.x1 - 1 && b > PARK.z0 + 1 && d < PARK.z1 - 1,
    (x, z) => (x > PARK.x0 && x < PARK.x1 && z > PARK.z0 && z < PARK.z1 ? 0.6 : 0)), nm, 400); yield; g.add(hills); yield;
  // ---- the plain
  const cells = cityCells(); yield; const ctex = cityTexture(cells); yield; const pA = new Color('#b3a287'); const pB = new Color('#9d9075'); const pG = new Color('#8f946c'); const hA = new Color('#9a8674'); const hB = new Color('#7f6f66'); yield;
  const field = (x, z) => Math.abs(Math.sin(Math.floor(x / 210 + z / 900) * 12.9898 + Math.floor(z / 260 - x / 1100) * 78.233) * 43758.5453) % 1; yield;
  const plain = (x, z, y, s, c) => { const n = fbm(nB, x * 0.003, z * 0.003, 4), f = field(x, z), hill = sat((s - 0.07) * 9); c.copy(pA).lerp(pB, n); if (hill < 0.5 && f > 0.52) c.lerp(pG, (f - 0.52) * 1.5); c.lerp(n > 0.5 ? hA : hB, hill * 0.9); return 0; }; yield;
  const inN = (x, z, m) => x > N.x0 + m && x < N.x1 - m && z > N.z0 + m && z < N.z1 - m; yield;
  const cx1 = CITY.x0 + CITY.nx * CITY.cell; const cz1 = CITY.z0 + CITY.nz * CITY.cell; const mm = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: ctex }); yield;
  mm.onBeforeCompile = (sh) => {
    sh.uniforms.uLamps = U.uLamps;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uLamps;').replace('#include <map_fragment>', '').replace('#include <color_fragment>', `#include <color_fragment>
        vec2 cu = vec2((vWp.x - ${CITY.x0.toFixed(1)}) / ${(cx1 - CITY.x0).toFixed(1)}, 1.0 - (vWp.z - ${CITY.z0.toFixed(1)}) / ${(cz1 - CITY.z0).toFixed(1)});
        float inC = step(0.0, cu.x) * step(cu.x, 1.0) * step(0.0, cu.y) * step(cu.y, 1.0);
        vec4 ct = texture2D(map, clamp(cu, 0.0, 1.0)); diffuseColor.rgb = mix(diffuseColor.rgb, ct.rgb, inC * 0.9 * smoothstep(0.35, 0.95, ct.a));`);
  }; yield;
  hazy(mm, 8000, 0.8); yield; const mid = tiled(gridGeometry(MID.x0, MID.z0, MID.dx, MID.nx, MID.nz, heightAt, plain, (a, b, c, d) => inN(a, b, 30) && inN(c, d, 30), (x, z) => (inN(x, z, -30) ? 3 : 0)), mm, 3000); yield; g.add(mid); yield;
  // ---- the ranges: the fine sector ahead, the coarse grid elsewhere
  const rA = new Color('#a08a7a'); const rB = new Color('#85756c'); const rC = new Color('#b39c86'); yield;
  const range = (x, z, y, s, c) => { const n = fbm(nC, x * 0.0006, z * 0.0006, 4), h = sat((s - 0.04) * 8); c.copy(pA).lerp(pB, n * 0.8); if (field(x * 0.4, z * 0.4) > 0.6 && h < 0.4) c.lerp(pG, 0.35); c.lerp(n > 0.52 ? rA : rB, h); if (n < 0.4) c.lerp(rC, h * 0.5); return 0; }; yield;
  const fm = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }); const inM = (x, z, m) => x > MID.x0 + m && x < MID.x1 - m && z > MID.z0 + m && z < MID.z1 - m; const sector = (x, z) => { const d = Math.hypot(x, z), b = Math.atan2(x, -z) * 180 / Math.PI; return d > 7500 && d < 60000 && b > RIDGES.b0 + 1 && b < RIDGES.b0 + RIDGES.db * (RIDGES.nb - 1) - 1; }; yield;
  hazy(fm, 8000, 0.8); yield; const ridge = tiled(ridgeGeometry(range, (x, z) => inM(x, z, 500)), fm, 12000); yield; g.add(ridge); yield;
  const far = tiled(gridGeometry(FAR.x0, FAR.z0, FAR.dx, FAR.nx, FAR.nz, heightAt, range, (a, b, c, d) => (inM(a, b, 100) && inM(c, d, 100)) || [[a, b], [c, b], [a, d], [c, d]].every((p) => sector(...p)), (x, z) => (inM(x, z, 0) ? 12 : 0)), fm, 20000); yield; g.add(far); yield;
  g.userData = { ground: [park], cells }; yield; return g;
}
