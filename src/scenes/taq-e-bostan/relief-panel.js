// The open relief panel to the right of the iwans: an investiture, a king between two figures, one with rays round the head
// standing on a lotus, a fallen enemy under their feet; it hangs under an overhanging slab of the rock (part of cliff.js).
import { shared } from './context.js';
import { SITE } from './site.js';
import { reliefMesh } from './relief.js';
import panel from './relief/panel.js';
export const meta = {
  id: 'taq-e-bostan/relief-panel', name: { fa: 'سنگ‌نگارهٔ تاج‌ستانی', en: 'Investiture relief' }, kind: 'relief', place: 'taq-e-bostan', made: 'code', generator: 'src/scenes/taq-e-bostan/relief/gen.py',
  size: { w: 5, d: 0.6, h: 4.6 }, sources: ['refs itto-taqe-bostan, itto-taqebostan-kermanshah, kf-1-Taq-Bostan1'], budget: { tris: 20000 },
};
export function build(ctx) { const P = SITE.panel, m = reliefMesh(shared(ctx), panel, { color: 0xd3c0aa, key: 'rp' }); m.position.set(P.x, P.y, P.z); m.userData.solids = [m]; return m; }
