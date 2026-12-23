// A short street to look at the cars together: every kind parked along both kerbs, a few driving round. For the part viewer: /parts/?part=shared/cars-street
import { CanvasTexture, Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, BoxGeometry } from 'three';
import { BODIES, carFleet, makeCars } from '../cars.js';

export const meta = {
  id: 'shared/cars-street', name: { fa: 'خیابان با خودروها', en: 'Street with cars' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 60, d: 22, h: 2.6 }, sources: ['src/lib/cars/README.md'], budget: { tris: 700000 },
};
export function build(ctx) {
  const G = new Group(), c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = 92 + (Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1) * 46; d.data.set([v, v * 0.985, v * 0.96, 255], i * 4); } g.putImageData(d, 0, 0); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(40, 12); t.anisotropy = 8;
  const road = new Mesh(new PlaneGeometry(60, 13).rotateX(-Math.PI / 2).translate(0, 0.004, 0), new MeshStandardMaterial({ map: t, roughness: 0.95, color: new Color('#b9b7b2') })); road.receiveShadow = true; G.add(road);
  for (const s of [-1, 1]) { const k = new Mesh(new BoxGeometry(60, 0.16, 4).translate(0, 0.08, s * 8.5), new MeshStandardMaterial({ color: '#a89f90', roughness: 1 })); k.receiveShadow = true; G.add(k); }
  const kinds = Object.keys(BODIES).filter((k) => k !== 'rider'), at = []; let x = -26; for (const [i, k] of kinds.entries()) { const l = BODIES[k].spec.l; at.push({ x: x + l / 2, z: -5.3, yaw: Math.PI / 2, kind: k, ...(i === 0 ? { paint: 'silver' } : {}) }); x += l + 0.9; } for (let i = 0; i < 10; i++) at.push([-25 + i * 5.6, 5.3, -Math.PI / 2]);
  const o = (x0, z0, x1) => { const P = [], r = z0; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + Math.PI * i / 12; P.push([x1 + Math.cos(a) * r, Math.sin(a) * r]); } for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + Math.PI * i / 12; P.push([x0 + Math.cos(a) * r, Math.sin(a) * r]); } P.push(P[0]); return P; }, L = o(-24, 2.1, 24);
  const cars = makeCars({ parked: carFleet({ seed: 7, at }).map((p, i) => (i < kinds.length ? { ...p, kind: kinds[i], paint: { saloon: 'white', taxi: 'taxi', modern: 'grey', hatch: 'green', old: 'cream', pickup: 'blue', van: 'white', minibus: 'cream', moto: 'red' }[kinds[i]] || p.paint } : p)), driving: [{ line: L, speed: 4, at: 0, kind: 'saloon', paint: 'black' }, { line: L, speed: 4, at: 14, kind: 'taxi', paint: 'taxiGreen' }, { line: L, speed: 4, at: 26, kind: 'rider', paint: 'navy' }, { line: L, speed: 4, at: 38, kind: 'small', paint: 'white' }, { line: L, speed: 4, at: 60, kind: 'pickup', paint: 'blue' }], camera: ctx?.camera, still: ctx?.STILL });
  G.add(cars.group); G.userData.update = cars.update; G.userData.applyColors = cars.applyColors; G.userData.cars = cars; return G;
}
