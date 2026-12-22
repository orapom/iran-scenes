// The light and the rock of the tombs on the mountain (part 9). The stone is the Tachara's shader as the other palaces use it (tachara-stone.js, handed on by hundred-stone.js); this module moves it to each
// tomb: the tomb's own frame, its own sun shadow (a depth picture of its cut, facade and slope drawn from the sun once, and again when the sun or moon changes), its own ten lamps, the sky that reaches
// into the portico and the chambers. And it gives it the mountain's looks. Today: warm brown limestone, long dark runs of rain down every upright face, pale calcite veins, a blue-grey band low down
// where earth lay against the wall for centuries, the carvings paler. As built: the creamy white of the rock when newly cut (the survey), thin colour on the carvings (traces on the ledge and capitals
// of the oldest of these tombs, 6 km north; which figure had which colour is not known).
import { MeshBasicMaterial, Mesh, Scene, OrthographicCamera, WebGLRenderTarget, DepthTexture, Vector3, Vector4, Matrix4, Color, NearestFilter, DoubleSide, UnsignedIntType, DataTexture } from 'three';
import { lampU } from './stone.js';
import { TURN, toSite } from './frame.js';
import { taStone, taLight } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { HALL } from './hundred-stone.js';
import { HC, yF as yH } from './hundred-plan.js';
import { TOMB, fromTomb } from './tomb-plan.js';

export const NLT = 10;                      // lamps (the shared shader loops over as many)
const SIZE = 2048, FAR = 420;               // the depth range is the shared shader's own (its bias rests on it)
const empty = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); empty.needsUpdate = true;
const f = (x) => Number(x).toFixed(4), f3 = (x) => Number(x).toFixed(3), swap = (s, a, b) => { if (!s.includes(a)) throw new Error('tomb-stone: the shared light has changed its shape: ' + a.slice(0, 40)); return s.replace(a, b); };

// what reaches a point (tomb frame p: u, y, w): in the portico a little less than under the open sky; in the chambers what comes in by the door, dying away (the eye used to the dark, not absolute light)
const SKY = (id) => `
      if (p.z < -0.05 && p.y < 4.2 && abs(p.x) < 8.6 && p.z > -9.0) { float dd = length(vec3(p.x * 0.8, (p.y - 0.8) * 0.7, p.z + 0.7)); return 0.2 + 0.72 * exp(-dd * ${id === 'N' ? '0.36' : '0.3'}); }
      if (p.y > -0.2 && p.y < 7.8 && p.z < 1.45 && abs(p.x) < 8.7) return 0.84 + 0.13 * smoothstep(0.0, 1.4, p.z) * smoothstep(6.5, 3.0, p.y);
      if (p.y >= 7.7 && p.y < 16.4 && p.z < 2.3 && abs(p.x) < 5.6) return 0.92 + 0.07 * smoothstep(0.3, 2.3, p.z);`;
function place(id, { half = 38, look = [0, 3, 14] } = {}) {
  const T = TOMB[id], u = {
    taSh: { value: empty }, taM: { value: new Matrix4() }, taOn: { value: 0 }, taSun: { value: new Vector3(0, 1, 0) }, taNight: lampU.lampK,
    taLp: { value: Array.from({ length: NLT }, () => new Vector4(0, -999, 0, 0)) }, taLd: { value: Array.from({ length: NLT }, () => new Vector4(0, 1, 0, 0.5)) }, taLc: { value: new Color(1.0, 0.6, 0.3) },
  };
  const casters = new Set(), dir = new Vector3(), last = new Vector3(), a = TURN + T.turn, c0 = toSite(T.cx, T.y0, T.cz), C = Math.cos(a), S = Math.sin(a);
  let RT = null, cam = null, count = -1, key = null, keyScene = null;
  const draw = (renderer, scene) => {
    if (keyScene !== scene) { keyScene = scene; key = null; scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow && !key) key = o; }); count = -1; }
    if (!key) return;
    dir.setFromMatrixPosition(key.matrixWorld).sub(new Vector3().setFromMatrixPosition(key.target.matrixWorld)).normalize();
    if (count === casters.size && dir.dot(last) > 0.99998) return;
    for (const m of casters) { let p = m; while (p.parent) p = p.parent; if (p !== scene) casters.delete(m); }   // an earlier scene's
    last.copy(dir); u.taSun.value.copy(dir); count = casters.size;
    if (!RT) {
      const depth = new DepthTexture(SIZE, SIZE, UnsignedIntType); depth.minFilter = depth.magFilter = NearestFilter;
      RT = new WebGLRenderTarget(SIZE, SIZE, { depthTexture: depth, generateMipmaps: false }); cam = new OrthographicCamera(-half, half, half, -half, 1, FAR);
    }
    const c = toSite(...fromTomb(id, ...look)); cam.position.copy(c).addScaledVector(dir, FAR / 2); cam.lookAt(c); cam.updateMatrixWorld();
    const mat = new MeshBasicMaterial({ side: DoubleSide }), sc = new Scene();
    for (const m of casters) { m.updateWorldMatrix(true, false); const q = new Mesh(m.geometry, mat); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.frustumCulled = false; sc.add(q); }
    const old = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(RT); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = au; mat.dispose();
    u.taM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    u.taSh.value = RT.depthTexture; u.taOn.value = 1;
  };
  // a material already carrying the shared light (HALL.adopt) moved to this tomb
  const here = (m, tag = '') => {
    const prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.defines = { ...(m.defines || {}), TA_ROOF: 1 };
    m.onBeforeCompile = (sh, r) => {
      prev(sh, r); Object.assign(sh.uniforms, u); let s = sh.fragmentShader;
      s = swap(s, `return vec3(P.x * ${Math.cos(TURN).toFixed(6)} - P.z * ${Math.sin(TURN).toFixed(6)} - ${f3(HC.cx)}, P.y - ${f3(yH)}, P.x * ${Math.sin(TURN).toFixed(6)} + P.z * ${Math.cos(TURN).toFixed(6)} - ${f3(HC.cz)});`,
        `vec3 D = P - vec3(${f(c0.x)}, ${f(c0.y)}, ${f(c0.z)}); return vec3(D.x * ${C.toFixed(6)} - D.z * ${S.toFixed(6)}, D.y, D.x * ${S.toFixed(6)} + D.z * ${C.toFixed(6)});`);
      s = swap(s, 'P + N * 0.056', `P + N * ${f3(half / SIZE * 3.4)}`); s = swap(s, 't = 0.0002441;', `t = ${(1 / SIZE).toFixed(7)};`); s = swap(s, 'q.xy * 4096.0', `q.xy * ${SIZE.toFixed(1)}`);
      const i = s.indexOf('vec3 p = taLoc(P);'), j = s.indexOf('#endif', i); if (i < 0 || j < 0) throw new Error('tomb-stone: the shared sky has changed its shape');
      sh.fragmentShader = s.slice(0, i) + 'vec3 p = taLoc(P);' + SKY(id) + '\n    ' + s.slice(j);
    };
    m.customProgramCacheKey = () => ck.call(m) + '-tb' + id + tag; return m;
  };
  // the rock's own looks, over what the shared shader has worked out
  const rock = (m, { fresh, relief, tag, runs = 1, joints = 0.5 }) => {
    const prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.fragmentShader = swap(sh.fragmentShader, 'diffuseColor.rgb *= c;', (fresh ? FRESH : TODAY.replaceAll('RUNS', runs.toFixed(2)).replaceAll('UNDRESSED', joints.toFixed(2))) + (relief && fresh ? PAINT : '') + '\n diffuseColor.rgb *= c;')
      // bare rock is no mirror
      .replace('float fr = 0.02 + 0.28 *', 'float fr = 0.008 + 0.06 *'); };
    m.customProgramCacheKey = () => ck.call(m) + '-rk' + tag; return m;
  };
  return {
    u, id,
    stone: (o = {}) => { const m = here(HALL.adopt(taStone(o)), 's'); if (o.fresh) { m.color.setRGB(3.7, 3.25, 2.62); m.userData.fresh = 1; } else m.color.setRGB(...(o.tint || [1, 1, 1])); return rock(m, { fresh: !!o.fresh, relief: !!o.relief, tag: (o.fresh ? 'f' : 't') + (o.relief ? 'r' : '') + (o.runs ?? 1) + (o.joints ?? 0.5), runs: o.runs, joints: o.joints }); },
    ground: (mode, p) => here(HALL.adopt(taLight(gateGroundMaterial(mode, p), { roof: true })), 'g'),
    lit: (m, o) => here(HALL.adopt(taLight(m, { roof: true, ...o })), 'l'),
    casts: (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; casters.add(m); } }); return o; },
    hook: (mesh, also) => { mesh.onBeforeRender = (r, s, c) => { if (!RT || r.getRenderTarget() !== RT) draw(r, s); if (also) also(r, s, c); }; return mesh; },
  };
}
const TODAY = /* glsl */`
      { vec3 tq = taLoc(vWp); float up = 1.0 - smoothstep(0.55, 0.9, abs(Ng.y)), lum = dot(c, vec3(0.34, 0.4, 0.26));
        // u and w turned into one length along the face, so the runs of rain go straight down whichever way it looks
        vec2 rp = vec2(dot(vWp, T0), vWp.y);
        vec4 m1 = TN(rp * vec2(0.031, 0.027) + uSeed, 0.031), m2 = TN(rp.yx * vec2(0.09, 0.11) + 0.4, 0.11), s1 = TN(vec2(rp.x * 0.083, rp.y * 0.0047 + 0.3), 0.083), s2 = TN(vec2(rp.x * 0.31 + 0.7, rp.y * 0.011), 0.31), s3 = TN(vec2(rp.x * 1.15 + 0.2, rp.y * 0.03 + 0.6), 1.15);
        // the rock: honey brown to grey brown in broad patches, rust along some beds
        vec3 br = mix(vec3(1.12, 0.93, 0.68), vec3(1.0, 0.93, 0.8), smoothstep(0.35, 0.65, m1.r * 0.6 + m2.g * 0.4)); br = mix(br, vec3(1.2, 0.86, 0.6), 0.55 * smoothstep(0.55, 0.75, m2.b * 0.6 + m1.a * 0.4));
        float car = 0.0;
        #ifdef RELIEF
          car = 1.0; br = mix(br, vec3(1.08, 0.95, 0.78), 0.6);
        #endif
        c = lum * br * (car > 0.5 ? 1.0 : 0.8);
        // the runs: broad dark grey ones that start at the top edge and thin out, narrow ones within them, white lime beside them
        float run = smoothstep(0.47, 0.64, s1.g * 0.62 + s2.r * 0.38) * (0.55 + 0.45 * smoothstep(0.3, 0.7, s3.g)), thin = smoothstep(0.62, 0.8, s2.b * 0.6 + s3.r * 0.4), shel = smoothstep(7.4, 6.2, tq.y) * step(tq.z, 1.6) * step(-0.3, tq.y);
        float k = up * (1.0 - 0.8 * shel) * mix(1.0, 0.62, car) * RUNS;
        c = mix(c, vec3(0.225, 0.2, 0.17) * (0.8 + 0.5 * d.r), k * 0.8 * run); c = mix(c, c * 0.62, k * 0.6 * thin * (1.0 - run)); c = mix(c, vec3(0.66, 0.62, 0.55), k * 0.34 * smoothstep(0.62, 0.8, s2.g * 0.7 + s3.b * 0.3) * (1.0 - run));
        // calcite: thin pale veins running on, slanting, over metres
        { vec4 v2 = textureLod(nTex, rp * 0.031 + 0.31, 3.4); for (int i = 0; i < 2; i++) { vec2 dv = i == 0 ? vec2(0.94, 0.34) : vec2(0.5, -0.866); float sp = i == 0 ? 3.7 : 5.9, q = (dot(rp, dv) + (v2.r - 0.5) * 5.0 + (d.g - 0.5) * 0.1) / sp + uSeed, e = abs(fract(q) - 0.5) * sp, w1 = 0.022 + 0.03 * d.r; c = mix(c, vec3(0.72, 0.62, 0.47), RUNS * (1.0 - car * 0.5) * 0.6 * min(1.0, w1 / max(gF, 1e-4)) * (1.0 - smoothstep(w1 * 0.5, w1 + gF, e)) * smoothstep(0.5, 0.58, textureLod(nTex, rp * 0.05 + float(i) * 0.37 + floor(q) * 0.21, 3.0).g)); } }
        // joints in the rock: long, dark, running mostly level, stepping up and down; a few upright ones
        if (car < 0.5) { float j1 = abs(textureLod(nTex, rp * vec2(0.017, 0.05) + 0.23, 3.2).r - 0.5), j2 = abs(textureLod(nTex, rp * vec2(0.06, 0.013) + 0.61, 3.2).g - 0.5), g1 = smoothstep(0.42, 0.55, m1.g), g2 = smoothstep(0.45, 0.6, m1.a); c *= 1.0 - up * UNDRESSED * (0.62 * (1.0 - smoothstep(0.004, 0.012 + gF * 0.02, j1)) * g1 + 0.5 * (1.0 - smoothstep(0.003, 0.01 + gF * 0.02, j2)) * g2); }
        // the band where the earth lay: blue-grey, clean, its upper edge uneven
        { float yb = 1.75 + 0.5 * (m2.r - 0.5) + 0.25 * (d.g - 0.5), on = step(-0.4, tq.y) * step(tq.z, 3.2) * step(-0.4, tq.z); c = mix(c, vec3(dot(c, vec3(0.333))) * vec3(0.9, 0.955, 0.98) * 0.94, on * 0.75 * (1.0 - smoothstep(yb - 0.4, yb + 0.25, tq.y))); }
        // what lies flat: swept, bleached, dust in the hollows; cracked
        float fl = smoothstep(0.85, 0.97, Ng.y); vec4 k1 = TN(vWp.xz * 0.23 + 0.3, 0.23), k2 = TN(vWp.xz * 1.3 + 0.1, 1.3); float cr = (1.0 - smoothstep(0.0, 0.01 + gF * 0.4, abs(k1.r + 0.14 * k2.g - 0.56))) * smoothstep(0.35, 0.55, k1.b);
        c = mix(c, mix(vec3(0.60, 0.555, 0.49), vec3(0.54, 0.47, 0.385), 0.6 * smoothstep(0.4, 0.65, k1.g)) * (0.94 + 0.12 * k2.r) * (0.94 + 0.12 * d.r) * (1.0 - 0.45 * cr * (1.0 - smoothstep(0.02, 0.08, gF))), fl * 0.85);
        c *= smoothstep(-0.06, -0.8, tq.z) > 0.5 && tq.y < 4.0 && abs(tq.x) < 8.5 ? 0.92 : 1.0; }`;
const FRESH = /* glsl */`
      { vec2 rp = vec2(dot(vWp, T0), vWp.y); vec4 m1 = TN(rp * vec2(0.031, 0.027) + uSeed, 0.031), v1 = TN(rp * 0.052 + vec2(0.13, 0.57), 0.052), v2 = TN(rp * 0.21 + 0.31, 0.21);
        c *= 0.94 + 0.12 * m1.r; c = mix(c, c * vec3(1.05, 0.98, 0.88), smoothstep(0.4, 0.7, m1.g)); c *= 1.0 + 0.12 * (1.0 - smoothstep(0.003, 0.008 + gF * 0.03, abs(v1.b + 0.16 * v2.r - 0.6))) * smoothstep(0.42, 0.6, v1.r); }`;
// the atlas' second channel as built: 0.5 bare stone, toward 0 blue, toward 1 brown-red
const PAINT = /* glsl */`
      { float pg = texture2D(rTex, vUv).g; pg = (pg * 2.0 - 1.0) * step(0.05, pg); float wear = 0.62 + 0.25 * b.g; c = mix(c, vec3(0.128, 0.05, 0.038) * (0.85 + 0.3 * d.r), clamp(pg, 0.0, 1.0) * wear); c = mix(c, vec3(0.032, 0.075, 0.15) * (0.85 + 0.3 * d.r), clamp(-pg, 0.0, 1.0) * wear); }`;

export const ROCK = { N: place('N'), S: place('S'), U: place('U', { half: 26, look: [0, 12, 6] }) };
export const nearTomb = (cam, id, d) => { const a = cam.matrixWorld.elements, T = TOMB[id], p = toSite(T.cx, 0, T.cz); return Math.hypot(a[12] - p.x, a[14] - p.z) < d; };

export const meta = {
  id: 'persepolis-site/tomb-stone', name: { fa: 'سنگ آرامگاه‌های کوه', en: 'The rock of the tombs on the mountain' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'],
};
export function build(ctx = {}) { return ROCK.N.stone({ fresh: ctx.era === 'complete' }); }
