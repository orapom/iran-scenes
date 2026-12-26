// The courtyard's two-storey tiled arcades on all four sides (the Sahn al-Haydari), at their measured plan (p01): the
// courtyard 75.7 x 83 m inside, the wall 12.3 m high; bays of 5.1-5.3 m, each an iwan with the room behind it below
// and a gallery above (arcade.js). The great iwans (Bab al-Sa'a, Bab al-Qibla, the northern iwan) stand in the gaps
// (gates.js); Bab al-Tusi, Bab Muslim ibn Aqil and Bab al-Faraj are bays of the arcade with a way through.
import { Group, MeshBasicMaterial, Color, MathUtils, Matrix4, InstancedMesh, LatheGeometry, Vector2, Vector3, CanvasTexture, SRGBColorSpace, PlaneGeometry, MeshStandardMaterial, Mesh } from 'three';
import { islimi } from '../../lib/shrine/ornament.js';
import { NASKH } from '../../lib/shrine/naskh.js';
import { stacks, letters, pen } from './verse-bands.js';
import { FRIEZE } from './tomb-texts.js';
import { ARC, GATES, ARC_D, COURT, WALL_H, sideBays, sideFrame, gateRun } from './plan.js';
import { bayGeometries, bayMatrix, boxGeometry, meshesOf, gather } from './arcade.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/arcades', name: { fa: 'رواق‌های دوطبقهٔ صحن', en: 'The two-storey courtyard arcades' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 92.5, d: 99.8, h: 12.3 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-courtyard', 'places/imam-ali-shrine/NOTES.md#courtyard'],
  budget: { tris: 150000 },
};

// every bay of the courtyard: { side, run, w, kind, gate? }; a few are closed by the wooden screens of a02 and n13
export function allBays() {
  const out = [];
  for (const side of ['n', 'e', 's', 'w']) {
    const doors = Object.entries(GATES).filter(([, g]) => g.side === side && g.w < 6);
    sideBays(side).forEach((b, i) => {
      const gate = doors.find(([, g]) => Math.abs(b.c - gateRun(g)) < b.w / 2);
      const kind = gate ? 'door' : side === 'n' && Math.abs(b.c - gateRun(GATES.ulama)) < 9.3 ? 'niche' : (side === 'n' && (i === 9 || i === 10)) || (side === 's' && (i === 2 || i === 3)) ? 'screen' : 'bay';
      out.push({ side, run: b.c, w: b.w, kind, gate: gate?.[0], tint: i % 3 });   // the spandrels' colours, bay by bay: the order of a02 on the north side (its two screens white and cobalt, ochre either side); the other sides run on the same way
    });
  }
  return out;
}

export function build(ctx) {
  const { M, U, I, lampUp } = shared(ctx);
  const root = new Group(); root.name = 'arcades';
  const acc = {}, cache = new Map();
  for (const b of allBays()) {
    const key = `${b.w.toFixed(3)}-${b.kind}-${b.gate || ''}-${b.tint}`;
    if (!cache.has(key)) cache.set(key, bayGeometries(b.w, b.kind, b.kind === 'niche' ? 2.9 : ARC_D, { tint: b.tint, ...(b.gate ? { door: GATES[b.gate].door } : {}) }));
    gather(acc, cache.get(key), bayMatrix(sideFrame(b.side), b.run));
  }
  // the four corners of the building, between the last bays of two sides (rooms on p01, closed here)
  const K = COURT, Q = ARC_D; for (const [x0, z0] of [[K.x0 - Q, K.z0 - Q], [K.x1, K.z0 - Q], [K.x0 - Q, K.z1], [K.x1, K.z1]]) { acc.outer.push(((b) => { const uv = b.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 5.25, uv.getY(i) / WALL_H); return b; })(boxGeometry(x0, x0 + Q, 0, WALL_H - 0.3, z0, z0 + Q))); acc.roof.push(boxGeometry(x0, x0 + Q, WALL_H - 0.3, WALL_H, z0, z0 + Q)); }
  // by night each bay is lit by its own lamps: the strip round the lower arch (whitest near it, dark at the foot), the lamp hung in
  // the gallery (a warm pool under the vault, the corners dark), in place of an even glow (n13)
  const lampLit = (src, tint, y, up, down, floor, k) => { const m = src.clone(); m.emissive = new Color(tint); m.userData.glow = src.userData.glow; const lib = src.onBeforeCompile;
    m.onBeforeCompile = function (sh, r) { lib.call(this, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLy;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvLy = (modelMatrix * vec4(transformed, 1.0)).y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLy; uniform vec3 uBayY; uniform vec2 uBayK;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float q = vLy - uBayY.x; q /= q > 0.0 ? uBayY.y : uBayY.z; totalEmissiveRadiance *= uBayK.x + uBayK.y * exp(-q * q); }');
      sh.uniforms.uBayY = { value: new Vector3(y, up, down) }; sh.uniforms.uBayK = { value: new Vector2(floor, k) }; };   // (numbers, so that the four share one shader)
    m.customProgramCacheKey = () => 'arcade-lamp-' + src.customProgramCacheKey(); lit.push(m); return m; };
  const lit = [], low = lampLit(M.low, '#fff0d6', 4.1, 1.2, 1.5, 0.2, 1.25), lowBack = lampLit(M.lowBack, '#fff0d6', 3.7, 1.3, 1.5, 0.16, 0.95), upBack = lampLit(M.upBack, '#ffd596', 8.9, 1.0, 1.7, 0.14, 1.35), niche = lampLit(M.niche, '#ffd596', 9.4, 1.4, 1.5, 0.12, 1.5);
  const honey = M.wood.clone(); honey.color.setRGB(1.9, 1.95, 1.2);   // the closed bays' screens: bright varnished timber (a02, n13)
  const led = new MeshBasicMaterial({ color: new Color('#cfd8c8'), toneMapped: false });
  const meshes = meshesOf(acc, { front: M.bay, niche, low, screen: honey, panelLow: M.panelLow, upBack, lowBack, plaster: M.plaster, room: I.plaster, floor: M.marble, wood: M.wood, glass: M.glass, roof: M.roof, outer: M.outer, passage: M.passage, stoneIn: I.white, led, dark: M.darkStone, rail: M.stone, deck: M.stone, rug: I.rug }, { name: 'arcade', shadow: ['front', 'roof', 'niche', 'low', 'upBack', 'lowBack', 'plaster', 'outer', 'deck'] });
  root.add(...Object.values(meshes));
  // the galleries' railings: turned wooden balusters (c08)
  { const at = [], n = 15; for (const b of allBays()) { const m = bayMatrix(sideFrame(b.side), b.run), lw = Math.min(ARC.low.w, b.w - 0.9); for (let i = 0; i < n; i++) at.push(new Matrix4().makeTranslation((i / (n - 1) - 0.5) * (lw - 0.16), ARC.band[1] + 0.15, -0.17).premultiply(m)); }
    const bal = new InstancedMesh(new LatheGeometry([[0.035, 0], [0.018, 0.08], [0.034, 0.2], [0.018, 0.33], [0.03, 0.42], [0.03, 0.5]].map(([r, y]) => new Vector2(r, y * 1.6)), 5), M.wood, at.length); at.forEach((x, i) => bal.setMatrixAt(i, x)); bal.userData.noCollide = true; bal.name = 'balusters'; root.add(bal); }
  // the one stretch of the crowning band whose words are read: Quran 67:28 to the opening of 67:30, over one gallery (c08); which bay it is, is not
  // known (grade D: here the fourth from the west on the north side). Everywhere else the band keeps its scrolls (NOTES.md#inscriptions)
  if (NASKH.ok) { const b = allBays().filter((q) => q.side === 'n')[3], w = b.w - 0.02, c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 * 0.9 / w); const g = c.getContext('2d'), H = c.height, p = islimi(120, { ground: '#2c3568', line: '#4f639c', line2: '#3d5390', cols: ['#b98a3e', '#4f639c', '#5f86b0'], heart: '#8f7a50', weight: 0.5 });
    g.fillStyle = g.createPattern(p, 'repeat'); g.fillRect(0, 0, 2048, H); for (const y of [0, H - 26]) { g.fillStyle = '#b5a074'; g.fillRect(0, y, 2048, 26); g.fillStyle = '#26304e'; for (let i = 0; i < 80; i++) { g.beginPath(); g.arc(12.8 + i * 25.6, y + 13, 6, 0, 7); g.fill(); } } g.fillStyle = '#d9d2bc'; g.fillRect(0, H / 2 - 1, 2048, 3);
    pen(g); g.fillStyle = '#e4dcc6'; letters(g, stacks(g, FRIEZE), 4, 30, 2040, H - 60); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 16;
    const m = new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#f4ecdc', emissiveIntensity: 0, roughness: 0.4 }), q = new Mesh(new PlaneGeometry(w, 0.9).translate(0, 11.3, 0.02).applyMatrix4(bayMatrix(sideFrame('n'), b.run)), m); q.name = 'frieze-verse'; q.receiveShadow = true; q.userData.noCollide = true; m.userData.glow = 0.14; lit.push(m); root.add(q); }
  root.userData.floors = [meshes.floor];
  // night: the iwans lit warm from inside, the rooms' lamps on, the white light strips round the arches (n13, a08)
  const warm = new Color('#ffeccb'), day = new Color('#a8a292');
  root.userData.applyColors = () => {
    const lamp = U.uLamp.value; lampUp(lamp); for (const m of lit) m.emissiveIntensity = m.userData.glow * lamp;
    led.color.copy(day).lerp(warm, lamp).multiplyScalar(MathUtils.lerp(0.85, 1.7, lamp));
  };
  return root;
}
