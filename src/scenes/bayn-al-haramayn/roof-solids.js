// For explore mode only, never drawn: sheets just over the domes and minarets and discs through the roof domes and tents, so that a visitor who
// lands there is set down beside them on the flat roof, and nobody stands on a dome or walks through one.
import { CylinderGeometry, LatheGeometry, Vector2 } from 'three';
import { profile } from './dome.js';
import { places } from './roof.js';
import { ABBAS, ABBAS_DOME, ABBAS_MINARET, HUSAYN, HUSAYN_DOME, HUSAYN_MINARET } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/roof-solids', name: { fa: 'مانع‌های بام', en: 'Roof obstacles for walking' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', sources: ['plan.js'], budget: { tris: 0 } };

const UP = 1.2, disc = (x, z, r, y) => new CylinderGeometry(r, r, 0.1, 20).translate(x, y + UP, z);
export function roofSolids(name) {
  const H = name === 'husayn', S = H ? HUSAYN : ABBAS, D = H ? HUSAYN_DOME : ABBAS_DOME, T = H ? HUSAYN_MINARET : ABBAS_MINARET, out = [];
  out.push(new LatheGeometry([...profile(D)].map((p) => new Vector2(p.x, p.y + UP)), 40).translate(D.c[0], 0, D.c[1]));
  for (const m of S.minarets) { const l = [[T.eaveR + 0.2, T.eave], [T.capR, T.eave], [T.capR, T.neck], [T.capR * 0.8, T.neck + (T.top - T.neck) * 0.6], [0.3, T.top], [0.01, T.top + 1]]; out.push(new LatheGeometry(l.map(([r, y]) => new Vector2(r, y + UP)), 24).translate(m.c[0], 0, m.c[1])); }
  if (H) for (const d of HUSAYN.domes.filter((q) => q.colour === 'white')) { const l = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; l.push(new Vector2(Math.max(0.01, Math.cos(a) * d.r), d.y0 + Math.sin(a) * (d.top - d.y0) + UP)); } out.push(new LatheGeometry(l, 24).translate(d.c[0], 0, d.c[1])); }
  else for (const [x, z, r] of places()) out.push(disc(x, z, r, ABBAS.court.roofH));
  return out;
}
