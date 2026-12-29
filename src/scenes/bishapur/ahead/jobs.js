// The parts of the opening that are nothing but arithmetic, by name: pictures' pixels, the land's grids, the palace's walls. A worker brings this module in by its own
// address (`url`) and calls run(); it touches neither the page nor the graphics card.
import { STATE } from '../outline.js';
import { landWork } from '../landscape.js';
import { pixels } from '../tex.js';
import { pixels as cityPixels } from '../city-tex.js';
import { pixels as roomPixels } from '../rooms/rubble-tex.js';
import { wallWork } from '../palace/wall-list.js';

export const url = import.meta.url;
const WORK = { ...pixels, ...cityPixels, ...roomPixels };
export const PICTURES = Object.keys(WORK);
export function run(name, whole) {
  STATE.complete = whole; if (WORK[name]) return WORK[name](); const w = name.split('/'); if (w[0] === 'wall') return wallWork(w[2], w[1]);
  const g = landWork[name](); for (;;) { const r = g.next(); if (r.done) return r.value; }
}
