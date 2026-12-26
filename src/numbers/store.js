// What the runs of /phone/ found, kept in this browser only (localStorage) until the visitor copies it: nothing is sent anywhere.
const KEY = 'iran-scenes.numbers';
// one entry a run: writing one down again and again must not mean reading and writing all of them (until 27 Dec 2026 they lay in one)
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* full, or not allowed */ } };
export function read() {
  const all = {}; try { const old = get(KEY); if (old) { for (const [id, r] of Object.entries(old)) if (!get(`${KEY}/${id}`)) set(`${KEY}/${id}`, r); set(KEY, null); }
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(`${KEY}/`)) { const r = get(k); if (r) all[k.slice(KEY.length + 1)] = r; } } } catch { /* not allowed */ }
  return Object.fromEntries(Object.entries(all).sort((x, y) => x[1].when - y[1].when));
}
export const one = (id) => read()[id] || null;
export const write = (id, r) => set(`${KEY}/${id}`, r);
export const clear = () => { for (const id of Object.keys(read())) set(`${KEY}/${id}`, null); beat(null); pairs.clear(); };
// a sign of life, small, twice a second: where a run was when its page went away
export const beat = (b) => set(`${KEY}.beat`, b), lastBeat = () => get(`${KEY}.beat`);
// the comparisons (pair.js): one entry each
export const pairs = {
  one: (k) => get(`${KEY}.pair/${k}`), write: (k, v) => set(`${KEY}.pair/${k}`, v), clear() { for (const k of Object.keys(pairs.all())) pairs.write(k, null); },
  all() { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), p = `${KEY}.pair/`; if (k.startsWith(p)) o[k.slice(p.length)] = get(k); } } catch { /* not allowed */ } return o; },
};

// what device this is, as far as the browser says
export async function device() {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2'), info = gl?.getExtension('WEBGL_debug_renderer_info'), has = (e) => !!gl?.getExtension(e);
  const ua = await navigator.userAgentData?.getHighEntropyValues?.(['model', 'platformVersion', 'fullVersionList']).catch(() => null);
  const chrome = ua?.fullVersionList?.find((x) => /Chrome|Chromium/.test(x.brand))?.version;
  const d = {
    phone: ua?.model ? `${ua.model}, ${ua.platform} ${ua.platformVersion}, Chrome ${chrome || '?'}` : navigator.userAgent.replace(/^Mozilla\/5\.0 /, ''),
    gpu: gl ? gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) : 'no WebGL 2', cores: navigator.hardwareConcurrency, memory: navigator.deviceMemory ?? null, heapLimit: performance.memory?.jsHeapSizeLimit || null,
    screen: `${screen.width}x${screen.height}`, page: `${innerWidth}x${innerHeight}`, ratio: devicePixelRatio, still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    can: gl ? [has('WEBGL_compressed_texture_astc') && 'astc', has('WEBGL_compressed_texture_etc') && 'etc2', has('WEBGL_compressed_texture_s3tc') && 's3tc', has('KHR_parallel_shader_compile') && 'parallel', has('EXT_disjoint_timer_query_webgl2') && 'timer', has('WEBGL_multi_draw') && 'multidraw'].filter(Boolean).join(' ') : '',
    max: gl ? `texture ${gl.getParameter(gl.MAX_TEXTURE_SIZE)}, units ${gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)}, samples ${gl.getParameter(gl.MAX_SAMPLES)}, anisotropy ${has('EXT_texture_filter_anisotropic') ? gl.getParameter(0x84FF) : 1}` : '', net: navigator.connection?.effectiveType ? `${navigator.connection.effectiveType} ${navigator.connection.downlink} Mbit/s` : null,
  };
  gl?.getExtension('WEBGL_lose_context')?.loseContext(); return d;
}

const MB = (b) => `${Math.round((b || 0) / 1048576)} MB`, r1 = (x) => (x == null ? '-' : x >= 100 ? Math.round(x) : +x.toFixed(1)), s1 = (ms) => (ms == null ? '-' : `${(ms / 1000).toFixed(1)} s`);
export const deviceText = (d) => [`phone: ${d.phone}`, `gpu: ${d.gpu}`, `cores ${d.cores}, memory ${d.memory ?? '?'} GB, heap limit ${d.heapLimit ? MB(d.heapLimit) : '?'}`, `screen ${d.screen}, page ${d.page}, ratio ${d.ratio}${d.still ? ', reduced motion' : ''}`, `${d.can}; ${d.max}${d.net ? `; ${d.net}` : ''}`].join('\n');
export function runText(id, r) {
  const o = [`== ${id}, ${new Date(r.when).toISOString().slice(0, 16)}Z${r.build ? `, ${r.build}` : ''}`];
  if (!r.done) o.push(`!! CUT OFF during "${r.phase}", ${s1(r.lived)} after opening (the browser closed the page, or it was left)`);
  if (r.error) o.push(`!! error: ${r.error}`);
  o.push(`first picture ${s1(r.first)} (scripts ${s1(r.scripts)}${r.stages?.first != null ? `, building ${s1(r.stages.build)}, its shaders and pictures ${s1(r.stages.first)}, ${r.early} programs` : ''}), first step ${s1(r.step)} after "explore"; longest stop ${Math.round(r.stop?.ms || 0)} ms at ${s1(r.stop?.t)}; canvas ${r.canvas || '?'}`);
  for (const [k, v] of Object.entries(r.phases || {})) o.push(`${k}: ${r1(v.fps)} fps, frame ${r1(v.ms)} / p95 ${r1(v.p95)} / worst ${r1(v.worst)} ms, script ${r1(v.js)}, gpu ${r1(v.gpu)}, over 50 ms ${Math.round(v.over50 * 100)}%, draws ${Math.round(v.draws)}, tris ${Math.round(v.tris / 1000)}k`);
  const m = r.mem; if (m) o.push(`textures ${MB(m.tex)} (${m.texN}, most ${MB(m.texMax)}), buffers ${MB(m.buf)} (${m.bufN}, most ${MB(m.bufMax)}), targets ${MB(m.rb)}, heap ${MB(m.heap)} (most ${MB(m.heapMax)}), programs ${m.prog}, sent to gpu ${MB(m.sent)}, lost contexts ${m.lost}${m.pace ? `, pictures made small ${m.small}, ${Math.round(m.pace / 1000)}k points a picture` : ''}`);
  const s = r.state; if (s) o.push(s.ms ? `state ${s.from} to ${s.to}: ${s1(s.ms)}, longest stop ${Math.round(s.stop)} ms, moved ${s.moved == null ? 'to the set view' : `${s.moved.toFixed(2)} m`}, then textures ${MB(s.mem.tex)}, buffers ${MB(s.mem.buf)}, heap ${MB(s.mem.heap)}, lost contexts ${s.mem.lost}` : `state ${s.from}: the switch did not end`);
  const u = r.without; if (u) o.push(`finished${u.calm ? '' : ' (still busy)'} after ${s1(u.waited)}, leaving out: ${Object.entries(u.steps).map(([k, v]) => `${k} ${r1(v.fps)} fps, script ${r1(v.js)} ms`).join('; ')}`);
  if (r.speed) o.push(`speed test, start and end (larger is slower, a hot phone): ${r.speed.map((q) => `processor ${r1(q.cpu)}, card ${r1(q.gpu)} ms`).join('; ')}`);
  for (const w of r.worst || []) o.push(`stop ${Math.round(w.ms)} ms at ${s1(w.t)}: ${w.by.map(([k, v]) => `${k} ${Math.round(v)}`).join(', ') || 'nothing named'}`);
  if (r.sums) o.push(`time by kind: ${Object.entries(r.sums).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} ${s1(v)}`).join(', ')}`);
  return o.join('\n');
}
