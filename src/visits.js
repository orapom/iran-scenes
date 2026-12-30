// Figures of an ordinary visit (owner, 31 Dec 2026), so that we learn from real devices how the scenes run: one small message when the page is left, src/visits/form.js says all that is in it.
// Nothing at all happens while there is no receiver (visits/address.js), when the browser asks not to be followed, when the switch is off (visits/may.js), in an embedded scene (no room to
// say it there), in a measured run and when a tool drives. It only counts: WebGL is not touched (numbers/meter.js wraps it, for the measured runs), one small callback a picture for a minute.
//   const V = visit(id, { era, again });  V?.shown(view)  after the first picture;  V?.changed(ms, era)  after a change of state;  V?.now(view)  another view is shown
import { isPhone } from './fit.js';
import { BUILD } from './numbers/build.js';
import { at, lay, pace, up } from './numbers/pace.js';
import { may, RECEIVER } from './visits/may.js';
import { fits, MOST } from './visits/form.js';

const MINUTE = 60000, R = (x, most = 3600000) => Math.min(most, Math.max(0, Math.round(x || 0))), five = (x) => Math.max(-50000, Math.min(50000, Math.round((x || 0) / 5) * 5)) || 0;
export function visit(id, { era = '', again = null } = {}) {
  const q = new URLSearchParams(location.search); if (!BUILD || !may() || q.get('embed') === '1' || q.get('numbers') === '1' || q.get('debug') === '1' || (navigator.webdriver && q.get('visits') !== '1')) return null;
  const frames = [], jumps = [], changes = again?.why === 'state' ? [null] : []; let view = null, first = null, since = 0, end = false, now = null, stop = 0, where = null, bytes = 0, lost = 0, errors = 0, err = '', card = '', sent = false;
  const pageBytes = () => (performance.getEntriesByType('navigation')[0]?.transferSize || 0) + bytes;
  let net = null; const count = (l) => { for (const e of l) bytes += e.transferSize || 0; }; try { net = new PerformanceObserver((l) => count(l.getEntries())); net.observe({ type: 'resource', buffered: true }); } catch { /* no such thing here */ }
  addEventListener('webglcontextlost', (e) => { if (e.target === view?.canvas) lost++; }, true);
  // where an error was: a script of ours, line and column; its words stay here (they may hold an address)
  const wrong = (e, file, line, col) => { const m = /assets\/(?:chunks\/)?([\w.-]+\.js)$/.exec(String(file || '').split('?')[0]); if (!m) return; errors++; err ||= `${/^[A-Za-z]{1,30}$/.test(e?.name) ? e.name : 'Error'} ${m[1]}:${line || 0}:${col || 0}`; };
  addEventListener('error', (e) => { if (e.filename) wrong(e.error, e.filename, e.lineno, e.colno); }); addEventListener('unhandledrejection', (e) => { const m = /(https?:[^\s()]+?\.js[^\s():]*):(\d+):(\d+)/.exec(e.reason?.stack || ''); if (m) wrong(e.reason, m[1], m[2], m[3]); });

  // the pictures of the first minute, from the first one on
  const place = () => { const x = view?.explore; if (x?.state !== 'on') return ['view', 0, 0]; const p = x.camera.position; return [x.fly ? 'fly' : 'walk', five(p.x), five(p.z)]; };
  const drawn = () => view?.renderer?.info.render.frame || 0;
  function tick(t) {
    if (end || sent) return; if (now && !document.hidden) {
      const n = drawn(); lay(frames, [now.t, t - now.t, 0, now.view === view ? n - now.n : 1, 0, 0]); const l = frames[frames.length - 1]; if (l[1] > stop) { stop = l[1]; where = [...place(), Math.min(60, Math.round((l[0] - since) / 1000))]; }
      if (t - since > MINUTE) { end = true; return; }
    }
    now = document.hidden ? null : { t, n: drawn(), view }; requestAnimationFrame(tick);
  }
  // a jump on the map: from the tap until one stands there and nothing is veiled (as numbers/moves.js), 45 s at most
  function watch(v) {
    const x = v?.explore, go = x?.goto; if (!go || x.__seen) return; x.__seen = true;
    x.goto = function (...a) {
      const from = x.camera.position.clone(), ok = go.apply(x, a); if (ok === false || sent) return ok;
      const t0 = performance.now(), to = a[0], was = from.clone(), veiled = () => !!x.waiting || !!document.querySelector('.xp-veil'); let still = t0, clear = t0; const mine = jumps.push(null) - 1;
      const look = () => {
        const t = performance.now(), p = x.camera.position; if (sent || view !== v || t - t0 > 45000 || document.hidden) return; if (veiled()) clear = t; if (p.distanceTo(was) > 0.04) { still = t; was.copy(p); }
        const there = Math.hypot(p.x - to[0], p.z - to[2]) < 4 || p.distanceTo(from) > 1; if (there && t - still > 120 && t - clear > 0) { jumps[mine] = Math.max(still, clear) - t0; return; }
        if (!there && t - Math.max(still, clear) > 6000) return; requestAnimationFrame(look);
      };
      requestAnimationFrame(look); return ok;
    };
  }
  function message() {
    const L = window.__ld, g = L?.got || {}, stage = L?.stage, f = first == null ? null : pace(frames.map((x) => x[1])), secs = Math.min(60, Math.round(frames.reduce((s, x) => s + x[1], 0) / 1000)), J = up(jumps.filter((x) => x != null)), C = changes.filter((x) => x != null), c = navigator.connection, ten = (x) => Math.max(10, Math.round(x / 10) * 10);
    return { v: 1, b: BUILD, p: id, e: era || '', k: isPhone() ? 'phone' : 'computer', a: again?.why || '', o: [stage === 'dl' ? null : R(g.dl), stage === 'dl' || stage === 'build' ? null : R(g.build), first == null ? null : R(g.first), first == null ? null : R(first)],
      f: secs ? [secs, R(f.fps, 1000), R(f.p95), R(f.worst), R(f.over50 * 100, 100)] : null, w: secs ? where : null, j: [R(jumps.length, 9999), R(at(J, 0.5)), R(J.at(-1))], c: [R(changes.length, 9999), R(Math.max(0, ...C))],
      n: R(pageBytes() / 1024, 4e6), l: R(lost, 9999), x: R(errors, 9999), y: err, g: card.replace(/[^\w .,()+\-/®™:@#]/g, ' ').slice(0, 100), h: R(navigator.hardwareConcurrency, 1024), m: navigator.deviceMemory ?? null,
      s: `${ten(screen.width)}x${ten(screen.height)}@${+Math.min(9, devicePixelRatio || 1).toFixed(1)}`, t: `${c?.effectiveType || ''}${c?.type && c.effectiveType ? `/${c.type.replace(/[^a-z]/g, '')}` : ''}` };
  }
  // once: when the page goes away, or out of sight once the scene is there (a phone often ends a page then without a word)
  function leave() {
    if (sent) return; if (net) count(net.takeRecords()); const m = message(), s = JSON.stringify(m); sent = true; net?.disconnect(); if (!may()) return;   // (turned off meanwhile)
    if (!fits(m) || s.length > MOST) { console.warn('visits: a message that does not fit its form, not sent'); return; } try { navigator.sendBeacon(RECEIVER, s); } catch { /* then not */ }
  }
  addEventListener('pagehide', leave); document.addEventListener('visibilitychange', () => { if (document.hidden && first != null) leave(); });
  return {
    shown(v) {
      if (!v) return; view = v; first = window.__ld?.t1 || performance.now(); since = performance.now(); if (changes.length && again) changes[0] = Date.now() - again.t; watch(v); requestAnimationFrame(tick);
      setTimeout(() => { try { const gl = v.renderer.getContext(), i = gl.getExtension('WEBGL_debug_renderer_info'); card = String(gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''); } catch { /* unnamed */ } }, 3000);
    },
    now(v) { view = v; watch(v); },
    changed(ms, e) { changes.push(ms); era = e; },
    get message() { return message(); },
  };
}
