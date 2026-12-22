// The light on a hall's floor: warm pools under the chandeliers, falling off between them, and the soft contact shade
// along the walls and round the feet of the pillars (interior photos cei1, cei2, zar3). One sheet laid over floor and
// carpets that brightens or darkens what is under it.
import { CanvasTexture, CustomBlending, DstColorFactor, Group, Mesh, ShaderMaterial, SrcColorFactor } from 'three';
import { floorPlane } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/floor-light', name: { fa: 'نور کف رواق‌ها', en: 'Light and shade on the halls\' floors' }, kind: 'material', place: 'imam-reza-shrine', made: 'code',
  size: { w: 40, d: 40, h: 0 }, sources: ['places/imam-reza-shrine/SOURCES.md'], budget: { tris: 2 },
};
// rect inside the walls; lamps [x, y, z, size]; feet [x, z, half-width]
export function floorLight([x0, x1, z0, z1], lamps, feet) {
  const W = x1 - x0, D = z1 - z0, px = Math.min(12, 900 / Math.max(W, D)), c = document.createElement('canvas'); c.width = Math.ceil(W * px); c.height = Math.ceil(D * px); const g = c.getContext('2d');
  const blob = (x, z, r, stops) => { const q = g.createRadialGradient(x, z, 0, x, z, r); stops.forEach(([t, s]) => q.addColorStop(t, s)); g.fillStyle = q; g.fillRect(x - r, z - r, 2 * r, 2 * r); };
  g.fillStyle = 'rgb(66,64,63)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
  for (const [x, , z, s] of lamps) blob((x - x0) * px, (z - z0) * px, (3.4 + 3.6 * s) * px, [[0, 'rgba(82,72,55,1)'], [0.35, 'rgba(54,46,34,1)'], [1, 'rgba(0,0,0,1)']]);
  g.globalCompositeOperation = 'source-over';
  const e = 2.2 * px, edge = (x, y, X, Y, w) => { const q = g.createLinearGradient(x, y, X, Y); q.addColorStop(0, 'rgba(14,12,10,0.62)'); q.addColorStop(0.3, 'rgba(14,12,10,0.24)'); q.addColorStop(1, 'rgba(14,12,10,0)'); g.fillStyle = q; g.fillRect(...w); };
  edge(0, 0, e, 0, [0, 0, e, c.height]); edge(c.width, 0, c.width - e, 0, [c.width - e, 0, e, c.height]); edge(0, 0, 0, e, [0, 0, c.width, e]); edge(0, c.height, 0, c.height - e, [0, c.height - e, c.width, e]);
  for (const [x, z, h] of feet) blob((x - x0) * px, (z - z0) * px, h * 3.2 * px, [[0, 'rgba(10,8,6,0.8)'], [0.36, 'rgba(10,8,6,0.62)'], [0.6, 'rgba(10,8,6,0.22)'], [1, 'rgba(10,8,6,0)']]);
  const map = new CanvasTexture(c), m = new ShaderMaterial({ uniforms: { map: { value: map } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: SrcColorFactor, // 2 x under x sheet
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0); }' });
  const p = floorPlane(x0, x1, z0, z1, 0.042, 1), P = p.attributes.position, u = p.attributes.uv; for (let i = 0; i < P.count; i++) u.setXY(i, (P.getX(i) - x0) / W, 1 - (P.getZ(i) - z0) / D);
  const o = new Mesh(p, m); o.userData.noCollide = true; o.renderOrder = 1; const G = new Group(); G.name = 'floor light'; G.userData.noCollide = true; G.add(o); return G;
}
export function build() { const G = floorLight([-10, 10, -10, 10], [[0, 6, 0, 1]], [[-5, -5, 0.5], [5, 5, 0.5]]); G.name = meta.id; return G; }
