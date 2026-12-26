// The last step of a run (/phone/, ?numbers=1): the finished scene, standing still, with one thing left out at a time. A phone's card has no clock we could
// read; what makes the pictures come faster when it is gone is what holds them back.
//   small: a quarter of the width and height. Faster: the points and their shaders are the brake.
//   plain: one flat material for all. Faster, while small is not: long shaders, or the pictures they read.
//   script: nothing is drawn, all else goes on. As slow as before: the page's own work is the brake.
//   Neither small nor plain faster, but script is: triangles and the number of draws.
import { MeshBasicMaterial } from 'three';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// until nothing new is made or sent for 4 s (shaders, pictures, shapes); false: still busy after `most` ms
async function settled(N, most) {
  let had = '', since = performance.now(); const t0 = since;
  while (performance.now() - t0 < most) { const now = `${N.progMade}/${N.texN}/${N.bufN}`; if (now !== had) { had = now; since = performance.now(); } else if (performance.now() - since > 4000) return true; await wait(200); }
  return false;
}

export async function without(M, view, { most = 60000, each = 3000 } = {}) {
  const { renderer, scene } = view, t0 = performance.now(), calm = await settled(M.N, most), out = { calm, waited: performance.now() - t0, steps: {} };
  const step = async (name) => { await wait(1200); const a = performance.now(); await wait(each); const b = M.between(a, performance.now()); out.steps[name] = { fps: b.fps, ms: b.ms, p95: b.p95, js: b.js }; };
  await step('as it is');
  const ratio = renderer.getPixelRatio(); try { renderer.setPixelRatio(ratio / 4); await step('small'); } finally { renderer.setPixelRatio(ratio); }
  const was = scene.overrideMaterial, flat = new MeshBasicMaterial({ color: 0x888888 }); try { scene.overrideMaterial = flat; await wait(2000); await step('plain'); } finally { scene.overrideMaterial = was; flat.dispose(); }
  const own = Object.hasOwn(renderer, 'render'), draw = renderer.render; try { renderer.render = () => {}; await step('script'); } finally { if (own) renderer.render = draw; else delete renderer.render; }
  await step('as it is again'); return out;
}
