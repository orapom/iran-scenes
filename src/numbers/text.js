// The text one copies: short enough for a chat, one line a place, with the commit it measured. The short run's is store.js runText().
import { runText } from './store.js';
import { ageing, fpsOf, reasons, worstPlace } from './verdict.js';
const MB = (b) => Math.round((b || 0) / 1048576), s = (ms) => (ms == null ? '-' : +(ms / 1000).toFixed(1)), f = (b) => (b ? Math.round(b.fps) : '-'), k = (x) => `${Math.round((x || 0) / 1000)}k`;

export const splitText = (o) => (o ? ` = fetching ${s(o.fetch)} + script ${s(o.script)} + shaders ${s(o.shader)} + sending ${s(o.send)} + waiting ${s(o.wait)}` : '');
export function fullText(id, r) {
  const o = [`== ${id}, ${new Date(r.when).toISOString().slice(0, 16)}Z, build ${r.build || '?'}, ${Math.round((r.took || 0) / 60)} min${r.done ? '' : ', NOT FINISHED'}`], P = r.phases || {}, w = worstPlace(r), a = ageing(r), m = r.memMost;
  if (r.error) o.push(`!! error: ${r.error}`); if (r.reopened?.length) o.push(`!! the page went away ${r.reopened.length} x and the run went on: ${r.reopened.map((q) => `${q.left ? 'left' : 'DIED'} during ${q.during}`).join('; ')}`);
  if (r.skipped?.length) o.push(`!! left out, the page died there twice: ${r.skipped.join(', ')}`); if (r.hid?.length || r.places?.some((p) => p.hid)) o.push(`!! out of sight during ${[...(r.hid || []), ...r.places.filter((p) => p.hid).map((p) => p.id)].join(', ')}: those figures are spoiled`); if (r.touched) o.push(`!! the picture was touched ${r.touched} x`);
  o.push(`first picture ${s(r.first)} s${splitText(r.split)}; first step ${s(r.step)} s; opening ${f(r.calm)} fps, canvas ${r.canvas || '?'}`);
  if (!r.only) (r.places || []).forEach((p, i) => {
    const head = `${i + 1} ${p.id}${p.why ? ` (${p.why})` : ''}`; if (p.died) { o.push(`${head}: THE PAGE DIED HERE TWICE, left out`); return; } if (!p.done) { o.push(`${head}: not done`); return; } if (!p.reached) { o.push(`${head}: NOT REACHED, ${p.say}`); return; }
    o.push(`${head}: there ${s(p.open)} s, whole ${p.whole == null ? 'not in 6 s more' : s(p.whole)}, shaders ${p.made}, stop ${p.stop}${p.stop > 400 && p.by?.length ? ` (${p.by.slice(0, 2).map(([n, v]) => `${n} ${v}`).join(', ')})` : ''}, fps ${f(p.stand)}/${f(p.turn)}/${f(p.walk)}/${f(p.up)}, js ${p.walk.js}, tris ${k(p.walk.tris)}, draws ${p.walk.draws}, tex ${MB(p.mem.tex)}, heap ${MB(p.mem.heap)}${p.net?.bytes > 3e5 ? `, net ${(p.net.bytes / 1048576).toFixed(1)}` : ''}${p.off > 5 ? `, ${Math.round(p.off)} m off` : ''}${p.walked < 3 ? `, walked only ${p.walked} m` : ''}`);
  });
  if (r.places?.length && !r.only) o.push('(fps: standing/turning/walking/looking up; stop in ms; tex and heap in MB)'); if (w) o.push(`worst: ${w.id}, ${f({ fps: fpsOf(w) || 0 })} fps: ${reasons(w).map((q) => q[3]).join('; ') || 'nothing over a limit'}`);
  const at = (n, x, more = '') => x && `${n} ${f(x)} fps, stop ${x.worst}${more}`;
  const line = [at('fly', P.fly, r.flown != null ? `, ${r.flown} m` : ''), at('day/night', P.night, `, shaders ${P.night?.made}`), at(`weather ${P.weather?.kind || ''}`, P.weather, `, shaders ${P.weather?.made}, ${P.weather?.ready == null ? 'not ready in 20 s' : `ready ${s(P.weather.ready)} s`}`), r.weather && `weather: ${r.weather}`, at('map', P.map)].filter(Boolean).join(' | '); if (line) o.push(line);
  if (r.high?.length) o.push(`from high above, metres (goal 30 fps, stop 500, 900k): ${r.high.map((q) => `${q.at} ${Math.round(q.fps)} fps${q.worst > 200 ? ` stop ${q.worst}` : ''} ${k(q.tris)}${q.most > 1.5 * q.tris && q.most > 9e5 ? ` (one ${k(q.most)})` : ''}`).join('; ')}`);
  if (r.back) o.push(`back to ${r.back.id}: ${s(r.back.open)} s, first time ${s(r.back.first)} s; ${Math.round(r.back.fps)} fps, shaders ${r.back.made}`);
  if (r.state) o.push(r.state.ms ? `state ${r.state.from} to ${r.state.to}: ${s(r.state.ms)} s, stop ${Math.round(r.state.stop)}, moved ${r.state.moved == null ? 'to the set view' : `${r.state.moved.toFixed(1)} m`}` : `state ${r.state.from}: the switch did not end`);
  if (a) o.push(`end against start: ${Math.round(r.calm.fps)} to ${Math.round(r.again.fps)} fps (${a.why}); speed test ${a.hot == null ? '?' : `${a.hot > 0 ? '+' : ''}${Math.round(a.hot * 100)}%`}; memory ${a.grew ? ['tex', 'buf', 'heap'].map((q) => `${q} ${a.grew[q] >= 0 ? '+' : ''}${Math.round(a.grew[q])}`).join(' ') : '?'} MB`);
  if (m) o.push(`most: textures ${MB(m.texMax)}, shapes ${MB(m.bufMax)}, targets ${MB(m.rb)}, page ${MB(m.heapMax)} MB, shaders ${m.prog}, lost contexts ${m.lost}`); return o.join('\n');
}
export const textOf = (id, r) => (r.full ? fullText(id, r) : `${runText(id, r)}${r.split ? `\nfirst picture ${s(r.first)} s${splitText(r.split)}` : ''}${r.away ? `\n!! out of sight for ${s(r.away)} s: spoiled` : ''}`);
