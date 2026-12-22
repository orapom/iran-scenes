// Draws all the trees: for every kind of tree (a species in two or three forms) one instanced mesh per level of detail, filled afresh
// with the trees in view when the eye moves or turns. Their shadows come from a second set, filled from the trees near the eye
// whether seen or not, and drawn only into the shadow map. 850 trees cost some forty draw calls.
import { BufferGeometry, Color, Frustum, Group, InstancedMesh, Matrix4, MeshLambertMaterial, Object3D, Quaternion, Sphere, Vector3, DoubleSide } from 'three';
import { bark } from './tex.js';
import { dress, matt } from './context.js';
import { rng } from '../../tex.js';

const barks = new Map(), barkOf = (k) => { if (!barks.has(k)) barks.set(k, bark(k)); return barks.get(k); };
export function materials(S, k) {
  const { leaf, bark: b, sway = 0.05, flutter = 0.008 } = k, key = `${b}-${leaf.gloss}-${leaf.through}-${leaf.under}-${sway}-${leaf.cut}-${leaf.near}`; S.treeMats ||= new Map(); if (S.treeMats.has(key)) return S.treeMats.get(key);
  const M = {
    leaf: dress(S, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { key: 'leaf-' + key, leaf: { ...leaf, cut: 0 }, sway, flutter, lamp: 0.9 }),
    fill: dress(S, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { key: 'fill-' + key + (leaf.cut ?? 0.5), leaf: { ...leaf, cut: leaf.cut ?? 0.5 }, sway, flutter: 0, lamp: 0.9 }),
    farFill: dress(S, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { key: 'far-' + key, leaf: { ...leaf, cut: 0.5, far: true }, sway: 0, flutter: 0, lamp: 0.9 }),
    wood: dress(S, new MeshLambertMaterial({ map: barkOf(b), vertexColors: true, side: DoubleSide }), { key: 'wood-' + key, sway, map: 'diffuseColor.rgb *= 0.55 + 0.45 * smoothstep(-0.2, 1.2, vWp.y);' }),
    fruit: matt(S, 'fruit-' + key, { grain: 0.14, size: 0.05, sway, map: 'diffuseColor.rgb *= (0.5 + 0.5 * smoothstep(-0.8, 0.6, vNormal.y)) * (0.72 + 0.28 * abs(vNormal.z)) * (1.0 + 2.2 * uNight * uPale); if (uFruit < 1.0) diffuseColor.rgb = mix(vec3(0.09, 0.16, 0.03), diffuseColor.rgb, uFruit);', head: 'uniform float uFruit;', uniforms: { uFruit: S.fruit ||= { value: 1 } } }),
    bloom: matt(S, 'bloom-' + key, { grain: 0, sway, lamp: 1 }, { side: DoubleSide }),
  };
  S.treeMats.set(key, M); return M;
}
// what the season hangs on the citrus trees: oranges November-March, green fruit August-October, blossom late March-April
export function season(S, date) {
  if (S.date === date) return; S.date = date; const m = Number((date || '').slice(5, 7)) || 12, day = Number((date || '').slice(8, 10)) || 1;
  S.fruit ||= { value: 1 }; S.fruit.value = m >= 11 || m <= 2 ? 1 : m === 3 ? 1 : m === 10 ? 0.35 : 0; S.hasFruit = m >= 8 || m <= 2 || (m === 3 && day < 20); S.hasBloom = (m === 3 && day >= 18) || m === 4; S.dirty = true;
}
// what casts the shade of a crown: its middle level, but only `share` of the tufts, so that sun comes through in patches
function thinned(g, share) {
  if (share >= 1) return g; const o = new BufferGeometry(), I = g.index.array, r = rng(17), K = []; for (const k of ['position', 'normal', 'uv', 'color']) o.setAttribute(k, g.attributes[k]);
  for (let i = 0; i < I.length; i += 36) if (r() < share) for (let j = i; j < Math.min(I.length, i + 36); j++) K.push(I[j]); o.setIndex(K); return o;
}
// the farthest level's leaves in no order, so that any share of them covers the crown evenly: from the ground, where trees hide each other, fewer are drawn than from the air
function mixed(g) { const I = g.index.array, n = Math.floor(I.length / 6), r = rng(29); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); for (let k = 0; k < 6; k++) { const t = I[i * 6 + k]; I[i * 6 + k] = I[j * 6 + k]; I[j * 6 + k] = t; } } g.userData.leaves = n; return g; }
const m4 = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), p = new Vector3(), sc = new Vector3(), sph = new Sphere(), F = new Frustum(), pm = new Matrix4(), tint = new Color();

export class Forest {
  constructor(S) { this.S = S; this.group = new Group(); this.group.name = 'trees'; this.sets = []; this.last = new Matrix4().makeScale(0, 0, 0); this.shadowAt = new Vector3(1e9, 0, 0); this.posts = []; }
  // kinds: the species' forms; list: [{ x, z, s, y?, rot?, kind? }]
  add({ kinds, looks }, list, seed = 1) {
    const S = this.S, M = materials(S, looks), r = rng(seed), G = this.group;
    kinds.forEach((K, i) => {
      const mine = list.filter((_, j) => (_.kind ?? j) % kinds.length === i).map((t) => { const s = t.s, sy = s * (0.92 + r() * 0.16), l = 0.86 + r() * 0.28, w = r(); q.setFromAxisAngle(up, t.rot ?? r() * 6.283); if (!t.straight) q.multiply(new Quaternion().setFromAxisAngle(p.set(r() - 0.5, 0, r() - 0.5).normalize(), r() * 0.05));
        if (K.foot) this.posts.push([t.x, t.z, K.foot * s]); return { x: t.x, z: t.z, y: (t.y ?? -0.12) + K.y * sy, r: K.r * s * 1.12 * (t.w || 1), half: K.w ? K.w * s * 1.12 * (t.w || 1) : 0, m: new Matrix4().compose(p.set(t.x, t.y ?? -0.12, t.z), q, sc.set(s * (t.w || 1), sy, s * (t.w || 1))), c: [l * (0.94 + w * 0.12), l, l * (1.05 - w * 0.2)] }; });
      if (!mine.length) return;
      K.lods.forEach((L, n) => { L.near = n < 2; }); // near fillings first (they hide the crown's far side), far ones last
      if (K.lods.length > 3) mixed(K.lods[K.lods.length - 1].leaf);
      const lods = K.lods.map((L) => ['leaf', 'wood', 'fill', 'fruit', 'bloom'].filter((k) => L[k]).map((k) => { const im = new InstancedMesh(L[k], k === 'fill' && !L.near ? M.farFill : M[k], mine.length); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = k !== 'bloom'; im.userData.noCollide = true; im.userData.k = k; if (k === 'fill') im.renderOrder = L.near ? -1 : 1; if (k !== 'fruit') im.setColorAt(0, tint.setRGB(1, 1, 1)); im.count = 0; G.add(im); return im; }));
      const sh = K.lods[Math.min(1, K.lods.length - 1)], shade = ['leaf', 'wood'].filter((k) => sh[k]).map((k) => { const im = new InstancedMesh(k === 'leaf' ? thinned(sh[k], looks.shade ?? 1) : sh[k], M[k], mine.length); im.frustumCulled = false; im.castShadow = true; im.count = 0; im.userData.noCollide = true; im.userData.n = 0; im.onBeforeShadow = () => { im.count = im.userData.n; }; im.onAfterShadow = () => { im.count = 0; }; G.add(im); return im; });
      this.sets.push({ mine, lods, shade, dist: K.dist || looks.dist });
    });
  }
  update(camera) {
    const S = this.S, e = camera.matrixWorld.elements; camera.updateMatrixWorld(); let far = 0; for (let i = 0; i < 12; i++) far = Math.max(far, Math.abs(e[i] - this.last.elements[i])); const mv = Math.hypot(e[12] - this.last.elements[12], e[13] - this.last.elements[13], e[14] - this.last.elements[14]);
    if (far < 0.035 && mv < 0.45 && !S.dirty && camera.fov === this.fov && camera.aspect === this.aspect) return; this.last.copy(camera.matrixWorld); this.fov = camera.fov; this.aspect = camera.aspect; S.dirty = false;
    F.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert())); const cx = e[12], cy = e[13], cz = e[14], K = S.phone ? 1.5 : 1, share = 0.42 + 0.58 * Math.min(1, Math.max(0, (cy - 5) / 9));
    for (const s of this.sets) {
      const n = s.lods.map(() => 0);
      for (const t of s.mine) {
        const d = Math.hypot(t.x - cx, t.y - cy, t.z - cz); sph.center.set(t.x, t.y, t.z); sph.radius = t.r + 0.6 + d * 0.036; if (!F.intersectsSphere(sph)) continue;
        // a tall tree fills little of its sphere: at the sides of the picture only its crown's half width counts
        if (t.half) { const m = -(t.half + 0.6 + d * 0.036); if (F.planes[0].distanceToPoint(sph.center) < m || F.planes[1].distanceToPoint(sph.center) < m) continue; }
        let L = 0; const near = Math.max(0, d - t.r * 0.6); while (L < s.lods.length - 1 && near > s.dist[L] * K) L++;
        for (const im of s.lods[L]) { t.m.toArray(im.instanceMatrix.array, n[L] * 16); if (im.instanceColor) im.instanceColor.array.set(t.c, n[L] * 3); } n[L]++;
      }
      s.lods.forEach((L, i) => { for (const im of L) { const k = im.userData.k; const all = im.geometry.userData.leaves; if (all && k === 'leaf') im.geometry.setDrawRange(0, Math.round(all * share) * 6); im.count = (k === 'fruit' && !S.hasFruit) || (k === 'bloom' && !S.hasBloom) ? 0 : n[i]; if (!im.count) continue; for (const a of [im.instanceMatrix, im.instanceColor]) if (a) { a.clearUpdateRanges(); a.addUpdateRange(0, im.count * a.itemSize); a.needsUpdate = true; } } });
    }
  }
  // the trees that cast shadows about (x, z)
  shadows(x, z, R) {
    for (const s of this.sets) { let n = 0; for (const t of s.mine) if (Math.hypot(t.x - x, t.z - z) < R + t.r) { for (const im of s.shade) t.m.toArray(im.instanceMatrix.array, n * 16); n++; } for (const im of s.shade) { im.userData.n = n; im.instanceMatrix.needsUpdate = true; } }
  }
}
// one tree of each form, side by side, for the part viewer
export function treePart(S, { kinds, looks }) {
  season(S, S.date || '2026-12-22'); const f = new Forest(S), w = Math.max(...kinds.map((k) => k.r)) * 2.2; f.add({ kinds, looks }, kinds.map((_, i) => ({ x: (i - (kinds.length - 1) / 2) * w, z: 0, s: 1, y: 0, kind: i, rot: 0 })));
  for (const s of f.sets) { for (const L of s.lods) for (const im of L) im.count = 0; for (const im of s.lods[0]) { if (im.userData.k === 'bloom') continue; im.count = s.mine.length; s.mine.forEach((t, i) => t.m.toArray(im.instanceMatrix.array, i * 16)); if (im.instanceColor) im.instanceColor.array.fill(1); im.instanceMatrix.needsUpdate = true; im.castShadow = true; } }
  f.group.userData.update = (t) => { S.U.uTime.value = t; }; return f.group;
}
