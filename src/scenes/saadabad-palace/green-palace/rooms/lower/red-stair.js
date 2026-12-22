// The red stair as a part of its own (made in stairs.js, which holds what both lower stairs share).
import { whole } from '../../../slices.js';
import { redSteps, metaRed } from './stairs.js';
export const meta = metaRed;
export { redSteps as steps, redHalos as halos } from './stairs.js';
export function build() { return whole(redSteps()); }
