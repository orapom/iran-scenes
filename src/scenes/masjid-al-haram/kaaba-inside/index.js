// Inside the Kaaba. The door is 2.13 m up and shut, so nobody walks in: a visitor who flies up to it (within 8 m of the
// door, higher than a walker's eye) sees the curtain drawn aside and the two gold leaves swing in, as on the days when
// the Kaaba is washed, and can fly through. The room is built then, the first time, and hidden again when the eye leaves.
// Contract: ../sections.js. Parts: room.js, light.js, columns.js, lamps.js, cupboard.js, stair.js. The outside is
// ../kaaba.js, from kiswa.js, sitara.js, door.js, stone.js, roof.js here. Facts: places/masjid-al-haram/notes/kaaba-inside.md.
import { Group, Scene, PMREMGenerator } from 'three';
import { BODY, DOOR, ROOM as R } from './dims.js';
import { build as room, materials } from './room.js';
import { build as columns } from './columns.js';
import { build as lamps } from './lamps.js';
import { build as cupboard } from './cupboard.js';
import { build as stair } from './stair.js';
import { lightUniforms as LU } from './light.js';
import { weave } from './textures.js';

export const meta = {
  id: 'masjid-al-haram/kaaba-inside', name: { fa: 'درون کعبه', en: 'Inside the Kaaba' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 8.6, d: 10.15, h: 10.1 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md'], budget: { tris: 75000 },
};

export function build(env = {}) {
  const { M, ctx } = env, group = new Group(); group.name = 'kaaba-inside';
  if (!M) return { group, ground: [], solids: [], levels: [] };
  const K = M.kaaba, inside = new Group(); inside.visible = false; group.add(inside);
  let made = false, S = null, open = 0, tawba = 0, near = null;
  function make() {
    made = true;
    const mats = materials(M, K?.weave || weave()), e = { M, mats };
    S = stair(e); inside.add(room(e), columns(e), lamps(e), cupboard(e), S);
    // what the marble, the gold and the vessels mirror: the room itself, taken once from its middle
    const r = ctx?.renderer; if (!r) return;
    LU.uDoor.value = 1; const sc = new Scene(), pm = new PMREMGenerator(r); sc.add(inside); inside.visible = true; inside.rotation.y = env.plan.ROT; inside.updateMatrixWorld(true);
    const at = env.plan && inside.localToWorld(new (inside.position.constructor)(0.9, R.y0 + 2.4, 0.4)), keep = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    const t = pm.fromScene(sc, 0.01, 0.1, 40, { size: 256, position: at }).texture; r.shadowMap.autoUpdate = keep; pm.dispose();
    inside.rotation.y = 0; group.add(inside); for (const m of M.roomMats) { m.envMap = t; m.needsUpdate = true; }
  }
  const inRoom = (e) => Math.abs(e.x) < BODY.hx && Math.abs(e.z) < BODY.hz && e.y > 0 && e.y < BODY.h - 0.9;
  function update(t, dt, e) {
    if (!e) return;
    const d = Math.hypot(e.x - BODY.hx, e.y - DOOR.y - 1.6, e.z - DOOR.z), at = inRoom(e), want = at || (d < 8 && e.y > 2.4 && e.x > BODY.hx - 0.5) ? 1 : 0;
    const n = Math.hypot(e.x, e.z) < 26; if (n !== near) { near = n; K?.setNear(n); }
    if (want && !made) make();
    const s = Math.min(0.1, dt || 0.016);
    if (open !== want) { open = want > open ? Math.min(1, open + s / 1.8) : Math.max(0, open - s / 1.8); const k = open * open * (3 - 2 * open); K?.setOpen(k); LU.uDoor.value = Math.max(0, k * 1.6 - 0.6); }
    inside.visible = made && open > 0.3;
    if (S && inside.visible) { const [a, b, c] = S.userData.door, w = at && Math.hypot(e.x - a, (e.y - b) * 0.6, e.z - c) < 2.0 ? 1 : 0; if (tawba !== w) { tawba = w > tawba ? Math.min(1, tawba + s / 1.2) : Math.max(0, tawba - s / 1.2); S.userData.setOpen(tawba * tawba * (3 - 2 * tawba)); } }
  }
  return { group, ground: [], solids: [], levels: [], update, applyColors(col, night, lamp) { LU.uDay.value = 1 - 0.86 * lamp; LU.uSky.value.setRGB(1.0, 0.97 - 0.05 * lamp, 0.92 - 0.12 * lamp); } };
}
