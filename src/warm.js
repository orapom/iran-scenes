// No stop on the first step inside, or when the lamps first come on: the shaders of everything that is in the scene but
// has not been drawn yet (a hidden inside, night lamps, what stands behind the camera) are made ahead, a little at a time,
// while the opening view goes on. Without this each is made when it is first drawn, and the page stands still meanwhile.
// The engine starts it for every scene, a second after the first frames; nothing is drawn, shown or hidden by it.
//   - one new shader at most is begun in a frame and AHEAD at once are in the making (the graphics driver makes them
//     beside the page: KHR_parallel_shader_compile, or shader-wait.js in its place);
//   - parts that a scene adds later are found by looking again every second or so;
//   - a part made when one comes near: `ctx.warm(part).then(() => { part.visible = true; })` in the scene: shown once it is ready;
//   - `warm: false` in what build() returns turns it off; `object.userData.noWarm = true` leaves an object and all in it out.
// What it cannot help: a hidden light that is switched on (every lit shader is made anew; keep lights in the scene and
// set their intensity instead), and textures or shapes too big to hand to the graphics card in one frame.
const AHEAD = 3, START = 1000, AGAIN = 1000, SLICE = 3, SOON = 4;   // shaders at once; ms: before it begins, between looks, a frame's share; at once when someone waits (twelve held the page 1.7 to 2.5 s on a first visit, three or four did not)

// what makes another shader of the same material: how the object is drawn and what its geometry carries
export const kind = (o) => `${o.isInstancedMesh ? 'i' : ''}${o.instanceColor ? 'c' : ''}${o.isBatchedMesh ? 'b' : ''}${o._colorsTexture ? 'c' : ''}${o.isSkinnedMesh ? 's' : ''}${o.isPoints ? 'p' : ''}${o.isSprite ? 'q' : ''}${o.receiveShadow ? 'r' : ''}${o.geometry ? Object.keys(o.geometry.attributes).join() + Object.keys(o.geometry.morphAttributes || {}).join() : ''}`;

export function warmUp({ renderer, scene, camera, mirrors, prepare = () => {}, may = () => true }) {   // may(): false while the first picture is not there yet: what is hidden would go before it in the driver's queue (46 shaders, 5 s, 26 Dec 2026)
     // prepare(object): what else is to change its materials does so first (the sky)
  const none = { stop() {}, info: () => null, ahead: () => Promise.resolve() };
  if (!renderer.properties || !renderer.getContext().getExtension('KHR_parallel_shader_compile')) return none;
  const seen = new WeakMap(), queue = [], making = [], ready = [], waiting = []; let raf = 0, timer = 0, dead = false, looks = 0, made = 0, ms = 0;
  const programsOf = (m) => renderer.properties.get(m).programs;
  function look(o, shown) {
    if (o.isReflector) mirrors?.mark(o); if (o.userData.noWarm) return; shown = shown && o.visible;
    if (o.material && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || m.visible === false) continue;
      let s = seen.get(m); if (!s) seen.set(m, s = new Set());
      const k = kind(o); if (s.has(k)) continue; s.add(k);
      if (shown && programsOf(m)?.size) continue;   // drawn already
      queue.push([o, m]);
    }
    for (const c of o.children) look(c, shown);
  }
  function begin([o, m]) {   // ask for the shader of this one material on this one object (not of what hangs under it)
    const one = Object.create(o, { material: { value: m } });
    renderer.compile({ traverse: (f) => f(one), traverseVisible() {} }, camera, scene);
    for (const p of programsOf(m)?.values() || []) if (!p.__warm) { p.__warm = true; making.push(p); }
  }
  function step() {
    raf = 0; if (dead) return;
    const t0 = performance.now();
    if (!document.hidden) {
      for (let i = making.length; i--;) if (!making[i].program) making.splice(i, 1); else if (making[i].isReady()) ready.push(...making.splice(i, 1));   // (no program: thrown away meanwhile)
      const soon = waiting.some((w) => w.soon); { const w = renderer.getContext().__waits; w?.hurry(soon); w?.ask(waiting.length > 0); } const most = soon ? SOON : AHEAD, slice = soon ? 12 : SLICE, any = ready.length;
      do { if (ready.length) { const p = ready.pop(); if (p.program) { p.getUniforms(); p.getAttributes(); made++; } } } while (soon && ready.length && performance.now() - t0 < slice);   // (three.js asks for these on the first drawing)
      if (soon || !any) while (queue.length && making.length < most && performance.now() - t0 < slice) {
        const n = making.length, q = queue.shift(); try { begin(q); } catch (e) { console.warn('warm-up:', e); } if (making.length > n && !soon) break;
      }
    }
    if (waiting.length) kept();
    ms += performance.now() - t0;
    if (queue.length || making.length || ready.length) raf = requestAnimationFrame(step);
    else timer = setTimeout(again, Math.min(5000, AGAIN * (1 + looks / 20)));
  }
  function again() { if (dead) return; if (!may()) { timer = setTimeout(again, START); return; } looks++; prepare(scene); look(scene, true); raf = requestAnimationFrame(step); }
  // a part made later (it may still be hidden, or not yet in the scene): before all else; kept when its shaders are there
  // (`soon`: someone is waiting for it, so more at a time; who gives up waiting says so: `.drop()` of the promise)
  function ahead(o, soon) {
    if (dead) return Promise.resolve();
    const rest = queue.splice(0); prepare(o); look(o, false); queue.push(...rest);
    const mine = new Set(); o.traverse((c) => { for (const m of [].concat(c.material || [])) mine.add(m); });
    clearTimeout(timer); if (!raf && !dead) raf = requestAnimationFrame(step);
    let w = null; const p = new Promise((done) => waiting.push(w = { done, mine, soon })); p.drop = () => { const i = waiting.indexOf(w); if (i >= 0) { waiting.splice(i, 1); w.done(); } }; return p;   // drop(): nobody waits any longer, what is left is made at leisure
  }
  function kept() {   // which of those are finished?
    for (let i = waiting.length; i--;) { const { done, mine } = waiting[i];
      if (dead || !queue.some(([, m]) => mine.has(m)) && ![...mine].some((m) => [...(programsOf(m)?.values() || [])].some((p) => making.includes(p) || ready.includes(p)))) { waiting.splice(i, 1); done(); } }
  }
  timer = setTimeout(again, START);
  return { ahead, stop() { dead = true; kept(); clearTimeout(timer); cancelAnimationFrame(raf); }, info: () => ({ made, left: queue.length + making.length + ready.length, ms: Math.round(ms), looks }) };
}
