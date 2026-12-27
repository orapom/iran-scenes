// You, your goal and the way there, in the 3D map: an arrow at your true height with a line down to the ground under
// you, a cone of what you see, a route line that keeps its width on screen and fades near you, a ring at the goal.
import { Mesh, Group, BufferGeometry, Float32BufferAttribute, ShaderMaterial, MeshBasicMaterial, CircleGeometry, RingGeometry, LineSegments, LineBasicMaterial, DoubleSide, Vector2, Vector3, Color } from 'three';
import { finely } from './route.js';

const tri = (p, i) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); if (i) g.setIndex(i); return g; };
export function guide(v) {
  const g = new Group(), { model } = v; g.renderOrder = 50; v.scene.add(g);
  const flat = (geo, color, opacity = 1, order = 50, depth = false) => { const m = new Mesh(geo, new MeshBasicMaterial({ color, transparent: true, opacity, depthTest: depth, depthWrite: false, side: DoubleSide, forceSinglePass: true })); m.renderOrder = order; g.add(m); return m; };
  // the arrow: a dark disc with a light rim and a light head, lying flat
  const lean = new Group(), you = new Group(); lean.renderOrder = you.renderOrder = 50; g.add(lean); lean.add(you); const put = (m) => { you.add(m); return m; };
  const rim = put(flat(new CircleGeometry(1.12, 40).rotateX(-Math.PI / 2), '#ffffff', 1, 60)), disc = put(flat(new CircleGeometry(0.98, 40).rotateX(-Math.PI / 2), '#20262e', 1, 61)), head = put(flat(tri([0, 0, -0.68, 0.5, 0, 0.5, 0, 0, 0.24, -0.5, 0, 0.5], [0, 2, 1, 0, 3, 2]), '#ffffff', 1, 62));
  const spotG = flat(new CircleGeometry(1, 28).rotateX(-Math.PI / 2), '#20262e', 0.35, 58), drop = new LineSegments(tri([0, 0, 0, 0, 1, 0]), new LineBasicMaterial({ color: '#20262e', transparent: true, opacity: 0.6, depthTest: false })); drop.renderOrder = 57; g.add(drop);
  const cone = new Mesh(new BufferGeometry(), new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, uniforms: { uC: { value: new Color('#a2462c') }, uA: { value: 0.5 } },
    vertexShader: 'varying float r; void main(){ r = length(position.xz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uA; varying float r; void main(){ gl_FragColor = vec4(uC, uA * pow(1.0 - r, 1.3)); \n#include <colorspace_fragment>\n}' })); cone.renderOrder = 56; g.add(cone); let hf = 0;
  const ring = flat(new RingGeometry(0.62, 1, 40).rotateX(-Math.PI / 2), '#a2462c', 1, 55), core = flat(new CircleGeometry(0.34, 24).rotateX(-Math.PI / 2), '#a2462c', 1, 55); ring.visible = core.visible = false;

  // the route: a ribbon turned to the screen
  const mat = new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, uniforms: { uR: { value: new Vector2(1, 1) }, uW: { value: 7 }, uC: { value: new Color() }, uCase: { value: new Color('#ffffff') }, uFade: { value: 20 } },
    vertexShader: `attribute vec3 aP, aN; attribute vec2 aS; uniform vec2 uR; uniform float uW; varying vec2 vS;
      vec2 scr(vec4 c){ return c.xy / max(c.w, 1e-3) * uR * 0.5; }
      void main(){ mat4 m = projectionMatrix * modelViewMatrix; vec4 c = m * vec4(position, 1.0), p = m * vec4(aP, 1.0), n = m * vec4(aN, 1.0); vec2 s = scr(c), a = s - scr(p), b = scr(n) - s; if (length(a) < 1e-3) a = b; if (length(b) < 1e-3) b = a; a = normalize(a); b = normalize(b); vec2 t = normalize(a + b + 1e-5), o = vec2(-t.y, t.x); float k = 1.0 / max(0.5, dot(o, vec2(-a.y, a.x)));
        c.xy += o * k * aS.x * uW * 0.5 / (uR * 0.5) * c.w; vS = aS; gl_Position = c; }`,
    fragmentShader: `uniform vec3 uC, uCase; uniform float uFade; varying vec2 vS; void main(){ float e = abs(vS.x), a = smoothstep(uFade * 0.25, uFade, vS.y) * (1.0 - smoothstep(0.92, 1.0, e)); gl_FragColor = vec4(mix(uC, uCase, smoothstep(0.62, 0.72, e) * 0.85), a); \n#include <colorspace_fragment>\n}` });
  let line = null, way = null; const goalAt = [0, 0, 0];
  function route(r, f = 0) {   // r: { L, ... } or null; f: the goal's floor index
    if (line) { g.remove(line); line.geometry.dispose(); line = null; } way = r; ring.visible = core.visible = !!r; v.touch(); if (!r) return;
    const L = finely(r.L, r.straight ? 6 : 4), last = L.length - 1, P = L.map((p, i) => { const [x, z] = model.toXZ(p); return [x, i === last && r.y != null ? r.y : model.topAt(...p, 0) + 0.4, z]; });
    if (r.y0 != null) P[0][1] = r.y0; goalAt.splice(0, 3, ...P[last]); goalAt[3] = f; let d = 0; const pos = [], pr = [], nx = [], S = [], I = [];
    P.forEach((p, i) => { if (i) d += Math.hypot(p[0] - P[i - 1][0], p[2] - P[i - 1][2]); for (const s of [-1, 1]) { pos.push(...p); pr.push(...P[Math.max(0, i - 1)]); nx.push(...P[Math.min(last, i + 1)]); S.push(s, d); } if (i < last) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } });
    const ge = tri(pos, I); ge.setAttribute('aP', new Float32BufferAttribute(pr, 3)); ge.setAttribute('aN', new Float32BufferAttribute(nx, 3)); ge.setAttribute('aS', new Float32BufferAttribute(S, 2)); line = new Mesh(ge, mat); line.frustumCulled = false; line.renderOrder = 54; g.add(line);
  }
  // metres one css pixel covers at a point
  const mpp = (p) => 2 * Math.tan(v.camera.fov * Math.PI / 360) * v.camera.position.distanceTo(p) / v.size[1];
  let me = null; const right = new Vector3();
  function marker(m) { me = m; v.touch(); }   // { x, y, z (map metres, y the feet), brg, hf, active, floor: index }
  v.before = () => {
    const [W, H] = v.size, mini = W < 420, px = mini ? 13 : 15; mat.uniforms.uR.value.set(W, H); mat.uniforms.uW.value = mini ? 7 : 8;
    you.visible = spotG.visible = cone.visible = drop.visible = !!me;
    if (me) {
      const lift = v.liftOf(me.floor), gy = model.topAt(...model.fromXZ(me.x, me.z), 0) + 0.15, y = Math.max(me.y + lift, gy) + 0.3, q = -me.brg * Math.PI / 180;
      lean.position.set(me.x, y, me.z); const s = px * mpp(lean.position), az = v.cam.az * Math.PI / 180; lean.scale.setScalar(s); you.rotation.y = q; lean.quaternion.setFromAxisAngle(right.set(Math.cos(az), 0, Math.sin(az)), v.cam.tilt * 0.55 * Math.PI / 180);   // leaning toward the eye, so it stays readable
      const up = y - gy > s * 1.2; drop.visible = spotG.visible = up; if (up) { drop.position.set(me.x, gy, me.z); drop.scale.set(1, y - gy, 1); spotG.position.set(me.x, gy, me.z); spotG.scale.setScalar(s * 0.45); }
      if (Math.abs(hf - me.hf) > 0.5) { hf = me.hf; const n = 24, p = [0, 0, 0], I = []; for (let i = 0; i <= n; i++) { const a = (-hf / 2 + hf * i / n) * Math.PI / 180; p.push(Math.sin(a), 0, -Math.cos(a)); if (i < n) I.push(0, i + 1, i + 2); } cone.geometry.dispose(); cone.geometry = tri(p, I); }
      cone.position.set(me.x, y, me.z); cone.rotation.y = q; cone.scale.setScalar(s * (mini ? 4.6 : 6)); cone.material.uniforms.uA.value = me.active ? 0.62 : 0.34;
      mat.uniforms.uFade.value = s * 4.5;
    }
    if (way) { const y = goalAt[1] + v.liftOf(goalAt[3] || 0); ring.position.set(goalAt[0], y, goalAt[2]); core.position.copy(ring.position); const s = 10 * mpp(ring.position); ring.scale.setScalar(s); core.scale.setScalar(s); }
  };
  function colours(accent, night) { const c = new Color(accent); for (const m of [ring, core]) m.material.color.copy(c); cone.material.uniforms.uC.value.copy(night ? new Color('#ffffff') : c); mat.uniforms.uC.value.copy(c); mat.uniforms.uCase.value.set(night ? '#10161f' : '#ffffff'); drop.material.color.set(night ? '#dfe8f6' : '#20262e'); rim.material.color.set('#ffffff'); v.touch(); }
  return { marker, route, colours, goalAt, get me() { return me; } };
}
