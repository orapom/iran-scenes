// People on the expansion's lower balcony, close behind its railing and in loose rows further in (arcades-22, -23): the scene's
// own figures, drawn only while someone is down in the court or the galleries and only near them; from afar gallery.js shows this tier.
import { Group, Vector3 } from 'three';
import { bays } from './arcade-path.js';
import { rng } from '../../tex.js';
import { MEZZ } from './gallery.js';
import { build as pilgrims } from './pilgrims.js';

export const meta = {
  id: 'masjid-al-haram/mezz-people', name: { fa: 'مردم ایوان پایینی', en: 'People on the lower balcony' }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 170, d: 172, h: 1.8 }, sources: ['places/masjid-al-haram/notes/fronts.md#depth'], budget: { tris: 60000 },
};
const NEAR = 48;

export function build(M, bay) {
  const G = new Group(), r = rng(6507), B = bays(11.6, 0.6), P = 10, sets = [], eye = new Vector3(); G.name = 'mezz-people';
  const parts = Array.from({ length: P }, () => []);
  for (let k = 0; k < B.n; k++) { const u = ((k * 0.6) / bay) % 1; if (Math.abs(u - 0.5) > 0.38) continue; for (const [z, share] of [[1.1, 0.72], [2.0, 0.5], [3.1, 0.3]]) if (r() < share) { const p = B.post(k, z + r() * 0.35); parts[Math.floor(k / B.n * P)].push([p.x, p.z, p.ry + Math.PI + (r() - 0.5) * 0.7, 0]); } }
  let last = -1;
  const look = (R, s, cam) => {   // once a frame at most, from any mesh that is being drawn: which stretches of the balcony are near
    eye.setFromMatrixPosition(cam.matrixWorld); G.worldToLocal(eye); const t = performance.now() / 1000; if (t - last < 0.2) return; last = t;
    parts.forEach((L, i) => {
      const on = eye.y < 22 && L.some((p, j) => j % 9 === 0 && Math.hypot(p[0] - eye.x, p[1] - eye.z) < NEAR); let S = sets[i];
      if (on && !S) { S = sets[i] = pilgrims(M, { count: 0, still: L, close: true, levels: [11, 30, 60] }); S.group.position.y = MEZZ; G.add(S.group); }
      if (S) { S.group.visible = on; if (on) { S.U.uCam.value.set(eye.x, eye.z); S.update(t); } }
    });
  };
  G.userData.look = look; return G;
}
