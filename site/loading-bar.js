// The loading page's bar, its number and the seconds left (tools/build.mjs puts this file inline in every scene's page, with the scene's row of
// site/load-times.json as {{load}}). One plan says how far the opening is at each coming moment; bar, both numbers and the seconds are drawn from
// that one plan, by the browser's compositor, so they go on together while a long piece of work holds the page, and can never differ.
//   What is shown is the share of the TIME: time gone / (time gone + time still expected). What is expected comes from what this device took for this scene
//   before (localStorage, `H`), else from the table of measured openings times what this device took for others; and is corrected all along by what is
//   done of what there is to do (bytes, steps of the build, shaders, pictures) and by how quick network and device are today.
//   The four stages: dl (the scripts), build (they start, the scene is made), shade (shaders asked for, waited for), last (pictures and shapes to the card, the first drawing).
//   loadModel(): the arithmetic alone, no page: tools/check-loading.mjs runs it over the times of real phones.
function loadModel(o) {   // o: { t0, E: [ms of each stage], P: [null, 9 numbers each: the work done at 10, 20 ... 90 % of the stage's time], known: are the times good enough to tell seconds by: this device's own for this scene, or measured ones brought to its pace }
  var E = o.E.slice(), P = o.P || [], i = 0, a = o.t0, w = 0, tw = o.t0, did = [], T = [], seen = [[], [], [], []], said = 0, steady = false;
  var ln = Math.log, clip = function (x, lo, hi) { return Math.min(hi, Math.max(lo, x)); };
  // (0.04: one shader more or less than when it was measured is no news)
  // the share of the stage's time at which so much work was done, and the one until which no more is to be expected
  function when(p, x, late) { if (!p) return x; if (x <= 0 && !late) return 0; if (x >= 1) return 1; var u = 0;
    for (var k = 0; k < 10; k++) { var v = k < 9 ? p[k] : 1; if (late ? v > x + 0.04 : v >= x - 0.04) return (k + (v > u ? clip((x - u) / (v - u), 0, 1) : late ? 0 : 1)) / 10; u = v; } return 1; }
  var f0 = 0, f1 = 0, rate = E[0];
  function ratio(j) { return ln(clip((j === i ? rate : did[j]) / E[j], 0.2, 5)); }
  // a stage not begun: as expected, but as much quicker or slower as the stages of its kind so far (half of it, in logarithms)
  function later(j) { if (j < 2 || i < 1) return E[j]; var r = ratio(1) * (i > 1 ? 1 : Math.min(1, 2 * f0)); if (j === 3 && i > 1) r = 0.5 * r + 0.5 * ratio(2) * (i > 2 ? 1 : f0); return E[j] * Math.exp(0.5 * r); }
  // between the two the time gone by itself counts (c: how far it had come by the clock)
  function judge(c) { var p = P[i], z = when(p, w, true); f0 = Math.max(f0, when(p, w), Math.min(c || 0, z)); f1 = Math.max(z, f0) + 0.06; var g = f0 * f0 / (f0 * f0 + (i ? 0.08 : 0.02)), e = tw - a; rate = Math.max(1, f0 > 0.02 && e > 0 ? Math.exp((1 - g) * ln(E[i]) + g * ln(e / f0)) : Math.max(E[i], 1)); }
  // (a stage that says nothing more until it is over, as shaders on most phones: the longer it goes on past its time, the more is still to be expected, else the bar would stand at its end)
  function left(t) { var f = f0 + (t - tw) / rate, d = 1 - f, s = rate * (f1 >= 1 ? Math.max(0.5 * (d + Math.sqrt(d * d + 0.12)), 0.17 * f) : 1 - Math.min(Math.max(f0, f1), f)); for (var j = i + 1; j < 4; j++) s += later(j); return Math.max(s, 40); }
  function note(t) { var x = t - o.t0 + left(t); if (T.length > 1 && t - T[T.length - 2][0] < 100) T[T.length - 1] = [t, x]; else T.push([t, x]); while (T.length > 2 && t - T[1][0] > 2500) T.shift(); }
  judge();
  return {
    get stage() { return i; }, did: did, seen: seen, E: E,
    work: function (j, x, t) { if (j < i || j > 3) return; while (i < j) { did[i] = Math.max(1, t - a); a = tw = t; i++; w = f0 = 0; judge(); } if (x > w) { var c = f0 + (t - tw) / rate; w = Math.min(1, x); tw = t; var S = seen[i], k = S.length; if (k > 1 && t - a - S[k - 2][0] < 20) S[k - 1] = [t - a, w]; else S.push([t - a, w]); judge(c); } note(t); },
    expect: function (j, ms) { E[j] = Math.max(1, ms); if (j === i) judge(); },
    end: function (t) { did[i] = Math.max(1, t - a); }, left: left, share: function (t) { var e = Math.max(0, t - o.t0); return e / (e + left(t)); },
    // is the estimate good enough to be told? Seen for a while, hardly changed since, and the build takes about what was expected of it (else the shaders, which say nothing, will not either)
    sure: function (t) { note(t); var lo = Infinity, hi = 0; for (var k = 0; k < T.length; k++) { lo = Math.min(lo, T[k][1]); hi = Math.max(hi, T[k][1]); }
      if (!o.known) return steady = false; var e = t - o.t0, long = T.length > 1 && t - T[0][0] > 1000, off = i > 1 ? Math.abs(ln(did[1] / E[1])) : i && f0 > 0.15 ? Math.abs(ln((tw - a) / f0 / E[1])) : 0, early = e < 800;
      steady = !early && long && hi / lo < (steady ? 1.3 : 1.15) && off < (steady ? 0.45 : 0.3); return steady; },
    // the plan from now on: [[t, share shown], ...], going from where the bar is (s, with its speed v per ms) over to what is expected, never back; and [[t, seconds shown or 0], ...]
    plan: function (t, s, v, old) {   // old: the plan shown till now. For its first moments the new one is not behind it: it may reach the screen late, when the page is held just then, and the bar would step back
      var say = this.sure(t), pts = [[t, s]], sec = [], x = t, m = this.share(t), all = t - o.t0 + left(t), calm = clip(all * 0.05, 300, 1500), last = -1;
      while (x < t + 120000) {
        var L = left(x), n = !say || L <= 5000 || L > 122500 ? 0 : Math.max(5, Math.round(L / 5000) * 5); if (n && said && n > said && L < said * 1000 + 4500) n = said;   // (not up again for a little)
        if (n !== last) { sec.push([x, n]); last = n; } if (x === t) said = n;
        var d = x < t + 3000 ? 100 : x < t + 20000 ? 400 : 2000, m2 = this.share(x + d), vm = Math.max(0, m2 - m) / d, g = clip(vm + (m - s) / calm, 0.25 * vm, 3 * vm + 0.0001);
        v += (g - v) * Math.min(1, d / 350); s = Math.max(s, Math.min(0.985, s + v * d)); x += d; m = m2; if (old && x <= t + 400) s = Math.max(s, loadAt(old, x)); pts.push([x, s]);
      }
      return { pts: pts, sec: sec };
    },
    told: function (n) { said = n; },
  };
}
// what a stage's work was at 10, 20 ... 90 % of its time (seen: [[ms, work], ...])
function loadShape(seen, ms) { var p = [], k = 0, w = 0; for (var q = 1; q < 10; q++) { while (k < seen.length && seen[k][0] <= ms * q / 10) w = seen[k++][1]; p.push(Math.round(w * 100) / 100); } return p; }
// where a plan stands at a moment
function loadAt(pts, t) { if (t <= pts[0][0]) return pts[0][1]; for (var k = 1; k < pts.length; k++) if (t < pts[k][0]) { var a = pts[k - 1], b = pts[k]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return pts[pts.length - 1][1]; }
// the times to expect. row: the scene's measured openings of this kind of device, { c: first visit, w: later ones }, each { t: [dl, build, shade, last], p: [3 shapes], n: steps, b: bytes }; own: the same of this device; k: this device against the table; sure: the row was measured on such a device, not reckoned
function loadExpect(row, own, k, v, sure) {
  row = row || {}; own = own || {}; var c = row.c || row.w || { t: [800, 2500, 1200, 500], p: [] }, w = row.w || c, r = own.w || null, j;
  if (!r) { var x = own.c, t = []; for (j = 0; j < 4; j++) { var kj = k && k[j] || 1, y = x && x.t[j] * Math.min(1.2, Math.max(0.05, w.t[j] / c.t[j])); t.push(!x ? c.t[j] * kj : row.c && j ? Math.sqrt(y * w.t[j] * kj) : y); } r = { t: t, p: (x ? w : c).p, n: (x || c).n, b: (x || c).b, s: (x || c).s }; }
  var E = r.t.slice(); if (row.z && !own.w && !own.c) E[0] = 250 + row.z / v; return { E: E, P: [null].concat(r.p || []), n: r.n || 0, b: row.b || r.b || 0, s: r.s || 0, known: !!(own.w || own.c || k && sure) };
}

if (typeof document !== 'undefined' && document.getElementById('ld')) (function () {
  var el = document.getElementById('ld'), $ = function (s) { return el.querySelector(s); }, bar = $('.ld-bar span'), pcs = [$('.en .pc i'), $('.fa .pc i')], ses = [$('.en .se i'), $('.fa .se i')];
  var id = document.body.dataset.place, K = 'iran-scenes.load2', now = function () { return performance.now(); }, q = new URLSearchParams(location.search), row = window.__loadRow || null;
  var fa = function (n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
  // a phone that opens the page again (another state of the place, src/pages/scene.js reopen()): the picture one left stays behind the bar
  var again = false; try { var last = JSON.parse(sessionStorage.getItem('iran-scenes.last')); sessionStorage.removeItem('iran-scenes.last');
    if (last && last.id === id && Date.now() - last.t < 60000) { again = true; el.classList.add('again'); el.style.backgroundImage = 'linear-gradient(rgba(12,14,20,.42),rgba(12,14,20,.42)),url(' + last.url + ')'; } } catch (e) {}
  var H = {}; try { H = JSON.parse(localStorage.getItem(K)) || {}; localStorage.removeItem('iran-scenes.load'); } catch (e) {}
  var phone = /^[01]$/.test(q.get('fit')) ? q.get('fit') === '1' : matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;   // (as src/fit.js)
  // coming back to one's own place takes longer than an opening: times of its own. Another state of the place too
  var key = id + (q.get('era') ? '/' + q.get('era') : '') + (again ? '/again' : '') + (q.get('behind') ? '/behind' : ''), own = H[key] || ((again || q.get('behind')) && H[id] ? { c: H[id].w || H[id].c } : null), V = H._v || (phone ? 500 : 2500), packed = 0;   // V: bytes of the line per ms
  var X = loadExpect(row && Object.assign({ b: row.b, z: row.z }, row[phone ? 'phone' : 'desk']), own, H._k, V, !phone || !!(row && row.phone && row.phone.m)), t0 = now(), M = loadModel({ t0: t0, E: X.E, P: X.P, known: q.get('seconds') === '1' && X.known && !(again && !H[key]) });   // (the seconds left are told only with ?seconds=1: they were off by more than a third too often, docs/methods/speed.md)
  var L = window.__ld = { again: again, t0: t0, id: id, stage: 'dl', bytes: 0, model: M, est: { dl: X.E[0], build: X.E[1], first: X.E[2] + X.E[3] }, got: { dl: 0, build: 0, first: 0 }, log: [] };
  var STAGES = { dl: ['Downloading', 'در حال دریافت'], build: ['Building the scene', 'در حال ساخت صحنه'], first: ['Preparing light and shaders', 'آماده‌سازی نور و سایه'], done: ['Ready', 'آماده'] };

  // ---- drawing. Rows of a strip (0 to 100, and the seconds) are moved behind a window one row high
  var ROWS = 101, SEC = 25, rows = function (n, f) { var a = []; for (var k = 0; k < n; k++) a.push(f(k)); return a.join('\n'); };
  pcs[0].textContent = rows(ROWS, function (n) { return n + '%'; }); pcs[1].textContent = rows(ROWS, function (n) { return fa(n) + '٪'; });
  ses[0].textContent = rows(SEC, function (n) { return n ? 'about ' + n * 5 + ' s left' : ' '; }); ses[1].textContent = rows(SEC, function (n) { return n ? 'حدود ' + fa(n * 5) + ' ثانیه مانده' : ' '; });
  var A = { pts: [[t0, 0]], sec: [[t0, 0]] }, anims = [], dirty = true, drawn = -1e9, over = false, hid = document.hidden;
  L.at = function (t) { return loadAt(A.pts, t == null ? now() : t); };
  var secAt = function (t) { var n = 0; for (var k = 0; k < A.sec.length && A.sec[k][0] <= t; k++) n = A.sec[k][1]; return n; };
  function play(e, frames, from, ms) { var a = e.animate(frames, { duration: ms, fill: 'both' }); a.startTime = from; return a; }
  function draw(p) {
    var a = p.pts[0][0], b = p.pts[p.pts.length - 1][0], d = b - a, off = function (t) { return Math.min(1, Math.max(0, (t - a) / d)); }, num = [], sec = [], row = function (n, of) { return 'translateY(' + -n / of * 100 + '%)'; }, n = Math.floor(p.pts[0][1] * 100 + 1e-6);
    num.push([0, n]); for (var k = 1; k < p.pts.length; k++) { var u = p.pts[k - 1], v = p.pts[k]; while (n < 100 && v[1] * 100 >= n + 1 - 1e-6) { n++; num.push([off(v[1] > u[1] ? u[0] + (v[0] - u[0]) * (n / 100 - u[1]) / (v[1] - u[1]) : v[0]), n]); } }
    for (k = 0; k < p.sec.length; k++) sec.push([k ? off(p.sec[k][0]) : 0, p.sec[k][1] / 5]);
    var steps = function (l, of) { return l.concat([[1, l[l.length - 1][1]]]).map(function (x) { return { offset: x[0], transform: row(x[1], of), easing: 'steps(1, end)' }; }); }, was = anims;
    anims = [play(bar, p.pts.map(function (x) { return { offset: off(x[0]), transform: 'scaleX(' + x[1].toFixed(5) + ')' }; }), a, d)];
    pcs.forEach(function (e) { anims.push(play(e, steps(num, ROWS), a, d)); }); ses.forEach(function (e) { anims.push(play(e, steps(sec, SEC), a, d)); });
    was.forEach(function (x) { x.cancel(); }); A = p; L.log.push([a, p]);
  }
  // (a new plan is made inside a picture of the page, so that it reaches the screen with it, and starts where the old one is, at its speed)
  (function tick() {
    if (!el.isConnected || over) return; var t = now();
    if (t - drawn > (dirty ? 500 : 900)) { dirty = false; drawn = t; var s = L.at(t), v = (L.at(t + 60) - s) / 60; M.told(secAt(t)); draw(M.plan(t, s, v, A.pts)); el.setAttribute('aria-valuenow', Math.floor(s * 100)); }
    requestAnimationFrame(tick);
  })();
  document.addEventListener('visibilitychange', function () { hid = true; });

  // ---- what is done (src/engine.js, src/beside.js, src/first-shaders.js and src/pages/loading.js say so)
  L.work = function (stage, x) { if (over) return; M.work(stage, x, now()); dirty = true; };
  // (a step: a piece of the build, a worker's answer, a file that came)
  L.steps = 0; L.stepped = []; L.step = function (n) { if (over || M.stage > 1 || n === 0) return; L.steps += n || 1; if (L.stepped.length < 5000) L.stepped.push([now(), L.steps]); L.work(1, Math.min(0.99, L.steps / Math.max(X.n || 60, L.steps + 1))); };
  try { new PerformanceObserver(function (l) { if (M.stage === 1) L.step(l.getEntries().filter(function (e) { return !files[e.name]; }).length); }).observe({ type: 'resource' }); } catch (e) {}
  L.setStage = function (s) { L.stage = s; el.dataset.stage = s; $('.en .st').textContent = STAGES[s][0]; $('.fa .st').textContent = STAGES[s][1]; };
  L.end = function (save) {   // the picture is there: the bar runs full
    if (over) return; var t = now(), s = L.at(t); over = true; M.end(t); L.t1 = t; draw({ pts: [[t, s], [t + 160, 1]], sec: [[t, 0]] }); el.setAttribute('aria-valuenow', 100); L.setStage('done'); L.row = result(); if (save && !hid && !document.hidden) keep();
  };
  function result() { return { t: M.did.map(Math.round), p: [1, 2, 3].map(function (j) { return loadShape(j === 1 ? L.stepped.map(function (x) { return [x[0] - (L.tDl || t0), x[1] / L.steps]; }) : M.seen[j], M.did[j] || 1); }), n: L.steps, b: L.bytes, s: L.asked || 0 }; }
  L.shaders = function (n) { L.asked = n; if (X.s && M.stage === 2) M.expect(2, X.E[2] * Math.min(2, Math.max(0.5, n / X.s))); dirty = true; };   // (so many asked for; a card without the means says nothing more until all are made)
  // this device's times: of the scene (its first visit, later ones smoothed), and against the table, for scenes not visited yet
  function keep() {
    try {
      var r = L.row, h = H[key] || {}, mix = function (a, b) { return Math.round(a ? 0.3 * a + 0.7 * b : b); }; if (r.t.length < 4) return;
      if (h.c || again) { if (h.w) r.t = r.t.map(function (x, j) { return mix(h.w.t[j], x); }); H[key] = { w: r }; } else H[key] = { c: r };   // (one of the two is enough)
      if (!h.c && !h.w && !again && row && !q.get('era')) { var c = (row[phone ? 'phone' : 'desk'] || {}).c; if (c) { var k = H._k; H._k = r.t.map(function (x, j) { var y = Math.min(6, Math.max(0.15, L.did0[j] / c.t[j])); return Math.round(100 * Math.exp((k ? 0.65 * Math.log(k[j]) + 0.35 * Math.log(y) : 0.5 * Math.log(y)))) / 100; }); } }
      localStorage.setItem(K, JSON.stringify(H));
    } catch (e) {}
  }
  Object.defineProperty(L, 'did0', { get: function () { return M.did; } });
  // for the test tools and the measured run on a phone: every half second what was shown, what was true, and the seconds told
  L.report = function (every) { var o = []; for (var t = t0 + (every || 500); t < L.t1; t += every || 500) { var p = null; for (var k = 0; k < L.log.length && L.log[k][0] <= t; k++) p = L.log[k][1]; if (!p) continue; var n = 0; for (k = 0; k < p.sec.length && p.sec[k][0] <= t; k++) n = p.sec[k][1]; o.push([Math.round(t - t0), Math.floor(loadAt(p.pts, t) * 100), Math.round((t - t0) / (L.t1 - t0) * 100), n, Math.round((L.t1 - t) / 100) / 10]); } return o; };
  L.fail = function (err) {
    if (L.stage === 'done' || L.failed) return; L.failed = true; var t = now(), s = L.at(t); over = true; draw({ pts: [[t, s], [t + 1, s]], sec: [[t, 0]] }); el.dataset.stage = 'fail';   // the bar stops where it is
    $('.ld-st').innerHTML = '<span class="en">Could not load the scene · <a href="">Retry</a></span><span class="fa" lang="fa" dir="rtl">صحنه بار نشد · <a href="">دوباره</a></span>';
    var a = el.querySelectorAll('a'); for (var i = 0; i < a.length; i++) a[i].onclick = function (e) { e.preventDefault(); location.reload(); };
    if (err) console.error(err);
  };
  L.setStage('dl');

  // ---- the first stage: the page's scripts (three.js included) and this place's scene, streamed here with real byte progress; then the page's module starts, and finds them in the browser's cache
  // a fresh copy each visit: the browser may hold an older scene.js (cached 10 min) that knows nothing of this overlay
  var entry = new URL('../assets/scene.js?v=' + Date.now().toString(36), location.href).href;
  var files = {}, R = H._r || 3.8, left = 0, started = false;   // R: decoded bytes per compressed byte, learnt
  var re = /(?:\bfrom|\bimport)\s*"(\.\/[^"]+\.js)"/g;
  var lre = new RegExp('(?:"' + id + '"|\\b' + id + ')\\s*:\\s*\\(\\)\\s*=>\\s*import\\("(\\./[^"]+\\.js)"\\)');
  function paint() {
    if (L.stage !== 'dl') return; var tot = 0, got = 0;
    for (var u in files) { var f = files[u]; tot += f.exp; got += f.done ? f.exp : Math.min(f.got, f.exp * 0.98); }
    tot = Math.max(tot, X.b); if (tot) L.work(0, Math.min(0.99, got / tot));   // (the files not found yet: as many bytes as last time)
  }
  var pending = 0;
  function get(u, isScene) {
    if (files[u]) return; var f = files[u] = { got: 0, exp: 0, done: false }; left++;
    fetch(u, { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error(r.status + ' ' + u);
      var n = +r.headers.get('content-length') || 0, enc = r.headers.get('content-encoding');
      f.exp = n ? (enc && enc !== 'identity' ? n * R : n) : 200000; f.enc = enc && n ? n : 0;
      if (!r.body || !r.body.getReader) return r.text();
      var rd = r.body.getReader(), parts = [], dec = new TextDecoder();
      return (function pump() {
        return rd.read().then(function (x) {
          if (x.done) { parts.push(dec.decode()); return parts.join(''); }
          f.got += x.value.length; parts.push(dec.decode(x.value, { stream: true }));
          if (!pending) pending = requestAnimationFrame(function () { pending = 0; paint(); });
          return pump();
        });
      })();
    }).then(function (txt) {
      f.got = f.exp = txt.length; f.done = true; L.bytes += txt.length; packed += f.enc || txt.length;
      if (f.enc) H._r = Math.round(txt.length / f.enc * 100) / 100;
      var m, base = u; re.lastIndex = 0;
      while ((m = re.exec(txt))) get(new URL(m[1], base).href);
      if (!isScene && (m = lre.exec(txt))) get(new URL(m[1], base).href, true);
    }).catch(function (e) { console.warn('loading: prefetch', e); }).then(function () { if (!--left) begin(); });
  }
  // the page's own module; by now its files are in the cache (if the prefetch failed, it simply fetches them itself)
  function begin() {
    if (started) return; started = true;
    var t = now(); L.got.dl = t - t0; L.tDl = t; if (packed && t - t0 > 500) { var y = packed / (t - t0 - 250); H._v = Math.round(H._v ? 0.4 * H._v + 0.6 * y : y); }
    L.setStage('build'); L.work(1, 0.001);
    // one painted frame first, so that the plan is with the compositor before the scene's build blocks the page
    drawn = -1e9; requestAnimationFrame(function () { requestAnimationFrame(function () {
      var s = document.createElement('script'); s.type = 'module'; s.src = entry;
      s.onerror = function () { L.fail(new Error('could not load ' + entry)); };
      // safety: the module has run, the scene is on screen, but no one said so (an older page script): close anyway
      s.onload = function () { setTimeout(function () { if (L.stage !== 'build' && L.stage !== 'first' || L.failed || L.told || !document.querySelector('canvas')) return;
        L.end(false); el.classList.add('out'); setTimeout(function () { el.remove(); }, 340); }, 8000); };
      document.body.appendChild(s);
    }); });
  }
  addEventListener('error', function (e) { if (!e.filename || /\/assets\//.test(e.filename)) L.fail(e.error || e.message); });
  try { get(entry); setTimeout(function () { if (!started) begin(); }, 60000); } catch (e) { begin(); }
})();
