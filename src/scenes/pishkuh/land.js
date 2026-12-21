// The land: the lookout's knoll and the park's slope falling to the north-east (a polar mesh round the eye, fine
// near and coarse far, out to 1.3 km), the plain under the city (60 m grid, painted from the city's cell map), and the
// ranges to 70 km (600 m grid). Heights are the elevation data's; only the memorial's terrace and the water stair's
// landings are levelled, as they are in reality. Ground colour: dry buff soil with grit and stones, the hills'
// grey-green rock where the slope is steep, darker litter under the planted pines.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Color, ClampToEdgeWrapping } from 'three';
import { GRIDS, heightAt, curve } from './grid.js';
import { CITY } from './data.js';
import { MEMORIAL, CASCADE, PLANTING } from './site.js';
import { noise2, fbm } from '../../tex.js';

const nA = noise2(501, 256), nB = noise2(502, 256), nC = noise2(503, 256);
export const inPoly = (x, z, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };

// the memorial's terrace: an oval levelled at the knoll's top; the retaining rings below it step the slope
const O = MEMORIAL.oval, cr = Math.cos(O.rot), sr = Math.sin(O.rot);
export const ovalR = (x, z) => { const dx = x - O.c[0], dz = z - O.c[1], u = dx * cr + dz * sr, v = -dx * sr + dz * cr; return Math.hypot(u / O.a, v / O.b); };
const KNOLL_BASE = heightAt(O.c[0], O.c[1]);
export const TERRACE_Y = KNOLL_BASE + 8.0;        // the terrace stands ~8 m over the road in front (photos: two walled steps)
// the knoll's profile by oval radius: flat terrace, the upper wall, a planted bank, the lower wall, a bank to the road
export function knoll(r) {
  if (r <= 1.02) return 8.0;
  if (r <= 1.08) return 8.0 - (r - 1.02) / 0.06 * 1.6;
  if (r <= 1.40) return 6.4 - (r - 1.08) / 0.32 * 3.6;
  if (r <= 1.46) return 2.8 - (r - 1.40) / 0.06 * 1.4;
  if (r <= 1.75) return 1.4 * (1 - (r - 1.46) / 0.29);
  return 0;
}
// the cascade: a straight axis; its ground falls in even steps
const cA = CASCADE.top, cB = CASCADE.foot, cLen = Math.hypot(cB[0] - cA[0], cB[1] - cA[1]), cDir = [(cB[0] - cA[0]) / cLen, (cB[1] - cA[1]) / cLen];
const yTop = heightAt(...cA), yFoot = heightAt(...cB);
export function cascadeLocal(x, z) { const dx = x - cA[0], dz = z - cA[1]; return [dx * cDir[0] + dz * cDir[1], -dx * cDir[1] + dz * cDir[0]]; }
export const CASC = { yTop, yFoot, len: cLen, dir: cDir };

// the ground height used by everything that stands on it
export function groundY(x, z) {
  let y = heightAt(x, z);
  const d = Math.hypot(x, z);
  if (d < 60) y += (fbm(nA, x * 0.11, z * 0.11, 3) - 0.5) * 0.9 * (1 - d / 60);   // small humps near the eye
  const r = ovalR(x, z);
  if (r < 1.75) { const k = knoll(r); if (r <= 1.02) y = TERRACE_Y; else y = Math.max(y, KNOLL_BASE + k + (y - KNOLL_BASE) * Math.min(1, (r - 1.02) / 0.73)); }
  const [u, v] = cascadeLocal(x, z);
  if (u > -4 && u < cLen + 4 && Math.abs(v) < CASCADE.w * 0.5 + 5) {
    const t = Math.min(1, Math.max(0, u / cLen)), step = Math.floor(t * CASCADE.steps) / CASCADE.steps, yy = yTop + (yFoot - yTop) * step;
    const k = Math.min(1, Math.max(0, (CASCADE.w * 0.5 + 5 - Math.abs(v)) / 4));
    y = y + (yy - y) * k;
  }
  return y;
}

const srgb = (h) => new Color(h);
const C = { soil: srgb('#ad9c84'), soilDark: srgb('#928370'), rock: srgb('#7d8172'), rockRust: srgb('#8f7c64'), litter: srgb('#8d7f63'), dryGrass: srgb('#b9a77a'), lawn: srgb('#6f7f3f'), terrace: srgb('#cfc9bd') };
function nearColor(x, z, y, slope, c) {
  const n = fbm(nB, x * 0.02, z * 0.02, 4), m = nC(x * 0.09, z * 0.09), q = fbm(nA, x * 0.05 + 7, z * 0.05, 3);
  c.copy(C.soil).lerp(C.soilDark, Math.min(1, Math.max(0, (n - 0.35) * 2.2)));
  c.lerp(C.rock, Math.min(0.55, Math.max(0, (q - 0.5) * 2.2)));              // the grey-green ground of the weathered schist
  c.multiplyScalar(0.9 + (nA(x * 0.35, z * 0.35) - 0.5) * 0.25);
  const rock = Math.min(1, Math.max(0, (slope - 0.42) * 2.6 + (m - 0.5) * 0.9 + (n - 0.5) * 0.8));
  if (rock > 0) c.lerp(n > 0.55 ? C.rockRust : C.rock, rock);
  if (m > 0.62 && slope < 0.5) c.lerp(C.dryGrass, (m - 0.62) * 1.6);
  for (const p of PLANTING) if (inPoly(x, z, p.poly)) { c.lerp(C.litter, 0.55); break; }
  const r = ovalR(x, z); if (r < 1.0) c.copy(C.terrace); else if (r < 1.75) c.lerp(r < 1.4 ? C.soilDark : C.lawn, r < 1.4 ? 0.35 : 0.55);
  return rock;
}

// the polar mesh round the eye (bearings b0..b1, compass degrees; radii geometric from r0 to r1)
function polarGeometry(b0, b1, nb, r0, r1, nr) {
  const pos = [], col = [], aux = [], idx = [], c = new Color(), D = 1.2;
  for (let i = 0; i <= nr; i++) {
    const r = r0 * Math.pow(r1 / r0, i / nr);
    for (let j = 0; j <= nb; j++) {
      const b = (b0 + (b1 - b0) * j / nb) * Math.PI / 180, x = Math.sin(b) * r, z = -Math.cos(b) * r;
      const y = groundY(x, z), sx = groundY(x + D, z) - groundY(x - D, z), sz = groundY(x, z + D) - groundY(x, z - D), slope = Math.hypot(sx, sz) / (2 * D);
      const rock = nearColor(x, z, y, slope, c);
      pos.push(x, y - curve(x, z), z); col.push(c.r, c.g, c.b); aux.push(rock, Math.min(1, r / 1300));
    }
  }
  const W = nb + 1;
  for (let i = 0; i < nr; i++) for (let j = 0; j < nb; j++) { const a = i * W + j; idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('aux', new Float32BufferAttribute(aux, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// a rectangular grid (MID or FAR), pushed down `sink` metres where a finer mesh lies over it
function gridGeometry(G, colorAt, sinkAt, holeAt = () => false) {
  const pos = [], col = [], aux = [], idx = [], c = new Color();
  for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) {
    const x = G.x0 + i * G.dx, z = G.z0 + j * G.dx, y = heightAt(x, z) - sinkAt(x, z);
    colorAt(x, z, y, c); pos.push(x, y - curve(x, z), z); col.push(c.r, c.g, c.b); aux.push(0, 1);
  }
  for (let j = 0; j < G.nz - 1; j++) for (let i = 0; i < G.nx - 1; i++) {
    const x = G.x0 + i * G.dx, z = G.z0 + j * G.dx;
    if (holeAt(x, z) && holeAt(x + G.dx, z) && holeAt(x, z + G.dx) && holeAt(x + G.dx, z + G.dx)) continue;   // a finer mesh lies here
    const a = j * G.nx + i; idx.push(a, a + G.nx, a + 1, a + 1, a + G.nx, a + G.nx + 1);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('aux', new Float32BufferAttribute(aux, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// the city's ground seen from above, from its cell map: streets, yards and roofs' dust, gardens, open lots
export function cityCells() {
  const bin = atob(CITY.rle), cells = new Uint8Array(CITY.nx * CITY.nz); let k = 0;
  for (let i = 0; i < bin.length; i += 2) { const v = bin.charCodeAt(i), n = bin.charCodeAt(i + 1); cells.fill(v, k, k + n); k += n; }
  return cells;
}
function cityTexture(cells) {
  const S = 2, W = CITY.nx * S, H = CITY.nz * S, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const pal = [[176, 160, 134], [150, 140, 124], [70, 82, 52], [92, 92, 90], [150, 146, 136]];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const v = cells[(j >> 1) * CITY.nx + (i >> 1)], p = pal[v], n = (nA(i * 0.31, j * 0.31) - 0.5) * 26 + (nB(i * 0.05, j * 0.05) - 0.5) * 20, o = (j * W + i) * 4;
    d[o] = p[0] + n; d[o + 1] = p[1] + n; d[o + 2] = p[2] + n * 0.9; d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; t.wrapS = t.wrapT = ClampToEdgeWrapping; return t;
}

export function land(soil, rock, patch) {
  const group = [];
  // near: bearings 0..130 (the view and the phone's taller frame), 2 m to 1.3 km
  const near = polarGeometry(-5, 135, 420, 1.5, 1350, 230);
  const nm = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, map: soil.map, normalMap: soil.normalMap });
  nm.userData.rockMap = rock.map;
  nm.onBeforeCompile = (sh) => {
    sh.uniforms.rockMap = { value: rock.map }; sh.uniforms.rockN = { value: rock.normalMap };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; varying vec2 vAux; varying vec3 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAux = aux; vWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D rockMap; uniform sampler2D rockN; varying vec2 vAux; varying vec3 vWp;')
      .replace('#include <map_fragment>', `
        vec2 uA = vWp.xz / 4.0, uB = vWp.xz / 23.0 + 0.37;
        float far = smoothstep(150.0, 900.0, length(vWp.xz));
        vec3 sA = texture2D(map, uA).rgb, sB = texture2D(map, uB).rgb;
        vec3 soilT = mix(sA * 0.6 + sB * 0.4, sB, far);
        vec3 rkT = mix(texture2D(rockMap, vWp.xz / 6.0 + vec2(0.0, vWp.y * 0.12)).rgb, texture2D(rockMap, vWp.xz / 31.0).rgb, 0.5);
        vec3 det = mix(soilT, rkT, clamp(vAux.x * 1.4, 0.0, 1.0));
        diffuseColor.rgb *= mix(det * 1.18, vec3(1.0), far * 0.55);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 nt = texture2D(normalMap, uA).xyz * 2.0 - 1.0; vec3 nr = texture2D(rockN, vWp.xz / 6.0).xyz * 2.0 - 1.0;
        vec3 pt = mix(nt, nr, clamp(vAux.x * 1.4, 0.0, 1.0)) * (1.0 - far);
        vec3 nWd = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        vec3 tg = normalize(cross(vec3(0.0, 0.0, 1.0), nWd)), bt = cross(nWd, tg);
        normal = normalize((viewMatrix * vec4(normalize(nWd + (tg * pt.x + bt * pt.y) * 0.8), 0.0)).xyz);`);
  };
  patch(nm, 'near');
  const nearMesh = new Mesh(near, nm); nearMesh.receiveShadow = true; group.push(nearMesh);

  // the plain and the city's ground
  const cells = cityCells(), ctex = cityTexture(cells), [, MID, FAR] = GRIDS;
  const nearCover = (x, z) => { const r = Math.hypot(x, z), b = Math.atan2(x, -z) * 180 / Math.PI; return (r < 1300 && b > -3 && b < 133) ? 2.5 * Math.min(1, (1300 - r) / 60) : 0; };
  const mc = new Color(), plainA = srgb('#b8a687'), plainB = srgb('#a28f71'), hillC = srgb('#857a72');
  const mid = gridGeometry(MID, (x, z, y, c) => {
    const n = fbm(nB, x * 0.003, z * 0.003, 4); c.copy(plainA).lerp(plainB, n);
    if (y > 25) c.lerp(hillC, Math.min(1, (y - 25) / 60));
  }, nearCover, (x, z) => { const r = Math.hypot(x, z), b = Math.atan2(x, -z) * 180 / Math.PI; return r < 1150 && b > 2 && b < 128; });
  const cx1 = CITY.x0 + CITY.nx * CITY.cell, cz1 = CITY.z0 + CITY.nz * CITY.cell;
  const mm = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: ctex });
  mm.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <map_fragment>', `
        vec2 cu = vec2((vWp.x - ${CITY.x0.toFixed(1)}) / ${(cx1 - CITY.x0).toFixed(1)}, (vWp.z - ${CITY.z0.toFixed(1)}) / ${(cz1 - CITY.z0).toFixed(1)});
        float inC = step(0.0, cu.x) * step(cu.x, 1.0) * step(0.0, cu.y) * step(cu.y, 1.0);
        vec3 ct = texture2D(map, clamp(cu, 0.0, 1.0)).rgb;
        diffuseColor.rgb = mix(diffuseColor.rgb, ct, inC * 0.92);`);
  };
  patch(mm, 'mid');
  const midMesh = new Mesh(mid, mm); group.push(midMesh);

  const inMid = (x, z) => x > MID.x0 + 400 && x < MID.x1 - 400 && z > MID.z0 + 400 && z < MID.z1 - 400 ? 8 : 0;
  const far = gridGeometry(FAR, (x, z, y, c) => {
    const n = fbm(nC, x * 0.0004, z * 0.0004, 4); c.copy(plainA).lerp(plainB, n * 0.8);
    if (y > 40) c.lerp(hillC, Math.min(1, (y - 40) / 200)).multiplyScalar(0.9 + 0.2 * fbm(nC, x * 0.002, z * 0.002, 3)).lerp(srgb('#6d6566'), Math.min(1, Math.max(0, (y - 400) / 600)));
  }, inMid, (x, z) => x > MID.x0 + 200 && x < MID.x1 - 200 && z > MID.z0 + 200 && z < MID.z1 - 200);
  const fm = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  patch(fm, 'far');
  group.push(new Mesh(far, fm));
  return { meshes: group, cells };
}
