// The white canvas sunshades of the wide windows, drawn aside: a slim rod across the top of each bay and, at both of its
// ends, the cloth twisted into a rope that hangs down beside the pier to a loose tuft over the dado (r0110, r0103, r0142).
import { Group, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, CylinderGeometry } from 'three';
import { nightGlow } from '../materials/night-glow.js';
import { merge, bayPlaces, instances } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/rolled-awning', name: { fa: 'سایبان پارچه‌ای', en: 'Gathered awning' },
  kind: 'prop', place: 'arg-karim-khan', made: 'code', size: { w: 4.9, d: .2, h: 6.7 }, sources: ['inventory #29: r0110, r0103, r0142'], budget: { tris: 1700 },
};
function rope(s) {
  const pos = [], uv = [], N = 12, R = 40, top = 7.72, foot = 1.05, P = (i, j) => {
    const t = j / R, y = top - (top - foot) * t, tuft = Math.max(0, (t - .93) / .07), neck = Math.exp(-Math.pow((t - .925) / .012, 2)), r = (.062 + .03 * Math.exp(-t * 9) + .075 * Math.pow(tuft, .7)) * (1 - .55 * neck);
    const a = i / N * Math.PI * 2, tw = a + t * 34, f = 1 + .22 * Math.sin(tw * 2) * (1 - tuft) + .2 * tuft * Math.sin(a * 5);
    return [s * (2.33 + .1 * t - .07 * Math.sin(t * Math.PI)) + r * f * Math.cos(a), y, .1 + r * f * Math.sin(a), i / N, t];
  };
  for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) for (const [a, b] of [[0, 0], [1, 1], [0, 1], [0, 0], [1, 0], [1, 1]]) { const p = P(i + a, j + b); pos.push(p[0], p[1], p[2]); uv.push(p[3], p[4]); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
export function build(ctx, wings = null) {
  const root = new Group(); root.name = 'Awnings'; const cloth = nightGlow(new MeshStandardMaterial({ color: 0xdedcd4, roughness: .95, side: 2 }), { wash: .2, up: .5, y0: .3, fade: .5 }), iron = new MeshStandardMaterial({ color: 0x6d6a64, roughness: .6 });
  const at = wings ? bayPlaces(wings, (b) => b.kind === 'wide') : bayPlaces({ west: { bays: [{ u: 0, k: 1 }] } }, () => true);
  instances(root, at, [['awning cloth', merge([rope(-1), rope(1)]), cloth, true], ['awning rod', merge([new CylinderGeometry(.014, .014, 4.8, 6).rotateZ(Math.PI / 2).translate(0, 7.74, .1).toNonIndexed()]), iron]]);
  root.traverse((o) => { o.userData.noCollide = true; }); root.userData.applyColors = (col, n) => cloth.userData.setNight(n); return root;
}
