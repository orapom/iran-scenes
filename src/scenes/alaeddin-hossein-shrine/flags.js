// The flags before the front (photos bl07, bl08, nd15): the national flag and plain green ones hanging from tall poles in the court, stirring in
// the wind. The national flag is the official one, by the shared src/lib/flag.js, 7:4, its writing the right way round on both faces.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { RATIO, drawIranFlag } from '../../lib/flag.js';
import { Bag } from './kit.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/flags', name: { fa: 'پرچم‌ها', en: 'Flags' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 13, d: 1, h: 9.4 },
  sources: ['reference photos bl07, bl08, nd15 (SOURCES.md)', 'src/lib/flag.js (the official drawing)'],
  budget: { tris: 2200, textures: 1 },
};
// x, z, pole's height, flag's row in the sheet, phase
const POLES = [[-1.6, 31.6, 9.0, 0, 0], [-10.6, 31.2, 8.2, 1, 2.1], [6.2, 31.4, 8.2, 1, 4.0]];
export function flagSheet() {
const W = 1024, H = Math.round(W / RATIO), [c, g] = canvas(W, H * 2); drawIranFlag(g, 0, 0, W); g.fillStyle = '#12804a'; g.fillRect(0, H, W, H); return tex(c, false);
}
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('flag-poles'), P = [], U = [], A = [], I = [], N = [], nx = 12, ny = 7; for (const [x, z, h, row, ph] of POLES) { B.add(M.iron, new CylinderGeometry(0.03, 0.045, h, 8).translate(x, h / 2, z)); for (const face of [1, -1]) { const b = P.length / 3;   // two faces, the back one with its own u, so that nothing is ever read reversed
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny; P.push(x, h - 0.1, z); N.push(0, 0, face); U.push(face > 0 ? u : 1 - u, row ? v * 0.5 : 0.5 + v * 0.5); A.push(u, (1 - v) * (row ? 1 : 1.5 / RATIO / 0.95), ph); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i; I.push(...(face > 0 ? [a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1] : [a, a + nx + 2, a + 1, a, a + nx + 1, a + nx + 2])); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('aFlag', new Float32BufferAttribute(A, 3)); g.setIndex(I);
  const m = M.flag, T = m.userData.time; if (!m.userData.wind) { m.userData.wind = true; const f = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.uniforms.uFlagT = T; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFlag; uniform float uFlagT;').replace('#include <begin_vertex>', `
      float fs = aFlag.x, ft = uFlagT * 1.3 + aFlag.z, open = 0.5 + 0.12 * sin(uFlagT * 0.23 + aFlag.z);   // it half hangs: the free end sinks and folds
      vec3 transformed = position + vec3(fs * 1.5 * open, -aFlag.y * 0.95 - fs * fs * 0.95 * (1.0 - open * 0.7), (sin(fs * 9.0 - ft * 2.6 + aFlag.y * 1.6) * 0.16 + sin(fs * 17.0 - ft * 3.7) * 0.04) * fs);`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(-cos(aFlag.x * 9.0 - (uFlagT * 1.3 + aFlag.z) * 2.6 + aFlag.y * 1.6) * 1.0 * aFlag.x, 0.1, 1.0)) * sign(normal.z);'); }; m.customProgramCacheKey = () => key + '-flag2'; }
  const cloth = new Mesh(g, m); cloth.frustumCulled = false; cloth.userData.noCollide = true; const G = new Group(); G.name = 'flags'; G.add(B.group(), cloth); G.userData.update = (t) => { if (!ctx.STILL) T.value = t; }; return G;
}
