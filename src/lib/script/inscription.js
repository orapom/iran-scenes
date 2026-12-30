// ONE CALL for every written band, sign, stone and tablet (README, "Light"):
//   const m = inscription(ctx, { from: () => import('./letters/front.js'), id: 'nur', width: 14, height: 0.68, look: 'tile', near: 40, ink: '#e9e3d3', ground: '#1d1838' });
//   m.position.set(...); scene.add(m);                            // it faces +z, its middle at 0, 0; nothing else to call or to update
// The packed text (bake/pack.py) is fetched when the eye comes within `near` metres; until then its colours stand there. Sharp at arm's length, calm from afar, at a fixed cost on the graphics card.
import { BufferGeometry, Color, DataTexture, Float32BufferAttribute, FrontSide, Group, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, Shape, ShapeGeometry, Vector2, Vector3, Vector4 } from 'three';
import { shrineShared } from '../shrine/context.js';
import { tileMaterial } from '../shrine/tiles.js';
import { later, first } from '../ready.js';
import { store } from './light/store.js';
import { paintLook, cutLook, lampLook } from './light/look.js';
import { farSheet, fits } from './light/far.js';

// look: 'tile' glazed 20 cm tiles | 'painted' matt colour on plaster, wood or cloth | 'carved' cut in with a V-shaped chisel | 'raised' standing out of the ground
// width, height: the written field in metres (default: the text's own size); the text keeps its proportions within 4 % and is never cut off; pad: metres round it; frame: [[metres, colour], ...] from the outside in
// ink, signs, under: { <pen>: colour or { color, metal, rough } }, edge: [colour, metres], ground, tile: metres; carved and raised: depth, bevel, material (the stone itself; else `ground` as its colour), ink laid in the cut, worn: metres the edges have crumbled
// deep: { soft, sink, tones, share } a ground like old glaze: the layers under the letters soft at their edge and coming and going, the ground itself in several tones (look.js; tile and painted)
// radius: metres, a band that runs round a shaft (seen from outside; below 0: from inside); part: [from, to] in shares of the text's length (one side of a room); fallback size: w, h where width, height are left out
// far: the text's small far picture (bake/far.mjs: `import far from './letters/front.far.js'`), shown from the first frame until the letters have come; without it the band's mean colour, or its own `material`, stands there
// first: true  a band of the opening view: fetched at once, not when it is first drawn, and, when it has no `far`, the page's loading screen waits for it (3 seconds at most)
// lit: { from: 'above' | 'below', color, strength 1, out 0.5, off 0.35 }  a strip of lamps along the band by night: `out` metres before it, `off` metres beyond its edge; it comes on with the scene's lamps
// ground: null  (tile, painted) no ground at all: the letters lie on whatever is behind them, a few millimetres before it; nothing is seen until they have come
// outline: [[u, v], ...]  a field with a rim of its own (stepped lobes): its corners in shares of the whole panel with its frame, 0, 0 the lower left and 1, 1 the upper right one; what lies outside is not there (flat bands only; `frame` stays the straight one)
// shadow: false  no shadow falls on it (a wall whose material has a shadow map of its own would get two); bare: true  the first picture takes the `material` without its shader hook (one that reads names only the letters' shader has)
export function inscription(ctx, o) {
  const G = new Group(), near = o.near ?? 45, look = o.look ?? 'tile', state = { asked: false, dead: false }, clear = o.ground === null && look !== 'carved' && look !== 'raised'; G.name = 'inscription'; G.userData.text = o.id;
  const pad = o.pad ?? 0, frame = o.frame ?? [], rim = pad + frame.reduce((a, b) => a + b[0], 0), S = shrineShared(ctx), quick = o.wait === false, pic = fits(o.far?.[o.id] ?? (o.far?.d ? o.far : null), (o.width ?? 1) / (o.part ? o.part[1] - o.part[0] : 1), o.height ?? 1) ? o.far[o.id] ?? o.far : null; let done, made = null; G.userData.ready = new Promise((r) => { done = r; });
  if (!(o.width && o.height)) { G.userData.pending = true; load(); } else stand();
  function stand() {
    const W = o.width + 2 * rim, H = o.height + 2 * rim, m = new Mesh(strip(W, H, 0, 1, o.radius), plain(W, H)); m.receiveShadow = o.shadow ?? true; G.add(m); made = m; if (o.first) load();
    m.onBeforeRender = (r, s, cam) => { state.cam = cam; dusk(m.material); m.getWorldPosition(P0); const d = P0.distanceTo(P1.setFromMatrixPosition(cam.matrixWorld)) - Math.hypot(W, H) / 2;
      if (!o.radius && m.material.side === FrontSide && P1.sub(P0).dot(N0.setFromMatrixColumn(m.matrixWorld, 2)) < 0) return;      // seen from behind: not seen
      state.size = Math.min(W, H) / Math.max(1, d); state.at = performance.now(); if (!state.asked && d < near) load(); };
  }
  function dusk(m) { if (!m.userData.shrineEnv || o.material) return; const n = S.U.uNight.value; m.envMap = n > 0.5 ? S.env.night : S.env.day; m.envMapIntensity = (o.env ?? 0.8) + (0.5 - (o.env ?? 0.8)) * n; }      // glaze mirrors the day or the night
  // what stands there until then: glazed as the band will be, the stone or cloth itself, or its mean colour
  function plain(W, H) {
    const cut = look === 'carved' || look === 'raised', map = pic && !clear && !o.material?.map ? farSheet(pic, { ...o, look, ...(o.material && cut ? { ground: '#ffffff' } : {}) }, { W, H, rim, part: o.part }) : null; let m;
    if (clear) return new MeshStandardMaterial({ transparent: true, opacity: 0, depthWrite: false });
    if (o.material && (cut || map || o.material.map)) { m = o.material.clone(); if (!o.bare) { m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey; } m.userData = o.material.userData; if (map) { m.map = map; if (!cut) m.color.set('#ffffff'); } }      // (cut in the stone: the stone's colour times the letters; painted: the paint's own ground, as look.js has it)
    else if (map && look === 'tile') m = tileMaterial(S, map, null, { rough: o.rough ?? 0.16, env: o.env ?? 0.8, glaze: o.tile === 0 ? null : { w: W, h: H, tile: o.tile ?? 0.2, ...(o.glaze ?? {}) } });
    else m = new MeshStandardMaterial({ color: map ? '#ffffff' : mean(), map: map ?? (o.lit ? white() : null), roughness: look === 'tile' ? 0.3 : o.rough ?? 0.9 });
    if (o.lit) lampLook(m, S, o.lit, H); return m;
  }
  function mean() { const c = new Color(o.ground ?? '#cfc6b4'); if (look === 'tile' || look === 'painted') c.lerp(new Color(o.ink?.color ?? o.ink ?? '#f3efe2'), o.calm ?? 0.28); return c; }
  // whose turn it is in the letters' thread: first what stands in the picture now, the largest before the others
  const rank = () => (performance.now() - (state.at ?? -1e9) < 700 ? 1000 + 1000 * state.size : o.first ? 900 : 1);
  function load() {
    state.asked = true; const p = Promise.resolve(typeof o.from === 'function' ? o.from() : o.from).then((m) => { const T = m.default ?? m, t = T[o.id ?? Object.keys(T)[0]]; if (!t) throw new Error(`script: no text "${o.id}"`); return t; });
    const all = p.then(async (t) => { const s = store(ctx.renderer), q = await s.open(t, rank); if (state.dead) return; await Promise.all(raise(s, t, q)); }).then(() => done(G), (e) => { console.error('inscription', o.id, e); done(G); }); if (!quick) later(all, `inscription ${o.id ?? ''}`); if (o.first && !pic) first(all);
  }
  function raise(s, t, q) {
    const w = o.width ?? t.w * (o.part ? o.part[1] - o.part[0] : 1), h = o.height ?? t.h, x0 = (o.part?.[0] ?? 0) * t.w, tw = (o.part ? o.part[1] - o.part[0] : 1) * t.w, k = Math.min(w / tw, h / t.h), sx = Math.min(w / tw, k * 1.04), sy = Math.min(h / t.h, k * 1.04), W = w + 2 * rim, H = h + 2 * rim, ox = rim + (w - tw * sx) / 2, oy = rim + (h - t.h * sy) / 2, n = Math.max(1, Math.ceil(W / 9)), wait = [];
    for (let i = 0; i < n; i++) wait.push(panel(s, t, q, { W, H, a: i / n, b: (i + 1) / n, ox, oy, sx, sy, x0, tw }));
if (made) { const old = made; made = null; Promise.all(wait).then(() => go(old)); } return wait;
  }
  // the sharp band is there, under the first picture: that one thins out over it, so nothing flashes
  function go(old) {
    const end = () => { G.remove(old); old.geometry.dispose(); if (old.material.map && pic) old.material.map.dispose(); old.material.dispose(); state.veil?.dispose(); }; if (ctx.STILL || state.dead || !state.veil) return end();
    old.material = state.veil; old.receiveShadow = false; old.renderOrder = 1; let t0 = 0; old.onBeforeRender = () => { dusk(state.veil); const n = performance.now(); t0 ||= n; state.veil.opacity = Math.max(0, 1 - (n - t0) / 350); if (n - t0 > 350 && !state.ended) { state.ended = true; setTimeout(end); } };
  }
  function veil() {      // the first picture's material once more, see-through; made with the band's, so that no frame waits for its shader
    if (state.veil || !made || ctx.STILL || clear) return; const a = made.material, m = a.clone(); m.onBeforeCompile = a.onBeforeCompile; m.customProgramCacheKey = a.customProgramCacheKey; m.userData = a.userData; m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; state.veil = m; return m;
  }
  function panel(s, t, q, d) {
    const pw = (d.b - d.a) * d.W, px = d.a * d.W, f0 = Math.max(0, (px - d.ox) / d.sx), f1 = Math.min(d.tw, (px + pw - d.ox) / d.sx), cut = look === 'carved' || look === 'raised', pens = [], layers = [], far = [], at = []; if (f1 <= f0) return Promise.resolve();
    const lay = (i, c, ink) => { at.push(far.length); far.push([i, 0]); if (ink && o.edge) far.push([i, o.edge[1] / d.sx]); pens.push(i); layers.push({ ...(typeof c === 'object' && !c.isColor ? c : { color: c }), ink }); };
    if (cut) pens.push(0); else { for (const [p, c] of Object.entries(o.under ?? {})) { const i = q.pens.indexOf(p); if (i > 0) lay(i, c, false); } const g = q.pens.indexOf('signs'); if (g > 0 && o.signs !== null) lay(g, o.signs ?? o.ink ?? '#f3efe2', false); lay(0, o.ink ?? '#f3efe2', true); }
    const depth = Math.abs(o.depth ?? (look === 'carved' ? 0.006 : 0.012)), bevel = o.bevel ?? (look === 'carved' ? depth * 1.15 : depth * 0.45);
    const b = s.add({ rank, key: q.key, pens, far, at, half: cut, prof: cut ? { depth: depth / d.sx, wide: bevel / d.sx } : null, x0: d.x0 + f0, w: f1 - f0, h: t.h, R: cut ? 24 : Math.max(4, Math.ceil((o.edge?.[1] ?? 0) * 1500) + 2) }, d.sx);
    let m; if (look === 'tile') m = tileMaterial(S, white(), null, { rough: o.rough ?? 0.16, env: o.env ?? 0.8, glaze: o.tile === 0 ? null : { w: d.W, h: d.H, tile: o.tile ?? 0.2, ...(o.glaze ?? {}) } }); else m = o.material ? o.material.clone() : new MeshStandardMaterial({ roughness: o.rough ?? 0.88 });
    if (o.material) { m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey; m.userData = o.material.userData; } else if (cut) { m.color.set(o.ground ?? '#cfc6b4'); if (o.ink?.rough != null) { m.envMap = S.env.day; m.userData.shrineEnv = true; } }
    if (clear) { m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; }
    const keep = !clear && !!m.map && look !== 'tile'; m.map ??= white(); const at2 = [d.ox + f0 * d.sx, d.oy];
    const L = { W: d.W, H: d.H, at: at2, scale: [d.sx, d.sy], ground: clear ? null : o.ground ?? '#1d2560', layers, edge: o.edge, frame, calm: o.calm, map: keep, glazed: look === 'tile', proud: o.proud, deep: o.deep, depth: look === 'carved' ? -depth : depth, bevel, ink: cut ? o.ink : null, shade: o.shade, shift: o.shift, worn: o.worn, grain: cut && ((!o.material && o.grain !== 0) || o.worn) ? { noise: S.U.noise, rough: o.material ? (o.worn && o.grain) || 0 : o.grain ?? 1 } : null };
    const U = cut ? cutLook(m, b, L) : paintLook(m, b, L), mesh = new Mesh(strip(d.W, d.H, d.a, d.b, o.radius), m), over = !!made; if (o.lit) lampLook(m, S, o.lit, d.H); mesh.receiveShadow = o.shadow ?? true; mesh.castShadow = o.castShadow ?? false; mesh.name = `inscription ${o.id ?? ''}`; let t0 = 0;
    b.wake = ctx.STILL ? redraw : null;
    b.setFar = (tex, texel) => { U.uInB.value = tex; U.uInM.value.w = texel; if (ctx.STILL || over) U.uInY.value = 1; else if (!U.uInY.value) t0 = performance.now(); };
    mesh.onBeforeRender = (r, sc, cam) => { dusk(m); watch(s, b, mesh, cam, r, at2, d); if (t0) { const v = Math.min(1, (performance.now() - t0) / 350); U.uInY.value = ctx.STILL ? 1 : v; if (v === 1) t0 = 0; } };
    m.addEventListener('dispose', () => { if (!b.gone) s.drop(b); }); mesh.userData.band = b;
    return new Promise((ok) => { b.come = async () => {      // the shader is made beside the page's thread first, so that no frame waits for it
        if (state.come?.has(b)) return; (state.come ||= new Set()).add(b); let root = G; while (root.parent) root = root.parent;
        const v = veil(), both = v ? new Group().add(new Mesh(mesh.geometry, v)) : null, sc = root.isScene ? root : ctx.scene; ctx.grade?.(mesh); if (both) ctx.grade?.(both); if (both) ctx.renderer.compileAsync(both, state.cam ?? ctx.camera, sc).catch(() => {});
        try { await Promise.race([ctx.renderer.compileAsync(mesh, state.cam ?? ctx.camera, sc), new Promise((r) => setTimeout(r, 4000))]); } catch { /* it is made when first drawn, then */ }
        if (!state.dead) G.add(mesh); b.wake?.(); ok();
      }; s.seen(b, o.width ? eye(d) : 200); });
  }
  // how large the band is seen by the page's camera, so that a band of the opening view gets its far picture right the first time
  function eye(d) { const c = state.cam ?? ctx.camera; if (!o.first || !c?.isPerspectiveCamera) return 60; let root = G; while (root.parent) root = root.parent; if (!root.isScene) return 60; G.updateWorldMatrix(true, false); c.updateWorldMatrix(true, false); G.getWorldPosition(P0); const l = Math.max(1, P0.distanceTo(P1.setFromMatrixPosition(c.matrixWorld))); return c.projectionMatrix.elements[5] * ctx.renderer.domElement.height / 2 / l; }
  // a place of the panel (metres from its upper left corner) in the group's own space
  function spot(x, y, W, H, v) { if (!o.radius) return v.set(x - W / 2, H / 2 - y, 0); const a = (x - W / 2) / o.radius; return v.set(Math.sin(a) * o.radius, H / 2 - y, (Math.cos(a) - 1) * o.radius); }
  function watch(s, b, mesh, cam, r, at2, d) {
    M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(mesh.matrixWorld); r.getCurrentViewport(VP); const E = M.elements, sc = Math.abs(cam.projectionMatrix.elements[5]) * VP.w / 2 * mesh.matrixWorld.getMaxScaleOnAxis(); let need = 0; const list = [], c = b.cell * 2, near2 = cam.isPerspectiveCamera;
    P1.setFromMatrixPosition(cam.matrixWorld); IV.copy(mesh.matrixWorld).invert(); P1.applyMatrix4(IV); const size = c * d.sx, ni = Math.ceil(b.w / c), nj = Math.ceil(b.h / c);
    for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) {
      const x = Math.min(b.w, (i + 0.5) * c) * d.sx + at2[0], y = Math.min(b.h, (j + 0.5) * c) * d.sy + at2[1]; spot(x, y, d.W, d.H, P0); const dist = Math.max(0.05, P0.distanceTo(P1) - size * 0.5), px = near2 ? sc / dist : sc; if (px > need) need = px; if (px < 330) continue;
      const w = E[3] * P0.x + E[7] * P0.y + E[11] * P0.z + E[15], X = E[0] * P0.x + E[4] * P0.y + E[8] * P0.z + E[12], Y = E[1] * P0.x + E[5] * P0.y + E[9] * P0.z + E[13], g = size * 0.8 * sc / (VP.w / 2) * 1.1; if (w < -size || Math.abs(X) > w + g * 1.4 || Math.abs(Y) > w + g * 1.4) continue; list.push([px, i, j]);
    }
    s.seen(b, need); for (const [px, i, j] of list) { s.want(b, 1, i, j, px + 1e4); if (px > 850) for (const [u, v] of FOUR) if ((i * 2 + u) * b.cell < b.w && (j * 2 + v) * b.cell < b.h) s.want(b, 0, i * 2 + u, j * 2 + v, px); }
  }
  // the panel from share a to share b of its length: a flat piece, or a stretch of a shaft; uv run over the whole
  function strip(W, H, a, b, R) {
    if (!R && o.outline) {      // (each piece of a long band keeps its own stretch of the outline)
      const P = beyond(beyond(o.outline, a, 1), b, -1), g = new ShapeGeometry(new Shape(P.map(([u, v]) => new Vector2((u - 0.5) * W, (v - 0.5) * H)))), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5); return g;
    }
    if (!R) { const g = new PlaneGeometry((b - a) * W, H); g.translate((a + (b - a) / 2 - 0.5) * W, 0, 0); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, a + (b - a) * u.getX(i)); return g; }
    const n = Math.max(2, Math.ceil((b - a) * W / Math.abs(R) / 0.06)), p = [], N = [], uv = [], ix = [], v = new Vector3(); for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n, an = (s - 0.5) * W / R; for (const y of [0, H]) { spot(s * W, y, W, H, v); p.push(v.x, v.y, v.z); N.push(Math.sin(an), 0, Math.cos(an)); uv.push(s, 1 - y / H); } if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); } }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
  }
  G.userData.dispose = () => { state.dead = true; G.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); state.veil?.dispose(); };
  G.userData.applyColors = (col, night, sky) => { S.setNight(night, sky); };
  return G;
}
// the part of an outline on one side of u = at
const beyond = (P, at, s) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length], a = (p[0] - at) * s, b = (q[0] - at) * s, m = a * b < 0 ? [[at, p[1] + (q[1] - p[1]) * a / (a - b)]] : []; return a >= 0 ? [p, ...m] : m; });
const P0 = new Vector3(), P1 = new Vector3(), N0 = new Vector3(), M = new Matrix4(), IV = new Matrix4(), VP = new Vector4(), FOUR = [[0, 0], [1, 0], [0, 1], [1, 1]];
// (a page that keeps still for people who asked for it draws only when told: the engine draws again when the page is looked at anew)
let again = 0; const redraw = () => { if (!again) again = setTimeout(() => { again = 0; document.dispatchEvent(new Event('visibilitychange')); }, 30); };
const white = () => { const t = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.colorSpace = SRGBColorSpace; t.needsUpdate = true; return t; };
