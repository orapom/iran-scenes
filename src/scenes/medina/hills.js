// The low twin hills on the western horizon, as seen from Al-Baqi (today-wikishia-cemetery).
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, MeshBasicMaterial, Color, DoubleSide } from 'three';
export const meta = {
  id: 'medina/hills', name: { fa: 'کوه‌های باختری', en: 'The western hills' }, kind: 'terrain', place: 'baqi', made: 'code', size: { w: 700, d: 1900, h: 50 },
  sources: ['src/scenes/baqi/PLAN.md#25-ground-and-grave-fields'], budget: { tris: 400 },
};
export function build() {
  const G = new Group();
  // the hills: a ridge 2.4 km off, compass 256-271, two humps as in today-wikishia-cemetery
  const V = [], I = [], R = 1900, n = 180; for (let i = 0; i <= n; i++) { const t = i / n, a = (252 + 21 * t) * Math.PI / 180, rg = (f, o) => 1 - Math.abs(2 * ((k) => { const u = Math.floor(k), v = k - u, hs = (n) => { const w = Math.sin(n * 127.1 + o) * 43758.5; return w - Math.floor(w); }; return hs(u) + (hs(u + 1) - hs(u)) * v; })(t * f) - 1), h = Math.pow(Math.sin(Math.PI * t), 0.6) * (13 + 24 * Math.exp(-Math.pow((t - 0.33) / 0.14, 2)) + 28 * Math.exp(-Math.pow((t - 0.70) / 0.17, 2)) + 9 * rg(9, 1) + 6 * rg(23, 5) + 3 * rg(61, 9)); const x = 590 + Math.sin(a) * R, z = -41 - Math.cos(a) * R; V.push(x, -5, z, x, h, z); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setIndex(I); const hill = new MeshBasicMaterial({ color: '#7f8898', side: DoubleSide, fog: false }), day = new Color('#8b8a8c'), nt = new Color('#1b1613'); G.add(new Mesh(g, hill));
  G.userData.applyColors = (col, night) => hill.color.copy(col.sky3).lerp(night > 0.5 ? nt : day, 0.6 + 0.3 * night); return G;
}
