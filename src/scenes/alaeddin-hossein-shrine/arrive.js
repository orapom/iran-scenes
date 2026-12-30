// Who is needed first is built first. The first step in the court used to wait for every room, letter and street of the place (102 s on a
// phone, 25 Dec 2026). Here each late part has the ground it makes true (ZONES): one may go in once the parts round one stand, the rest is
// built while one walks, what one is going to first, then the nearest. Until a part is there AND the walking floor has been told of it
// (`publish`), its ground is shut by level plates that nobody sees (`plates`), so nobody walks through a wall that is still to come.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';

// at: boxes on the ground (x0, x1, z0, z1; PLAN.md, measured on the built parts); parts: what makes it true; see: what one looks at from
// inside it, waited for on a jump as well (a chamber without its dome would show the sky). Ground no box holds is true from the start.
export const ZONES = [
  { at: [[-34, 27, -9.5, 78.5]], parts: ['court-things', 'tea-house'] },
  { at: [[-34, 27, -9.5, 46]], parts: [], soon: ['tomb', 'rooms', 'seminary', 'gate'] },   // before the front: its doors, the mosque's, the seminary's wall and the street gate stand before the eye (soon: only their turn, nobody waits for them)
  { at: [[13.9, 40, -20, 24], [-40, -13.9, -20, 24]], parts: [], see: ['side-iwans', 'porticos'] },   // the ground beside the side faces: one looks straight into their iwans (the owner's phone, 29 Dec 2026: 20 s of sky through them)
  { at: [[-28.5, 40.5, 77.5, 83.6]], parts: ['gate'] },
  { at: [[-128, 154, 83.6, 138.2], [-128, -28.5, 24.8, 83.6], [27, 154, 19, 83.6], [62, 154, -135.2, 19]], parts: ['streets'], see: ['city'] },
  { at: [[-61, -29.4, 48, 110]], parts: ['arcade'] },
  { at: [[-60, 151, 116.8, 155]], parts: ['shops'] },
  { at: [[-128, -28.5, 104, 138.2], [-28.5, 0, 119, 138.2]], parts: ['lanes'] },
  { at: [[26.8, 75.9, -105, 37]], parts: ['east-court'], see: ['city'] },
  { at: [[47.2, 76, -105.2, -40.3]], parts: ['east-yard'] },
  { at: [[36.5, 121.2, 36, 81], [79, 121.2, -109, 36]], parts: ['car-parks'] },
  { at: [[-65, -27.3, -128, -20.7], [-65, 39, -128, -89.4], [24.8, 39, -128, -20.7]], parts: ['back-grounds'], see: ['city'] },
  { at: [[-63.4, -32.2, -20.8, 24.8]], parts: ['seminary', 'library'] },
  { at: [[-15, -9.1, -9.4, 11.4], [9.1, 15, -9.4, 11.4]], parts: ['porticos', 'side-iwans'] },
  { at: [[-9.4, 9.4, -9.4, 5.8]], parts: ['tomb', 'kilim', 'zarih', 'furnish'], see: ['inner-dome', 'crystal', 'nave'] },
  { at: [[-9.4, 9.4, 5.2, 7.8]], parts: ['stairs', 'kilim'], see: ['tomb', 'inner-dome', 'crystal'] },
  { at: [[-25.5, 25.1, -33.5, -8.3]], parts: ['pier-hall', 'nave'], see: ['tomb', 'zarih'] },
  { at: [[-25.5, 25.1, -59, -33.2]], parts: ['south-hall', 'nave'], see: ['pilgrims'] },
  { at: [[-25.7, 25, -89.8, -57]], parts: ['rooms', 'south-hall'], see: ['pilgrims'] },
  { at: [[10.4, 29, 21.6, 36.4], [-31, -19.8, 24.2, 32.2]], parts: ['rooms'] },
];
// the floors over the ground: what must stand before one may be on them
export const UPPER = { u: ['stairs', 'side-iwans'], r: ['stairs', 'observatory', 'roof-plant'] };
const AIR = 11.5;   // over this height one is on the roofs or in the air
// the ground each part covers, for the nearest first (those not named here belong everywhere)
const LIES = { traffic: [-60, 121, 40, 126], 'yard-trees': [-60, 121, -110, 126], city: [-90, 160, -140, 160], pilgrims: [-23, 23, -79, 4], observatory: [-25, -4, -61, -54], 'roof-plant': [-24, 26, -80, -19], crystal: [-8, 8, -9, 2], 'inner-dome': [-4, 4, -4, 4] };
const LAST = { city: 12, traffic: 25, 'yard-trees': 25 };   // metres added: true ground before what only stands on it
const LOG = [], note = (...q) => { if (LOG.length < 400) LOG.push([Math.round(performance.now()), ...q]); };   // when each part was made, shown and told of, and what was waited for (the checks read it)
const off = ([x0, x1, z0, z1], x, z) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));

// held(id): its walls are still being made beside the page, so another goes first. make(id): a generator that builds the part in small steps; ready(id): a promise, kept when it may be shown; told(ids): the walking floors read anew; patience: ms a part waits for its shaders at most
export function arrivals({ late, make, ready, told, all, patience = 6000, held = () => false }) {
  const left = new Map(late.map((id, i) => [id, { id, i, it: null }])), stand = new Set(), known = new Set(), wants = []; let on = null, warming = 0, when = -Infinity;
  const boxesOf = (id) => LIES[id] ? [LIES[id]] : ZONES.filter((q) => q.parts.includes(id)).flatMap((q) => q.at);
  const BOX = new Map(late.map((id) => [id, boxesOf(id)])), far = (id, e) => Math.min(...BOX.get(id).map((b) => off(b, e.x, e.z)));
  const need = (pos, level, see = true, m = 3) => {
    const [x, y, z] = pos; if (level && UPPER[level]) return UPPER[level]; if (y != null && y > AIR) return [];
    return [...new Set(ZONES.filter((q) => q.at.some((b) => off(b, x, z) <= m)).flatMap((q) => (see ? [...q.parts, ...(q.at.some((b) => off(b, x, z) === 0) && q.see || [])] : q.parts)))];
  };
  // what lies wholly behind the eye may wait: what it looks at goes first
  const behind = (id, e, w) => BOX.get(id).every(([x0, x1, z0, z1]) => Math.max((x0 - e.x) * w.x, (x1 - e.x) * w.x) + Math.max((z0 - e.z) * w.z, (z1 - e.z) * w.z) < 0);
  // a floor is told only of what stands: at once for whoever waits, else when all of the ground near by is there, or at the end
  const publish = () => { const ids = [...stand].filter((id) => !known.has(id)); if (!ids.length) return; for (const id of ids) known.add(id); when = performance.now(); note('told', ids.join()); told(ids); };
  const settle = () => { for (let i = wants.length; i--;) if (wants[i].ids.every((id) => stand.has(id))) { publish(); wants.splice(i, 1)[0].done(true); } };
  function next(e, way) {
    for (const w of wants) for (const id of w.ids) if (left.has(id) && !held(id)) return left.get(id);
    if (on && left.has(on.id)) return on; let best = null, d0 = Infinity; const N = new Set(e.y > AIR ? [] : ZONES.filter((z) => z.soon && z.at.some((b) => off(b, e.x, e.z) === 0)).flatMap((z) => z.soon)), V = new Set(e.y > AIR ? [] : ZONES.filter((z) => z.see && z.at.some((b) => off(b, e.x, e.z) === 0)).flatMap((z) => z.see)); for (const q of left.values()) { if (held(q.id)) continue; const d = far(q.id, e) + (LAST[q.id] || 0) + q.i * 0.01 + (V.has(q.id) ? -60 : N.has(q.id) && !(way && behind(q.id, e, way)) ? -20 : way && behind(q.id, e, way) ? 14 : 0); if (d < d0) { d0 = d; best = q; } } return best;
  }
  function built(id, soon) { left.delete(id); warming++; note('made', id); Promise.race([ready(id, soon), new Promise((f) => setTimeout(f, typeof patience === 'function' ? patience(id) : patience))]).then(() => { warming--; stand.add(id); note('shown', id); settle(); if (!left.size && !warming) { publish(); all(); } }); }
  return {
    need, known, stand, publish, far, asks: (id) => wants.some((w) => w.ids.includes(id)), get due() { return left.size; }, log: LOG, zones: ZONES, get left() { return left.size + warming; }, get waited() { return wants.some((w) => w.ids.some((id) => left.has(id))); },
    // null when one may be there now, else a promise (kept at once when a floor was told of something lately: explore then sees to it that the floor is read anew before one lands)
    at(pos, level) { const ids = need(pos, level).filter((id) => !known.has(id)); if (!ids.length) return performance.now() - when < 60000 ? Promise.resolve(true) : null; note('wait', ids.join()); return new Promise((done) => { wants.push({ ids, done }); settle(); }); },
    // `ms` of building: first what one sees into from where one stands (`see`), then the nearest to e, what lies behind it (way: where it looks) later
    work(ms, e, way) {
      const t = performance.now(); do { const q = next(e, way); if (!q) break; on = q; q.it ||= make(q.id); if (q.it.next().done) { on = null; built(q.id, wants.some((w) => w.ids.includes(q.id))); } } while (performance.now() - t < ms);
      if (stand.size > known.size && !wants.length && t - when > 4000 && ZONES.some((z) => z.parts.some((id) => !known.has(id)) && z.parts.every((id) => stand.has(id)) && z.at.some((b) => off(b, e.x, e.z) < 40))) publish();
    },
    // now, in one stop: these, or all of them
    must(ids = late) { for (const id of ids) { const q = left.get(id); if (!q) { stand.add(id); continue; } q.it ||= make(id); while (!q.it.next().done); left.delete(id); stand.add(id); } settle(); publish(); if (!left.size && !warming) all(); },
    // the plates over the ground of all that is not known yet, one mesh: they need no place in the scene
    plates() {
      const P = []; for (const q of ZONES) if (q.parts.some((id) => !known.has(id))) for (const [x0, x1, z0, z1] of q.at) for (const y of [0.7, 1.5, 2.3, 3.1]) P.push(x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0);
      if (!P.length) return null; const m = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)), new MeshBasicMaterial()); m.name = 'not-yet'; m.updateMatrixWorld(); return m;
    },
  };
}
