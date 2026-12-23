// Where the spring grass stands on the plain: dense drifts five to twenty metres long with bare soil between them (photos r50, w36), and
// nearly none on the south, where the classic photographs are taken from (r27, r25). The same sum of waves is worked out here, for the
// blades that stand, and in the ground's shader (GRASS), for the green under them, so that both lie in the same place.
export const meta = {
  id: 'chogha-zanbil/grass', name: { fa: 'علف بهاری دشت', en: 'Spring grass of the plain' }, kind: 'plant', place: 'chogha-zanbil', made: 'code',
  size: { w: 0.3, d: 0.3, h: 0.3 }, sources: ['NOTES.md#plants'], budget: { tris: 120000 },
};
const { sin, exp } = Math;
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function meadow(x, z) {
  const u = x + 9 * sin(z * 0.071 + 1.3) + 5 * sin(x * 0.053 + z * 0.117), v = z + 8 * sin(x * 0.063 + 2.1) + 4 * sin(x * 0.131 - z * 0.049);
  const f = sin(u * 0.047 + 0.6) * sin(v * 0.061 + 1.1) + 0.5 * sin(u * 0.113 + 2.2) * sin(v * 0.139 + 0.4) + 0.09 * sin(u * 0.29) * sin(v * 0.33 + 1.7);
  const m = sin(x * 0.0171 + z * 0.0093 + 0.5) * sin(z * 0.0147 - x * 0.0071 + 2) + 0.6 * sin(x * 0.0313 - z * 0.0207) * sin(z * 0.0263 + x * 0.0119 + 1);   // (whole stretches with more of it, and with none)
  const bare = 0.5 * sm(-60, 60, x + z) * sm(330, 230, Math.hypot(x, z));   // (the ground south and east of the ziggurat is bare: r27, r41, f70)
  return f * 0.85 + m * 0.42 - 0.04 - bare - 0.6 * exp(-((x - 118) ** 2 + (z - 122) ** 2) / 2600);
}
export const GRASS = `float meadow(vec2 p) {
  float u = p.x + 9.0 * sin(p.y * 0.071 + 1.3) + 5.0 * sin(p.x * 0.053 + p.y * 0.117), v = p.y + 8.0 * sin(p.x * 0.063 + 2.1) + 4.0 * sin(p.x * 0.131 - p.y * 0.049);
  float f = sin(u * 0.047 + 0.6) * sin(v * 0.061 + 1.1) + 0.5 * sin(u * 0.113 + 2.2) * sin(v * 0.139 + 0.4) + 0.09 * sin(u * 0.29) * sin(v * 0.33 + 1.7);
  vec2 d = p - vec2(118.0, 122.0);
  float m = sin(p.x * 0.0171 + p.y * 0.0093 + 0.5) * sin(p.y * 0.0147 - p.x * 0.0071 + 2.0) + 0.6 * sin(p.x * 0.0313 - p.y * 0.0207) * sin(p.y * 0.0263 + p.x * 0.0119 + 1.0);
  return f * 0.85 + m * 0.42 - 0.04 - 0.5 * smoothstep(-60.0, 60.0, p.x + p.y) * (1.0 - smoothstep(230.0, 330.0, length(p))) - 0.6 * exp(-dot(d, d) / 2600.0); }`;
