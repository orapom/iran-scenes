// The short way from the upper hall's north-west corner door to the queen's bedroom (the visitors' walk-through, 4:20-4:56): the twin of the resting room's passage. Its own
// walls are only glimpsed; what is not seen is taken from the southern one.
import { PASN, DOORS_UP } from '../plan.js';
import { make } from './passage.js';

export const meta = {
  id: 'saadabad-palace/white-palace-bedroom-passage', name: { fa: 'راهروی خوابگاه ملکه', en: 'White Palace: passage to the queen\'s bedroom' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 3.2, d: 1.8, h: 4.2 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor'], budget: { tris: 9000 },
};
export const { env, halos, room, steps } = make(PASN, DOORS_UP.queen, DOORS_UP.passageN, 'bedroom-passage', 'N');
export function build() { return room(); }
