// The mosque's outside: the outer facades, the monumental gates, the plazas with what stands on them, the buildings on their
// edge, and people. A section of the scene (contract in ../sections.js), laid out from survey.js. The minarets are ../minarets.js.
// Cheap from the set view: facades and edge buildings always, everything on the plazas only once the eye is outside or high.
import { Group } from 'three';
import { build as facadeOld } from './facade-old.js';
import { build as facadeNew } from './facade-new.js';
import { build as gateBlock, OLD_GATE, NEW_GATE } from './gate-block.js';
import { build as plaza } from './plaza.js';
import { build as mast } from './mast.js';
import { build as fan } from './mist-fan.js';
import { build as barrier } from './barrier.js';
import { build as wc } from './wc-block.js';
import { build as ablution } from './ablution.js';
import { build as people } from './people.js';
import { siteMats } from './materials.js';
import { inside, onPlaza } from './bounds.js';
import { through } from '../../../through.js';

export { BOUNDS, cityMask } from './bounds.js';
export const meta = {
  id: 'masjid-al-haram/gates', name: { fa: 'درها، نماها و میدان‌ها', en: 'Gates, facades and plazas' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 900, d: 810, h: 60 }, sources: ['places/masjid-al-haram/notes/gates.md'], budget: { tris: 1500000 },
};
const Q = Math.SQRT1_2;
// the gates between the minaret pairs: middle of the pair and the way out
export const GATES_OLD = [[-257.5, -5.5, -1, 0], [-115, 110.5, -Q, Q], [-113.75, -116.5, -Q, -Q], [115.25, -114, Q, -Q]];
export const GATE_NEW = [[2, -370.3, 0, -1]];
// inside the mosque's own ring the plazas cannot be seen: this outline is a little inside the outer walls
const CORE = [[-240, -40], [-240, 45], [-205, 85], [-130, 90], [-85, 130], [30, 140], [120, 60], [140, -80], [105, -115], [50, -160], [-40, -165], [-95, -140], [-130, -95], [-205, -95]];

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(env = {}) {
  const group = new Group(); yield; group.name = 'gates'; yield; const ctx = { M: siteMats(env) }; yield;
  const old = facadeOld(ctx); yield; const neu = facadeNew(ctx); yield; const g1 = gateBlock(ctx, { at: GATES_OLD, kind: OLD_GATE }); yield; const g2 = gateBlock(ctx, { at: GATE_NEW, kind: NEW_GATE }); yield;
  const P = plaza(ctx); yield; const W = wc(ctx); yield; const A = ablution(ctx); yield; const M = mast(ctx); yield; const F = fan(ctx); yield; const B = barrier(ctx); yield; const H = people(ctx); yield;
  const onIt = new Group(); yield; onIt.name = 'plaza-things'; yield; onIt.add(P, W, A, M, F, B, H); yield;
  group.add(...P.userData.ground); yield;   // the paving stays shown: explore mode reads the ground when it starts, from inside
  group.add(old, neu, g1, g2, onIt); yield;
  // from inside the ring only wall tops and towers show over the roofs: what faces outward low on the walls is not drawn
  const low = []; yield; for (const [g, keep] of [[old, /crest|wall/], [neu, /crest|wall|arch-bay|^bridge:/], [g1, /:(stone|trim)$/], [g2, /:(stone|trim|lattice|grille)$/]]) { g.traverse((m) => { if (m.isMesh && !keep.test(m.name)) low.push(m); }); yield; } yield;
  group.updateMatrixWorld(true); yield; group.traverse((m) => { m.matrixAutoUpdate = false; }); yield;   // nothing here moves but the people, who move in their own data
  let was = null; yield;
  return {
    group, levels: [], ground: P.userData.ground,
    solids: [old.userData.solid, neu.userData.solid, g1, g2, W, A, F, B, M],
    update(t, dt, e) {
      const out = e.y > 34 || !inside(CORE, e.x, e.z); onIt.visible = out; if (out !== was) { was = out; for (const m of low) m.visible = out; } if (!out) return;
      const onFoot = e.y < 14 && onPlaza(e.x, e.z), near = e.y < 60; F.visible = near; B.visible = near; H.userData.update(t, dt, e, onFoot);
    },
    applyColors(col, night, lamp) { M.userData.glow.material.opacity = 0.85 * lamp; H.userData.applyColors(col, night, lamp); },
  };
}
