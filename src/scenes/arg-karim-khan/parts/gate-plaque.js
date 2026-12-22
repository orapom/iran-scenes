// The star-shaped glazed plaque over the inner gate door on the east range: a blue and white floral border round a field
// that carries an inscription. The text is not confirmed, so the field stays plain (r0328).
import { Group, Mesh, Shape, ExtrudeGeometry, MeshStandardMaterial } from 'three';
import { canvas, texture } from '../materials/canvas.js';
import { nightGlow } from '../materials/night-glow.js';

export const meta = {
  id: 'arg-karim-khan/gate-plaque', name: { fa: 'لوح کاشی درگاه', en: 'Tile plaque over the inner gate' },
  kind: 'inscription', place: 'arg-karim-khan', made: 'code', size: { w: 1.04, d: .03, h: 1.14 },
  sources: ['inventory #13, #30: r0328; text not yet read from a clear photo'], budget: { tris: 300 },
};
const outline = (k) => { const p = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + Math.PI / 2, r = (i % 2 ? .4 : i % 4 === 0 ? .56 : .5) * k; p.push([r * Math.cos(a) * .93, r * Math.sin(a)]); } return p; };
export function build(ctx, m = null) {
  const S = 512, g = canvas(S, S), px = (v) => (v / 1.2 + .5) * S, path = (k) => { g.beginPath(); for (const [x, y] of outline(k)) g.lineTo(px(x), px(-y)); g.closePath(); };
  g.fillStyle = '#dfe2da'; g.fillRect(0, 0, S, S); path(1); g.lineWidth = 16; g.strokeStyle = '#3d6f8e'; g.stroke();
  for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, r = .405 + .03 * Math.sin(i * 2.1); g.fillStyle = ['#3d6f8e', '#c79a3c', '#5d8f7a', '#8a4a48'][i % 4]; g.beginPath(); g.ellipse(px(r * Math.cos(a) * .95), px(r * Math.sin(a)), 9, 6, a, 0, 7); g.fill(); }
  path(.72); g.fillStyle = '#2f4f74'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#d9c27c'; g.stroke();
  const s = new Shape(); outline(1).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  const geo = new ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.2 + .5, p.getY(i) / 1.2 + .5);
  const mat = nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .3 }), { wash: .16 }), mesh = new Mesh(geo, mat), root = new Group(); mesh.name = 'tile plaque'; mesh.receiveShadow = true;
  if (m) mesh.applyMatrix4(m); root.add(mesh); root.userData.applyColors = (col, n) => mat.userData.setNight(n); return root;
}
