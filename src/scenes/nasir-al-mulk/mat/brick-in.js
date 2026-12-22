// Buff brick, inside rooms (Nasir al-Mulk): the same brick in rooms and passages (less sky light)
import { triMat } from './tri.js';
import { brickTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-brick-in', name: { fa: 'آجر نخودی، درون', en: 'Buff brick, inside rooms' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r24 r30 r32'], budget: { textures: '1 canvas 1024' },
};
// close to, each brick its own tone, a shaded lower edge and a rough face; bricks 19 x 4.8 cm (r24, r32)
const BRICK = `{ vec2 p = (w.x > w.z ? vec2(tw, vWp.y) : vWp.xy) / 1.9, b = vec2(p.x * 10.0, p.y * 40.0); if (w.y < 0.5) { float row = floor(b.y); b.x -= 0.5 * mod(row + 1.0, 2.0); vec2 id = floor(b), f = fract(b), fw = fwidth(b);
  float h = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453), fade = 1.0 - smoothstep(0.25, 0.8, fw.y); c *= mix(1.0, 0.95 + 0.09 * h, fade); c *= mix(vec3(1.0), vec3(1.01, 0.99, 0.965), h * fade);
  c *= 1.0 - 0.14 * fade * smoothstep(0.30, 0.08, f.y); vec2 g2 = floor(vWp.y * 260.0 + vec2(p.x * 480.0, 0.0)); c *= 1.0 + 0.09 * fade * (fract(sin(dot(g2 + id, vec2(12.9, 78.2))) * 43758.5) - 0.5); } }`;
let one = null;
export function build(ctx = {}) { return one ||= triMat(brickTexture(), 1.9, { key: 'brickinw', wall: true, sy: 1.9, roughness: 0.92, sky: 0.62, tint: BRICK }); }
