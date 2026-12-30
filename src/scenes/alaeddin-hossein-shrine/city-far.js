// The city beyond the mapped quarter, as the drone frames show it (v-vwb408k-0, v-f808m1q-161): flat roofs close together, wall to wall along
// narrow lanes, pale and grey-brown, a taller block here and there, dark crowns of trees in the yards, water tanks and coolers on the roofs.
// No single house has a source (D); density, colour and height follow the frames. Lanes bend a little and the grid turns with the distance.
import { BoxGeometry, Color, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D } from 'three';
import { rng } from '../../tex.js';
import { NOISE } from './houses.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/city-far', name: { fa: 'شهر دورتر', en: 'The city beyond the quarter' },
  kind: 'terrain', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 3400, d: 3400, h: 18 },
  sources: ['drone frames v-vwb408k-0, v-f808m1q-161 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-streets'],
  budget: { tris: 130000 },
};
const INNER = 226;
// ten sectors in three rings
const ROUND = 10, SECTORS = ROUND * 3, sector = (x, z) => { const d = Math.hypot(x, z); return (d < 480 ? 0 : d < 880 ? 1 : 2) * ROUND + Math.floor((Math.atan2(z, x) / Math.PI + 1) * ROUND / 2) % ROUND; };
export function build({ phone = false, uLamp = { value: 0 }, yards = [] } = {}) {
  const G = new Group(), r = rng(77), R = (a, b) => a + (b - a) * r(), H = [], T = [...yards], K = []; G.name = 'city-far';
  // rows of houses back to back between lanes; cells grow with the distance, so far roofs are few and large
  for (const [d0, d1, cx, cz] of [[INNER, 470, 13, 24], [470, 860, 21, 38], [860, 1650, 46, 80]]) {
    const n = Math.ceil(d1 / cx), m = Math.ceil(d1 / cz);
    for (let j = -m; j <= m; j++) for (let i = -n; i <= n; i++) for (const s of [-1, 1]) {
      const u = i * cx + (j % 2) * cx * 0.4, v = j * cz, d = Math.hypot(u, v); if (d > d1 * 1.12 || d < d0 * 0.8) continue;
      const bend = 0.12 * Math.sin(u / 210) + 0.1 * Math.sin(v / 170), x = u + v * bend * 0.4, z = v + s * cz * 0.225 + u * bend, D = Math.hypot(x, z);
      if ((d0 > INNER ? D < d0 : Math.abs(x) < d0 && Math.abs(z) < d0) || D > d1 || (i % 11 === 0 && r() < 0.9)) continue;   // wider streets now and then
      const q = r(); if (q < 0.1) { T.push([x, z, R(4, 8), cx]); continue; }   // a yard with its tree
      const w = cx * R(0.93, 1.02), l = cz * R(0.38, 0.47), h = q < 0.6 ? R(3.3, 4.6) : q < 0.94 ? R(6.2, 8) : R(9.5, d0 > 800 ? 18 : 14); H.push([x, z + s * (cz * 0.225 - l / 2) * 0.5, w, h, l, bend * 0.7]);
      if (r() < 0.34) T.push([x + R(-3, 3), z - s * l * 0.5, R(5, 11), cx * 0.95]); if (d1 < 500 && !phone && r() < 0.55) K.push([x + R(-3.5, 3.5), h, z + R(-2.5, 2.5), r()]);
    }
  }
  const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), n = box.attributes.normal, c = new Float32Array(n.count * 3); for (let i = 0; i < n.count; i++) c.set(n.getY(i) > 0.5 ? [0.86, 0.85, 0.83] : [1, 0.97, 0.9], i * 3); box.setAttribute('color', new Float32BufferAttribute(c, 3));
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uLamp = uLamp; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vL; varying vec4 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (instanceMatrix * vec4(position, 1.0)).xyz; vL = normal; vR = vec4(position.xz * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz)), length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vL; varying vec4 vR; uniform float uLamp; float wG = 0.0; ' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
      if (vL.y < 0.5) { diffuseColor.rgb *= 0.5 + 0.5 * smoothstep(-0.5, 5.0, vW.y); vec2 q = vec2((abs(vL.x) > 0.5 ? vW.z : vW.x) / 3.3, vW.y / 3.2), f = fract(q); float rd = fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 43758.5), aa = fwidth(q.x) + fwidth(q.y);
        float win = step(abs(f.x - 0.5), 0.19) * step(abs(f.y - 0.55), 0.22) * step(0.4, rd) * smoothstep(1.0, 0.25, aa); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.13, 0.14), win * 0.8); wG = win * step(0.8, rd); }
      else { vec2 e = vR.zw * 0.5 - abs(vR.xy); float d = min(e.x, e.y), px = length(fwidth(vR.xy)), sd = hh(floor(vR.zw * 37.0)); vec3 c = diffuseColor.rgb * mix(vec3(0.8, 0.84, 0.92), vec3(1.14, 1.05, 0.92), sd); c *= 0.88 + 0.2 * hh(vec2(floor(vR.x), sd * 9.0)) * (1.0 - smoothstep(0.3, 1.0, px)); c *= 0.84 + 0.3 * hn(vR.xy * 0.4 + sd * 50.0);
        c *= mix(1.0, 0.62, smoothstep(0.24, 0.3, d) * smoothstep(1.3, 0.35, d) * step(vR.y, 0.0)); c = mix(c, vec3(0.62, 0.6, 0.55), 1.0 - smoothstep(0.24, 0.24 + px, d));
        vec2 o = vec2((sd - 0.5) * 0.3, (hh(vR.zw * 11.0) - 0.5) * 0.24) * vR.zw, q = abs(vR.xy - o) - vR.zw * vec2(0.17, 0.2); float ct = max(q.x, q.y); if (sd < 0.62) { c = mix(c, vec3(0.6, 0.58, 0.53), smoothstep(0.3 + px, 0.3, ct)); c = mix(c, mix(vec3(0.1, 0.1, 0.095), vec3(0.4, 0.36, 0.3), smoothstep(-0.3, 0.5, (vR.y - o.y) / vR.w * 4.0)), smoothstep(px, 0.0, ct)); }
        diffuseColor.rgb = c; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * (wG * vec3(1.0, 0.72, 0.38) * 0.6 + diffuseColor.rgb * vec3(1.0, 0.7, 0.42) * 0.04 * exp(-vW.y * 0.2));'); };
  const o = new Object3D(), col = new Color(), put = (name, g, m, L, f) => {
    // in pieces round the shrine, each a mesh of its own: only those before the eye are sent to the card
    const S = Array.from({ length: SECTORS }, () => []); L.forEach((e, i) => { o.rotation.set(0, 0, 0); f(e, i); o.updateMatrix(); S[sector(e[0], name === 'far-roof-things' ? e[2] : e[1])].push([o.matrix.clone(), col.clone()]); });
    S.forEach((q, k) => { if (!q.length) return; const im = new InstancedMesh(g, m, q.length); q.forEach(([a, c], i) => { im.setMatrixAt(i, a); im.setColorAt(i, c); }); im.computeBoundingSphere(); im.userData.noCollide = true; im.name = `${name}-${k}`; G.add(im); }); };
  put('far-houses', box, mat, H, ([x, z, w, h, l, a]) => { o.position.set(x, -0.2, z); o.rotation.y = -a; o.scale.set(w, h, l); { const v = r(); col.setHSL(0.085 + r() * 0.03, 0.02 + r() * 0.13, v < 0.3 ? 0.2 + r() * 0.12 : v < 0.8 ? 0.36 + r() * 0.2 : 0.62 + r() * 0.16); }   /* dark, middle and white roofs side by side (v-vwb408k-105.2, -108.8) */; });
  // lumpy crowns: finer ones, with darker hollows, for the near quarter
  const crown = (n) => { const g = new IcosahedronGeometry(0.5, n), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], b = Math.abs(Math.sin(x * 9 + y * 13 + z * 7)), f = n > 2 ? 0.5 + 0.5 * Math.sin(x * 43 + z * 17) * Math.sin(y * 39 + x * 11) * Math.sin(z * 41 + y * 13) : 0.5, k = 0.82 + 0.24 * b + 0.22 * (f - 0.5); p.setXYZ(i, x * k, y * k, z * k); c.fill(0.45 + 0.55 * b * (0.4 + 1.2 * f), i * 3, i * 3 + 3); } g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }, green = new MeshStandardMaterial({ roughness: 1, vertexColors: true }), near = T.slice(0, yards.length), tree = ([x, z, h, s]) => { const w = Math.min(s * 0.75, h * R(0.7, 1)); o.position.set(x, h * 0.58, z); o.rotation.y = r() * 6; o.scale.set(w, h * 0.85, w); col.setRGB(0.075 + r() * 0.045, 0.105 + r() * 0.05, 0.05); }; if (near.length) put('near-crowns', crown(phone ? 2 : 6), green, near, tree); put('far-trees', crown(1), green, T.slice(yards.length), tree);
  if (K.length) put('far-roof-things', new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new MeshStandardMaterial({ roughness: 0.7 }), K, ([x, y, z, q]) => { o.position.set(x, y - 0.2, z); if (q < 0.4) { o.scale.set(1.1, 1.1, 1.1); col.set('#b9c4ca'); } else if (q < 0.7) { o.scale.set(1.3, 1.5, 1.3); col.set('#d7d9d6'); } else { o.scale.set(2.6, 2.3, 3); col.setHSL(0.09, 0.16, 0.56); } });
  return G;
}
