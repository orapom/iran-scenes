// One device opens a scene several times (a profile of its own, so the first time is a first visit): what the loading bar showed, and what was true. For tools/load-times.mjs and tools/check-loading.mjs.
//   phone: as tools/as-phone.mjs, the processor slowed twice, every shader 75 ms of the card, a line of 10 Mbit/s; else a computer, 1280 x 800, 50 Mbit/s
import { chromium } from 'playwright'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { PHONE, FLAGS, steps, noAsking, slowLinks } from './as-phone.mjs';

export async function visits(base, ids, { phone = false, times = 2, night = false, query = '', cpu = 2, net = phone ? 10 : 50, seen = async () => {}, before = async () => {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'loading-')), out = {};
  const c = await chromium.launchPersistentContext(dir, { ...FLAGS, ...(phone ? PHONE : { viewport: { width: 1280, height: 800 } }) });
  try {
    const n = phone ? await steps({ launch: async () => ({ newPage: () => c.newPage(), close() {} }) }) : 0;   // (in the same browser: only three may be open on this computer)
    for (const id of ids) for (let v = 1; v <= times; v++) {
      const p = await c.newPage(), errors = []; p.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
      if (phone) { await noAsking(p); await slowLinks(p, n); }
      const s = await c.newCDPSession(p); if (phone && cpu > 1) await s.send('Emulation.setCPUThrottlingRate', { rate: cpu });
      if (net) { await s.send('Network.enable'); await s.send('Network.emulateNetworkConditions', { offline: false, latency: phone ? 60 : 20, downloadThroughput: net * 125000, uploadThroughput: net * 40000 }); }
      await before(p, s, id, v);
      try {
        await p.goto(`${base}/${id}/?debug=1&shaders=0&date=2026-12-22&time=${night ? '22:00' : '12:00'}${query && `&${query}`}`); const on = seen(p, s, id, v);
        await p.waitForFunction(() => window.__loadTimes, null, { timeout: 240000, polling: 200 }); await on;
        const r = await p.evaluate(() => { const L = window.__ld; return { ms: L.t1 - L.t0, row: L.row, raw: L.did0.map(Math.round), report: L.report(500), E: L.model.E.map(Math.round), t0: L.t0 }; });
        (out[id] ||= []).push({ ...r, errors }); await p.waitForTimeout(3000);
      } catch (e) { console.log(id, `visit ${v}:`, String(e).slice(0, 200)); (out[id] ||= []).push(null); }
      await p.close();
    }
  } finally { await c.close().catch(() => {}); rmSync(dir, { recursive: true, force: true }); }
  return out;
}
// how far the number was from the share of the time gone, and the seconds told from the seconds left
export function judged(report) {
  const gap = report.map(([, n, x]) => Math.abs(n - x)), say = report.filter((r) => r[3]), off = say.map((r) => Math.abs(r[3] - r[4]) / Math.max(r[4], 0.1)), S = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
  return { mean: S(gap), most: Math.max(0, ...gap), told: say.length / Math.max(1, report.length), off: S(off), wrong: say.filter((r) => Math.abs(r[3] - r[4]) > Math.max(2.5, r[4] / 3)).length, back: report.some((r, i) => i && r[1] < report[i - 1][1]), says: say.length };
}
