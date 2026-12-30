// What both sides of the comparison at /rust/ share: the spots, the light's box, the ground behind the open door (rust/src/parts/light.rs holds the same numbers).
export const BOX = [[-30, -1, -46], [17, 14, 8]];                    // what stands in the shadow picture: the same box as on the live page, so the same fineness
export const CLEAR = [0xaeb4b0, 0x05070d];                           // by day and by night
const from = (a, b) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); return d.map((v) => v / l); };
export const SPOTS = {
  open: { eye: [-8.6, 1.55, 4.6], dir: from([-8.6, 1.55, 4.6], [-1, 2, -6]), fov: 62 },
  phone: { eye: [-9.5, 1.5, 1.5], dir: from([-9.5, 1.5, 1.5], [-5.2, 1.95, -4]), fov: 74 },
  window: { eye: [2.6, 1.6, -2.6], dir: from([2.6, 1.6, -2.6], [4.1, 2.1, -6.8]), fov: 62 },
  capital: { eye: [-3.4, 1.7, -0.4], dir: from([-3.4, 1.7, -0.4], [-2.05, 2.6, -2.05]), fov: 62 },
  vault: { eye: [0, 1.6, 0], dir: from([0, 1.6, 0], [1.4, 4.6, 0.6]), fov: 62 },
  qibla: { eye: [6.5, 1.6, 0.6], dir: from([6.5, 1.6, 0.6], [14.3, 2.2, 0]), fov: 62 },
  rugs: { eye: [-6, 1.6, -3.6], dir: from([-6, 1.6, -3.6], [-3.6, 0, -4.4]), fov: 62 },
  lamp: { eye: [-6.2, 1.7, -2.6], dir: from([-6.2, 1.7, -2.6], [-8.2, 2.7, -4.06]), fov: 62 },
};
// a phone or tablet: a finger and no mouse (as src/fit.js says it, without three.js)
export const isPhone = () => matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
