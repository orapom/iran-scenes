// The artificial eye of grave 6705, worn by a tall woman of 28-30: half a ball a little over 2.5 cm wide of bitumen paste and fat; gold wire finer than a hair
// for the veins, a round pupil with parallel lines and rhombuses about it, a hole at each side for the thread (report 3 pp. 39-40, fig. 16).
import { Group, Mesh, SphereGeometry, TorusGeometry, BoxGeometry } from 'three';
import { mat, picture } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/artificial-eye', name: { fa: 'چشم مصنوعی', en: 'Artificial eye' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.027, d: 0.027, h: 0.0135 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-finds-as-built'], budget: { tris: 5000 } };
export const find = { fa: ['چشم مصنوعی', 'قیر و چربی با سیم زر، گور ۶۷۰۵، حدود ۲۸۰۰ پ.م'], en: ['Artificial eye', 'Bitumen paste with gold wire, grave 6705, about 2800 BC'] };
const draw = (gold) => (g, W, H, r) => {   // seen from the front, the pupil in the middle
  const C = W / 2, R = W / 2; g.fillStyle = gold ? '#000' : '#5d3c24'; g.fillRect(0, 0, W, H); if (!gold) for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '24,14,8' : '140,96,56'},${0.06 + r() * 0.2})`; const q = 1 + r() * 7; g.fillRect(r() * W, r() * H, q, q * (0.4 + r())); }
  const G = (a) => (gold ? `rgba(255,255,255,${a})` : `rgba(222,176,84,${a})`), at = (a, q) => [C + Math.cos(a) * q * R, C + Math.sin(a) * q * R], path = (P, w, a) => { g.strokeStyle = G(a); g.lineWidth = w; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  g.strokeStyle = G(0.9); g.lineWidth = 3; g.beginPath(); g.arc(C, C, R * 0.1, 0, 6.3); g.stroke(); g.fillStyle = gold ? '#333' : '#8f6a3a'; g.beginPath(); g.arc(C, C, R * 0.055, 0, 6.3); g.fill();
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2; for (const e of [-0.05, 0, 0.05]) path([at(a + e * 2.2, 0.13), at(a + e, 0.52), at(a + e * 0.9 + (r() - 0.5) * 0.05, 0.9)], 2.2, 0.75); }                                                   // rays of three parallel lines
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 6.283 + 0.2; for (const [q, w, h] of [[0.42, 0.16, 0.17], [0.42, 0.085, 0.09]]) path([at(a, q - h), at(a + w / q * 0.5, q), at(a, q + h), at(a - w / q * 0.5, q), at(a, q - h)], 2, 0.8); }                 // rhombuses between them
  for (let i = 0; i < 46; i++) { let a = r() * 6.283, q = 0.98; const P = [at(a, q)]; for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 0.13; q -= 0.035 + r() * 0.03; P.push(at(a, q)); } path(P, 1 + r() * 0.9, 0.35 + r() * 0.45); }                               // the veins
};
export function build() {
  const g = new Group(), R = 0.0133, geo = new SphereGeometry(R, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / R, z = p.getZ(i) / R, q = Math.asin(Math.min(1, Math.hypot(x, z))) / (Math.PI / 2) / (Math.hypot(x, z) || 1); uv.setXY(i, 0.5 + x * q * 0.495, 0.5 + z * q * 0.495); }
  const m = mat({ map: picture(1024, 1024, draw(false), 6705), roughness: 0.42 }); m.metalnessMap = picture(1024, 1024, draw(true), 6705); m.metalness = 0.75; g.add(new Mesh(geo, m)); const under = new Mesh(new SphereGeometry(R * 0.985, 32, 8, 0, Math.PI * 2, Math.PI / 2, 0.35), mat({ color: '#3a2618', roughness: 0.7 })); g.add(under);
  for (const s of [1, -1]) { const h = new Mesh(new TorusGeometry(0.00085, 0.00035, 6, 14), mat({ color: '#1a100a' })); h.position.set(s * R * 0.965, R * 0.24, 0); h.rotation.y = Math.PI / 2; g.add(h); const k = new Mesh(new BoxGeometry(0.0006, 0.0011, 0.0011), mat({ color: '#050302' })); k.position.copy(h.position); g.add(k); } g.position.y = 0.0025; const o = new Group(); o.add(g); return o;
}
