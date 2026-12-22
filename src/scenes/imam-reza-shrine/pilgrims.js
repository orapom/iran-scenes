// Pilgrims in the other courtyards, the basts and the halls, from the shared people library: women in chador, men in
// plain dress, families; walking, standing, sitting on the carpets, praying toward the qibla. Small, no faces up close.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { COURTS, HALLS, NORTH, POOLS, WAYS } from './plan.js';
export const meta = {
  id: 'imam-reza-shrine/pilgrims', name: { fa: 'زائران صحن‌ها و رواق‌ها', en: 'Pilgrims of the courts and halls' }, kind: 'person', place: 'imam-reza-shrine', made: 'code',
  size: { w: 500, d: 600, h: 1.8 }, sources: ['src/lib/people/README.md'], budget: { tris: 400000 },
};
// the qibla at Mashhad, bearing 241 degrees: as a turn about y in the scene's frame (its -z axis bears NORTH)
export const QIBLA = Math.PI - (241 - NORTH) * Math.PI / 180;
export function build(ctx) {
  const G = new Group(), sets = []; G.name = meta.id; let seed = 900; const small = ctx.camera.aspect < 1 ? 0.6 : 1;
  const put = (R, count, poses, inn, m = 2) => { if (R.x1 - R.x0 < 2 * m + 1 || R.z1 - R.z0 < 2 * m + 1) return; const s = makePeople({ palette: 'shrine', still: ctx.STILL, qibla: QIBLA, seed: seed++, count: Math.round(count * small), area: { x: [R.x0 + m, R.x1 - m], z: [R.z0 + m, R.z1 - m] }, ground: () => 0, poses }); s.R = R; s.inn = inn; sets.push(s); G.add(s.group); };
  const N = { azadi: 60, goharshad: 50, jomhouri: 60, quds: 34, razavi: 110, kowsar: 40, ghadir: 40, mojtaba: 34 };
  for (const C of COURTS) if (N[C.id]) { const R = C.rect, ps = POOLS.filter((p) => p.x > R.x0 && p.x < R.x1 && p.z > R.z0 && p.z < R.z1), o = { walk: 0.62, stand: 0.26, sitCross: 0.08, prayStand: 0.04 }; if (!ps.length) put(R, N[C.id], o); else { const x = ps[0].kind === 'garden' || ps.length === 1 ? ps[0] : null, z0 = Math.min(...ps.map((p) => p.z - p.d / 2)) - 1, z1 = Math.max(...ps.map((p) => p.z + p.d / 2)) + 1; void x; put({ ...R, z1: z0 }, N[C.id] / 2, o); put({ ...R, z0: z1 }, N[C.id] / 2, o); } }
  for (const w of WAYS) put(w.rect, 22, { walk: 0.8, stand: 0.2 });
  for (const H of HALLS) { const t = (H.t || 0.9), R = H.rect; if (H.id === 'rawza') { put({ x0: R.x0 + t, x1: R.x1 - t, z0: -27.6, z1: R.z1 - t }, 10, { stand: 0.6, prayStand: 0.4 }, true, 0.4); put({ x0: R.x0 + t, x1: R.x1 - t, z0: R.z0 + t, z1: -33.4 }, 8, { stand: 0.6, prayStand: 0.4 }, true, 0.4); } else put(R, H.id === 'khomeini' ? 60 : 12, { sitCross: 0.45, walk: 0.2, stand: 0.15, prayStand: 0.2 }, true, t + 0.8); }
  G.userData.update = (t, dt, cam) => { const e = cam.position; for (const s of sets) { const R = s.R, d = Math.hypot(Math.max(R.x0 - e.x, 0, e.x - R.x1), Math.max(R.z0 - e.z, 0, e.z - R.z1)); s.group.visible = d < (s.inn ? 25 : 90) && (!s.inn || e.y < 12); if (s.group.visible) s.update(t, dt, cam); } };
  G.userData.applyColors = (col, night) => { for (const s of sets) { s.applyColors(col, night); s.setFill?.(...(s.inn ? [0.42, 0.36, 0.28] : [0.4 * night, 0.34 * night, 0.26 * night])); } };
  return G;
}
