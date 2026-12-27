// The view from high above (owner, 27 Dec 2026: "not only walking or flying close to the ground"): over the middle of the places of the map, up to 40, 150, 400 and 1000 m or the
// scene's own ceiling, at each standing and one full circle; then down to the ground at once and up again, and the wheel turned steadily. Part of the full run, and alone with
// ?numbers=1&full=1&high=1 (opening, going in, this). Limits: 30 pictures a second, no stop over 500 ms, 900 thousand triangles.
import { now, turn, wait } from './moves.js';
export const HEIGHTS = [40, 150, 400, 1000], DOWN = -0.75;
export async function high({ x, view, places, say, during, stat }) {
  const p = places.filter((q) => q.reached !== false && q.go), n = p.length || 1, i0 = x.info(), base = [i0.floor, i0.pos[1] - 1.6, view.explore.camera.position.y - 1.6, 0].find(Number.isFinite), mid = p.length ? [0, 2].map((k) => p.reduce((s, q) => s + q.go.pos[k], 0) / n) : [i0.pos[0], i0.pos[2]];
  const o = [], part = async (at, f) => { const a = now(), b = await during('', f); o.push({ at, ...b, ...stat(a, now()) }); }, up = () => x.info().pos[1] - base;
  // a way up begun before the floor has come may wait for it: until one flies and rises no more
  const risen = async () => { const t0 = now(); let y = -1e9, t = t0; while (now() - t0 < 20000) { await wait(100); const i = x.info(); if (Math.abs(i.pos[1] - y) > 0.3 || !i.fly) { y = i.pos[1]; t = now(); } else if (now() - t > 700 && now() - t0 > 3200) return; } };
  let was = 0, top = 0;
  for (const h of HEIGHTS) {
    say(`از بالا: ${h} متر…`); await part(`to ${h}`, async () => { x.goto([mid[0], base + h, mid[1]], 0, DOWN, { fly: true }); await risen(); }); top = Math.round(up()); o.at(-1).at = `to ${top}`; if (top < was * 1.25) { o.pop(); break; } was = top;
    await part(`at ${top}`, () => wait(2000)); await part(`round at ${top}`, () => turn(x, 6, Math.PI / 3, false, { up: DOWN })); if (top < h * 0.9) break;
  }
  say('از بالا به زمین و برگشت…'); const y = x.info().yaw, near = p.at(0)?.go.pos || [mid[0], null, mid[1]];
  await part('down', async () => { x.goto([near[0], base + 6, near[2]], y, -0.2, { fly: true }); await wait(4500); }); await part('up again', async () => { x.goto([mid[0], base + was, mid[1]], y, DOWN, { fly: true }); await wait(4500); });
  const pad = document.querySelector('.xp-pad'); if (pad) await part('wheel', async () => { for (let k = 0; k < 40; k++) { pad.dispatchEvent(new WheelEvent('wheel', { deltaY: k < 20 ? -110 : 110, bubbles: true, cancelable: true })); await wait(100); } });
  x.setFly(false); await wait(2500); return o;
}
