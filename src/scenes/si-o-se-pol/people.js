// People from the shared library, as in every photo of the bridge: sitting on the sills of the upper arches with their legs over the
// river, standing in the bays, resting on the stone feet at the water, on the stepping stones, and strolling along the deck.
// Points are given in the bridge's frame and turned into the world here.
import { Group, Vector3 } from 'three';
import { makePeople } from '../../lib/people.js';
import { rng } from '../../tex.js';
import { FLOOR, PIER_LEDGE, W, LENGTH, MID, PLATFORM, deckKind } from './kit.js';
import { WALK_IN, QUAY, BANK, ROAD, NEAR } from './ground.js';
import { steppingStones } from './corridor.js';

export function people(frame, L, bays, camera) {
  const r = rng(4242), turn = frame.rotation.y, v = new Vector3(), out = [], low = [], G = new Group(); G.name = 'si-o-se-pol people';
  const at = (list, x, y, z, rot, pose, more) => { v.set(x, y, z).applyMatrix4(frame.matrixWorld); list.push({ x: v.x, y: v.y, z: v.z, rot: rot + turn, pose, ...more }); };
  bays.forEach((b, i) => {
    const k = deckKind(L, bays, i, true); if (b.blind || k === 'room' || k === 'stair' || k === 'open') return;
    if (r() > (b.c > -60 ? 0.5 : 0.3)) return;
    const n = r() < 0.4 ? 2 : 1, sit = r() < 0.5, back = -0.5 - r() * 0.9;
    for (let j = 0; j < n; j++) { const x = b.c + (j - (n - 1) / 2) * 0.62 + (r() - 0.5) * 0.2;
      if (sit) at(out, x, FLOOR, -0.17, (r() - 0.5) * 0.5, 'sitLedge'); else at(out, x, FLOOR, back, (r() - 0.5) * 1.4, r() < 0.2 ? 'phone' : 'stand'); }
  });
  L.piers.forEach((p, i) => { if (p.tower || i === 16 || i === 17) return; const n = i < 2 ? 1 + Math.floor(r() * 2) : r() < 0.12 ? 1 : 0;
    for (let j = 0; j < n; j++) if (p.landing) at(out, p.c + (j ? 1 : -1) * (0.75 + r() * 0.4), PIER_LEDGE, 0.55 + r() * 0.3, (r() - 0.5) * 1.6, r() < 0.4 ? 'sitCross' : 'stand'); });
  // under the bridge: on the platforms and the stones
  L.piers.forEach((p) => { if (r() < 0.3) at(low, p.xa - 0.25, PLATFORM, MID + (r() < 0.5 ? 2.2 : -2.2) + r() * 0.5, r() * 6.28, 'stand'); });
  L.spans.forEach((s) => { if (r() < 0.12) { const q = steppingStones(s); at(low, q[Math.floor(r() * q.length)], PLATFORM + 0.02, MID, r() < 0.5 ? Math.PI / 2 : -Math.PI / 2, 'stand'); } });
  for (let k = 0; k < 7; k++) at(low, 4 + r() * 12, QUAY, -W - 3 - r() * 26, r() * 6.28, r() < 0.4 ? 'sitCross' : 'stand');
  for (let k = 0; k < 14; k++) at(low, NEAR + 2 + r() * 6, BANK, (r() < 0.5 ? 6 + r() * 50 : -W - 6 - r() * 50), r() * 6.28, r() < 0.7 ? 'stand' : 'phone');

  const c1 = makePeople({ points: out, palette: 'city', seed: 33, camera, lod: { near: 14, far: 60 } });
  const c2 = makePeople({ points: low, palette: 'city', seed: 12, camera });
  // the strollers live in the bridge's own frame, where their area is a plain rectangle; so does the eye given to them
  const inv = frame.matrixWorld.clone().invert(), eye = { position: camera.clone().applyMatrix4(inv) };
  const c3 = makePeople({ count: 110, area: { x: [-LENGTH + 2, -2], z: [-W + WALK_IN + 0.6, -WALK_IN - 0.6] }, palette: 'city', seed: 5, flow: Math.PI / 2, camera: eye.position, ground: () => ROAD });
  G.add(c1.group, c2.group); frame.add(c3.group);
  const far = [c2, c3], home = new Vector3().copy(camera); let away = false;
  for (const c of far) c.group.visible = false;
  return {
    group: G, count: out.length,
    // the deck and the corridor cannot be seen from the opening view: their people appear once one leaves it
    update(t, dt, cam) { away = cam.position.distanceTo(home) > 3; for (const c of far) c.group.visible = away; c1.update(t, dt, cam); if (away) { c2.update(t, dt, cam); eye.position.copy(cam.position).applyMatrix4(inv); c3.update(t, dt, eye); } },
    applyColors(col, night, lamp) { for (const c of [c1, c2, c3]) { c.applyColors(col, night); } c1.setFill(0.5 * lamp, 0.2 * lamp, 0.05 * lamp); c2.setFill(0.3 * lamp, 0.13 * lamp, 0.04 * lamp); c3.setFill(0.22 * lamp, 0.12 * lamp, 0.05 * lamp); },
  };
}
