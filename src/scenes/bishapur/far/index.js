// What is out of sight, or too far off to be seen in full, is not drawn in full: for the whole world of Bishapur, without its parts knowing.
//   - large meshes (land, walls, reliefs, houses) go cell by cell: only cells in sight, not those whose faces all look away, each at a level whose lost detail is under a pixel (mesh-cells.js);
//   - things set up many times (stones, tufts, crowns) likewise, the grass farther off with fewer and wider blades (set-cells.js, tufts.js);
//   - what is itself smaller than a pixel is left out.
// The levels are made after the opening view stands, in a worker, one at a time, nearest and heaviest first; until then a thing is drawn as before. The change lasts only while a picture is drawn: the
// walk's floors and walls (src/explore.js), rays and the parts themselves see every mesh as it was made. The sun's map gets the cells its own frame holds.
// On a phone a pixel is a tenth of a millimetre: there a little more than a pixel may go (`give`). ?far=0 turns all of it off, for comparing.
import { Frustum, Group, Matrix4, Vector2, Vector3 } from 'three';
import { join, leave } from './jobs.js';
import { meshCells } from './mesh-cells.js';
import { SetView, setCells, shapesOf } from './set-cells.js';
import { alike, Gathered } from './gather.js';

const HEAVY = 2500, MANY = 8, PER = 1600, LOOK = 40, FEW = 4, SOLE = 60000, WIDE = 60;   // triangles worth the work; copies; triangles in a cell; pictures between two looks for new parts; sets of one shape that are gathered; what has cells of its own anyway: triangles, metres
export const phone = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 600;
const weight = (m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1);

export function farLevels(scene, renderer, sun) {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('far') : null, root = new Group(), known = new Map(), wish = [], changed = []; root.name = 'far'; root.userData.noWarm = true; scene.add(root); join();
  const S = { eye: new Vector3(), dir: new Vector3(), sight: new Frustum(), wide: new Frustum(), shade: null, px: 0, tiny: 1, free: 1 }, P = new Matrix4(), size = new Vector2(), own = [], kin = new Map(); let n = 0, job = null, dead = false, depth = 0;
  const state = { on: q !== '0', give: phone() ? 2.2 : 0.9, soft: 1, known, own, kin, made: 0, get busy() { if (job || wish.length) return true; for (const k of kin.values()) if (k.wait) return true; return false; } };

  // on phones src/fit/arrays.js lets go of a shape's numbers once they were sent and reads them back from the card; of buffers that leave the card here nothing could be read back (all zeros, 25 Dec 2026): such a shape keeps its own
  const stay = (g) => { for (const k in g.attributes) { const a = g.attributes[k]; void a.array; a.__back = 2; } };
  const fit = (m) => { const g = m.geometry, p = g?.attributes.position; return p && !p.isInterleavedBufferAttribute && !m.isSkinnedMesh && !m.isBatchedMesh && !g.isInstancedBufferGeometry && g.drawRange.count === Infinity && !g.morphAttributes.position && !Array.isArray(m.material) && m.material && !m.material.isShaderMaterial
    && !m.userData.far && !m.userData.whole && !m.morphTexture && (m.isInstancedMesh ? m.count > 0 && m.instanceMatrix.usage === 35044 && !Object.values(g.attributes).some((a) => a.isInstancedBufferAttribute) : !g.groups.length); };
  function look() {   // parts that have come since
    scene.traverse((m) => {
      if (!m.isMesh || m.userData.far) return; let e = known.get(m); const g = m.geometry; if (e && e.g === g && !e.view?.stale && (!m.isInstancedMesh || (e.ver === m.instanceMatrix.version && e.count === m.count))) return;
      if (e) { if (e.view && !m.isInstancedMesh && e.g === g) e.kept = [e.view]; else e.view?.gone(); if (++e.turns > 8) { e.view = null; e.g = g; e.ver = m.instanceMatrix?.version; e.count = m.count; return; } } else known.set(m, e = { m, turns: 0 });   // (what changes again and again is left alone)
      e.view = null; e.g = g; e.ver = m.instanceMatrix?.version; e.count = m.count; if (!fit(m)) return; if (!m.isInstancedMesh || weight(m) >= SOLE || (weight(m) >= HEAVY && wideSet(m))) { if (weight(m) >= HEAVY && !wish.includes(e)) wish.push(e); return; }
      const k = alike(m); let q = kin.get(k); if (!q) kin.set(k, q = { sets: [], one: null, wait: 0 }); q.sets = q.sets.filter((o) => o !== m); q.sets.push(m); q.wait = 2;
    });
    // small sets of one shape are drawn as one, once no more of them have come for a while
    for (const [k, q] of kin) {
      if (!q.wait || --q.wait) continue; q.one?.gone(); q.one = null; q.sets = q.sets.filter((m) => m.parent && known.get(m)?.turns < 4);
      if (q.sets.length >= FEW && !q.sets[0].material.transparent) { q.one = new Gathered(q.sets, root, state.soft); continue; }
      kin.delete(k); for (const m of q.sets) { const e = known.get(m); if (m.count >= MANY && weight(m) >= HEAVY && !wish.includes(e)) wish.push(e); }
    }
  }
  const wideSet = (m) => { if (!m.boundingSphere) m.computeBoundingSphere(); return m.boundingSphere.radius > WIDE; };
  const shown = (m) => { for (let p = m; p; p = p.parent) if (!p.visible) return false; return true; };
  function work() {
    if (job || !wish.length || dead) return; let best = -1, k = -1; for (let i = 0; i < wish.length; i++) { const w = weight(wish[i].m) * (shown(wish[i].m) ? 20 : 1); if (w > best) { best = w; k = i; } }
    const e = wish.splice(k, 1)[0], { m, g } = e; m.updateWorldMatrix(true, false); if (!fit(m)) return;
    job = (m.isInstancedMesh ? setCells(m, root, state.soft) : meshCells(m, PER)).then((v) => { job = null; if (dead || e.g !== g || m.geometry !== g) { v?.gone(); return; } e.view = v; if (!v && !m.isInstancedMesh && (e.tries = (e.tries || 0) + 1) < 6 && !wish.includes(e)) wish.push(e); if (v) { state.made++; if (m.isInstancedMesh) m.dispose(); else if (v.own) { stay(g); g.dispose(); } } }   /* (its own buffers leave the graphics card; back by themselves if it is ever drawn again) */, (x) => { job = null; console.warn('far:', x); });
  }

  const before = scene.onBeforeRender, after = scene.onAfterRender;
  scene.onBeforeRender = function (r, sc, camera, rt) {
    before.call(this, r, sc, camera, rt); if (!camera.isPerspectiveCamera || depth++ || dead) return;   // (explore mode looks straight down with a flat camera, and calls this by itself)
    if (state.on) { if (n++ % LOOK === 2) look(); if (n > 4) work(); }
    renderer.getDrawingBufferSize(size); S.eye.setFromMatrixPosition(camera.matrixWorld); S.dir.setFromMatrixColumn(camera.matrixWorld, 2); S.px = 2 / (camera.projectionMatrix.elements[5] * size.y) * state.give; S.tiny = Math.min(1, 0.9 / state.give); S.free = 1;
    S.sight.setFromProjectionMatrix(P.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); P.copy(camera.projectionMatrix); P.elements[0] *= 0.72; P.elements[5] *= 0.8; S.wide.setFromProjectionMatrix(P.multiply(camera.matrixWorldInverse));
    S.shade = null; const sm = renderer.shadowMap; if (sm.enabled && (sm.autoUpdate || sm.needsUpdate) && sun?.castShadow && sun.visible) { sun.shadow.updateMatrices(sun, camera); S.shade = sun.shadow.getFrustum(0); }
    if (state.on) for (const e of known.values()) {
      const { m } = e; let { view } = e; if (e.kept?.length && (!view || view.stale) && !e.kept[0].stale) { const k = e.kept[0]; if (view) { e.view = k; e.kept[0] = view; } view = k; }   // (cut and uncut land, by turns)
      if (!view || !m.visible || m.geometry !== e.g || !shown(m)) continue;
      if (m.isInstancedMesh) { if (m.instanceMatrix.version !== e.ver || m.count !== e.count) continue; changed.push(m, null, null, true); m.visible = false; view.settle(S); view.show(true); shownSets.push(view); } else { if (view.stale) continue; view.settle(S); view.put(changed); }
    }
    if (state.on) for (const [k, q] of kin) { if (!q.one) continue; if (!q.one.look(shown)) { q.one.gone(); for (const m of q.sets) { const e = known.get(m); if (e) { e.turns += 2; e.g = null; } } kin.delete(k); continue; } if (q.one.any) { q.one.view.settle(S); q.one.view.show(true); shownSets.push(q.one.view); } }
    for (const view of own) if (view.like.visible && shown(view.like)) { view.like.visible = false; changed.push(view.like, null, null, true); view.settle(S); view.show(true); shownSets.push(view); }
  };
  const shownSets = [];
  scene.onAfterRender = function (...a) {
    if (a[2]?.isPerspectiveCamera && !--depth) { for (let i = 0; i < changed.length; i += 4) { const m = changed[i]; if (changed[i + 1]) { m.geometry = changed[i + 1]; m.material = changed[i + 2]; } m.visible = changed[i + 3]; } changed.length = 0; for (const s of shownSets) s.show(false); shownSets.length = 0; }
    after.apply(this, a);
  };
  state.gone = () => { if (dead) return; dead = true; scene.onBeforeRender = before; scene.onAfterRender = after; for (const e of known.values()) e.view?.gone(); known.clear(); for (const q of kin.values()) q.one?.gone(); kin.clear(); wish.length = 0; leave(); };
  // a part's own set, whose copies change (plain/meadow.js): { like, mats, cols, cells, least }, its shape like.geometry; drawn by its cells from the start
  state.add = (o) => { const v = new SetView({ ...o, shapes: [{ g: o.like.geometry, size: 0 }], root }); own.push(v); shapesOf(o.like.geometry, state.soft).then((L) => v.levels(L)); return v; };
  state.root = root; return state;
}
export const meta = {
  id: 'bishapur/far', name: { fa: 'تراز دور و بیرون از دید', en: 'What is far or out of sight' }, kind: 'material', place: 'bishapur', made: 'code', sources: ['docs/methods/speed.md'],
};
