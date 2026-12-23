// Which map a visitor of a scene came from: 'home' (the main page, /, with the places marked `home` in places.js) or
// 'dev' (/dev/, all of them). Each map notes itself for the tab; a scene opened directly belongs to the main page if it
// stands there, else to /dev/.
const K = 'iran-scenes.from';
export function cameFrom(m) { try { sessionStorage.setItem(K, m); } catch { /* no storage: the referrer has to do */ } }
export function mapOf(p) {
  const own = p?.home ? 'home' : 'dev', root = new URL('../', location.href);
  let m = own;
  try {
    const r = document.referrer && new URL(document.referrer);
    if (r && r.origin === root.origin && r.pathname.startsWith(root.pathname)) {
      const at = r.pathname.slice(root.pathname.length).replace(/index\.html$/, '');
      m = at === '' ? 'home' : at === 'dev/' ? 'dev' : sessionStorage.getItem(K) || own;   // (from another scene or an about page: as before)
    }
  } catch { /* as if opened directly */ }
  if (m === 'home' && !p?.home) m = 'dev';
  cameFrom(m); return m;
}
