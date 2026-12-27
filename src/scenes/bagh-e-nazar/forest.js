// Draws all the trees: for every kind of tree (a species in two or three forms) one instanced mesh per level of detail, filled afresh
// with the trees in view, nearest first, when the eye moves or turns; where two levels meet, both are drawn, each with a share of its twigs, so none
// jumps; beside the eye real twigs take the pictures' place (foliage/near.js). Their shadows come from a second set, filled from the trees near the eye
// whether seen or not, and drawn only into the shadow map. 850 trees cost some forty draw calls.
import { BufferGeometry, Color, Frustum, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshLambertMaterial, Object3D, Quaternion, Sphere, Vector3, DoubleSide } from 'three';
import { palmBark } from './tex.js';
import { barkOf } from './barks.js';
import { indoors } from './layout.js';
import { dress, matt } from './context.js';
import { rng } from '../../tex.js';
import { cardMaterials } from './foliage/card.js';
import { Near } from './foliage/near.js';

let fibres = null;
// the foot of a trunk stands in its own shade and has earth splashed on it; higher up blots of grey and brown, so that no two trunks look alike
const FOOT = '{ float n = texture2D(uNoise, vWp.xz * 0.9 + vWp.y * vec2(0.31, 0.17)).r, n2 = texture2D(uNoise, vWp.xz * 0.21).g; diffuseColor.rgb *= (0.74 + 0.52 * n) * (0.9 + 0.2 * n2); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.155, 0.11), 0.6 * smoothstep(0.18, -0.2, vWp.y + (n - 0.5) * 0.5)); }';
// the simpler trunk of the tall palms has no stubs of its own: they are drawn on it, in the rows, tilt and tones of the full one (palm.js, trunk); too small to be seen, only their mean is left
const SCARS = ' if (vMapUv.x > 50.0) { float u = vMapUv.x - 100.0, y = vMapUv.y / 0.125 - u, j = floor(y), a = u * 6.5 + j * 0.5, g = fract(a), e = fract(sin(floor(a) * 12.99 + j * 78.23) * 437.58); y = fract(y - (g - 0.5) * 0.4 * step(0.0, y)); float wide = pow(max(0.02, sin(3.1416 * g)), 0.3), l = mix(0.36, 0.8, smoothstep(0.0, 0.45, y)); l = mix(l, 1.05, smoothstep(0.45, 0.8, y)); l = mix(l, 0.36, smoothstep(0.88, 1.0, y)) * (0.45 + 0.55 * wide) * (0.85 + 0.3 * e); diffuseColor.rgb *= mix(0.62, l, smoothstep(0.9, 0.3, fwidth(vMapUv.y) / 0.125)); }';
export function materials(S, k) {
  const { leaf, bark: b, sway = 0.05, flutter = 0.008, dry } = k, dull = dry ? ` { float y = dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)); diffuseColor.rgb = mix(diffuseColor.rgb, y * vec3(${dry.map((v) => v.toFixed(2)).join(', ')}), 0.92); }` : '', key = `${b}-${leaf.gloss}-${leaf.through}-${leaf.under}-${sway}-${leaf.cut}-${leaf.near}${dry ? '-dry' : ''}`; S.treeMats ||= new Map(); if (S.treeMats.has(key)) return S.treeMats.get(key);
  const text = `${sway ? 1 : 0}${dull ? '-' + dry.join() : ''}`;   // (what of it stands in the shader's text: context.js, dress)
  const grey = b === 'palm' && S.era === 'complete';   // the trunks of the print stand pale and grey against the house
  const B = b === 'palm' || !S.renderer ? { colour: (fibres ||= palmBark()) } : barkOf(S.renderer, b), M = {
    leaf: dress(S, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { key: `leaf-${text}${flutter ? '-f' : ''}`, leaf: { ...leaf, cut: 0 }, sway, flutter, lamp: 0.9, map: dull }),
    fill: dress(S, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { key: `fill-${text}-${(leaf.cut ?? 0.5).toFixed(2)}${leaf.far ? '-far' : ''}`, leaf: { ...leaf, cut: leaf.cut ?? 0.5 }, sway, flutter: 0, lamp: 0.9 }),
    woodFar: dress(S, new MeshLambertMaterial({ map: B.colour, vertexColors: true }), { key: 'wood-far-' + text + (grey ? '-1891' : ''), sway, map: FOOT + (grey ? SCARS + ' diffuseColor.rgb *= vec3(1.24, 1.11, 1.17);' : '') + dull }),
    wood: dress(S, new MeshLambertMaterial({ map: B.colour, vertexColors: true, ...(b === 'palm' ? { bumpMap: B.colour, bumpScale: 1 } : { normalMap: B.relief }) }), { key: 'wood-' + text + (grey ? '-1891' : ''), sway, map: FOOT + (grey ? ' diffuseColor.rgb *= vec3(1.24, 1.11, 1.17);' : '') + dull }),
    fruit: matt(S, 'fruit-' + text, { grain: 0.14, size: 0.05, sway, map: 'diffuseColor.rgb *= (0.5 + 0.5 * smoothstep(-0.8, 0.6, vNormal.y)) * (0.72 + 0.28 * abs(vNormal.z)) * (1.0 + 2.2 * uNight * uPale); if (uFruit < 1.0) diffuseColor.rgb = mix(vec3(0.09, 0.16, 0.03), diffuseColor.rgb, uFruit);', head: 'uniform float uFruit;', uniforms: { uFruit: S.fruit ||= { value: 1 } } }),
    bloom: matt(S, 'bloom-' + text, { grain: 0, sway, lamp: 1 }, { side: DoubleSide }),
  };
  S.treeMats.set(key, M); return M;
}
// what the season hangs on the citrus trees: oranges November-March, green fruit August-October, blossom late March-April
export function season(S, date) {
  if (S.date === date) return; S.date = date; const m = Number((date || '').slice(5, 7)) || 12, day = Number((date || '').slice(8, 10)) || 1;
  S.fruit ||= { value: 1 }; S.fruit.value = m >= 11 || m <= 2 ? 1 : m === 3 ? 1 : m === 10 ? 0.35 : 0; S.hasFruit = m >= 8 || m <= 2 || (m === 3 && day < 20); S.hasBloom = (m === 3 && day >= 18) || m === 4; S.dirty = true;
}
// what casts the shade of a crown: one level, but only `share` of its tufts (of pictured twigs: `turn` below), so that sun comes through in patches
function thinned(g, share) {
  if (share >= 1) return g; const o = new BufferGeometry(), I = g.index.array, r = rng(17), K = []; for (const k of ['position', 'normal', 'uv', 'color']) o.setAttribute(k, g.attributes[k]);
  for (let i = 0; i < I.length; i += 36) if (r() < share) for (let j = i; j < Math.min(I.length, i + 36); j++) K.push(I[j]); o.setIndex(K); return o;
}
// the farthest level's leaves in no order, so that any share of them covers the crown evenly: from the ground, where trees hide each other, fewer are drawn than from the air
function mixed(g) { const I = g.index.array, n = Math.floor(I.length / 6), r = rng(29); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); for (let k = 0; k < 6; k++) { const t = I[i * 6 + k]; I[i * 6 + k] = I[j * 6 + k]; I[j * 6 + k] = t; } } g.userData.leaves = n; return g; }
const KINDS = ['card', 'leaf', 'wood', 'fill', 'fruit', 'bloom'], put = (im, i, t) => { t.m.toArray(im.instanceMatrix.array, i * 16); if (im.instanceColor) im.instanceColor.array.set(t.c, i * 3); }, p2 = new Vector3();
const q = new Quaternion(), up = new Vector3(0, 1, 0), p = new Vector3(), sc = new Vector3(), sph = new Sphere(), F = new Frustum(), pm = new Matrix4(), tint = new Color();

export class Forest {
  constructor(S) { this.S = S; this.beside = []; this.group = new Group(); this.group.name = 'trees'; this.sets = []; this.last = new Matrix4().makeScale(0, 0, 0); this.shadowAt = new Vector3(1e9, 0, 0); this.posts = []; }
  // kinds: the species' forms; list: [{ x, z, s, y?, rot?, kind? }]. A form's levels hold `card` (pictures of twigs, foliage/) or `leaf` (real leaves), and wood, fruit, bloom
  add({ kinds, looks }, list, seed = 1) {
    const S = this.S, r = rng(seed), G = this.group, M = { ...materials(S, looks), ...(looks.card ? cardMaterials(S, looks.card, S.renderer) : {}) }; if (looks.card) this.near ||= new Near(S, G, S.phone ? 2.6 : 3.4);
    kinds.forEach((K, i) => {
      const foot = S.era === 'complete' ? -0.12 : -0.24, mine = list.filter((_, j) => !_.gone && (_.kind ?? j) % kinds.length === i).map((t) => { const s = t.s, sy = s * (0.92 + r() * 0.16) * (t.tall || 1), l = 0.86 + r() * 0.28, w = r(); q.setFromAxisAngle(up, t.rot ?? r() * 6.283); if (!t.straight) q.multiply(new Quaternion().setFromAxisAngle(p.set(r() - 0.5, 0, r() - 0.5).normalize(), r() * 0.05));
        if (K.foot) this.posts.push([t.x, t.z, K.foot * s]); return { x: t.x, z: t.z, y: (t.y ?? foot) + K.y * sy, r: K.r * s * 1.12 * (t.w || 1), half: K.w ? K.w * s * 1.12 * (t.w || 1) : 0, m: new Matrix4().compose(p.set(t.x, t.y ?? foot, t.z), q, sc.set(s * (t.w || 1), sy, s * (t.w || 1))), c: [l * (0.94 + w * 0.12), l, l * (1.05 - w * 0.2)] }; });
      if (!mine.length) return;
      if (K.lods.length > 3 && K.lods[3].leaf && !K.full) mixed(K.lods[K.lods.length - 1].leaf);
      const mesh = (g, m, cast) => { const im = new InstancedMesh(g, m, mine.length); im.frustumCulled = false; im.castShadow = cast; im.count = 0; im.userData.noCollide = true; return im; }, turn = (g, share = 1) => { const f = new InstancedBufferAttribute(new Float32Array(mine.length).fill(share), 1); g.setAttribute('iFade', f); return f; };
      const lods = K.lods.map((L, n) => KINDS.filter((k) => L[k]).map((k) => { const im = mesh(L[k], k === 'wood' && n ? M.woodFar : M[k], false); im.receiveShadow = k !== 'bloom'; im.userData.k = k; if (k === 'card') { im.userData.fade = turn(L[k]); im.renderOrder = n - 8; } if (k === 'fill') im.renderOrder = -1; if (k !== 'fruit') im.setColorAt(0, tint.setRGB(1, 1, 1)); G.add(im); return im; }));
      const sh = K.lods[Math.min(looks.card ? looks.shadeLevel ?? 0 : 1, K.lods.length - 1)], shade = ['card', 'leaf', 'wood'].filter((k) => sh[k]).map((k) => { let g = sh[k]; if (k === 'leaf') g = thinned(g, looks.shade ?? 1); if (k === 'card') { g = new BufferGeometry(); for (const [n, a] of Object.entries(sh.card.attributes)) if (n !== 'iFade') g.setAttribute(n, a); g.setIndex(sh.card.index); turn(g, looks.shade ?? 0.8); } const im = mesh(g, M[k], true); if (k === 'card') im.customDepthMaterial = M.cardDepth; im.userData.n = 0; im.onBeforeShadow = () => { im.count = im.userData.n; }; im.onAfterShadow = () => { im.count = 0; }; G.add(im); return im; });
      this.sets.push({ mine, lods, shade, dist: K.dist || looks.dist, twigs: K.twigs, above: looks.above, looks: looks.card, seen: [] });
    });
  }
  update(camera) {
    const S = this.S, e = camera.matrixWorld.elements; camera.updateMatrixWorld(); let far = 0; for (let i = 0; i < 12; i++) far = Math.max(far, Math.abs(e[i] - this.last.elements[i])); const mv = Math.hypot(e[12] - this.last.elements[12], e[13] - this.last.elements[13], e[14] - this.last.elements[14]);
    const cx = e[12], cy = e[13], cz = e[14], all = far >= 0.035 || mv >= 0.3 || S.dirty || camera.fov !== this.fov || camera.aspect !== this.aspect, eye = p2.set(cx, cy, cz), step = this.near && (all || this.near.at.distanceToSquared(eye) > 0.0036); if (!all && !step) return;
    F.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert()));
    if (S.sunDir && this.near) S.U.uSun.value.copy(S.sunDir); if (all) this.fill(camera, cx, cy, cz); if (this.near) this.near.update(eye, this.beside, F);
  }
  fill(camera, cx, cy, cz) {
    const S = this.S; this.last.copy(camera.matrixWorld); this.fov = camera.fov; this.aspect = camera.aspect; S.dirty = false; this.beside.length = 0; if (S.U.uHigh) S.U.uHigh.value = Math.min(1, Math.max(0, (cy - 12) / 45)); const share = 0.42 + 0.58 * Math.min(1, Math.max(0, (cy - 5) / 9));
    for (const s of this.sets) {
      s.seen.length = 0;
      for (const t of s.mine) {
        const d = Math.hypot(t.x - cx, t.y - cy, t.z - cz); sph.center.set(t.x, t.y, t.z); sph.radius = t.r + 0.6 + d * 0.036; if (!F.intersectsSphere(sph)) continue;
        // a tall tree fills little of its sphere: at the sides of the picture only its crown's half width counts
        if (t.half) { const m = -(t.half + 0.6 + d * 0.036); if (F.planes[0].distanceToPoint(sph.center) < m || F.planes[1].distanceToPoint(sph.center) < m) continue; }
        t.d = Math.max(0, d - t.r * 0.6); s.seen.push(t); if (s.twigs && d < t.r + 5) this.beside.push({ t, list: s.twigs, looks: s.looks });
      }
      s.seen.sort((a, b) => a.d - b.d);                          // the nearest first: they hide the others
    }
    if (cy < 5) this.hide(cx, cy, cz); const inn = S.era === 'complete' && cy < 7.6 && indoors(cx, cz);   // from a room only a little of the garden shows
    for (const s of this.sets) {
      const n = s.lods.map(() => 0), nc = s.lods.map(() => 0), K = (S.phone ? (s.looks ? 0.8 : 1.5) : 1) * (inn ? 0.55 : 1) * (s.above && cy > 7 ? s.above : 1);   // above: seen from a roof, the levels change nearer
      for (const t of s.seen) {
        let L = 0; while (L < s.lods.length - 1 && t.d > s.dist[L] * K) L++;
        for (const im of s.lods[L]) if (im.userData.k !== 'card') put(im, n[L], t); n[L]++; if (!s.looks) continue;
        // about the distance where levels change, both are drawn, each with its share of the cards, so none turns all at once
        const at = (l, f) => { const im = s.lods[l].find((m) => m.userData.k === 'card'); if (!im) return; im.userData.fade.array[nc[l]] = f; put(im, nc[l]++, t); }, B = 0.09;
        const up = L < s.lods.length - 1 ? (t.d / (s.dist[L] * K) - 1 + B) / (2 * B) : -1, dn = L ? (t.d / (s.dist[L - 1] * K) - 1 + B) / (2 * B) : 2; if (up > 0) { at(L, 1 - up); at(L + 1, up - 1); } else if (dn < 1) { at(L - 1, 1 - dn); at(L, dn - 1); } else at(L, 1);
      }
      s.lods.forEach((L, i) => { for (const im of L) { const k = im.userData.k, all = im.geometry.userData.leaves; if (all && k === 'leaf') im.geometry.setDrawRange(0, Math.round(all * share) * 6); const part = im.geometry.userData.part; if (part) im.geometry.setDrawRange(0, Math.round(im.geometry.index.count / part * (i === 3 ? 0.35 + 0.65 * share : 0.6 + 0.4 * share)) * part); /* from the ground the far trees hide each other: fewer cards do */ im.count = k === 'card' ? nc[i] : (k === 'fruit' && !S.hasFruit) || (k === 'bloom' && !S.hasBloom) ? 0 : n[i]; if (!im.count) continue; im.geometry.userData.make?.(); for (const a of [im.instanceMatrix, im.instanceColor, im.userData.fade]) if (a) { a.clearUpdateRanges(); a.addUpdateRange(0, im.count * a.itemSize); a.needsUpdate = true; } } });
    }
  }
  // from the ground, a tree with five nearer crowns standing before the whole of it, each reaching higher in the view, is not drawn: the round of the
  // horizon in 512 parts, each keeping the heights of the five highest crowns met so far, nearest first
  hide(cx, cy, cz) {
    const N = 512, D = 5, H = (this.tops ||= new Float32Array(N * D)).fill(-9), all = this.sets.flatMap((s) => s.seen).sort((a, b) => a.d - b.d);
    for (const t of all) {
      const dx = t.x - cx, dz = t.z - cz, l = Math.hypot(dx, dz), w = t.half || t.r * 0.8; t.out = false; if (l < w * 1.5 + 1) continue; const a = Math.atan2(dx, dz), hw = Math.atan(w / l), top = (t.y + t.r * 0.95 - cy) / l, i0 = Math.floor((a - hw) / 6.28319 * N), i1 = Math.ceil((a + hw) / 6.28319 * N); let open = l < 34;
      for (let i = i0; i <= i1 && !open; i++) if (H[(((i % N) + N) % N) * D + D - 1] < top) open = true;
      if (!open) { t.out = true; continue; }
      // it hides what is behind it only where its crown is thick: the middle seven tenths, up to nine tenths of its height
      const q = (t.y + t.r * 0.7 - cy) / l; if (t.r < 1.4) continue; const m = hw * 0.7; for (let i = Math.ceil((a - m) / 6.28319 * N); i <= Math.floor((a + m) / 6.28319 * N); i++) { const b = (((i % N) + N) % N) * D; for (let k = 0; k < D; k++) if (H[b + k] < q) { for (let j = D - 1; j > k; j--) H[b + j] = H[b + j - 1]; H[b + k] = q; break; } }
    }
    for (const s of this.sets) s.seen = s.seen.filter((t) => !t.out);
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
  if (f.near) S.U.uNear.value.w = 0; f.group.userData.update = (t, dt, camera) => { S.U.uTime.value = t; if (camera && f.near) { f.update(camera); } }; return f.group;
}
