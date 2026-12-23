// The gorge's riverside trees and shrubs, twig by twig for close by: several leaning stems, branches drooping from them, twigs with narrow
// leaves (sprig-tex.js) along each (f148, f308: willow, oleander and tamarisk at the water, grey-green, seen through). One unit shape 1 high,
// its crown 1 in radius, scaled for each; from afar its own pictures stand in for it (impostor.js).
import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, MeshBasicMaterial, Group, InstancedMesh, Object3D, Color, Vector3 } from 'three';
import { WIND, LEAFLIT, crownGeo } from '../landscape.js';
import { sprigTex, at } from './sprig-tex.js';
import { photograph, farMat, card, done } from './impostor.js';
import { mulberry } from '../palace/plan.js';

export const meta = {
  id: 'bishapur/gorge-willow', name: { fa: 'بید و گز کنار آب', en: 'Willow and tamarisk by the water' },
  kind: 'tree', place: 'bishapur', made: 'code', size: { w: 4, d: 4, h: 4.5 },
  sources: ['f148', 'f156', 'f308', 'b101'], budget: { tris: 36000 },
};
// what both kinds of tree are put together from: limbs of bark, and cards with a twig on them (sprig-tex.js)
export function kit(r) {
  const P = [], N = [], C = [], T = [], U = [], I = [], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const put = (p, n, c, t, u) => { P.push(...p); N.push(...n); C.push(...c); T.push(t); U.push(...u); return T.length - 1; };
  const limb = (a, b, w0, w1, M = 5) => { const d = unit(add(b, a, -1)), u = unit(cross(d, [0.3, 0.2, 0.9])), v = cross(d, u), s = 0.8 + r() * 0.4, k = [0.95 * s, 0.7 * s, 1.12 * s], l = Math.hypot(...add(b, a, -1)); let o = -1; for (let i = 0; i <= M; i++) { const q = i / M * 6.283, n = add(add([0, 0, 0], u, Math.cos(q)), v, Math.sin(q)), x = put(add(a, n, w0), n, k, a[1] * a[1] * 0.3, at(3, i / M, 0)), y = put(add(b, n, w1), n, k, b[1] * b[1] * 0.3, at(3, i / M, Math.min(1, l * 2))); if (o >= 0) I.push(o, x, o + 1, o + 1, x, y); o = x; } };
  // a card: its lower middle at p, growing along d, L long, W wide, bent back a little on the way; n: the way its leaves catch the light
  const card = (kind, p, d, L, W, n, c, t) => { const w = unit(cross(d, [r() - 0.5, r() - 0.5, r() - 0.5])), f = cross(w, d), m = add(add(p, d, L * 0.5), f, L * 0.07), e = add(p, d, L), o = T.length; [[p, 0], [m, 0.5], [e, 1]].forEach(([q, v]) => { put(add(q, w, -W / 2), n, c, t * (0.6 + 0.4 * v), at(kind, 0, v)); put(add(q, w, W / 2), n, c, t * (0.6 + 0.4 * v), at(kind, 1, v)); }); I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4, o + 4, o + 3, o + 5); };
  const done = () => { const g = new BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aT', T, 1], ['uv', U, 2]]) g.setAttribute(k, new Float32BufferAttribute(v, n)); g.setIndex(I); return g; };
  return { add, unit, cross, limb, card, done };
}
// kind: the twig's picture (0 willow, 2 tamarisk); size: a card's length against the tree's height; low: 1 for a shrub, leafy down to the ground
export function willowGeo(seed, { twigs = 260, per = 10, size = 0.085, kind = 0, stems = 5, low = 0 } = {}) {
  const r = mulberry(seed), { add, unit, limb, card, done } = kit(r), nodes = [];
  for (let s = 0; s < stems; s++) { const a = s / stems * 6.283 + r() * 0.8, short = low ? r() : 0, o = 0.12 + r() * 0.3 + short * 0.22, tall = 0.66 + r() * 0.24 - short * 0.42; let p = [Math.cos(a) * (0.04 + low * 0.2), -0.03, Math.sin(a) * (0.04 + low * 0.2)], w = low ? 0.014 : 0.022; for (let i = 1; i <= 4; i++) { const h = Math.pow(i / 4, 1 + low * 0.5) * tall, q = [Math.cos(a + r() * 0.5 - 0.25) * o * Math.pow(i / 4, 1.3) * 1.7, h, Math.sin(a + r() * 0.5 - 0.25) * o * Math.pow(i / 4, 1.3) * 1.7]; limb(p, q, w, w * 0.7); p = q; w *= 0.7; if (i > 1 || low) nodes.push(q); if (i > 1) nodes.push(q); } }
  for (let t = 0; t < twigs; t++) {
    const b = nodes[Math.floor(r() * nodes.length)], a = r() * 6.283, e = r() * 1.2 - 0.2, l = (0.24 + r() * 0.4) * (low ? 0.62 + 0.3 * r() : 1), m = 4, seg = l / m, shade = 0.72 + r() * 0.45; let p = b, d = unit([Math.cos(a), 0.3 + e, Math.sin(a)]); 
    for (let i = 0; i < m; i++) { d = unit(add(d, [0, -0.17, 0])); for (let k = 0; k < per / m; k++) { const c = add(p, d, r() * seg * (i === m - 1 ? 0.3 : 1)); if (low && Math.hypot(c[0], c[2]) > 0.95 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(c[1] - 0.3) / 0.68, 2)))) continue; if (c[1] < (low ? 0.05 : 0.16)) continue; const sd = unit(add([r() - 0.5, (kind ? 0.55 : 0.1) - r() * 0.45, r() - 0.5], d, 0.75)), L = size * (0.75 + r() * 0.6), out = unit([c[0] * 1.1 + (r() - 0.5) * 0.5, (c[1] - 0.4) * 1.3 + 0.3, c[2] * 1.1 + (r() - 0.5) * 0.5]), g = shade * Math.min(1, 0.34 + 0.8 * Math.hypot(c[0], (c[1] - 0.5) * 1.6, c[2])) * (0.8 + r() * 0.4); card(kind, c, sd, L, L * 0.9, out, [g * (0.95 + r() * 0.15), g, g * 0.92], 0.3 + c[1]); } const e2 = add(p, d, seg); if (i < 3 && (!low || t % 3 === 0)) limb(p, e2, 0.0042 - i * 0.001, 0.0032 - i * 0.001, 3); p = e2; }
  }
  return done();
}
export function willowMat() {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, vertexColors: true, side: 2, map: sprigTex(), alphaTest: 0.42 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND; sh.uniforms.uLeafLit = LEAFLIT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; attribute float aT;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 rW = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float g1 = sin(uWind * 1.2 + rW.x * 0.11 + rW.z * 0.07), g2 = sin(uWind * 3.7 + position.x * 9.0 + position.y * 7.0 + rW.x);
      transformed.xz += aT * aT * (g1 * 0.022 + 0.012) * vec2(1.0, 0.4) + aT * g2 * 0.006;`);
    // (the leaf's normal always looks out of the crown: not turned round for the leaf's back)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uLeafLit;').replace('#include <map_fragment>', '#include <map_fragment>\n { vec2 tx = fwidth(vMapUv) * vec2(1024.0, 256.0); diffuseColor.a *= 1.0 + max(0.0, log2(max(tx.x, tx.y))) * 0.3; }   // (small on the screen the gaps would eat the leaves)')
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= vec3(0.25, 0.35, 0.13); reflectedLight.directSpecular *= 0.35; reflectedLight.indirectDiffuse += diffuseColor.rgb * uLeafLit * 1.5;   // (a leaf in the sun lets half of it through)');
  };
  m.customProgramCacheKey = () => 'bsp-willow2'; return m;
}
const SHADE = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });   // stands in for a far tree in the shadow map only
// list: [x, y, z, radius, height, tint r g b]; make(seed): the near model; near by within `range` metres, cell by cell, beyond it its pictures
// (impostor.js); in steps, for index.js to rest between; stretch: the kind's usual width over its height
export function* groveSteps(list, { cell = 24, range = 30, seed = 1, make = willowGeo, stretch = 0.6, name = 'gorge-willow' } = {}) {
  const near = [make(seed)]; yield; near.push(make(seed + 7)); yield; const G = new Group(), shot = yield* photograph(near, stretch), r = mulberry(seed + 3), blob = crownGeo(r, 5, 0.8, 0.75, 0.75, 0), mat = willowMat(), far = farMat(shot, LEAFLIT), cards = [card(0), card(1)], o = new Object3D(), c = new Color(), cells = new Map(), p = new Vector3(), pairs = []; G.name = name; blob.scale(0.5, 0.4, 0.5); blob.translate(0, 0.58, 0);
  list.forEach((q, i) => { const k = Math.floor(q[0] / cell) + ',' + Math.floor(q[2] / cell) + ',' + i % 2; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }); yield;
  for (const [k, L] of cells) {
    const v = +k.slice(-1), trio = [[near[v], mat], [cards[v], far], [blob, SHADE]].map(([g, m], b) => { const im = new InstancedMesh(g, m, L.length); L.forEach(([x, y, z, w, h, cr, cg, cb], i) => { const j = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1; o.position.set(x, y, z); o.rotation.set(0, j * 6.28, 0); o.scale.set(w * 1.25, h, w * 1.25); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (b < 2) im.setColorAt(i, c.setRGB(cr, cg, cb).multiplyScalar(0.8 + j * 0.4)); }); im.castShadow = b !== 1; im.receiveShadow = b !== 2; im.userData.noCollide = true; im.name = name; im.computeBoundingSphere(); if (b === 1) im.boundingSphere.radius += 5; G.add(im); return im; }); pairs.push(trio);
  }
  G.userData.near = (cam) => { for (const [a, b, s] of pairs) { const close = p.copy(cam.position).distanceTo(a.boundingSphere.center) < range + cell * 0.6; a.visible = close; b.visible = s.visible = !close; } };
  G.userData.near({ position: p.set(list[0][0], 5, list[0][2]) }); return G;
}
export function grove(...a) { const g = groveSteps(...a); for (;;) { const q = g.next(); if (q.done) return q.value; } }   // all at once
export function build() { const G = grove([[-2.4, 0, 0, 1.9, 4.4, 0.3, 0.34, 0.17], [2, 0, 0.6, 1.0, 1.9, 0.36, 0.37, 0.22]], { seed: 5 }); done(); return G; }
