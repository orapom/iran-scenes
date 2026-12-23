// More fires and lamps than a shader can loop over: a building keeps the list of all of them, and each frame the ones nearest to the eye go into the
// shader's few slots. The last of them fades to nothing before another takes its slot, so no light is ever seen to switch. The cost stays that of the slots.
import { Vector4 } from 'three';

// list: [{ p: Vector3 (world), pw, d: [x, y, z, cone] | null for a fire, b: [x0, x1, z0, z1] | null, k: how much farther it is kept than the others (1) }]; slots: { P, D, B }: the uniforms' arrays of Vector4 (B may be missing)
export function lampPool(list, { P, D, B = null }) {
  const n = P.length, order = list.map((l, i) => ({ l, i, d: 0 })), open = new Vector4(-1e4, 1e4, -1e4, 1e4);
  return (eye, t = 0) => {
    for (const o of order) o.d = o.l.p.distanceTo(eye) / (o.l.k || 1);
    order.sort((a, b) => a.d - b.d); const cut = order.length > n ? order[n].d : 1e9;
    for (let i = 0; i < n; i++) {
      const o = order[i]; if (!o) { P[i].set(0, -999, 0, 0); continue; }
      const { p, pw, d, b } = o.l, fade = cut > 1e8 ? 1 : Math.min(1, (cut - o.d) / Math.max(2, cut * 0.22)), flick = d ? 1 : 1 + 0.1 * Math.sin(t * 8.1 + o.i * 2.3) + 0.06 * Math.sin(t * 19.3 + o.i * 4.1);
      P[i].set(p.x, p.y, p.z, pw * fade * flick); D[i].set(...(d || [0, 1, 0, -2])); if (B) { if (b) B[i].set(...b); else B[i].copy(open); }
    }
  };
}
export const meta = {
  id: 'persepolis-site/lamp-pool', name: { fa: 'چراغ‌های نزدیک به چشم', en: 'The lamps nearest to the eye' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'],
};
