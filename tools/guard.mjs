// The guard: is this scene heavier than it was? Run by tools/work/publish-part.sh at every publish; by hand while building:
//   node tools/guard.mjs <id>                     this tree against the scene's own table; nothing is written
//   node tools/guard.mjs <id> --write [--live origin/main] [--why "reason"]     as at a publish: a row in places/<id>/weight.csv, the list in places/<id>/shaders.json
// Counts decide, seconds only speak. It stops (code 3) only for a count that is over the limit (docs/PERFORMANCE.md) AND more than the noise above the scene's own best since the last written
// reason, AND still so in a second measuring, AND not explained by what the live version gained by itself since its last row (shared code). A place or a scene never measured: the limits themselves.
// Then the first minute (tools/guard/first.mjs): loading, and thirty seconds on foot on a slowed phone. Good enough passes; else what is live is measured in turn, and what is worse than live in two rounds of two is stopped (a row in places/<id>/first-minute.csv).
// Under the limit it says what grew and in which file. No browser here: it says so, code 0. The scene does not open in two tries, or a pending stop cannot be measured again: code 3.
import { execFileSync } from 'node:child_process'; import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync, symlinkSync, realpathSync, appendFileSync } from 'node:fs'; import { join } from 'node:path'; import { tmpdir } from 'node:os';
import { measure } from './guard/measure.mjs'; import { COUNTS, TRIS, TRIS_NOISE, SECONDS, room, FIRST, slower } from './guard/limits.js'; import { first, made, open, line } from './guard/first.mjs'; import { look, mirrors, sources } from './guard/source.mjs';
const argv = process.argv.slice(2), val = (k) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : ''), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const write = flag('--write'), live = val('--live'), why = val('--why').replace(/[,\n"]+/g, ' ').trim(), [id] = argv; if (!id) { console.log('node tools/guard.mjs <id> [--write] [--live <commit>] [--why "reason"]'); process.exit(2); }
const CSV = `places/${id}/weight.csv`, MIN = `places/${id}/first-minute.csv`, LIST = `places/${id}/shaders.json`, HEAD = 'when,early,shaders,draws,sheets_mb,shapes_mb,reads,tris_k,first_s,stop_ms,load,calm,why', t0 = Date.now(), say = (...a) => console.log('WEIGHT', ...a), num = (x) => +(+x).toFixed(1);

// one measuring as one row; triangles by place: "opening:1637;hall:812;^40 m:1192" (^: from above)
const kind = (at) => (at === 'opening' ? 'opening' : at.startsWith('^') ? 'high' : 'walk'), where = (at) => (at === 'opening' ? 'in the opening view' : at.startsWith('^') ? `from above (${at.slice(1)})` : `at ${at}`);
const rowOf = (o) => ({ early: o.early, shaders: o.shaders, draws: Math.max(...o.places.map((p) => p.draws)), sheets: num(o.tex), shapes: num(o.buf), reads: Object.values(o.reads).reduce((a, b) => a + b, 0), tris: Object.fromEntries([...o.places.map((p) => [p.at, p.tris]), ...o.high.map((p) => [`^${p.at}`, p.tris])].map(([k, n]) => [k.replace(/[:;,]/g, ' '), Math.round(n / 1000)])), first: num(o.first / 1000), stop: o.stop[0]?.ms || 0, load: o.load, calm: o.calm ? 1 : 0 });
const read = () => (existsSync(CSV) ? readFileSync(CSV, 'utf8').trim().split('\n').slice(1).map((l) => { const [when, early, shaders, draws, sheets, shapes, reads, tris, first, stop, load, calm, why] = l.split(','); return { when, early: +early, shaders: +shaders, draws: +draws, sheets: +sheets, shapes: +shapes, reads: +reads, tris: Object.fromEntries(tris.split(';').map((q) => q.split(':')).map(([k, n]) => [k, +n])), first: +first, stop: +stop, load: +load, calm: +calm, why }; }).filter((r) => Number.isFinite(r.shaders) && Number.isFinite(r.shapes)) : []);   // (a cut line counts as none)
// what is heavier in `now` than in `was`: [{ key, text, over, by }]; share: how much of the noise is allowed
function heavier(now, was, share = 1) {
  const L = []; for (const [k, [name, unit, most, s, least]] of Object.entries(COUNTS)) if (now[k] - was[k] > room(s, least, was[k]) * share) L.push({ key: k, text: `${name} ${was[k]} -> ${now[k]}${unit} (limit ${most})`, over: now[k] > most });
  for (const [k, n] of Object.entries(now.tris)) if (k in was.tris && n - was.tris[k] > room(...TRIS_NOISE, was.tris[k]) * share) L.push({ key: k, text: `triangles ${where(k)} ${was.tris[k]} -> ${n} thousand (limit ${TRIS[kind(k)]})`, over: n > TRIS[kind(k)] }); return L;
}
// the least of each since the last written reason; a row counted while things still arrived counts only where there is no other
const least = (rows) => { const all = rows.slice(Math.max(0, rows.findLastIndex((r) => r.why))), still = all.filter((r) => r.calm || r.why), L = still.length ? still : all, b = { tris: {} }; for (const k of Object.keys(COUNTS)) b[k] = Math.min(...L.map((r) => r[k])); for (const r of L) for (const [k, n] of Object.entries(r.tris)) b.tris[k] = Math.min(b.tris[k] ?? n, n); return b; };
// what live gained by itself since the last row, taken off
const less = (now, gain) => ({ ...now, ...Object.fromEntries(Object.keys(COUNTS).map((k) => [k, now[k] - Math.max(0, gain[k] || 0)])), tris: Object.fromEntries(Object.entries(now.tris).map(([k, n]) => [k, n - Math.max(0, gain.tris[k] || 0)])) });
const both = (a, b, f) => ({ ...a, ...Object.fromEntries(Object.keys(COUNTS).map((k) => [k, f(a[k], b[k])])), tris: Object.fromEntries(Object.entries(a.tris).map(([k, n]) => [k, f(n, b.tris[k] ?? n)])) });
const overs = (r) => [...Object.entries(COUNTS).filter(([k, q]) => r[k] > q[2]).map(([k, [name, unit, most]]) => `${name} ${r[k]}${unit} (${most})`), ...Object.entries(r.tris).filter(([k, n]) => n > TRIS[kind(k)]).map(([k, n]) => `triangles ${where(k)} ${n} thousand (${TRIS[kind(k)]})`)];
// which files the growth comes from: the same figure by file, then and now
function files(key, o, was) {
  const now = key in COUNTS ? null : (o.places.find((p) => p.at.replace(/[:;,]/g, ' ') === key) || o.high.find((p) => `^${p.at}` === key))?.files, old = was?.files?.[key];
  const by = (a, b, unit, div) => Object.entries(a).map(([f, n]) => [f, n - (b?.[f] || 0)]).filter((q) => q[1] / div >= (unit === 'k' ? 3 : 1)).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([f, n]) => `${f} +${Math.round(n / div)}${unit}`).join(', ');
  if (now) return old ? by(now, old, 'k', 1000) : `largest: ${by(now, {}, 'k', 1000).replace(/\+/g, '')}`;
  if (key === 'sheets') return was ? by(o.sheetsBy, was.sheets, ' MB', 1) : ''; if (key === 'reads') return Object.entries(o.reads).map(([f, n]) => `${f} ${n} times`).join(', ');
  if (key === 'early' || key === 'shaders') { const L = fresh(o, was).filter((q) => key === 'shaders' || q.early); return count(L); } return '';
}
const count = (L) => { const m = {}; for (const q of L) { const k = `${q.file}${q.name ? ` (${q.name})` : ''}`; m[k] = (m[k] || 0) + 1; } return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => (n > 1 ? `${n} x ${k}` : k)).join(', '); };
// by text when only a few differ; else (a shared text changed, all marks are new) by number for each file and surface
const fresh = (o, was) => { if (!was) return []; const old = new Set(was.shaders.map((q) => q.mark)), L = o.list.filter((q) => !old.has(q.mark)); if (L.length <= 12) return L; const n = {}; for (const q of was.shaders) n[q.file + q.name] = (n[q.file + q.name] || 0) + 1; return o.list.filter((q) => !(n[q.file + q.name]-- > 0)); };

const undo = [], tidy = () => { for (const f of undo.splice(0).reverse()) try { f(); } catch { /* */ } }; for (const k of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(k, () => { tidy(); process.exit(1); });
let rows = [], best = null, was = null, o = null, code = 0, pending = false;
// the live version's files in a folder of its own
const liveTree = () => { const d = realpathSync(mkdtempSync(join(tmpdir(), 'guard-live-'))), tree = join(d, 't'); undo.push(() => { try { execFileSync('git', ['worktree', 'remove', '--force', tree], { stdio: 'ignore' }); } catch { /* */ } rmSync(d, { recursive: true, force: true }); execFileSync('git', ['worktree', 'prune']); });
  try { execFileSync('git', ['worktree', 'add', '-q', '--detach', tree, live], { timeout: 120000 }); symlinkSync(realpathSync('node_modules'), join(tree, 'node_modules')); for (const f of ['build.mjs', 'cook', 'guard']) { rmSync(join(tree, 'tools', f), { recursive: true, force: true }); execFileSync('cp', ['-R', `tools/${f}`, join(tree, 'tools', f)]); } return tree; } catch (e) { tidy(); throw e; } };
const other = async (at) => {   // what is live now, by the same tool, at the same places
  const tree = liveTree();
  try {
    const a = await measure(tree, id, { spots: at }); was ||= { files: Object.fromEntries([...a.places.map((p) => [p.at.replace(/[:;,]/g, ' '), p.files]), ...a.high.map((p) => [`^${p.at}`, p.files])]), sheets: a.sheetsBy, shaders: a.list, areas: a.areas }; return a.calm ? rowOf(a) : both(rowOf(a), rowOf(await measure(tree, id, { spots: at })), Math.max); } finally { tidy(); }
};
// The first minute: what is worse than what is live, in both rounds (now, live, live, now: the better of the two now against the worse of the two live)
async function minute() {
  let b = null; const ends = []; try {
    const A = made('.', id); ends.push(A.end); b = await open(); const go = (d) => first(d, id, { browser: b }), now = [await go(A.dist)], was = []; let bad = [];
    if (live && slower(now[0], { fps: Infinity, stop: 0, late: 0 }).length) { try { execFileSync('git', ['cat-file', '-e', `${live}:src/scenes/${id}.js`], { stdio: 'ignore' }); } catch { was.push(null); }
      if (!was.length) { const B = made(liveTree(), id); ends.push(B.end); was.push(await go(B.dist)); if (slower(now[0], was[0]).length) { say(id, `the first minute looks slower than live (${line(now[0])}; live ${line(was[0])}): both once more`); was.push(await go(B.dist)); now.push(await go(A.dist)); bad = slower(best2(now), worst2(was)); } } }
    const n = best2(now), w = was[0] ? worst2(was) : null; say(id, `first minute on a slowed phone: ${line(n)}${w ? `; live: ${line(w)}` : ''}${n.left ? `; ${n.left} parts still on their way at its end` : ''}`);
    const lag = slower(n, { fps: Infinity, stop: 0, late: 0 }); if (lag.length) say(id, `not smooth yet (${lag.map((k) => `${FIRST[k][0]} ${Math.round(n[k])}, wanted ${FIRST[k][2]}`).join('; ')}), most by ${n.by.map(([k, q]) => `${k} ${q} ms`).join(', ')}; stops at ${n.top.map((q) => `${q[0]} s: ${q[1]} ms`).join(', ')}`);
    return { n, w, bad };
  } catch (e) { say(id, 'its first minute could not be measured, so nothing is said about it:', String(e.message || e).slice(0, 200)); return null; } finally { await b?.close().catch(() => {}); for (const f of ends) f(); tidy(); }
}
const pick = (L, up) => (L.length < 2 ? L[0] : { ...L[0], ...Object.fromEntries(['fps', 'stop', 'late', 'load', 'step'].map((k) => [k, Math[(k === 'fps') === up ? 'max' : 'min'](L[0][k], L[1][k])])) }), best2 = (L) => pick(L, true), worst2 = (L) => pick(L, false);
const shut = (e) => /Timeout|has been closed|crashed/i.test(String(e.message || e)) && !/launch/i.test(String(e.message || e));   // the scene did not open, not: no browser here
const twice = async (spots) => { try { return await measure('.', id, { spots }); } catch (e) { if (!shut(e)) throw e; say(id, 'did not open in time, tried once more'); return measure('.', id, { spots }); } };
try {
  try { rows = read(); was = existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')) : null; } catch (e) { say(id, `its table or list cannot be read (${String(e.message).slice(0, 100)}): begun anew`); was = null; }
  best = rows.length ? least(rows) : null; o = await twice(was && { spots: was.spots, areas: was.areas, mid: was.mid }); if (o.errors.length) say(id, 'errors in the page:', o.errors.slice(0, 3).join(' | '));
  const at = { spots: o.spots, also: o.fresh, mid: o.mid }, isLive = live && (() => { try { execFileSync('git', ['cat-file', '-e', `${live}:src/scenes/${id}.js`], { stdio: 'ignore' }); return true; } catch { return false; } })();
  let now = rowOf(o), last = rows.at(-1), there = null;
  if (!best && isLive && overs(now).length) { say(id, 'no table yet, and over a limit: what is live is measured to compare with'); pending = true; best = last = there = await other(at); }
  // a place (or a whole scene) that has no figure yet: the limit itself
  const unknown = (r) => Object.entries(r.tris).filter(([k, n]) => (best ? !(k in best.tris) : live && !isLive) && n > TRIS[kind(k)] + room(...TRIS_NOISE, TRIS[kind(k)])).map(([k, n]) => ({ key: k, text: `triangles ${where(k)} ${n} thousand (limit ${TRIS[kind(k)]}), never measured before`, over: true })), all = (r) => [...(best ? heavier(r, best) : live && !isLive ? heavier(r, { ...Object.fromEntries(Object.entries(COUNTS).map(([k, q]) => [k, q[2]])), tris: {} }) : []), ...unknown(r)];
  let L = all(now), stop = L.filter((q) => q.over);
  if (stop.length) {   // never on one measuring alone
    pending = true; say(id, `${stop.length} over the limit and heavier than before: measured once more${isLive && !there ? ', and what is live as well' : ''}`); now = both(now, rowOf(await twice(at)), Math.min); L = all(now); stop = L.filter((q) => q.over);
    if (stop.length && isLive) { there ||= await other(at); const gain = both(there, last || there, (a, b) => a - b), left = new Set(all(less(now, gain)).filter((q) => q.over || q.key in now.tris || q.key in COUNTS).map((q) => q.key));
      for (const [k, n] of Object.entries(there.tris)) if (best && !(k in best.tris) && now.tris[k] - n <= room(...TRIS_NOISE, n)) left.delete(k);   // (new to the table, not to the site)
      stop = stop.filter((q) => left.has(q.key)); for (const q of L) if (q.over && !stop.includes(q)) { q.shared = true; q.text += ', but what is live gained the same: it came with shared code'; } }
  } pending = false;
  const O = overs(now);
  if (!best) say(id, 'first figures:', O.length ? `over the limit: ${O.join('; ')}` : 'within the limits');
  for (const q of L) { const f = files(q.key, o, was); say(id, stop.includes(q) ? 'HEAVIER:' : 'heavier:', q.text, f ? `\n         by ${f}` : ''); }
  if (best && !L.length) say(id, `not heavier than before${O.length ? `; still over the limit: ${O.join('; ')}` : ', within the limits'}`);
  const light = last && heavier(last, now); if (light?.length && !L.length) say(id, 'lighter:', light.map((q) => q.key).join(', '));
  if (was) { const N = fresh(o, was).filter((q) => q.early); if (N.length && !L.some((q) => q.key === 'early')) say(id, `shaders new in the opening: ${count(N)}`); }
  for (const h of o.high) { const F = Object.entries(h.fine).slice(0, 3); if (F.length) say(id, `finer than the screen from ${h.at} up:`, F.map(([f, n]) => `${f} ${Math.round(n / 1000)}k`).join(', ')); }
  if (last) for (const [k, [name, unit, times, from]] of Object.entries(SECONDS)) if (now[k] > from && now[k] > last[k] * times) say(id, `${name} ${last[k]} -> ${now[k]}${unit} (computer's load ${last.load} -> ${now.load}): seconds only speak, look at it if it stays`);
  for (const p of o.places) if (p.mirror > 1000) { say(id, `a mirror draws the place again while one stands still ${where(p.at)}: ${Math.round(p.mirror / 1000)} thousand triangles a picture`); break; }
  { const K = Object.entries(o.kept).filter((q) => q[1] >= 1), n = K.reduce((a, q) => a + q[1], 0); if (n > 40) say(id, `canvases kept in memory after they went to the card: ${Math.round(n)} MB, most by ${K.slice(0, 3).map(([f, m]) => `${f} ${Math.round(m)}`).join(', ')}`); }
  { const n = o.like.reduce((a, q) => a + q.n - 1, 0); if (n > 2) say(id, `${n} shaders differ from another only by numbers in their text (a number belongs into a uniform): ${o.like.slice(0, 4).map((q) => `${q.n} of ${q.names.join(', ') || '?'} in ${q.file}`).join('; ')}`); }
  for (const q of sources(id).flatMap((f) => [...look(f), ...mirrors(f)]).slice(0, 8)) say(id, `source ${q.file}:${q.line} ${q.what}: ${q.why}`);
  if (!o.calm) say(id, 'things were still arriving when it counted');
  if (stop.length && !why) { say(id, 'STOPPED: mend it, or publish with WHY="the reason" if the place is worth it (written into its table)'); code = 3; }
  if (write && !code) {
    if (!existsSync(CSV)) writeFileSync(CSV, HEAD + '\n');
    appendFileSync(CSV, [new Date().toISOString().slice(0, 16), now.early, now.shaders, now.draws, now.sheets, now.shapes, now.reads, Object.entries(now.tris).map((q) => q.join(':')).join(';'), now.first, now.stop, now.load, now.calm, stop.length ? why : L.some((q) => q.shared) ? 'shared code' : ''].join(',') + '\n');
    const top = (F) => Object.fromEntries(Object.entries(F).filter((q) => q[1] >= 1000)), J = (x) => JSON.stringify(x);
    writeFileSync(LIST, `{ "about": "written by tools/guard.mjs at each publish, not by hand: the shaders of the scene, and which file its triangles and sheets come from",\n "spots": ${J(o.spots || [])}, "areas": ${J(o.areas || [])},\n "sheets": ${J(Object.fromEntries(Object.entries(o.sheetsBy).map(([k, n]) => [k, num(n)])))},\n "files": {\n${[...o.places.map((p) => [p.at.replace(/[:;,]/g, ' '), p.files]), ...o.high.map((p) => [`^${p.at}`, p.files])].map(([k, F]) => `  ${J(k)}: ${J(top(F))}`).join(',\n')} },\n "shaders": [\n${o.list.map((q) => `  ${J({ ...q, early: q.early ? 1 : 0 })}`).join(',\n')}\n ] }\n`);
  }
} catch (e) {
  if ((pending || shut(e)) && !why) { say(id, `STOPPED: ${shut(e) ? 'the scene did not open in two tries' : 'over a limit, and the second measuring failed'} (${String(e.message || e).slice(0, 200)}); run it again, or WHY="the reason"`); code = 3; }
  else say(id, 'could not be measured, so nothing is said about it:', String(e.message || e).slice(0, 300));
}
tidy();
if (code !== 3) { const m = await minute(); if (m) {
  if (m.bad.length && !why) { say(id, `STOPPED: the first minute is worse than what is live (${m.bad.map((k) => `${FIRST[k][0]} ${Math.round(m.w[k])} -> ${Math.round(m.n[k])}${FIRST[k][1]}`).join('; ')}): build less while one walks (more steps, workers, or behind the loading page: FIRST in src/view.js), or WHY="the reason"`); code = 3; }
  if (write && code !== 3) { if (!existsSync(MIN)) writeFileSync(MIN, 'when,load_s,step_s,fps,stop_ms,late_ms,live_fps,live_stop_ms,live_late_ms,busy,why\n'); const c = (o) => [num(o.fps), Math.round(o.stop), Math.round(o.late)]; appendFileSync(MIN, [new Date().toISOString().slice(0, 16), num(m.n.load), num(m.n.step), ...c(m.n), ...(m.w ? c(m.w) : ['', '', '']), m.n.busy, m.bad.length ? why : ''].join(',') + '\n'); }
} }
say(id, `(${Math.round((Date.now() - t0) / 1000)} s${o ? `, one measuring ${o.took.build + o.took.run} s` : ''})`); process.exit(code);
