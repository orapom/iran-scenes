// Maqam Ibrahim: the gilded case in front of the Kaaba's door face (plan.js). From the close photos (r18, r19, f04):
// a white marble octagonal pedestal with a moulded foot, on it the gilded brass case, octagonal, its sides glazed
// behind a lattice of interlaced arches, a moulded cornice, and a bulbous gilded dome with a crescent finial.
// About 3 m tall in all and 1.3 m across. What it holds is not shown (the glass reads dark from this distance).
import { Group, Mesh, CylinderGeometry, LatheGeometry, Vector2, TorusGeometry, CanvasTexture, SRGBColorSpace, MeshStandardMaterial } from 'three';
import { MAQAM } from './plan.js';

export const meta = {
  id: 'masjid-al-haram/maqam', name: { fa: 'مقام ابراهیم', en: 'Maqam Ibrahim' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 1.4, d: 1.4, h: 3.05 }, sources: ['places/masjid-al-haram/NOTES.md#maqam'], budget: { tris: 3000 },
};

function latticeTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#fff'; g.lineWidth = 7;
  // one face: a frame, a pointed arch and an interlace of smaller arches inside
  g.strokeRect(6, 6, 244, 244);
  g.beginPath(); g.moveTo(28, 250); g.lineTo(28, 90); g.quadraticCurveTo(128, -10, 228, 90); g.lineTo(228, 250); g.stroke();
  g.lineWidth = 4;
  for (let k = 0; k < 4; k++) { const x = 40 + k * 46; g.beginPath(); g.moveTo(x, 250); g.lineTo(x, 140); g.quadraticCurveTo(x + 23, 100, x + 46, 140); g.lineTo(x + 46, 250); g.stroke(); }
  for (let y = 150; y < 250; y += 24) { g.beginPath(); g.moveTo(28, y); g.lineTo(228, y); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function build(M) {
  const G = new Group(); G.name = 'maqam'; G.position.set(MAQAM.x, 0, MAQAM.z);
  const lathe = (pts, seg = 8) => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg);
  // the octagonal marble pedestal with a moulded foot and top
  const ped = new Mesh(lathe([[0, 0], [0.78, 0], [0.78, 0.08], [0.7, 0.14], [0.66, 0.2], [0.66, 0.78], [0.72, 0.84], [0.72, 0.92], [0, 0.92]]), M.marble);
  ped.rotation.y = Math.PI / 8; ped.castShadow = true; G.add(ped);
  // the case: gilded frames over dark glass; the lattice is a mask on the gold
  const lat = latticeTexture();
  const caseMat = new MeshStandardMaterial({ color: 0x6a5228, metalness: 0.7, roughness: 0.2, envMap: M.env.day, emissive: 0xffd9a0, emissiveIntensity: 0 });
  const goldLat = new MeshStandardMaterial({ color: 0xe3b45e, metalness: 1, roughness: 0.3, envMap: M.env.day, alphaMap: lat, transparent: false, alphaTest: 0.5 });
  const sides = new CylinderGeometry(0.6, 0.6, 1.36, 8, 1, true);
  const glass = new Mesh(sides, caseMat); glass.position.y = 0.92 + 0.68; glass.rotation.y = Math.PI / 8; G.add(glass);
  const grille = new Mesh(new CylinderGeometry(0.62, 0.62, 1.36, 8, 1, true), goldLat); grille.position.copy(glass.position); grille.rotation.y = Math.PI / 8; grille.castShadow = true; G.add(grille);
  // posts at the corners, a cornice and the dome
  const top = new Mesh(lathe([[0, 0], [0.66, 0], [0.74, 0.06], [0.74, 0.16], [0.66, 0.2], [0.6, 0.22], [0, 0.22]]), M.gold); top.position.y = 2.28; top.rotation.y = Math.PI / 8; G.add(top);
  const foot = new Mesh(lathe([[0, 0], [0.7, 0], [0.7, 0.08], [0.62, 0.1], [0, 0.1]]), M.gold); foot.position.y = 0.92; foot.rotation.y = Math.PI / 8; G.add(foot);
  const dome = new Mesh(lathe([[0, 0], [0.5, 0], [0.53, 0.12], [0.5, 0.28], [0.38, 0.44], [0.2, 0.55], [0.06, 0.6], [0, 0.61]], 16), M.gold);
  dome.position.y = 2.5; dome.castShadow = true; G.add(dome);
  const fin = new Mesh(new CylinderGeometry(0.02, 0.03, 0.22, 6), M.gold); fin.position.y = 3.2; G.add(fin);
  const cres = new Mesh(new TorusGeometry(0.07, 0.015, 5, 14, Math.PI * 1.4), M.gold); cres.position.y = 3.34; cres.rotation.z = Math.PI * 0.8; G.add(cres);
  G.userData.caseMat = caseMat;
  return G;
}
