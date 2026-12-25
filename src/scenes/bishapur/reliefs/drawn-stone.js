// The shared drawn relief's stone (src/lib/relief/) lit as the gorge is: the light the pale ground throws back, more of it from the open morning
// side, less in deep hollows; the grain runs on into the depth on steep sides, so that nothing is drawn out into streaks there.
import { Color, BufferAttribute } from 'three';

export const meta = {
  id: 'bishapur/drawn-stone', name: { fa: 'سنگ نقش‌برجستهٔ یکم در نور تنگه', en: 'Stone of relief I in the gorge light' }, kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 1, d: 1, h: 1 }, sources: ['rel1-wide', 'rel1-gordian', 'rel1-god-horse'], budget: { tris: 0 },
};
// what the shader needs beside the library's own attributes: how deep each point lies, and which way the face itself looks there
export function face(g, o, n) {
  const p = g.attributes.position, d = new Float32Array(p.count), q = g.clone(); for (let i = 0; i < p.count; i++) d[i] = (p.getX(i) - o[0]) * n[0] + (p.getZ(i) - o[2]) * n[1];
  g.setAttribute('aDeep', new BufferAttribute(d, 1)); q.computeVertexNormals(); g.setAttribute('aFace', q.attributes.normal);
}
// the same for a relief laid on bent stone: place is the function it was laid with, and the depth counts from that stone, not from one plane
export function faceOn(g, place) {
  const p = g.attributes.position, m = g.attributes.aM, o = g.attributes.normal, d = new Float32Array(p.count), q = g.clone(); for (let i = 0; i < p.count; i++) { const b = place(m.getX(i), m.getY(i), 0); d[i] = (p.getX(i) - b[0]) * o.getX(i) + (p.getY(i) - b[1]) * o.getY(i) + (p.getZ(i) - b[2]) * o.getZ(i); }
  g.setAttribute('aDeep', new BufferAttribute(d, 1)); q.computeVertexNormals(); g.setAttribute('aFace', q.attributes.normal);
}
// what each mesh of a relief needs of the two, as soon as it is drawn (relief.js makes them when the eye comes near)
export const lit = (R, bounce, place, ...how) => { light(R.userData.material, bounce, ...how); const step = R.userData.update, all = () => { for (const m of R.children) if (m.visible && m.geometry.attributes.position && !m.geometry.attributes.aDeep) faceOn(m.geometry, place); }; R.userData.update = (...a) => { step(...a); all(); }; all(); };
// sun: where the open morning side lies as one looks at the panel, -1 left (S bank), 1 right (N bank)
// crisp: over 1 slopes turned to the light stand out more against level stone, so that low folds and faces read (relief II, measured, only centimetres high)
// rake: how much the open side's light models the bodies (1 as relief I and IV have it; more: it comes flatter along the wall, from higher up, and leaves the far sides darker)
// fill: 0 to 1, how much light the hollow itself throws back into its shaded sides (relief III, a pale bowl open to the sky: bodies must read before their folds do)
export function light(m, bounce, whole = false, sun = -1, rake = 1, crisp = 1, fill = 0) {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.userData.bounce = bounce;
  m.onBeforeCompile = (s, r) => {
    was(s, r); s.uniforms.uBounce = bounce;
    const swap = (a, b) => { if (!s.fragmentShader.includes(a)) console.warn('drawn-stone: the relief library has changed:', a); s.fragmentShader = s.fragmentShader.replace(a, b); };
    s.vertexShader = s.vertexShader.replace('varying vec3 vAcross,', 'varying float vDeep; varying vec3 vFace, vAcross,').replace('vF = uv;', 'vF = uv; vDeep = aDeep; vFace = normalMatrix * aFace;').replace('attribute vec3 aAcross,', 'attribute float aDeep; attribute vec3 aFace, aAcross,');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBounce; varying float vDeep; varying vec3 vFace;').replaceAll('vM /', '(vM + vDeep * vec2(.45, .85)) /');
    // on sides a height sheet draws out, a calm mean of the pictures instead of their streaks, and the face's own direction
    swap('#include <map_fragment>', `vec3 gN = normalize(vFace); float steep = smoothstep(.62, .25, abs(dot(gN, normalize(vOut))));
      diffuseColor *= mix(texture2D(map, vMapUv), textureLod(map, vMapUv, 4.5), steep);`);
    swap('rF = texture2D(uForm, vF);', 'rF = mix(texture2D(uForm, vF), textureLod(uForm, vF, 3.), steep); rF.z = mix(rF.z, max(rF.z, .5), steep);');
    // the morning's key light is far warmer than the days of the photos: the stone's colour is set by their red to green and blue to green; by the moon, itself blue, that would dye it: there it goes, and colours fade as they do for the eye (uBounce is the day's sign)
    swap('vec2 sl = (rF.xy', `diffuseColor.rgb = min(diffuseColor.rgb * mix(vec3(1.40, 1.28, 1.24), vec3(${sun > 0 ? '1.08, 1.13, 1.42' : whole ? '1.0, 1.05, 1.33' : '1.06, 1.18, 1.62'}), smoothstep(.25, .9, uBounce.r)), vec3(.92, .91, .89)); diffuseColor.rgb = min(mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), diffuseColor.rgb, mix(.5, 1., smoothstep(.25, .9, uBounce.r))), vec3(.92, .91, .89)); vec2 sl = (rF.xy`);
    swap('normal = normalize(normalize(vOut) - sl.x * normalize(vAcross) - sl.y * normalize(vUp));', 'normal = normalize(mix(normalize(normalize(vOut) - sl.x * normalize(vAcross) - sl.y * normalize(vUp)), gN, steep * .62) + vec3(.22, .22, 0.) * steep * (rC - .5));');
    swap('reflectedLight.indirectDiffuse *= rO;', `vec3 toL = normalize(vOut * ${rake > 1 ? '.52' : '.62'} ${sun < 0 ? '-' : '+'} vAcross * ${rake > 1 ? '.50' : '.66'} + vUp * ${rake > 1 ? '.62' : '.34'}); float side = clamp(dot(normal, toL), 0., 1.) / ${rake > 1 ? '.55' : '.62'};${crisp !== 1 ? ` side = pow(side, ${crisp.toFixed(2)});` : ''}
      reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * .62; reflectedLight.indirectDiffuse *= mix(${((rake > 1 ? 0.34 / rake : 0.34) + 0.36 * fill).toFixed(2)}, ${rake > 1 ? (1.16 + (rake - 1) * 0.12).toFixed(2) : '1.16'}, side) * mix(${(0.14 + 0.46 * fill).toFixed(2)}, 1., rO); reflectedLight.directDiffuse *= mix(${(0.5 + 0.25 * fill).toFixed(2)}, 1., rO); reflectedLight.directSpecular *= .15; reflectedLight.indirectSpecular *= .25;`);
  };
  m.customProgramCacheKey = () => key + '-gorge' + (whole ? 'w' : '') + (sun < 0 ? '' : 'n') + (rake > 1 ? 'r' + rake : '') + (crisp !== 1 ? 'c' + crisp : '') + (fill ? 'f' + fill : ''); return m;
}
export const noBounce = () => ({ value: new Color(0, 0, 0) });
