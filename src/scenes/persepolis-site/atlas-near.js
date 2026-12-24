// A state that is made while the visitor stands before a palace of the other one has that palace's reliefs ordered before anything else is built: they take about eight seconds, and were asked for only when they were first drawn,
// so the painted stairs stood bare for as long after one had arrived.
import { Object3D, Vector3 } from 'three';
import { toSite } from './frame.js';
import { taAtlas } from './tachara-atlas.js';
import { hadishAtlas } from './hadish-atlas.js';
import { hallAtlas } from './hundred-atlas.js';
import { tripylonAtlas } from './tripylon-atlas.js';
import { tombAtlas } from './tomb-atlas.js';
import { TA } from './tachara-plan.js';
import { HD } from './hadish-plan.js';
import { HC } from './hundred-plan.js';
import { TP } from './tripylon-plan.js';
import { TOMB } from './tomb-plan.js';

const ALL = [[TA, taAtlas], [HD, hadishAtlas], [HC, hallAtlas], [TP, tripylonAtlas], ...['N', 'S', 'U'].map((id) => [TOMB[id], (era) => tombAtlas(id, era)])];
// pos: where the visitor is (the site's frame); the nearest first
export function orderNear(era, pos, reach = 110) {
  const p = new Vector3(), far = ([{ cx, cz }]) => { toSite(cx, 0, cz, p); return Math.hypot(p.x - pos.x, p.z - pos.z); };
  for (const [, atlas] of ALL.filter((e) => far(e) < reach).sort((a, b) => far(a) - far(b))) atlas(era).start();
}
export const meta = {
  id: 'persepolis-site/atlas-near', name: { fa: 'نقش‌برجسته‌های نزدیک، پیش از همه', en: 'The nearest reliefs first' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new Object3D(); }
