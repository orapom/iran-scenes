// The full 3D map by mouse and touch: drag moves the ground under the pointer, right-drag (or Shift, or two fingers)
// turns and tilts, the wheel or a pinch comes nearer; a click or tap picks, a long press or the other button sets a goal.
export function input(v, el, { full, onPick, onHover, onGrow, onTouch = () => {}, wheel = () => true }) {
  const ptr = new Map(), off = []; let began = false, moved = 0, mode = '', grab = null, two = null, hold = 0, touch = 0, held = false, hoverAt = 0;
  const on = (t, f, o) => { el.addEventListener(t, f, o); off.push(() => el.removeEventListener(t, f, o)); }, rel = (e) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const lim = (p) => ({ x: Math.min(v.model.half[0], Math.max(-v.model.half[0], p.x)), z: Math.min(v.model.half[1], Math.max(-v.model.half[1], p.z)) });
  const cur = () => ({ x: v.cam.x, y: v.cam.y, z: v.cam.z, span: v.cam.span, az: v.cam.az, tilt: v.cam.tilt });
  const under = (x, y) => { const i = v.labels?.at(x, y) ?? -1; return i >= 0 ? i : v.hit(x, y).i; };   // a name counts as its area
  const zoom = (k, x, y) => {   // about the ground point under (x, y)
    const c = { ...cur(), span: v.want.span, x: v.want.x, z: v.want.z }, s = Math.min(v.bigSpan * 1.5, Math.max(10, c.span / k)), q = 1 - s / c.span, p = v.onPlane(x, y); v.pose({ ...lim(p ? { x: c.x + (p.x - c.x) * q, z: c.z + (p.z - c.z) * q } : c), span: s, az: v.want.az, tilt: v.want.tilt }, 0.22);
  };
  on('pointerdown', (e) => {
    began = full(); if (!began) return; const p = rel(e); ptr.set(e.pointerId, p); try { el.setPointerCapture(e.pointerId); } catch {} held = false; clearTimeout(hold);
    if (ptr.size === 1) { moved = 0; mode = e.button === 2 || e.shiftKey || e.button === 1 ? 'turn' : 'move'; v.pose(cur()); grab = v.onPlane(...p); if (e.button === 0) { clearTimeout(touch); touch = setTimeout(() => { if (moved < 7 && ptr.size === 1) onTouch(under(...p)); }, 90); hold = setTimeout(() => { if (moved < 7 && ptr.size === 1) { held = true; onPick(under(...p), ...p, 'goal', e.pointerType); } }, 520); } }
    else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; two = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]), y: (a[1] + b[1]) / 2 }; moved = 99; }
    onHover(-1);
  });
  on('pointermove', (e) => {
    if (!full()) return; const p = rel(e);
    if (!ptr.has(e.pointerId)) { if (e.pointerType === 'mouse') { const n = performance.now(); if (n - hoverAt > 40) { hoverAt = n; onHover(under(...p), ...p); } } return; }
    const o = ptr.get(e.pointerId); ptr.set(e.pointerId, p); const dx = p[0] - o[0], dy = p[1] - o[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved < 5) return;
    if (ptr.size >= 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), t = Math.atan2(b[1] - a[1], b[0] - a[0]), y = (a[1] + b[1]) / 2, k = two.d / Math.max(20, d); let r = (t - two.a) * 180 / Math.PI; if (r > 180) r -= 360; if (r < -180) r += 360; v.pose({ span: v.cam.span * k, az: v.cam.az - r, tilt: Math.max(0, Math.min(78, v.cam.tilt - (y - two.y) * 0.3)) }); two = { d, a: t, y }; return; }
    if (mode === 'turn') { v.pose({ az: v.cam.az + dx * 0.35, tilt: Math.max(0, Math.min(78, v.cam.tilt - dy * 0.3)) }); return; }
    const q = grab && v.onPlane(...p); if (q) v.pose(lim({ x: v.cam.x + grab.x - q.x, z: v.cam.z + grab.z - q.z }));
  });
  const up = (e) => {
    if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); clearTimeout(hold); if (ptr.size) { mode = 'move'; grab = v.onPlane(...[...ptr.values()][0]); return; }
    if (e.type === 'pointerup' && moved < 7 && !held && full()) { const p = rel(e); onPick(under(...p), ...p, e.button === 2 ? 'goal' : 'go', e.pointerType); }
  };
  on('pointerup', up); on('pointercancel', up); on('pointerleave', () => onHover(-1));
  on('click', () => { if (!full() && !began) onGrow(); });   // (a click that began on the full map has already picked)
  on('contextmenu', (e) => e.preventDefault());
  on('wheel', (e) => { if (!full() || !wheel(e)) return; e.preventDefault(); const d = Math.max(-120, Math.min(120, e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY)); zoom(Math.exp(-d * (e.ctrlKey ? 0.012 : 0.0032)), ...rel(e)); }, { passive: false });
  return { zoom: (k) => zoom(k, v.size[0] / 2, v.size[1] / 2), move(dx, dy) { const a = v.want.az * Math.PI / 180, s = v.want.span; v.pose({ ...lim({ x: v.want.x + (dx * Math.cos(a) - dy * Math.sin(a)) * s, z: v.want.z + (dx * Math.sin(a) + dy * Math.cos(a)) * s }) }, 0.25); }, turn: (a, t = 0) => v.pose({ az: v.want.az + a, tilt: Math.min(78, Math.max(0, v.want.tilt + t)) }, 0.3), destroy() { clearTimeout(hold); clearTimeout(touch); for (const f of off) f(); } };
}
