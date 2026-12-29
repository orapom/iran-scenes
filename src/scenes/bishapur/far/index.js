// What is out of sight, or too far off to be seen in full, is not drawn in full: for the whole world of Bishapur, without its parts knowing.
//   - large meshes (land, walls, reliefs, houses) go cell by cell: only cells in sight, not those whose faces all look away, each at a level whose lost detail is under a pixel (mesh-cells.js);
//   - things set up many times (stones, tufts, crowns) likewise, the grass farther off with fewer and wider blades (set-cells.js, tufts.js);
//   - what is itself smaller than a pixel is left out;
//   - while the eye stands still, also what stands behind something, and every single copy outside the picture (rest.js; ?rest=0 turns it off).
// The levels of what the opening view shows are made before its first picture (first(), called by world.js), those of all else as it comes, by two workers, heaviest first, by the clock and not by
// pictures (a phone that draws six a second had to wait 13 s for them, and drew 4 to 5 million triangles meanwhile, 26 Dec 2026); until then a thing is drawn as before. The change lasts only while a picture is drawn: the
// walk's floors and walls (src/explore.js), rays and the parts themselves see every mesh as it was made. The sun's map gets the cells its own frame holds.
// On a phone a pixel is a tenth of a millimetre: there a little more than a pixel may go (`give`). ?far=0 turns all of it off, for comparing.
import { Frustum, Group, Matrix4, Vector2, Vector3 } from 'three';
import { join, leave } from './jobs.js';
import { meshCells } from './mesh-cells.js';
import { SetView, setCells, shapesOf } from './set-cells.js';
import { alike, Gathered } from './gather.js';
import { fit, HEAVY, PER, phone, weight } from './fit.js';
import { resting } from './rest.js';
import { cones } from './cone.js';
export { phone };

const MANY = 8, LOOK = 650, LANES = 4, FIRST = 1500, FEW = 4, SOLE = 60000, WIDE = 60, QUIET = 6000;   // copies; ms between two looks for new parts; how many are worked on at a time; ms the opening may wait for its levels; sets of one shape that are gathered; what has cells of its own anyway: triangles, metres; ms after the last look from straight above

export function farLevels(scene, renderer, sun) {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('far') : null, root = new Group(), known = new Map(), wish = [], changed = []; root.name = 'far'; root.userData.noWarm = true; scene.add(root); join();
  const S = { eye: new Vector3(), dir: new Vector3(), sight: new Frustum(), wide: new Frustum(), shade: null, px: 0, tiny: 1, free: 1, turns: 0, cone: null, rest: null }, rest = resting(renderer), cone = cones(), P = new Matrix4(), size = new Vector2(), own = [], kin = new Map(); let looked = -1e9, jobs = 0, dead = false, depth = 0, held = false, high = 0, flat = 0;
  const state = { on: q !== '0', give: phone() ? 2.2 : 0.9, soft: 1, known, own, kin, made: 0, get busy() { if (jobs || wish.length) return true; for (const k of kin.values()) if (k.wait) return true; return false; } };

  S.rest = rest; if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('rest') === '0') rest.off = true;
  const sets = () => { const L = own.filter((w) => shown(w.like)); for (const e of known.values()) if (e.view?.cells && e.m.isInstancedMesh && shown(e.m)) L.push(e.view); for (const k of kin.values()) for (const o of k.ones) if (o.any) L.push(o.view); return L; };
  // on phones src/fit/arrays.js lets go of a shape's numbers once they were sent and reads them back from the card; of buffers that leave the card here nothing could be read back (all zeros, 25 Dec 2026): such a shape keeps its own
  const stay = (g) => { for (const k in g.attributes) { const a = g.attributes[k]; if (a.__back !== 2) { void a.array; a.__back = 2; } } };
  const want = (e) => { if (wish.includes(e)) return; const g = e.m.geometry; if (!Object.values(g.attributes).some((a) => a.isInterleavedBufferAttribute)) stay(g); wish.push(e); };   // (kept from the start: a reading back waits for the whole queue of the card)
  function look(now = false) {   // parts that have come since
    looked = performance.now();
    scene.traverse((m) => {
      if (!m.isMesh || m.userData.far) return; let e = known.get(m); if (e?.one) return;   // (gathered: looked at picture by picture, below)
      const g = m.geometry; if (e && e.g === g && !e.view?.stale && (!m.isInstancedMesh || (e.ver === m.instanceMatrix.version && e.count === m.count))) return;
      if (e) { if (e.view && !m.isInstancedMesh && e.g === g && e.view.cutOnly) { for (const k of e.kept || []) k.gone(); e.kept = [e.view]; } else e.view?.gone(); if (++e.turns > 8) { e.view = null; e.g = g; e.ver = m.instanceMatrix?.version; e.count = m.count; return; } } else known.set(m, e = { m, turns: 0 });   // (what changes again and again is left alone)
      e.view = null; e.g = g; e.ver = m.instanceMatrix?.version; e.count = m.count; if (!fit(m)) return; if (!m.isInstancedMesh || weight(m) >= SOLE || (weight(m) >= HEAVY && wideSet(m))) { if (weight(m) >= HEAVY) want(e); return; }
      const k = alike(m); let q = kin.get(k); if (!q) kin.set(k, q = { fresh: new Set(), ones: [], wait: 0 }); q.fresh.add(m); q.wait = 2;
    });
    // small sets of one shape are drawn as one, once no more of them have come for a while
    for (const [k, q] of kin) {
      if (!q.wait || (--q.wait && !now)) continue; q.wait = 0; let L = [...q.fresh].filter((m) => m.parent && known.get(m)?.turns < 4 && !known.get(m).one); q.fresh.clear(); if (!L.length) { if (!q.ones.length) kin.delete(k); continue; }
      // (what came later is gathered by itself, and with what was there only when that is not much more: a palace comes patch by patch, and all its stones were gathered anew for each)
      while (q.ones.length && !L[0].material.transparent && (q.ones.at(-1).sets.length < L.length * 2 || L.length < FEW)) L = [...part(q, q.ones.at(-1)).filter((m) => m.parent), ...L];
      if (L.length >= FEW && !L[0].material.transparent) { const o = new Gathered(L, root, state.soft); q.ones.push(o); for (const m of L) known.get(m).one = o; continue; }
      if (!q.ones.length) kin.delete(k); for (const m of L) { const e = known.get(m); if (m.count >= MANY && weight(m) >= HEAVY) want(e); }
    }
  }
  const part = (q, o) => { q.ones = q.ones.filter((p) => p !== o); o.gone(); for (const m of o.sets) { const e = known.get(m); if (e) e.one = null; } return o.sets; };
  const wideSet = (m) => { if (!m.boundingSphere) m.computeBoundingSphere(); return m.boundingSphere.radius > WIDE; };
  const shown = (m) => { for (let p = m; p; p = p.parent) if (!p.visible) return false; return true; };
  function work() { let n = -1; while (jobs < LANES && wish.length && wish.length !== n) { n = wish.length; one(); } }
  function one() {
    if (jobs >= LANES || !wish.length || dead) return; let best = -1, k = -1; for (let i = 0; i < wish.length; i++) { const w = weight(wish[i].m) * (shown(wish[i].m) ? 20 : 1); if (w > best) { best = w; k = i; } }
    const e = wish.splice(k, 1)[0], { m, g } = e; m.updateWorldMatrix(true, false); if (!fit(m)) return;
    jobs++; Promise.resolve(m.isInstancedMesh ? setCells(m, root, m.userData.soft || state.soft) : meshCells(m, PER)).then((v) => { jobs--; if (dead || e.g !== g || m.geometry !== g) { v?.gone(); return; } e.view = v; if (!v && !m.isInstancedMesh && (e.tries = (e.tries || 0) + 1) < 6 && !wish.includes(e)) wish.push(e); if (v) { state.made++; if (m.isInstancedMesh) m.dispose(); else { for (const k of e.kept || []) k.sleep(); g.dispose(); } } if (wish.length && !document.hidden) setTimeout(work); }   /* (its own buffers leave the graphics card; back by themselves if it is ever drawn again) */, (x) => { jobs--; console.warn('far:', x); });
  }

  const before = scene.onBeforeRender, after = scene.onAfterRender;
  scene.onBeforeRender = function (r, sc, camera, rt) {
    before.call(this, r, sc, camera, rt); if (!camera.isPerspectiveCamera || depth++ || dead) return; if (held) back();   // (explore mode looks straight down with a flat camera, and calls this by itself)
    if (state.on) { if (performance.now() - looked > LOOK) look(); work(); if (flat && performance.now() - flat > QUIET) flat = off() ? 0 : performance.now(); }
    swap(camera);
  };
  function swap(camera, now = false) {   // each thing in the shape this picture needs
    renderer.getDrawingBufferSize(size); S.eye.setFromMatrixPosition(camera.matrixWorld); S.dir.setFromMatrixColumn(camera.matrixWorld, 2); S.px = 2 / (camera.projectionMatrix.elements[5] * (high || size.y)) * state.give; S.tiny = Math.min(1, 0.9 / state.give); S.free = 1;
    S.sight.setFromProjectionMatrix(P.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); P.copy(camera.projectionMatrix); P.elements[0] *= 0.66; P.elements[5] *= 0.75; S.wide.setFromProjectionMatrix(P.multiply(camera.matrixWorldInverse)); S.cone = cone(camera, S); S.turns = 3;
    S.shade = null; const sm = renderer.shadowMap; if (sm.enabled && (sm.autoUpdate || sm.needsUpdate) && sun?.castShadow && sun.visible) { sun.shadow.updateMatrices(sun, camera); S.shade = sun.shadow.getFrustum(0); }
    rest.look(camera, S, now);
    if (state.on) for (const e of known.values()) {
      const { m } = e; let { view } = e; if (e.kept?.length && (!view || view.stale) && !e.kept[0].stale) { const k = e.kept[0]; if (view) { e.view = k; e.kept[0] = view; } view = k; }   // (cut and uncut land, by turns)
      if (!m.isInstancedMesh && (!view || view.stale)) { const w = view || e.kept?.[0]; if (w?.cutOnly && m.visible && shown(m)) w.putWhole(changed); continue; }
      if (!view || !m.visible || m.geometry !== e.g || !shown(m)) continue;
      if (m.isInstancedMesh) { if (m.instanceMatrix.version !== e.ver || m.count !== e.count) continue; changed.push(m, null, null, true); m.visible = false; view.settle(S); view.show(true); shownSets.push(view); } else { view.settle(S); view.put(changed); }
    }
    parents.clear(); if (state.on) for (const q of kin.values()) for (const o of q.ones) { if (!o.look(shown, parents)) { for (const m of part(q, o)) { const e = known.get(m); if (e) { e.turns += 2; e.g = null; } } continue; } if (o.any) { o.view.settle(S); o.view.show(true); shownSets.push(o.view); } }
    for (const view of own) if (view.like.visible && shown(view.like)) { view.like.visible = false; changed.push(view.like, null, null, true); view.settle(S); view.show(true); shownSets.push(view); }
  }
  // Explore mode reads floors and walls from straight above with every shape whole (src/explore-near.js): all that had left the graphics card for its levels was on it again, and stayed: 80 MB more by relief I, 150 by the
  // cave's village (29 Dec 2026). So it leaves once more, some seconds after the last such look. -> false: something is just being cut anew and still lends its list of triangles; asked again later
  function off() {
    let all = true; for (const e of known.values()) {
      const { m, view } = e; if (e.one) { m.dispose(); continue; } if (!view || m.geometry !== e.g) continue; if (m.isInstancedMesh) { m.dispose(); continue; }
      if (view.stale || view.whole || e.kept?.some((k) => k.whole)) { all = false; continue; } e.g.dispose(); view.lean();
    } state.offs = (state.offs || 0) + 1; return all;
  }
  const shownSets = [], parents = new Map();
  function back() {   // and all as it was made
    held = false; for (let i = 0; i < changed.length; i += 4) { const m = changed[i]; if (changed[i + 1]) { m.geometry = changed[i + 1]; m.material = changed[i + 2]; } m.visible = changed[i + 3]; } changed.length = 0; for (const s of shownSets) s.show(false); shownSets.length = 0;
  }
  scene.onAfterRender = function (...a) {
    if (a[2]?.isOrthographicCamera) { state.flats = (state.flats || 0) + 1; flat = state.on && !dead && !off() ? performance.now() : 0; }   // (at once, batch by batch: together they were 200 MB on the card for a moment)
    if (a[2]?.isPerspectiveCamera && !--depth) { back(); if (state.on && !dead) rest.ask(a[2], known, sets()); }
    after.apply(this, a);
  };
  // before the first picture: all that stands so far is cut into cells and levels while the page goes on with its loading picture, then put as the opening view (`camera`) will show it, so that the shaders
  // and shapes handed to the graphics card ahead (src/first-shaders.js) are those that are drawn: the full shapes never go there. Put back by the first picture, or by the scene's first step (`free`)
  state.first = function* (camera, tall) {
    if (!state.on) return; const t = performance.now(); let rest = false; setTimeout(() => { rest = true; }, 0); scene.updateMatrixWorld(true); look(true); yield;
    while (!dead && (jobs || wish.length) && performance.now() - t < FIRST && (rest || performance.now() - t < 60)) { work(); yield rest ? new Promise((f) => setTimeout(f, 4)) : undefined; }   // (run through in one go, without a rest for the workers' answers, it gives up at once)
    if (dead) return; state.took = Math.round(performance.now() - t); camera.updateMatrixWorld(); held = true; high = tall; swap(camera, true); high = 0;
  };
  state.free = () => { if (held) back(); };
  state.gone = () => { if (dead) return; if (held) back(); dead = true; rest.gone(); scene.onBeforeRender = before; scene.onAfterRender = after; for (const e of known.values()) { e.view?.gone(); if (!e.m.isInstancedMesh) for (const k of e.kept || []) k.gone(); } known.clear(); for (const q of kin.values()) for (const o of q.ones) o.gone(); kin.clear(); wish.length = 0; leave(); };
  // a part's own set, whose copies change (plain/meadow.js): { like, mats, cols, cells, least }, its shape like.geometry; drawn by its cells from the start
  state.add = (o) => { const v = new SetView({ ...o, shapes: [{ g: o.like.geometry, size: 0 }], root }); own.push(v); shapesOf(o.like.geometry, state.soft).then((L) => v.levels(L)); return v; };
  state.root = root; state.rest = rest; state.S = S; return state;
}
export const meta = {
  id: 'bishapur/far', name: { fa: 'تراز دور و بیرون از دید', en: 'What is far or out of sight' }, kind: 'material', place: 'bishapur', made: 'code', sources: ['docs/methods/speed.md'],
};
