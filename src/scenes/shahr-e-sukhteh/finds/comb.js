// A wooden comb from Building 1's workshop (Workshop 1, cat. 679 and its kin: report 3 pp. 567-568, fig. 18): crescent back that runs out in a horn on one
// side, a stepped pattern inlaid above the teeth. About 9 cm wide by the scale bars of the plate.
import { ExtrudeGeometry, Group, Mesh, Shape, BoxGeometry } from 'three';
import { mat, picture } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/comb', name: { fa: 'شانهٔ چوبی', en: 'Wooden comb' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.088, d: 0.1, h: 0.005 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-finds-as-built'], budget: { tris: 3000 } };
export const find = { fa: ['شانهٔ چوبی با نقش پلکانی', 'کارگاه ساختمان ۱، هزارهٔ سوم پ.م'], en: ['Wooden comb with a stepped pattern', 'Workshop in Building 1, third millennium BC'] };
export function build() {
  const g = new Group(), k = 1 / 1000, s = new Shape(); s.moveTo(-40 * k, 0); s.lineTo(40 * k, 0); s.lineTo(41 * k, 50 * k); s.quadraticCurveTo(39.5 * k, 56 * k, 37 * k, 53 * k); s.quadraticCurveTo(28 * k, 27 * k, 0, 29 * k); s.quadraticCurveTo(-24 * k, 30 * k, -41 * k, 32 * k); s.closePath();
  const map = picture(512, 512, (c, W, H, r) => { c.fillStyle = '#b07d3e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${r() < 0.6 ? '70,40,16' : '230,190,120'},${0.06 + r() * 0.18})`; c.lineWidth = 0.7 + r() * 2.6; const x = r() * W; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 16, H); c.stroke(); } }, 679); map.repeat.set(11, 11);
  const m = mat({ map, roughness: 0.6 }), body = new ExtrudeGeometry(s, { depth: 0.0048, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 2, curveSegments: 20 }); g.add(new Mesh(body, m));
  for (let i = 0; i < 19; i++) { const x = (-37 + i * 4.1) * k, t = new BoxGeometry(0.0021, 0.046 - (i % 7 === 3 ? 0.016 : 0) - (i > 16 ? 0.012 : 0), 0.0036), p = t.attributes.position; for (let q = 0; q < p.count; q++) if (p.getY(q) < 0) { p.setX(q, p.getX(q) * 0.45); p.setZ(q, p.getZ(q) * 0.5); } const o = new Mesh(t, m); o.position.set(x, -t.parameters.height / 2 + 0.001, 0.0024); g.add(o); }
  const dark = mat({ color: '#54351c', roughness: 0.7 }); for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) if ((i + row * 2) % 4 < 2) { const o = new Mesh(new BoxGeometry(0.0074, 0.0058, 0.0007), dark); o.position.set((-32 + i * 8 + row * 2) * k, (6 + row * 6.6) * k, 0.0054); g.add(o); } g.rotation.x = -Math.PI / 2; const o = new Group(); o.add(g); g.position.set(0, 0.0008, 0.0); return o;
}
