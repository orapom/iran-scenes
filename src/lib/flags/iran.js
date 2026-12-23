// The flag of the Islamic Republic of Iran on a pole, in cloth. The drawing is the official one of src/lib/flag.js and nothing else.
import { flagpole } from '../flags.js';
export const meta = {
  id: 'shared/iran-flag-on-pole', name: { fa: 'پرچم ایران بر میله', en: 'Flag of Iran on its pole' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 2.2, d: 0.6, h: 6.1 }, budget: { tris: 12000, textures: 1 },
  sources: ['src/lib/flag.js (ISIRI 1)', 'ordinary flag cloth, 110 to 160 g/m2'],
};
export function build(ctx) { return flagpole(ctx, { design: 'iran', w: 2.1, pole: { h: 6, finial: 'ball' } }); }
