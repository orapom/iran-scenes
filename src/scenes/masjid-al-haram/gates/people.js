// People on the plazas: round a visitor on foot, a bubble of the shared library's people walking to and from the gates (or
// standing), and for every view from afar a still, cheap scatter of the far pilgrims' figures, thicker near the gates.
import { Group, Vector3 } from 'three';
import { makePeople } from '../../../lib/people.js';
import { rng } from '../../../tex.js';
import { build as pilgrims } from '../pilgrims.js';
import { siteMats } from './materials.js';
import { free } from './bounds.js';

export const meta = {
  id: 'masjid-al-haram/plaza-people', name: { fa: 'مردم در میدان', en: 'People on the plazas' }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 76, d: 76, h: 1.75 }, sources: ['places/masjid-al-haram/notes/gates.md#people'], budget: { tris: 400000 },
};
// the main gates' thresholds: people walk toward or away from the nearest
export const GATES = [[-266, -5.5], [-120, 116], [-119, -121], [120, -119], [2, -384], [-190, -245], [172, -211], [262, -138], [282, -187], [138, 97], [158, 62], [292, -128]];
const nearest = (x, z) => GATES.reduce((a, g) => (Math.hypot(g[0] - x, g[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? g : a));

export function build(ctx, { count = 110, radius = 38, far = 3400 } = {}) {
  const G = new Group(), r = rng(612), M = siteMats(ctx); G.name = 'plaza-people';
  const still = [];
  for (let i = 0; still.length < far && i < far * 20; i++) {
    const g = GATES[Math.floor(r() * GATES.length)], a = r() * 6.2832, d = 4 + Math.pow(r(), 0.8) * 150, x = g[0] + Math.cos(a) * d, z = g[1] + Math.sin(a) * d;
    if (free(x, z, 1)) { const q = nearest(x, z), h = Math.atan2(q[0] - x, q[1] - z) + (r() < 0.45 ? Math.PI : 0) + (r() - 0.5) * 0.9; still.push([x, z, h, 0]); }
  }
  const F = pilgrims(M, { count: 0, still }); F.group.name = 'plaza-people-far'; G.add(F.group);
  // the far figures step aside for the bubble: their near version stays off, the far one starts beyond the bubble
  const nearFigures = F.group.children[F.group.children.length - 2]; nearFigures.visible = false;
  const spot = (cx, cz, edge) => { for (let i = 0; i < 30; i++) { const a = r() * 6.2832, d = radius * (edge ? 0.82 + 0.17 * r() : Math.sqrt(0.012 + 0.988 * r())), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (free(x, z, 0.9)) return [x, z]; } return null; };
  const head = (p) => { const g = nearest(p.x, p.z); return Math.atan2(g[0] - p.x, g[1] - p.z) + (p.away ? Math.PI : 0) + p.skew; };
  const L = new Vector3(), fake = { position: L }; let crowd = null, on = false, k = 0;
  const wake = (e) => {
    if (!crowd) {
      crowd = makePeople({ points: Array.from({ length: count }, (_, i) => ({ x: i * 0.5, y: 0.03, z: 0 })), palette: 'haramHalls', poses: { walk: 0.8, stand: 0.2 }, seed: 44, area: { center: [0, 0], r: 5000 }, lod: { near: 5, far: 14 }, shadow: true });
      crowd.people.forEach((p) => { p.away = r() < 0.5; p.skew = (r() - 0.5) * 0.7; }); G.add(crowd.group); if (state.col) crowd.applyColors(...state.col); crowd.setFill?.(...state.fill);
    }
    for (const p of crowd.people) { const s = spot(e.x, e.z, false); if (s) { [p.x, p.z] = s; } p.rot = p.walking ? head(p) : r() * 6.28; }
  };
  const state = { col: null, fill: [0, 0, 0] };
  G.userData = {
    update(t, dt, e, near) {
      F.U.uCam.value.set(e.x, e.z); F.update(t); F.U.uLodD.value = near ? radius - 1 : 0.01;
      if (near !== on) { on = near; if (on) wake(e); if (crowd) crowd.group.visible = on; } if (!on) return;
      L.copy(e); crowd.update(t, dt, fake); const P = crowd.people;
      for (let i = k; i < P.length; i += 6) { const p = P[i]; if (Math.hypot(p.x - e.x, p.z - e.z) > radius || !free(p.x, p.z, 0.6)) { const s = spot(e.x, e.z, true); if (s) { [p.x, p.z] = s; if (p.walking) p.rot = head(p); } } else if (p.walking) p.rot = head(p); }
      k = (k + 1) % 6;
    },
    applyColors(col, night, lamp) { state.col = [col, night]; state.fill = [0.5 * lamp, 0.5 * lamp, 0.48 * lamp]; if (crowd) { crowd.applyColors(col, night); crowd.setFill?.(...state.fill); } },
  };
  return G;
}
