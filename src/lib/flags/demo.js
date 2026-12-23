// Test bench for flags and cloth: node tools/flags-demo.mjs. Options in the address:
//   view=one | ten | hundred | <a part file's name in KINDS>; design=iran; w=2.1; wind=5 (m/s); from=250 (degrees the wind comes from); wet=0..1; night=1; d=8 (metres
//   to the flag); a=20 (degrees round it); y=eye height; look=y of what is looked at; far=1 (loops only); t=12 (stops at that second); still=1; fov
// window.__bench: { run(seconds, fps), frame(), cpu, stats }
import { AmbientLight, BackSide, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, WebGLRenderer } from 'three';
import { flagpole } from '../flags.js';
import { partHooks } from '../part.js';
import * as banner from './banner.js'; import * as bunting from './bunting.js'; import * as drape from './drape.js'; import * as dome from './dome.js'; import * as carried from './carried.js'; import * as karbala from './karbala.js'; import * as finials from './finials.js'; import * as pole from './pole.js'; import * as plain from './plain.js';
import * as achaemenid from './achaemenid.js'; import * as sasanian from './sasanian.js'; import * as safavid from './safavid.js'; import * as afsharid from './afsharid.js'; import * as qajar from './qajar.js'; import * as mourning from './mourning.js';
const PARTS = { banner, bunting, drape, dome, carried, karbala, finials, pole, plain, achaemenid, sasanian, safavid, afsharid, qajar, mourning };
const KINDS = Object.fromEntries(Object.entries(PARTS).map(([k, m]) => [k, async (ctx) => { const G = await m.build(ctx), H = partHooks(G), O = new Group(); O.add(G); O.userData = { eye: m.meta.size.h * 0.55, update: H.update }; return O; }]));
export const add = (o) => Object.assign(KINDS, o);
export async function start() {
  const q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) ? +q.get(k) : d), night = num('night', 0), wind = num('wind', 5), view = q.get('view') || 'one', from = num('from', 270) * Math.PI / 180;
  const R = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(num('dpr', Math.min(devicePixelRatio, 2))); R.setSize(innerWidth, innerHeight, false); R.toneMapping = NeutralToneMapping; R.outputColorSpace = SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap; document.body.append(R.domElement); R.domElement.className = 'scene3d';
  const S = new Scene(), sunA = num('sun', 140) * Math.PI / 180, C = new PerspectiveCamera(num('fov', 40), innerWidth / innerHeight, 0.05, 900);
  S.add(new Mesh(new SphereGeometry(600, 24, 12), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { a: { value: new Color(night ? '#0a1222' : '#4f86c6') }, b: { value: new Color(night ? '#1a2740' : '#c9dcea') } }, vertexShader: 'varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 a, b; varying float y; void main(){ gl_FragColor = vec4(mix(b, a, pow(clamp(y, 0.0, 1.0), 0.55)), 1.0);\n#include <colorspace_fragment>\n}' })));
  const g = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: 0xa79a84, roughness: 1 })); g.receiveShadow = true; S.add(g);
  S.add(new HemisphereLight(night ? 0x2a3a5c : 0xbdd4ee, night ? 0x1a1610 : 0x9a8c74, night ? 0.6 : 1.5), new AmbientLight(0xffffff, night ? 0.05 : 0.15)); const L = new DirectionalLight(night ? 0xffd9a0 : 0xfff1dc, night ? 1.3 : 3.4); L.position.set(Math.sin(sunA) * 22, night ? 6 : 26, Math.cos(sunA) * 22); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); const E = view === 'hundred' ? 60 : 14; Object.assign(L.shadow.camera, { left: -E, right: E, top: E, bottom: -E, near: 1, far: 120 }); L.shadow.bias = -0.0005; L.shadow.normalBias = 0.02; S.add(L);
  S.userData.weather = { levels: { wind: 0.08 + Math.max(0, wind - 4) / 17.5 - (wind < 4 ? 0.08 * (1 - Math.sqrt(wind / 4) * 0.8) : 0), fog: 0, wetness: num('wet', 0) }, blows: { x: -Math.sin(from), z: Math.cos(from) } };
  const ctx = { scene: S, camera: C, renderer: R, STILL: !!num('still', 0) }, d = num('d', 8), a = num('a', 20) * Math.PI / 180, w = num('w', 2.1), h = num('h', 6), design = q.get('design') || 'iran', near = q.get('far') ? 0 : undefined, o = { design, w, wind, near, pole: { h, finial: q.get('finial') || 'ball' } };
  let F, ty = h - 0.75, tx = w * 0.45;
  if (view === 'one') F = flagpole(ctx, o); else if (view === 'ten') { F = flagpole(ctx, { ...o, near: near ?? 10, at: Array.from({ length: 10 }, (_, i) => [(i % 5) * 2.6 - 5.2, 0, -Math.floor(i / 5) * 3]) }); tx = 1; }
  else if (view === 'hundred') { F = flagpole(ctx, { ...o, at: Array.from({ length: 100 }, (_, i) => [(i % 10) * 6 - 27, 0, -Math.floor(i / 10) * 6]) }); tx = 0; } else { F = await KINDS[view](ctx, { q, num, wind, w, design, near }); ty = F.userData.eye ?? 2; tx = 0; }
  if (night) F.userData.applyColors?.(null, 1); S.add(F); ty = num('look', ty); tx = num('x', tx); C.position.set(tx + Math.sin(a) * d, num('y', 1.65), Math.cos(a) * d); C.lookAt(tx, ty, 0);
  let t = 0, cpu = 0, n = 0; const frame = (dt = 1 / 60, draw = true) => { t += dt; const t0 = performance.now(); F.userData.update?.(t, dt, C); cpu += performance.now() - t0; n++; if (draw) R.render(S, C); return t; };
  const B = window.__bench = { R, S, C, F, frame, run(s, fps = 60) { for (let i = 0; i < s * fps; i++) frame(1 / fps, i % 6 === 0 || i > s * fps - 3); return t; }, get cpu() { const r = cpu / n; cpu = n = 0; return r; }, get t() { return t; } };
  const stop = num('t', 0); if (stop) B.run(stop); else { let was = performance.now(); const loop = (now) => { frame(Math.min(0.1, (now - was) / 1000)); was = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  window.__ready = true;
}
start();
