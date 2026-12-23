// The brown direction signs on cream posts, with exactly the words that can be read in the photos (c2019-03, -08, -14), the paint crazed by the sun.
// At which fork each stands is ours: chosen so that its arrow points the true way.
import { BufferGeometry, CanvasTexture, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, SRGBColorSpace } from 'three';
import { bounced } from '../land/light.js';
import { rng } from '../../../tex.js';
export const meta = { id: 'shahr-e-sukhteh/way-sign', name: { fa: 'تابلوی راهنما', en: 'Direction sign' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 1.5, d: 0.06, h: 2.3 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#today'], budget: { tris: 80 } };
export const TEXT = { east: ['منطقه مسکونی شرقی', 'The Eastern Residential Area'], monument: ['منطقه یادمانی', 'The Monumental Area'], graves: ['گورستان', 'The Graveyard'] };
const W = 1.5, H = 0.5, TIP = 0.2;
function face(left, right) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 256; const g = c.getContext('2d'), r = rng(left ? 5 : 8), both = left && right; g.fillStyle = '#3d1d18'; g.fillRect(0, 0, 768, 256); g.strokeStyle = 'rgba(150,128,96,0.32)'; g.lineWidth = 1.2;
  for (let i = 0; i < 260; i++) { let x = r() * 768, y = r() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 34; y += (r() - 0.5) * 34; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = '#ddd9d0'; g.textAlign = 'center'; const put = (t, x, w) => { g.direction = 'rtl'; g.font = `bold ${both ? 54 : 66}px Vazirmatn, Tahoma, Arial, sans-serif`; g.fillText(t[0], x, 104, w); g.direction = 'ltr'; g.font = `bold ${both ? 34 : 44}px "Arial Narrow", Arial, sans-serif`; g.fillText(t[1], x, 198, w); };
  if (both) { put(TEXT[left], 236, 230); put(TEXT[right], 536, 250); } else put(TEXT[left || right], left ? 424 : 344, 560);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
// left / right: what lies that way, for someone who reads it
export function waySign(left, right) {
  const G = new Group(), p = [], u = [], add = (s, z, m) => { const L = -W / 2, R = W / 2, a = left ? [[L, 0], [L + TIP, H / 2], [L + TIP, -H / 2]] : [[L, 0], [L, H / 2], [L, -H / 2]], b = right ? [[R, 0], [R - TIP, H / 2], [R - TIP, -H / 2]] : [[R, 0], [R, H / 2], [R, -H / 2]], ring = [a[0], a[2], b[2], b[0], b[1], a[1]], P = [], U = []; for (let i = 1; i < 5; i++) for (const q of z > 0 ? [ring[0], ring[i], ring[i + 1]] : [ring[0], ring[i + 1], ring[i]]) { P.push(q[0] * s, 1.95 + q[1] * (1 + (s - 1) * 3), z); U.push(q[0] / W + 0.5, q[1] / H + 0.5); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); const o = new Mesh(g, m); o.castShadow = true; G.add(o); };
  const rim = bounced(new MeshLambertMaterial({ color: '#c9c7c0' })); add(1.025, 0.02, rim); add(1.025, -0.02, rim); add(0.985, 0.026, bounced(new MeshLambertMaterial({ map: face(left, right) })));
  const post = new Mesh(new CylinderGeometry(0.035, 0.035, 2.4, 10), bounced(new MeshLambertMaterial({ color: '#d6c8a0' }))); post.position.set(0, 0.75, -0.055); post.castShadow = true; G.add(post); G.name = 'way-sign'; return G;
}
export function build() { return waySign('graves', 'monument'); }
