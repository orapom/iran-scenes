// Restoration scaffolding: rusty tubes and planks round the dome's foot, the ladder track with its hoops up to the
// apex, a railing along the west edge of the deck. bars() makes one instanced draw of thin rods (the hall uses it too).
import { Group, InstancedMesh, BoxGeometry, Object3D, Vector3, MeshStandardMaterial, Color } from 'three';
import { rng } from '../../tex.js';
import { shared } from './shared.js';
import { DOME, HR, HG, A, NX, H8, domeAt } from './plan.js';

export const meta = {
  id: 'soltaniyeh/scaffold', name: { fa: 'داربست پای گنبد', en: 'Scaffolding round the dome' }, kind: 'prop', place: 'soltaniyeh', made: 'code',
  size: { w: 38, d: 38, h: 31 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 24000 },
};
export function bars(list, mat, colors) {
  const g = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mesh = new InstancedMesh(g, mat, list.length), o = new Object3D(), up = new Vector3(0, 1, 0), d = new Vector3();
  list.forEach(([a, b, w, h], i) => { d.subVectors(b, a); const l = d.length(); o.position.copy(a); o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(w, l, h || w); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); if (colors) mesh.setColorAt(i, colors(i)); });
  mesh.castShadow = true; return mesh;
}
export function build(ctx) {
  const r = rng(99), L = [], add = (a, b, w = 0.055) => L.push([a, b, w]), V = (a, q, y) => new Vector3(Math.sin(a) * q, y, Math.cos(a) * q);
  const R0 = DOME.r + 0.75, R1 = DOME.r + 1.9, n = 46, lev = [HR + 1.9, HR + 3.6, HR + 5.2];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, tall = 5.2 + (r() < 0.4 ? 0.4 + r() * 1.3 : 0.2);
    add(V(a, R0, HR), V(a + (r() - 0.5) * 0.01, R0, HR + tall)); if (r() < 0.85) add(V(a, R1, HR), V(a, R1, HR + tall - (r() < 0.3 ? 1.6 : 0)));
    for (const y of lev) { if (r() < 0.92) add(V(a - 0.02, R0, y), V(b + 0.02, R0, y + (r() - 0.5) * 0.08)); if (r() < 0.72) add(V(a - 0.02, R1, y), V(b + 0.02, R1, y + (r() - 0.5) * 0.08)); if (r() < 0.7) add(V(a, R0 - 0.3, y - 0.05), V(a, R1 + 0.4 * r(), y - 0.05)); }
    if (r() < 0.35) add(V(a, R1, HR + 0.1), V(b, R1, lev[1])); if (r() < 0.25) add(V(b, R0, lev[0]), V(a, R0, lev[2]));
    if (r() < 0.45) L.push([V(a, (R0 + R1) / 2, lev[1] + 0.05), V(b, (R0 + R1) / 2, lev[1] + 0.05), 0.75, 0.05]);
  }
  const nRing = L.length;
  // the ladder track: two rails and rungs on the dome's curve, with a hand rail held off on hoops
  const az = -0.42, W = 0.34, prof = (u, off) => { const [x, y] = domeAt(u), [x2, y2] = domeAt(Math.min(1, u + 0.01)), l = Math.hypot(x2 - x, y2 - y) || 1; return [x + (y2 - y) / l * off, y - (x2 - x) / l * off]; };
  const pt = (u, s, off) => { const [q, y] = prof(u, off); return new Vector3(Math.sin(az) * q + Math.cos(az) * s, y, Math.cos(az) * q - Math.sin(az) * s); };
  for (let i = 0; i < 40; i++) for (const s of [-W, W]) { add(pt(i / 40, s, 0.16), pt((i + 1) / 40, s, 0.16), 0.06); add(pt(i / 40, s, 0.95), pt((i + 1) / 40, s, 0.95), 0.035); if (i % 2 === 0) add(pt(i / 40, s, 0.1), pt(i / 40, s, 0.95), 0.035); }
  for (let i = 0; i < 90; i++) add(pt(i / 90, -W, 0.16), pt(i / 90, W, 0.16), 0.035);
  // the railing on the north-west corner block
  const P = [[H8 + 0.6, A - 0.4], [NX - 0.2, A - 0.4], [A - 0.4, NX - 0.2], [A - 0.4, H8 + 0.6]];
  for (let i = 0; i < 3; i++) { const a = new Vector3(P[i][0], HG, P[i][1]), b = new Vector3(P[i + 1][0], HG, P[i + 1][1]), m = Math.round(a.distanceTo(b) / 1.8); for (const y of [0.55, 1.05]) add(a.clone().setY(HG + y), b.clone().setY(HG + y), 0.045); for (let j = 0; j <= m; j++) { const q = a.clone().lerp(b, j / m); add(q, q.clone().setY(HG + 1.05), 0.05); } }
  const c = new Color(), G = new Group(); G.name = meta.id;
  // by night the cold lamps on the roof catch the tubes
  const U = shared(ctx).U, mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, metalness: 0.15, emissive: 0x9fb6cc, emissiveIntensity: 0 }); G.userData.applyColors = () => { mat.emissiveIntensity = 0.16 * U.uLamp.value; };
  const hue = () => c.setHSL(0.05 + r() * 0.03, 0.18 + r() * 0.3, 0.2 + r() * 0.14);
  G.add(bars(L.slice(0, nRing), mat, hue), bars(L.slice(nRing), new MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, metalness: 0.15 }), hue));
  return G;
}
