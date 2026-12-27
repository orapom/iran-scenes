// Does the loading page tell the truth? Opens scenes as a phone and as a computer, a first and a second visit, and compares every half second the number shown with the share of the time
// really gone, and the seconds told with the seconds left. Wanted: a mean gap under 7 points, the largest under 15.
//   node tools/check-loading.mjs <base url> [ids] [--desk | --phone] [--night] [--times 2] [--json out.json] [--as-is: with a real phone's pace in the table; else this computer's own]    (serve with --gzip --cache)
//   node tools/check-loading.mjs --real <folder>[,<folder>]    the same by calculation from measured runs of real phones (tools/phone-run.mjs --out): the stages took what they took there, the work inside them went as the table says
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { visits, judged } from './loading-visits.mjs';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), flag = (k) => argv.includes(k) && !!argv.splice(argv.indexOf(k), 1);
const real = val('--real'), desk = flag('--desk'), phone = flag('--phone'), night = flag('--night'), times = +val('--times', 2), json = val('--json'), asIs = flag('--as-is'), all = [];
const line = (name, ms, j) => { all.push(j); console.log(`${name.padEnd(44)} ${(ms / 1000).toFixed(1).padStart(5)} s   gap ${j.mean.toFixed(1).padStart(4)} mean ${String(j.most).padStart(3)} most${j.back ? '  BACKWARDS' : ''}   seconds told ${Math.round(j.told * 100)} % of the time, off ${Math.round(j.off * 100)} %, wrong ${j.wrong} of ${j.says}${j.mean > 7 || j.most > 15 ? '   <<' : ''}`); };
const table = JSON.parse(readFileSync(new URL('../site/load-times.json', import.meta.url), 'utf8'));
if (real) {
  const { loadModel, loadExpect, loadAt } = new Function(`${readFileSync(new URL('../site/loading-bar.js', import.meta.url), 'utf8')}; return { loadModel, loadExpect, loadAt };`)(), had = {}, was = {};
  // the opening played again: a word to the model as each tenth of a stage's work is done, a new plan every 0.9 s, or 0.5 s after a word
  const play = (X, t, P) => {
    const M = loadModel({ t0: 0, E: X.E, P: X.P, known: X.known }), ev = []; let a = 0; t.forEach((ms, j) => { ev.push([a, j, 0.001]); for (let q = 1; q < 10; q++) ev.push([a + ms * q / 10, j, j ? P[j]?.[q - 1] ?? q / 10 : q / 10]); a += ms; });
    let plan = { pts: [[0, 0]], sec: [[0, 0]] }, drawn = -1e9, k = 0, dirty = false; const rep = [], sec = (x) => plan.sec.reduce((n, s) => (s[0] <= x ? s[1] : n), 0);
    for (let x = 0; x < a; x += 20) { for (; k < ev.length && ev[k][0] <= x; k++) { M.work(ev[k][1], ev[k][2], x); dirty = true; } if (x - drawn > (dirty ? 500 : 900)) { const s = loadAt(plan.pts, x), v = (loadAt(plan.pts, x + 60) - s) / 60; M.told(sec(x)); plan = M.plan(x, s, v, plan.pts); drawn = x; dirty = false; } if (x && x % 500 === 0) rep.push([x, Math.floor(loadAt(plan.pts, x) * 100), Math.round(x / a * 100), sec(x), (a - x) / 1000]); }
    return [a, rep];
  };
  for (const d of real.split(',')) for (const f of readdirSync(d).filter((x) => x.endsWith('.json')).sort()) {
    const r = JSON.parse(readFileSync(`${d}/${f}`, 'utf8')).result; if (!r?.stages || !r.split) continue; const row = table[r.id]?.phone || table[f.replace(/-(full|short)\.json$/, '')]?.phone, id = f.replace(/-(full|short)\.json$/, ''); if (!row) continue;
    const c = row.c, sh = c.t[2] / (c.t[2] + c.t[3]), t = [r.split.fetch, r.stages.build, r.stages.first * sh, r.stages.first * (1 - sh)], P = [null, ...c.p], v = 500;
    // a first visit: the table alone, and corrected by the other scenes seen on that phone; a later one: with those of the run before, where there were two (other builds, other days), and with this one's own, a tenth more or less (again)
    const others = Object.entries(had).filter(([k]) => k !== id).map(([, x]) => x), k = others.length ? c.t.map((_, j) => Math.exp(others.reduce((s, x) => s + Math.log(x[j]), 0) / others.length)) : null;
    const go = (name, X, Q = P) => { const [ms, rep] = play(X, t, Q); line(`${id} ${name}`, ms, judged(rep)); };
    go('first scene on the phone', loadExpect(row, null, null, v)); if (k) go('others seen before', loadExpect(row, null, k, v, true)); if (was[id]) go('from the run before', loadExpect(row, { w: { ...row.w, t: was[id] } }, null, v), [null, ...row.w.p]); was[id] = t;
    go('again', loadExpect(row, { w: { ...row.w, t: t.map((x, j) => x * [0.9, 1.1, 0.95, 1.05][j]) } }, null, v), [null, ...row.w.p]);
    // as if this scene had never been measured on a phone: this computer's times at the pace the other scenes had there
    const F = Object.entries(table).filter(([q, x]) => q !== id && x.phone?.m).map(([, x]) => x.phone.f), m = c.t.map((_, j) => Math.exp(F.reduce((s, f) => s + Math.log(f[j]), 0) / F.length)); if (F.length) go('never measured on a phone', loadExpect({ c: { ...c, t: c.t.map((x, j) => x / row.f[j] * m[j]) } }, null, null, v));
    had[id] = t.map((x, j) => x / c.t[j]);
  }
} else {
  const [base, ids = 'nasir-al-mulk,alaeddin-hossein-shrine,bishapur,kazerun-bazaar,masuleh,imam-ali-shrine,damavand,arg-karim-khan'] = argv, res = {};
  for (const kind of desk ? ['desk'] : phone ? ['phone'] : ['phone', 'desk']) { const o = res[kind] = await visits(base, ids.split(','), { phone: kind === 'phone', night, times, query: 'seconds=1', before: asIs ? undefined : async (p, s, id) => p.addInitScript((f) => { let x = null; Object.defineProperty(window, '__loadRow', { get: () => x, set(v) { x = v; const P = v?.phone; if (P && f) for (const r of [P.c, P.w]) r.t = r.t.map((t, j) => t / f[j]); } }); }, table[id]?.phone?.f) }); for (const [id, l] of Object.entries(o)) l.forEach((r, i) => { if (!r) return; line(`${kind} ${id} visit ${i + 1}`, r.ms, judged(r.report)); if (r.errors.length) console.log('  ERRORS', r.errors.slice(0, 3).join(' | ')); }); }
  if (json) writeFileSync(json, JSON.stringify(res));
}
if (all.length) { const S = (k) => all.reduce((s, x) => s + x[k], 0) / all.length; console.log(`${all.length} openings: mean gap ${S('mean').toFixed(1)}, largest ${Math.max(...all.map((x) => x.most))}, ${all.filter((x) => x.mean > 7 || x.most > 15).length} outside the bounds; seconds wrong ${all.reduce((s, x) => s + x.wrong, 0)} of ${all.reduce((s, x) => s + x.says, 0)}`); }
