// Lime plaster of the talar and room walls (finish `lime` in the Sculta model).
import { MeshStandardMaterial } from 'three';
import { limewash } from './limewash.js';
import { texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/lime-plaster', name: { fa: 'گچ و آهک سفید', en: 'Lime plaster' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #35, #40, #62: r0105, r0416, r0263'],
};

// White lime plaster, lightly mottled, as in the talars and rooms today (r0105, r0263): no longer the warm beige wash.
export function limePlaster(map = texture(limewash([250, 246, 236], .55))) {
  return new MeshStandardMaterial({ roughness: 1, map, color: 0xf7f3ea });
}

export function build() { return limePlaster(); }
