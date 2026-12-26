// What a scene may ask of a phone (tools/phone-weight.mjs warns; nothing is refused by it). A tab of Chrome on a phone with 4 to 6 GB is ended
// somewhere between 1 and 2 GB of everything together; the values are ours, set on 25 Dec 2026 from what the lighter scenes need.
export const BUDGET = { tex: 256, buf: 160, rb: 64, heapMax: 700, prog: 120, draws: 300, tris: 900, first: 15000, stop: 700 };   // MB, MB, MB, MB, -, -, thousands, ms, ms (processor slowed 4 times)
export function over(r) {
  const m = r.mem || {}, w = r.phases?.walking || r.phases?.opening || {}, MB = 1048576, o = [], B = BUDGET, t = (n, x, most, u) => { if (x > most) o.push(`${n} ${Math.round(x)}${u} (${most})`); };
  t('textures', m.texMax / MB, B.tex, ' MB'); t('buffers', m.bufMax / MB, B.buf, ' MB'); t('targets', m.rb / MB, B.rb, ' MB'); t('heap', m.heapMax / MB, B.heapMax, ' MB'); t('programs', m.prog, B.prog, ''); t('draws', w.draws, B.draws, ''); t('triangles', w.tris / 1000, B.tris, 'k');
  t('first picture', r.first, B.first, ' ms'); t('longest stop', r.stop?.ms, B.stop, ' ms'); return o;
}

// The points of docs/PERFORMANCE.md that a run can tick by itself (an emulated phone): [name, what was measured, the limit, kept?]; null where the run does not say
export function points(r) {
  const m = r.mem || {}, p = r.phases || {}, w = p.walking, MB = 1048576, B = BUDGET, late = (r.worst || []).filter((q) => q.t > r.first), step = Math.max(0, ...(r.worst || []).flatMap((q) => (q.by || []).filter(([k]) => k === 'scene build').map(([, ms]) => ms))), n = (x) => Math.round(x);
  const at = (name, x, most, u = '', least = false) => [name, x == null || Number.isNaN(x) ? null : `${x}${u}`, `${least ? 'at least' : 'at most'} ${most}${u}`, x == null || Number.isNaN(x) ? null : least ? x >= most : x <= most];
  return [
    at('first picture', r.first == null ? null : +(r.first / 1000).toFixed(1), B.first / 1000, ' s'), at('shaders before it', r.early, 60), at('longest step of the build', n(step), 500, ' ms'), at('first step', r.step == null ? null : +(r.step / 1000).toFixed(1), 10, ' s'),
    at('longest stop after the first picture', n(Math.max(0, ...late.map((q) => q.ms))), B.stop, ' ms'), at('walking', w && n(w.fps), 40, ' pictures a second', true), at('after a jump', p.jumps && n(p.jumps.fps), 40, ' pictures a second', true), at('own work while walking', w && +w.js.toFixed(1), 8, ' ms'),
    at('triangles while walking', w && n(w.tris / 1000), B.tris, 'k'), at('draws while walking', w && w.draws, B.draws), at('shaders in all', m.prog, B.prog), at('textures', n(m.texMax / MB), B.tex, ' MB'), at('shapes', n(m.bufMax / MB), B.buf, ' MB'), at('drawing targets', n(m.rb / MB), B.rb, ' MB'), at('the page\'s own memory', n(m.heapMax / MB), B.heapMax, ' MB'),
    at('reading from the card', r.sums && +((r.sums.read || 0) / 1000).toFixed(1), 0.5, ' s'), at('moved by the change of state', r.state?.moved == null ? null : +r.state.moved.toFixed(2), 0.5, ' m'), at('errors and lost contexts', (r.errors?.length || 0) + (m.lost || 0), 0),
  ];
}
