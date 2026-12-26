// What a worker calls (src/beside.js): only ever imported by name, so that it is a file of its own that knows its address.
import { draw } from './sheets.js';
export const url = import.meta.url, run = draw;
