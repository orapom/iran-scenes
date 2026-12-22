// What cannot be seen from where one stands is not drawn. The opening view, the square, the court and every room is a cell;
// for each, `unseen.js` lists the meshes that left no pixel in any picture taken all round from a grid of eyes in it
// (make-unseen.mjs beside this file finds them, by the graphics chip's own occlusion queries). Out of all cells (flying, on the
// roofs) everything is drawn. People and birds move, so they are never listed.
import { CELLS, NAMES } from './unseen.js';

export const SKIP = ['visitors', 'pigeons', 'pilgrims'];
const SHOWN = /^inner-dome\//;   // the list has the inner dome as unseen from the tomb chamber, right below it: never skip it
// every mesh of the parts, by a name that is the same each time: part/group/material, and a number where that repeats
export function named(P) {
  const L = new Map(), n = {};
  for (const [id, part] of Object.entries(P)) if (!SKIP.includes(id)) part.traverse((o) => { if (!o.isMesh && !o.isSprite && !o.isLine && !o.isPoints) return; const k = `${id}/${o.parent === part ? '' : o.parent.name}/${o.material.name || o.material.type}`; n[k] = (n[k] || 0) + 1; L.set(n[k] > 1 ? `${k}#${n[k]}` : k, o); });
  return L;
}
export function culler(P) {
  let lists = null, now = null; const off = [];
  const all = () => { for (const o of off) o.visible = true; off.length = 0; now = null; };
  return {
    all,
    ready() { const L = named(P); lists = CELLS.map(({ box, hide }) => ({ box, hide: hide.filter((i) => !SHOWN.test(NAMES[i])).map((i) => L.get(NAMES[i])).filter(Boolean) })); },
    // after the parts' own rules: `whole`, this frame draws the shadow map, which needs all of them
    see(e, whole) {
      if (!lists) return; const c = whole ? null : lists.find(({ box: b }) => e.x >= b[0] && e.x <= b[1] && e.y >= b[2] && e.y <= b[3] && e.z >= b[4] && e.z <= b[5]) || null;
      if (c === now && c) { for (const o of off) o.visible = false; return; }
      all(); now = c; if (c) for (const o of c.hide) if (o.visible) { o.visible = false; off.push(o); }
    },
  };
}
