// The light and the materials of the Treasury and the harem (part 8). The stone, the plaster and the ground are the shared ones as the Hadish uses them (hadish-stone.js, over the Tachara's
// shader); this module moves them here: their own sun shadow (a depth picture of both buildings drawn from the sun once, and again when the sun or moon changes), their own ten lamps
// and the sky under their own roofs, one for each state. And two materials of its own: the restorers' caps of straw-tempered earth, and the red paint of the museum's timber.
import { MeshBasicMaterial, Mesh, Scene, OrthographicCamera, WebGLRenderTarget, DepthTexture, Vector3, Vector4, Matrix4, Color, NearestFilter, DoubleSide, UnsignedIntType, DataTexture } from 'three';
import { lampU } from './stone.js';
import { toSite } from './frame.js';
import * as HDS from './hadish-stone.js';
import { HD, yF as yH } from './hadish-plan.js';
import { T_AT, yT, yW } from './treasury-plan.js';
import { setDoors, NO_DOORS } from './door-light.js';
import { castersOf, addCaster } from './casters.js';
import { APART, inMain } from './harem-plan.js';

export const NLR = HDS.NLD;                  // lamps (the shared shader loops over as many)
const SIZE = 4096, HALF = 128, FAR = 420;    // the map's size and depth are the shared shader's own (its bias rests on them)
const empty = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); empty.needsUpdate = true;
export const trU = {
  taSh: { value: empty }, taM: { value: new Matrix4() }, taOn: { value: 0 }, taSun: { value: new Vector3(0, 1, 0) }, taNight: lampU.lampK,
  taLp: { value: Array.from({ length: NLR }, () => new Vector4(0, -999, 0, 0)) }, taLd: { value: Array.from({ length: NLR }, () => new Vector4(0, 1, 0, 0.5)) }, taLc: { value: new Color(1.0, 0.56, 0.25) },
  trLb: { value: Array.from({ length: NLR }, () => new Vector4(-1e4, 1e4, -1e4, 1e4)) },   // each lamp's own room, terrace x0, x1, z0, z1: walls stop its light
};
const casters = new Set(), dir = new Vector3(), last = new Vector3();
let RT = null, cam = null, count = -1, key = null, keyScene = null;
function draw(renderer, scene) {
  if (keyScene !== scene) { keyScene = scene; key = null; scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow && !key) key = o; }); count = -1; }
  if (!key) return;
  dir.setFromMatrixPosition(key.matrixWorld).sub(new Vector3().setFromMatrixPosition(key.target.matrixWorld)).normalize();
  if (count === casters.size && dir.dot(last) > 0.99998) return;
  const mine = castersOf(casters, scene);
  last.copy(dir); trU.taSun.value.copy(dir); count = casters.size;
  if (!RT) {
    const depth = new DepthTexture(SIZE, SIZE, UnsignedIntType); depth.minFilter = depth.magFilter = NearestFilter;
    RT = new WebGLRenderTarget(SIZE, SIZE, { depthTexture: depth, generateMipmaps: false }); cam = new OrthographicCamera(-HALF, HALF, HALF, -HALF, 1, FAR);
  }
  const c = toSite(141, 0, 272); cam.position.copy(c).addScaledVector(dir, FAR / 2); cam.lookAt(c); cam.updateMatrixWorld();
  const mat = new MeshBasicMaterial({ side: DoubleSide }), sc = new Scene();
  for (const m of mine) { m.updateWorldMatrix(true, false); let q; if (m.isInstancedMesh) { q = m.clone(); q.geometry = m.userData.full || m.geometry; q.material = mat; q.count = m.count; q.onBeforeRender = () => {}; } else q = new Mesh(m.userData.full || m.geometry, mat); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.frustumCulled = false; sc.add(q); }
  const old = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(RT); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = au; mat.dispose();
  trU.taM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  trU.taSh.value = RT.depthTexture; trU.taOn.value = 1;
}
export const casts = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; addCaster(casters, m); } }); return o; };
export const hook = (mesh, also) => { mesh.onBeforeRender = (r, s, c) => { if (!RT || r.getRenderTarget() !== RT) draw(r, s); if (also) also(r, s, c); }; return mesh; };
export const nearTo = (cam, x, z, d = 95) => { const a = cam.matrixWorld.elements, p = toSite(x, 0, z); return Math.hypot(a[12] - p.x, a[14] - p.z) < d; };

// the sky a point sees under the roofs: courts open, porticoes half open, the halls dim, the narrow rooms dimmer (the eye used to the room, not absolute light).
// p: terrace x, height over the Treasury's floor, terrace z. (never exactly 1.0 under a roof: the shared light takes that for the open sky)
const f = (x) => Number(x).toFixed(3), IN = (v, a, b, c, d) => `${v}.x > ${f(a)} && ${v}.x < ${f(b)} && ${v}.z > ${f(c)} && ${v}.z < ${f(d)}`;
const MAIN = `
      if (${IN('p', 143.75, 159.7, 247.4, 256.4)} && h < 7.4) return mix(1.12, 0.98, smoothstep(248.0, 256.0, p.z));
      if (${IN('p', 143.8, 159.75, 257.8, 273.6)} && h < 7.4) return (0.97 + 0.16 * smoothstep(273.0, 258.0, p.z)) * (0.86 + 0.14 * smoothstep(0.0, 1.6, h));
      if (${IN('p', 144.0, 159.7, 275.0, 281.7)}) return 1.0;
      if (${IN('p', 134.4, 169.3, 248.4, 330.8)} && h < 7.4) return 0.88;`;
// daylight in the harem's columned rooms as built: from openings high in the walls, over the lower roofs beside them, two in each long side: along each side a strip of light 5.8 m up, stronger at the openings.
// How bright: a judgement (A), like the openings themselves; the restorers gave the main hall the same.
const ROOMS = [...APART.map((r) => [...r, inMain(r) ? 0 : 1]), [143.93, 159.72, 257.89, 273.48, 0]], HIGH = `
    #ifdef TA_ROOF
      vec3 p = taLoc(P), n = taLoc(P + N) - p; const vec4 RM[${ROOMS.length}] = vec4[${ROOMS.length}](${ROOMS.map((r) => `vec4(${r.slice(0, 4).map(f).join(', ')})`).join(', ')});
      if (p.x < 30.0 || p.z < 257.0 || p.x > 165.2) return 0.0; float y = p.y - (p.x < 134.5 && p.z > 299.0 ? ${f(yW - yT)} : 0.0); if (y > 6.9) return 0.0;
      for (int i = 0; i < ${ROOMS.length}; i++) { vec4 R = RM[i]; if (p.x < R.x - 0.75 || p.x > R.y + 0.75 || p.z < R.z - 0.75 || p.z > R.w + 0.75) continue; float e = 0.0, L = R.w - R.z;
        for (int k = 0; k < 2; k++) { float s = k == 0 ? -1.0 : 1.0, wx = k == 0 ? R.x : R.y; for (int j = 0; j < 2; j++) { vec3 d = vec3(wx, 5.8, R.z + L * (j == 0 ? 0.27 : 0.73)) - vec3(p.x, y, p.z); float r2 = dot(d, d) + 0.5, i1 = inversesqrt(r2); e += 7.0 * max(d.x * s * i1, 0.05) * max(dot(n, d) * i1 + 0.15, 0.0) / (r2 + 2.0); } }
        return 2.3 * (1.0 - exp(-1.5 * e)) - 0.42; }
      return 0.0;
    #else
      return 0.0;
    #endif`;
const WEST = `
      float hw = p.y - ${f(yW - yT)};
      if (${IN('p', 143.7, 159.7, 227.8, 232.8)} && h < 5.2) return 1.04;
      if (${IN('p', 143.5, 169.2, 199.4, 226.0)} && !(${IN('p', 148.4, 160.3, 205.1, 215.4)}) && h < 6.8) return 0.86;
      if (${IN('p', 134.4, 169.3, 199.4, 248.4)} && !(${IN('p', 139.2, 164.1, 232.5, 247.2)}) && !(${IN('p', 148.4, 160.3, 205.1, 215.4)}) && h < 5.2) return 0.86;
      if (${IN('p', 126.3, 134.5, 257.0, 300.3)} && h < 5.2) return 0.86;
      if ((${IN('p', 26.7, 134.5, 299.7, 331.3)} || ${IN('p', 77.0, 138.0, 331.3, 345.2)}) && hw < 6.9 && !(p.z < 313.0 && (p.x < 29.6 || (p.x > 84.8 && p.x < 87.7)))) return 0.88;
      { vec3 q = p - vec3(${f(T_AT[0])}, 0.0, ${f(T_AT[1])}); if (${IN('q', 2.2, 75.4, 2.3, 131.4)} && h < 9.9) {
        if (${IN('q', 52.0, 64.9, 52.1, 67.5)} || ${IN('q', 33.4, 57.6, 92.4, 116.7)}) return 1.0;
        if (h > 7.4 && !(${IN('q', 6.6, 71.0, 7.4, 28.0)}) && !(${IN('q', 7.0, 41.2, 35.5, 72.4)}) && !(${IN('q', 7.1, 27.3, 79.9, 126.4)})) return 1.0;
        if (${IN('q', 47.1, 69.7, 47.3, 72.3)}) return 1.02; if (${IN('q', 57.4, 61.9, 98.0, 111.4)}) return 1.03;
        if (${IN('q', 6.7, 70.9, 7.4, 28.0)} || ${IN('q', 7.0, 41.2, 35.5, 72.4)} || ${IN('q', 7.2, 27.2, 79.9, 126.4)}) return 0.9 + 0.22 * smoothstep(5.0, 9.2, h);
        return 0.84; } }`;
function here(m, era) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey, swap = (s, a, b) => { if (!s.includes(a)) throw new Error('treasury-stone: the shared light has changed its shape'); return s.replace(a, b); }, C = era === 'complete';
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); Object.assign(sh.uniforms, trU); let s = sh.fragmentShader;
    s = swap(s, `- ${f(HD.cx)}, P.y - ${f(yH)},`, `, P.y - ${f(yT)},`); s = swap(s, `- ${f(HD.cz)});`, ');'); s = swap(s, 'P + N * 0.056', 'P + N * 0.105');
    s = swap(s, 'vec3 taLamps(vec3 P, vec3 N) {', `uniform vec4 trLb[${NLR}];\n  vec3 taLamps(vec3 P, vec3 N) { vec2 pq = taLoc(P).xz;`); s = swap(s, 'vec4 L = taLp[i]; if (L.w <= 0.0) continue;', 'vec4 L = taLp[i]; if (L.w <= 0.0) continue; { vec4 B = trLb[i]; if (pq.x < B.x || pq.x > B.y || pq.y < B.z || pq.y > B.w) continue; }');
    if (C) s = swap(s, 'float nl = max(dot(N, l), 0.0);', 'float nl = max(dot(N, l) * 0.9 + 0.1, 0.05);');   // the pale walls throw a fire's light back on faces turned from it
    const a = s.indexOf('vec3 p = taLoc(P);'), b = s.indexOf('#endif', a); if (a < 0 || b < 0) throw new Error('treasury-stone: the shared sky has changed its shape');
    sh.fragmentShader = setDoors(s.slice(0, a) + 'vec3 p = taLoc(P); float h = p.y; if (h < -1.6) return 1.0;' + MAIN + (C ? WEST : '') + '\n    ' + s.slice(b), C ? HIGH : NO_DOORS);
  };
  m.customProgramCacheKey = () => ck.call(m) + '-tr' + (C ? 'c' : 't'); return m;
}
// add to the colour a material has worked out, just before it is used
const tint = (m, name, code) => { const prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { prev(sh, r); if (!sh.fragmentShader.includes('diffuseColor.rgb *= c;')) throw new Error('treasury-stone: the shared material has changed its shape'); sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb *= c;', code + '\n diffuseColor.rgb *= c;'); }; m.customProgramCacheKey = () => ck.call(m) + '-' + name; return m; };
export const stone = (o = {}) => here(HDS.stone(o), o.fresh ? 'complete' : 'today');
export const ground = (mode, p, era = 'complete') => here(HDS.ground(mode, p), era), lit = (m, o, era = 'today') => here(HDS.lit(m, o), era);
export const soil = () => { const m = here(HDS.soil(), 'today'); m.polygonOffset = false; return m; };
// the streets and courts: swept pale gravel, hardly any grass
export const gravel = () => { const m = soil(), prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { prev(sh, r); const a = sh.fragmentShader, b = a.replace(' * 0.7, bl = ', ' * 0.06, bl = ').replace('mix(grav, soil, sk * 0.85)', 'mix(grav, soil, sk * 0.2)').replace('diffuseColor.rgb *= c;', 'diffuseColor.rgb *= c;'); if (a === b) throw new Error('treasury-stone: the shared ground has changed its shape'); sh.fragmentShader = b; }; m.customProgramCacheKey = () => ck.call(m) + '-gravel'; return m; };
// the rooms' floors today: trodden pinkish earth, dry straw-yellow grass along the walls' feet and in drifts
// the harem's unroofed rooms: the same earth under spring grass (its blades: treasury-grass.js)
export const grassSoil = () => tint(roomSoil(), 'green', '{ float gk = smoothstep(0.3, 0.62, a.g * 0.35 + b.r * 0.4 + d.g * 0.25); c = mix(c, vec3(0.245, 0.265, 0.115) * (0.7 + 0.6 * d.r) * gE, 0.72 * gk); }');
export const roomSoil = () => tint(soil(), 'room', 'c = mix(c, vec3(0.5, 0.39, 0.295) * (0.9 + 0.2 * a.r) * gE, 0.55 + 0.25 * smoothstep(0.4, 0.7, b.b)); c = mix(c, vec3(0.52, 0.425, 0.24) * (0.8 + 0.4 * d.r) * gE, 0.45 * smoothstep(0.55, 0.72, a.g * 0.6 + b.r * 0.4));');
// the caps: earth, lime and chopped straw, rough as a doormat, washed pale on top; the upright faces smoother and more ochre, stained at the foot
// side: a tint of its own for the upright faces (the eastern wall is a duller brown than the low footings: photograph treasury/cm/07)
export const capLook = (m, y = yT, side = [0.98, 0.93, 0.87]) => tint(m, 'cap' + f(y) + side.join('_'), `
      { float up = smoothstep(0.25, 0.75, vWn.y); vec2 p9 = vWp.xz; vec4 r1 = ggSlow(p9, 0.61), r3 = ggSlow(p9, 0.053), r4 = ggSlow(p9, 0.27); float n9 = 1.0 - smoothstep(0.05, 0.4, fw);
        // the coat's own grain, and where it has gone the lumpy crust of the core under it, a hand to an arm wide
        vec4 r2 = ggFree(ggE, GGA * p9 / 2.6, r4.b, 0.6), r5 = ggFree(ggE, GGB * p9 / 9.0, r4.r, 0.7); float crustK = smoothstep(0.5, 0.62, r3.b * 0.65 + r4.a * 0.35), rk = (r2.b * 2.0 - 1.0) * 1.1 + (r5.b * 2.0 - 1.0) * (0.35 + 0.8 * crustK) * n9 + (r1.r - 0.5) * 0.16 * n9;
        vec3 capC = mix(vec3(0.60, 0.485, 0.375), vec3(0.52, 0.405, 0.3), smoothstep(0.35, 0.7, r3.r * 0.6 + r4.b * 0.4)); capC = mix(capC, vec3(0.45, 0.35, 0.265), 0.6 * crustK) * (1.0 + rk); capC = mix(capC, vec3(0.65, 0.555, 0.45), 0.35 * smoothstep(0.55, 0.75, r4.g) * (1.0 - crustK));
        vec3 sideC = c * vec3(${side.map(f).join(', ')}); float hf = vWp.y - (${f(y)}); sideC *= 1.0 - 0.22 * (1.0 - smoothstep(0.0, 0.3, hf)) * step(-0.4, hf);
        // straw showing in the coat; the lip rubbed through to the darker mud here and there
        { vec2 sq = mat2(0.6, 0.8, -0.8, 0.6) * vWp.xz; float st = max(smoothstep(0.71, 0.8, NZ(vWp.xz * vec2(1.3, 9.0)).r), smoothstep(0.71, 0.8, NZ(sq * vec2(9.0, 1.3)).b)) * (1.0 - smoothstep(0.004, 0.02, fw)); capC = mix(capC, vec3(0.8, 0.7, 0.5), 0.45 * st); float lipK = smoothstep(0.2, 0.55, vWn.y) * (1.0 - smoothstep(0.6, 0.92, vWn.y)); capC *= 1.0 - 0.3 * lipK * smoothstep(0.5, 0.68, r4.r * 0.6 + r1.g * 0.4); }
        c = mix(sideC, capC, up); bump += ((r2.rg * 2.0 - 1.0) * 0.9 + (r5.rg * 2.0 - 1.0) * (0.4 + 0.9 * crustK) * n9) * up; }`);
export const mudCap = () => capLook(ground('mud', {}, 'today'));
// painted plaster and timber: a flat colour with the hand's unevenness: col [r, g, b]
export const painted = (col, era = 'today', rough = 0.55) => { const m = ground('plaster', { foot: -90, top: 190 }, era); tint(m, 'paint' + col.join('_') + rough, `c = vec3(${col.map(f).join(', ')}) * (0.9 + 0.2 * NZ(q0()).r); rough = ${f(rough)};`); const p2 = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { p2(sh, r); sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'vec2 q0() { return vWp.xz * 0.7 + vWp.yy * 0.45; }\nvoid main() {'); }; return m; };
// the walls as built, everywhere: the greenish-grey finish; their tops, flat under the sky, earth like the roofs
export const ROOF = 0xd8c8ac;
export const plasterWhole = () => tint(ground('plaster', { foot: yT, top: 60, color: 0xe4e1d0 }), 'whole', 'if (vWn.y > 0.8 && taLoc(vWp).y > 3.6) c *= vec3(0.93, 0.84, 0.76);');
// the main wing's walls: today ochre mud plaster outside, white inside; as built the greenish-grey finish the report found on every wall, outside and in
export const wallPaint = (C) => C ? plasterWhole() : tint(ground('mud', {}, 'today'), 'wing', `
      { vec3 tl = taLoc(vWp); bool in1 = tl.x > 134.3 && tl.x < 169.4 && tl.z > 247.9 && tl.z < 330.9 && tl.y < 4.15 || tl.x > 143.6 && tl.x < 159.85 && tl.z > 247.3 && tl.z < 273.6 && tl.y < 7.7; vec4 w1 = NZ(vWp.xz * 0.4 + vWp.yy * 0.31);
        if (in1) { c = vec3(0.83, 0.82, 0.785) * (0.95 + 0.08 * w1.r); bump *= 0.3; } else c *= vec3(1.0, 0.93, 0.83) * 1.04; }`);

export const meta = {
  id: 'persepolis-site/treasury-stone', name: { fa: 'سنگ و گل خزانه و حرم‌سرا', en: 'The stone and mud of the Treasury and the harem' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'],
};
export function build(ctx = {}) { return ctx.era === 'complete' ? stone({ fresh: true }) : mudCap(); }
