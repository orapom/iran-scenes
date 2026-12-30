// Starts a measuring run (src/numbers.js) on a phone that hangs on the cable, waits, and writes what it found to a file.
//   node tools/phone-run.mjs <scene id> [--kind short|full|high|high-plain|cook|pace] [--base https://...] [--out file.json] [--serial <adb serial, when more than one hangs there>] [--local <port>: the phone reads the build served on this computer] [--minutes 30] [--query night=1]
//   node tools/phone-run.mjs rust [--query plan=workers | plan=split: where the gain comes from, eight runs, --minutes 20]   the comparison at /rust/: one hall by Rust and by JavaScript, four runs in turn (about five minutes); figures as that page shows them
//   node tools/phone-run.mjs rust/imam-reza                the same for a whole place, about twelve minutes (--minutes 30)
//   node tools/phone-run.mjs <scene id> --port 9333        a Chrome on this computer with a remote port and a profile of its own, to test this tool
// On the phone, once, by hand: USB debugging allowed, Chrome in front, the screen unlocked. Nothing is installed, no setting changed.
// It touches ONE tab, which it opens itself: /json/new (on Android Target.createTarget) gives its id, and only that id is ever used. It never asks for the list of tabs, so it cannot see the others; it looks at
// the tab only while our own site is in it; it takes no picture. What it writes holds the phone's model: keep it out of the repo (default: .work/phone-runs/, ignored by git).
import { execFileSync } from 'node:child_process'; import { existsSync, mkdirSync, writeFileSync } from 'node:fs'; import { dirname } from 'node:path';
import { textOf } from '../src/numbers/text.js'; import { pairText } from '../src/numbers/pair.js'; import { deviceText } from '../src/numbers/store.js';
const A = process.argv.slice(2), val = (k, d) => (A.includes(k) ? A.splice(A.indexOf(k), 2)[1] : d), local = val('--local'), kind = val('--kind', 'short'), base = (local ? `http://localhost:${local}` : val('--base', 'https://orapom.github.io/iran-scenes')).replace(/\/$/, ''), more = val('--query', ''), minutes = +val('--minutes', kind === 'short' ? 10 : 30), desk = val('--port'), asked = val('--serial'), out = val('--out'), [id] = A;
const KIND = { short: '', full: '&full=1', high: '&full=1&high=1', 'high-plain': '&full=1&high=1&far=0', cook: '&pair=cook&start=1', pace: '&pair=pace&start=1' }, end = (say, code = 1) => { console.error(say); process.exitCode = code; throw new Error('end'); };
const ADB = existsSync('/opt/homebrew/bin/adb') ? '/opt/homebrew/bin/adb' : 'adb', sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let undo = [], serial = null, tab = null, http = null, ws = null;
const adb = (...a) => execFileSync(ADB, [...(serial ? ['-s', serial] : []), ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

async function main() {
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(id || '') || !(kind in KIND)) end('node tools/phone-run.mjs <scene id> [--kind short|full|high|high-plain|cook|pace] (the head of this file says more)', 2);
  if (!/^(https:\/\/orapom\.github\.io\/iran-scenes|http:\/\/localhost:\d+)$/.test(base)) end('Only our own site is opened: the published one, or a build served on this computer.', 2);
  let port = desk; if (!port) {
    const L = adb('devices').split('\n').slice(1).map((l) => l.split('\t')).filter((l) => l[1]), ready = L.filter((l) => l[1] === 'device');
    if (!ready.length) end(L.length ? 'A phone hangs there but has not allowed this computer yet: unlock it and accept "Allow USB debugging".' : 'No phone on the cable; nothing was done.');
    if (ready.length > 1 && !asked) end(`${ready.length} devices hang there: say which with --serial (adb devices names them).`); if (asked && !ready.some((l) => l[0] === asked)) end('That device is not there.'); serial = asked || ready[0][0];
    port = adb('forward', 'tcp:0', 'localabstract:chrome_devtools_remote'); undo.push(() => adb('forward', '--remove', `tcp:${port}`)); if (local) { adb('reverse', `tcp:${local}`, `tcp:${local}`); undo.push(() => adb('reverse', '--remove', `tcp:${local}`)); }
  }
  http = `http://127.0.0.1:${port}`; const url = `${base}/${id}/?numbers=1${KIND[kind]}&auto=1&date=2026-12-22&time=12:00${more && `&${more}`}`, origin = new URL(base).origin;
  let r; try { r = await fetch(`${http}/json/new?${encodeURIComponent(url)}`, { method: 'PUT', signal: AbortSignal.timeout(15000) }); } catch { end('Chrome does not answer: open it on the phone, in front, and try again.'); }
  // Chrome on Android refuses /json/new (500, seen on 159): there the browser's own line makes the tab, and gives its id just the same
  tab = r.ok ? (await r.json()).id : await made(url); if (!tab) end(`Chrome would not open a tab (${r.status}).`); const at = `ws://127.0.0.1:${port}/devtools/page/${tab}`;
  ws = new WebSocket(at); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('no line to our tab')); }); let n = 0; const wait = new Map(); let died = 0, closed = false;
  ws.onclose = () => { closed = true; for (const f of wait.values()) f(null); wait.clear(); }; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Inspector.targetCrashed') died++; else if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); } };
  const send = (method, params = {}) => new Promise((ok) => { const k = ++n; const done = setTimeout(() => { wait.delete(k); ok(null); }, 20000); wait.set(k, (m) => { clearTimeout(done); ok(m); }); ws.send(JSON.stringify({ id: k, method, params })); });
  // only while our own site is in the tab: anything else that may be there by now is left unread
  const look = async (js) => { const m = await send('Runtime.evaluate', { expression: `location.origin === ${JSON.stringify(origin)} ? JSON.stringify(${js}) : '"away"'`, returnByValue: true, awaitPromise: true }); const v = m?.result?.result?.value; return typeof v === 'string' ? JSON.parse(v) : null; };
  await send('Inspector.enable'); console.log(`${id}, ${kind}: opened; up to ${minutes} minutes`); const t0 = Date.now(); let had = '', seen = 0, away = 0, mute = 0;
  while (Date.now() - t0 < minutes * 60000) {
    await sleep(2000); if (closed) end('Our tab was closed on the phone; nothing more to read.');
    if (died > seen) { seen = died; console.log('the browser ended the page: opened again, the run goes on'); await send('Page.reload'); await sleep(3000); continue; }
    const s = await look('window.__measuring || null'); if (s === 'away') { if (++away > 5) end('Another site is in our tab now: left alone.'); continue; } if (!s) { if (++mute === 30) console.log('(no sign of the page for a minute: is the phone unlocked and Chrome in front?)'); continue; } mute = away = 0;
    const say = `${s.phase || ''}${s.of ? ` (${s.at + 1} of ${s.of})` : ''}${s.hidden ? ', HIDDEN: unlock the phone and bring the tab to the front' : ''}`; if (say !== had && !s.done) { had = say; console.log(`${Math.round((Date.now() - t0) / 1000)} s ${say}`); }
    if (!s.done) continue;
    const res = await look('window.__numbers'), d = await look('window.__device || null'), file = out || `.work/phone-runs/${id.replace("/", "-")}-${kind}-${new Date().toISOString().slice(0, 16).replace(/:/g, '')}.json`;
    mkdirSync(dirname(file), { recursive: true }); const text = res.rust ? res.text : `${d ? `${deviceText(d)}\n` : ''}${res.what ? pairText(res) : textOf(`${id}${kind === 'full' ? ', full' : kind.startsWith('high') ? `, ${kind}` : ''}`, res)}`; writeFileSync(file, JSON.stringify({ id, kind, crashes: died, device: d, result: res, text }, null, 1)); console.log(`${text}\n\nwritten: ${file}`); return;
  }
  end(`No end within ${minutes} minutes; the run stays in the phone's browser and goes on when /phone/ is opened there.`);
}
async function made(url) {
  const v = await (await fetch(`${http}/json/version`)).json(), b = new WebSocket(`${http.replace('http', 'ws')}${new URL(v.webSocketDebuggerUrl || 'ws://x/devtools/browser').pathname}`); await new Promise((ok, no) => { b.onopen = ok; b.onerror = () => no(new Error('no line to the browser')); });
  const id = await new Promise((ok) => { setTimeout(() => ok(null), 15000); b.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id === 1) ok(m.result?.targetId || null); }; b.send(JSON.stringify({ id: 1, method: 'Target.createTarget', params: { url } })); }); b.close(); return id;
}
// our tab is closed, the line taken down, whatever happened
const tidy = async () => { if (tab) await fetch(`${http}/json/close/${tab}`, { signal: AbortSignal.timeout(5000) }).catch(() => {}); tab = null; try { ws?.close(); } catch { /* gone */ } for (const f of undo.splice(0)) try { f(); } catch { /* unplugged */ } };
process.on('SIGINT', async () => { await tidy(); process.exit(130); });
try { await main(); } catch (e) { if (e.message !== 'end') { console.error(String(e.message || e).slice(0, 300)); process.exitCode = 1; } } await tidy(); process.exit();
