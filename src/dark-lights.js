// Lamps that are dark cost nothing: three.js works out the whole gloss of every lamp for every pixel, also of those switched off by day and of those
// too far to reach the point. Here the light's colour at the point is asked first; black adds nothing, so the picture stays the same. Imported by the
// engine before any shader is made: every scene has it, shaders that take three's own light text (ShaderChunk.lights_fragment_begin) too.
// (The side turned away from the sun is not left out here: leaves have light laws of their own that let it through.)
import { ShaderChunk } from 'three';

const CALL = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', LIT = `if ( directLight.color.r + directLight.color.g + directLight.color.b > 0.0 ) ${CALL}`;
if (!ShaderChunk.lights_fragment_begin.includes(LIT)) ShaderChunk.lights_fragment_begin = ShaderChunk.lights_fragment_begin.replaceAll(CALL, LIT);
