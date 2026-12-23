// The few oil lamps of the night, seen: a soft glow round each flame (their light on walls and ground is in materials.js, LAMPS). At the
// great tomb's door, in the town gate, at the cemetery gate: a GUESS, for no picture of a night exists; the texts name lamps and chandeliers
// inside the tomb and the mosque. The minarets stay dark: no account read says otherwise.
import { Group, Sprite, SpriteMaterial, AdditiveBlending } from 'three';
import { LAMPS } from './materials.js';
import { glowTexture } from '../../../tex.js';
export const meta = {
  id: 'baqi/old-lamps', name: { fa: 'چراغ‌های روغنی', en: 'Oil lamps' }, kind: 'prop', place: 'baqi', made: 'code', size: { w: 70, d: 47, h: 5 },
  sources: ['src/scenes/baqi/PLAN.md#34-its-inside', 'src/scenes/medina/PLAN-1910.md'], budget: { tris: 6 },
};
export function build() {
  const G = new Group(), M = new SpriteMaterial({ map: glowTexture(), color: 0xff9a45, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false, opacity: 0 });
  LAMPS.forEach(([x, y, z, k]) => { const s = new Sprite(M); s.position.set(x, y, z); s.scale.setScalar(0.3 + 0.1 * k); G.add(s); }); G.visible = false;
  G.userData.applyColors = (col, night) => { M.opacity = 0.75 * night; G.visible = night > 0.02; }; return G;
}
