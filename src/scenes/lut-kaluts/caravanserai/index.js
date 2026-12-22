// The ruined caravanserai put together on its plan: towers, walls, the iwan and its vaulted room. Made when a visitor first
// comes within a kilometre; its bricks are drawn one by one only from near, from afar the mud core alone.
import { Group } from 'three';
import { Bricks, Core, brickMaterial } from './bricks.js';
import { tower } from './tower.js';
import { wall, topAt } from './wall.js';
import { vault } from './vault.js';
import { mound } from './mound.js';
import { landMaterial } from '../material.js';
import { A, B, C, D, BC, MID, LEVEL, WALLS, VAULT, inRoom } from './plan.js';

export const meta = {
  id: 'lut-kaluts/caravanserai', name: { fa: 'کاروانسرای ویران لوت', en: 'Ruined caravanserai of the Lut' }, kind: 'building', place: 'lut-kaluts', made: 'code',
  size: { w: 38, d: 28, h: 4.8 }, sources: ['places/lut-kaluts/NOTES.md#the-caravanserai'], budget: { tris: 420000 },
};

export function makeCaravanserai(land, { phone = false } = {}) {
  const group = new Group(); group.name = 'caravanserai'; let near = [], far = null, last = -1; const gain = { value: 1 };
  function make() {
    const bm = brickMaterial(), cm = brickMaterial(null, true), core = new Core(), add = (seed, fn) => { const b = new Bricks(seed); fn(b); const m = b.mesh(bm, 'bricks-' + seed); near.push(m); group.add(m); };
    [A, B, C, D].forEach((p, i) => add(31 + i, (b) => tower(b, core, p[0], LEVEL, p[1], Math.atan2(MID[1] - p[1], MID[0] - p[0]), i * 1.7)));
    WALLS.forEach(([s, a, c], i) => add(41 + i, (b) => wall(b, core, s, a, c, LEVEL, { pier: i === 0 ? [1] : i === 1 ? [0] : [], ends: i < 2 ? [1 - i] : [],
      height: s === BC ? (u) => topAt(s, u) + 0.55 * Math.max(0, 1 - Math.max(0, Math.abs(u - VAULT.u) - 2.3) / 2.2) : (u) => topAt(s, u) })));
    const rb = new Bricks(52), room = new Core(); add(51, (b) => vault(b, core, rb, room, LEVEL));
    const m = rb.mesh(brickMaterial(gain), 'room-bricks'); near.push(m); group.add(m, room.mesh(brickMaterial(gain, true), 'room-core'), mound(land));
    far = core.mesh(cm, 'caravanserai-core'); group.add(far);
  }
  // returns true when what stands there changed (its shadows are drawn again)
  function follow(eye) {
    const d = Math.hypot(eye.x - MID[0], eye.z - MID[1]); if (!far) { if (d > 1000) return false; make(); }
    gain.value += ((inRoom(eye.x, eye.z) && eye.y < LEVEL + 2.2 ? 3.4 : 0.8) - gain.value) * 0.04;
    const s = Math.hypot(d, eye.y - LEVEL) < (phone ? 80 : 150) ? 1 : 0; if (s === last) return false; last = s; for (const m of near) m.visible = !!s; return true;
  }
  return { group, follow, count: () => near.reduce((n, m) => n + m.count, 0) };
}
export function build() { const c = makeCaravanserai(landMaterial()); c.follow({ x: MID[0], y: LEVEL, z: MID[1] }); c.group.position.set(-MID[0], -LEVEL, -MID[1]); const g = new Group(); g.add(c.group); return g; }
