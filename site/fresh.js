// A page opened just before the site was updated asks for scripts the update removed (their names carry a hash): 404.
// tools/build.mjs puts this file inline at the top of every page and ends every lazy import of our own chunks with
// .catch(globalThis.__fresh?.(chunk, import.meta.url)): so every lazy load is covered, in the scenes and libraries too.
// When such a load fails and the server really says "gone" (not offline, not an error inside the module), the page says so
// and reloads itself, once per page and session. While exploring, or when it has already reloaded, it offers a button
// instead; a chunk still missing after a reload is left alone, so nothing loops. The failed import still rejects as before.
(function () {
  var K = 'iran-scenes.fresh:' + location.pathname, busy = false, note = null;
  // the chunks this page already reloaded for in this session; null: no session storage, so never reload by itself
  function seen() { try { sessionStorage.setItem(K + '?', '1'); sessionStorage.removeItem(K + '?'); return JSON.parse(sessionStorage.getItem(K)) || []; } catch (e) { return null; } }
  function remember(u) { try { var s = seen() || []; if (s.indexOf(u) < 0) s.push(u); sessionStorage.setItem(K, JSON.stringify(s)); } catch (e) {} }
  var exploring = function () { return document.body.classList.contains('exploring'); };
  function gone(u) { return fetch(u, { method: 'HEAD', cache: 'no-store' }).then(function (r) { return r.status === 404 || r.status === 410; }, function () { return false; }); }
  // the page's own scripts have fixed names and may sit in the browser's cache for minutes: fetch them anew, then reload
  function reload() {
    var own = [].map.call(document.querySelectorAll('script[type=module][src]'), function (s) { return fetch(s.src, { cache: 'reload' }).catch(function () {}); });
    var go = function () { location.reload(); };
    Promise.race([Promise.all(own), new Promise(function (r) { setTimeout(r, 4000); })]).then(go, go);
  }
  function show(button, u) {
    if (note) note.remove();
    note = document.createElement(button ? 'button' : 'div'); note.className = 'fresh'; if (button) note.type = 'button'; else note.setAttribute('role', 'status');
    note.style.cssText = 'position:fixed;z-index:60;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);max-width:92vw;padding:9px 16px;border:1px solid rgba(255,255,255,.35);border-radius:22px;background:rgba(16,20,27,.86);color:#f3f1ea;font:500 14px/1.6 Vazirmatn,Vazir,Tahoma,system-ui,sans-serif;text-align:center' + (button ? ';cursor:pointer;white-space:nowrap' : ';width:max-content');
    note.innerHTML = button ? '<span lang="fa" dir="rtl">تازه شد، بارگذاری دوباره</span> <span lang="en" dir="ltr">· Updated, reload</span>'
      : '<span lang="fa" dir="rtl">سایت تازه شد؛ صفحه دوباره باز می‌شود و چیزی از دست نمی‌رود</span><br><span lang="en" dir="ltr">Updated: reloading, nothing is lost</span>';
    if (button) note.onclick = function () { note.disabled = true; remember(u); reload(); };
    document.body.appendChild(note);
  }
  function stale(u) {
    if (busy) return; var s = seen();
    if (s && s.indexOf(u) >= 0) { console.warn('still missing after a reload:', u); return; }
    if (!s || s.length || exploring()) { busy = true; show(true, u); return; }
    busy = true; show(false);
    setTimeout(function () { if (exploring()) { show(true, u); return; } remember(u); reload(); }, 1500);
  }
  window.__fresh = function (chunk, base) {
    return function (err) { var u = new URL(chunk, base).href; gone(u).then(function (g) { if (g) stale(u); }); throw err; };
  };
  // the page's own script did not start: an older copy of it from the cache, asking for a removed chunk
  addEventListener('error', function (e) {
    var s = e.target; if (!s || s.tagName !== 'SCRIPT' || s.type !== 'module' || !s.src) return;
    fetch(s.src, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var re = /(?:\bfrom|\bimport)\s*"(\.\/[^"]+\.js)"/g, m, us = []; while ((m = re.exec(t))) us.push(new URL(m[1], s.src).href);
      return Promise.all(us.map(gone)).then(function (g) { var i = g.indexOf(true); if (i >= 0) stale(us[i]); });
    }).catch(function () {});
  }, true);
})();
