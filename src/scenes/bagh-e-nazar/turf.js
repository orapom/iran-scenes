// The sward seen from above, drawn once: some thousands of long thin blades lying over one another, dark between them. Red: how light a blade is,
// green: how far it has gone to yellow. The ground's shader lays it and varies its light with the noise, so that it does not repeat; grass.js sets real blades of
// the same tones on it near the eye (commons-20).
import { CanvasTexture, LinearMipmapLinearFilter, MeshLambertMaterial, RepeatWrapping } from 'three';
import { rng } from '../../tex.js';

export const meta = {
  id: 'bagh-e-nazar/turf', name: { fa: 'بافت چمن', en: 'Sward, seen from above' }, kind: 'material', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.4, d: 1.4, h: 0 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 0 },
};
let made = null;
export function turf() {
  if (made) return made; const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = rng(2020), n = 5200; g.fillStyle = 'rgb(26,90,0)'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < n; i++) {
    const t = i / n, x = r() * N, y = r() * N, a = r() * 6.283, l = 22 + r() * 42, w = 1.3 + r() * 1.5, k = (r() - 0.5) * 0.9, v = Math.round((34 + 190 * Math.pow(t, 1.15)) * (0.55 + 0.6 * r())), h = Math.round(255 * (r() < 0.14 ? 0.75 + 0.25 * r() : 0.45 * r()));
    const ux = Math.cos(a), uy = Math.sin(a), ex = Math.cos(a + k), ey = Math.sin(a + k); g.fillStyle = `rgb(${v},${h},0)`;
    for (const o of [0, -N, N]) for (const e of [0, -N, N]) { const X = x + o, Y = y + e; if (X < -70 || X > N + 70 || Y < -70 || Y > N + 70) continue; const mx = X + ux * l * 0.55, my = Y + uy * l * 0.55; g.beginPath(); g.moveTo(X - uy * w * 0.6, Y + ux * w * 0.6); g.quadraticCurveTo(mx - uy * w, my + ux * w, X + (ux + ex) * l * 0.5, Y + (uy + ey) * l * 0.5); g.quadraticCurveTo(mx + uy * w, my - ux * w, X + uy * w * 0.6, Y - ux * w * 0.6); g.fill(); }
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 3; return made = t;
}
// alone, in the part viewer: the two channels turned into the lawn's greens
export function build() { const m = new MeshLambertMaterial({ map: turf() }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(vec3(0.135, 0.222, 0.055), vec3(0.285, 0.31, 0.10), diffuseColor.g) * (0.05 + 2.1 * pow(diffuseColor.r, 1.25));'); }; m.customProgramCacheKey = () => 'bnz-turf'; return m; }
