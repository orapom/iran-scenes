// The meshes that throw the palaces' own sun shadows (sun-picture.js: one list a place).
// Two views of the site can be alive at once: the era shown, and the other one being made beside it or asleep. So a mesh is
// drawn only for the scene it stands in, and forgotten when that scene is gone (forget(), below).
export const stood = { n: 0, making: false };   // n: goes up when things made later are hung in (units.js): the pictures of the sun count theirs again
export function castersOf(all, scene) {
  const mine = [], now = performance.now();
  for (const m of all) {
    let p = m; while (p.parent) p = p.parent;
    if (p === scene) mine.push(m);
    else if (p.isScene ? p.userData.gone : !stood.making && now - (m.userData.castAt || 0) > 60000) all.delete(m);   // (never put into a scene: a view given up half made)
  }
  return mine;
}
const LISTS = new Set(), GONE = new Set();
export const onForget = (f) => GONE.add(f);   // f(scene): what else was kept of it goes too
export const addCaster = (all, m) => { m.userData.castAt = performance.now(); LISTS.add(all); all.add(m); };
// a view is taken down: nothing of its scene is kept (build() returns this as `gone`)
export const forget = (scene) => { scene.userData.gone = true; for (const l of LISTS) castersOf(l, null); for (const f of GONE) f(scene); };
