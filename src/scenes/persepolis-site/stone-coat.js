// The whitish coat on the carved stone as built: a thin layer brushed on by hand over the dark grey stone, under the paint. Found (From Palace to Town, vol. 1, 2017, pp. 105-117: M): with gypsum on what Darius and the young Xerxes built (the audience relief, the
// Tachara's jambs and western stair, the Apadana's stairs), with bone white (fluorapatite) and lime from Xerxes on (the harem's main wing, the Gate's eastern porch, the capital of the Unfinished Gate). "To give a lighter colour to the dark grey surface of the stone",
// or as a ground for paint: O. By analogy (A) on the frames, columns and carvings of the Hadish, the Tripylon, the Hundred Columns and the great hall on the plain. Not on the terrace's wall, on steps or paving: nothing tells of it there.
// How dense it was is ours: uneven, brushed mostly upright, the stone showing through. GLSL for the stones' own shaders: `c` the colour so far (div: what it is multiplied by afterwards), N(p, s): the shader's noise, p in metres on the face.
export const COAT_GLSL = (N, p, div = 'vec3(1.0)', k = 0.62, fine = null) => `{ vec2 q9 = ${p}; vec4 w1 = ${N('q9 * vec2(0.9, 0.35)', '0.9')}, w2 = ${N('q9 * vec2(3.1, 1.1) + 0.4', '3.1')}, w3 = ${N('q9 * vec2(17.0, 1.9) + 0.7', '17.0')};
        coatK = clamp(${k.toFixed(2)} + ${fine ? `(w1.r - 0.5) * 0.12 + (w2.g - 0.5) * 0.1 + (${fine})` : '(w1.r - 0.5) * 0.55 + (w2.g - 0.5) * 0.4 + (w3.b - 0.5) * 0.3'}, 0.12, 0.88); c = mix(c, vec3(0.60, 0.565, 0.505) / max(${div}, vec3(0.05)), coatK); }`;
export const meta = {
  id: 'persepolis-site/stone-coat', name: { fa: 'اندود نازک سفید بر سنگ', en: 'The thin whitish coat on the stone' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#white-grey-or-green'],
};
export async function build() { const { taStone } = await import('./tachara-stone.js'); return taStone({ fresh: true, coat: true }); }
