// A picker's white woven sack standing slumped on the ground, its mouth turned back in a cuff, half full of picked flowers
// (photos 03, 08, 09). Plain: no lettering.
import { Group, Mesh, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { U, vnoise, smooth } from './shade.js';
import { build as heap } from './heap.js';

export const meta = {
  id: 'saffron-fields/sack', name: { fa: 'گونی گل', en: 'Sack of flowers' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 0.66, d: 0.6, h: 0.45 }, sources: ['NOTES.md'], budget: { tris: 56000 },
};
// down the cloth: from the ground up the outside, over the mouth, the cuff hanging outside, back up and down the inside: [radius, height, rim 0..1]
const LINE = [[0.12, 0, 0], [0.215, 0.006, 0], [0.25, 0.05, 0], [0.262, 0.12, 0], [0.245, 0.2, 0.25], [0.24, 0.27, 0.65], [0.262, 0.262, 0.85], [0.29, 0.235, 0.9], [0.292, 0.25, 0.92], [0.275, 0.335, 1], [0.262, 0.345, 1], [0.248, 0.335, 1], [0.236, 0.27, 0.65], [0.23, 0.2, 0.25], [0.2, 0.17, 0], [0.1, 0.185, 0], [0.002, 0.19, 0]];
function spot([r, y, rim], a, f) {   // a: round it, 0 = the low front of the mouth
  const c = Math.cos(a), s = Math.sin(a), n = (k, q, e) => vnoise(c * k + 9, s * k + y * q + 5, e) - 0.5;
  const crease = (1 - 2 * Math.abs(vnoise(c * 3.4 + 20, s * 3.4 + y * 2.5, 45) - 0.5)) ** 5;   // sharp upright folds
  const R = r * (1 + 0.2 * n(1.4, 2, 41) + 0.13 * n(4.5, 7, 42) - 0.15 * crease * smooth(0.02, 0.12, y) + 0.05 * n(13, 22, 43));
  const Y = y + rim * (-0.075 * c + 0.05 * n(2.2, 0, 44) * 2 - 0.03 * crease) + 0.012 * n(9, 12, 46) * Math.min(1, y * 20);
  const q = 4, sq = 1 / (Math.abs(c) ** q + Math.abs(s) ** q) ** (1 / q) * 0.35 + 0.65;   // squarish, as a flat-sewn sack stands
  return [s * R * sq * 1.08, Math.max(y ? 0.004 : 0, Y), c * R * sq * 0.94 + rim * 0.05 * smooth(0, 0.35, y) * c];
}
export function build({ seed = 3 } = {}) {
  const g = new Group(), N = 96, S = 4, M = (LINE.length - 1) * S, P = [], T = [], ix = []; let along = 0;
  for (let j = 0; j <= M; j++) {
    const f = j / S, q = Math.min(LINE.length - 2, Math.floor(f)), s = f - q, A = LINE[Math.max(0, q - 1)], B = LINE[q], C = LINE[q + 1], D = LINE[Math.min(LINE.length - 1, q + 2)];
    const L = [0, 1, 2].map((i) => 0.5 * (2 * B[i] + (C[i] - A[i]) * s + (2 * A[i] - 5 * B[i] + 4 * C[i] - D[i]) * s * s + (3 * B[i] - A[i] - 3 * C[i] + D[i]) * s ** 3));
    along += Math.hypot(C[0] - B[0], C[1] - B[1]) / S;
    for (let i = 0; i <= N; i++) { P.push(...spot(L, (i % N) / N * 6.28318, f)); T.push(i / N * 300, along * 190); }
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(P, 3)); b.setAttribute('uv', new Float32BufferAttribute(T, 2)); b.setIndex(ix); b.computeVertexNormals();
  const m = new MeshStandardMaterial({ color: '#dfe0e0', roughness: 0.62, side: DoubleSide }); m.name = 'sack'; m.defines = { USE_UV: '' };
  m.onBeforeCompile = (s) => {
    s.uniforms.uSun = U.uSun; s.uniforms.uSunCol = U.uSunCol;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSun, uSunCol;').replace('#include <color_fragment>', `#include <color_fragment>
    vec2 wv = abs(fract(vUv) - 0.5); float fine = 1.0 - smoothstep(0.2, 0.7, max(fwidth(vUv.x), fwidth(vUv.y)));   // flat tapes, over and under
    diffuseColor.rgb *= 1.0 - fine * (0.15 * smoothstep(0.36, 0.5, max(wv.x, wv.y)) + 0.07 * mod(floor(vUv.x) + floor(vUv.y), 2.0));`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    vec3 sv = normalize((viewMatrix * vec4(uSun, 0.0)).xyz); reflectedLight.directDiffuse += uSunCol * diffuseColor.rgb * vec3(0.05, 0.052, 0.056) * (0.35 + max(dot(-normal, sv), 0.0));   // thin white cloth lets the sun through`);
  };
  g.add(new Mesh(b, m));
  const h = heap({ seed, count: 180, at: (p, q) => { const a = q * 6.283, r = Math.sqrt(p); return [0.182 * r * Math.sin(a), 0.222 + 0.06 * (1 - p) - 0.02 * r * Math.cos(a), 0.168 * r * Math.cos(a)]; } }); g.add(h);
  g.traverse((o) => { o.castShadow = true; }); g.userData.update = h.userData.update; return g;
}
