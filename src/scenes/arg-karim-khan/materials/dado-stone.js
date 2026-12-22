// Stone of the dado bands and platform edges (finish `stone` in the Sculta model).
import { MeshStandardMaterial } from 'three';
import { limewash } from './limewash.js';
import { texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/dado-stone', name: { fa: 'سنگ ازاره', en: 'Dado stone' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #28, #62: r0132, r0215'],
};

// Cream limestone, a little pink in sunlight (r0103 dado slabs about rgb 210/180/142), honed, not polished.
export function dadoStone(map = texture(limewash([246, 236, 222], .7))) {
  return new MeshStandardMaterial({ roughness: .72, map, color: 0xe2cfb8 });
}

export function build() { return dadoStone(); }
