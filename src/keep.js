// What a device has made once, kept for the next visit (IndexedDB; called in workers only, so the page never waits for it).
// The key is the address of the script that makes it, which holds a hash of that script and of all it uses: after a new version of the site nothing old can come back, and what
// an older version left is thrown away as soon as its successor is written. At most MOST for the whole site, what was used longest ago goes first. A browser that
// refuses (a private window, no room), or one that clears it: nothing is said, the thing is made again.
// Kept is only what takes clearly longer to make than to read, on this very device: both are measured as they happen.
const MOST = 150 * 1048576, DAY = 864e5, GAIN = 2;   // bytes; how many times longer making must take than reading
let db = null, now = null, dead = false, pace = 80 * 1048.576;   // bytes a ms the device reads (a first guess: 80 MB/s; then as seen)
const ask = (q) => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const open = () => (db ??= (async () => {
  const q = indexedDB.open('iran-scenes.made', 1); q.onupgradeneeded = () => { q.result.createObjectStore('things'); q.result.createObjectStore('about', { keyPath: 'key' }); };
  const d = await Promise.race([ask(q), new Promise((_, no) => setTimeout(no, 3000, new Error('no answer')))]); d.onversionchange = () => { d.close(); dead = true; }; const p = await ask(d.transaction('about').objectStore('about').get('pace')); if (p) pace = p.v; return now = d;
})().catch((e) => { dead = true; throw e; }));
const names = (from, args) => { const file = from.split('/').pop(), a = JSON.stringify(args); return { key: `${file} ${a}`, kin: `${file.replace(/-[A-Z0-9]{8}(?=\.js$)/, '')} ${a}` }; };

export async function look(from, args) {
  if (dead || !/-[A-Z0-9]{8}\.js$/.test(from)) return null;   // (a script without a hash in its name says nothing of its age)
  try {
    const d = await open(), { key } = names(from, args), t = performance.now(), T = d.transaction(['things', 'about']), [r, a] = await Promise.all([ask(T.objectStore('things').get(key)), ask(T.objectStore('about').get(key))]); if (!r || !a) return null;
    const ms = Math.max(0.2, performance.now() - t); if (a.bytes > 262144) { pace = pace * 0.7 + 0.3 * a.bytes / ms; }
    if (Date.now() - a.at > DAY / 4) d.transaction('about', 'readwrite').objectStore('about').put({ ...a, at: Date.now() }); return r;
  } catch { return null; }
}
let timer = 0;
export function put(from, args, r, ms, bytes) {   // (the browser copies the numbers before this comes back: they may be given away right after)
  if (dead || !/-[A-Z0-9]{8}\.js$/.test(from) || ms < 3 || ms < GAIN * bytes / pace) return Promise.resolve(false); const { key, kin } = names(from, args);
  const store = (d) => new Promise((ok, no) => { const T = d.transaction(['things', 'about'], 'readwrite'); T.objectStore('things').put(r, key); T.objectStore('about').put({ key, kin, bytes, ms: Math.round(ms), at: Date.now() }); T.oncomplete = () => ok(true); T.onabort = T.onerror = () => no(T.error); });
  const p = now ? store(now) : Promise.reject(new Error('not open')); clearTimeout(timer); timer = setTimeout(tidy, 1500); return p.catch(() => false);
}
// after some writing: what an older version made of the same things goes, then the oldest over the ceiling
async function tidy() {
  try {
    const d = await open(), T = d.transaction(['things', 'about'], 'readwrite'), A = T.objectStore('about'), things = T.objectStore('things'), all = (await ask(A.getAll())).filter((a) => a.kin), last = new Map(), drop = (a) => { A.delete(a.key); things.delete(a.key); a.gone = true; };
    for (const a of all) { const b = last.get(a.kin); if (!b || a.at >= b.at) { if (b) drop(b); last.set(a.kin, a); } else drop(a); }
    let sum = 0; for (const a of all.filter((x) => !x.gone).sort((x, y) => y.at - x.at)) if ((sum += a.bytes) > MOST) drop(a); A.put({ key: 'pace', v: pace });
  } catch { /* next time */ }
}
