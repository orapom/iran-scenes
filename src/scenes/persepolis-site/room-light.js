// The daylight inside (light-field.js) for a building whose materials do not go through the palaces' shared light (hundred-stone.js, makeLight) and which stands under the site's own shadow map: the Gate of All Nations.
// It needs nothing of those materials but that they are standard ones: the place on the face and its normal are taken from what every such shader has, and the room's light is put in after all their own.
import { Matrix4, Vector3 } from 'three';
import { lampU } from './stone.js';
import { TURN } from './frame.js';
import { fieldUniforms, lightField, FIELD_GLSL } from './light-field.js';
import { addField } from './sun-picture.js';

const lum = (c) => 0.3 * c.r + 0.55 * c.g + 0.15 * c.b;
// after a material's own light; what: GLSL, how much of the room's light reaches here (a hollow of its own), 1 if nothing is known
const lit = (m, u, what) => { if (m.userData.room || !m.isMeshStandardMaterial) return; m.userData.room = true; const own = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null, ck = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { own?.call(m, sh, r); Object.assign(sh.uniforms, u); const a = sh.fragmentShader; sh.fragmentShader = a.replace('void main() {', `${FIELD_GLSL}\nuniform float roomNight;\nvoid main() {`).replace('#include <aomap_fragment>', `
    #if NUM_HEMI_LIGHTS > 0
    { vec3 fP = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz, fN = normalize((vec4(normal, 0.0) * viewMatrix).xyz), fl = fieldAt(fP, fN); float k9 = fl.z * (1.0 - clamp(roomNight / 0.95, 0.0, 1.0));
      if (k9 > 0.0) { float t9 = max(fl.x + fl.y, 1e-3), e9 = fieldEye(t9) * fieldFoot(fP, normalize((vec4(nonPerturbedNormal, 0.0) * viewMatrix).xyz)); vec3 up9 = hemisphereLights[0].skyColor; float h9 = 1.0;
        ${what}
        reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, material.diffuseColor * RECIPROCAL_PI * (up9 * fl.x + lfW * dot(up9, vec3(0.333)) * fl.y) * e9 * h9, k9); reflectedLight.indirectSpecular *= mix(1.0, min(t9 * e9, 1.2), k9); } }
    #endif
    #include <aomap_fragment>`); if (sh.fragmentShader.length < a.length + 200) throw new Error('room-light: a shader without its usual places'); };
  m.customProgramCacheKey = () => ck + '-room'; m.needsUpdate = true; };
// group: what stands there, its casters are the walls the light meets; field: as in sun-picture.js
// dark: boxes [x0, x1, y0, y1, z0, z1], terrace frame: under the ceiling and in the corners, where the site's coarse shadow picture lets the sun in between two walls; ceil: [the joists' foot, the boards]
export function roomLight(group, field, { dark = [], ceil = null } = {}) {
  const u = { ...fieldUniforms(), roomNight: lampU.lampK }, F = lightField(u, field), dir = new Vector3(), P = new Vector3(); let scene = null, key = null, hemi = null, seen = -1, list = [];
  const n = (x) => x.toFixed(3), v = (e, i) => `vec3(${[i, i + 2, i + 4].map((k) => n(e[k])).join(', ')})`, HOLLOW = `
        #ifdef HAS_REG
          h9 = 1.0 - 0.85 * clamp(vOcc, 0.0, 1.0);
        #endif
        h9 *= 1.0 - 0.5 * metalnessFactor;   // metal gives back the room, not the paint's own colour
        ${ceil ? `h9 *= 1.0 - 0.5 * smoothstep(${n(ceil[0])}, ${n(ceil[1])}, fP.y) * step(fP.y, ${n(ceil[1] + 0.1)});   // deep between the joists` : ''}
        ${dark.length ? `{ vec3 q9 = vec3(fP.x * ${n(Math.cos(TURN))} - fP.z * ${n(Math.sin(TURN))}, fP.y, fP.x * ${n(Math.sin(TURN))} + fP.z * ${n(Math.cos(TURN))}); if (${dark.map((e) => `(all(greaterThan(q9, ${v(e, 0)})) && all(lessThan(q9, ${v(e, 1)})))`).join(' || ')}) { reflectedLight.directDiffuse *= 1.0 - k9; reflectedLight.directSpecular *= 1.0 - k9; } }` : ''}`;
  const gather = () => { list = []; group.traverse((o) => { if (!o.isMesh) return; [o.material].flat().forEach((m) => lit(m, u, HOLLOW)); if (o.castShadow && o.geometry?.attributes?.position) list.push(o); }); };
  gather(); F.use();
  addField((cam) => { let p = group; while (p.parent) p = p.parent; if (!p.isScene || p.userData.gone) return; if (F.away(cam) > 45) return;
    if (p !== scene) { scene = p; key = hemi = null; p.traverse((o) => { if (o.isDirectionalLight && o.castShadow && !key) key = o; if (o.isHemisphereLight && !hemi) hemi = o; }); }
    if (++seen % 30 === 0) gather();
    if (key && hemi && lampU.lampK.value < 0.9) { dir.setFromMatrixPosition(key.matrixWorld).sub(P.setFromMatrixPosition(key.target.matrixWorld)).normalize();
      F.tick(p, list.length, () => list.map((m) => { m.updateWorldMatrix(true, false); const M = m.isInstancedMesh ? new Float32Array(m.count * 16) : new Float32Array(m.matrixWorld.elements); if (m.isInstancedMesh) { const a = new Matrix4(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, a); a.premultiply(m.matrixWorld).toArray(M, i * 16); } } return [{ position: m.geometry.attributes.position, index: m.geometry.index?.array ?? null }, M]; }), dir, key.intensity * lum(key.color) / Math.max(0.05, hemi.intensity * lum(hemi.color))); }
    F.see(cam); }, group);
  return u;
}
export const meta = {
  id: 'persepolis-site/room-light', name: { fa: 'روشنایی روز درون دروازه', en: 'Daylight inside the Gate' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#contrast-by-size'],
};
