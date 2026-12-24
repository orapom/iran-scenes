// Three signs at the south-west corner of the square, where Hosseini street begins (frame v-209IE-112.5): the high direction board in three fields, green, white and orange, on two posts, with its arrows (its small words cannot be
// read on the film: left out); the blue board «پارکینگ» with P and an arrow on a white wheeled trestle; the round lamp-post lanterns are the arcade's. The spots are by eye (D).
import { BoxGeometry, CylinderGeometry, Mesh, MeshStandardMaterial, Group, PlaneGeometry } from 'three';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/street-signs', name: { fa: 'تابلوهای گوشهٔ میدان', en: 'Road signs at the corner of the square' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 12, d: 10, h: 3.9 },
  sources: ['reference frame v-209IE-112.5 (SOURCES.md)'], budget: { tris: 400, textures: 2 },
};
const arrow = (g, x, y, s, d) => { g.beginPath(); for (const [a, b] of [[-1, -0.12], [0.35, -0.12], [0.35, -0.42], [1, 0], [0.35, 0.42], [0.35, 0.12], [-1, 0.12]]) g.lineTo(x + a * s * d, y + b * s); g.closePath(); g.fill(); };
function board() {
  const [c, g] = canvas(512, 600); g.fillStyle = '#e8e8e2'; g.fillRect(0, 0, 512, 600); for (const [y, h, col, ink] of [[8, 184, '#1f6b46', '#eef2ec'], [200, 92, '#eceae2', '#1f6b46'], [300, 92, '#eceae2', '#1f6b46'], [400, 92, '#1f7a50', '#eef2ec'], [500, 92, '#cf5a24', '#f6efe4']]) { g.fillStyle = col; g.fillRect(8, y, 496, h); g.fillStyle = ink; arrow(g, 440, y + h - 46, 40, 1); } return tex(c, false);
}
function parking() {
  const [c, g] = canvas(512, 360); g.fillStyle = '#f0f0ec'; g.fillRect(0, 0, 512, 360); g.fillStyle = '#1c3f8f'; g.fillRect(12, 12, 488, 336); g.fillStyle = '#f4f4f0'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '700 120px Arial, sans-serif'; g.fillText('P', 88, 120); g.font = '700 92px "Vazirmatn", "Geeza Pro", Tahoma, sans-serif'; g.direction = 'rtl'; g.fillText('پارکینگ', 318, 116); arrow(g, 256, 262, 110, -1); return tex(c, false);
}
export function build(ctx) {
  const { M, U } = shared(ctx), G = new Group(), lit = []; G.name = 'street-signs';
  const plate = (t, w, h, x, y, z, ry) => { const m = new MeshStandardMaterial({ map: t, roughness: 0.55, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.02 }); lit.push(m); const f = new Mesh(new PlaneGeometry(w, h), m), b = new Mesh(new BoxGeometry(w, h, 0.03), M.louvreGrey), q = new Group(); f.position.z = 0.017; q.add(f, b); q.position.set(x, y, z); q.rotation.y = ry; q.updateMatrixWorld(); G.add(q); return q; };
  const rod = (q, x, y0, y1, z = -0.05, r = 0.035) => { const m = new Mesh(new CylinderGeometry(r, r, y1 - y0, 8), M.louvreGrey); m.position.set(x, (y0 + y1) / 2 - q.position.y, z); m.castShadow = true; q.add(m); };
  { const q = plate(board(), 1.5, 1.76, -33.4, 2.9, 121.5, 1.25); for (const s of [-1, 1]) rod(q, s * 0.62, 0, 3.7); }
  { const q = plate(parking(), 1.15, 0.8, -40.5, 1.15, 104.5, 1.0); for (const s of [-1, 1]) { rod(q, s * 0.6, 0.1, 1.62, -0.03, 0.022); const foot = new Mesh(new BoxGeometry(0.05, 0.05, 0.8), M.railWhite); foot.position.set(s * 0.6, 0.12 - 1.15, -0.03); q.add(foot); } }
  G.userData.applyColors = () => { for (const m of lit) m.emissiveIntensity = 0.02 + 0.1 * U.uLamp.value; }; return G;
}
