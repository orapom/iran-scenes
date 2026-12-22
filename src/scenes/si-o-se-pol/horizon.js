// The hills round the Isfahan plain at their true bearings and heights (horizon-data.js, from elevation data): Kuh-e Soffeh stands
// 5.8 degrees high in the south-south-west, behind the opening view; northward the plain is almost flat. Three bands of distance,
// each paler than the one before it. The strips keep their distance from the eye, as hills do.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, MeshBasicMaterial, Color, DoubleSide } from 'three';
import { BANDS } from './horizon-data.js';
export const meta = {
  id: 'si-o-se-pol/horizon', name: { fa: 'کوه صفه و تپه‌های پیرامون', en: 'Kuh-e Soffeh and the hills' }, kind: 'terrain', place: 'si-o-se-pol', made: 'code',
  generator: 'src/scenes/si-o-se-pol/dem-horizon.mjs', size: { w: 4600, d: 4600, h: 232 }, sources: ['places/si-o-se-pol/NOTES.md#horizon'], budget: { tris: 4320 },
};
export const NORTH = 33.5;   // the true bearing of the world's -z
const ROCK = new Color('#93806c'), NIGHT = new Color('#0c1220'), VEIL = [0.5, 0.74, 0.87];
export function build() {
  const G = new Group(), mats = [];
  BANDS.forEach((b, k) => {
    const R = 2050 + k * 120, n = b.length, pos = [], col = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / 2 - NORTH) * Math.PI / 180, h = b[i % n] / 100, sl = b[(i + 1) % n] - b[(i + n - 1) % n], y = R * Math.tan(h * Math.PI / 180);
      pos.push(Math.sin(a) * R, -30, -Math.cos(a) * R, Math.sin(a) * R, y, -Math.cos(a) * R);
      const s = Math.max(0.72, Math.min(1.2, 1 + sl * 0.0022)); col.push(0.96, 0.96, 0.96, s, s, s);
      if (i < n) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide, color: ROCK }); mats.push(m);
    const o = new Mesh(g, m); o.renderOrder = -3 - k; o.frustumCulled = false; G.add(o);
  });
  G.userData.applyColors = (haze, night) => mats.forEach((m, k) => m.color.copy(ROCK).lerp(haze, VEIL[k]).lerp(NIGHT, night * 0.85));
  G.userData.follow = (p) => G.position.set(p.x, 0, p.z);
  return G;
}
