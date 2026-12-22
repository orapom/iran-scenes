// The flags before the front (photos bl07, bl08, nd15): the national flag and plain green ones hanging from tall poles in the court, stirring in
// the wind. The writing along the national flag's bands is too fine to show and is left out; its emblem is drawn in outline.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { Bag } from './kit.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/flags', name: { fa: 'پرچم‌ها', en: 'Flags' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 13, d: 1, h: 9.4 },
  sources: ['reference photos bl07, bl08, nd15 (SOURCES.md)'],
  budget: { tris: 1200, textures: 1 },
};
// x, z, pole's height, flag's row in the sheet, phase
const POLES = [[-1.6, 31.6, 9.0, 0, 0], [-10.6, 31.2, 8.2, 1, 2.1], [6.2, 31.4, 8.2, 1, 4.0]];
export function flagSheet() {
  const [c, g] = canvas(384, 512); for (const [y, col] of [[0, '#1f8a4c'], [86, '#f1efe8'], [171, '#c8242c']]) { g.fillStyle = col; g.fillRect(0, y, 384, 86); }
  g.strokeStyle = '#c8242c'; g.lineWidth = 6; g.beginPath(); g.moveTo(192, 98); g.lineTo(192, 158); g.stroke(); for (const s of [-1, 1]) for (const r of [17, 27]) { g.beginPath(); g.ellipse(192 + s * 5, 128, r, 28, 0, s > 0 ? -1.15 : Math.PI - 1.15, s > 0 ? 1.15 : Math.PI + 1.15); g.stroke(); }
  g.fillStyle = '#12804a'; g.fillRect(0, 256, 384, 256); return tex(c, false);
}
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('flag-poles'), P = [], U = [], A = [], I = [], nx = 12, ny = 7; for (const [x, z, h, row, ph] of POLES) { B.add(M.iron, new CylinderGeometry(0.03, 0.045, h, 8).translate(x, h / 2, z)); const b = P.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny; P.push(x, h - 0.1, z); U.push(u, row ? v * 0.5 : 0.5 + v * 0.5); A.push(u, 1 - v, ph); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i; I.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('normal', new Float32BufferAttribute(P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute('aFlag', new Float32BufferAttribute(A, 3)); g.setIndex(I);
  const m = M.flag, T = m.userData.time; if (!m.userData.wind) { m.userData.wind = true; const f = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.uniforms.uFlagT = T; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFlag; uniform float uFlagT;').replace('#include <begin_vertex>', `
      float fs = aFlag.x, ft = uFlagT * 1.3 + aFlag.z, open = 0.5 + 0.12 * sin(uFlagT * 0.23 + aFlag.z);   // it half hangs: the free end sinks and folds
      vec3 transformed = position + vec3(fs * 1.5 * open, -aFlag.y * 0.95 - fs * fs * 0.95 * (1.0 - open * 0.7), (sin(fs * 9.0 - ft * 2.6 + aFlag.y * 1.6) * 0.16 + sin(fs * 17.0 - ft * 3.7) * 0.04) * fs);`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(-cos(aFlag.x * 9.0 - (uFlagT * 1.3 + aFlag.z) * 2.6 + aFlag.y * 1.6) * 1.0 * aFlag.x, 0.1, 1.0));'); }; m.customProgramCacheKey = () => key + '-flag'; }
  const cloth = new Mesh(g, m); cloth.frustumCulled = false; cloth.userData.noCollide = true; const G = new Group(); G.name = 'flags'; G.add(B.group(), cloth); G.userData.update = (t) => { if (!ctx.STILL) T.value = t; }; return G;
}
