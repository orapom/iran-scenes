// The receiver of the visits' figures (README.md). It is asked only for /visit: all else on the site is plain files, which never come here.
// It takes one small message in the exact form of src/visits/form.js, for a scene we have, from the site's two addresses, at most CAP a day, and writes it to Analytics Engine.
// It never reads who sent it: no address, no country, no browser name, no cookie; there are no logs (wrangler.jsonc).
import { DurableObject } from 'cloudflare:workers';
import { fits, lie, MOST } from '../src/visits/form.js';
import { PLACES } from '../src/places.js';

const CAP = 5000, SITES = { 'https://orapom.github.io': 'github' }, IDS = new Set(PLACES.map((p) => p.id)), say = (status, text = null) => new Response(text, { status, headers: { 'cache-control': 'no-store' } });
let full = '';   // the day that is full, as far as this copy knows: then nobody else is asked

export async function take(request, env) {
  const url = new URL(request.url); if (url.pathname !== '/visit') return say(404); if (request.method !== 'POST') return say(405);
  const from = request.headers.get('origin'), site = SITES[from] || (from === url.origin ? 'cloudflare' : env.ALSO && env.ALSO.split(' ').includes(from) ? 'test' : null); if (!site) return say(403);
  if (request.headers.get('dnt') === '1' || request.headers.get('sec-gpc') === '1') return say(204);
  const n = Number(request.headers.get('content-length')); if (!(n > 0)) return say(411); if (n > MOST) return say(413);
  let m = null; try { m = JSON.parse(await request.text()); } catch { /* no message */ } if (!fits(m) || !IDS.has(m.p)) return say(400);
  const day = new Date().toISOString().slice(0, 10); if (full === day) return say(204);
  if (!await env.DAY.get(env.DAY.idFromName('day')).one(day, Number(env.CAP) || CAP)) { full = day; return say(204); }
  const point = lie(m, site); env.VISITS.writeDataPoint(point); return env.TELL ? say(200, JSON.stringify(point)) : say(204);   // (TELL: tools/check-visit-figures.mjs, here only)
}
// one counter for the whole world: how many were taken today
export class Day extends DurableObject {
  async one(day, cap) { const c = (await this.ctx.storage.get('day')) || { day, n: 0 }; if (c.day !== day) { c.day = day; c.n = 0; } if (c.n >= cap) return false; c.n++; await this.ctx.storage.put('day', c); return true; }
}
export default { fetch: (request, env) => take(request, env).catch(() => say(500)) };
