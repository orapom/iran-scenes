// The door to the bridges: each is fetched and laid when the eye comes near enough to see it, and hidden again far off. What feet need (the way over
// them, what stops one) is worked out in plan.js and answered by the floors of the river bank and the gorge, so nothing here is a solid.
import { Color } from 'three';
import { STATE } from '../outline.js';
import { ANC, GOR, ROADB, TOWER, EGATE } from './plan.js';
import { turn } from '../share.js';

const mid = (B) => B.at((B.s0 + B.s1) / 2, 0), D = new Color();
export function bridges(ctx, { scene, real = scene, renderer, onshow }) {
  const whole = ctx.era === 'complete', pause = turn; let kit = null, last = null, was = false;
  // (both states can be alive: while this one's parts are made the flag of the land's state is its own, and given back at every rest)
  const own = async (f) => { was = STATE.complete; STATE.complete = whole; try { return await f(); } finally { STATE.complete = was; } }, rest = async () => { STATE.complete = was; await pause(); was = STATE.complete; STATE.complete = whole; };
  // the parts: where, from how far fetched, how far seen, who builds it
  const L = [{ at: [ANC.at(14, 0)], fetch: 300, see: 520, make: (m) => (whole ? m.rubbleBridge(ANC, kit) : m.gabriRuin(kit)) }, { at: [whole ? mid(GOR) : [(ROADB.a[0] + ROADB.b[0]) / 2, (ROADB.a[1] + ROADB.b[1]) / 2], ...(whole ? [] : [[700, -200]])], fetch: 330, see: 620, make: (m) => (whole ? m.rubbleBridge(GOR, { ...kit, seed: 113 }) : m.roadBridge(kit)) }];
  L.push({ at: [[600, -450]], fetch: 210, see: 330, make: (m) => m.mouthBank({ whole }, rest) });
  if (!whole) L.push({ at: [TOWER.at, EGATE], fetch: 230, see: 420, make: (m) => m.eastToday(kit) });
  const far = (q, p) => Math.min(...q.at.map(([x, z]) => Math.hypot(p.x - x, p.z - z, Math.max(0, p.y - 12))));
  const paint = () => { if (!last || !kit) return; const [night, bounce] = last; for (const [m, k] of [[kit.core, 0.5], [kit.stone, 0.5], ...L.flatMap((q) => (q.G?.userData.mats || []).map((c) => [c, 0.4]))]) m.userData.bounce.value.copy(bounce).multiplyScalar(k * (1 - 0.35 * night)); };
  async function load(q) { const m = await import('./index.js'); kit ||= m.kit(ctx.detail); await pause(); const G = await own(() => q.make(m)); q.G = G; paint(); G.userData.near?.(ctx.camera); try { await renderer.compileAsync(G, ctx.camera, real); } catch {} scene.add(G); q.busy = false; onshow(); }
  return {
    get busy() { return L.some((q) => q.busy); }, get on() { return L.some((q) => q.G?.parent && q.d < 90); }, get parts() { return L.map((q) => q.G); },
    update(cam) { for (const q of L) { const d = q.d = far(q, cam.position); if (d < q.fetch && !q.asked) { q.asked = q.busy = true; load(q); } if (q.G?.parent) { q.G.visible = d < q.see; if (q.G.visible) q.G.userData.near?.(cam); } } },
    applyColors(col, night, bounce) { last = [night, D.copy(bounce).clone()]; paint(); },
  };
}
