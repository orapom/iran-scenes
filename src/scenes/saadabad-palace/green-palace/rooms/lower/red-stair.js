// The red stair as a part of its own (made in stairs.js, which holds what both lower stairs share).
import { whole } from '../../../slices.js';
import { redSteps } from './stairs.js';
export const meta = {
  id: 'saadabad-palace/green-palace-red-stair', name: { fa: 'پلکان قرمز زیرزمین کاخ سبز', en: 'Green Palace: red stair' }, kind: 'building-part', place: 'saadabad-palace', made: 'code',
  size: { w: 4.9, d: 3.3, h: 3.3 }, sources: ['places/saadabad-palace/NOTES.md#green-palace-lower-floor'], budget: { tris: 20000 },
};
export { redSteps as steps, redHalos as halos } from './stairs.js';
export function build() { return whole(redSteps()); }
