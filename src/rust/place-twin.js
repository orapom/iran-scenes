// The JavaScript side of /rust/<place>/: the live scene itself, by the site's own engine, cut to what the Rust side has: no explore mode, no clock (one hour by day, one by night), people and
// birds stand still. Nothing of the live scene is changed or copied. tools/carry reads the place out of the same twin, so both sides begin from one and the same thing.
export const HOURS = [{ date: '2026-03-21', time: '12:00', clouds: 'fair' }, { date: '2026-03-21', time: '22:00', clouds: 'fair' }];
// def: a scene; at(camera): puts the eye where it is wanted; rules(): false: the scene's update() is left out
export function scene(def, at, rules = () => true) {
  const own = { ...def, *build(ctx) { const it = def.build(ctx), p = typeof it?.next === 'function' ? yield* it : it, up = p.update; own.place = { ...p, update: up }; return { ...p, update(t, dt, cam) { cam.userData.visitor = true; at(cam); cam.updateMatrixWorld(); if (rules()) up(t, dt, cam); } }; } };
  return own;
}

// The same handle as place-side.js gives, over the live engine: ready(), frame(), walk, view. `drive`: the walker, the same steps as rust/place/src/walk.rs.
export async function twin(host, id, { mark = () => {}, preserve = false, cull = true } = {}) {
  const [{ mountSoon }, { forPlace }, { byId }, { withCull }] = await Promise.all([import('../engine.js'), import('../lib/sky.js'), import('../places.js'), import('../lib/cull.js')]); mark('module here');
  const live = (await SCENES[id]()).default, pose = { at: [0, 2, 0], dir: [0, 0, -1], fov: 50 }, clock = forPlace(byId(id), HOURS[0]); let hour = 0;
  const at = (cam) => { cam.position.set(...pose.at); cam.up.set(0, 1, 0); cam.lookAt(pose.at[0] + pose.dir[0], pose.at[1] + pose.dir[1], pose.at[2] + pose.dir[2]); if (cam.fov !== pose.fov) { cam.fov = pose.fov; cam.updateProjectionMatrix(); } };
  const def = scene(live, at), v = await mountSoon(host, cull ? withCull(def) : def, { sky: clock, theme: 'day', soon: { slice: 40 }, asleep: true, still: true, free: !preserve, preserve }); if (!v) throw new Error('no scene'); mark('scene built');
  if (v.fit) v.fit.size.now = () => 1;   // (the same points as the Rust side while moving: the live page takes fewer on slow phones)
  const c = v.canvas, one = () => v.setPace(0); await v.ready;
  return {
    view: { pos: def.place.camera.pos.toArray(), look: def.place.camera.look.toArray(), fov: def.place.camera.fov }, canvas: c, v, walk: null, get waits() { return v.fit?.hold.last || 0; }, busy: 0, get drawn() { return v.renderer.info.render.calls; }, get triangles() { return v.renderer.info.render.triangles; }, get memory() { return performance.memory?.usedJSHeapSize || 0; },
    async ready(eye, h, dir, fov) { Object.assign(pose, { at: eye, dir, fov }); if (h !== hour) clock.set(HOURS[hour = h]); await v.firstReady?.(); v.sleep(false); mark('shaders ready'); },
    frame(eye, dir, fov, w, h_, h) { if (h !== hour) clock.set(HOURS[hour = h]); Object.assign(pose, { at: eye, dir, fov }); one(); }, stop() { v.destroy(); },
  };
}
const SCENES = { 'imam-reza-shrine': () => import('../scenes/imam-reza-shrine.js') };
