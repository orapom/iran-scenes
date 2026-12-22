// A picker's white woven sack lying open on the ground, half full of picked flowers (photos 03 and 08). Plain: no lettering.
import { Group, Mesh, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { vnoise, smooth } from './shade.js';
import { build as heap } from './heap.js';

export const meta = {
  id: 'saffron-fields/sack', name: { fa: 'گونی گل', en: 'Sack of flowers' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 0.62, d: 0.9, h: 0.46 }, sources: ['NOTES.md'], budget: { tris: 50000 },
};
// along the cloth, from the closed end to the mouth, over the turned-back rim, and down inside: [axis 0..1, radius]
const LINE = [[0, 0.02], [0.03, 0.07], [0.12, 0.13], [0.28, 0.19], [0.48, 0.225], [0.68, 0.24], [0.76, 0.262], [0.88, 0.275], [0.97, 0.283], [1, 0.272], [0.98, 0.258], [0.88, 0.245], [0.76, 0.235], [0.64, 0.225], [0.55, 0.2]];
function spot(t, r, a) {   // a point round the sack's bent axis; the ground presses it flat
  const z = -0.46 + 0.62 * t, y = 0.1 + 0.13 * t ** 1.4, tip = 0.62 * smooth(0.45, 1, t);   // the mouth tips up
  const n = vnoise(Math.cos(a) * 2.2 + 7, Math.sin(a) * 2.2 + t * 4, 41) - 0.5, f = vnoise(Math.cos(a) * 6 + t * 2, Math.sin(a) * 6 + t * 7, 42) - 0.5, k = r * (1 + 0.3 * n + 0.2 * f + 0.07 * (vnoise(Math.cos(a) * 15 + t * 5, Math.sin(a) * 15 - t * 19, 43) - 0.5));
  const u = Math.cos(a) * k * 1.13, v = Math.sin(a) * k * 0.86, Y = y + v * Math.cos(tip) + 0.03 * n;
  return [u * (1 + 0.5 * smooth(0.06, -0.12, Y)), Y < 0.02 ? 0.02 + (Y - 0.02) * 0.12 : Y, z - v * Math.sin(tip) + 0.03 * f];
}
export function build({ seed = 3 } = {}) {
  const g = new Group(), N = 56, M = (LINE.length - 1) * 3, P = [], T = [], ix = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const f = j / 3, q = Math.min(LINE.length - 2, Math.floor(f)), s = f - q, a = (i % N) / N * 6.28318; P.push(...spot(LINE[q][0] + (LINE[q + 1][0] - LINE[q][0]) * s, LINE[q][1] + (LINE[q + 1][1] - LINE[q][1]) * s, a)); T.push(i / N * 190, f * 14);
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(P, 3)); b.setAttribute('uv', new Float32BufferAttribute(T, 2)); b.setIndex(ix); b.computeVertexNormals();
  const m = new MeshStandardMaterial({ color: '#dedcd6', roughness: 0.7, side: DoubleSide }); m.name = 'sack'; m.defines = { USE_UV: '' };
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    vec2 wv = abs(fract(vUv) - 0.5); float fine = 1.0 - smoothstep(0.2, 0.7, max(fwidth(vUv.x), fwidth(vUv.y)));   // flat tapes, over and under
    diffuseColor.rgb *= 1.0 - fine * (0.28 * smoothstep(0.36, 0.5, max(wv.x, wv.y)) + 0.08 * mod(floor(vUv.x) + floor(vUv.y), 2.0));`); };
  g.add(new Mesh(b, m));
  const h = heap({ seed, count: 170, at: (p, q) => { const a = q * 6.283, r = Math.sqrt(p); return [0.2 * r * Math.cos(a), 0.165 + 0.075 * (1 - p) - 0.035 * r * Math.sin(a), 0.09 + 0.18 * r * Math.sin(a)]; } }); g.add(h);
  g.traverse((o) => { o.castShadow = true; }); g.userData.update = h.userData.update; return g;
}
