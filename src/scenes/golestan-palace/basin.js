// The shallow oval basin before the Takht-e Marmar: a wide low ellipse of pale carved stone, a moulded rim about 0.35 m
// high, still water a hand below the rim and one small jet in the middle. It stands on the paved crossing between the
// end of the long pool and the iwan's carved base (refs/m09: from in front, the basin nearly as wide as the iwan's
// piers; refs/m15: from the side, low and separate from the pool; the UNESCO nomination dossier's plan, pp. 16-17).
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Shape, ShapeGeometry, CylinderGeometry, MeshBasicMaterial, DoubleSide } from 'three';
import { alone } from './alone.js';
import { litPatch } from './materials.js';

export const meta = {
  id: 'golestan-palace/basin', name: { fa: 'حوض بیضی جلوی تخت مرمر', en: 'Oval basin before the Marble Throne' }, kind: 'water', place: 'golestan-palace', made: 'code',
  size: { w: 12, d: 3.7, h: 0.4 }, sources: ['places/golestan-palace/NOTES.md'], budget: { tris: 3000 },
};

// a ring swept round an ellipse: profile = [[offset out from the ellipse, y], ...] from the inside face to the outside
function ellipseRing(a, b, prof, seg = 96) {
  const pos = [], uv = [];
  const P = (t, o, y) => { const c = Math.cos(t), s = Math.sin(t), nx = b * c, nz = a * s, l = Math.hypot(nx, nz); return [a * c + nx / l * o, y, b * s + nz / l * o]; };
  for (let i = 0; i < seg; i++) {
    const t0 = i / seg * Math.PI * 2, t1 = (i + 1) / seg * Math.PI * 2;
    for (let j = 0; j < prof.length - 1; j++) {
      const [o0, y0] = prof[j], [o1, y1] = prof[j + 1];
      const A = P(t0, o0, y0), B = P(t1, o0, y0), C = P(t1, o1, y1), D = P(t0, o1, y1);
      pos.push(...A, ...C, ...B, ...A, ...D, ...C);
      const u0 = i / seg * 12, u1 = (i + 1) / seg * 12, v0 = j / prof.length, v1 = (j + 1) / prof.length;
      uv.push(u0, v0, u1, v1, u1, v0, u0, v0, u0, v1, u1, v1);
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
}

export function basin({ x = 0, z, a = 5.6, b = 1.5 }, stoneTex, patch) {
  // the rim: inner face down into the water, a rounded top, a roll moulding and the plinth outside
  const rim = ellipseRing(a, b, [[0, -0.1], [0, 0.3], [0.05, 0.36], [0.17, 0.38], [0.28, 0.35], [0.31, 0.3], [0.31, 0.22], [0.35, 0.17], [0.35, 0.08], [0.4, 0.04], [0.4, 0]]);
  const mat = new MeshStandardMaterial({ color: 0xd6cfc0, roughness: 0.75, metalness: 0, map: stoneTex.map, normalMap: stoneTex.normalMap, side: DoubleSide });
  if (patch) patch(mat);
  const m = new Mesh(rim, mat); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true;
  // the water: still, pale green-grey over a pale floor (as in the photos), with the sky in it
  const s = new Shape(); s.absellipse(0, 0, a, b, 0, Math.PI * 2, false, 0);
  const wg = new ShapeGeometry(s, 48); wg.rotateX(-Math.PI / 2); wg.translate(0, 0.24, 0);
  const water = new Mesh(wg, new MeshStandardMaterial({ color: 0x86a7a2, roughness: 0.06, metalness: 0.25 }));
  water.receiveShadow = true; water.userData.noCollide = true; m.add(water);
  // the jet: a short thin spout over a little bowl
  const bowl = new CylinderGeometry(0.12, 0.16, 0.12, 10).translate(0, 0.28, 0);
  m.add(new Mesh(bowl, mat));
  const jetMat = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false });
  const jet = new Mesh(new CylinderGeometry(0.006, 0.03, 0.45, 6, 1, true).translate(0, 0.56, 0), jetMat);
  jet.userData.noCollide = true; m.add(jet);
  return { mesh: m, jetMat, waterMat: water.material, rimGeo: rim };
}
export function build() { return alone((U, stone) => basin({ z: 0 }, stone, (m) => litPatch(m, U, 'basin', 0.3)).mesh); }
