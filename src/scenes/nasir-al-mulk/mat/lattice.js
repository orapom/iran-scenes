// The wooden lattice windows of the upper rooms (Nasir al-Mulk; p02's elevation, r21): a grid of small panes in a brown
// frame, dark glass behind; by night faintly lit.
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { canvas, tex } from '../tex/canvas.js';

export const meta = {
  id: 'nasir-al-mulk/mat-lattice', name: { fa: 'پنجرهٔ مشبک چوبی', en: 'Wooden lattice window' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r21 p02'], budget: { textures: '1 canvas 256' },
};
let one = null;
export function build() {
  if (one) return one;
  const S = 256, [c, g] = canvas(S, S); g.fillStyle = '#7a4a28'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i * 5 + j * 3) % 7 < 2 ? '#2a4a5c' : '#17191c'; g.fillRect(i * S / 6 + 5, j * S / 6 + 5, S / 6 - 10, S / 6 - 10); }
  g.strokeStyle = '#5b341a'; g.lineWidth = 8; g.strokeRect(0, 0, S, S);
  const t = tex(c); t.repeat.set(1, 1);
  return one = glassPatch(new MeshStandardMaterial({ map: t, roughness: 0.5 }), lightUniforms(), { key: 'lattice', out: true, map: '#include <map_fragment>\n vec3 lw = abs(normalize(vWn)); diffuseColor.rgb = diffuse * texture2D(map, vec2(lw.x > lw.z ? vWp.z : vWp.x, vWp.y) / 0.9).rgb;' });
}
