// The names on the 3D map. On the full map: a name over each area of the floor shown, the larger first, none over
// another, none over you. On the corner map: the main places and your goal ride on the rim and point the way.
import { esc } from './words.js';

const MAIN = { building: 5, tower: 3, gate: 4, hall: 4, water: 2.2, fountain: 2.2, garden: 1.4, court: 2, roof: 2, iwan: 2, park: 0.6, hill: 1, terrace: 1, area: 0.8 };
export function labels(v, host, lang = null) {   // lang: 'fa' | 'en': names in that language only
  const { M, model } = v, box = document.createElement('div'); box.className = 'sm-names'; box.setAttribute('aria-hidden', 'true'); host.append(box);
  const short = (s) => s.replace(/\s*\([^()]*\)\s*$/, '') || s;   // (remarks in brackets are for the card, not for the name on the map)
  const make = (fa, en, cls) => { const d = document.createElement('div'); d.className = 'sm-n ' + cls; d.innerHTML = lang ? `<b lang="${lang}">${esc(short(lang === 'fa' ? fa : en || fa))}</b>` : `<b lang="fa">${esc(fa)}</b>${en ? `<span>${esc(en)}</span>` : ''}`; box.append(d); return d; };
  const L = []; M.areas.forEach((a, i) => { if (a.name?.fa && !a.nolabel) L.push({ i, it: model.items[i], el: make(a.name.fa, a.name.en, a.built ? '' : 'sm-n-no'), s: Math.sqrt(model.items[i].A) }); });
  // a building drawn with no name of its own (nolabel: its rooms carry theirs) still gets one while it stands whole
  M.areas.forEach((a, i) => { const it = model.items[i]; if (a.name?.fa && a.nolabel && a.built && it.kids.length) L.push({ i, it, el: make(a.name.fa, a.name.en, ''), s: Math.sqrt(it.A), whole: true }); });
  for (const l of M.labels) { const [x, z] = model.toXZ(l.c), out = Math.abs(x) > model.half[0] || Math.abs(z) > model.half[1]; if (!out) L.push({ i: -1, at: [x, model.topAt(...l.c, 0) + 1, z], el: make(l.name?.fa || l.fa, l.name?.en || l.en, 'sm-n-free'), s: 1e3, floors: l.floors }); }
  const tags = M.floors.length > 1 ? M.floors.map((f, i) => { const b = model.items.filter((it) => it.f === i && (i || it.kids.length)); return b.length ? { f: i, b, el: make(f.name.fa, f.name.en, 'sm-n-tag') } : null; }).filter(Boolean) : [];   // each floor's name beside it when they are pulled apart
  // the panel's own buttons, title and floor list: no name goes under them
  let busy = [], busyAt = ''; const taken = () => { const k = v.size.join(); if (k !== busyAt) { busyAt = k; const o = host.getBoundingClientRect(); busy = [...host.parentElement.querySelectorAll('.sm-floors, .sm-title, .sm-top .sm-b, .sm-dial, .sm-zoom .sm-b, .sm-key, .sm-scale'), ...(lang ? document.querySelectorAll('[data-over-map]') : [])].map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top]); } return busy; };
  let sized = false; const shown = [];   // the names that stand on the map now: [area, box]
  const size = () => { if (sized || !box.offsetParent) return; for (const l of L) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } sized = L.every((l) => l.w); };
  const vis = (l, on) => { if (l.on !== on) { l.on = on; l.el.style.opacity = on ? 1 : 0; } };
  function full(hot = -9) {   // after each drawing of the full map
    box.classList.remove('sm-mini-names'); size(); const [W, H] = v.size, kept = taken().slice(), f = v.floor, me = v.guide?.me; if (me) { const p = v.project(me.x, me.y + v.liftOf(me.floor), me.z); kept.push([p[0] - 17, p[1] - 17, p[0] + 17, p[1] + 17]); }
    for (const t of tags) { const on = v.apart > 0.5; vis(t, on); if (!on) continue; let best = null; for (const it of t.b) for (const p of it.P) { const [x, z] = model.toXZ(p), s = v.project(x, it.y + v.liftOf(t.f), z); if (!best || s[0] < best[0]) best = s; } const w = (t.w ||= t.el.offsetWidth), h = (t.h ||= t.el.offsetHeight), x = Math.max(76, best[0] - w - 14), y0 = best[1] - h / 2; let y = y0; for (let n = 0; n < 6 && kept.some((q) => x < q[2] && x + w > q[0] && y < q[3] && y + h > q[1]); n++) y += h * 0.6; t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; kept.push([x, y, x + w, y + h]); }
    const cand = [], air = lang ? 0 : 10, most = lang && f == null ? (W < 500 ? 5 : 7) : 1e3; for (const l of L) {
      let on = true; const it = l.it; if (it) { const cap = model.caps.find((c) => c.it === it || it.kids.length === 0 && it.in === c.it && c.it !== it), whole = f == null; on = whole ? (it.f === 0 || !it.in) : it.floors.includes(f); if (l.whole) on = whole && (cap?.k ?? 1) > 0.5; else if (whole && (it.under || (it.shell && ['room', 'stair', 'hall'].includes(it.a.kind))) && (model.caps.find((c) => c.it === (it.shell || it.in))?.k ?? 1) > 0.4 && l.i !== hot) on = false; else if (whole && it.in && cap && cap.k > 0.4) on = false; else if (whole && it.f > 0 && it.in) on = false; }
      if (on && lang && f == null && it && !it.a.built && l.i !== hot) on = false;   // (a page of text, the whole place: what is not built yet has its hatch and the key, its name comes as one points at it)
      if (!on) { vis(l, false); continue; }
      const p = l.at || model.spot(l.i, v.apart > 0.3), y = p[1] + (it ? v.liftOf(it.f) : 0), [x, sy, ok] = v.project(p[0], y, p[2]), px = l.s / v.cam.span * Math.min(W, H); cand.push({ l, x, y: sy, ok, px, pr: (l.i === hot ? 1e9 : 0) + px * (it ? (it.a.built ? 1.3 : 1) * (MAIN[it.a.kind] || 1) ** 0.5 : 1) });
    }
    cand.sort((a, b) => b.pr - a.pr); shown.length = 0;
    for (const c of cand) { const { l } = c, w = (l.w || 60) / 2 + 3, h = l.h || 28, b = [c.x - w, c.y - h + 2, c.x + w, c.y + 4]; const on = c.ok && (c.px > (lang && W < 500 ? 12 : 24) || l.i === hot) && shown.length < most && b[0] > -air && b[2] < W + air && b[1] > 0 && b[3] < H && !kept.some((k) => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1]); vis(l, on); if (on) { kept.push(lang ? [b[0] - 5, b[1] - 5, b[2] + 5, b[3] + 5] : b); if (l.i >= 0) shown.push([l.i, b]); l.el.style.transform = `translate(${(c.x - w + 3).toFixed(1)}px,${(c.y - h + 2).toFixed(1)}px)`; l.el.classList.toggle('sm-n-hot', l.i === hot); } }
  }

  // ---------------------------------------------------------------- the corner map's rim
  const rim = document.createElement('div'); rim.className = 'sm-rim'; host.after(rim);
  const north = document.createElement('i'); north.className = 'sm-rn'; north.innerHTML = 'ش'; const goal = document.createElement('i'); goal.className = 'sm-rg'; goal.hidden = true; rim.append(north, goal);
  const main = L.filter((l) => l.it && l.it.a.built && (l.it.in == null || l.whole)).sort((a, b) => b.s * (MAIN[b.it.a.kind] || 0.5) - a.s * (MAIN[a.it.a.kind] || 0.5)).slice(0, 9).map((l) => { const d = document.createElement('i'); d.className = 'sm-rp'; d.innerHTML = `<b lang="fa">${esc(l.it.a.name.fa)}</b><u></u>`; d.hidden = true; rim.append(d); return { ...l, el: d }; });
  // where the way from (cx, cy) in direction (dx, dy) leaves the box
  const edge = (cx, cy, dx, dy, W, H, m) => { const t = Math.min(dx > 0 ? (W - m - cx) / dx : dx < 0 ? (m - cx) / dx : Infinity, dy > 0 ? (H - m - cy) / dy : dy < 0 ? (m - cy) / dy : Infinity); return [cx + dx * t, cy + dy * t]; };
  function mini(gl) {
    for (const l of L) vis(l, false); const [W, H] = v.size, me = v.guide?.me; if (!me) { rim.hidden = true; return; } rim.hidden = false;
    const c = v.project(me.x, me.y, me.z), az = v.cam.az * Math.PI / 180, dir = (x, z) => { const dx = x - me.x, dz = z - me.z, r = dx * Math.cos(az) + dz * Math.sin(az), f = dx * Math.sin(az) - dz * Math.cos(az), k = Math.max(0.25, Math.cos(v.cam.tilt * Math.PI / 180)); return [r, -f * k, Math.hypot(dx, dz)]; };
    const n = dir(me.x, me.z - 1000), q = edge(c[0], c[1], n[0], n[1], W, H, 0); north.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; const taken = [[q[0] - 13, q[1] - 13, q[0] + 13, q[1] + 13], [W - 74, 0, W, 34], [0, H - 34, W, H]];   // N, the buttons, the bottom line
    goal.hidden = !gl; if (gl) { const p = v.project(...gl), inb = p[2] && p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H; goal.hidden = inb; if (!inb) { const d = dir(gl[0], gl[2]), e = edge(c[0], c[1], d[0], d[1], W, H, 0); goal.style.transform = `translate(${e[0].toFixed(1)}px,${e[1].toFixed(1)}px)`; taken.push([e[0] - 11, e[1] - 11, e[0] + 11, e[1] + 11]); } }
    let shownN = 0; const most = W < 200 ? 2 : 3;
    for (const l of main) {
      const [x, z] = model.toXZ(l.it.a.c), d = dir(x, z), here = inside(l.it, me) || d[2] < v.cam.span * 0.22; l.w ||= l.el.offsetWidth || 0; if (here || shownN >= most) { l.el.hidden = true; continue; }
      l.el.hidden = false; l.w = l.w || l.el.offsetWidth; const p = v.project(...model.spot(l.i)), inb = p[2] && p[0] > 20 && p[0] < W - 20 && p[1] > 14 && p[1] < H - 14; const e = inb ? p : edge(c[0], c[1], d[0], d[1], W, H, 9), w = l.w, left = Math.min(W - w - 5, Math.max(5, e[0] - w / 2)), top = Math.min(H - 20, Math.max(3, e[1] + (e[1] < H / 2 && !inb ? -4 : -14)));
      const b = [left - 3, top - 1, left + w + 3, top + 17]; if (taken.some((k) => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1]) || Math.abs(e[0] - c[0]) < 26 && Math.abs(e[1] - c[1]) < 24) { l.el.hidden = true; continue; }
      taken.push(b); shownN++; l.el.style.transform = `translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`; l.el.classList.toggle('sm-in', inb);
    }
  }
  const inside = (it, me) => { const [e, n] = model.fromXZ(me.x, me.z), P = it.P; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > n) !== (P[j][1] > n) && e < (P[j][0] - P[i][0]) * (n - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  return { full, mini, at: (x, y) => { for (const [i, b] of shown) if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return i; return -1; }, hideRim() { rim.hidden = true; }, destroy() { box.remove(); rim.remove(); } };
}
