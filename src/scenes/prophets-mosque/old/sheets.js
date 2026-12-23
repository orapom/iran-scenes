// The painted sheets of the old hall, made one after the other when a visitor comes near (inside.js); this file and the pattern library behind it are loaded only then.
import { domeSheet, bloomSheet } from './paint-dome.js';
import { wallSheet } from './paint-wall.js';
import { marbleSheet } from './paint-marble.js';
import { frontSheet } from './paint-front.js';
import { screenSheet, boardSheet } from './paint-screen.js';
import { carpetSheet } from './paint-carpet.js';
import { reliefSheet } from './paint-relief.js';
import { floorMap, hallEnv, enamelSheet } from './light-map.js';
import { hang, oldSurface } from './surface.js';
export const meta = {
  id: 'prophets-mosque/old-sheets', name: { fa: 'نقش‌های تالار کهن', en: 'Painted sheets of the old hall' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 0, d: 0, h: 0 },
  sources: ['places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 2 },
};
const whole = (f) => function* () { return f(); };
// what shows first comes first
const MAKERS = [['env', whole(hallEnv)], ['floor', floorMap], ['carpet', carpetSheet], ['dome', domeSheet], ['bloom', whole(bloomSheet)], ['marble', whole(marbleSheet)], ['relief', reliefSheet], ['enamel', whole(enamelSheet)], ['screen', whole(screenSheet)], ['board', whole(boardSheet)], ['front', frontSheet], ['wall', wallSheet]];
// for medina/slices.js: [what to make, what to do with it]; ready(texture) may send it to the graphics card at once
export const jobs = (m, ready = () => {}) => MAKERS.map(([n, make]) => [make, (t) => { ready(t); hang(m, n, t); }]);
export function all(m) { for (const [make, use] of jobs(m)) { const it = make(); let r; do r = it.next(); while (!r.done); use(r.value); } return m; }
// alone
export function build(ctx) { void ctx; return all(oldSurface(partU())); }
import { partU } from '../surface.js';
