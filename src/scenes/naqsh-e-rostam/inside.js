// The insides, built after the scene has opened (one per frame, a few milliseconds each): the four tombs and the Ka'ba's
// chamber. They show from the first step into explore mode; from the set view a dark leaf stands in each doorway. Also what explore mode needs to walk in them.
import { Mesh, PlaneGeometry, MeshBasicMaterial, Vector3 } from 'three';
import { KABA, REG, TOMBS } from './site.js';
import { DOOR, ZB } from './tomb.js';
import { DOORW, DOORH, DOORV } from './kaba.js';
import { pickedDetail } from './tex.js';
import { insideMaterial } from './material.js';
import { tombInterior, tombBounds, porchPosts, inTomb } from './tomb-interior.js';
import { kabaChamber, chamberBounds } from './kaba-chamber.js';

export function insides(scene, era, kabaY) {
  let cut = null; const rock = () => cut || (cut = pickedDetail());   // made with the first room
  const dim = { value: new Vector3(1, 1, 1) }, black = new MeshBasicMaterial({ color: 0x060504 }), rooms = {}, plugs = {}, todo = [];
  const plug = (id, w, h, p, ry) => { if (era !== 'today') return; const m = new Mesh(new PlaneGeometry(w, h), black); m.position.set(...p); m.rotation.y = ry; scene.add(m); plugs[id] = m; };
  for (const T of TOMBS) { plug(T.id, DOOR.ow, DOOR.open, inTomb(T.id, 0, DOOR.open / 2, ZB - 0.3), T.rot); todo.push([T.id, () => tombInterior(T.id, era, insideMaterial(rock(), new Vector3(Math.sin(T.rot), 0.1, Math.cos(T.rot)), dim))]); }
  plug('kaba', DOORW, DOORH, [KABA.x, kabaY + KABA.base + DOORV + DOORH / 2, KABA.z - KABA.side / 2 + 0.3], Math.PI);
  todo.push(['kaba', () => kabaChamber(era, insideMaterial(rock(), new Vector3(0, 0.1, -1), dim), kabaY)]);
  const step = () => { const t = todo.shift(); if (!t) return false; const r = t[1](); rooms[t[0]] = r; r.group.visible = false; scene.add(r.group); return true; };
  const all = () => { while (step()); for (const id in rooms) { rooms[id].group.visible = true; if (plugs[id]) plugs[id].visible = false; } };
  const level = (id, bounds, posts) => ({ id, bounds, posts, cell: 0.08, ground: () => { all(); const r = rooms[id]; return [r.floors, r.ramp]; }, solids: () => { all(); return [rooms[id].walls]; } });
  return {
    step, dim, rooms, all,
    levels: TOMBS.map((T) => level(T.id, tombBounds(T.id), porchPosts(T.id))).concat([level('kaba', chamberBounds(), [])]),
  };
}
