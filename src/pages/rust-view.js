// /rust/view/: the prayer hall made and drawn by one side of the comparison, ?by=rust or ?by=js: the opening view, walking and flying, day and night; and with ?run=1 the measured walk, the same
// for both (its numbers go to the page that asked for it, src/pages/rust.js). Which side it is decides which script is fetched: neither ever loads the other's.
import { SPOTS, isPhone } from '../rust/spots.js';
const q = new URLSearchParams(location.search), by = q.get('by') === 'js' ? 'js' : 'rust', run = q.get('run'), workers = q.get('workers') !== '0', stage = document.getElementById('stage'), $ = (id) => document.getElementById(id);
let night = q.get('night') === '1' ? 1 : 0;

// measuring: the meter of the site's other measuring pages, and shaders under another name in each run, so that the browser cannot take them from an earlier one
let M = null; if (run) { const { meter } = await import('../numbers/meter.js'); M = meter(); const P = WebGL2RenderingContext.prototype, was = P.shaderSource, name = `pc_fragColor_${run.replace(/\W/g, '')}`; P.shaderSource = function (s, t) { return was.call(this, s, t.replace(/\bpc_fragColor\b/g, name)); }; }
const marks = [], mark = (n) => { marks.push([n, Math.round(performance.now())]); say(n); };
const FA = { renderer: 'آماده‌سازی', context: 'آماده‌سازی', 'windows drawn': 'شیشه‌ها کشیده شد', 'module here': 'برنامه رسید', 'module started': 'برنامه راه افتاد', 'shaders asked for': 'سایه‌زن‌ها خواسته شد', 'shapes made': 'شکل‌ها ساخته شد', 'shapes made and sent': 'شکل‌ها ساخته شد', 'sheets drawn': 'نقش‌ها کشیده شد', 'sheets painted and sent': 'نقش‌ها کشیده شد', 'shaders ready': 'سایه‌زن‌ها آماده شد' };
function say(n) { const e = $('wait'); if (e) e.textContent = FA[n] || ''; }
document.documentElement.dataset.by = by; $('who').textContent = by === 'rust' ? 'ساختهٔ Rust' : 'ساختهٔ جاوااسکریپت'; $('other').href = `?by=${by === 'rust' ? 'js' : 'rust'}${night ? '&night=1' : ''}`; $('other').textContent = by === 'rust' ? 'همین با جاوااسکریپت' : 'همین با Rust';

const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); const size = () => { const d = Math.min(devicePixelRatio || 1, 2); return [Math.max(1, Math.round(stage.clientWidth * d)), Math.max(1, Math.round(stage.clientHeight * d))]; }; [canvas.width, canvas.height] = size(); stage.append(canvas);
let side; try { side = by === 'js' ? await (await import('../rust/twin.js')).twin(canvas, { workers, mark, paint: q.get('paint') === 'rust' ? `../hall.wasm?v=${__BUILD__}` : null }) : await (await import('../rust/side.js')).rust(canvas, { workers, mark, most: +q.get('hands') || undefined, base: '../', file: `hall.wasm?v=${__BUILD__}` }); } catch (e) { $('wait').textContent = 'این دستگاه نتوانست صحنه را بسازد. This device could not make the scene.'; parent.postMessage({ rust: 'failed', why: String(e) }, location.origin); throw e; }
const gl = canvas.getContext('webgl2');

// ---- one picture
const tall = () => stage.clientWidth / stage.clientHeight < 0.8, spot = () => (tall() ? SPOTS.phone : SPOTS.open); let walking = false;
const R = { getContext: () => gl, getRenderTarget: () => null, render(eye, dir, fov) { const [w, h] = size(); side.frame(eye, dir, fov, w, h, night); } }; if (M) M.clock(R);
const picture = () => { const s = spot(); if (!walking) return R.render(s.eye, s.dir, s.fov); const g = side.walk.get(); R.render(g.eye, g.dir, s.fov); };
picture(); { const p = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); } mark('first picture'); $('wait').remove(); document.body.classList.add('there');   // (read back: so that the time holds the card's work too)

// ---- walking and flying
const keys = new Set(), stick = { x: 0, y: 0, id: null }, look = { id: null, x: 0, y: 0, dx: 0, dy: 0 }; let fly = false, last = 0;
const begin = (f = fly) => { const s = walking ? side.walk.get() : null, e = s ? s.eye : spot().eye, d = s ? s.dir : spot().dir; fly = f; side.walk.from(e[0], e[1], e[2], s ? s.yaw : Math.atan2(-d[0], -d[2]), s ? s.pitch : Math.asin(d[1]), fly); walking = true; $('fly').setAttribute('aria-pressed', fly); };
const MOVE = { KeyW: 1, ArrowUp: 1, KeyS: 1, ArrowDown: 1, KeyA: 1, ArrowLeft: 1, KeyD: 1, ArrowRight: 1, KeyQ: 1, KeyE: 1, Space: 1 };
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || run) return; if (e.code === 'KeyF') return begin(!fly); if (e.code === 'Escape') { walking = false; return; } if (!MOVE[e.code]) return; e.preventDefault(); if (!walking) begin(); keys.add(e.code); }); addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
canvas.addEventListener('pointerdown', (e) => { if (run) return; canvas.setPointerCapture(e.pointerId); Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY }); if (!walking) begin(); });
canvas.addEventListener('pointermove', (e) => { if (e.pointerId !== look.id) return; look.dx += e.clientX - look.x; look.dy += e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; }); for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, (e) => { if (e.pointerId === look.id) look.id = null; });
const pad = $('stick'), knob = pad.firstElementChild, push = (e) => { const b = pad.getBoundingClientRect(), r = b.width / 2, x = (e.clientX - b.left - r) / r, y = (e.clientY - b.top - r) / r, l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; knob.style.transform = `translate(${stick.x * r * 0.6}px,${stick.y * r * 0.6}px)`; };
pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture(e.pointerId); stick.id = e.pointerId; if (!walking) begin(); push(e); }); pad.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) push(e); }); for (const k of ['pointerup', 'pointercancel']) pad.addEventListener(k, () => { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; });
if (isPhone()) pad.hidden = false;
$('fly').onclick = () => begin(!fly); $('home').onclick = () => { walking = false; }; const dn = () => { $('night').setAttribute('aria-pressed', !!night); }; dn(); $('night').onclick = () => { night = night ? 0 : 1; dn(); const u = new URL($('other').href); night ? u.searchParams.set('night', '1') : u.searchParams.delete('night'); $('other').href = u; };
const on = (...k) => +k.some((x) => keys.has(x));
function step(dt) {
  if (!walking) return; const turn = -look.dx * 0.0032, tilt = -look.dy * 0.0032; look.dx = look.dy = 0;
  side.walk.step(dt, on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown') - stick.y, on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + stick.x, on('KeyE', 'Space') - on('KeyQ'), keys.has('ShiftLeft') || keys.has('ShiftRight'), turn, tilt);
}
addEventListener('keydown', (e) => { if (e.key === 'Shift') keys.add(e.code); });

// ---- the measured walk: standing, walking down the middle aisle, turning once round, in the first half minute and after it: where the eye is depends on the clock alone, so both sides see the same
const PLAN = [['stand', 8], ['walk', 12], ['turn', 10], ['stand2', 5], ['walk2', 8], ['turn2', 7]];
function pose(k, t) {   // t: 0 to 1
  const f = spot().fov, name = k.replace('2', ''); if (name === 'stand') { const s = spot(); return [s.eye, s.dir, f]; }
  if (name === 'walk') { const x = -12.5 + 23 * t, a = Math.PI / 2 + 0.35 * Math.sin(t * 9); return [[x, 1.6, 0.25 * Math.sin(t * 7)], [Math.sin(a), 0.04, -Math.cos(a)], f]; }
  const a = t * Math.PI * 2; return [[-4.1, 1.6, 0], [Math.sin(a), 0.03, -Math.cos(a)], f];
}
if (!run) requestAnimationFrame(function tick(t) { requestAnimationFrame(tick); const dt = Math.min(0.1, (t - (last || t)) / 1000); last = t; if (document.hidden) return; step(dt); picture(); });
else {
  const t0 = performance.now(), spans = {}; let i = 0, from = t0; window.__run = { at: 0, of: PLAN.length };
  await new Promise((done) => requestAnimationFrame(function tick() {
    const now = performance.now(); let [k, s] = PLAN[i]; if (now - from >= s * 1000) { spans[k] = [from, now]; from = now; if (++i === PLAN.length) return done(); [k, s] = PLAN[i]; window.__run.at = i; } requestAnimationFrame(tick); if (document.hidden) { window.__run.hidden = true; return; } R.render(...pose(k, (now - from) / 1000 / s));
  }));
  const first = marks.find((x) => x[0] === 'first picture')[1], net = performance.getEntriesByType('resource').reduce((s, e) => s + (e.encodedBodySize || e.transferSize || 0), 0) + (performance.getEntriesByType('navigation')[0]?.encodedBodySize || 0), raw = performance.getEntriesByType('resource').reduce((s, e) => s + (e.decodedBodySize || 0), 0);
  const wasm = by === 'rust' ? side.memory : 0, heap = performance.memory?.usedJSHeapSize || null, between = Object.fromEntries(Object.entries(spans).map(([k, [a, b]]) => [k, M.between(a, b)])); let worst = 0; for (const [t, ms] of M.frames) if (t >= first) worst = Math.max(worst, ms);
  const [w, h] = size(); parent.postMessage({ rust: 'done', run, result: { by, paint: q.get('paint'), hands: q.get('hands'), night, workers, first, marks, bytes: net, raw, heap, wasm, tex: M.N.tex, buf: M.N.buf, texMax: M.N.texMax, worst, before: Math.max(0, ...M.long.filter((l) => l.t < first).map((l) => l.ms)), spans: between, canvas: [w, h], painted: side.painted?.() ?? null, hidden: !!window.__run.hidden, stops: M.frames.filter((f) => f[0] >= first && f[1] > 40).map((f) => [Math.round(f[0] - first), Math.round(f[1]), Math.round(f[2]), f[3]]).slice(0, 8), did: M.worst(3, first).map((w) => [Math.round(w.t - first), Math.round(w.ms), w.by]) } }, location.origin); window.__done = true;
}
if (q.get('debug') === '1') window.__side = side;
