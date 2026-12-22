// The tomb's marble, made in MaterialCraft from noise and patterns only (no photo):
//   MATERIALCRAFT=<materialcraft-cli> node marble.mjs <out-dir> [size] [ashlar|slab]
// ashlar: 5 x 16 courses to the tile, laid with shifted joints, 0.5 x 0.2 m stones (tile = 2.5 x 3.2 m); one pale stone,
//         each block a shade warmer or greyer, about a third of them veined, thin joints, faint grime runs
// slab:   the same stone without joints, for the verse panels and the big plinth slabs (tile = 2.5 x 2.5 m)
// Each gives basecolor, normal (OpenGL), roughness and ambientocclusion at 2048; both graphs are saved as marble.sbs.
import { open } from './mc.mjs';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const out = resolve(process.argv[2] || '.'); mkdirSync(out, { recursive: true });
const m = await open(out), { node, call } = m;
const lib = async (entry, params = {}, inputs = {}) => {
  const r = await call('command_run', { id: 'library.add', params: { entry: 'sbs://' + entry } }), id = r.result.id;
  for (const [param, value] of Object.entries(params)) await call('node_param', { id, param, value });
  for (const [toPort, from] of Object.entries(inputs)) await call('node_connect', { from, to: id, toPort });
  return id;
};
const SIZE = Number(process.argv[3] || 2048);
const g4 = (v) => [v, v, v, v], OUT = { basecolor: 2, normal: 4, roughness: 6, height: 10, ao: 12 };   // the pbr template's output nodes

async function marble(name, ashlar) {
  await call('graph_new', { name, size: 2048, template: 'pbr' });
  const wire = (from, k) => call('node_connect', { from, to: OUT[k] });
  // the blocks: one pattern with a random grey per stone, one plain for the joints
  const tile = (rnd) => lib('pattern_tile_generator.sbs#tile_generator', { pattern: 2, x_amount: 5, y_amount: 16, position_offset_random: 1, interstice: [.005, 0, 0, 0], luminance_random: rnd });
  const tone = ashlar ? await tile(1) : await lib('noise_clouds_2_v2.sbs#clouds_2');
  // the bed joints: the crests of a 16-step gradient (the pattern node only opens the upright ones)
  const beds = async () => node('levels', { in_low: g4(.978), in_high: g4(1), out_low: g4(1), out_high: g4(0) }, { input: await lib('gradient_linear_2.sbs#gradient_linear_2', { Tiling: 16 }) });
  const face = ashlar ? await node('blend', { mode: 3, opacity: 1 }, { foreground: await beds(), background: await tile(0) }) : await node('uniform', { color: '#ffffff', color_mode: false });
  const clouds = await lib('noise_clouds_2_v2.sbs#clouds_2'), soft = await node('blur', { intensity: 20 }, { input: clouds });
  // veins: a slanted gradient bent by the soft clouds, cut into thin grey lines of uneven spacing and strength
  const ramp = await lib('gradient_linear_2.sbs#gradient_linear_2', { Tiling: 2 });
  const bent = await node('warp', { intensity: 12 }, { input: ramp, gradient: soft }), slant = await node('transformation', { matrix: [1, .35, 0, 1] }, { input: bent });
  const lines = [[.04, .008, '#9e9e9a'], [.117, .007, '#bdbdb9'], [.165, .009, '#b3b3af'], [.223, .007, '#878783'], [.31, .012, '#c6c3bb'], [.402, .006, '#a5a5a1'], [.47, .010, '#b9b7b0'], [.556, .007, '#8f8f8b'], [.63, .011, '#c4c1b8'], [.71, .007, '#a8a8a4'], [.79, .009, '#bcbab3'], [.87, .006, '#94948f'], [.94, .010, '#c0beb7']];
  const cut = [[0, '#ffffff'], ...lines.flatMap(([p, w, c]) => [[p - w, '#ffffff'], [p, c], [p + w, '#ffffff']]), [1, '#ffffff']];
  const veins = await node('blur', { intensity: 1 }, { input: await node('gradient_map', { color_mode: false, interpolation: 1, gradient: cut }, { input: slant }) });
  // which stones show their veins (about a third)
  const veined = await node('levels', { in_low: g4(ashlar ? .55 : .35), in_high: g4(ashlar ? .75 : .8) }, { input: tone });
  const white = await node('uniform', { color: '#ffffff', color_mode: true });
  const veinCol = await node('blend', { mode: 0, opacity: ashlar ? .6 : .5 }, { foreground: veins, background: white, mask: veined });
  // the bedding: many fine strata nearly along the stone, faint, on every block (strongest where the clouds are thick)
  const fine = await node('warp', { intensity: 6 }, { input: await lib('gradient_linear_2.sbs#gradient_linear_2', { Tiling: 7 }), gradient: soft });
  const strata = await node('gradient_map', { color_mode: true, interpolation: 1, gradient: [[0, '#ffffff'], [.12, '#f1ece2'], [.2, '#ffffff'], [.31, '#e4ddd0'], [.35, '#fbf9f5'], [.5, '#f3ede3'], [.57, '#ffffff'], [.66, '#d9d2c6'], [.69, '#fdfbf8'], [.84, '#efe8dc'], [1, '#ffffff']] }, { input: await node('transformation', { matrix: [1, .2, 0, 1] }, { input: fine }) });
  const base0 = await node('gradient_map', { color_mode: true, interpolation: 1, gradient: ashlar ? [[0, '#e5e4dd'], [.3, '#eae8e1'], [.6, '#ece7dc'], [.85, '#ede5d7'], [1, '#eadfce']] : [[0, '#e6e3dc'], [.5, '#ece8df'], [1, '#ede5d6']] }, { input: tone });
  const base = await node('blend', { mode: 3, opacity: ashlar ? .5 : .45 }, { foreground: strata, background: base0, mask: await node('levels', { in_low: g4(.3), in_high: g4(.75), out_low: g4(.25) }, { input: clouds }) });
  const c1 = await node('blend', { mode: 3, opacity: 1 }, { foreground: veinCol, background: base });
  const leaks = await node('levels', { out_low: g4(.90) }, { input: await lib('grunge_leaks.sbs#grunge_leaks') });
  const c2 = await node('blend', { mode: 3, opacity: .8 }, { foreground: leaks, background: c1 });
  const spots = await lib('noise_bnw_spots_3_v2.sbs#bnw_spots_3');
  const edge = await node('blur', { intensity: .5 }, { input: face });
  const joint = await node('levels', { out_low: g4(1), out_high: g4(0) }, { input: edge });
  const mortar = await node('uniform', { color: '#8f8778', color_mode: true });
  await wire(await node('blend', { mode: 0, opacity: .75 }, { foreground: mortar, background: c2, mask: joint }), 'basecolor');
  // relief: the joints, a light tooth of the sawn face, few shallow pits
  const pits = await node('levels', { in_low: g4(.82), in_high: g4(1) }, { input: spots });
  const h1 = await node('blend', { mode: 2, opacity: .10 }, { foreground: pits, background: edge });
  const h2 = await node('blend', { mode: 4, opacity: .05 }, { foreground: spots, background: h1 });
  await wire(h2, 'height'); await wire(await node('normal', { intensity: 4, opengl: true }, { input: h2 }), 'normal');
  await wire(await node('levels', { out_low: g4(.35) }, { input: await node('blur', { intensity: 5 }, { input: h2 }) }), 'ao');   // the joints' shade (the library's HBAO takes minutes on the CPU)
  const r0 = await node('levels', { out_low: g4(.5), out_high: g4(.7) }, { input: clouds });
  await wire(await node('blend', { mode: 5, opacity: .9 }, { foreground: joint, background: r0 }), 'roughness');
  const files = []; for (const o of ['basecolor', 'normal', 'roughness', 'ambientocclusion']) files.push(...(await call('outputs_export', { dir: name, size: SIZE, format: 'png', depth: 8, outputs: [o], pattern: '$(identifier)' })).files);
  return { files };
}
for (const [n, a] of [['ashlar', true], ['slab', false]].filter(([n]) => !process.argv[4] || n === process.argv[4])) console.log((await marble(n, a)).files.join('\n'));
await call('package_save', { path: 'marble.sbs' }); m.close();
