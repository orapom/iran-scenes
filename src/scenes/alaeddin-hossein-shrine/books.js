// Real books for the shelves (photos ap-library, ap-manuscripts): each a body of its own with a rounded back, cream pages seen from above between its boards, title lines in gilt or white, the library's white mark near the
// foot; sets of one height and colour beside odd volumes, some leaning, gaps, here and there a shelf half empty. All books of a room are one instanced mesh.
//   const K = shelfOfBooks(seed); K.fill(length, clear height, matrix)      matrix: from the shelf's frame (x along it, y up from the board, z = 0 at the books' backs, looking to +z)
//   K.fill(..., { tape: '#d2592a', school: true, lean: 0.2, from: 0.3 })   school books of one shelf: thin, a strip of coloured tape round the foot, all leaning one way, the shelf empty up to `from` of its length (library-014-00)
//   K.mesh(L)      L: roomLight() of the room; old: the brown and black leather of the manuscripts' cases
import { BoxGeometry, Color, Euler, InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { roomLight } from './room-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/books', name: { fa: 'کتاب‌های کتابخانه', en: 'The books on the shelves' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.9, d: 0.2, h: 0.27 },
  sources: ['reference photos ap-library, ap-manuscripts (SOURCES.md)'], budget: { tris: 90000 },
};
const NEW = ['#1f4d6b', '#256b5a', '#1d3a5e', '#2f7f86', '#cfc9b4', '#7d9a45', '#c8b75a', '#6d1f2b', '#e2ded0', '#33533a', '#4a6f8f', '#8b8a7c', '#a9c0b4', '#2b2d38', '#93352f', '#3c7a5c', '#d8d2b2', '#184a4a'], SCHOOL = ['#d9dce4', '#cfd6e2', '#e6e4de', '#b9c4d6', '#8fa6c4', '#d8d2c0', '#c9d6c0', '#e8e6e6', '#4f83b8', '#b8434c', '#e0c94e', '#5a9a72', '#7a5a94', '#d0d4d8'], OLD = ['#3d2b22', '#2a2523', '#54382a', '#5d4a3a', '#1f2f3a', '#6e5540', '#3a3f34', '#7b2f2a', '#2d3f55', '#8a7a60'];
// cloth and paper faded by years of light: each a little greyer than its dye
const dull = (c, v) => { const q = new Color(c), l = q.r * 0.3 + q.g * 0.59 + q.b * 0.11; return q.lerp(new Color(l, l * 0.97, l * 0.9), 0.36).multiplyScalar(v); };
export function shelfOfBooks(seed = 7, old = false) {
  const R = rng(seed), P = old ? OLD : NEW, L = [], q = new Quaternion(), e = new Euler();
  let clear = 0.33, tape = null; const one = (x, w, h, d, lean, back, col, M) => { const m = new Matrix4().compose(new Vector3(x, 0, -back), q.setFromEuler(e.set(0, 0, -lean)), new Vector3(w, h, d)); L.push([m.premultiply(M), col, w, h, R(), clear, tape]); };
  return { fill(len, top, M, o = {}) {
    clear = top; tape = o.tape ? new Color(o.tape) : null; if (o.lean) { const a = o.lean; let x = (o.from || 0) * len + 0.004, h = 0.25; while (x + h * Math.sin(a) < len - 0.03) { h = Math.min((top - 0.02) / Math.cos(a), 0.24 + R() * 0.03); const w = 0.007 + R() * R() * 0.022; one(x, w, h, 0.19 + R() * 0.02, a * (0.94 + R() * 0.1), R() * 0.012, dull(SCHOOL[Math.floor(R() * SCHOOL.length)], 0.9 + R() * 0.2), M); x += w / Math.cos(a) + 0.001; } return; }
    let x = 0.004; const end = len - (R() < 0.3 ? len * R() * 0.45 : 0.01); while (x < end - 0.02) {
      const set = R() < 0.42, n = set ? 3 + Math.floor(R() * 10) : 1 + Math.floor(R() * 4), h0 = Math.min(top - 0.02, 0.2 + R() * 0.075), w0 = 0.014 + R() * 0.026, c0 = P[Math.floor(R() * P.length)];
      for (let i = 0; i < n && x < end - 0.02; i++) { const w = set ? w0 : 0.01 + R() * R() * 0.045, h = set ? h0 : Math.min(top - 0.02, h0 + (R() - 0.5) * 0.05), v = 0.86 + R() * 0.26; one(x, w, h, 0.13 + h * 0.2, 0, R() * (set ? 0.006 : 0.022), dull(set ? c0 : P[Math.floor(R() * P.length)], v), M); x += w + 0.0008; }
      if (R() < 0.5 && x < end - 0.16) { const a = 0.08 + R() * 0.2, k = 2 + Math.floor(R() * 8), h = Math.min(top - 0.03, 0.19 + R() * 0.06), w = 0.012 + R() * 0.018; x += h * Math.sin(a); for (let i = 0; i < k && x < end - 0.03; i++) { one(x - h * Math.sin(a), w, h, 0.17, a, R() * 0.01, dull(P[Math.floor(R() * P.length)], 0.8 + R() * 0.25), M); x += w / Math.cos(a) + 0.001; } x += 0.006; } } },
  mesh(light) {
    const g = new BoxGeometry(1, 1, 1).translate(0.5, 0.5, -0.5), m = light.mat(null, { col: '#ffffff' }), was = m.onBeforeCompile, A = new Float32Array(L.length * 4), T = new Float32Array(L.length * 3); L.forEach(([, , w, h, s, top, tp], i) => { A.set([w, h, s, top], i * 4); T.set(tp ? [tp.r, tp.g, tp.b] : [-1, 0, 0], i * 3); }); g.setAttribute('aBook', new InstancedBufferAttribute(A, 4)); g.setAttribute('aTape', new InstancedBufferAttribute(T, 3));
    m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace('mat3(modelMatrix) * normal', 'mat3(modelMatrix) * mat3(instanceMatrix) * (normal / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)))').replace('(modelMatrix * vec4(position, 1.0)).xyz', '(modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz').replace('#include <common>', '#include <common>\nattribute vec4 aBook; attribute vec3 aTape; varying vec3 vB, vBn, vTp; varying vec4 vBk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position; vBn = normal; vBk = aBook; vTp = aTape;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB, vBn, vTp; varying vec4 vBk; float bh(float n) { return fract(sin(n * 127.1 + vBk.z * 311.7) * 43758.5453); }').replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 c = diffuseColor.rgb; float x = vB.x, y = vB.y * vBk.y, px = max(fwidth(y), 1e-5), nr = 1.0 - smoothstep(0.0015, 0.006, px);
          if (vBn.y > 0.5) { float b = min(x, 1.0 - x) * vBk.x; c = b < 0.0018 ? c * 0.8 : mix(vec3(0.62, 0.55, 0.42), vec3(0.82, 0.78, 0.66), bh(2.0)) * (0.62 + 0.3 * bh(floor(x * vBk.x / 0.0007)) * nr); c *= vB.z > -0.06 ? 0.7 : 1.0; }
          else if (vBn.z > 0.5) { float r = x * 2.0 - 1.0; vec3 ink = bh(1.0) < 0.55 ? vec3(0.7, 0.55, 0.25) : vec3(0.75); float t = vB.y, in_ = step(abs(r), 0.72), l = 0.0;
            l = max(l, step(abs(t - 0.93), 0.006) * step(0.3, bh(4.0))); l = max(l, step(abs(t - 0.52), 0.005) * step(0.5, bh(5.0))); float v = (t - 0.6) / 0.27, vr = v * 13.0, w = step(0.0, v) * step(v, 1.0) * step(0.45, bh(floor(vr) + 6.0)) * smoothstep(0.24, 0.12, abs(fract(vr) - 0.5)) * step(abs(r + 0.2 * bh(floor(vr) + 31.0) - 0.1), 0.12 + 0.4 * bh(floor(vr) + 20.0)) * (0.55 + 0.45 * step(0.35, fract(r * 3.7 + bh(floor(vr))))); l = max(l, w * 0.75 * step(0.014, vBk.x));
            c = mix(c, ink, l * in_ * 0.8 * nr); c *= 0.94 + 0.12 * bh(floor(t * 60.0) + 40.0) * nr; float a = step(0.028, y) * step(y, 0.058); c = mix(c, vec3(0.84, 0.84, 0.8) * (0.86 + 0.14 * step(0.5, fract(y * 210.0))), a * step(abs(r), 0.96) * step(0.08, bh(9.0)));
            c *= 0.5 + 0.62 * pow(max(0.0, 1.0 - r * r), 0.55); }
          else c *= 0.72; if (vTp.x >= 0.0 && y < 0.05) c = mix(vTp, vec3(0.82), step(0.5, vBn.z) * step(y, 0.018) * step(0.4, bh(3.0))) * (vBn.z > 0.5 ? 0.75 + 0.35 * sin(3.14 * x) : 0.7);
          c *= 1.0 - 0.5 * exp(-max(0.0, vBk.w - y) * 11.0) * (vBn.z > 0.5 ? 1.0 : 1.4); c *= 0.55 + 0.45 * smoothstep(0.0, 0.03, y); diffuseColor.rgb = c; }`); };
    const key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-books'; const I = new InstancedMesh(g, m, L.length); L.forEach(([M, c], i) => { I.setMatrixAt(i, M); I.setColorAt(i, c); }); I.name = 'books'; I.userData.noCollide = true; I.computeBoundingSphere(); return I; } };
}
export function build(ctx) { const K = shelfOfBooks(5); K.fill(0.9, 0.3, new Matrix4()); return K.mesh(roomLight(ctx, { box: [-3, 3, 0, 3, -3, 3], amb: 0.7 })); }
