// At most 3 test browsers at once on this computer, over all sessions (owner, 23 Dec 2026). Playwright's launch waits here for
// a free place, first with a line on stderr, and gives it back when the browser closes or its process ends.
//   install:  node tools/work/browser-cap.cjs install [node_modules ...]   (once per node_modules, again after an npm install)
//   remove:   node tools/work/browser-cap.cjs remove  [node_modules ...]
//   limit:    node tools/work/browser-cap.cjs limit 4      status: node tools/work/browser-cap.cjs status
//   without:  BROWSER_CAP=0 node script.mjs
// It never blocks for ever: a place is free again when its process is gone or after 10 minutes, and after 4 minutes of waiting
// the browser opens anyway. A script that opens a second browser of its own does not wait for it.
const fs = require('fs'), os = require('os'), path = require('path');
const DIR = process.env.BROWSER_CAP_DIR || path.join(os.tmpdir(), 'iran-scenes-browsers'), HOLD = 600e3, WAIT = 240e3;
const limit = () => { try { return +fs.readFileSync(path.join(DIR, 'limit'), 'utf8') || 3; } catch { return 3; } };
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const read = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const age = (f) => { try { return Date.now() - fs.statSync(f).mtimeMs; } catch { return 0; } };
let mine = null, open = 0;

function grab() {
  for (let i = 1, n = limit(); i <= n; i++) {
    const f = path.join(DIR, `place-${i}`);
    for (let k = 0; k < 2; k++) {
      try { fs.writeFileSync(f, JSON.stringify({ pid: process.pid, at: Date.now(), cwd: process.cwd() }), { flag: 'wx' }); return f; } catch (e) {
        if (e.code !== 'EEXIST') throw e;
        const h = read(f); if (h ? alive(h.pid) && Date.now() - h.at < HOLD : age(f) < 5000) break;   // taken (or just being written)
        try { fs.unlinkSync(f); } catch {}
      }
    }
  }
  return null;
}
function give() { if (!mine) return; const h = read(mine); if (h && h.pid === process.pid) try { fs.unlinkSync(mine); } catch {} mine = null; }
async function take() {
  if (open++) return;   // this script has a browser already
  try {
    fs.mkdirSync(DIR, { recursive: true }); const t0 = Date.now(); let said = false;
    while (!(mine = grab())) {
      const t = Date.now() - t0; if (t > WAIT) { console.error('browser-cap: waited 4 minutes, opening anyway'); break; }
      if (!said && t > 3000) { said = true; console.error(`browser-cap: ${limit()} test browsers are open on this computer, waiting for a place`); }
      await new Promise((f) => setTimeout(f, 400 + Math.random() * 600));
    }
  } catch (e) { console.error('browser-cap:', e.message); }
}
const done = () => { if (!--open) give(); };

module.exports = function cap(pw) {
  if (process.env.BROWSER_CAP === '0' || pw.__capped) return pw; pw.__capped = true;
  process.on('exit', give);
  for (const type of [pw.chromium, pw.firefox, pw.webkit]) for (const [name, end] of [['launch', 'disconnected'], ['launchPersistentContext', 'close']]) {
    const was = type[name]; if (typeof was !== 'function') continue;
    type[name] = async function (...a) { await take(); try { const b = await was.apply(this, a); b.once(end, done); return b; } catch (e) { done(); throw e; } };
  }
  return pw;
};

if (require.main === module) {
  const [cmd, ...rest] = process.argv.slice(2), MARK = '/* browser-cap */';
  if (cmd === 'limit') { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(path.join(DIR, 'limit'), String(+rest[0] || 3)); console.log('limit', limit()); }
  else if (cmd === 'status') { console.log('limit', limit()); for (const f of fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.startsWith('place-')) : []) { const h = read(path.join(DIR, f)); if (h) console.log(f, h.pid, alive(h.pid) ? 'open' : 'gone', `${Math.round((Date.now() - h.at) / 1000)} s`, h.cwd); } }
  else if (cmd === 'install' || cmd === 'remove') for (const d of rest.length ? rest : ['node_modules']) {
    const f = path.join(d, 'playwright-core', 'index.js'), s = fs.readFileSync(f, 'utf8').split('\n').filter((l) => !l.includes(MARK)).join('\n').trimEnd() + '\n';
    fs.writeFileSync(f, cmd === 'remove' ? s : s + `try { require(${JSON.stringify(path.resolve(__filename))})(module.exports); } catch (e) {} ${MARK}\n`); console.log(cmd, f);
  } else console.log('install | remove | limit <n> | status');
}
