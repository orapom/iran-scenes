// The time from the address to the first picture, split by what it went into (ms). fetch: the page's scripts, until the last is there; script: the page's own work;
// shader: asking for shaders, and waiting for them in the last stage of the loading bar; send: handing pictures and shapes to the card; wait: the rest, where nothing
// is done in the page (a file on the way, workers, reading back from the card). A long task and work that names itself count as work: many small steps in between do
// not, so on a quick device `wait` holds some of the script. `skew`, `before`: the speed test's time and calls, which are not the page's (src/numbers.js).
export function split(M, first, skew, before = {}) {
  const L = window.__ld, g = L?.got; if (!g || !L.tDl) return null; const S = (k) => Math.max(0, (M.sums[k] || 0) - (before[k] || 0)), a = L.tDl, b = a + g.build, end = first + skew;
  const w1 = Math.max(0, M.busy(a, b) - skew), w2 = M.busy(b, end), shader = S('shader') + Math.max(0, end - b - w2), send = S('upload'), script = Math.max(0, w1 + w2 - S('shader') - send - S('read'));
  return { fetch: a, script, shader, send, wait: Math.max(0, first - a - script - shader - send) };
}
