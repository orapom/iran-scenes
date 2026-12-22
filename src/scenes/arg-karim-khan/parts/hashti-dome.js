// The rib net under the hashti's brick dome: sixteen chords of raised white plaster crossing in a many-pointed star that
// leaves a ring of bare brick courses round the crown, and a bare bulb hanging from it (r0469).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, CylinderGeometry, SphereGeometry, MeshStandardMaterial } from 'three';
import { limePlaster } from '../materials/lime-plaster.js';
import { nightGlow } from '../materials/night-glow.js';
import { merge } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/hashti-dome', name: { fa: 'کاربندی گنبد هشتی', en: 'Hashti dome rib net' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 10.2, d: 10.2, h: 3 },
  sources: ['inventory #11: r0469 (from below: the star of crossing ribs, closed crown, lamp)'], budget: { tris: 12000 },
};
// inner profile of the shell, radius and height above the springing; the same points as `capVault` in sculta/interiors.mjs
export const PROFILE = [[5.08, 0], [4.87, .54], [4.21, 1.33], [3.34, 2], [2.26, 2.53], [.79, 2.92], [0, 3]];
const height = (r) => { for (let i = 1; i < PROFILE.length; i++) if (r >= PROFILE[i][0]) { const [a, b] = PROFILE[i - 1], [c, d] = PROFILE[i], t = (a - r) / (a - c); return b + (d - b) * t; } return 3; };

export function build(ctx, at = [0, 0, 0]) {
  const root = new Group(); root.name = 'Hashti dome ribs';
  const R = 5.02, d = R * Math.cos(67.5 * Math.PI / 180), L = R * Math.sin(67.5 * Math.PI / 180), inner = R * .4603, pos = [], uv = [], W = .06, T = .09, N = 26;
  const quad = (a, b, c, e) => { for (const p of [a, b, c, a, c, e]) { pos.push(p[0], p[1], p[2]); uv.push(p[0], p[2]); } };
  for (let k = 0; k < 16; k++) {
    const t = k * Math.PI / 8, cs = Math.cos(t), sn = Math.sin(t), P = (s, w, drop) => { const x = d + w, r = Math.hypot(d, s); return [x * cs - s * sn, height(Math.min(5.08, r)) - drop, x * sn + s * cs]; };
    const s0 = Math.sqrt(inner * inner - d * d);
    for (const e of [-1, 1]) for (let i = 0; i < N; i++) {
      const a = e * (s0 + (L - s0) * i / N), b = e * (s0 + (L - s0) * (i + 1) / N), f = (w, dr) => [P(a, w, dr), P(b, w, dr)];
      const [a0, b0] = f(-W, T), [a1, b1] = f(W, T), [c0, e0] = f(-W, -.05), [c1, e1] = f(W, -.05);
      if (e > 0) { quad(a0, a1, b1, b0); quad(c0, a0, b0, e0); quad(a1, c1, e1, b1); } else { quad(a0, b0, b1, a1); quad(c0, e0, b0, a0); quad(a1, b1, e1, c1); }
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  const plaster = nightGlow(limePlaster(), { wash: .3 }); plaster.color.setRGB(1.3, 1.27, 1.2); plaster.side = 2;
  const ribs = new Mesh(g, plaster); ribs.name = 'plaster ribs'; ribs.receiveShadow = true; root.add(ribs);
  const cord = new Mesh(merge([new CylinderGeometry(.008, .008, 1, 5).translate(0, 2.5, 0).toNonIndexed(), new CylinderGeometry(.03, .04, .11, 8).translate(0, 1.98, 0).toNonIndexed()]), new MeshStandardMaterial({ color: 0x2c2724, roughness: .7 }));
  const glass = new MeshStandardMaterial({ color: 0xf2efe6, roughness: .15, emissive: 0xffd9a0, emissiveIntensity: .1 }), bulb = new Mesh(new SphereGeometry(.055, 12, 10).scale(1, 1.5, 1).translate(0, 1.86, 0), glass);
  root.add(cord, bulb); root.position.set(...at);
  root.userData.applyColors = (col, n) => { plaster.userData.setNight(n); glass.emissiveIntensity = .1 + 2.4 * n; };
  return root;
}
