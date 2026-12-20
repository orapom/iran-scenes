// A free camera for checking the model from any point (?fly=1): walk at eye height (1.6 m above whatever is
// underfoot: plain, steps, landings, the terrace top), fly free, or orbit a point.
//   drag            look round (walk, fly) / turn round the point (orbit)
//   W A S D, arrows move; Shift faster; in fly mode Q / E down and up; wheel: forward/back (orbit: nearer/farther)
//   1 walk, 2 fly, 3 orbit (round the point straight ahead)
// URL: &cam=x,y,z&look=x,y,z (site frame) starts there; &mode=walk|fly|orbit. window.__fly.set(pos, look, mode) does the
// same from the console or a script; window.__fly.state() tells where the camera is.
import { Vector3, Raycaster, MathUtils } from 'three';

export function flyControl(dom, colliders, start) {
  const pos = start.pos.clone(), q = new URLSearchParams(location.search);
  let yaw = 0, pitch = 0, mode = q.get('mode') || 'walk', target = new Vector3(), dist = 30;
  const aim = (look) => { const d = look.clone().sub(pos); yaw = Math.atan2(-d.x, -d.z); pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); target.copy(look); dist = d.length(); };
  const v3 = (s) => s && s.split(',').map(Number).length === 3 ? new Vector3(...s.split(',').map(Number)) : null;
  pos.copy(v3(q.get('cam')) || pos); aim(v3(q.get('look')) || start.look);
  const keys = new Set(), ray = new Raycaster(), down = new Vector3(0, -1, 0);
  let drag = null;
  const onDown = (e) => { drag = { x: e.clientX, y: e.clientY }; };
  const onMove = (e) => {
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
    yaw -= dx * 0.004; pitch = MathUtils.clamp(pitch - dy * 0.004, -1.5, 1.5);
  };
  const onUp = () => { drag = null; };
  const onKey = (e) => { if (e.type === 'keydown') { keys.add(e.code); if (e.code === 'Digit1') mode = 'walk'; if (e.code === 'Digit2') mode = 'fly'; if (e.code === 'Digit3') { mode = 'orbit'; target.copy(pos).addScaledVector(fwd(), dist = 30); } } else keys.delete(e.code); };
  const onWheel = (e) => { if (mode === 'orbit') dist = MathUtils.clamp(dist * (1 + Math.sign(e.deltaY) * 0.1), 2, 900); else pos.addScaledVector(fwd(), -Math.sign(e.deltaY) * 4); e.preventDefault(); };
  dom.style.pointerEvents = 'auto'; dom.style.touchAction = 'none';
  dom.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp);
  addEventListener('keydown', onKey); addEventListener('keyup', onKey); dom.addEventListener('wheel', onWheel, { passive: false });
  const fwd = () => new Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const groundAt = (p) => { ray.set(new Vector3(p.x, p.y + 60, p.z), down); ray.far = 400; const h = ray.intersectObjects(colliders, false)[0]; return h ? h.point.y : null; };
  const api = {
    set(p, look, m) { pos.copy(p); if (m) mode = m; aim(look); },
    state: () => ({ pos: pos.toArray().map((x) => +x.toFixed(2)), mode, yaw: +yaw.toFixed(3), pitch: +pitch.toFixed(3) }),
    update(dt, camera) {
      const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 4 : 1) * (mode === 'fly' ? 14 : 4.5) * dt;
      const f = fwd(), flat = new Vector3(f.x, 0, f.z).normalize(), right = new Vector3(-flat.z, 0, flat.x);
      const mv = new Vector3();
      if (keys.has('KeyW') || keys.has('ArrowUp')) mv.add(mode === 'fly' ? f : flat);
      if (keys.has('KeyS') || keys.has('ArrowDown')) mv.sub(mode === 'fly' ? f : flat);
      if (keys.has('KeyD') || keys.has('ArrowRight')) mv.add(right);
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mv.sub(right);
      if (mode === 'fly') { if (keys.has('KeyE')) mv.y += 1; if (keys.has('KeyQ')) mv.y -= 1; }
      if (mode === 'orbit') {
        if (mv.lengthSq()) target.addScaledVector(mv.normalize(), sp * 3);
        pos.copy(target).addScaledVector(fwd(), -dist);
      } else {
        if (mv.lengthSq()) pos.addScaledVector(mv.normalize(), sp);
        if (mode === 'walk') { const g = groundAt(pos); if (g !== null) pos.y += (g + 1.6 - pos.y) * Math.min(1, dt * 12); }
      }
      camera.position.copy(pos); camera.lookAt(mode === 'orbit' ? target : pos.clone().add(fwd()));
    },
    dispose() { removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); },
  };
  window.__fly = api;
  return api;
}
