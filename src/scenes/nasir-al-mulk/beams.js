// The beams of coloured light in the prayer hall's air (Nasir al-Mulk, r05, r07): per window, seven thin vertical
// sheets running from the glass into the hall along the sun's direction; each shows the glass colour its points are lit
// through (dust in the light), brighter where it is seen at a slant (a longer path through its slab of air), fading
// with the distance from the glass and near the eye.
import { Mesh, Vector3, BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SUN, lightUniforms } from './light.js';
import { DESIGNS, DESIGN_GLSL } from './tex/window.js';
import { HALL, WIN, bayX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/beams', name: { fa: 'پرتوهای رنگی در هوا', en: 'Coloured light beams' }, kind: 'prop', place: 'nasir-al-mulk',
  made: 'code', size: { w: 29, d: 12, h: 4.3 }, sources: ['SOURCES.md r05 r07'], budget: { tris: 98 },
};

export function build(ctx = {}) {
  const U = ctx.U || lightUniforms();
  const nrm = new Vector3(), LEN = 9;
  const sheetsNow = () => {   // along the sun as it stands
  const sh = new Vector3(SUN.x, 0, SUN.z).normalize(), sheets = []; nrm.set(-sh.z, 0, sh.x);
  for (const x of bayX) for (let k = 0; k < 7; k++) {
    const u = x + ((k + 0.5) / 7 - 0.5) * (WIN.w - 0.1), z = -WIN.y + 0.02, q = SUN.clone().multiplyScalar(-LEN / Math.hypot(SUN.x, SUN.z));
    const P = [[u, 0, z], [u, WIN.crown, z], [u + q.x, WIN.crown + q.y, z + q.z], [u + q.x, q.y, z + q.z]];
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([0, 1, 2, 0, 2, 3].flatMap((i) => P[i])), 3));
    sheets.push(g);
  }
  return mergeGeometries(sheets); };
  const mat = new ShaderMaterial({
    uniforms: { ...U, uBeamK: { value: 0 }, uN: { value: nrm } }, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    vertexShader: `varying vec3 vWp; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vWp; uniform vec3 uSun, uN; uniform float uWinZ, uWinW, uWinCrown, uPitch, uGlassK, uBeamK; uniform sampler2D tGlass;
      // the glass's colour on the sun's ray through p, one blurred look (light.js glassTint takes four)
      vec3 glassAt(vec3 p) { vec3 h = p + uSun * ((uWinZ - p.z) / uSun.z); float bx = floor(h.x / uPitch + 3.5); vec2 uv = vec2((h.x - (bx - 3.0) * uPitch) / uWinW + 0.5, h.y / uWinCrown);
        if (bx < 0.0 || bx > 6.0 || uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.0);
        return textureLod(tGlass, vec2((uv.x + ${DESIGN_GLSL}) * ${(1 / DESIGNS).toFixed(4)}, uv.y), 3.5).rgb * uGlassK; }
      void main() {
        vec3 d = normalize(vWp - cameraPosition);
        float f = abs(dot(d, uN)), slant = smoothstep(0.03, 0.2, f) / max(f, 0.25);
        float t = (uWinZ - vWp.z) / uSun.z;
        if (abs(vWp.x) > ${HALL.END_X.toFixed(2)} || vWp.y > 4.4) discard;
        float fade = exp(-t * 0.16) * smoothstep(0.0, 0.5, vWp.y) * smoothstep(0.0, 0.8, t) * smoothstep(1.5, 5.0, distance(vWp, cameraPosition));
        gl_FragColor = vec4(glassAt(vWp) * 1.7 * slant * fade * uBeamK, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const beam = new Mesh(sheetsNow(), mat);
  beam.renderOrder = 3; beam.frustumCulled = false; beam.name = 'beams'; beam.userData.noCollide = true;
  beam.userData.turn = () => { beam.geometry.dispose(); beam.geometry = sheetsNow(); };   // (after light.js turnSun)
  return beam;
}
