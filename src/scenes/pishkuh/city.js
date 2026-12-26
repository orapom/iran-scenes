// Torbat-e Heydarieh below: one house or more for each built 16 m cell of the city's cell map (data.js, an own coarse
// reading of satellite imagery inside a hand-traced outline), turned to the local street grid: mostly one and two
// storeys of brown brick and cream plaster under pale flat roofs, with a lower wing, a stair head and yard walls, taller
// along the main streets. The buildings one can pick out from the lookout are in landmarks.js. Gardens and the
// tree-lined streets as low tree masses. By night: windows lit at random, orange lamps along the main streets, whiter
// ones in the lanes, dimmer with distance.
import {
  BoxGeometry, InstancedMesh, InstancedBufferAttribute, MeshLambertMaterial, Object3D, Color, BufferGeometry,
  Float32BufferAttribute, Points, ShaderMaterial, AdditiveBlending, IcosahedronGeometry, Group,
} from 'three';
import { CITY } from './data.js';
import { heightAt, curve } from './grid.js';
import { cityCells } from './land.js';
import { MARKS } from './landmarks.js';
import { shared, hazy } from './shared.js';
import { rng } from '../../tex.js';
import { through } from '../../through.js';

export const meta = {
  id: 'pishkuh/city', name: { fa: 'شهر تربت حیدریه از دور', en: 'The city from afar' }, kind: 'building', place: 'pishkuh', made: 'code',
  size: { w: 9900, d: 8300, h: 160 }, sources: ['places/pishkuh/NOTES.md#city'], budget: { tris: 2200000 },
};
const B0 = 0, B1 = 118;         // bearings (compass degrees) of the city that can be seen from the park
export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const { U } = shared(ctx); yield; const cells = cityCells(); yield; const { nx, nz, cell, x0, z0 } = CITY; const r = rng(77); yield; const at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz) ? 0 : cells[j * nx + i]; yield;
  const seen = (x, z) => { const d = Math.hypot(x, z), b = Math.atan2(x, -z) * 180 / Math.PI; return d > 700 && d < 11000 && b > B0 && b < B1 && !(x < 860 && z > -790); }; yield;
  const mark = (x, z) => { for (const m of MARKS) if (Math.abs(x - m.c[0]) < m.clear && Math.abs(z - m.c[1]) < m.clear) return true; return false; }; yield;
  // local grid direction from the main streets around (their cells' spread), else the city's NNE grid
  const memo = new Map(); const angAt = (i, j) => {
    const key = (j >> 2) * 1000 + (i >> 2); if (memo.has(key)) return memo.get(key);
    let sxx = 0, szz = 0, sxz = 0, n = 0;
    for (let b = -9; b <= 9; b++) for (let a = -9; a <= 9; a++) if (at(i + a, j + b) === 3) { sxx += a * a; szz += b * b; sxz += a * b; n++; }
    const v = n < 6 ? 0.42 : 0.5 * Math.atan2(2 * sxz, sxx - szz); memo.set(key, v); return v;
  }; yield;
  const B = [], T = [], L = []; yield;
  const walls = ['#b79f82', '#b89e80', '#c9b496', '#d8cdb9', '#e4ded2', '#b39c83', '#bfa68a', '#d1bfa3', '#ece8df', '#ae9a86', '#c8bba8', '#a8937d', '#cbb08c', '#ddd3c2'].map((h) => new Color(h)); yield;
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) {
    const v = cells[j * nx + i]; if (!v) continue;
    const cx = x0 + (i + 0.5) * cell, cz = z0 + (j + 0.5) * cell; if (!seen(cx, cz) || mark(cx, cz)) continue;
    const d = Math.hypot(cx, cz);
    if (v === 2) { const e = d < 1500 ? 0.55 : 1, n = 1 + Math.floor(r() * 2.4 / e); for (let k = 0; k < n; k++) { const x = cx + (r() - 0.5) * 15, z = cz + (r() - 0.5) * 15; T.push([x, heightAt(x, z), z, (4 + r() * 6) * e, r()]); } continue; }
    if (v === 3) {                                     // a main street: its lamps, and street trees on the boulevards
      if (r() < 0.8) L.push([cx + (r() - 0.5) * 12, heightAt(cx, cz) + 9, cz + (r() - 0.5) * 12, r() < 0.78 ? 0 : 1, 1.1]);
      if (r() < 0.45) { const x = cx + (r() - 0.5) * 14, z = cz + (r() - 0.5) * 14; T.push([x, heightAt(x, z), z, 5 + r() * 5, r()]); }
      continue;
    }
    if (r() < 0.08) { if (r() < 0.6) { const x = cx + (r() - 0.5) * 8, z = cz + (r() - 0.5) * 8; T.push([x, heightAt(x, z), z, 4 + r() * 5, r()]); } continue; }
    let main = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (at(i + a, j + b) === 3) main++;
    const q = r(); let fl = q < 0.5 ? 1 : q < 0.87 ? 2 : q < 0.955 ? 3 : q < 0.985 ? 4 : 5; if (main && r() < 0.45) fl = Math.min(6, fl + 1 + Math.floor(r() * 2)); if (v === 4) fl = 3 + Math.floor(r() * 4);
    const h = fl * 3.15 + 0.7, ang = angAt(i, j) + (r() < 0.08 ? (r() - 0.5) * 0.5 : 0), ca = Math.cos(ang), sa = Math.sin(ang), w = 9 + r() * 5.5, dd = 8 + r() * 5;
    const x = cx + (r() - 0.5) * 5, z = cz + (r() - 0.5) * 5, y = heightAt(x, z), c = walls[Math.floor(r() * walls.length)].clone().multiplyScalar(0.88 + r() * 0.2), seed = r(), off = (u, t) => [x + u * ca + t * sa, z - u * sa + t * ca];
    B.push({ x, y, z, w, h, d: dd, ang, c, seed, shop: main ? 1 : 0 });
    if (d < 3200) {                                     // the lower wing across the yard, and the stair head on the roof
      if (r() < 0.75) { const s = r() < 0.5 ? -1 : 1, wh = fl > 1 && r() < 0.4 ? 6.6 : 3.4, [a, b] = off((r() - 0.5) * 4, s * (dd / 2 + 2.6)); B.push({ x: a, y, z: b, w: w * (0.6 + r() * 0.5), h: wh, d: 5 + r() * 2, ang, c: r() < 0.6 ? c : walls[Math.floor(r() * walls.length)], seed: r(), shop: 0 }); }
      if (fl > 1 && d < 2300 && r() < 0.6) { const [a, b] = off((r() - 0.5) * w * 0.5, (r() - 0.5) * dd * 0.5); B.push({ x: a, y: y + h - 0.4, z: b, w: 3.2, h: 2.6, d: 3.6, ang, c, seed: 0.001, shop: 0 }); }
    }
    if (r() < (main ? 0.3 : 0.2)) L.push([x + (r() - 0.5) * 15, y + 3.5 + r() * 3, z + (r() - 0.5) * 15, r() < 0.5 ? 1 : r() < 0.6 ? 0 : 2, 0.35 + r() * 0.35]);   // yard and lane lights
    if (r() < 0.2) { const [a, b] = off(w * 0.7, dd * 0.6); T.push([a, y, b, 3.5 + r() * 5, r()]); }
  } yield; } yield;

  // ---- buildings: one instanced unit box, facades drawn in the shader
  const g = new BoxGeometry(1, 1, 1); yield; g.translate(0, 0.5, 0); yield; g.setIndex([...g.index.array].filter((_, i) => i < 18 || i >= 24)); yield; g.clearGroups(); yield;   // no undersides
  const m = new MeshLambertMaterial(); yield;
  const o = new Object3D(); const root = new Group(); const TX = Math.ceil(nx * cell / 1500); yield; const tile = (x, z) => Math.floor((z - z0) / 1500) * TX + Math.floor((x - x0) / 1500); const tiles = [...new Set(B.concat(T.map((t) => ({ x: t[0], z: t[2] }))).map((b) => tile(b.x, b.z)))]; yield;
  // one draw for each 1.5 km square, so what is out of the frame is not drawn
  for (const q of tiles) {
    const L0 = B.filter((b) => tile(b.x, b.z) === q); if (!L0.length) continue;
    const gq = g.clone(), box = new Float32Array(L0.length * 4), mesh = new InstancedMesh(gq, m, L0.length);
    L0.forEach((b, k) => {
      o.position.set(b.x, b.y - 1 - curve(b.x, b.z), b.z); o.rotation.set(0, b.ang, 0); o.scale.set(b.w, b.h + 1, b.d); o.updateMatrix();
      mesh.setMatrixAt(k, o.matrix); mesh.setColorAt(k, b.c); box.set([b.w, b.h + 1, b.d, b.seed + b.shop * 2], k * 4);
    });
    gq.setAttribute('aBox', new InstancedBufferAttribute(box, 4)); mesh.computeBoundingSphere(); mesh.castShadow = mesh.receiveShadow = false; root.add(mesh);
   yield; } yield;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = U.uNight; sh.uniforms.uLamps = U.uLamps;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aBox; varying vec3 vFc; varying vec4 vBox; varying float vDist;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vBox = aBox;
        vec3 lp = position;
        vFc = abs(normal.x) > 0.5 ? vec3(lp.z * aBox.z, lp.y * aBox.y, 0.0) : abs(normal.z) > 0.5 ? vec3(lp.x * aBox.x, lp.y * aBox.y, 0.0) : vec3(lp.x * aBox.x, lp.z * aBox.z, 1.0);
        vDist = length((modelMatrix * instanceMatrix * vec4(position, 1.0)).xz);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uNight; uniform float uLamps; varying vec3 vFc; varying vec4 vBox; varying float vDist;
        float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float seed = fract(vBox.w); float shop = step(1.5, vBox.w);
        vec3 winGlow = vec3(0.0);
        if (vFc.z > 0.5) {
          // the flat roof: bitumen and dust, a parapet's pale rim
          vec2 rp = vFc.xy; float edge = min(vBox.x * 0.5 - abs(rp.x), vBox.z * 0.5 - abs(rp.y));
          // most roofs are pale mastic or white-washed, some brown mud plaster, a few grey bitumen
          float k = hsh(vec2(seed * 91.7, 3.1)); vec3 rc = k < 0.62 ? vec3(0.72, 0.69, 0.64) : k < 0.86 ? vec3(0.5, 0.43, 0.35) : vec3(0.4, 0.4, 0.4);
          diffuseColor.rgb = mix(rc * (0.88 + 0.24 * hsh(vec2(seed, 7.7))), diffuseColor.rgb, step(edge, 0.35));
          diffuseColor.rgb *= 0.92 + 0.1 * hsh(floor(rp * 0.4) + seed) * step(vDist, 2500.0);
        } else {
          vec2 fc = vFc.xy; vec2 cellW = vec2(3.3, 3.2);
          vec2 id = floor(fc / cellW); vec2 f = fract(fc / cellW);
          float floors = floor((vBox.y - 1.6) / 3.2);
          float isWin = step(0.34, f.x) * step(f.x, 0.66) * step(0.36, f.y) * step(f.y, 0.74) * step(0.5, id.y) * step(id.y, floors) * step(0.25, hsh(id + seed * 7.0));
          vec2 fw = fwidth(fc / cellW); float fine = 1.0 - smoothstep(0.25, 0.6, max(fw.x, fw.y));
          float cover = 0.1;
          float w = mix(cover, isWin, fine);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.2, 0.21), w * 0.5);
          diffuseColor.rgb *= 0.9 + 0.1 * smoothstep(0.0, 3.0, fc.y) - 0.06 * hsh(vec2(floor(fc.x * 0.7), seed));
          float base = step(fc.y, 1.2);                                  // the footing and the shopfronts' dark glass
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.7, base * 0.6);
          // night: some windows lit, warm or cool; the shopfronts on the main streets bright
          float lit = step(hsh(id * 1.37 + seed * 13.0), 0.2) * isWin;
          vec3 wc = mix(vec3(1.0, 0.72, 0.42), vec3(0.85, 0.9, 1.0), step(0.7, hsh(id + seed)));
          winGlow = wc * mix(cover * 0.22, lit * 0.8, fine) * (1.0 - 0.6 * smoothstep(1500.0, 7000.0, vDist));
          winGlow += shop * step(fc.y, 3.0) * step(0.6, fc.y) * vec3(1.0, 0.9, 0.75) * 0.5;
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += winGlow * uLamps;`);
  }; yield;
  hazy(m); yield;

  // ---- trees of the gardens and boulevards: low crowns (two blobs each)
  const tm = hazy(new MeshLambertMaterial()); yield; const trees = new Group(); const tc = new Color(); const greens = ['#4a5636', '#59653d', '#6a7348', '#3f4b30', '#757c50'].map((h) => new Color(h)); yield;
  for (const [near, detail] of [[true, 1], [false, 0]]) { for (const q of tiles) {
    const tg = new IcosahedronGeometry(1, detail), p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.85 + 0.3 * Math.abs(Math.sin(p.getX(i) * 12.9 + p.getY(i) * 7.3 + p.getZ(i) * 5.1)), n = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, n[0] * k, n[1] * k * 0.9 + 0.9, n[2] * k); tg.attributes.normal.setXYZ(i, ...n); }
    const list = T.filter((t) => (Math.hypot(t[0], t[2]) < 2300) === near && tile(t[0], t[2]) === q); if (!list.length) continue; const im = new InstancedMesh(tg, tm, list.length);
    list.forEach((t, k) => { const s = t[3] * 0.5; o.position.set(t[0], t[1] - curve(t[0], t[2]) + t[3] * 0.1, t[2]); o.rotation.set(0, t[4] * 6, 0); o.scale.set(s, t[3] * 0.44, s); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, tc.copy(greens[Math.floor(t[4] * 5) % 5])); });
    im.computeBoundingSphere(); trees.add(im);
  } yield; } yield;

  // ---- night lights: points that keep a few pixels' size, dimming into the haze
  const lp = new Float32Array(L.length * 3); const lc = new Float32Array(L.length * 3); const ls = new Float32Array(L.length); yield;
  const kinds = [new Color(1.0, 0.6, 0.24), new Color(0.92, 0.95, 1.0), new Color(1.0, 0.78, 0.5)]; yield;
  L.forEach((l, k) => { lp.set([l[0], l[1] - curve(l[0], l[2]), l[2]], k * 3); const c = kinds[l[3]]; lc.set([c.r, c.g, c.b], k * 3); ls[k] = l[4] * (0.7 + r() * 0.6); }); yield;
  const pg = new BufferGeometry(); yield; pg.setAttribute('position', new Float32BufferAttribute(lp, 3)); yield; pg.setAttribute('color', new Float32BufferAttribute(lc, 3)); yield; pg.setAttribute('aSize', new Float32BufferAttribute(ls, 1)); yield;
  const pm = new ShaderMaterial({
    uniforms: { uOn: U.uLamps, uPx: U.uPx, uHaze: U.uHaze },
    vertexShader: `attribute float aSize; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uPx; uniform float uHaze;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = -mv.z; gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (1.2 + aSize * 2.4) * (0.7 + 900.0 / (d + 900.0));
        vA = aSize * (0.25 + 0.75 * exp(-d * 0.00035)); vC = color; }`,
    fragmentShader: `uniform float uOn; varying vec3 vC; varying float vA;
      void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float r = dot(p, p); if (r > 1.0) discard; float k = exp(-r * 4.0) + 0.35 * exp(-r * 1.2);
        gl_FragColor = vec4(vC * k * vA * uOn * 1.6, 1.0); }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  }); yield;
  const lights = new Points(pg, pm); yield; lights.frustumCulled = false; yield; lights.renderOrder = 5; yield;
  root.add(trees, lights); yield; root.userData = { count: { buildings: B.length, trees: T.length, lights: L.length }, applyColors: () => { lights.visible = U.uLamps.value > 0.01; } }; yield; return root;
}
