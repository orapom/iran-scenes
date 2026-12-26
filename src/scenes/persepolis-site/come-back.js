// On a phone the change of state opens the page anew with the visitor in the same place (src/pages/scene.js, reopen()). The rest of the place then has to be
// there before the page is shown: made afterwards it takes longer than the page waits, and the visitor stood at the set view, 109 m off, until it was done
// (26 Dec 2026). So the page that goes notes where the visitor stood, and the one that comes builds everything first when that is not on the plaza.
import { Vector3 } from 'three';
import { toTerrace } from './frame.js';
const KEY = 'persepolis-site.stood', v = new Vector3();
export const onPlaza = (x, y, z) => { const p = toTerrace(x, y, z, v); return p.x < 4 && Math.abs(p.z) < 60; };   // (what the first part of an early build holds; slices.js, FIRST)
export function noteWhere(era, cam) {   // returns what takes the listener off
  const f = () => { const c = cam(); try { if (c?.userData.visitor) sessionStorage.setItem(KEY, JSON.stringify({ era, t: Date.now(), p: c.position.toArray() })); else sessionStorage.removeItem(KEY); } catch { /* no storage: it flies there when all is made */ } };
  addEventListener('pagehide', f); return () => removeEventListener('pagehide', f);
}
export function cameFromAfar(era) {
  try { const n = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); return !!n && n.era !== era && Date.now() - n.t < 120000 && !onPlaza(...n.p); } catch { return false; }
}
