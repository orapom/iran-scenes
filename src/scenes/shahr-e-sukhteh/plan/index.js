// All traced buildings, and how they are grouped into dug areas (each area is one fine height field: dig/field.js).
import { PLAN as b1 } from './building-1.js';
import { LEVELS, NEAR, TORN, EYE } from './building-1-near.js';
import { height as land } from '../land/height.js';
import { PLAN as b20 } from './building-20.js';
import { PLAN as a26 } from './area-26.js';
import { PLAN as burnt } from './burnt-building.js';
import { PLAN as found } from './house-foundations.js';
import { PLAN as pit } from './house-pit.js';
import { PLAN as stairs } from './house-stairs.js';
import { PLAN as xh } from './house-xh-xc.js';
import { PLAN as north } from './north-rooms.js';
import { PLAN as b33 } from './building-33.js';
import { PLAN as w28 } from './workshop-28.js';
import { PLAN as s20 } from './house-south-of-20.js';
import { PLAN as ridge } from './west-ridge.js';
import { PLAN as digs } from './path-digs.js';
import { PLAN as t5 } from './trench-5.js';
import { PLAN as strip } from './south-trench.js';
import { PLAN as cut } from './west-cut.js';
import { PLAN as cem } from './cemetery.js';
// Area 26: from photo c2019-09: its blocks stand some 0.8 m over a lane that runs out level into the ground
Object.assign(a26, { top: 0.58, depth: 0.16, torn: [[[424, -262], [431, -262], [430, -256], [425, -255]]] });
b20.hearthSize = 1.14;   // the largest of the site (report vol. 3, p. 117)
// the Burnt Building: black, torn earth between the stumps (photo c2016-01)
burnt.melt = 1; pit.melt = found.melt = stairs.melt = xh.melt = north.melt = 0.5;   // stumps worn round and uneven under their coat (photos c2016-01, -37)
burnt.torn = [[[556, 74], [566, 76], [568, 82], [560, 84], [554, 80]], [[560, 58], [566, 57], [566, 62], [561, 63]], [[570, 56], [576, 57], [575, 62], [570, 61]], [[583, 66], [590, 68], [588, 75], [582, 73]], [[568, 73], [574, 74], [573, 78], [568, 78]]];
export const PLANS = { b1, b20, a26, burnt, found, pit, stairs, xh, north, b33, w28, s20, ridge, digs, t5, strip, cut, cem };
export const AREAS = [
  { id: 'monumental', cell: 0.125, plans: [b1] },
  { id: 'residential', cell: 0.14, plans: [north, pit, found, stairs, xh] },
  { id: 'burnt', cell: 0.125, plans: [burnt] },
  { id: 'lane', cell: 0.125, plans: [a26] },
  { id: 'building-20', cell: 0.125, plans: [b20] },
  { id: 'building-33', cell: 0.125, plans: [b33] },
  { id: 'workshop-28', cell: 0.125, plans: [w28] },
  { id: 'south-of-20', cell: 0.125, plans: [s20] },
  { id: 'west-ridge', cell: 0.125, plans: [ridge] },
  { id: 'path-digs', cell: 0.125, plans: [digs] },
  { id: 'trench-5', cell: 0.14, plans: [t5] },
  { id: 'south-trench', cell: 0.14, plans: [strip] },
  { id: 'west-cut', cell: 0.25, plans: [cut] },
  { id: 'cemetery', cell: 0.2, plans: [cem] },
];
// the set view: photo c2016-11, solved from fifteen points (PLAN.md, "Viewpoint"); its eye is the datum of Building 1's heights
export const VIEW = { ...EYE, y: land(EYE.x, EYE.z, 9) + 1.72 };
Object.assign(b1, { levels: { ...LEVELS, y0: VIEW.y }, near: { ...NEAR, walls: [...NEAR.walls] }, torn: TORN, more: [[[247, -457.5], [274, -460], [277, -452], [272, -443], [261, -440.5], [250, -443], [246, -450]]] });   // (`more`: trodden ground round the dig, no trench edge there today)
