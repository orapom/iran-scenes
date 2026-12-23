// What stands along the way up the valley: boulders and low shrubs on the slopes and beside the road, orchard trees in their rows on the fields that the
// cave's land paints. There are far more than can be drawn at once, so each place has its own, always the same, and only those round the visitor are set
// out, a few at a time as they walk. Laid by rule after the photos mountain-from-below, stairs-up and view-out-plain; no source gives single trees or stones.
import { BufferAttribute, Color, Group, IcosahedronGeometry, InstancedMesh, MeshLambertMaterial, MeshStandardMaterial, Object3D, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { stoneMat } from '../mats.js';
import { E0, S0, toCave } from './frame.js';
export const meta = {
  id: 'bishapur/valley-verge', name: { fa: 'سنگ‌ها، بوته‌ها و باغ‌های کنار راه دره', en: 'Boulders, shrubs and orchards along the valley way' }, kind: 'plant', place: 'bishapur', made: 'code',
  size: { w: 420, d: 420, h: 5 }, sources: ['places/bishapur/NOTES.md#one-world-with-shapur-cave'], budget: { tris: 900000 },
};
const T = 32, v = new Vector3(), hash = (i, j) => ((i * 73856093) ^ (j * 19349663)) >>> 0;
// a stone broken along a few planes
function stone(seed, fine = 2) {
  const g = new IcosahedronGeometry(1, fine), p = g.attributes.position, k = rng(seed), cut = Array.from({ length: 12 }, () => [new Vector3(k() - 0.5, k() - 0.5, k() - 0.5).normalize(), 0.5 + 0.36 * k()]);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of cut) { const e = v.dot(n); if (e > d) v.addScaledVector(n, d - e); } p.setXYZ(i, v.x * 1.25, v.y * 0.85, v.z); } g.deleteAttribute('uv'); g.computeVertexNormals(); return g;
}
// a crown of lumps on a short trunk, dark inside and under, 1 high
function tree(seed, lumps, fine) {
  const k = rng(seed), L = []; for (let i = 0; i < lumps; i++) {
    const a = i * 2.4 + k(), r = i ? 0.17 + 0.12 * k() : 0, y = i ? 0.42 + 0.34 * k() : 0.6, s = (i ? 0.2 : 0.3) * (0.85 + 0.35 * k()), g = new IcosahedronGeometry(1, fine), p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let q = 0; q < p.count; q++) { v.fromBufferAttribute(p, q); const w = 1 + 0.2 * Math.sin(v.x * 7 + i) * Math.sin(v.y * 6 + i * 2) + 0.13 * Math.sin(v.z * 13 + v.x * 11); v.multiplyScalar(w * s); const yy = v.y * 0.95 + y, t = Math.min(1, Math.max(0, (yy - 0.25) / 0.65)), e = (0.28 + 0.9 * t) * (0.85 + 0.3 * k()); p.setXYZ(q, v.x + Math.cos(a) * r, yy, v.z + Math.sin(a) * r); c.set([0.155 * e, 0.21 * e, 0.085 * e], q * 3); }
    const n = g.attributes.normal; for (let q = 0; q < p.count; q++) { v.set(p.getX(q) * 0.7, p.getY(q) - y + 0.12, p.getZ(q) * 0.7).addScaledVector(v.clone().set(k() - 0.5, k() - 0.5, k() - 0.5), 0.16).normalize(); n.setXYZ(q, v.x, v.y, v.z); } g.deleteAttribute('uv'); g.setAttribute('color', new BufferAttribute(c, 3)); L.push(g); }
  const g = new IcosahedronGeometry(1, 0), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) * 0.035, p.getY(i) * 0.3 + 0.2, p.getZ(i) * 0.035); c.set([0.17, 0.13, 0.09], i * 3); } g.deleteAttribute('uv'); g.setAttribute('color', new BufferAttribute(c, 3)); g.computeVertexNormals(); L.push(g);
  return mergeGeometries(L);
}
// a thorny low bush: thin twigs and small leaves
function bush(seed) {
  const r = rng(seed), P = [], C = [], N = [], tri = (a, b, c, k) => { for (const q of [a, b, c]) { P.push(...q); N.push(q[0] * 0.7, 0.8, q[2] * 0.7); C.push(...k); } };
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, t = Math.sqrt(r()), h = (0.6 + 0.5 * r()) * (1 - 0.5 * t), x = Math.cos(a) * 0.7 * t, z = Math.sin(a) * 0.7 * t; tri([x * 0.1 - 0.01, 0, z * 0.1], [x * 0.1 + 0.01, 0, z * 0.1], [x, h, z], [0.24, 0.2, 0.13]);
    for (let k = 0; k < 6; k++) { const s = 0.35 + 0.65 * r(), b = r() * 6.28, l = 0.05 + 0.04 * r(), g = 0.7 + 0.5 * r(), px = x * s + (r() - 0.5) * 0.12, py = h * s + (r() - 0.5) * 0.08, pz = z * s + (r() - 0.5) * 0.12; tri([px, py, pz], [px + Math.cos(b) * l, py + l * 0.6, pz + Math.sin(b) * l], [px + Math.cos(b + 1.2) * l, py + l * 0.8, pz + Math.sin(b + 1.2) * l], [0.19 * g, 0.215 * g, 0.115 * g]); } }
  const g = new IcosahedronGeometry(1, 0); g.deleteAttribute('uv'); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); return g;
}
// the crowns' surface: broken into leaves by a noise in the crown's own space, its edge ragged with holes
function leaves() {
  const m = new MeshLambertMaterial({ vertexColors: true, side: 2 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying float vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vS = length(instanceMatrix[1].xyz); vO += vec3(instanceMatrix[3].x, 0.0, instanceMatrix[3].z) * 0.37;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO; varying float vS;
      float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float d = length(vViewPosition), leaf = step(0.16, vColor.g - vColor.b * 0.2 + 0.1), a = n3(vO * 9.0), b = n3(vO * 34.0), c = n3(vO * 80.0), nr = smoothstep(60.0, 12.0, d), t = a * 0.45 + mix(0.275, b * 0.55, smoothstep(170.0, 50.0, d)); vec3 N = normalize(vNormal); float rim = 1.0 - abs(dot(N, normalize(vViewPosition)));
        if (leaf > 0.5 && t + 0.35 * nr * (c - 0.5) < 0.16 + 0.34 * rim * rim) discard; diffuseColor.rgb *= 0.35 + 1.35 * t + 0.5 * nr * (c - 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.35, 1.12, 0.7), smoothstep(0.55, 0.8, a)); }`);
  }; m.customProgramCacheKey = () => 'orchard-leaves'; return m;
}
const dist = (P, x, z, r) => { let b = r; for (let i = 1; i < P.length; i++) { const [p, q] = P[i - 1], u = P[i][0] - p, w = P[i][1] - q; if (x < Math.min(p, p + u) - b || x > Math.max(p, p + u) + b || z < Math.min(q, q + w) - b || z > Math.max(q, q + w) + b) continue; const t = Math.min(1, Math.max(0, ((x - p) * u + (z - q) * w) / (u * u + w * w || 1))); b = Math.min(b, Math.hypot(x - p - t * u, z - q - t * w)); } return b; };

export function* verge({ whole, land, detail, road, climb, river, fields, houses }) {
  const group = new Group(); group.name = 'valley-verge'; const leafy = leaves(), twigs = new MeshLambertMaterial({ vertexColors: true, side: 2 }), rock = detail ? stoneMat(detail, '#bdb09b', { scale: 0.9, amp: 0.8, bump: 0.6 }) : new MeshStandardMaterial({ color: 0xc9b394 });
  const make = (g, m, n, name) => { const o = new InstancedMesh(g, m, n); o.count = 0; o.name = name; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.setColorAt(0, new Color(1, 1, 1)); group.add(o); return o; };
  const STONES = [make(stone(5, 1), rock, 9000, 'valley-stones'), make(stone(11), rock, 1800, 'valley-boulders')]; yield; const BUSH = make(bush(3), twigs, 1300, 'valley-bushes'); yield; const NEAR = make(tree(7, 9, 2), leafy, 420, 'orchard-near'); yield; const FAR = make(tree(9, 4, 1), leafy, 9000, 'orchard-far'); FAR.castShadow = false; yield;
  const F = fields.map(([e, s, w, d]) => [e + E0, s + S0, w, d]), home = houses.map(([x, z]) => [x, z]), tiles = new Map(), orch = new Map(), o = new Object3D(), c = new Color();
  const clear = (x, z, m) => { if (dist(road, x, z, 5 + m) < 5 + m || dist(climb, x, z, 1.5 + m) < 1.5 + m || dist(river, x, z, 7 + m) < 7 + m) return false; const [a, b] = toCave(x, z); if (b < 66 && a > -72 && a < 96) return false; return !home.some(([p, q]) => Math.abs(p - a) < 9 && Math.abs(q - b) < 9); };
  const inField = (x, z) => F.some(([p, q, w, d]) => Math.abs(p - x) < w / 2 + 4 && Math.abs(q - z) < d / 2 + 4);
  function tile(i, j) {      // [kind, x, y, z, size, turn, tone]
    const k = i + ',' + j; let L = tiles.get(k); if (L) return L; tiles.set(k, L = []); const r = rng(hash(i, j)), cx = (i + 0.5) * T, cz = (j + 0.5) * T; if (cx < 1440 || cx > 7000) return L;
    const sl = Math.hypot(land(cx + 8, cz) - land(cx - 8, cz), land(cx, cz + 8) - land(cx, cz - 8)) / 16, wild = Math.min(1, sl * 3 + 0.12) * (inField(cx, cz) ? 0.1 : 1);
    for (let n = Math.round(130 * wild * (0.5 + r())); n > 0; n--) { const x = (i + r()) * T, z = (j + r()) * T, s = 0.07 + 1.3 * Math.pow(r(), 6) * (0.5 + sl * 1.6), turn = r() * 6.28, tone = 0.75 + 0.45 * r(); if (clear(x, z, s)) L.push([s > 0.32 ? 1 : 0, x, land(x, z) - 0.2 * s, z, s, turn, tone]); }
    for (let n = Math.round(15 * wild * (0.4 + 1.2 * r())); n > 0; n--) { const x = (i + r()) * T, z = (j + r()) * T, s = 0.4 + 0.7 * r(); if (clear(x, z, 0.6)) L.push([2, x, land(x, z) - 0.04, z, s, r() * 6.28, 1.1 + 0.6 * r()]); }
    if (tiles.size > 900) tiles.delete(tiles.keys().next().value); return L;
  }
  function rows(q) { let L = orch.get(q); if (L) return L; orch.set(q, L = []); const [x0, z0, w, d] = F[q], r = rng(q + 40), C = Math.cos(-0.15), S = Math.sin(-0.15), size = 2.6 + 1.6 * r(); for (let a = -w / 2 + 4; a < w / 2 - 3; a += 9) for (let b = -d / 2 + 4; b < d / 2 - 3; b += 6.2) { if (r() < 0.07) continue; const u = a + 2.2 + (r() - 0.5), n = b + (r() - 0.5) * 1.2, x = x0 + u * C - n * S, z = z0 + u * S + n * C; if (clear(x, z, 1.5)) L.push([x, land(x, z) - 0.05, z, size * (0.75 + 0.45 * r()), r() * 6.28, 0.8 + 0.5 * r()]); } return L; }
  const put = (m, n, [, x, y, z, s, a, t], flat = 1) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.scale.set(s, s * flat, s); o.updateMatrix(); m.setMatrixAt(n, o.matrix); m.setColorAt(n, c.setRGB(t, t * (flat === 1 ? 0.99 : 1), t * 0.97)); };
  let at = '', work = null;
  function* set(px, pz) {
    const near = [], R = 5, i0 = Math.floor(px / T), j0 = Math.floor(pz / T); for (let i = -R; i <= R; i++) { for (let j = -R; j <= R; j++) if (i * i + j * j <= R * R + 2) near.push(...tile(i0 + i, j0 + j)); yield; }
    const close = [], far = []; for (let q = 0; q < F.length; q++) { const d = Math.hypot(F[q][0] - px, F[q][1] - pz); if (d > 560) continue; for (const e of rows(q)) (Math.hypot(e[0] - px, e[2] - pz) < 85 ? close : far).push([3, ...e]); yield; }
    const n = [0, 0, 0]; for (const e of near) { const m = e[0] === 2 ? BUSH : STONES[e[0]]; if (n[e[0]] < m.instanceMatrix.count) put(m, n[e[0]]++, e); } let a = 0, b = 0; for (const e of close) if (a < 420) put(NEAR, a++, e, 1.05); for (const e of far) if (b < 9000) put(FAR, b++, e, 1.05);
    [[STONES[0], n[0]], [STONES[1], n[1]], [BUSH, n[2]], [NEAR, a], [FAR, b]].forEach(([m, k]) => { m.count = k; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
  }
  return { group, update(cam, now) {
    const p = cam.position; group.visible = p.x > 1350 && p.y < 900; if (!group.visible) return; const k = Math.floor(p.x / T) + ',' + Math.floor(p.z / T);
    if (k !== at && !work) { at = k; work = set(p.x, p.z); } if (work) { const t = performance.now(); do { if (work.next().done) { work = null; break; } } while (now || performance.now() - t < 3); }
  }, applyColors() {} };
}
export function build() { const g = new Group(), m = new MeshLambertMaterial({ vertexColors: true }); [[tree(7, 9, 2), 3.4], [tree(9, 4, 1), 3], [bush(3), 0.9], [stone(5), 0.6]].forEach(([q, s], i) => { const o = new InstancedMesh(q, i === 3 ? new MeshStandardMaterial({ color: 0xc9b394 }) : m, 1), e = new Object3D(); e.position.set(i * 3 - 4, 0, 0); e.scale.setScalar(s); e.updateMatrix(); o.setMatrixAt(0, e.matrix); g.add(o); }); return g; }
