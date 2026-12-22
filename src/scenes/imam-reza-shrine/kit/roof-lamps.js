// The white floodlights on the upper corners of the new courts' pishtaqs (photos jom0, jom7): small grey heads on a
// post by day, a hard glare by night.
import { AdditiveBlending, BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, Mesh, Points, PointsMaterial } from 'three';
import { mats } from './mats.js';
import { box, merge } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/roof-lamps', name: { fa: 'نورافکن‌های بام ایوان', en: 'Floodlights on the iwan roofs' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 0.7, d: 0.4, h: 0.9 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#iwans', 'places/imam-reza-shrine/SOURCES.md'], budget: { tris: 48 },
};
let GLARE = null;
function flare() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 1, 64, 64, 62); q.addColorStop(0, '#fff'); q.addColorStop(0.09, '#fff'); q.addColorStop(0.16, 'rgba(200,225,255,0.4)'); q.addColorStop(0.5, 'rgba(120,170,255,0.09)'); q.addColorStop(1, 'rgba(90,140,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new CanvasTexture(c); }
export function roofLamps(K, at) { // at: [x, y, z] of each lamp's foot
  GLARE ||= new PointsMaterial({ map: flare(), size: 5.5, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: false }); const G = new Group(), P = [];
  G.add(new Mesh(merge(at.flatMap(([x, y, z]) => { P.push(x, y + 0.7, z + 0.35); return [box(x - 0.04, x + 0.04, y, y + 0.5, z - 0.04, z + 0.04), box(x - 0.32, x + 0.32, y + 0.48, y + 0.92, z - 0.12, z + 0.16)]; })), K.grey)); G.add(new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)), GLARE)); G.userData.noCollide = true; return G;
}
export const setNight = (n) => { if (GLARE) { GLARE.opacity = n; GLARE.visible = n > 0.02; } };
export function build(ctx) { const G = roofLamps(mats(ctx), [[0, 0, 0]]); G.name = meta.id; return G; }
