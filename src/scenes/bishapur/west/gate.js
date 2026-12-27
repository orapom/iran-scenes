// The door to the W of the town (mosque, eight-sided bath, four arches): each is fetched and laid when the eye comes near, with a fine piece of ground in place of the
// land's coarse squares. What feet need is worked out in plan.js and answered by the river bank's floor (bank/gate.js). In 270 only the fire temple stands.
import { Color } from 'three';
import { STATE } from '../outline.js';
import { PLACES, FIRE } from './plan.js';
import { turn } from '../share.js';

const D = new Color(), PATCH = [0, 2, 1];   // (plan.js lists the bath before the fire temple, the pieces of ground the other way round)
export function west(ctx, { scene, real = scene, renderer, onshow }) {
  const whole = ctx.era === 'complete', wait = () => (L.some((q) => q.busy && q.d <= 0) ? new Promise((r) => setTimeout(r)) : turn()), lists = [ctx.mid.geometry.index]; let kit = null, last = null;
  // (the place one stands in does not queue: its fine ground is what the feet are on)
  // (both states can be alive: while this one's parts are made the flag of the land's state is its own, and given back at every rest)
  const hold = () => { let was = STATE.complete; STATE.complete = whole; return { rest: async () => { STATE.complete = was; await wait(); was = STATE.complete; STATE.complete = whole; }, end() { STATE.complete = was; } }; };
  const L = PLACES.map(([at, r], i) => ({ i, at, r, d: 1e9 })).filter((q) => !whole || q.i === 2);
  const paint = () => { if (!last || !kit) return; const [night, bounce] = last; for (const [m, k] of [[kit.core, 0.5], [kit.stone, 0.5], [kit.cut, 0.5]]) m.userData.bounce.value.copy(bounce).multiplyScalar(k * (1 - 0.35 * night)); if (wallLight) wallLight.value.copy(bounce).multiplyScalar(0.55 * (1 - 0.35 * night)); if (flame) flame.visible = night > 0.02; };
  let flame = null, wallLight = null, wood = null, sown = null;
  async function load(q) {
    const m = await import('./index.js'), { rest, end } = hold(); let ground, G; try { kit ||= m.kit(ctx.detail); wallLight = m.BOUNCE; const g = m.patch(PATCH[q.i], ctx.land, whole); for (;;) { const s = g.next(); if (s.done) { ground = s.value; break; } await rest(); } G = await m.make[q.i](kit, whole, rest); } finally { end(); }
    paint(); G.userData.near?.(ctx.camera); try { await renderer.compileAsync(G, ctx.camera, real); } catch {} scene.add(ground, G); m.cut(ctx.mid, lists, PATCH[q.i]); q.G = G; G.userData.onready = onshow; if (whole) { const { flames } = await import('../city/lamplight.js'); flame = flames([[FIRE.A[0], FIRE.floor + 1.46, FIRE.A[1], 0.16]]); scene.add(flame); paint(); } await sow(); q.busy = false; onshow();
  }
  // the trees and the field's shrubs (today): with the first building here, or with the river's bank, whose own shrubs go on where these end
  const sow = () => (whole ? null : (sown ||= (async () => {
    const m = await import('./index.js'), { rest, end } = hold(); let g; try { g = await m.trees(rest); } finally { end(); } ctx.bank.stand(g.userData.posts); try { await renderer.compileAsync(g, ctx.camera, real); } catch {} scene.add(g); wood = g;
  })().catch((e) => { console.error(e); wood = { userData: { near() {} } }; })));
  return {
    get busy() { return (!!sown && !wood) || L.some((q) => q.busy || (q.G?.visible && q.G.userData.busy)); }, get on() { return L.some((q) => q.G && q.d < 95); }, get parts() { return L.map((q) => q.G); },
    update(cam, t, dt) { const p = cam.position; if (!sown && ctx.bank.asked) sow(); for (const q of L) { q.d = Math.hypot(Math.max(0, Math.hypot(p.x - q.at[0], p.z - q.at[1]) - q.r), Math.max(0, p.y - 14)); if (q.d < 230 && !q.asked) { q.asked = q.busy = true; load(q).catch((e) => { q.busy = false; console.error(e); }); } if (q.G) { q.G.visible = q.d < 700; if (q.G.visible) q.G.userData.near?.(cam, t, dt); } } wood?.userData.near(cam); },
    applyColors(col, night, bounce) { last = [night, D.copy(bounce).clone()]; paint(); },
  };
}
