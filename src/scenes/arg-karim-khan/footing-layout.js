// Scene X/Z metres. The outline follows the exposed stone footing in the overhead and street photographs.
export const FOOTING_CENTER = [-45.2, 60.8];
const START = -81 * Math.PI / 180;
const END = 81 * Math.PI / 180;
const INNER = 5.88;
export const FOOTING_FLOOR = -.83;

function arc(radius, from = 0, to = 1, segments = 42) {
  return Array.from({ length: segments + 1 }, (_, index) => {
    const t = from + (to - from) * index / segments;
    const angle = START + t * (END - START);
    const r = radius(t);
    return [FOOTING_CENTER[0] - r * Math.cos(angle), FOOTING_CENTER[1] + r * Math.sin(angle)];
  });
}

const inner = () => INNER;
const rim = t => 6.13 + 1.76 * Math.sin(Math.PI * t) ** .73;
function strip(innerRadius, outerRadius, from, to, segments) {
  return [...arc(outerRadius, from, to, segments), ...arc(innerRadius, from, to, segments).reverse()];
}

export const cutout = strip(inner, rim);
export const retaining = strip(t => rim(t) - .045, t => rim(t) + .125);
export const coping = strip(t => rim(t) - .085, t => rim(t) + .125);
export const steps = Array.from({length: 4}, (_, index) => ({
  outline: strip(inner, t => rim(t) - .022, index * .03, (index + 1) * .03 + .001, 4),
  top: FOOTING_FLOOR * (index + 1) / 5,
}));
