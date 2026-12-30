// The one message of a visit: what may stand in it, and nothing else. The page fills it in (../visits.js), the receiver takes only what passes here (cloudflare/worker.js), tools/visits.mjs reads it.
// Figures of the visit, not of the visitor: no name, no address, no mark that is the same at the next visit.
export const MOST = 4096;   // bytes
const int = (most) => (v) => Number.isInteger(v) && v >= 0 && v <= most, none = (f) => (v) => v === null || f(v), row = (...f) => (v) => Array.isArray(v) && v.length === f.length && v.every((x, i) => f[i](x)), one = (...a) => (v) => a.includes(v), like = (re) => (v) => typeof v === 'string' && re.test(v);
const ms = int(3600000), many = int(9999), metre = (v) => Number.isInteger(v) && Math.abs(v) <= 50000 && v % 5 === 0;
export const FORM = {
  v: one(1),                                                             // this form
  b: like(/^[0-9a-f]{8}\+?$/),                                           // the version of the site (its commit)
  p: like(/^[a-z0-9-]{1,40}$/),                                          // the scene
  e: like(/^[a-z0-9-]{0,24}$/),                                          // its state
  k: one('phone', 'computer'),
  a: one('', 'state', 'lost'),                                           // opened anew by the page itself: another state on a phone, or a graphics card that had let go
  o: row(none(ms), none(ms), none(ms), none(ms)),                        // the opening: scripts there, scene made, shaders and first picture; all of it from the address on (ms; null: left before)
  f: none(row(int(60), int(1000), ms, ms, int(100))),                    // the first minute: seconds measured, pictures a second, the slowest twentieth (ms), the longest stop (ms), % of the time in pictures over 50 ms
  w: none(row(one('view', 'walk', 'fly'), metre, metre, int(60))),       // where in the scene the longest stop was: the set view, on foot or in the air, metres of the scene (to 5), which second
  j: row(many, ms, ms),                                                  // jumps on the map: how many, the middle one, the longest (ms)
  c: row(many, ms),                                                      // changes of state: how many, the longest (ms)
  n: int(4e6),                                                           // KB that came over the line
  l: many,                                                               // times the graphics card let go
  x: many,                                                               // errors, and where the first one was: a file of ours, line and column, never its words
  y: like(/^([A-Za-z]{1,30} [\w.-]{1,80}\.js:\d{1,7}:\d{1,7})?$/),
  g: like(/^[\w .,()+\-/®™:@#]{0,100}$/),                                // the graphics card as the browser names it
  h: int(1024),                                                          // cores
  m: none((v) => typeof v === 'number' && v > 0 && v <= 1024),           // memory class (GB), where the browser says
  s: like(/^\d{2,5}x\d{2,5}@\d(\.\d)?$/),                                // screen, to ten points, and its ratio
  t: like(/^[a-z0-9-]{0,12}(\/[a-z]{1,12})?$/),                          // kind of line: 4g, 4g/cellular
};
export const fits = (m) => !!m && typeof m === 'object' && !Array.isArray(m) && Object.keys(m).length === Object.keys(FORM).length && Object.entries(FORM).every(([k, f]) => k in m && f(m[k]));
// how it lies in the store: twenty words and twenty numbers at most (-1: not there)
const N = (v) => (v == null ? -1 : v);
export const WORDS = ['version', 'scene', 'site', 'kind', 'state', 'again', 'card', 'screen', 'line', 'stopWhere', 'error'];
export const NUMBERS = ['form', 'scripts', 'build', 'first', 'opening', 'seconds', 'fps', 'p95', 'stop', 'over50', 'jumps', 'jump', 'jumpMost', 'changes', 'change', 'kb', 'lost', 'errors', 'cores', 'memory'];
export const lie = (m, site) => ({ indexes: [m.p], blobs: [m.b, m.p, site, m.k, m.e, m.a, m.g, m.s, m.t, m.w ? m.w.join(' ') : '', m.y], doubles: [m.v, ...m.o.map(N), ...(m.f || [null, null, null, null, null]).map(N), ...m.j, ...m.c, m.n, m.l, m.x, m.h, N(m.m)] });
