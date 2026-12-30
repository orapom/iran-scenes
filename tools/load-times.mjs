// Writes site/load-times.json: how long each scene's opening takes, stage by stage (scripts, build, shaders, last), and how its work lies in that time, for a phone and a
// computer, first and later visits. The loading page (site/loading-bar.js) begins with these times and corrects them by what it sees; so the shares matter more than the seconds.
//   node tools/load-times.mjs <base url> [ids | all] [--rounds 2] [--phone | --desk] [--real <folder>,<folder>]     [--runs .work/load-runs.json (all runs so far)]     (a build served with --gzip --cache: tools/serve.mjs)
// Phones: this computer behaving like one (tools/as-phone.mjs), brought to a real phone's pace (`f`, four factors) by runs of tools/phone-run.mjs (--real).
// Run it when a scene's opening has changed much. tools/work/publish-part.sh does so for the scene it publishes when its row is older than a day.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'; import { visits } from './loading-visits.mjs'; import { PLACES } from '../src/places.js';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const rounds = +val('--rounds', 2), real = val('--real'), only = flag('--phone') ? ['phone'] : flag('--desk') ? ['desk'] : ['phone', 'desk'], out = val('--out', 'site/load-times.json'), keep = val('--runs', '.work/load-runs.json'), [base, which = 'all'] = argv;
const T = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {}, mid = (l) => { const s = l.slice().sort((a, b) => a - b); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; }, r2 = (x) => Math.round(x * 100) / 100;
const middle = (l) => ({ t: [0, 1, 2, 3].map((j) => Math.round(mid(l.map((r) => r.t[j])))), p: [0, 1, 2].map((j) => Array.from({ length: 9 }, (_, q) => r2(mid(l.map((r) => r.p[j][q]))))), n: Math.round(mid(l.map((r) => r.n))), b: Math.round(mid(l.map((r) => r.b))), s: Math.round(mid(l.map((r) => r.s))) });
const g = (l) => Math.exp(l.reduce((s, x) => s + Math.log(Math.max(1e-3, x)), 0) / l.length);

// every run is kept beside (not in the repo): the table has the middle of the last seven
const RUNS = existsSync(keep) ? JSON.parse(readFileSync(keep, 'utf8')) : {}, add = (id, kind, v, r) => { const l = (((RUNS[id] ||= {})[kind] ||= [[], []])[v]); l.push(r); if (l.length > 7) l.shift(); writeFileSync(keep, JSON.stringify(RUNS)); };
const ids = !base || base === '-' || base === 'runs' ? [] : which === 'all' ? PLACES.filter((p) => p.built).map((p) => p.id) : which.split(',');
const table = (list, kind) => {
  for (const id of list) {
    const [c, w] = RUNS[id]?.[kind] || [[], []]; if (!c.length || !w.length) { console.log(id, kind, 'not measured, its row stays'); continue; }
    const C = middle(c), W = middle(w), old = T[id]?.[kind]; T[id] = { ...T[id], when: new Date().toISOString().slice(0, 10), [kind]: { ...(kind === 'phone' && { raw: [C.t, W.t], ...(old?.real && { real: old.real }) }), c: C, w: W } };
    console.log(id, kind, 'first', C.t.join(' '), 'later', W.t.join(' '), `${C.n} steps`);
  }
  write();
};
if (base === 'runs') for (const kind of only) table(Object.keys(RUNS), kind);   // nothing opened: the table anew from the runs kept
else for (let i = 0; i < ids.length; i += 8) for (const kind of only) {   // (eight scenes on one device: a browser is a place in the queue)
  const eight = ids.slice(i, i + 8); for (let k = 0; k < rounds; k++) for (const [id, l] of Object.entries(await visits(base, eight, { phone: kind === 'phone' }))) for (const v of [0, 1]) if (l[v]) add(id, kind, v, { ...l[v].row, t: l[v].raw });
  table(eight, kind);
}
if (real) {   // the stages of real phones' openings, the middle of the runs there
  const F = {}; for (const d of real.split(',')) for (const f of readdirSync(d).filter((x) => x.endsWith('.json'))) {
    const r = JSON.parse(readFileSync(`${d}/${f}`, 'utf8')).result, id = r?.id || r?.place || f.replace(/-(full|short|high|high-plain)?(-\d)?\.json$/, ''), P = T[id]?.phone; if (!r?.stages || !r.split || !P) continue;
    const sh = P.raw[0][2] / (P.raw[0][2] + P.raw[0][3]); (F[id] ||= []).push([r.split.fetch, r.stages.build, r.stages.first * sh, r.stages.first * (1 - sh)]);
  }
  for (const [id, l] of Object.entries(F)) T[id].phone.real = [0, 1, 2, 3].map((j) => Math.round(g(l.map((x) => x[j])))); console.log('real phones:', Object.keys(F).length, 'scenes'); write();
}
// This computer's phone -> a real one. Its shaders' time swings by half from run to run on a busy computer, so it is drawn halfway to what so many shaders take in the middle of all scenes, and a
// later visit's share of it is that middle's. Then the pace of a real phone: a scene measured there takes its own times (m: good enough to tell seconds by), every other the middle factors.
// The last stage of a scene that makes its first minute behind the bar (FIRST in src/view.js; over a second there) is work, not a last picture: it takes the pace seen in the one such scene measured on a phone (BEHIND), and so does
// one whose real figures are from before it did so.
function phones() {
  const BEHIND = 0.84, own = (P) => P.raw[0][3] > 1000, paced = (P, j, x) => (j === 3 && own(P) && !(P.real?.[3] > 1000) ? BEHIND : x);
  const l = Object.entries(T).filter(([id, r]) => id !== '_' && r.phone?.raw).map(([, r]) => r.phone); if (!l.length) return;
  const per = mid(l.map((P) => P.raw[0][2] / Math.max(4, P.c.s))), later = mid(l.map((P) => P.raw[1][2] / P.raw[0][2]));
  for (const P of l) { P.c.t = P.raw[0].map((x, j) => (j === 2 ? Math.sqrt(x * per * Math.max(4, P.c.s)) : x)); P.w.t = P.raw[1].map((x, j) => (j === 2 ? P.c.t[2] * later : x)); }
  const R = l.filter((P) => P.real), all = [0, 1, 2, 3].map((j) => { const Q = j === 3 ? R.filter((P) => !own(P)) : R; return Q.length ? g(Q.map((P) => P.real[j] / P.c.t[j])) : 1; });
  for (const P of l) { P.f = (P.real ? P.real.map((x, j) => x / P.c.t[j]) : all).map((x, j) => paced(P, j, x)); for (const r of [P.c, P.w]) r.t = r.t.map((x, j) => Math.round(x * P.f[j])); P.f = P.f.map(r2); if (P.real) P.m = 1; else delete P.m; }
}
function write() {
  phones();
  const l = Object.entries(T).filter(([id]) => id !== '_'), of = (kind) => { const rows = l.map(([, r]) => r[kind]).filter(Boolean); return rows.length ? { c: middle(rows.map((r) => r.c)), w: middle(rows.map((r) => r.w)) } : null; };
  T._ = { phone: of('phone'), desk: of('desk') };   // (`_`: the middle of all, for a scene without a row)
  writeFileSync(out, `{\n${Object.entries(T).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
}
