// A flag over a dome: on a slender mast clamped beside the finial (as at Karbala), or on a plain short staff that stands on the finial itself.
import { flagpole } from '../flags.js';

export const meta = {
  id: 'shared/dome-flag', name: { fa: 'پرچم گنبد', en: 'Flag over a dome' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 2.6, d: 0.8, h: 3.4 }, budget: { tris: 12000 },
  sources: ['places/bayn-al-haramayn/SOURCES.md ho110, ho62 (mast beside the finial, lamp on an arm)', 'places/alaeddin-hossein-shrine/SOURCES.md bl07 (short staff on the finial)'],
};
// at: the mast's foot (on the dome beside the finial, or the finial's tip); mast: { h, arm } arm: metres to the finial for the lamp over it (0: none); or any
// option of flags/pole.js, e.g. { kind: 'steel', finial: 'ball' } for the short staff
export function domeFlag(ctx, { design = 'green', w = 2.4, h, at = [[0, 0, 0]], mast = {}, ...o } = {}) {
  return flagpole(ctx, { design, w, h, at, gap: 0.05, pole: { h: 3.2, kind: 'mast', r: 0.035, top: 0.028, finial: 'knob', base: false, ...mast }, ...o });
}
export function build(ctx) { return domeFlag(ctx, { mast: { arm: 0.5 } }); }
