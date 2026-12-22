// Haft-rangi tile panels (Nasir al-Mulk): framed panels of painted glazed tiles, a vase of roses under a cusped head
// in a cobalt frame, 1.1 x 1.65 m each (r23, r32), on the pishtaq faces, spandrels, ghorfeh and ranges (../tex/vase-panel.js)
import { triMat } from './tri.js';
import { vasePanelTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-haft-rangi', name: { fa: 'کاشی هفت‌رنگ', en: 'Haft-rangi tile panels' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r14 r17 r22 r23 r32 r35 r37 r38'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(vasePanelTexture(), 1.1, { key: 'haft', sy: 1.65, roughness: 0.35, sky: ctx.sky ?? 1 }); }
