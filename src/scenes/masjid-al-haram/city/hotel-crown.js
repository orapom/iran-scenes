// The crown of the white hotels' middle block (fronts-01, f01-327266): over its front a wall with a clock between two small
// shoulders, under a thin curved canopy. Sizes read off fronts-01 against the storeys (3.4 m); no name, no sign.
import { Group, Matrix4 } from 'three';
import { hookNight } from '../gates/materials.js';
import { CityKit } from './kit.js';
import { cityMaterial } from './material.js';

export const meta = {
  id: 'masjid-al-haram/hotel-crown', name: { fa: 'تاج و ساعت هتل سفید', en: "The white hotel's crown and clock" }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 24, d: 9, h: 9 }, sources: ['places/masjid-al-haram/notes/fronts.md'], budget: { tris: 600 },
};
const AT = [-431.5, 157], TO = [0.83, -0.558], HW = 12, D = 9, WALL = 6.2, RISE = 3.8, CLOCK = 2.6;   // the front's middle, the way it looks

export function crown(k, y) {
  const m0 = k.m, [nx, nz] = TO; k.m = new Matrix4().set(-nz, 0, nx, AT[0], 0, 1, 0, y, nx, 0, nz, AT[1], 0, 0, 0, 1); if (k.m.determinant() < 0) k.m.set(nz, 0, nx, AT[0], 0, 1, 0, y, -nx, 0, nz, AT[1], 0, 0, 0, 1);
  const N = 14, at = (i) => { const x = -HW + 2 * HW * i / N; return [x, WALL - 0.6 + RISE * Math.sqrt(Math.max(0, 1 - (x / (HW + 0.6)) ** 2))]; }, Q = (...a) => k.quad('fronts', ...a, [[0, 0], [1, 0], [1, 1], [0, 1]]);
  k.set('plain', 'flood', 0);
  for (let i = 0; i < N; i++) {
    const [xa, ya] = at(i), [xb, yb] = at(i + 1), e = 1.4, t = 0.55;
    Q([xa, 0, 0], [xb, 0, 0], [xb, yb, 0], [xa, ya, 0], '#efeae0'); Q([xb, 0, -D], [xa, 0, -D], [xa, ya, -D], [xb, yb, -D], '#e4ded2');
    Q([xa, ya, e], [xb, yb, e], [xb, yb + t, e], [xa, ya + t, e], '#f4f0e8'); Q([xa, ya + t, e], [xb, yb + t, e], [xb, yb + t, -D], [xa, ya + t, -D], '#d9d3c7'); Q([xb, yb, e], [xa, ya, e], [xa, ya, 0], [xb, yb, 0], '#8f887c');
  }
  for (const s of [-1, 1]) { k.box('fronts', s * HW - 1.1, s * HW + 1.1, 0, 5.2, -D, 0.8, '#e9e3d8', ''); k.box('fronts', s * HW * 0.55 - 0.45, s * HW * 0.55 + 0.45, 0, 6.4, 0, 0.5, '#e2dcd0', ''); }
  const disc = (r, z, col, n = 20) => { for (let i = 0; i < n; i += 2) { const p = [0, 1, 2].map((d) => { const a = (i + d) / n * Math.PI * 2; return [Math.cos(a) * r, 4 + Math.sin(a) * r, z]; }); Q([0, 4, z], ...p, col); } };
  disc(CLOCK + 0.35, 0.12, '#8a8172'); k.set('plain', 'glow', 0); disc(CLOCK, 0.2, '#faf8f2');
  k.set('plain', 'dark', 0); k.box('fronts', -0.14, 0.14, 4, 6.1, 0.2, 0.3, '#2a2824', ''); k.box('fronts', -1.35, 0, 3.88, 4.12, 0.2, 0.3, '#2a2824', '');   // nine o'clock, hands fixed
  k.m = m0;
}
export function build(ctx) { const k = new CityKit(), g = new Group(); crown(k, 0); k.into(g, { fronts: cityMaterial(ctx) }, { name: 'hotel-crown', shadow: false }); return hookNight(g, ctx); }
