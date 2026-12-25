// What a scene may ask of a phone (tools/phone-weight.mjs warns; nothing is refused by it). A tab of Chrome on a phone with 4 to 6 GB is ended
// somewhere between 1 and 2 GB of everything together; the values are ours, set on 25 Dec 2026 from what the lighter scenes need.
export const BUDGET = { tex: 256, buf: 160, rb: 64, heapMax: 700, prog: 120, draws: 300, tris: 900, first: 15000, stop: 700 };   // MB, MB, MB, MB, -, -, thousands, ms, ms (processor slowed 4 times)
export function over(r) {
  const m = r.mem || {}, w = r.phases?.walking || r.phases?.opening || {}, MB = 1048576, o = [], B = BUDGET, t = (n, x, most, u) => { if (x > most) o.push(`${n} ${Math.round(x)}${u} (${most})`); };
  t('textures', m.texMax / MB, B.tex, ' MB'); t('buffers', m.bufMax / MB, B.buf, ' MB'); t('targets', m.rb / MB, B.rb, ' MB'); t('heap', m.heapMax / MB, B.heapMax, ' MB'); t('programs', m.prog, B.prog, ''); t('draws', w.draws, B.draws, ''); t('triangles', w.tris / 1000, B.tris, 'k');
  t('first picture', r.first, B.first, ' ms'); t('longest stop', r.stop?.ms, B.stop, ' ms'); return o;
}
