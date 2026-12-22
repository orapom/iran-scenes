// The city round the walls: the ground out to the haze and plain blocks of flats and offices along the streets round
// the palace, so that nothing ends in the air when one flies up. Only volumes: the real streets are not built.
import { Mesh, Group, PlaneGeometry, MeshStandardMaterial, BoxGeometry, InstancedMesh, Object3D, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { rng } from '../../../tex.js';
import { alone } from '../alone.js';

export const meta = {
  id: 'golestan-palace/city', name: { fa: 'شهر پیرامون کاخ', en: 'City round the palace' }, kind: 'terrain', place: 'golestan-palace', made: 'code',
  size: { w: 1400, d: 1400, h: 34 }, sources: ['places/golestan-palace/NOTES.md#site-map'], budget: { tris: 12000 },
};
export function city(U) {
  const G = new Group(), r = rng(3119), ground = new Mesh(new PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2).translate(100, -0.12, -40), new MeshStandardMaterial({ color: 0x7f7b72, roughness: 0.95 })); ground.receiveShadow = true; G.add(ground);
  const c = document.createElement('canvas'), e = document.createElement('canvas'); for (const k of [c, e]) { k.width = 128; k.height = 128; } const g = c.getContext('2d'), h = e.getContext('2d'); g.fillStyle = '#efe9dc'; g.fillRect(0, 0, 128, 128); h.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = r() < 0.3 ? '#8d9496' : '#59626a'; g.fillRect(x * 16 + 4, y * 16 + 4, 8, 8); if (r() < 0.3) { h.fillStyle = '#ffd9a0'; h.fillRect(x * 16 + 4, y * 16 + 4, 8, 8); } }
  const t = new CanvasTexture(c), te = new CanvasTexture(e); t.colorSpace = te.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  const mat = new MeshStandardMaterial({ map: t, roughness: 0.9, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: 0 }), L = [], o = new Object3D(), col = new Color();
  for (let x = -330; x < 560; x += 30) for (let z = -430; z < 340; z += 27) { if (x > -62 && x < 296 && z > -205 && z < 100) continue; if (r() < 0.14) continue; L.push([x + r() * 6, z + r() * 5, 17 + r() * 8, 15 + r() * 7, r() < 0.12 ? 22 + r() * 12 : 7 + r() * 11]); }
  const m = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat, L.length); L.forEach(([x, z, w, d, y], i) => { o.position.set(x, -0.1, z); o.scale.set(w, y, d); o.rotation.y = 0.05 * Math.round(r() * 2 - 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(['#d8ccb4', '#c9b796', '#bfb8aa', '#d9d4c8', '#b89f80'][Math.floor(r() * 5)])); }); G.add(m);
  return { group: G, setNight(l) { mat.emissiveIntensity = 0.7 * l; } };
}
export function build() { return alone((U) => { const c = city(U); c.group.userData.applyColors = (a, n) => c.setNight(n); return c.group; }); }
