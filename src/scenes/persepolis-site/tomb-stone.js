// The light and the rock of the tombs on the mountain (part 9). The stone is the Tachara's shader as the other palaces use it (tachara-stone.js, handed on by hundred-stone.js); this module moves it to each
// tomb: the tomb's own frame, its own sun shadow (a depth picture of its cut, facade and slope drawn from the sun once, and again when the sun or moon changes), its own ten lamps, the sky that reaches
// into the portico and the chambers. And it gives it the mountain's looks. Today: tomb-rock.js. As built: the creamy white of the rock when newly cut (the survey), thin colour on the carvings (traces on the ledge and capitals
// of the oldest of these tombs, 6 km north; which figure had which colour is not known).
import { setDoors, NO_DOORS } from './door-light.js';
import { MeshBasicMaterial, Mesh, Scene, OrthographicCamera, WebGLRenderTarget, DepthTexture, Vector3, Vector4, Matrix4, Color, NearestFilter, DoubleSide, UnsignedIntType, DataTexture } from 'three';
import { lampU } from './stone.js';
import { TURN, toSite } from './frame.js';
import { taStone, taLight } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { HALL } from './hundred-stone.js';
import { HC, yF as yH } from './hundred-plan.js';
import { TOMB, fromTomb } from './tomb-plan.js';
import { rockLook } from './tomb-rock.js';
import { castersOf, addCaster } from './casters.js';

export const NLT = 10;                      // lamps (the shared shader loops over as many)
const SIZE = 2048, FAR = 420;               // the depth range is the shared shader's own (its bias rests on it)
const empty = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); empty.needsUpdate = true;
const f = (x) => Number(x).toFixed(4), f3 = (x) => Number(x).toFixed(3), swap = (s, a, b) => { if (!s.includes(a)) throw new Error('tomb-stone: the shared light has changed its shape: ' + a.slice(0, 40)); return s.replace(a, b); };

// the lamps and fires cast no shadow of their own: what stands between them and the front is worked out here. The fillet's ledge keeps the light from below off the foot of the carved register; each column
// throws its shade on the wall behind it
const SHADE = /* glsl */`
  float tbShade(vec3 p, vec3 q) { float s = 1.0;
    if (p.y > 7.7 && q.y < 7.7 && q.z > 1.5) { float t = (1.395 - p.z) / (q.z - p.z); s = mix(0.22, 1.0, smoothstep(7.4, 8.5, mix(p.y, q.y, t))); }
    if (p.y < 6.2 && p.z < 0.6 && q.z > 0.6) for (int i = 0; i < 4; i++) { vec2 c = vec2(-5.1 + 3.4 * float(i), 0.03) - p.xz, e = q.xz - p.xz; if (dot(c, c) < 0.12) continue; float h = clamp(dot(c, e) / dot(e, e), 0.0, 1.0), w = 0.23 + 0.12 * smoothstep(0.7, 0.35, mix(p.y, q.y, h)); s *= smoothstep(w - 0.1, w + 0.07, length(c - e * h)); }
    return s; }`;
// what reaches a point (tomb frame p: u, y, w): in the portico a little less than under the open sky; in the chambers what comes in by the door, dying away (the eye used to the dark, not absolute light)
const SKY = (id) => `
      if (p.z < -0.05 && p.y < 4.2 && abs(p.x) < 8.6 && p.z > -9.0) { float dd = length(vec3(p.x * 0.8, (p.y - 0.8) * 0.7, p.z + 0.7)); return 0.2 + 0.72 * exp(-dd * ${id === 'N' ? '0.36' : '0.3'}); }
      if (p.y > -0.2 && p.y < 7.8 && p.z < 1.45 && abs(p.x) < 8.7) return 0.84 + 0.13 * smoothstep(0.0, 1.4, p.z) * smoothstep(6.5, 3.0, p.y);
      if (p.y >= 7.7 && p.y < 16.4 && p.z < 2.3 && abs(p.x) < 5.6) return 0.92 + 0.07 * smoothstep(0.3, 2.3, p.z);`;
// the height of the rock's top edge over a point of the cut (tomb-land.js, OVER), where the rain's runs start
const EDGE = { N: '(17.3 - 0.55 * min(max(tq.z, 2.35), 35.0) + tq.x * 0.045 + 1.05 * step(abs(tq.x), 5.9) * step(tq.z, 3.0))', S: '(17.0 - 0.45 * min(max(tq.z, 2.35), 18.0) - 0.62 * max(0.0, tq.z - 18.0) - 0.03 * tq.x + 1.05 * step(abs(tq.x), 5.9) * step(tq.z, 3.0))', U: '16.4' };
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
    const mine = castersOf(casters, scene);
    last.copy(dir); u.taSun.value.copy(dir); count = casters.size;
    if (!RT) {
      const depth = new DepthTexture(SIZE, SIZE, UnsignedIntType); depth.minFilter = depth.magFilter = NearestFilter;
      RT = new WebGLRenderTarget(SIZE, SIZE, { depthTexture: depth, generateMipmaps: false }); cam = new OrthographicCamera(-half, half, half, -half, 1, FAR);
    }
    const c = toSite(...fromTomb(id, ...look)); cam.position.copy(c).addScaledVector(dir, FAR / 2); cam.lookAt(c); cam.updateMatrixWorld();
    const mat = new MeshBasicMaterial({ side: DoubleSide }), sc = new Scene();
    for (const m of mine) { m.updateWorldMatrix(true, false); const q = new Mesh(m.userData.full || m.geometry, mat); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.frustumCulled = false; sc.add(q); }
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
      s = swap(s, '(r2 * 0.03 + 1.0)', '(r2 * 0.35 + 1.0)');   // the floodlights die away faster than the palaces' (night photographs)
      if (id !== 'U') { s = swap(s, 'vec3 taLamps(vec3 P, vec3 N) {', SHADE + '\n  vec3 taLamps(vec3 P, vec3 N) { vec3 p0 = taLoc(P);'); s = swap(s, 'float nl = max(dot(N, l), 0.0);', 'float nl = max(dot(N, l), 0.0); if (nl > 0.0 && p0.z < 1.4 && p0.z > -0.6) nl *= tbShade(p0, taLoc(L.xyz));'); }
      const i = s.indexOf('vec3 p = taLoc(P);'), j = s.indexOf('#endif', i); if (i < 0 || j < 0) throw new Error('tomb-stone: the shared sky has changed its shape');
      sh.fragmentShader = setDoors(s.slice(0, i) + 'vec3 p = taLoc(P);' + SKY(id) + '\n    ' + s.slice(j), NO_DOORS);
    };
    m.customProgramCacheKey = () => ck.call(m) + '-tb' + id + tag; return m;
  };
  // the rock's own looks, over what the shared shader has worked out: today's from tomb-rock.js, as built the clean creamy stone
  const rock = (m, { fresh, relief, tag, look }) => {
    const prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.fragmentShader = fresh ? swap(sh.fragmentShader, 'diffuseColor.rgb *= c;', FRESH + (relief ? PAINT : '') + '\n diffuseColor.rgb *= c;') : rockLook(sh.fragmentShader, look.kind, { ...look, edge: EDGE[id], axes: `vec3 Lx = vec3(${C.toFixed(6)}, 0.0, ${(-S).toFixed(6)}), Lz = vec3(${S.toFixed(6)}, 0.0, ${C.toFixed(6)})` });
      // bare rock is no mirror
      sh.fragmentShader = sh.fragmentShader.replace('float fr = 0.02 + 0.28 *', 'float fr = 0.008 + 0.06 *'); };
    m.customProgramCacheKey = () => ck.call(m) + '-rk' + tag; return m;
  };
  return {
    u, id,
    // look: which of tomb-rock.js' faces (front, cut, quarry, crypt), or an object with its numbers changed
    stone: (o = {}) => { const m = here(HALL.adopt(taStone(o)), 's'), look = typeof o.look === 'object' ? o.look : { kind: o.look || 'front', ...(o.relief ? { runs: 0.8, veins: 0.3 } : {}), crust: id === 'N' ? 1 : 0.25, crusted: id === 'U' ? 0.35 : id === 'S' ? 0.8 : 1, band: id === 'N' ? 0.85 : 0 }; if (o.fresh) { m.color.setRGB(3.7, 3.25, 2.62); m.userData.fresh = 1; } else m.color.setRGB(...(o.tint || (look.kind === 'front' || look.kind === 'crypt' ? [0.94, 1, 1.2] : [0.97, 1, 1.09]))); /* measured against the photographs, after tone mapping */ return rock(m, { fresh: !!o.fresh, relief: !!o.relief, tag: (o.fresh ? 'f' : 't' + JSON.stringify(look)) + (o.relief ? 'r' : ''), look }); },
    ground: (mode, p) => here(HALL.adopt(taLight(gateGroundMaterial(mode, p), { roof: true })), 'g'),
    lit: (m, o) => here(HALL.adopt(taLight(m, { roof: true, ...o })), 'l'),
    casts: (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; addCaster(casters, m); } }); return o; },
    hook: (mesh, also) => { mesh.onBeforeRender = (r, s, c) => { if (!RT || r.getRenderTarget() !== RT) draw(r, s); if (also) also(r, s, c); }; return mesh; },
  };
}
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
