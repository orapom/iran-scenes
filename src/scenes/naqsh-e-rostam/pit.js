// The pit the excavators left round Ka'ba-ye Zartosht (today): plastered retaining walls with a coping and a railing,
// and the stair from the plaza down its east side.
import { Group, Mesh, MeshStandardMaterial, BoxGeometry, CylinderGeometry } from 'three';
import { KABA } from './site.js';

export const meta = {
  id: 'naqsh-e-rostam/pit', name: { fa: 'گودال کاوش پیرامون کعبه', en: "Excavated pit round the Ka'ba" }, kind: 'building-part', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 26, d: 25, h: 4.4 }, sources: ['NOTES.md#ground'], budget: { tris: 3000 },
};
export function pit(groundY, patch) {
  const K = KABA, grp = new Group(); grp.position.set(K.x, -K.pit.depth, K.z); grp.rotation.y = K.rot;
  const wallM = patch(new MeshStandardMaterial({ color: 0xc7b597, roughness: 0.95 }), 'pitw');
  const capM = patch(new MeshStandardMaterial({ color: 0xd8c9ad, roughness: 0.9 }), 'pitc');
  const D = K.pit.depth, w = K.pit.w, d = K.pit.d;
  const gz = 5, gw = 2.2, e0 = d / 2 - gz - gw / 2, e1 = d - e0 - gw;   // the way down: a gap in the east wall, gw wide
  const walls = [[0, d / 2, w, 0], [0, -d / 2, w, 0], [w / 2, d / 2 - e0 / 2, e0, Math.PI / 2], [w / 2, -d / 2 + e1 / 2, e1, Math.PI / 2], [-w / 2, 0, d, Math.PI / 2]];
  for (const [x, z, len, a] of walls) {
    const m = new Mesh(new BoxGeometry(len + (z && x ? 0 : 0.6), D + 0.35, 0.6), wallM); m.position.set(x, (D + 0.35) / 2, z); m.rotation.y = a; m.receiveShadow = true; grp.add(m);
    const cap = new Mesh(new BoxGeometry(len + (z && x ? 0.1 : 0.8), 0.14, 0.75), capM); cap.position.set(x, D + 0.42, z); cap.rotation.y = a; grp.add(cap);
  }
  // the stair down from the east side to the pit's floor
  for (let i = 0; i < 12; i++) { const h = D - i * 0.25, s = new Mesh(new BoxGeometry(0.34, h, gw), capM); s.position.set(w / 2 + 0.14 - i * 0.32, h / 2 + 0.01, gz); s.receiveShadow = true; grp.add(s); }
  // rope fence on short posts along the top of the walls
  const postM = patch(new MeshStandardMaterial({ color: 0x5b5a57, roughness: 0.6, metalness: 0.4 }), 'post');
  const posts = []; for (const [x, z, len, a] of walls) { const n = Math.max(1, Math.round(len / 2.6)); for (let q = 0; q <= n; q++) { const t = -len / 2 + len * q / n; posts.push([x + Math.cos(a) * t, z - Math.sin(a) * t]); } }
  for (const [px, pz] of posts) { const p = new Mesh(new CylinderGeometry(0.025, 0.025, 0.9, 5), postM); p.position.set(px, D + 0.9, pz); grp.add(p); }
  // the railing's top and middle rails along each side
  for (const [x, z, len, a] of walls) for (const h of [D + 1.32, D + 0.9]) { const rl = new Mesh(new BoxGeometry(len, 0.04, 0.04), postM); rl.position.set(x, h, z); rl.rotation.y = a; grp.add(rl); }
  return grp;
}
export const build = () => pit(() => 0, (m) => m);
