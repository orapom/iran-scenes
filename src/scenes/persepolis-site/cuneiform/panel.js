// A whole text in its field, for every panel of the site: the signs go up through the shared inscription() (src/lib/script/README.md, "Light"), laid over the palace's own stone; today worn.js adds what the
// weather and men have made of it. Chosen after a comparison with a way of our own, 24 Dec 2026 (NOTES.md, "Two ways of cutting").
//   at = { O, T, N }: the field's upper left corner, the way the lines run, the way it looks; light(m): the palace's lamps and shadows on a bare material (the Tachara's unless given); cracks, flakes: ribbons [[x, y, half breadth], ...] in the text's units;
//   lost: signs 'line,number' (from 0) not to be seen today; grey, ochre, dark: how strong the worn skin, the water's ochre and the old dark polish between the cuts are on this stone, 0..1; from: metres from which it is cut; bright: the wall's own stone beside the Tachara's; fresh: how light the cuts are as built (worn.js); shadow: takes the site's own shadow map too (the Tachara has one of its own in its light)
// Nothing is made before somebody comes within `from` metres and AHEAD more; farther off a page of signs is less than a shimmer, and the wall stands plain.
import { LOD, Group, MeshBasicMaterial, Vector3 } from 'three';
import { inscription } from '../../../lib/script/inscription.js';
import { packText } from './pack.js';
import { wornStone, breakMap } from './worn.js';
import { taLight } from '../tachara-stone.js';

const eye = new Vector3(), at0 = new Vector3(), AHEAD = 35;   // metres: a second or so of the fastest flight
let CTX = {}; export const textCtx = (ctx) => { CTX = ctx; };   // the page's renderer, which the shared writing asks for
export function textPanel(name, text, { O, T, N }, { complete, light = (m) => taLight(m, { roof: complete }), cracks = [], flakes = [], lost = text.lost ? text.lost.split(' ') : null, grey = 0.7, ochre = 0.4, dark = 0.78, from = 45, out = 0, bright = 1, shadow = false, fresh }) {
  const ctx = CTX, lod = new LOD(), g = new Group(), d = out + 0.0012, lines = !!text.words; lod.name = name; g.name = name + '-text'; let made = false;
  lod.position.set(O[0] + T[0] * text.w / 2 + N[0] * d, O[1] - text.h / 2, O[2] + T[2] * text.w / 2 + N[2] * d); lod.rotation.y = Math.atan2(N[0], N[2]); lod.addLevel(g, 0); lod.addLevel(new Group(), from);
  const make = (camera = ctx.camera) => {
    made = true; if (!ctx.renderer) return; const L = !complete && lost ? new Set(lost) : null, material = wornStone(light, complete ? null : { grey, ochre, dark, bright, deep: lines ? 0.42 : 1, breaks: breakMap(text, cracks, flakes) }, fresh);
    const m = inscription(ctx, { from: () => packText(text, { skip: L && ((l, i) => L.has(l + ',' + i)) }), id: 'text', width: text.w, height: text.h, look: 'carved', shade: lines ? 0.5 : 0.85, material, near: 1e4, ...(lines ? { depth: 0.0026, bevel: 0.0017 } : { depth: 0.0085, bevel: 0.0066 }) });
    m.name = name + '-signs'; const wait = m.children[0]; wait.material = new MeshBasicMaterial({ colorWrite: false, depthWrite: false }); wait.userData.noCollide = true;   // until the text is there the wall stands plain
    m.addEventListener('childadded', (e) => { e.child.renderOrder = 1; e.child.userData.noCollide = true; e.child.receiveShadow = shadow; }); g.add(m); wait.onBeforeRender(ctx.renderer, ctx.scene, camera);   // fetched at once
  };
  lod.update = function (camera) { LOD.prototype.update.call(this, camera); if (!made && eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(at0.setFromMatrixPosition(this.matrixWorld)) < from + AHEAD) make(camera); };
  lod.userData.make = () => made || make(); return lod;
}
export const open = (p) => Object.assign(p, { open: true });   // a crack without mortar: dark only
// a long crack as the photographs of the Gate show it: a ragged pale filling that swells and gives out, and in it a thin dark line that wanders from edge to edge -> cracks for textPanel
export function seam(p, seed = 1) {
  const rnd = (k) => { const v = Math.sin(k * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); }, fill = [], slit = []; let n = 0;
  for (let k = 0; k + 1 < p.length; k++) { const [ax, ay, aw] = p[k], [bx, by, bw] = p[k + 1], l = Math.hypot(bx - ax, by - ay) || 1, m = Math.max(1, Math.round(l / 45)), nx = -(by - ay) / l, ny = (bx - ax) / l;
    for (let i = k ? 1 : 0; i <= m; i++) { const t = i / m, w = aw + (bw - aw) * t, r = rnd(++n), q = i % m ? (rnd(n + 500) - 0.5) * Math.min(26, 6 + w * 0.6) : 0, x = ax + (bx - ax) * t + nx * q, y = ay + (by - ay) * t + ny * q, o = (rnd(n + 900) - 0.4) * w * 0.5;
      fill.push([x, y, w * (0.08 + 0.55 * r * r)]); slit.push([x + nx * o, y + ny * o, Math.min(4.5, 0.6 + w * 0.2 * rnd(n + 1300))]); } }
  return [fill, open(slit)];
}
