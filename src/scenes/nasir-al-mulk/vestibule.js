// The six-sided vestibule (hashti) of the Nasir al-Mulk Mosque and its arch toward the entrance bay (r32; plan p02): seen from the bay a big pointed arch
// framed by a band of mosaic brick (./tex/knot-mosaic.js); in it, set back a hand's depth, a tympanum of rose and gold scrolls on blue with the
// basmala over a flat segmental arch (NOTES.md#inscriptions); through that the vestibule: buff brick walls with blind arches over stone
// seats, a chequered band of glazed brick under the vault, a timber lintel over the street door.
import { Group } from 'three';
import { bayGeo, box, Parts, frameMatrix } from './arch.js';
import { Y0 } from './front.js';
import { bandFace, courses } from './ribbon.js';
import * as bayVault from './bay-vault.js';
import * as panel from './panel.js';
import * as panelMat from './mat/panel.js';
import * as brickIn from './mat/brick-in.js';
import * as stone from './mat/stone.js';
import * as paving from './mat/paving.js';
import * as checker from './mat/checker.js';
import { woodDoorMat } from './door.js';
import { knotTex, KNOT } from './tex/knot-mosaic.js';
import { tympanum } from './tex/portal-panels.js';
import { setWords } from './tex/facade.js';
import { DOOR } from './portal.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/vestibule', name: { fa: 'هشتی', en: 'Vestibule' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 4, d: 4.6, h: 5 }, sources: ['SOURCES.md r32 p02', 'NOTES.md#entrance'], budget: { tris: 7000, textures: '2 canvases' },
};
export const OUTER = { w: 2.2, spring: 1.9, crown: 3.12 }, INNER = { w: 1.7, spring: 1.82, crown: 2.14, seg: true };

export function build(ctx = {}) {
  const E = SITE.ENTRY, P = new Parts(), g = new Group(), F = Y0 + 0.02, H = SITE.RANGE_H, mI = brickIn.build(), mS = stone.build(), [hx, hz] = E.hashti, zb = E.z1;
  // ---- the wall between the bay and the vestibule, seen from the bay (-z): its own frame u = x, v = z
  const o = { u: hx, ...OUTER }, i = { u: hx, ...INNER }, set = 0.14, thick = 0.72;
  P.add(mI, bayGeo(E.x0, E.x1, F, H, set, o, 18).translate(0, 0, zb), bayGeo(hx - 1.3, hx + 1.3, F, 3.5, thick - set, i, 14).translate(0, 0, zb + set));
  P.add(panelMat.build({}, 'knot', knotTex, { sky: 0.75 }), bandFace(o, 0.1, KNOT.w - 0.02, zb - 0.012, F, KNOT.h, 24)); P.add(mI, bandFace(o, 0, 0.1, zb - 0.03, F, 1, 24));
  courses(P, o, zb - 0.03, zb + set, F); courses(P, i, zb + set, zb + thick, F);
  const h = OUTER.crown - INNER.spring + 0.02; panel.picture(P, 'vestibule-tympanum', () => tympanum(2.2, h, INNER, OUTER, (c, W, h2) => setWords(c, 'vestibule', W, h2)), bayGeo(hx - 1.1, hx + 1.1, INNER.spring, INNER.spring + h, 0.02, i, 14).translate(0, 0, zb + set - 0.022), hx + 1.1, -2.2, INNER.spring, h, { sky: 0.8 });
  // ---- the six walls; two are open: toward the bay (k = 0) and toward the portal (k = 4)
  const ap = E.R * Math.cos(Math.PI / 6), side = E.R;
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 3, n = [Math.cos(a), Math.sin(a)], M = frameMatrix(hx + n[0] * ap, hz + n[1] * ap, n), put = (geo) => geo.applyMatrix4(M), w = side / 2 + 0.06;
    if (k === 0) P.add(mI, put(bayGeo(-w, w, F, 3.5, 0.1, { u: 0, ...INNER }, 14)));
    else if (k === 4) { const d = DOOR.w / 2 + 0.05; for (const s of [-1, 1]) P.add(mI, put(box(w - d, H - F, 0.12, s * (w + d) / 2, F, 0.06))); P.add(mI, put(box(2 * d, H - DOOR.h - 0.3, 0.12, 0, DOOR.h + 0.3, 0.06))); P.add(woodDoorMat(), put(box(2 * d + 0.3, 0.3, 0.2, 0, DOOR.h, 0.02))); }
    else {
      const q = { u: 0, w: 1.2, spring: 1.6, crown: 2.25 }; P.add(mI, put(bayGeo(-w, w, F, H, 0.36, q, 14)), put(box(1.3, 2.9, 0.12, 0, F, 0.42))); P.add(mS, put(box(1.2, 0.5, 0.36, 0, F, 0.19)), ...[-1, 1].map((s) => put(box(w - 0.6, 0.95, 0.04, s * (w + 0.6) / 2, F, -0.015))));
      const c = new Parts(); courses(c, q, 0, 0.36, F); for (const [m, l] of c.g) P.add(m, ...l.map(put));
    }
    P.add(checker.build(), put(box(side + 0.02, 0.3, 0.05, 0, 2.62, -0.02))); P.add(mI, put(box(side + 0.06, 0.07, 0.09, 0, 2.92, -0.02)), put(box(side + 0.06, 0.05, 0.07, 0, 2.57, -0.02)));
  }
  P.add(paving.build(), box(4.6, 0.2, 4.4, hx, F - 0.21, hz));
  g.add(P.build('vestibule'), bayVault.build(ctx, { at: [[hx, hz]], su: 4.1, sv: 4.1, spring: 2.95, crown: 4.75 })); g.name = 'vestibule'; return g;
}
