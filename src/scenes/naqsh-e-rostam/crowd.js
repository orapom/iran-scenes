// The people: today's visitors along the walk, at the Ka'ba's pit and on the terrace; in 400 BC men in long robes at
// the tower and the gate. Figures from the shared people library.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { rng } from '../../tex.js';
import { at } from './path.js';

export const meta = {
  id: 'naqsh-e-rostam/crowd', name: { fa: 'بازدیدکنندگان', en: 'Visitors' }, kind: 'person', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 0.6, d: 0.5, h: 1.75 }, sources: ['NOTES.md#fittings'], budget: { tris: 60000 },
};
const OLD = {   // robes of undyed wool, madder, ochre and blue
  skin: ['#d6a786', '#c08b69', '#b07a5a', '#9c6a4c'], hair: ['#15110e', '#1c1511', '#241a13'], grey: ['#8d8882'],
  mix: { thobe: 1 }, poses: { walk: 0.35, stand: 0.65 }, groups: { pair: 0.1 },
  colors: { thobe: { top: ['#d9cbb0', '#a4553c', '#b98d55', '#5f6f86', '#8a6a4b', '#cdbb98'], acc2: ['#cbbd9f', '#8d7656', '#b9a581'], shoe: ['#4a3626', '#5c4532'] } },
};
export function crowd(era, groundY, camera, STILL) {
  const today = era === 'today', r = rng(today ? 9401 : 9402), pts = [];
  const spots = today
    ? [[-44, 19, 3], [-4, 19, 3], [25, 18, 6], [31, 14, 2], [47, 18, 4], [70, 24, 2], [104, 18, 3], [146, 18, 2], [-200, 16, 2]].map(([s, d, n]) => { const p = at(s, d); return [p.x, p.z, n, p.r + Math.PI]; })
      .concat([[-46, 62, 4, Math.PI], [-31.5, 48, 2, -1.57], [10, 60, 2, 0], [-20, 40, 2, 2], [60, 70, 2, 1], [-3, 99, 2, 0], [27, 96, 2, 3], [38, 130, 1, 0]])
    : [[-46, 66, 4, Math.PI], [-38, 30, 3, 3], [0, 22, 3, Math.PI], [40, 34, 2, 2.6], [-78, 50, 2, 1], [-46, 100, 3, 0], [-4, 108, 4, 1], [24, 106, 3, 0]];
  for (const [cx, cz, n, rot] of spots) for (let i = 0; i < n; i++) { const x = cx + (r() - 0.5) * (2 + n), z = cz + (r() - 0.5) * 2.4; pts.push({ x, z, y: groundY(x, z), rot: rot + (r() - 0.5) * 1.6 }); }
  return makePeople({ points: pts, palette: today ? 'city' : OLD, poses: today ? { stand: 0.62, phone: 0.14, walk: 0.24 } : undefined, seed: today ? 41 : 42, ground: groundY, camera, move: false, still: STILL, lod: { near: 14, far: 45 } });
}
export const build = () => { const g = new Group(); g.add(crowd('today', () => 0).group); return g; };
