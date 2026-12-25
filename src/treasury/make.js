// Things of the treasury that are not one part of their own: one bird of the library, one tree, one person, one flag, one text, one carved figure.
//   make(ctx, ['bird', 'whiteStork'])  gives an Object3D, as a part's build(ctx) does. Everything is fetched only when asked for.
import { BoxGeometry, CanvasTexture, Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, Scene, SRGBColorSpace, Vector3 } from 'three';

const hooked = (c) => { const g = c.group ?? c; g.userData.update ??= (t, dt, cam) => c.update?.(t, dt, cam); g.userData.applyColors ??= (col, n) => c.applyColors?.(col, n); return g; };

// ---- a stone of our own for what is carved alone: pale grey limestone with a little honey, its grain in the stone itself
const GRAIN = `float tH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float tN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(tH(i), tH(i + vec3(1,0,0)), f.x), mix(tH(i + vec3(0,1,0)), tH(i + vec3(1,1,0)), f.x), f.y), mix(mix(tH(i + vec3(0,0,1)), tH(i + vec3(1,0,1)), f.x), mix(tH(i + vec3(0,1,1)), tH(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
export function stone({ color = '#b3ada1', warm = '#bfa684', size = 1, seed = 1 } = {}) {
  const m = new MeshStandardMaterial({ color, roughness: 0.86 });
  m.onBeforeCompile = (s) => {
    s.uniforms.tSeed = { value: seed * 13.7 }; s.uniforms.tWarm = { value: new Color(warm) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 tP, vWp, vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntP = position; vWp = (modelMatrix * vec4(position, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 tP, vWp, vWn; uniform vec3 tWarm; uniform float tSeed;\n${GRAIN}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 q = tP * ${(1 / size).toFixed(3)} + tSeed; float a = tN(q * 2.1) * 0.6 + tN(q * 5.3 + 7.0) * 0.4, b = tN(q * 31.0) * 0.5 + tN(q * 90.0) * 0.5, c = tN(vec3(q.x * 7.0, q.y * 1.1, q.z * 7.0) + 3.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, tWarm, smoothstep(0.35, 0.95, a) * 0.22); diffuseColor.rgb *= 0.86 + 0.2 * b + 0.08 * a; diffuseColor.rgb *= 1.0 - 0.05 * smoothstep(0.5, 0.95, c); }`);
  };
  m.customProgramCacheKey = () => 'treasury-stone-' + size; return m;
}
const solid = (geo, mat) => { const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };

// ---- the relief figures of Persepolis, cut as meshes on a slab of their own: figs [[name, x, scale, facing(1|-1), args...]]
const SLABS = {
  lionbull: { w: 4.7, h: 2.45, figs: [['lionBull', -2.15, 1, 1]], cell: 0.0062, left: true },
  guards: { w: 1.62, h: 1.16, figs: [['guarda', -0.46, 1.06, 1], ['guardb', 0.04, 1.06, 1], ['guardc', 0.54, 1.06, 1]], cell: 0.0026 },
  herolion: { w: 1.9, h: 2.62, figs: [['hero', -0.42, 2.45, 1], ['lion', 0.42, 2.35, -1]], cell: 0.0026 },
  king: { w: 1.9, h: 2.9, figs: [['whisk', -0.62, 1.95, 1], ['king', 0.18, 2.5, 1]], cell: 0.0026 },
};
async function slab(ctx, id) {
  const S = SLABS[id], [{ FIG }, { sculptMesh }] = await Promise.all([import('../scenes/persepolis-site/tachara-figures.js'), import('../scenes/persepolis-site/apadana-sculpt.js')]), G = new Group(), mat = stone({ seed: id.length + S.w });
  const back = solid(new BoxGeometry(S.w, S.h, 0.22).translate(0, S.h / 2, -0.111), mat), foot = solid(new BoxGeometry(S.w, 0.07, 0.262).translate(0, 0.035, -0.09), mat); G.add(back, foot); if (id !== 'lionbull') G.add(solid(new BoxGeometry(S.w, 0.07, 0.262).translate(0, S.h - 0.035, -0.09), mat));
  G.userData.ready = Promise.all(S.figs.map(async ([f, x, s, d]) => { const g = await sculptMesh(FIG[f](), [], S.cell); if (d < 0) { const p = g.attributes.position, n = g.attributes.normal, ix = g.index; for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n.setX(i, -n.getX(i)); } for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } }
    const m = solid(g, mat); m.scale.setScalar(s); if (S.left) { g.computeBoundingBox(); m.position.x = -(g.boundingBox.min.x + g.boundingBox.max.x) / 2 * s; } else m.position.x = x; m.position.y = 0.068; G.add(m); })); return G;
}

// ---- the great beasts of Persepolis, whole as they were built
async function beast(ctx, id) {
  const [{ sculpt }, { gateMaterial }, C, F] = await Promise.all([import('../scenes/persepolis-site/gate-sculpt.js'), import('../scenes/persepolis-site/gate-stone.js'), import('../scenes/persepolis-site/apadana-capital.js'), import('../scenes/persepolis-site/gate-figures.js')]);
  const J = { capital: { prims: C.bullUnit(), bounds: C.UNIT_BOUNDS, cell: 0.03 }, griffin: { prims: C.griffinUnit(), bounds: C.UNIT_BOUNDS, cell: 0.03 }, manbull: { prims: F.manBullPrims(true), bounds: [-6.25, -0.05, -1.3, 0.95, 6.75, 1.3], cell: 0.045 }, bull: { prims: [...F.bullPrims(), ...F.bullHead()], bounds: [-6.25, -0.05, -1.3, 1.15, 5.75, 1.3], cell: 0.045 } }[id];
  const G = new Group(), mat = gateMaterial('carve', { seed: 4.1, fresh: true }); G.userData.ready = sculpt({ ...J, noise: 0.002, occ: true }).then((g) => { G.add(solid(g, mat)); }); return G;
}

// ---- the royal texts, each in its own slab
async function text(ctx, id) {
  const [{ inscription }, { packText }] = await Promise.all([import('../lib/script/inscription.js'), import('../scenes/persepolis-site/cuneiform/pack.js')]), T = await { xpa: () => import('../scenes/persepolis-site/cuneiform/text-xpa-nw.js').then((m) => m.XPA_NW), xpb: () => import('../scenes/persepolis-site/cuneiform/text-xpb-east.js').then((m) => m.XPB_E), xpc: () => import('../scenes/persepolis-site/cuneiform/text-xpc-south.js').then((m) => m.XPC_S), a3pa: () => import('../scenes/persepolis-site/cuneiform/text-a3pa.js').then((m) => m.A3PA),
    dpd: () => import('../scenes/persepolis-site/cuneiform/text-dpd.js').then((m) => m.DPD), dpe: () => import('../scenes/persepolis-site/cuneiform/text-dpe.js').then((m) => m.DPE), dpa: () => import('../scenes/persepolis-site/cuneiform/text-dpa-east.js').then((m) => m.DPA_E), kufic: () => import('../scenes/persepolis-site/cuneiform/text-kufic-344.js').then((m) => m.KUFIC_344),
    'dpf-el': () => import('../scenes/persepolis-site/cuneiform/text-dpf.js').then((m) => m.DPF), 'dpa-el': () => import('../scenes/persepolis-site/cuneiform/text-dpa-east-el.js').then((m) => m.DPA_E_EL), 'xpa-el': () => import('../scenes/persepolis-site/cuneiform/text-xpa-ne-el.js').then((m) => m.XPA_NE_EL) }[id]();
  const G = new Group(), e = Math.min(T.w, T.h) * 0.07, d = 0.12, mat = stone({ size: 0.7, seed: T.w * 3 }); G.add(solid(new BoxGeometry(T.w + 2 * e, T.h + 2 * e, d).translate(0, T.h / 2 + e, -d / 2), mat));
  const p = inscription(ctx, { from: () => packText(T), id: 'text', width: T.w, height: T.h, pad: e, look: 'carved', shade: T.words ? 0.6 : 0.9, material: stone({ size: 0.7, seed: T.w * 3 }), near: 1e4, ink: { color: '#6a5f4e', share: 0.55 }, ...(T.words ? { depth: 0.0026, bevel: 0.0017 } : { depth: 0.0085, bevel: 0.0066 }) }); p.position.set(0, T.h / 2 + e, 0.0008); G.add(p); return G;
}

// ---- Susa: its glazed bricks as a panel, its double bull and the statue of Darius, in stone of our own
async function susa(ctx, id) {
  if (id in FRIEZE) { const { friezes } = await import('../scenes/apadana-of-susa/frieze.js'), { map, nmap } = friezes[id](), [w, h] = FRIEZE[id]; for (const t of [map, nmap]) { t.wrapT = RepeatWrapping; t.repeat.y = -1; t.offset.y = 1; } return onSlab(new MeshStandardMaterial({ map, normalMap: nmap, roughness: 0.5 }), w, h); }
  const S = await import('../scenes/apadana-of-susa/sculpt.js'), G = new Group(), g = S.join([id === 'darius' ? S.darius(0) : S.bulls(0)]), a = g.attributes.aAO, c = g.attributes.color; for (let i = 0; i < a.count; i++) { const k = 0.4 + 0.6 * a.getX(i); c.setXYZ(i, k, k, k); }
  const m = stone(id === 'darius' ? { color: '#8f968c', warm: '#a39b84', seed: 3 } : { color: '#a5a49c', warm: '#b9a88a', seed: 5 }); m.vertexColors = true; G.add(solid(g, m)); return G;
}
const FRIEZE = { guards: [1.44, 2.16], lions: [2.88, 2.16], winged: [2.88, 2.16] };
function onSlab(mat, w, h, d = 0.09, side = '#b59a78') { const G = new Group(), e = new MeshStandardMaterial({ color: side, roughness: 0.9 }); G.add(solid(new BoxGeometry(w, h, d).translate(0, h / 2, -d / 2), [e, e, e, e, mat, e])); return G; }

// ---- pieces of the tiles of a shrine in Shiraz, at their size: a pointed panel of its front, two fields of cut tile
async function tiles(ctx, id, kind) {
  if (id === 'panel') {
    const { sidePanel } = await import('../scenes/alaeddin-hossein-shrine/side-panel.js'), w = 5.35, h = 0.85, k = document.createElement('canvas'); k.width = Math.min(8192, ctx.renderer.capabilities.maxTextureSize); k.height = Math.round(k.width * h / w); const g = k.getContext('2d');
    sidePanel(g, kind, 0, 0, k.width, k.height, (x, y, W) => { const t = k.height * 0.082; g.fillStyle = '#8f8c92'; for (const q of [[x, y, W, t], [x, y + k.height - t, W, t], [x, y, t, k.height], [x + W - t, y, t, k.height]]) g.fillRect(...q); g.strokeStyle = '#a98a34'; g.lineWidth = k.height * 0.014; g.strokeRect(x + t, y + t, W - 2 * t, k.height - 2 * t); });
    const m = new CanvasTexture(k); m.colorSpace = SRGBColorSpace; m.anisotropy = 16; return onSlab(new MeshStandardMaterial({ map: m, roughness: 0.4 }), w, h, 0.02, '#4a4650');
  }
  const { zellige } = await import('../scenes/alaeddin-hossein-shrine/zellige.js'), { ringStars } = await import('../scenes/alaeddin-hossein-shrine/ring-stars.js'), t = id === 'zellige' ? zellige(kind, 2) : ringStars(kind, 2), w = 1.8, h = 1.8;
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(t.repeat.x * w, t.repeat.y * h); t.anisotropy = 16; return onSlab(new MeshStandardMaterial({ map: t, roughness: 0.35 }), w, h, 0.03, '#8a8069');
}

// ---- the long bands of the same shrine that hang in its side iwan and on its west wing, each with the colours it has there
const BANDS = {
  buruj: [() => import('../scenes/alaeddin-hossein-shrine/letters/buruj2.js'), 17.6, 0.7583, { look: 'tile', ink: '#eceae4', under: { red: '#a8322c' }, ground: '#1c1c3c', edge: ['#141430', 0.0012] }],
  jumua9: [() => import('../scenes/alaeddin-hossein-shrine/letters/jumua9.js'), 10.669, 0.66, { look: 'tile', ink: '#f0eee8', signs: '#c9c6dc', ground: '#2b2670', edge: ['#1c1850', 0.0015] }],
};

// one lettered board of its great hall, whole: the verse on its navy field, between its squares of flowers, in the border of slanting leaves (sheet: src/scenes/alaeddin-hossein-shrine/hall-bays.js)
const BOARDS = { hadid21: [() => import('../scenes/alaeddin-hossein-shrine/letters/hadid21.js')], hadid22: [() => import('../scenes/alaeddin-hossein-shrine/letters/hall-south.js')], hadid29: [() => import('../scenes/alaeddin-hossein-shrine/letters/hall-south.js')] };
async function board(ctx, id) {
  const [{ inscription }, { plateSheet, CLEAR }, { tileMaterial }, { shrineShared }] = await Promise.all([import('../lib/script/inscription.js'), import('../scenes/alaeddin-hossein-shrine/hall-bays.js'), import('../lib/shrine/tiles.js'), import('../lib/shrine/context.js')]);
  const [from] = BOARDS[id], G = new Group(), S = shrineShared(ctx), w = 2 * CLEAR, h = 0.56, map = plateSheet(ctx.phone ? 1 : 2), glaze = { rough: 0.3, env: 0.45 }, side = new MeshStandardMaterial({ color: '#8d8576', roughness: 0.9 });
  map.wrapS = map.wrapT = RepeatWrapping; map.repeat.set(1, h / 1.2); map.anisotropy = 16;
  const mat = tileMaterial(S, map, null, { ...glaze, glaze: { w, h, tile: 0.2 } }), b = solid(new BoxGeometry(w, h, 0.03).translate(0, h / 2, -0.0152), side); G.add(b); const f = new Mesh(new PlaneGeometry(w, h), mat); f.position.set(0, h / 2, 0); f.receiveShadow = true; G.add(f);
  const m = inscription(ctx, { from, id, width: 2.79, height: 0.4224, pad: 0.0138, look: 'tile', ink: '#eceef2', ground: '#2a267c', edge: ['#1c205c', 0.0015], frame: [], near: 1e4, calm: 0.12, ...glaze }); m.position.set(0, h / 2, 0.0012); G.add(m);
  return G;
}

// the audience relief of the Treasury: its picture is carved beside the page and goes to the graphics card a few rows a frame, by the scene's own hand (persepolis-site/ahead.js); alone, that hand is ours
const TICK = new WeakMap();
async function audience(ctx) {
  const [{ build }, { warmAll }, { treasuryAtlas }] = await Promise.all([import('../scenes/persepolis-site/treasury-relief.js'), import('../scenes/persepolis-site/ahead.js'), import('../scenes/persepolis-site/treasury-atlas.js')]);
  const G = build(ctx), A = treasuryAtlas(ctx.era ?? 'today'), tick = TICK.get(ctx.renderer) ?? warmAll(new Scene(), async () => {}, ctx.renderer, 'today', new Vector3()), t0 = performance.now(); A.start(); TICK.set(ctx.renderer, tick);
  G.userData.ready = new Promise((ok) => { let after = 0; const go = () => { tick(null, false); if ((A.ready && ++after > 60) || performance.now() - t0 > 18000) ok(); else setTimeout(go, 16); }; go(); }); return G;
}

const F = {
  board, audience,
  async shrineband(ctx, id) { const { inscription } = await import('../lib/script/inscription.js'), [from, width, height, o] = BANDS[id]; return inscription(ctx, { from, id, width, height, frame: [], near: 1e4, calm: 0.12, rough: 0.32, env: 0.4, ...o }); },
  async band(ctx, id) {
    const [{ inscription }, D] = await Promise.all([import('../lib/script/inscription.js'), import('../lib/script/drawn.js')]), whole = { 'nur-whole': [{ ...D.NUR, from: () => import('../lib/script/drawn/nur-whole.js') }, 13.874, 0.68], 'zalzala-west': [{ ...D.ZALZALA, ground: '#1e1a5a', edge: ['#100d2e', 0.0015], from: () => import('../scenes/alaeddin-hossein-shrine/letters/zalzala-w2-flat.js') }, 8.081, 0.95], 'sharh-west': [{ ...D.SHARH_WEST, id: 'sharh', far: null, part: [0.018, 0.728], ground: '#1e1a5a', from: () => import('../scenes/alaeddin-hossein-shrine/letters/sharh2.js') }, 5.942, 0.6127], 'qadr-east': [{ ...D.QADR_EAST, id: 'qadr', far: null, part: [0.268, 0.937], ground: '#1e1a5a', from: () => import('../scenes/alaeddin-hossein-shrine/letters/qadr2.js') }, 5.599, 0.6127], 'zalzala-east': [{ ...D.ZALZALA, ground: '#1e1a5a', edge: ['#100d2e', 0.0015], from: () => import('../scenes/alaeddin-hossein-shrine/letters/zalzala-e2-flat.js') }, 8.443, 0.95] }[id];
    return inscription(ctx, { ...whole[0], width: whole[1], height: whole[2], near: 1e4 });
  },
  // a field of src/lib/relief/tile.js, laid a little every frame while one already sees it (at once when nothing moves)
  async mosaic(ctx, id, w, h) { const [{ loadTile }, d] = await Promise.all([import('../lib/relief/tile.js'), { scroll: () => import('../lib/relief/drawn/scroll.js'), 'star-net': () => import('../lib/relief/drawn/star-net.js') }[id]()]), G = loadTile({ drawing: d.default, w, h, from: 1e4, close: 1e4, slice: 6 }); G.position.x = -w / 2; if (ctx.STILL) await G.userData.load('near'); else await G.userData.load('far'); const O = new Group(); O.add(G); return O; },
  text, slab, beast, susa, tiles,
  async kind(ctx, k) { const [{ inscription }, { KINDS }] = await Promise.all([import('../lib/script/inscription.js'), import('../lib/script/kinds.js')]); return inscription(ctx, { ...KINDS[k], near: 1e4 }); },
  async bird(ctx, name) { return (await import('../lib/birds/alone.js')).birdAlone(name, name); },
  async fish(ctx, name) { const { makeFish } = await import('../lib/fish.js'); return hooked(makeFish({ species: name, count: 1, mode: 'single', water: false, still: true, seed: 3, lod: { fixed: 'near' }, area: { center: [0, 0], r: 0.01 }, depth: [1.5, 1.5] })); },
  // list: [{ outfit, body, pose, x? }], in the colours of their palette (src/lib/people/palettes.js), all facing us
  async person(ctx, palette, list, seed = 4) { const { makePeople } = await import('../lib/people.js'), n = list.length; return hooked(makePeople({ palette, seed, still: true, points: list.map((o, i) => ({ x: (i - (n - 1) / 2) * 0.95, y: 0, z: 0, rot: 0, pose: 'stand', body: 'man', ...o })), lod: { close: 1e3, near: 2e3, far: 3e3, dot: 4e3 } })); },
  async tree(ctx, name, i = 0) {
    const m = await { cypress: () => import('../lib/plants/cypress.js'), plane: () => import('../lib/plants/plane.js'), palm: () => import('../lib/plants/palm.js'), orange: () => import('../lib/plants/orange.js'), pomegranate: () => import('../lib/plants/pomegranate.js'), pine: () => import('../lib/plants/pine.js'), broadleaf: () => import('../lib/plants/broadleaf.js'), eucalyptus: () => import('../lib/plants/eucalyptus.js') }[name](), [{ treePart }, { shared }] = await Promise.all([import('../lib/plants/forest.js'), import('../lib/plants/stage.js')]);
    return treePart(shared(ctx), { kinds: m.kinds().slice(i, i + 1), looks: m.looks });
  },
  async flag(ctx, file, fn, o = {}) { const m = await { qajar: () => import('../lib/flags/qajar.js'), afsharid: () => import('../lib/flags/afsharid.js'), carried: () => import('../lib/flags/carried.js'), dome: () => import('../lib/flags/dome.js') }[file](); return m[fn](ctx, o); },
};
export const make = (ctx, [f, ...a]) => F[f](ctx, ...a);
