// Changing three.js's shader text, safely: `text.replace(a, b)` that finds nothing says nothing, and a step of one's own is then dead without a word (a paving's whole wear was, for days).
//   import { swap } from '../lib/shader.js';
//   m.onBeforeCompile = (sh) => { swap(sh, 'fragment', '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor *= 0.8;'); };
// swap(sh, 'fragment' | 'vertex', a, b): a (text or pattern) becomes b; throws, naming what it did not find. A material that wraps another's hook runs that one first: what the other has
// replaced is no longer there. The shrine materials (marble, gold, glaze, mirror) replace <roughnessmap_fragment>, most also <map_fragment> and <normal_fragment_maps>: hang a step on <lights_physical_fragment> there,
// before which `diffuseColor`, `roughnessFactor`, `metalnessFactor` and `normal` stand ready.
export function swap(sh, part, a, b) {
  const k = `${part}Shader`, s = sh[k]; if (typeof s !== 'string') throw new Error(`swap: no ${k}`);
  if (typeof a === 'string' ? !s.includes(a) : s.search(a) < 0) throw new Error(`swap: ${String(a).slice(0, 90)} is not in this ${part} shader${sh.shaderType ? ` (${sh.shaderType})` : ''}: another step has replaced it?`);
  sh[k] = s.replace(a, typeof b === 'string' ? () => b : b); return sh;      // (a function: a $ in shader text is a $)
}
