// The site museum and ticket office by the river (satellite picture: a building ~36 x 22 m under a grey metal roof with a notch in
// its S side, and a smaller long roof 180 m E by the road). No close photo of them was found: plain walls, a porch and
// windows of ordinary size stand in, and only today. By night their windows are lit.
import { Group, Mesh, MeshStandardMaterial, BoxGeometry, Color, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MUSEUM, groundY } from '../site.js';

export const meta = {
  id: 'bishapur/museum', name: { fa: 'موزه و بلیت‌فروشی بیشاپور', en: 'The site museum and ticket office' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 36, d: 22, h: 6 },
  sources: ['satellite picture z18', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 3000 },
};

export function build(ctx = {}) {
  const G = new Group(); G.name = 'bishapur-museum'; if (ctx.era === 'complete') return G;
  const wall = new MeshStandardMaterial({ color: 0xc9b99a, roughness: 0.9 }), roof = new MeshStandardMaterial({ color: 0x9fb0b8, roughness: 0.45, metalness: 0.35, side: 2 });
  const glass = new MeshStandardMaterial({ color: 0x27343a, roughness: 0.25, emissive: new Color(1, 0.72, 0.4), emissiveIntensity: 0 }), dark = new MeshStandardMaterial({ color: 0x5a4a38, roughness: 0.8 });
  const at = (w, h, d, x, y, z) => { const g = new BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
  const house = (px, pz, turn, blocks, wins, doors) => {
    const H = new Group(); H.position.set(px, groundY(px, pz) - 0.1, pz); H.rotation.y = turn; const add = (gs, m) => { const o = new Mesh(mergeGeometries(gs), m); o.castShadow = o.receiveShadow = true; H.add(o); };
    add(blocks.flatMap(([x0, z0, x1, z1, h]) => [at(x1 - x0, h, z1 - z0, (x0 + x1) / 2, h / 2, (z0 + z1) / 2)]), wall);
    const P = [];   // low hipped roofs with eaves
    for (const [x0, z0, x1, z1, h] of blocks) { const e = 0.7, X0 = x0 - e, X1 = x1 + e, Z0 = z0 - e, Z1 = z1 + e, zc = (z0 + z1) / 2, k = Math.min(x1 - x0, z1 - z0) * 0.45, R = h + 1.5, q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d); q([X0, h, Z1], [X1, h, Z1], [X1 - k, R, zc], [X0 + k, R, zc]); q([X1, h, Z0], [X0, h, Z0], [X0 + k, R, zc], [X1 - k, R, zc]); P.push(X1, h, Z1, X1, h, Z0, X1 - k, R, zc, X0, h, Z0, X0, h, Z1, X0 + k, R, zc); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const rm = new Mesh(g, roof); rm.castShadow = true; H.add(rm);
    add(wins.map(([x, z, along]) => at(along ? 1.5 : 0.1, 1.3, along ? 0.1 : 1.5, x, 2.0, z)), glass); add(doors.map(([x, z]) => at(1.8, 2.4, 0.14, x, 1.2, z)), dark); G.add(H);
  };
  const row = (z, a, b, n) => Array.from({ length: n }, (_, i) => [a + (b - a) * i / (n - 1), z, true]);
  house(MUSEUM.x, MUSEUM.z, 0.07, [[-18, -11, 18, 4, 4.2], [-18, 4, 4, 11, 4.0], [9, 4, 18, 9, 3.8]], [...row(11.03, -16, -4, 4), ...row(11.03, 0.5, 3, 2), ...row(-11.03, -16, 16, 9), [18.03, 0, false], [18.03, -5, false], [-18.03, 6, false], [-18.03, -4, false]], [[-1.6, 11.04], [6.5, 4.05]]);
  house(577, -372, -0.93, [[-10, -3, 10, 3, 3.4]], row(3.03, -8, 8, 5).filter((_, i) => i !== 2), [[0, 3.04]]);
  G.userData.applyColors = (col, night) => { glass.emissiveIntensity = night * 0.55; };
  return G;
}
