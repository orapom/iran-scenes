// A tree of the gorge from afar: its own near model (willow.js, broadleaf.js) photographed in code from eight sides, level and from above, on a
// card that turns to the eye. So the far tree has the near one's outline, gaps and light, at two triangles each. The pictures (colour with
// the gaps, and which way each leaf faces) are drawn once by a small canvas of its own and read back.
import { WebGLRenderer, WebGLRenderTarget, Scene, Mesh, OrthographicCamera, ShaderMaterial, DataTexture, RGBAFormat, LinearFilter, LinearMipmapLinearFilter, NearestFilter, MeshLambertMaterial, PlaneGeometry, BufferGeometry, BufferAttribute, InstancedMesh, Matrix4, Color } from 'three';
import { sprigTex } from './sprig-tex.js';
import { LEAFLIT } from '../landscape.js';
import { willowGeo } from './willow.js';

export const meta = {
  id: 'bishapur/gorge-far-trees', name: { fa: 'درختان دور تنگ چوگان', en: 'Far trees of the gorge' },
  kind: 'plant', place: 'bishapur', made: 'code', size: { w: 8, d: 8, h: 8 },
  sources: ['f148', 'f308', 'b097'], budget: { tris: 2 },
};
const AZ = 8, SIZE = 192, LOW = 0.12, HIGH = 0.9;
let R = null;
// geos: near models one unit high, crown radius 1; stretch: their usual width over height, so that leaves keep their shape
let taking = 0, over = false;   // (several plants have their pictures taken in slices at once: the small canvas goes when the last is done)
export function* photograph(geos, stretch) { taking++; try { return yield* shoot(geos, stretch); } finally { if (!--taking && over) done(); } }
function* shoot(geos, stretch) {
  // the card's half width in crown radii, its middle and half height in tree heights, from the models themselves
  let HALF = 0, MID = 0.5, TALL = 0; for (const g of geos) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { HALF = Math.max(HALF, Math.hypot(p.getX(i), p.getZ(i))); TALL = Math.max(TALL, p.getY(i)); } } HALF *= 1.02; const V = (TALL + 0.1) / 2; MID = V - 0.08; const VH = Math.max(V, V * Math.cos(HIGH) + HALF * stretch * Math.sin(HIGH));
  R ||= new WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: false }); const W = AZ * SIZE, H = SIZE * 2 * geos.length, shots = []; for (const k of [0, 1]) {
    const t = new WebGLRenderTarget(W, H, { minFilter: NearestFilter, magFilter: NearestFilter }), scene = new Scene(), cam = new OrthographicCamera(-1, 1, 1, -1, -10, 10), m = new ShaderMaterial({ side: 2, uniforms: { t: { value: sprigTex() } }, vertexShader: 'attribute vec3 color; varying vec2 u; varying vec3 c, n; void main() { u = uv; c = color; n = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D t; varying vec2 u; varying vec3 c, n; void main() { vec4 q = texture2D(t, u, -1.0); if (q.a < 0.42) discard; gl_FragColor = ${k ? 'vec4(normalize(n) * 0.5 + 0.5, 1.0)' : 'vec4(sqrt(clamp(q.rgb * c, 0.0, 1.0)), 1.0)'}; }` }), mesh = new Mesh(new BufferGeometry(), m); mesh.frustumCulled = false; scene.add(mesh);
    R.setRenderTarget(t); R.setClearColor(k ? 0x80c080 : 0x86897c, 0); R.autoClear = false; t.scissorTest = false; R.clear(true, true);
    for (const [i, g] of geos.entries()) { mesh.geometry = g; mesh.scale.set(stretch, 1, stretch); for (let e = 0; e < 2; e++) for (let a = 0; a < AZ; a++) { const q = a / AZ * 6.283185, el = e ? HIGH : LOW, x = Math.sin(q) * Math.cos(el), z = Math.cos(q) * Math.cos(el); cam.left = -HALF * stretch; cam.right = HALF * stretch; const mid = MID; cam.top = e ? VH : V; cam.bottom = -cam.top; cam.updateProjectionMatrix(); cam.position.set(x, mid + Math.sin(el), z); cam.lookAt(0, mid, 0); t.viewport.set(a * SIZE, (i * 2 + e) * SIZE, SIZE, SIZE); R.setRenderTarget(t); R.render(scene, cam); } yield; }
    const px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(t, 0, 0, W, H, px); t.dispose(); m.dispose(); const T = new DataTexture(px, W, H, RGBAFormat); T.magFilter = LinearFilter; T.minFilter = LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 2; T.needsUpdate = true; shots.push(T); yield;
  }
  return { color: shots[0], normal: shots[1], rows: geos.length * 2, stretch, HALF, MID, V, VH };
}
export function done() { over = taking > 0; if (R && !over) { R.dispose(); R.forceContextLoss(); R = null; } }
export function farMat(shot, lit) {
  const m = new MeshLambertMaterial({ color: 0xffffff, side: 2 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTC = { value: shot.color }; sh.uniforms.uTN = { value: shot.normal }; sh.uniforms.uLeafLit = lit;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRow; varying vec2 vQ; varying vec4 vRot;').replace('#include <project_vertex>', `
      vec3 C0 = instanceMatrix[3].xyz; vec2 ax = instanceMatrix[0].xz; float sw = length(ax), sh0 = length(instanceMatrix[1].xyz); ax /= sw;   // (no turn of the group: its matrix is the unit one)
      vec3 D = cameraPosition - C0 - vec3(0.0, sh0 * 0.5, 0.0); float dh = max(length(D.xz), 1e-3), el = atan(D.y, dh); float hi = step(0.5, el); vec2 dn = D.xz / dh;
      // the side of the tree that looks at the eye, in the tree's own frame (its x axis lies along ax)
      vec2 loc = vec2(dn.x * ax.x + dn.y * ax.y, -dn.x * ax.y + dn.y * ax.x); float az = floor(atan(loc.x, loc.y) / 6.2831853 * ${AZ}.0 + 0.5); az = mod(az + ${AZ}.0, ${AZ}.0);
      vec3 rt = vec3(dn.y, 0.0, -dn.x), up = mix(vec3(0.0, 1.0, 0.0), normalize(vec3(-dn.x * sin(${HIGH}), cos(${HIGH}), -dn.y * sin(${HIGH}))), hi);
      float vh = mix(${shot.V.toFixed(4)}, ${shot.VH.toFixed(4)}, hi);
      vec3 wp = C0 + vec3(0.0, sh0 * ${shot.MID.toFixed(4)}, 0.0) + rt * position.x * 2.0 * ${shot.HALF.toFixed(4)} * sw + up * position.y * 2.0 * vh * sh0; vQ = vec2((az + 0.004 + 0.992 * uv.x) / ${AZ}.0, (aRow * 2.0 + hi + 0.004 + 0.992 * uv.y) / ${shot.rows}.0); vRot = vec4(ax, 0.0, 0.0);
      vec4 mvPosition = viewMatrix * vec4(wp, 1.0); gl_Position = projectionMatrix * mvPosition; transformed = wp;`).replace('#include <worldpos_vertex>', 'vec4 worldPosition = vec4(transformed, 1.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uTC, uTN; uniform vec3 uLeafLit; varying vec2 vQ; varying vec4 vRot;')
      .replace('#include <map_fragment>', `vec4 tc = texture2D(uTC, vQ, -0.6); vec2 tx = fwidth(vQ) * vec2(${AZ * SIZE}.0, ${shot.rows * SIZE}.0); float lod = max(0.0, log2(max(tx.x, tx.y))); if (tc.a * (1.0 + lod * 0.32) < 0.42) discard; diffuseColor.rgb *= tc.rgb * tc.rgb;`)
      .replace('#include <normal_fragment_begin>', 'vec3 tn = texture2D(uTN, vQ).xyz * 2.0 - 1.0; tn = vec3(tn.x * vRot.x - tn.z * vRot.y, tn.y, tn.x * vRot.y + tn.z * vRot.x); vec3 normal = normalize((viewMatrix * vec4(normalize(tn), 0.0)).xyz); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= vec3(0.25, 0.35, 0.13); reflectedLight.indirectDiffuse += diffuseColor.rgb * uLeafLit * 1.5;');
  };
  m.customProgramCacheKey = () => 'bsp-far-tree' + shot.rows + '-' + shot.stretch.toFixed(3) + shot.HALF.toFixed(3); return m;
}
export const card = (row) => { const g = new PlaneGeometry(1, 1), n = g.attributes.position.count; g.setAttribute('aRow', new BufferAttribute(new Float32Array(n).fill(row), 1)); return g; };
export function build() { const g = photograph([willowGeo(3)], 0.6); let q; do q = g.next(); while (!q.done); done(); const m = new InstancedMesh(card(0), farMat(q.value, LEAFLIT), 1); m.setMatrixAt(0, new Matrix4().makeScale(3, 5, 3)); m.setColorAt(0, new Color(0.25, 0.3, 0.175)); m.frustumCulled = false; return m; }
