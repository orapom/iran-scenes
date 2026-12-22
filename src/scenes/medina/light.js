// The one light of the world: the sun or moon where it stands, the environment for metals and polished stone, the fog, and a
// shadow box that follows the eye (wide over the mosque's front, close and sharp among the graves).
import { Vector3, Color, FogExp2, DirectionalLight, MathUtils, PCFShadowMap, PMREMGenerator, Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide } from 'three';
import { inside } from '../baqi/plan.js';
import { FILL, NIGHT, MOON } from '../baqi/soil.js';

// a pale Medina sky over sunlit marble by day, a dark sky over the lamp-lit paving by night
function environments(renderer) {
  const pm = new PMREMGenerator(renderer), make = (night) => {
    const sc = new Scene();
    sc.add(new Mesh(new SphereGeometry(10, 32, 16), new ShaderMaterial({
      side: BackSide, depthWrite: false, uniforms: { uN: { value: night } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uN; varying vec3 vD;
        void main(){ float y = vD.y; vec3 c;
          if (uN < 0.5) { c = mix(vec3(1.25, 1.22, 1.15), vec3(0.35, 0.55, 0.95), pow(max(y, 0.0), 0.6));
            if (y < 0.12) c = mix(vec3(0.95, 0.85, 0.7), c, smoothstep(-0.02, 0.12, y));
            if (y < -0.02) c = vec3(0.85, 0.83, 0.8);
          } else { c = mix(vec3(0.05, 0.06, 0.1), vec3(0.01, 0.015, 0.03), max(y, 0.0));
            float az = atan(vD.z, vD.x); c += vec3(1.6, 1.3, 0.9) * smoothstep(0.9, 0.99, sin(az * 9.0)) * smoothstep(0.12, 0.0, abs(y - 0.04));
            if (y < -0.02) c = vec3(0.4, 0.34, 0.27); }
          gl_FragColor = vec4(c, 1.0); }`,
    })));
    return pm.fromScene(sc, 0.02).texture;
  };
  const env = { day: make(0), night: make(1) }; pm.dispose(); return env;
}

// Al-Baqi's earth and stone take no environment but an even fill (FILL): they were coloured under a weaker one by day and a
// stronger one by night than the marble, and look as they did.
export function light(ctx, eye, look) {
  const { scene, renderer, lights } = ctx, env = environments(renderer);
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0007); scene.environment = env.day;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(1e9, 0, 0), dir = new Vector3(-0.55, 0.62, 0.56).normalize(), last = new Vector3(), at = new Vector3(1e9, 0, 0), f = new Vector3();
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.radius = 2; scene.add(sun, sun.target);
  const aim = () => { sun.position.copy(mid).addScaledVector(dir, 250); sun.target.position.copy(mid); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };
  let mode = null;
  function follow(p, d) {
    const near = p.y < 25 && inside(p.x, p.z), m = near ? 'graves' : Math.hypot(p.x - 5, p.z - 40) < 125 ? 'front' : 'court';
    if (m === mode && (m === 'front' || Math.hypot(p.x - at.x, p.z - at.z) < 60)) return;
    if (m !== mode) {
      const s = near ? [75, 75, 20, 520] : [150, 130, 50, 600], c = sun.shadow.camera; Object.assign(c, { left: -s[0], right: s[0], top: s[1], bottom: -s[1], near: s[2], far: s[3] }); c.updateProjectionMatrix();
      sun.shadow.normalBias = near ? 0.05 : 0.08; mode = m;
    }
    at.copy(p); if (m === 'front') mid.set(5, 10, -10); else mid.set(p.x, near ? p.y : 5, p.z).addScaledVector(f.copy(d).setY(0).normalize(), near ? 45 : 60);
    aim();
  }
  follow(eye, look.clone().sub(eye));
  const C = { day: new Color('#fff4e6'), moon: new Color('#9fb2d8'), sky: new Color('#c6d4e6'), gnd: new Color('#d8d0c2'), skyN: new Color('#1c2640'), gndN: new Color('#3a3024') };
  let envN = -1; const v = new Vector3();
  return {
    sun, dir, update(camera) { camera.getWorldDirection(v); follow(camera.position, v); },
    applyColors(night, sky) {
      if (sky && sky.realSunDir && sky.sunAlt > -2) dir.copy(sky.realSunDir); else if (sky && sky.moonDir && sky.moonAlt > 0) dir.copy(sky.moonDir);
      dir.y = Math.max(dir.y, 0.08); dir.normalize(); if (last.angleTo(dir) > 0.006) { last.copy(dir); aim(); }
      const n = night > 0.5 ? 1 : 0, e = n ? env.night : env.day; if (n !== envN) { envN = n; scene.environment = e; }
      scene.environmentIntensity = MathUtils.lerp(0.5, 0.3, night); FILL.value = MathUtils.lerp(0.21, 0.15, night); NIGHT.value = night; MOON.value.copy(dir);
      sun.color.copy(C.day).lerp(C.moon, night); sun.intensity = MathUtils.lerp(3.3, 0.22, night);
      const { hemi, back, key } = lights; hemi.color.copy(C.sky).lerp(C.skyN, night); hemi.groundColor.copy(C.gnd).lerp(C.gndN, night);
      hemi.intensity = MathUtils.lerp(0.42, 0.22, night); back.intensity = 0; key.intensity = 0;
    },
  };
}
