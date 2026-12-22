// The people of the complete city, from the shared people library: men in a sleeved tunic to the knee over loose trousers, some with a
// round felt cap; older men in a long robe and cloak; women in a mantle drawn over the head; children in tunics. The nearest thing the
// library has to the belted knee-length tunic over loose trousers and the women's tunic and veil of the time; still missing: the belt and
// the full bushy hair (NOTES.md, "People and animals"). Who stands where is made up. By night only a few remain, by the lamps.
export const meta = {
  id: 'bishapur/city-townsfolk', name: { fa: 'مردم شهر، حدود ۲۷۰ میلادی (بازسازی)', en: 'Townsfolk, about 270 AD (reconstruction)' },
  kind: 'person', place: 'bishapur', made: 'code',
  size: { w: 60, d: 45, h: 1.75 }, sources: ['places/bishapur/NOTES.md#people-and-animals'], budget: { tris: 120000 },
};
const LEATHER = ['#4a3222', '#5a3e2a', '#38271b'], WOOL = ['#cfc3a8', '#bda98a', '#a58c6a', '#d8ceb8'], TUNIC = [...WOOL, '#7a5346', '#85684f', '#6d675c', '#9a8357', '#6e6a57', '#c2b295'], TROUSER = ['#8f7a5c', '#a99676', '#6e5a44', '#7c6a55', '#b9a98a', '#5b5148'];
const MANTLE = ['#cdb68e', '#7d5a4d', '#a08a5e', '#a39273', '#9a8570', '#cdc4b0', '#75604f'];
export const PALETTE = {
  skin: ['#d6a786', '#cc9a78', '#c08b69', '#b07a5a', '#a87350'], hair: ['#15110e', '#1c1511', '#241a13'], grey: ['#8d8882', '#a9a49d', '#c4c0ba'],
  mix: { kameez: 0.5, robe: 0.08, chador: 0.27, boyLong: 0.08, girlChador: 0.07 }, poses: { walk: 0.6, stand: 0.4 }, groups: { pair: 0.25 },
  colors: {
    kameez: { top: TUNIC, bottom: TROUSER, acc2: ['#5a4632', '#3d3026', '#8a765a', '#6b3a2a'], shoe: LEATHER },
    robe: { top: WOOL, acc: ['#614b40', '#54493f', '#75694f', '#57524a'], acc2: ['#5a4632', '#8a765a'], shoe: LEATHER },
    chador: { top: MANTLE, shoe: LEATHER }, girlChador: { top: ['#a89a7e'], pattern: ['#a89a7e'], motif: ['#a89a7e'], shoe: LEATHER },
    boyLong: { top: ['#cfc3a8', '#85684f', '#9a8357', '#8a7a64'], bottom: TROUSER, shoe: LEATHER },
  },
};
const turn = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
// points: [x, z, looks at x, z, outfit, pose, body, top colour]; night: those who stay by the lamps
const SQUARE = [
  [-4.6, -5.9, -3.7, -5.4, 'kameez', 'stand', 'man', '#7a5346', 1], [-3.7, -5.3, -4.6, -5.9, 'kameez', 'stand', 'man', '#cfc3a8', 1], [-4.3, -4.8, -4.2, -5.7, 'robe', 'stand', 'oldman', 0, 1],
  [-0.9, -15.0, -3.5, -14.6, 'kameez', 'stand', 'man', '#9a8357', 1], [-2.6, -13.4, -0.9, -15.0, 'chador', 'stand', 'woman', '#7d5a4d', 0], [-3.1, -12.7, -1.2, -13.6, 'girlChador', 'stand', 'girl', 0, 0],
  [0.6, -10.2, -3, -9, 'robe', 'sitCross', 'oldman', 0, 1], [-0.1, -11.4, 0.6, -10.2, 'kameez', 'sitCross', 'man', '#6e6a57', 1],
  [-6.9, -11.6, -5.4, -11.2, 'chador', 'stand', 'woman', '#c9bb9c', 0], [-6.6, -10.4, -5.4, -11.2, 'chador', 'stand', 'woman', '#a39273', 0],
  [3.1, -6.9, 5.2, -7.6, 'kameez', 'stand', 'man', '#a58c6a', 0], [9.0, -7.4, 6.4, -5.4, 'kameez', 'stand', 'man', '#6d675c', 1], [10.9, -2.2, 8.2, -2.6, 'chador', 'stand', 'woman', '#a08a5e', 0],
  [9.6, -1.4, 11.0, -2.3, 'kameez', 'stand', 'man', '#cfc3a8', 0], [-2.7, -3.9, 1.2, 1.2, 'kameez', 'stand', 'man', '#85684f', 0], [-3.4, -3.4, 1.2, 1.2, 'boyLong', 'stand', 'boy', 0, 0],
  [12.2, 3.6, 9.6, 3.2, 'robe', 'stand', 'oldman', 0, 0], [-1.6, -17.4, -4, -17, 'kameez', 'lean0', 'man', 0, 0],
];
// walkers: [the ground they keep to (world), how many, seed, which way (turn about y)]
export async function townsfolk(ground, streets, still) {
  const { makePeople } = await import('../../../lib/people.js');
  const o = { palette: PALETTE, ground, still, lod: { near: 11, far: 34 } }, crowds = [];
  const pts = SQUARE.map(([x, z, tx, tz, outfit, pose, body, top, night]) => ({ x, z, rot: turn(x, z, tx, tz), outfit, pose: pose === 'lean0' ? 'stand' : pose, body, night, ...(top ? { colors: { top } } : {}) }));
  const add = (c, night, at) => { c.group.traverse((m) => { m.userData.noCollide = true; }); crowds.push({ c, night, at }); };
  add(makePeople({ ...o, seed: 5, points: pts.filter((p) => p.night).map((p) => ({ ...p, y: ground(p.x, p.z) })) }), true, null);
  add(makePeople({ ...o, seed: 8, points: pts.filter((p) => !p.night).map((p) => ({ ...p, y: ground(p.x, p.z) })) }), false, null);
  for (const [poly, count, seed, flow] of streets) { const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cz = poly.reduce((s, p) => s + p[1], 0) / poly.length, r = Math.max(...poly.map((p) => Math.hypot(p[0] - cx, p[1] - cz))); add(makePeople({ ...o, count, seed, area: { poly }, flow, poses: { walk: 0.8, stand: 0.2 } }), false, [cx, cz, r + 130]); }
  let night = 0;
  return {
    groups: crowds.map((c) => c.c.group),
    update(t, dt, cam) { for (const { c, night: n, at } of crowds) { const on = (n || night < 0.6) && (!at || Math.hypot(cam.position.x - at[0], cam.position.z - at[1]) < at[2]); c.group.visible = on; if (on) c.update(t, dt, cam); } },
    applyColors(col, k) { night = k; for (const { c } of crowds) { c.applyColors(col, k); c.setFill(0.06 * k, 0.048 * k, 0.04 * k); } },
  };
}
export async function build() { const { makePeople } = await import('../../../lib/people.js'); return makePeople({ palette: PALETTE, seed: 5, points: ['kameez', 'robe', 'chadorWhite', 'kameez', 'boyLong', 'girlChador'].map((outfit, i) => ({ x: i * 0.9 - 2.25, y: 0, z: 0, rot: 0, outfit, pose: i === 3 ? 'walk' : 'stand' })) }).group; }
