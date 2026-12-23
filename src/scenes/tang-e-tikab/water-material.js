// The water here: 'still' (pools, with the sky in it and small rings) and 'run' (thin water down a channel, along v).
import { MeshLambertMaterial, Color } from 'three';
import { patch, shared } from './light.js';

export const meta = {
  id: 'tang-e-tikab/water-material', name: { fa: 'آب حوض و جوی', en: 'Pool and channel water' }, kind: 'material', place: 'tang-e-tikab', made: 'code',
  sources: ['places/tang-e-tikab/NOTES.md#built-things'],
};
const SKY = { value: new Color(0.5, 0.6, 0.7) }, SKY2 = { value: new Color(0.3, 0.42, 0.62) };
export function water(ctx, kind = 'still') {
  shared(ctx); const run = kind === 'run';
  const m = patch(new MeshLambertMaterial({ color: run ? 0x6f6a58 : 0x35473c, transparent: true, depthWrite: false, opacity: run ? 0.55 : 0.93 }), {
    key: 'water-' + kind, uniforms: { uSkyLo: SKY, uSkyHi: SKY2 }, vHead: 'varying vec2 vU;', vert: 'vU = uv;', head: 'uniform sampler2D uTile; uniform vec3 uSkyLo, uSkyHi, uSunDir, uSunCol; varying vec2 vU;',
    normal: run ? '{ vec2 a = texture2D(uTile, vU * vec2(0.7, 0.22) + vec2(0.0, uTime * 0.32)).rg - 0.5, b = texture2D(uTile, vU * vec2(1.3, 0.5) + vec2(0.3, uTime * 0.5)).rg - 0.5; wn = normalize(vec3((a + b).x * 1.2, 1.0, (a + b).y * 1.2)); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }'
      : '{ vec2 P = vWP.xz, g = vec2(0.0); float q = texture2D(uTile, P * 0.043 + uTime * 0.004).a * 6.0; g += vec2(0.91, 0.42) * cos(dot(P, vec2(1.9, 0.9)) + uTime * 1.1 + q); g += vec2(-0.55, 0.84) * cos(dot(P, vec2(-1.8, 2.7)) + uTime * 1.5 + 1.6 * q); g += 0.8 * vec2(0.3, -0.95) * cos(dot(P, vec2(1.5, -4.8)) + uTime * 2.0 - q); g += 0.6 * vec2(0.98, -0.2) * cos(dot(P, vec2(8.1, -1.6)) + uTime * 2.7 + 2.3 * q); wn = normalize(vec3(g.x * 0.022, 1.0, g.y * 0.022)); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }',
    light: '{ vec3 V = normalize(cameraPosition - vWP), R = reflect(-V, wn); float f = 0.03 + 0.97 * pow(1.0 - max(dot(V, wn), 0.0), 5.0); vec3 sk = mix(uSkyLo, uSkyHi, smoothstep(0.0, 0.6, R.y)) * mix(0.35, 1.0, smoothstep(0.1, 0.5, R.y)); totalEmissiveRadiance += sk * f * 0.95 + uSunCol * pow(max(dot(R, uSunDir), 0.0), 340.0) * 5.0; diffuseColor.a = max(diffuseColor.a, f); }',
  });
  return m;
}
export const setSky = (col) => { SKY.value.copy(col.sky3); SKY2.value.copy(col.sky1); };
export const build = (ctx) => water(ctx, 'still');
