// What tools/carry must be told of the Nasir al-Mulk Mosque: its eye, the ground to ask over, its people. The scene hides the court only in its set view, in scene.onBeforeRender; the player goes by the net instead.
import def from '../../../src/scenes/nasir-al-mulk.js';
import { windowTextures } from '../../../src/scenes/nasir-al-mulk/tex/window.js';
import { Matrix4, Vector3 } from 'three';
import { HALL, colX } from '../../../src/scenes/nasir-al-mulk/layout.js';
const COLS = colX.flatMap((x, i) => [[x, -HALL.ROWS, i % 2 === 1], [x, HALL.ROWS, i % 2 === 0]]);   // (as columns.js sets them)
export const VIEW = { pos: [-8.6, 1.55, 4.6], look: [-1, 2, -6], fov: 62 };
const net = (y, step) => ({ y, step, x0: -48, x1: 24, z0: -58, z1: 18 });
// the windows' colours, small: what falls on the floor and lights the walls is worked out of them for every place of the sun (light.js bounceMap)
const glass = () => { const c = windowTextures().light.image, W = 7 * 61, H = 86, k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const x = k.getContext('2d'); x.drawImage(c, 0, 0); const px = x.getImageData(0, 0, c.width, c.height).data, own = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = Math.floor(i * c.width / W), b = Math.floor((i + 1) * c.width / W), d = Math.floor(j * c.height / H), e = Math.floor((j + 1) * c.height / H), s = [0, 0, 0]; let n = 0; for (let y = d; y < e; y++) for (let q = a; q < b; q++) { n++; for (let m = 0; m < 3; m++) s[m] += (px[(y * c.width + q) * 4 + m] / 255) ** 2.2; } own.push(...s.map((v) => Math.round((v / n) ** (1 / 2.2) * 255))); } return { own: [W, H, own] }; };
export const about = {
  id: 'nasir-al-mulk', def, soon: false,   // (its sheets drawn on the page, where the recorder sees them)
  crowd: (i) => ({ near: 7, far: 26, dot: 60, ...(i < 2 ? { move: false } : { area: [-14.5, 11, -14.7, -9.4] }) }),
  // the columns: each shape stands at its own distances (columns.js lod); all are set up here, the player chooses (rust/place/src/rules.rs, stones)
  rule: (o) => ({ beams: 10, 'orosi-glare': 10, 'column-shaft': 1, 'column-shaft-mirrored': 1, 'column-capital': 1, 'column-shaft-far': 2, 'column-shaft-mirrored-far': 2, 'column-capital-far': 2, 'column-impost': 3, 'column-relief': 4, 'column-relief-far': 5 })[o.name] || 0,
  raw: (o) => o.name === 'beams',   // its corners stay in their order: they are set anew as the sun goes on (rules.rs)
  of: (place, scene) => { let cols; scene.traverse((o) => { if (o.name === 'column-impost') cols = o.parent; }); 
    const im = cols.children.filter((o) => o.isInstancedMesh), M = new Matrix4(), at = (list, o) => { list.forEach(([x, z], i) => o.setMatrixAt(i, M.makeTranslation(x, 0, z))); o.count = list.length; o.visible = true; o.instanceMatrix.needsUpdate = true; };
    const pos = COLS; cols.userData.lod = () => { for (const o of im) at(/mirrored/.test(o.name) ? pos.filter((p) => p[2]) : /shaft/.test(o.name) ? pos.filter((p) => !p[2]) : pos, o); }; for (const n of ['prayer-hall', 'mosque', 'nasir-al-mulk/visitors']) { const o = scene.getObjectByName(n); if (o) o.userData.carry = true; }
    // (from inside its set view the scene takes the court out of the picture; here everything always stands)
    scene.getObjectByName('mosque').traverse((o) => { if (o.isMesh && o.material?.visible !== false && !/^lap-/.test(o.parent?.name)) { o.layers.enable(0); o.layers.disable = () => {}; } }); Object.defineProperty(scene.getObjectByName('visitors-court'), 'visible', { get: () => true, set() {} }); return { root: scene.getObjectByName('mosque'), eye: new Vector3(), view: VIEW, at: [-7.4, 1.6, 3.6], mirror() {}, extra: glass, net: [net(1.6, 24), net(40, 24)] }; },
};
