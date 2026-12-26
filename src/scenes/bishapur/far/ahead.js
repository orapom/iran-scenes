// The far levels' slow work begun while the scene is still being built (../side.js, opening()): what the workers give waits at each shape until ./index.js takes it, so that the first picture
// is drawn with levels, and shapes that are replaced by lighter ones never go to the graphics card.
import { join, leave } from './jobs.js';
import { prepareMesh } from './mesh-cells.js';
import { prepareShape } from './set-cells.js';
import { fit, HEAVY, PER, weight } from './fit.js';

// -> { add(object or objects), done(): a promise, kept when all is there or after `ms` }
export function levelsAhead(soft = 1) {
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('far') === '0') return { add() {}, async done() {} };
  const seen = new Set(), all = []; join();
  return {
    add(...objects) {
      const sum = new Map(), softOf = new Map(); for (const o of objects) o?.traverse?.((m) => { const g = m.geometry; if (!m.isMesh || seen.has(g) || !fit(m)) return; if (m.isInstancedMesh) { if (m.userData.soft) softOf.set(g, m.userData.soft); sum.set(g, (sum.get(g) || 0) + weight(m)); return; } if (weight(m) >= HEAVY) { seen.add(g); all.push(prepareMesh(g, PER)); } });
      for (const [g, w] of sum) if (w >= HEAVY) { seen.add(g); all.push(prepareShape(g, softOf.get(g) || soft)); }
    },
    async done(ms = 4000) { await Promise.race([Promise.all(all), new Promise((f) => setTimeout(f, ms))]).catch(() => {}); setTimeout(leave, 20000); },   // (the workers stay for the view that is mounted next)
  };
}
