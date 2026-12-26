// What a measured run does with the visitor (src/numbers/full.js, pair.js and the short run): waiting, turning, walking, a jump on the site map timed from the tap.
export const wait = (ms) => new Promise((r) => setTimeout(r, ms)), frame = () => new Promise((r) => requestAnimationFrame(r)), now = () => performance.now();
const press = (code, on, key = code) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, key, bubbles: true }));
const far = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

// walking on and looking round, `rate` radians a second; in front of a wall one turns away. Gives the metres walked
export async function turn(x, s, rate, walk = false, { fast = false, up = null } = {}) {
  const t0 = now(); let last = t0, was = x.info().pos, look = t0, way = 0, more = 0;
  try {
    if (walk) press('KeyW', true, 'w'); if (fast) press('ShiftLeft', true, 'Shift');
    while (now() - t0 < s * 1000) {
      await frame(); const t = now(), i = x.info(), k = (t - t0) / 1000, d = Math.min(0.1, (t - last) / 1000), extra = Math.min(Math.abs(more), 2.5 * d) * Math.sign(more); more -= extra; last = t;
      x.look(i.yaw + rate * d + extra, up ?? 0.12 * Math.sin(k));
      if (t - look > 800) { const m = far(i.pos, was); way += m; if (walk && !more && m < 0.25) more = 1.9; was = i.pos; look = t; }
    }
  } finally { if (walk) press('KeyW', false, 'w'); if (fast) press('ShiftLeft', false, 'Shift'); }
  return way + far(x.info().pos, was);
}

// to a place of the site map. open: ms from the tap until one stands there and nothing is veiled; whole: until nothing is left out any more for want of its shader or
// picture (fit.js, holdBack); null where that did not happen in time. reached: false says why in `say`
export async function jump(x, view, go, { most = 45000, rest = 6000 } = {}) {
  const t0 = now(), from = x.info().pos, held = () => view.fit?.hold?.held ?? 0, veiled = () => !!document.querySelector('.xp-veil') || !!x.waiting, o = { open: null, whole: null, reached: false, off: null };
  if (x.goto(go.pos, go.yaw ?? 0, go.pitch ?? 0, { fly: go.fly, level: go.level }) === false) return { ...o, say: 'the scene knows no way there' };
  let was = from, still = t0, clear = t0;
  while (now() - t0 < most) {
    await frame(); const t = now(), p = x.info().pos; if (veiled()) clear = t; if (Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]) > 0.04) { still = t; was = p; }
    const there = far(p, go.pos) < 4 || far(p, from) > 1; if (there && t - still > 120 && t - clear > 0) { o.open = still - t0 > 0 ? Math.max(still, clear) - t0 : t - t0; break; }
    if (!there && t - Math.max(still, clear) > 6000) { o.say = 'one stays where one was'; break; }   // (neither under way nor veiled for so long)
  }
  o.off = +far(x.info().pos, go.pos).toFixed(1); if (o.open == null) return { ...o, say: o.say || `not there after ${Math.round(most / 1000)} s` };
  if (o.off > 25) return { ...o, say: `${Math.round(o.off)} m away from it` };
  o.reached = true; let h = held(), last = now(); const t1 = last;
  while (now() - t1 < rest) { await frame(); const n = held(); if (n !== h) { h = n; last = now(); } else if (now() - last > 700) { o.whole = Math.max(o.open, last - t0); break; } }
  return o;
}
