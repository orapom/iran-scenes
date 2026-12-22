// The inside of the Husayn shrine put together: built in short pieces after the first frame, shown only where it can be seen. From the plaza nothing of it
// is drawn until a visitor nears one of the three open gates; inside, the plaza and the city are left out unless a passage lets one see them.
import { Group, Mesh, MeshBasicMaterial } from 'three';
import * as block from './block.js';
import * as ceiling from './ceiling.js';
import * as chandelier from './chandelier.js';
import * as floor from './floor.js';
import * as furnish from './furnish.js';
import * as goldIwan from './gold-iwan.js';
import * as iwans from './iwans.js';
import * as lantern from './lantern.js';
import * as portals from './portals.js';
import * as railing from './railing.js';
import * as redArches from './red-arches.js';
import * as tarma from './tarma.js';
import * as visitors from './visitors.js';
import * as ways from './ways.js';
import * as chamber from './chamber.js';
import * as domeIn from './dome-in.js';
import * as habib from './habib.js';
import * as madhbah from './madhbah.js';
import * as martyrs from './martyrs.js';
import * as mujab from './mujab.js';
import * as pilgrims from './pilgrims.js';
import * as riwaqs from './riwaqs.js';
import * as roomFloor from './room-floor.js';
import * as roomLamps from './room-lamps.js';
import * as screens from './screens.js';
import * as vaults from './vaults.js';
import * as zarih from './zarih.js';
import { day } from './light.js';
import { join, level } from './geo.js';
import { DOME, DOOR, IN, ROOMS, TOMB } from './rooms.js';
import { HUSAYN } from '../plan.js';
import { FLOOR, OUT, outlineOf, seat, toLocal, WAYS, way } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/husayn-inside', name: { fa: 'درون حرم امام حسین', en: 'Inside the Husayn shrine' }, kind: 'building', place: 'bayn-al-haramayn', made: 'code', size: { w: 121, d: 99, h: 12 }, sources: ['NOTES.md', 'plans/husayn-inside.svg'], budget: { tris: 1100000, textures: 65 } };

// the court and what one meets on the way to it; then the rooms behind the gold iwan, a group of their own
const PARTS = { floor, ways, iwans, portals, ceiling, lantern, block, tarma, goldIwan, redArches, railing, furnish, chandelier, visitors, madhbah, roomFloor, riwaqs, vaults, chamber, domeIn, zarih, habib, martyrs, mujab, screens, roomLamps, pilgrims };
const ROOM = new Set(['roomFloor', 'riwaqs', 'vaults', 'chamber', 'domeIn', 'zarih', 'habib', 'martyrs', 'mujab', 'screens', 'roomLamps', 'pilgrims']);
// what the main door can show to one who stands by the zarih: the hall before it and the court along its axis
const AXIS = new Set(['floor', 'goldIwan', 'tarma', 'railing', 'iwans', 'portals', 'ceiling', 'chandelier', 'furnish']);
export function inside(ctx) {
  const root = seat(new Group()), crowd = new Group(), rooms = new Group(), guests = new Group(), P = {}, queue = Object.entries(PARTS), times = {}, W = WAYS.map((id) => { const w = way(id), l = w.p.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - w.p[i - 1][0], p[1] - w.p[i - 1][1]) : 0), 0); return { ...w, len: l, poly: outlineOf(id) }; });
  root.name = 'husayn-inside'; crowd.name = 'husayn-inside-visitors'; root.visible = crowd.visible = rooms.visible = guests.visible = false; root.add(rooms); rooms.name = 'husayn-rooms'; guests.name = 'husayn-rooms-visitors'; let cur = null, colours = null, warm = false;
  const one = () => { if (!cur) { const [k, m] = queue.shift(); cur = [k, m.steps(ctx)]; } const t0 = performance.now(), r = cur[1].next(); times[cur[0]] = Math.max(times[cur[0]] || 0, Math.round(performance.now() - t0)); if (!r.done) return; const [k] = cur; cur = null; P[k] = r.value; (k === 'visitors' ? crowd : k === 'pilgrims' ? guests : ROOM.has(k) ? rooms : root).add(r.value); if (colours) r.value.userData.applyColors?.(...colours); };
  const left = () => cur || queue.length, ensure = () => { while (left()) one(); return P; }, all = (k) => Object.values(P).flatMap((p) => p.userData[k] || []);
  // solids and floors are never drawn: they hang in a group of their own so that they stand in the right place
  const ghosts = seat(new Group()); ghosts.name = 'husayn-inside-solids'; const none = new MeshBasicMaterial({ visible: false }); let hung = false; const hang = () => { ensure(); if (hung) return; hung = true; const L = (u0, u1, v0, v1) => level(u0, u1, v0, v1, 1.3), full = [...Object.values(TOMB).map((t) => L(...t)), L(-11.1, -9.35, -23.3, -17.4), L(-11.1, -9.35, -12.8, -2.9), L(-11.1, -9.35, 2.9, 6.8), L(11.7, 13.3, -23.3, -17.4), L(11.7, 13.3, -12.8, -2.9), L(11.7, 13.3, 2.9, 6.8), L(-9.35, -1.6, -23.3, -21.7), L(3.8, 11.7, -23.3, -21.7), ...[-13.9, 11.4].map((u) => L(u - 1.7, u + 1.7, 18.4, 21.8))];
    ghosts.add(new Mesh(join(full), none));      // the tombs, walls and piers filled at the height of the body: nobody can be set down inside one
    for (const m of all('solids')) { m.material = none; ghosts.add(m); } root.updateMatrixWorld(true); ghosts.updateMatrixWorld(true); };
  const within = (p, u, v) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > v !== p[j][1] > v && u < (p[j][0] - p[i][0]) * (v - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  // (explore mode draws the floors once from above to read their height: they must be visible just then, wherever the visitor is)
  const state = { court: false, ways: false, out: true, open: false };
  function look(cam) {
    const [u, v] = toLocal(cam.position.x, cam.position.z), y = cam.position.y - FLOOR, court = u > OUT.u0 - 3 && u < OUT.u1 + 1.3 && v > OUT.v0 - 3 && v < OUT.v1 + 3 && y < 11.6; let inWay = false, hall = false, near = false, aligned = false, sight = false;
    for (const w of W) {
      const du = u - w.door[0], dv = v - w.door[1], s = du * w.n[0] + dv * w.n[1], t = du * -w.n[1] + dv * w.n[0];      // s: into the building from the hall's back wall; t: aside
      if (y < 7 && within(w.poly, u, v)) inWay = true; if (s <= 0.6 && s > -9 && Math.abs(t) < 5 && y < 8) hall = true;
      if (s < 0 && s > -42 && y < 12) { near = true; if (w.p.length === 2 && Math.abs(t) < 3 + 0.14 * -s) aligned = true; }
      if (court && w.p.length === 2) { const e = s - w.len, a = t; if (e < 0.5) sight = true; else { const m = w.m / 2 + 0.3, l = Math.max((-m - a) / e, (-2.1 - a) / s), r = Math.min((m - a) / e, (2.1 - a) / s); if (l < r) sight = true; } }
    }
    // the rooms: the eye is in them (also up in the dome), or looks in through the main door; from inside, the court shows only through that door
    const inner = y < 17.2 && v < DOOR.leaf && u > IN.u0 - 4.5 && u < IN.u1 + 0.6 && v > IN.v0 - 0.6 && (y < 8.32 || Math.hypot(u, v) < DOME.r + 0.3) && (v < IN.v1 + 0.3 || Math.abs(u - DOOR.u) < DOOR.half + 0.2), a = u - DOOR.u, through = (e0, h0, e1, h1) => e0 <= 0.4 || Math.max((-h0 - a) / e0, (-h1 - a) / e1) < Math.min((h0 - a) / e0, (h1 - a) / e1);
    const peek = !inner && court && v > DOOR.leaf - 0.2 && through(v - DOOR.leaf, 1.45, v - IN.v1, DOOR.half + 0.1), look = inner && (v > ROOMS.south.v0 || (u > ROOMS.chamber.u0 && u < ROOMS.chamber.u1 && v > ROOMS.chamber.v0)) && (v > IN.v1 - 0.4 || through(IN.v1 - v, DOOR.half + 0.1, DOOR.leaf - v, 1.45));
    state.inner = inner; state.rooms = inner || peek; if (inner && !look) { state.court = false; state.ways = true; state.out = false; state.open = true; state.deep = true; state.hush = true; state.local = [u, v, y]; return state; } state.hush = false;
    state.court = court || inWay || hall || aligned; state.ways = state.court || near; state.out = !court || inWay || sight; state.open = state.ways; state.deep = court && !sight; state.sliver = inner && v < ROOMS.south.v0; if (inner) { state.out = false; state.deep = true; } state.local = [u, v, y]; return state;
  }
  return {
    root, crowd, guests, ghosts, P, times, state, left, ensure,
    run(ms) { const t0 = performance.now(); while (left() && performance.now() - t0 < ms) one(); if (!left() && !warm) { warm = true; ctx.renderer.compileAsync?.(root, ctx.camera, ctx.scene); } },
    update(t, dt, cam) {
      const s = look(cam); if (left() && (s.court || s.ways)) { while (left() && !(P.floor && P.ways && P.iwans && P.ceiling)) one(); } while (left() && s.rooms && !P.zarih) one();
      root.visible = s.ways; crowd.visible = s.court && (!s.sliver || Math.abs(s.local[0] - DOOR.u) < 3); rooms.visible = guests.visible = s.rooms; for (const [k, p] of Object.entries(P)) if (s.sliver && s.court && !AXIS.has(k) && !ROOM.has(k) && k !== 'visitors') p.visible = false; else if (k === 'ways') p.visible = !s.hush; else if (k !== 'visitors' && !ROOM.has(k)) p.visible = s.court || (k === 'chandelier' && s.ways && !s.hush);
      if (!s.ways) return s; const [u, v] = s.local; P.chandelier?.userData.update(u, v); if (s.court) { P.visitors?.userData.update(t, dt, cam); } if (s.rooms) { P.pilgrims?.userData.update(t, dt, cam); for (const k of ['zarih', 'habib', 'martyrs', 'mujab', 'roomLamps']) P[k]?.userData.update(u, v); } P.lantern?.userData.update(); P.block?.userData.update(); return s;
    },
    applyColors(col, night, lamps) { colours = [col, night, lamps]; day.value = 1 - night; for (const p of Object.values(P)) p.userData.applyColors?.(col, night, lamps); },
    level: { id: 'husayn-in', bounds: HUSAYN.p, cell: 0.2, ground: () => { hang(); for (const o of [root, rooms, P.floor, P.ways]) o.visible = true; return all('floors'); }, solids: () => { hang(); return ghosts.children; }, get posts() { return (P.furnish?.userData.posts || []).map(([u, v, r]) => { const a = root.localToWorld(P.furnish.position.clone().set(u, 0, v)); return [a.x, a.z, r]; }); } },
  };
}
export function build(ctx) { const I = inside(ctx), g = new Group(); I.ensure(); I.root.visible = true; I.root.position.set(0, 0, 0); g.add(I.root); return g; }
