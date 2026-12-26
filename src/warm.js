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
  const none = { stop() {}, info: () => null, ahead: () => Promise.resolve(), press() {}, needed: () => 0 };
  if (!renderer.properties || !renderer.getContext().getExtension('KHR_parallel_shader_compile')) return none;
  const seen = new WeakMap(), queue = [], making = [], ready = [], waiting = []; let pressed = 0, raf = 0, timer = 0, dead = false, looks = 0, made = 0, ms = 0;
  const programsOf = (m) => renderer.properties.get(m).programs;
  function look(o, shown) {
    if (o.isReflector) mirrors?.mark(o); if (o.userData.noWarm) return; shown = shown && o.visible;
    if (o.material && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || m.visible === false) continue;
      let s = seen.get(m); if (!s) seen.set(m, s = new Set());
      const k = kind(o); if (s.has(k)) continue; s.add(k);
      if (shown && programsOf(m)?.size) continue;   // drawn already
      queue.push([o, m, k]);
    }
    for (const c of o.children) look(c, shown);
  }
  const asked = new WeakMap();   // material -> way of drawing -> its shaders
  function begin([o, m, k], soon) {   // ask for the shader of this one material on this one object (not of what hangs under it)
    const one = Object.create(o, { material: { value: m } });
    renderer.compile({ traverse: (f) => f(one), traverseVisible() {} }, camera, scene);
    const own = new Set([renderer.properties.get(m).currentProgram]); for (const p of programsOf(m)?.values() || []) if (!p.__warm) { p.__warm = true; making.push(p); own.add(p); }
    if (!asked.has(m)) asked.set(m, new Map()); asked.get(m).set(k, own); if (soon) for (const p of own) if (p?.program) renderer.getContext().__waits?.want(p.program);
  }
  function step() {
    raf = 0; if (dead) return;
    const t0 = performance.now();
    if (!document.hidden) {
      for (let i = making.length; i--;) if (!making[i].program) making.splice(i, 1); else if (making[i].isReady()) ready.push(...making.splice(i, 1));   // (no program: thrown away meanwhile)
      const soon = waiting.some((w) => w.soon) || (waiting.length > 0 && performance.now() < pressed); { const w = renderer.getContext().__waits; w?.hurry(soon); w?.ask(waiting.length > 0); } const most = soon ? SOON : AHEAD, slice = soon ? 12 : SLICE, any = ready.length;
      do { if (ready.length) { const p = ready.pop(); if (p.program) { p.getUniforms(); p.getAttributes(); made++; } } } while (soon && ready.length && performance.now() - t0 < slice);   // (three.js asks for these on the first drawing)
      if (soon || !any) while (queue.length && making.length < most && performance.now() - t0 < slice) {
        const w = chosen(), at = w ? queue.findIndex((q) => isOf(w.mine, q)) : 0;
        const n = making.length, q = queue.splice(at, 1)[0]; try { begin(q, soon); } catch (e) { console.warn('warm-up:', e); } if (making.length > n && !soon) break;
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
    const mine = new Map(); o.traverse((c) => { for (const m of [].concat(c.material || [])) { if (!mine.has(m)) mine.set(m, new Set()); mine.get(m).add(kind(c)); } });
    clearTimeout(timer); if (!raf && !dead) raf = requestAnimationFrame(step);
    let w = null; const p = new Promise((done) => waiting.push(w = { done, mine, soon })); p.drop = () => { const i = waiting.indexOf(w); if (i >= 0) { waiting.splice(i, 1); w.done(); } }; return p;   // drop(): nobody waits any longer, what is left is made at leisure
  }
  // whose shader next? A part somebody stands waiting for before the others, then the one that lacks least, to its end: with 22 parts waiting and each
  // new one put in front, a room of 16 surfaces was shown last of all, after 110 shaders (27 Dec 2026)
  let pick = null; function chosen() {
    if (pick && waiting.includes(pick) && (pick.soon || !waiting.some((w) => w.soon)) && queue.some((q) => isOf(pick.mine, q))) return pick;
    let n0 = Infinity; pick = null; for (const w of waiting) { let n = w.soon ? 0 : 1e6; const k = n; for (const q of queue) if (isOf(w.mine, q)) n++; if (n > k && n < n0) { n0 = n; pick = w; } } return pick;
  }
  // (only its own ways of drawing count: until 27 Dec 2026 a part waited for every shader of any material it shared, those of parts made after it too, and a room stayed hidden for 22 s)
  const isOf = (mine, [, m, k]) => !!mine.get(m)?.has(k), busy = (p) => making.includes(p) || ready.includes(p);
  function kept() {   // which of those are finished?
    for (let i = waiting.length; i--;) { const { done, mine } = waiting[i];
      if (dead || !queue.some((q) => isOf(mine, q)) && ![...mine].some(([m, K]) => { const A = asked.get(m); return !!A && [...K].some((k) => [...(A.get(k) || [])].some(busy)); })) { waiting.splice(i, 1); done(); } }
  }
  timer = setTimeout(again, START);
  // somebody is on the way to a place under a veil (explore.js, said again each picture): parts that wait to be shown are made without a pause
  const press = () => { pressed = performance.now() + 500; };
  return { ahead, press, needed: () => waiting.filter((w) => w.soon).length, stop() { dead = true; kept(); clearTimeout(timer); cancelAnimationFrame(raf); }, info: () => ({ made, left: queue.length + making.length + ready.length, ms: Math.round(ms), looks }) };
}
