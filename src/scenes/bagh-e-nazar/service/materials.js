// What the service building is made of: stained buff render, yellow facing brick, pale stone in slanting veins, painted steel, glass one can look
// through, and the lamps' white tubes. One set for all its parts.
import { DoubleSide } from 'three';
import { matt } from '../context.js';
import { brick } from '../tex.js';

export function stuff(S) {
  if (S.service) return S.service; const M = S.service = {};
  // render: patches, damp rising from the foot, and dark runs under the spouts (commons-05); aRun is told by the vertex colour's alpha-free trick of place
  M.render = matt(S, 'svc-render', { grain: 0.13, size: 5, stain: 0.12, map: `{ float foot = smoothstep(1.0, 0.0, vWp.y + (texture2D(uNoise, vWp.xz * 0.21 + vWp.y * 0.1).r - 0.5) * 1.3); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.7, 0.63, 0.5), foot * 0.75);
      for (int i = 0; i < 4; i++) { float x0 = i == 0 ? 33.15 : i == 1 ? 34.2 : i == 2 ? 21.6 : 28.7, y0 = i < 2 ? 1.75 : 4.0; float dn = y0 - vWp.y, dx = abs(vWp.x - x0 + 0.012 * sin(vWp.y * 6.0 + x0) + 0.02 * (texture2D(uNoise, vec2(x0, vWp.y * 0.6)).r - 0.5)), wide = 0.045 + 0.012 * min(dn, 2.5) + 0.05 * (texture2D(uNoise, vec2(vWp.x * 1.6, vWp.y * 0.35)).g - 0.5), run = smoothstep(wide + 0.045, wide - 0.04, dx) * step(vWp.y, y0) * smoothstep(-0.2, 0.5, vWp.y) * step(-75.6, vWp.z) * mix(1.0, 0.3, smoothstep(0.1, i < 2 ? 1.7 : 3.4, dn)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.09, 0.08, 0.07), run * (0.10 + 0.62 * texture2D(uNoise, vec2(vWp.x * 2.6, vWp.y * 0.55 + x0)).g)); } diffuseColor.rgb *= vec3(1.04, 0.985, 0.885); }` });
  const b = brick('rgba(150,120,72,.32)', 226, 26); M.brick = matt(S, 'svc-brick', { grain: 0.1, size: 4, stain: 0.05, map: '{ float foot = smoothstep(0.75, 0.1, vWp.y + (texture2D(uNoise, vWp.xz * 0.4).r - 0.5) * 0.9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.335, 0.2), foot * 0.7); }' }, { map: b });
  M.stone = matt(S, 'svc-stone', { grain: 0.1, size: 1.6, stain: 0.08, map: '{ vec3 fn = abs(cross(dFdx(vWp), dFdy(vWp))); vec2 q = fn.x > fn.z ? vWp.zy : vWp.xy; if (fn.y > max(fn.x, fn.z)) q = vWp.xz; float v = texture2D(uNoise, vec2(q.x * 0.35 + q.y * 0.3, (q.y - q.x * 0.8) * 2.6)).g; diffuseColor.rgb *= 0.9 + 0.24 * v; }' });
  M.trim = matt(S, 'svc-trim', { grain: 0.14, size: 1.8, stain: 0.12 }); M.paint = matt(S, 'svc-paint', { grain: 0.1, size: 0.5 });
  M.roof = matt(S, 'svc-roof', { grain: 0.22, size: 6 });
  M.pane = matt(S, 'svc-pane', { grain: 0.05, size: 3, lamp: 0.4, map: `{ vec3 e = normalize(cameraPosition - vWp); float n = abs(e.z), f = 0.08 + 0.8 * pow(1.0 - n, 3.0); diffuseColor.rgb = mix(vec3(0.045, 0.055, 0.055), uSky * 0.45 + 0.05, clamp(f * (0.6 + 0.7 * texture2D(uNoise, (vWp.xy + e.xy * 2.0) * 0.12).r), 0.0, 1.0) * (1.0 - 0.9 * uNight)); diffuseColor.a = mix(0.42, 0.95, f); }` }, { transparent: true, depthWrite: false, side: DoubleSide });
  M.blind = matt(S, 'svc-blind', { grain: 0.12, size: 1.5, lamp: 0.2 });
  M.glow = matt(S, 'svc-glow', { grain: 0, lamp: 0, map: 'diffuseColor.rgb *= 1.0 - 0.6 * uNight;' }); const g = M.glow.onBeforeCompile; M.glow.onBeforeCompile = (s, r) => { g(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += vec3(1.0, 0.97, 0.88) * (0.35 + 1.0 * uLamp);\n#include <opaque_fragment>'); };
  // indoors: the sun does not reach, the walls take a little of each other's light; at night the ceiling lamps
  M.room = matt(S, 'svc-room', { grain: 0.07, size: 2.4, lamp: 0, map: 'float room = 0.55 + 0.45 * smoothstep(-80.4, -75.6, vWp.z);' }); const q = M.room.onBeforeCompile; M.room.onBeforeCompile = (s, r) => { q(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = outgoingLight * room + diffuseColor.rgb * vec3(1.0, 0.95, 0.84) * (0.34 * (1.0 - uNight) + 0.62 * uLamp);\n#include <opaque_fragment>'); };
  return M;
}
