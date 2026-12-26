// How many points a moving picture has, on phones. While one walks, turns or flies and the graphics card (not the page's own work) cannot keep up, the
// picture is drawn into a part of the canvas and shown as large as ever; a fifth of a second after one stands still it has all its points again.
// The canvas keeps its size, so nothing is made anew and nothing stops. A step that does not make the pictures come sooner is taken back.
const STEPS = [1, 0.85, 0.72], SLOW = 24, STILL = 200, LOOK = 24, NO = 20000;   // ms a picture may take; ms of standing; pictures between two looks; ms before a step that did not help is tried again

export function sizes() {
  const q = typeof location !== 'undefined' ? +new URLSearchParams(location.search).get('scale') : 0, fixed = q >= 0.5 && q < 1 ? q : 0;   // ?scale=0.72: this one whenever one moves, to look at it
  let k = 0, moved = -1e9, last = 0, before = 0, not = 0, fast = 0; const gaps = [], works = [], mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  const p = { x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, d: 0 };
  return {
    get step() { return k; },
    get moves() { return last > 0; },   // does the visitor walk, turn or fly just now?
    // before a picture: the part of the canvas's width and height it is drawn into
    now(camera, dt) {
      const o = camera.position, r = camera.quaternion, t = performance.now(), far = Math.hypot(o.x - p.x, o.y - p.y, o.z - p.z), turn = 1 - Math.abs(r.x * p.a + r.y * p.b + r.z * p.c + r.w * p.d);
      p.x = o.x; p.y = o.y; p.z = o.z; p.a = r.x; p.b = r.y; p.c = r.z; p.d = r.w;
      if (far > 0.3 * dt || turn > (0.03 * dt) ** 2 / 8) moved = t; const on = t - moved < STILL; if (last && on) gaps.push(t - last); last = on ? t : 0;
      return on ? fixed || STEPS[k] : 1;
    },
    // after it: how long the page itself worked on it
    done(work) {
      if (!last || fixed) return; works.push(work); if (gaps.length < LOOK) return; const g = mid(gaps), w = mid(works); gaps.length = works.length = 0;
      if (before) { const was = before; before = 0; if (g > was * 0.93) { k--; not = last + NO; return; } }
      if (g > SLOW && w < g * 0.65) { fast = 0; if (k < STEPS.length - 1 && last > not) { before = g; k++; } } else if (g < 17.5 && k > 0) { if (++fast > 4) { fast = 0; k--; not = last + 5000; } } else fast = 0;
    },
  };
}
