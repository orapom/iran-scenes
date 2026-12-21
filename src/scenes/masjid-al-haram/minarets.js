// The minarets of the Masjid al-Haram in their present form, in pairs at the main gates (r08, f03-178096, f05-385701,
// f01-865372, g04-544613): a square stone shaft with recessed panels rising from the gate block, then an octagonal
// stage, then round stages, each step marked by a balcony on muqarnas brackets with a green-tinted roof (lit green and
// white at night), an open lantern with arches near the top, a ribbed dome and a gilded finial with a crescent.
// Positions are bearings and distances from the Kaaba measured on the aerial views (NOTES.md#minarets).
import { Group, Mesh, BoxGeometry, CylinderGeometry, LatheGeometry, Vector2, TorusGeometry, MeshStandardMaterial, Color } from 'three';
import { BEARING_X } from './plan.js';
import { archPanel } from './ottoman.js';

export const meta = {
  id: 'masjid-al-haram/minarets', name: { fa: 'مناره‌ها', en: 'The minarets' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 7, d: 7, h: 92 }, sources: ['places/masjid-al-haram/NOTES.md#minarets'], budget: { tris: 60000 },
};

// [bearing from the Kaaba, distance m, height m, pair?]
export const MINARETS = [
  [207, 175, 92, true],    // King Abdulaziz Gate (south-west, toward the clock tower)
  [262, 200, 92, true],    // King Fahd Gate (west)
  [300, 178, 92, true],    // Umrah Gate (north-west)
  [340, 166, 92, true],    // al-Fath Gate (north)
  [127, 142, 92, false],   // Safa Gate (south-east, one minaret)
  [353, 420, 135, true],   // King Abdullah Gate (third expansion, north)
];
export const toLocal = (b, d) => { const a = (b - BEARING_X) * Math.PI / 180; return [d * Math.cos(a), d * Math.sin(a)]; };

function minaret(M, H, green) {
  const G = new Group(), k = H / 92;
  const add = (geo, mat, y, sh = true) => { const m = new Mesh(geo, mat); m.position.y = y; m.castShadow = sh; G.add(m); return m; };
  // the square shaft (its lower part is the gate block's tower)
  add(new BoxGeometry(7 * k, 34 * k, 7 * k), M.stone, 17 * k);
  for (let i = 0; i < 4; i++) {   // recessed panels with pointed heads on each face
    const p = new Mesh(archPanel(5.2 * k, 30 * k, 22 * k, 26 * k, 0.6 * k, 0.3), M.stoneDark); p.rotation.y = i * Math.PI / 2;
    p.position.y = 2 * k; p.translateZ(3.45 * k); G.add(p);
  }
  // a balcony: a flared ring on brackets and a green roof over it
  const balcony = (y, r) => {
    add(new LatheGeometry([[r * 0.8, 0], [r * 1.2, 1.6 * k], [r * 1.25, 2.1 * k], [r * 1.25, 3.0 * k], [r * 0.9, 3.0 * k]].map(([a, b]) => new Vector2(a, b)), 16), M.stoneW, y);
    add(new CylinderGeometry(r * 1.14, r * 1.14, 3.2 * k, 16, 1, true), green, y + 3.0 * k, false);
    add(new LatheGeometry([[r * 1.4, 0], [r * 1.0, 1.3 * k], [r * 0.8, 1.4 * k]].map(([a, b]) => new Vector2(a, b)), 16), green, y + 6.2 * k);
  };
  add(new CylinderGeometry(3.3 * k, 3.5 * k, 16 * k, 8), M.stoneW, 42 * k);
  balcony(50 * k, 3.3 * k);
  add(new CylinderGeometry(2.7 * k, 2.9 * k, 14 * k, 16), M.stoneW, 64 * k);
  balcony(71 * k, 2.7 * k);
  add(new CylinderGeometry(2.3 * k, 2.4 * k, 6 * k, 16), M.stoneW, 80.5 * k);
  // the lantern: an open drum of arches (lit at night) and the dome
  add(new CylinderGeometry(2.0 * k, 2.0 * k, 4 * k, 12), M.openingW, 85.5 * k, false);
  add(new LatheGeometry([[2.4 * k, 0], [2.5 * k, 0.6 * k], [2.3 * k, 1.8 * k], [1.6 * k, 3.4 * k], [0.7 * k, 4.4 * k], [0, 4.7 * k]].map(([a, b]) => new Vector2(a, b)), 16), M.stoneW, 87.5 * k);
  add(new CylinderGeometry(0.08 * k, 0.2 * k, 3.6 * k, 6), M.gold, 93.8 * k);
  const c = new Mesh(new TorusGeometry(0.55 * k, 0.12 * k, 5, 16, Math.PI * 1.5), M.gold); c.position.y = 96 * k; c.rotation.z = Math.PI * 0.75; G.add(c);
  G.scale.setScalar(92 / 97.6);   // the parts above add up to ~97.6 k: fit the total to H
  return G;
}

export function build(M) {
  const G = new Group(); G.name = 'minarets';
  // the green of the balcony roofs and glazing: grey-green by day, glowing green-white at night
  const green = new MeshStandardMaterial({ color: 0x6f8f7c, roughness: 0.35, metalness: 0.2, envMap: M.env.day, emissive: new Color(0.25, 1.0, 0.5), emissiveIntensity: 0 });
  M.envMats.push(green); G.userData.green = green;
  for (const [b, d, H, pair] of MINARETS) {
    const [x, z] = toLocal(b, d), a = Math.atan2(z, x);
    const offs = pair ? [-1, 1] : [0];
    // the gate block between the pair: a tall stone frontispiece with a great arch (r08: King Abdulaziz Gate)
    const gate = new Mesh(new BoxGeometry(22, 34, 26), M.stone); gate.position.set(x, 17, z); gate.rotation.y = -a; gate.castShadow = true; G.add(gate);
    for (const o of offs) {
      const m = minaret(M, H, green), sx = -Math.sin(a) * o * 17, sz = Math.cos(a) * o * 17;
      m.position.set(x + sx, 0, z + sz); m.rotation.y = -a; G.add(m);
    }
  }
  return G;
}
