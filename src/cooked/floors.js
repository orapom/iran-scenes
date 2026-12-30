// The walking floors made beforehand, for phones (tools/cook/floors.mjs; README.md, "Walking floors"): <site>/cooked/floors/<id>-<hash>.bin, on its way with the scene's scripts.
// The file has a stretch for each state of the place (its places in the mark, floors.json), and only the one that is opened is fetched:
//   [length of the table, 4 bytes][table, JSON: { floors: [{ era, id, nx, nz, cell, gx0, gz0, box, low, at: [place, length], keys: [place, length, ground, solids, posts] }] }][pieces, deflated each]
// Not there, another code than the one checked, ?floors=0: explore mode reads the floors itself, as ever. ?floors=1 takes them on any device and whatever the mark says.
import { isPhone } from '../fit.js'; import { inflate, site } from './pack.js';
const FRESH = typeof __FLOORS__ === 'undefined' ? {} : __FLOORS__, ask = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('floors') : null, on = new Set(), asked = new Map();
// the grid of one floor, made in a worker of its own (it lives a moment only; the shared ones of beside.js are busy with the scene's parts just now), or where there is none on the page, in small bits
async function grid(f) {
  const job = await import('./floors.job.js'), args = [f.piece, f.nx, f.nz, f.per]; let w = null, u = '';
  if (new URLSearchParams(location.search).get('beside') !== '0') try {
    u = URL.createObjectURL(new Blob([`const m = import(${JSON.stringify(job.url)}); onmessage = async ({ data }) => { try { const r = await (await m).run(...data); postMessage([r], [r.H.buffer, r.blk.buffer]); } catch (e) { postMessage([null, String(e)]); } };`], { type: 'text/javascript' })); w = new Worker(u);
    return await new Promise((ok, no) => { w.onerror = (e) => { e.preventDefault?.(); no(new Error(e.message)); }; w.onmessage = ({ data: [r, err] }) => (r ? ok(r) : no(new Error(err))); w.postMessage(args); });
  } catch (e) { console.warn('floors: no worker:', e.message); } finally { w?.terminate(); if (u) URL.revokeObjectURL(u); }
  return job.run(...args, () => new Promise((r) => setTimeout(r)));
}
export function floorsEarly(id, opts) {   // (as the page opens; its first state when none is named)
  const F = FRESH[id]; if (ask === '0' || !F || (ask !== '1' && (F.old || !isPhone(opts)))) return null; on.add(id); return floorsHere(id, opts?.era ?? Object.keys(F.eras)[0]);
}
export function floorsHere(id, era) {   // { done, floors } or null; what was not asked for when the page opened is not asked for at all
  const F = FRESH[id], at = F?.eras[era ?? '']; if (!at || !on.has(id)) return null; const k = `${id} ${era ?? ''}`; if (asked.has(k)) return asked.get(k);
  const me = { done: false, floors: [], t: performance.now(), ms: 0 }, whole = Object.values(F.eras).filter(Boolean).length < 2; asked.set(k, me);
  (async () => {
    const r = await fetch(site(`cooked/floors/${F.file}`), whole ? {} : { headers: { range: `bytes=${at[0]}-${at[0] + at[1] - 1}` } }); if (!r.ok) throw new Error(`${id}: ${r.status}`);
    let b = new Uint8Array(await r.arrayBuffer()); if (r.status !== 206) b = b.subarray(at[0], at[0] + at[1]); if (b.length !== at[1]) throw new Error(`${id}: not whole`);
    const n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), T = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), cut = ([a, l]) => b.subarray(4 + n + a, 4 + n + a + l), L = [];
    for (const f of T.floors) { const k = await inflate(cut(f.keys)), K = new Uint32Array(k.buffer, 0, k.length >> 2), [, , g, s] = f.keys; L.push({ ...f, ground: new Set(K.subarray(0, g)), solids: new Set(K.subarray(g, g + s)), posts: new Set(K.subarray(g + s)), piece: new Blob([cut(f.at)]), grid: null, on: null, open() { return this.on ??= grid(this).then((g) => { this.grid = g; this.piece = null; }, (e) => { console.warn('floors:', this.id, e.message); this.bad = true; }); } }); }   // (a floor of many cells is 25 MB unpacked: only once somebody wants it)
    me.floors = L; await L[0]?.open(); me.ms = Math.round(performance.now() - me.t); if (typeof window !== 'undefined') window.__floors = me;
  })().catch((e) => { console.warn('floors:', e.message); }).finally(() => { me.done = true; });
  return me;
}
