// The garden's lamp standards: a slim dark pole 4 m high on a round foot, carrying a tapered glass lantern, wide at the
// top (r033, r034, r082, s45); by night a warm light in each, and a soft halo.
import { CylinderGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Group, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, CanvasTexture, SRGBColorSpace, AdditiveBlending } from 'three';
import { merge } from './shapes.js';
import { shared, nightHook } from './context.js';
import { LAMPS } from './plan.js';

export const meta = {
  id: 'tomb-of-ferdowsi/lamp', name: { fa: 'چراغ پایه‌دار باغ', en: 'Garden lamp standard' },
  kind: 'prop', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 0.5, d: 0.5, h: 4.6 },
  sources: ['places/tomb-of-ferdowsi/NOTES.md#garden-and-pond'], budget: { tris: 1200 },
};
let halo = null;
export function haloTexture() {
  if (halo) return halo;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,252,240,1)'); r.addColorStop(0.18, 'rgba(255,235,200,.55)'); r.addColorStop(0.5, 'rgba(255,210,150,.1)'); r.addColorStop(1, 'rgba(255,190,120,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); halo = new CanvasTexture(c); halo.colorSpace = SRGBColorSpace; return halo;
}
export function glows(pos, size, color) {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  const p = new Points(g, new PointsMaterial({ map: haloTexture(), size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, color, opacity: 0 })); p.visible = false; p.userData.glow = true; return p;
}
export function lamps(ctx, spots) {
  const S = shared(ctx), g = new Group(), H = 3.9, po = new Object3D();
  const cyl = (a, b, h, y, n = 10) => new CylinderGeometry(a, b, h, n).translate(0, y + h / 2, 0);
  const pole = merge([cyl(0.15, 0.2, 0.18, 0), cyl(0.085, 0.13, 0.4, 0.18), cyl(0.05, 0.075, H - 0.5, 0.55), cyl(0.1, 0.05, 0.12, H), cyl(0.27, 0.25, 0.05, H + 0.62), cyl(0.05, 0.27, 0.1, H + 0.67), ...[0, 1, 2, 3, 4, 5].map((k) => { const q = new CylinderGeometry(0.008, 0.008, 0.54, 4); q.rotateZ(-0.27); q.translate(0.185, H + 0.37, 0); q.rotateY(k * Math.PI / 3); return q; })], ['position', 'normal']);
  const glass = cyl(0.235, 0.09, 0.5, H + 0.12, 12);
  const iron = new MeshStandardMaterial({ color: 0x24272a, roughness: 0.5, metalness: 0.5 });
  const lit = new MeshStandardMaterial({ color: 0xdcd9ce, roughness: 0.25, metalness: 0, emissive: 0xffe6c0, emissiveIntensity: 0 });
  const a = new InstancedMesh(pole, iron, spots.length), b = new InstancedMesh(glass, lit, spots.length), pos = [];
  spots.forEach(([x, z], i) => { po.position.set(x, 0, z); po.updateMatrix(); a.setMatrixAt(i, po.matrix); b.setMatrixAt(i, po.matrix); pos.push(x, H + 0.4, z); });
  a.castShadow = true; const h = glows(pos, 2.2, 0xfff0d8); g.add(a, b, h);
  g.userData.applyColors = nightHook(S, (l) => { lit.emissiveIntensity = 2.1 * l; h.material.opacity = 0.85 * l; h.visible = l > 0.02; });
  return g;
}
export function build(ctx) { return lamps(ctx, ctx.standalone ? [[0, 0]] : LAMPS); }
