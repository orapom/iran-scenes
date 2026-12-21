// Torbat-e Heydarieh below: one building per built 16 m cell of the city's cell map (data.js, my own coarse reading
// of satellite imagery inside a hand-traced outline), turned to the local street grid, mostly one and two storeys of
// beige brick and cream stone with flat roofs, three to five along the main streets, and the tall housing blocks of
// the north-west where they stand. Gardens and the tree-lined boulevards as low tree masses. By night: windows lit
// at random, sodium-orange lamps along the main streets, whiter LED in the lanes and a scatter of yard lights.
import {
  BoxGeometry, InstancedMesh, InstancedBufferAttribute, MeshStandardMaterial, Object3D, Color, BufferGeometry,
  Float32BufferAttribute, Points, ShaderMaterial, AdditiveBlending, IcosahedronGeometry,
} from 'three';
import { CITY } from './data.js';
import { heightAt, curve } from './grid.js';
import { rng } from '../../tex.js';

const B0 = 22, B1 = 108;          // bearings (compass degrees) of the city that can be seen from the lookout
export function city(cells, patch, U) {
  const { nx, nz, cell, x0, z0 } = CITY, r = rng(77), at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz) ? 0 : cells[j * nx + i];
  const seen = (x, z) => { const d = Math.hypot(x, z), b = Math.atan2(x, -z) * 180 / Math.PI; return d > 300 && d < 11000 && b > B0 && b < B1; };
  // local grid direction from the main streets around (their cells' spread), else the city's NNE grid
  const angAt = (i, j) => {
    let sxx = 0, szz = 0, sxz = 0, n = 0;
    for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) if (at(i + a, j + b) === 3) { sxx += a * a; szz += b * b; sxz += a * b; n++; }
    if (n < 4) return 0.32;
    return 0.5 * Math.atan2(2 * sxz, sxx - szz);
  };
  const B = [], T = [], L = [];
  const pal = ['#ddd7cc', '#cdc2ae', '#e8e4dc', '#b9aa94', '#d2c3aa', '#ab9f8d', '#d8cdbc', '#eeebe4', '#c0b19b', '#a0968a', '#d6d0c6', '#e2d6c2'].map((h) => new Color(h));
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const v = cells[j * nx + i]; if (!v) continue;
    const cx = x0 + (i + 0.5) * cell, cz = z0 + (j + 0.5) * cell; if (!seen(cx, cz)) continue;
    const d = Math.hypot(cx, cz);
    if (v === 2 && d < 800) continue;   // near gardens: too close for blob crowns
    if (v === 2) {   // gardens, orchards: two or three crowns
      const n = 1 + Math.floor(r() * 2.2);
      for (let k = 0; k < n; k++) { const x = cx + (r() - 0.5) * 14, z = cz + (r() - 0.5) * 14; T.push([x, heightAt(x, z), z, 5 + r() * 7, r()]); }
      continue;
    }
    if (v === 3) {   // a main street: its lamps, and street trees on the boulevards
      const s = r() < 0.8 ? 0 : 1; for (let k = 0; k < 2; k++) L.push([cx + (r() - 0.5) * 14, heightAt(cx, cz) + 9, cz + (r() - 0.5) * 14, s, 1.35]);
      if (d > 800 && r() < 0.35) { const x = cx + (r() - 0.5) * 12, z = cz + (r() - 0.5) * 12; T.push([x, heightAt(x, z), z, 6 + r() * 5, r()]); }
      continue;
    }
    // a built cell: one house or block (12 % left open as yards and plots)
    if (r() < 0.12) { if (d > 800 && r() < 0.4) { const x = cx + (r() - 0.5) * 8, z = cz + (r() - 0.5) * 8; T.push([x, heightAt(x, z), z, 4 + r() * 4, r()]); } continue; }
    let main = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (at(i + a, j + b) === 3) main++;
    const tall = v === 4, q = r();
    let fl = q < 0.28 ? 1 : q < 0.68 ? 2 : q < 0.84 ? 3 : q < 0.94 ? 4 : q < 0.985 ? 5 : 6 + Math.floor(r() * 3);   // the wide photos: many four- to six-storey blocks among the houses
    if (main) fl = Math.max(fl, 2 + Math.floor(r() * 3));
    if (tall) fl = 6 + Math.floor(r() * 7);
    const h = fl * 3.2 + 0.9 + r() * 0.6, w = tall ? 22 + r() * 8 : 10 + r() * 5, dd = tall ? 12 + r() * 4 : 11 + r() * 5;
    const ang = angAt(i, j) + (r() < 0.1 ? (r() - 0.5) * 0.4 : 0);
    const x = cx + (r() - 0.5) * 3, z = cz + (r() - 0.5) * 3, y = heightAt(x, z);
    const c = pal[Math.floor(r() * pal.length)].clone().multiplyScalar(0.92 + r() * 0.14);
    B.push({ x, y, z, w, h, d: dd, ang, c, seed: r(), shop: main ? 1 : 0, fl });
    if (r() < (main ? 0.25 : 0.1)) L.push([x + (r() - 0.5) * 14, y + 3 + r() * 3, z + (r() - 0.5) * 14, r() < 0.55 ? 1 : 2, 0.55]);   // yard and lane lights
    if (d < 2500 && r() < 0.05) T.push([x + 7, y, z + 7, 5 + r() * 5, r()]);
  }

  // ---- buildings: one instanced unit box, facades drawn in the shader
  const g = new BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0);
  const m = new MeshStandardMaterial({ roughness: 0.92, metalness: 0 });
  const box = new Float32Array(B.length * 4), o = new Object3D();
  const mesh = new InstancedMesh(g, m, B.length);
  B.forEach((b, k) => {
    o.position.set(b.x, b.y - 1 - curve(b.x, b.z), b.z); o.rotation.set(0, b.ang, 0); o.scale.set(b.w, b.h + 1, b.d); o.updateMatrix();
    mesh.setMatrixAt(k, o.matrix); mesh.setColorAt(k, b.c); box.set([b.w, b.h + 1, b.d, b.seed + b.shop * 2], k * 4);
  });
  g.setAttribute('aBox', new InstancedBufferAttribute(box, 4));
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
          diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.78, 0.76, 0.74), diffuseColor.rgb * 1.05, step(edge, 0.45));
          diffuseColor.rgb *= 0.92 + 0.12 * hsh(floor(rp * 0.5) + seed);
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
          winGlow = wc * mix(cover * 0.3, lit, fine) * 1.4;
          winGlow += shop * step(fc.y, 3.0) * step(0.6, fc.y) * vec3(1.0, 0.92, 0.8) * 1.2;
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += winGlow * uLamps;`);
  };
  patch(m, 'city');
  mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false;   // beyond the shadow box: no shadow lookups

  // ---- trees of the gardens and boulevards: low crowns (two blobs each)
  const tg = new IcosahedronGeometry(1, 1); { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.85 + 0.3 * Math.abs(Math.sin(i * 12.9898)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.9 + 0.9, p.getZ(i) * k); } tg.computeVertexNormals(); }
  const tm = new MeshStandardMaterial({ roughness: 1, metalness: 0, flatShading: false });
  patch(tm, 'citytrees');
  const trees = new InstancedMesh(tg, tm, T.length), tc = new Color(), greens = ['#3f4a2b', '#4b5532', '#56603a', '#36402a', '#5d6440'].map((h) => new Color(h));
  T.forEach((t, k) => {
    const s = t[3] * 0.42; o.position.set(t[0], t[1] - curve(t[0], t[2]) + t[3] * 0.15, t[2]); o.rotation.set(0, t[4] * 6, 0); o.scale.set(s, t[3] * 0.4, s); o.updateMatrix();
    trees.setMatrixAt(k, o.matrix); trees.setColorAt(k, tc.copy(greens[Math.floor(t[4] * 5) % 5]));
  });
  trees.frustumCulled = false;

  // ---- night lights: points that keep a few pixels' size, dimming into the haze
  const lp = new Float32Array(L.length * 3), lc = new Float32Array(L.length * 3), ls = new Float32Array(L.length);
  const kinds = [new Color(1.0, 0.6, 0.24), new Color(0.92, 0.95, 1.0), new Color(1.0, 0.78, 0.5)];
  L.forEach((l, k) => { lp.set([l[0], l[1] - curve(l[0], l[2]), l[2]], k * 3); const c = kinds[l[3]]; lc.set([c.r, c.g, c.b], k * 3); ls[k] = l[4] * (0.7 + r() * 0.6); });
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(lp, 3)); pg.setAttribute('color', new Float32BufferAttribute(lc, 3)); pg.setAttribute('aSize', new Float32BufferAttribute(ls, 1));
  const pm = new ShaderMaterial({
    uniforms: { uOn: U.uLamps, uPx: U.uPx, uHaze: U.uHaze },
    vertexShader: `attribute float aSize; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uPx; uniform float uHaze;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = -mv.z; gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (1.6 + aSize * 2.6) * (0.7 + 900.0 / (d + 900.0));
        vA = aSize * exp(-d * uHaze); vC = color; }`,
    fragmentShader: `uniform float uOn; varying vec3 vC; varying float vA;
      void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float r = dot(p, p); if (r > 1.0) discard; float k = exp(-r * 4.0) + 0.35 * exp(-r * 1.2);
        gl_FragColor = vec4(vC * k * vA * uOn * 1.6, 1.0); }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
  const lights = new Points(pg, pm); lights.frustumCulled = false; lights.renderOrder = 5;
  return { meshes: [mesh, trees, lights], count: { buildings: B.length, trees: T.length, lights: L.length } };
}
