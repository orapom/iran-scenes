// What of Shahr-e Sukhteh is only arithmetic and drawing and can be done beside the page (no three.js in here).
import { plaster, strokes, soil, gravel, cracks, clouds } from './land/sheets.js';
import { makeField } from './dig/field.js';
import { AREAS } from './plan/index.js';
const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
// a dig, and what working it out has written on its plans' stairs
const field = (i, era) => ({ f: run(makeField(AREAS[i], era)), stairs: AREAS[i].plans.map((P) => P.stairs.map((s) => [s.y0, s.n])) });
export const make = (name, ...args) => ({ plaster, strokes, soil, gravel, cracks, clouds, field })[name](...args);
export const takeField = (i, r) => { AREAS[i].plans.forEach((P, a) => P.stairs.forEach((s, b) => { [s.y0, s.n] = r.stairs[a][b]; })); return r.f; };
