// The people of the reliefs as height fields for the second sculptor (relief-raster.js): the Persian in the court robe and fluted crown,
// the Mede in tunic, trousers and round felt cap, the men of the delegations with their dress and gifts, the ushers and nobles.
// Metres, x the way he faces, y up from the sole, 0.92 to the top of the hat. Our own construction, no outline taken off an image: the dress,
// quiver, bow and bow case are built from heads, joints and rules in relief-dress.js; arms, hands, hats and gifts are set out here in
// round measures by eye. Bodies 2.4 cm proud, the near arm 3.0, the hands 3.3.
import { carve, loop, curve, inked } from './relief-carve.js';
import { shoes, robe, robeTop, tunic, torso, belt, quiver, bowOver, gorytos } from './relief-dress.js';
export { carve, loop, curve, inked };
export const HEAD_S = 0.00088, HEAD_O = [-0.0985, 0.9175], HEAD_BOX = [-0.11, 0.69, 0.1, 0.99];

// the fist round a shaft: four fingers across it, one over the other, the thumb above, the back of the hand
export const fist = inked('skin', (C, x, y, h = 0.032, k = 1) => {
  C.mass([[x - 0.036 * k, y - 0.021 * k], [x - 0.012 * k, y - 0.03 * k], [x + 0.014 * k, y - 0.03 * k], [x + 0.016 * k, y + 0.024 * k], [x - 0.006 * k, y + 0.031 * k], [x - 0.036 * k, y + 0.02 * k]], h - 0.003, 0.014);
  for (let i = 0; i < 4; i++) C.limb([[x - 0.012 * k, y + (0.019 - i * 0.0145) * k], [x + 0.006 * k, y + (0.021 - i * 0.0145) * k], [x + 0.022 * k, y + (0.0175 - i * 0.014) * k]], [0.0075 * k, 0.0078 * k, 0.0066 * k], h + 0.0012 - i * 0.0004, { c: [0.0028, 0.005], e: 0.45, k: 0 });
  C.limb([[x - 0.03 * k, y + 0.016 * k], [x - 0.01 * k, y + 0.031 * k], [x + 0.012 * k, y + 0.032 * k]], [0.009 * k, 0.0078 * k, 0.006 * k], h + 0.0014, { c: [0.0028, 0.004], k: 0 });
});
// the open hand, palm up, what it carries standing on the fingers (cm-relief): (x, y) the wrist
export const palm = inked('skin', (C, x, y, h = 0.031, a = 0.18, k = 1) => {
  const c = Math.cos(a) * k, s = Math.sin(a) * k, p = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  C.mass([p(-0.014, -0.014), p(0.02, -0.018), p(0.046, -0.013), p(0.05, 0.004), p(0.03, 0.011), p(-0.014, 0.012)], h, 0.012);
  for (let i = 0; i < 4; i++) C.limb([p(0.038, 0.003 - i * 0.0045), p(0.066, 0.002 - i * 0.0042), p(0.094 - Math.abs(i - 1.2) * 0.005, 0.009 - i * 0.004)], [0.0058, 0.0054, 0.0042], h + 0.0012 - i * 0.0011, { c: [0.0022, 0.0035], k: 0 });
  C.limb([p(0.006, 0.006), p(0.024, 0.017), p(0.036, 0.03)], [0.0085, 0.0074, 0.0056], h + 0.0014, { c: [0.0025, 0.004], k: 0 });
});
// the near arm: shoulder, elbow, wrist; sleeve 'wide' (the robe), 'plain', 'rows' (the pleated sleeves of cm-relief), 'bare'
function arm(C, sh, el, wr, kind = 'plain', h = 0.0315) {
  const was = C.ink; C.ink = kind === 'bare' ? 'skin' : 'sleeve';
  const wide = kind === 'wide', mid = [(sh[0] + el[0]) / 2 - 0.007, (sh[1] + el[1]) / 2 + 0.002], f = (t) => [el[0] + (wr[0] - el[0]) * t, el[1] + (wr[1] - el[1]) * t - 0.004 * Math.sin(t * Math.PI)];
  const q = f(0.14), e1 = [el[0] * 0.9 + mid[0] * 0.1, el[1] * 0.86 + mid[1] * 0.14];
  C.limb([sh, mid, e1, q, f(0.55), wr], wide ? [0.046, 0.049, 0.037, 0.032, 0.0245, 0.0185] : [0.04, 0.041, 0.032, 0.028, 0.0225, 0.0165], h, { c: [0.007, 0.008], e: 0.3 });
  if (kind === 'rows') { const dx = el[0] - sh[0], dy = el[1] - sh[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], n = [-u[1], u[0]], N = Math.round(L / 0.0135);
    for (let i = 0; i < N; i++) { const t = (i + 0.5) / N, c = [sh[0] + dx * t - 0.006 * Math.sin(t * 3), sh[1] + dy * t], g = 0.04 - 0.007 * t; C.fold([-1, -0.5, 0, 0.5, 1].map((s) => [c[0] + n[0] * g * s + u[0] * 0.012 * (1 - s * s), c[1] + n[1] * g * s + u[1] * 0.012 * (1 - s * s)]), 0.0115, 0.0044); } }
  { const dx = wr[0] - el[0], dy = wr[1] - el[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L * 0.021, dx / L * 0.021], c = [wr[0] - dx * 0.12, wr[1] - dy * 0.12]; if (kind !== 'bare') C.line([[c[0] + n[0], c[1] + n[1]], c, [c[0] - n[0], c[1] - n[1]]], 0.0024, -0.0022); }
  C.ink = was;
}
const farArm = inked('sleeve', (C, el, wr, h = 0.0225) => C.limb([el, wr], [0.028, 0.018], h, { e: 0.35, c: [0.005, 0.005] }));
const spear = inked('wood', (C, x, top = 0.985) => { C.limb([[x, 0.03], [x, 0.5], [x, top]], [0.0085, 0.0085, 0.0085], 0.0215, { e: 0.35, k: 0, c: [0.004, 0.005] }); C.mass([[x - 0.0125, 0.022], [x, 0.01], [x + 0.0125, 0.022], [x + 0.011, 0.036], [x - 0.011, 0.036]], 0.023, 0.01); });

const sword = inked('metal', (C) => { C.limb([[0.03, 0.475], [0.085, 0.425], [0.12, 0.38]], [0.013, 0.012, 0.01], 0.0315); C.mass([[0.108, 0.395], [0.136, 0.38], [0.124, 0.352], [0.1, 0.366]], 0.0328, 0.008); C.line([[0.03, 0.475], [0.12, 0.38]], 0.0025, -0.002); C.limb([[0.016, 0.492], [0.03, 0.51]], [0.0075, 0.0105], 0.0325); });
// the coat worn over the shoulders, its empty sleeve hanging
const coat = inked('coat', (C) => { C.mass([[-0.03, 0.712], [-0.075, 0.66], [-0.1, 0.52], [-0.118, 0.34], [-0.126, 0.2], [-0.07, 0.19], [-0.045, 0.34], [-0.03, 0.52], [-0.012, 0.66]], 0.0225, 0.022); for (let i = 0; i < 3; i++) C.fold([[-0.05 - i * 0.014, 0.62], [-0.066 - i * 0.014, 0.42], [-0.074 - i * 0.015, 0.2]], 0.012, 0.0035); C.limb([[-0.07, 0.62], [-0.112, 0.46], [-0.128, 0.3]], [0.017, 0.015, 0.012], 0.0245); });
// the ankle-long dress of the west's peoples: long slack folds sweeping from the shoulder's side round to the back (cm-relief), a fringed hem
function long(C, w = 1) {
  const p = [[-0.066, 0.7], [-0.09, 0.6], [-0.094, 0.45], [-0.098, 0.25], [-0.105, 0.052, 1], [0.105, 0.052, 1], [0.1, 0.25], [0.092, 0.43], [0.09, 0.58], [0.066, 0.67], [0.03, 0.716], [-0.02, 0.722]].map(([x, y, c]) => (c ? [x * w, y, c] : [x * w, y])), Q = loop(p);
  C.mass(p, 0.0255, 0.055, { e: 0.34 });
  for (let i = 0; i < 7; i++) C.fold([[-0.1, 0.545 - i * 0.068], [-0.05, 0.522 - i * 0.072], [0.01, 0.55 - i * 0.07], [0.055, 0.6 - i * 0.062]].map(([x, y]) => [x * w, y]).reverse(), 0.012, 0.0032, Q);
  C.fold([[0.052, 0.5], [0.056, 0.3], [0.058, 0.055]].reverse(), 0.016, 0.005, Q); C.fold([[0.072, 0.5], [0.08, 0.3], [0.084, 0.055]].reverse(), 0.012, 0.0036, Q);
  C.line([[-0.104 * w, 0.086], [0.104 * w, 0.086]], 0.0026, -0.0026, Q); for (let x = -0.098; x < 0.1; x += 0.0115) C.line([[x * w, 0.08], [x * w, 0.054]], 0.003, -0.0024, Q);
}
function cloak(C) { C.fold([[0.05, 0.69], [0.03, 0.55], [0.045, 0.42]], 0.014, 0.004); for (let i = 0; i < 4; i++) C.fold([[0.012 + i * 0.013, 0.68], [0.02 + i * 0.014, 0.6], [0.018 + i * 0.017, 0.5]], 0.009, 0.0028); }

// what the headgear is when it is not in the head itself (apadana-head.js: 'fluted', 'cap', 'band', 'none')
function hats(C, hat) {
  C.ink = hat === 'curly' ? 'hair' : 'hat';
  const H = 0.0268;
  if (hat === 'tassel') {   // the tall cap wound in bands, leaning back to a blunt tip (cm-relief)
    const p = [[-0.052, 0.846], [0.07, 0.856], [0.066, 0.888], [0.044, 0.926], [0.006, 0.955], [-0.04, 0.976], [-0.082, 0.98], [-0.1, 0.966], [-0.092, 0.942], [-0.068, 0.912], [-0.056, 0.88]]; C.mass(p, H, 0.022, { c: 0 });
    for (let i = 0; i < 4; i++) C.fold([[-0.058 - i * 0.008, 0.876 + i * 0.021], [-0.01 - i * 0.013, 0.89 + i * 0.022], [0.062 - i * 0.024, 0.884 + i * 0.021]].reverse(), 0.011, 0.0036, loop(p));
  } else if (hat === 'phryg') { const p = [[-0.06, 0.78], [-0.066, 0.83], [-0.05, 0.89], [0.0, 0.925], [0.052, 0.925], [0.082, 0.905], [0.076, 0.888], [0.058, 0.884], [0.068, 0.858], [0.03, 0.85], [-0.01, 0.846], [-0.026, 0.8]]; C.mass(p, H, 0.024); for (let i = 0; i < 3; i++) C.fold([[-0.02 + i * 0.024, 0.856], [-0.008 + i * 0.022, 0.89], [0.022 + i * 0.018, 0.918]], 0.011, 0.0028, loop(p)); }
  else if (hat === 'turban') { const p = [[-0.066, 0.85], [-0.064, 0.89], [-0.02, 0.928], [0.036, 0.926], [0.076, 0.892], [0.074, 0.858], [0.0, 0.848]]; C.mass(p, H, 0.026); for (let i = 0; i < 4; i++) C.fold([[-0.064 + i * 0.006, 0.862 + i * 0.015], [0.0, 0.868 + i * 0.016], [0.074 - i * 0.008, 0.87 + i * 0.013]], 0.01, 0.0034, loop(p)); }
  else if (hat === 'pointed') { const p = [[-0.062, 0.78], [-0.066, 0.85], [-0.046, 0.91], [-0.02, 0.986], [-0.004, 0.988], [0.03, 0.92], [0.07, 0.862], [0.03, 0.85], [-0.014, 0.846], [-0.028, 0.79]]; C.mass(p, H, 0.024); C.line([[-0.056, 0.87], [0.0, 0.874], [0.062, 0.87]], 0.003, -0.0024); }
  else if (hat === 'hood') { const p = [[-0.066, 0.71], [-0.07, 0.8], [-0.062, 0.87], [-0.02, 0.912], [0.036, 0.906], [0.07, 0.868], [0.03, 0.856], [0.004, 0.83], [0.0, 0.78], [0.02, 0.73], [0.0, 0.7]]; C.mass(p, H, 0.024); C.fold([[-0.03, 0.74], [-0.022, 0.82], [0.0, 0.87]], 0.012, 0.003, loop(p)); C.fold([[-0.056, 0.75], [-0.05, 0.83], [-0.024, 0.89]], 0.012, 0.003, loop(p)); }
  else if (hat === 'cord') {   // the guards of the long rows: a soft cap with a twisted cord wound round it (cm-03, cm-05)
    const p = [[-0.066, 0.835], [-0.066, 0.875], [-0.036, 0.918], [0.006, 0.934], [0.044, 0.918], [0.07, 0.88], [0.072, 0.848], [0.0, 0.84]]; C.mass(p, H - 0.003, 0.03); for (let i = 0; i < 9; i++) C.line([[-0.05 + i * 0.013, 0.876], [-0.036 + i * 0.01, 0.905], [-0.012 + i * 0.005, 0.93]], 0.0024, -0.0016);
    C.limb([[-0.064, 0.848], [-0.02, 0.862], [0.03, 0.866], [0.074, 0.856]], [0.0145, 0.016, 0.0155, 0.0135], H + 0.0015, { c: [0.004, 0.004] }); for (let i = 0; i < 8; i++) C.fold([[-0.062 + i * 0.0175, 0.876], [-0.052 + i * 0.0175, 0.86], [-0.052 + i * 0.0175, 0.842]], 0.011, 0.0036); }
  else if (hat === 'curly') { const p = [[-0.062, 0.8], [-0.064, 0.87], [-0.02, 0.918], [0.034, 0.912], [0.07, 0.866], [0.03, 0.852], [0.0, 0.83], [-0.02, 0.79]]; C.mass(p, H - 0.002, 0.024); C.curls(p, 0.0068, 0.0042); }
}

// the king's crown, a plain tall cylinder flaring a little, h over the brow; his beard, long and square, in courses of curls
const tallCrown = inked('crown', (C, h) => { C.mass([[-0.056, 0.842, 1], [0.072, 0.85, 1], [0.083, 0.85 + h * 0.5], [0.084, 0.85 + h, 1], [-0.076, 0.842 + h, 1], [-0.07, 0.842 + h * 0.5]], 0.0285, 0.026, { c: 0 }); C.line([[-0.06, 0.862], [0.074, 0.868]], 0.0032, -0.003); C.line([[-0.072, 0.83 + h], [0.082, 0.838 + h]], 0.003, -0.0026); });
const longBeard = inked('beard', (C) => { const p = [[-0.002, 0.752], [0.03, 0.742], [0.07, 0.742], [0.078, 0.71], [0.074, 0.605, 1], [0.012, 0.602, 1], [0.0, 0.69]]; C.mass(p, 0.0325, 0.022, { c: [0.004, 0.005] }); C.curls([[0.002, 0.748], [0.075, 0.74], [0.075, 0.7], [0.0, 0.7]], 0.0056, 0.0036); for (let i = 0; i < 5; i++) C.line([[0.016 + i * 0.012, 0.7], [0.019 + i * 0.011, 0.655], [0.017 + i * 0.0125, 0.625]], 0.0028, -0.0024); C.curls([[0.01, 0.626], [0.075, 0.626], [0.075, 0.604], [0.01, 0.604]], 0.0056, 0.0036); });
// more parts on a made figure: f draws them over it (and over its head with g)
export const add = (p, f, g, box = p.box) => { const C = carve(), D = carve(); C.ink = D.ink = 'held'; if (f) f(C); if (g) g(D); return { ...p, R: { ops: [...p.R.ops, ...C.ops], over: [...(p.R.over || []), ...D.ops] }, box }; };

// ---------------------------------------------------------------- the vessels and gifts, standing on the hand
const bowl = inked('metal', (C, x, y, h = 0.032) => { C.mass([[x - 0.052, y + 0.036], [x - 0.046, y + 0.014], [x - 0.022, y + 0.001], [x + 0.022, y + 0.001], [x + 0.046, y + 0.014], [x + 0.052, y + 0.036]], h, 0.024); C.mass([[x - 0.053, y + 0.036, 1], [x + 0.053, y + 0.036, 1], [x + 0.058, y + 0.056, 1], [x - 0.058, y + 0.056, 1]], h + 0.0008, 0.006, { c: [0.0025, 0.003] }); C.line([[x - 0.056, y + 0.051], [x + 0.056, y + 0.051]], 0.002, -0.002); });
const jar = inked('metal', (C, x, y, T = 1, h = 0.032) => {
  const Y = (v) => y + v * 0.155 * T;
  for (const d of [-1, 1]) C.limb([[x + d * 0.012, Y(0.93)], [x + d * 0.036, Y(1.0)], [x + d * 0.05, Y(0.86)], [x + d * 0.043, Y(0.68)], [x + d * 0.03, Y(0.58)]], [0.0055, 0.006, 0.0052, 0.0046, 0.0045], h - 0.002, { c: [0.003, 0.003] });
  C.mass([[x - 0.01, Y(0), 1], [x + 0.01, Y(0), 1], [x + 0.022, Y(0.12)], [x + 0.034, Y(0.34)], [x + 0.036, Y(0.5)], [x + 0.026, Y(0.62)], [x + 0.014, Y(0.7)], [x + 0.0135, Y(0.9)], [x + 0.024, Y(1), 1], [x - 0.024, Y(1), 1], [x - 0.0135, Y(0.9)], [x - 0.014, Y(0.7)], [x - 0.026, Y(0.62)], [x - 0.036, Y(0.5)], [x - 0.034, Y(0.34)], [x - 0.022, Y(0.12)]], h, 0.022);
  for (let i = -3; i <= 3; i++) C.line([[x + i * 0.0035, Y(0.06)], [x + i * 0.0088, Y(0.36)], [x + i * 0.0072, Y(0.58)]], 0.0022, -0.003); C.line([[x - 0.028, Y(0.62)], [x + 0.028, Y(0.62)]], 0.0028, 0.0018);
});
const cloth = inked('cloth', (C, x, y) => { const p = [[x - 0.045, y + 0.008], [x + 0.03, y + 0.016], [x + 0.04, y - 0.04], [x + 0.036, y - 0.115], [x + 0.01, y - 0.104], [x - 0.02, y - 0.12], [x - 0.046, y - 0.106], [x - 0.05, y - 0.05]]; C.mass(p, 0.033, 0.018); for (let i = 0; i < 4; i++) C.fold([[x - 0.034 + i * 0.018, y + 0.006], [x - 0.035 + i * 0.019, y - 0.05], [x - 0.038 + i * 0.02, y - 0.112]].reverse(), 0.012, 0.0042, loop(p)); C.line([[x - 0.046, y - 0.096], [x - 0.02, y - 0.106], [x + 0.01, y - 0.092], [x + 0.036, y - 0.102]], 0.0024, -0.002); });

const strHash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
// o: { hat, dress, hold, kandys, back, lead, shield, quiver, gorytos, v (0..5: stride, hands, build) } as apadana-figures.js has it
export function person(o) {
  const { hat = 'fluted', dress = 'robe', hold = 'none', kandys = false, back = false, lead = false, shield = false, v = 0, arms = true } = o;
  const C = carve(), dv = v % 2, w = [1, 0.96, 1.05, 0.98, 1.03, 0.94][v % 6], up = [0, 0.012, -0.01, 0.018, -0.014, 0.006][v % 6];
  const persian = dress === 'robe', guard = hold === 'spear', qv = o.quiver ?? (guard && hat === 'fluted' && persian), gt = o.gorytos ?? (guard && hat === 'cap');
  C.ink = persian || dress === 'long' ? 'robe' : 'tunic';
  const sh = [-0.022, 0.672], kind = persian ? 'wide' : kandys || hat === 'cap' ? 'plain' : dress === 'dhoti' ? 'bare' : 'rows';
  if (guard) spear(C, 0.162, o.short ? 0.94 : 0.985);
  if (qv) quiver(C);
  if (lead && arms) { farArm(C, [-0.05, 0.6], [-0.13, 0.565]); palm(C, -0.14, 0.565, 0.0225, 3.05, 0.85); }
  if (persian) { robe(C, w); shoes(C, dv); }
  else if (dress === 'long') { shoes(C, 0, false); long(C, w); }
  else if (dress === 'dhoti') { tunic(C, w * 0.94, dv, true); shoes(C, dv); }
  else { tunic(C, w, dv, dress === 'short'); shoes(C, dv); }
  if (kandys && !guard) coat(C);
  if (guard) farArm(C, [0.05, 0.6], [0.122, 0.635 + up]);
  const own = C.ink; C.ink = dress === 'dhoti' ? 'skin' : 'hair'; C.mass([[-0.052, 0.66], [0.04, 0.66], [0.046, 0.71], [0.036, 0.77], [-0.04, 0.78], [-0.05, 0.73]], 0.0225, 0.03, { c: 0, k: 0.004 }); C.ink = own;   // the neck
  if (persian) robeTop(C, w, !qv); else if (dress !== 'long') { torso(C, w, dress !== 'dhoti'); belt(C, w, !gt); } else cloak(C);
  if (dress === 'dhoti') { C.line([[0.05, 0.62], [0.03, 0.585], [0.0, 0.6]], 0.0045, -0.0024); C.line([[0.01, 0.56], [0.012, 0.47]], 0.004, -0.0018); }
  if (qv) bowOver(C);
  if (gt) gorytos(C, w); else if (!persian && dress === 'tunic' && hold !== 'yoke') sword(C);
  // the arms and what they hold; the head last (its beard lies on the chest)
  C.ink = 'held'; const A = (el, wr) => arm(C, sh, el, wr, kind);
  if (hold === 'staff') C.ink = 'wood';
  if (hold === 'staff') { C.limb([[0.158, 0.012], [0.158, 0.4], [0.158, 0.8]], [0.0065, 0.0065, 0.0065], 0.021, { k: 0, c: [0.004, 0.005] }); C.mass([[0.147, 0.79], [0.158, 0.782], [0.169, 0.79], [0.169, 0.812], [0.147, 0.812]], 0.0225, 0.01); }
  if (!arms) { /* the caller's own */ }
  else if (guard) { fist(C, 0.156, 0.64 + up, 0.0285, 0.95); const y = 0.538 + up * 1.4; A([-0.026, 0.545], [0.118, y]); fist(C, 0.156, y, 0.0335, 0.95); }
  else if (hold === 'bowl') { A([-0.004, 0.535], [0.096, 0.6 + up]); palm(C, 0.104, 0.604 + up); bowl(C, 0.17, 0.624 + up); if (v % 2) { farArm(C, [0.06, 0.5], [0.1, 0.475], 0.022); palm(C, 0.104, 0.476, 0.0235); bowl(C, 0.17, 0.496, 0.0245); } }
  else if (hold === 'jar' || hold === 'amphora') { A([-0.004, 0.535], [0.094, 0.588 + up]); palm(C, 0.102, 0.594 + up); jar(C, 0.162, 0.612 + up, hold === 'amphora' ? 1.3 : 1); }
  else if (hold === 'staff') { A([-0.02, 0.54], [0.118, 0.545]); fist(C, 0.153, 0.546, 0.0335, 0.92); }
  else if (hold === 'cloth') { A([-0.01, 0.53], [0.11, 0.56]); palm(C, 0.12, 0.562); cloth(C, 0.085, 0.578); }
  else if (hold === 'bow') { A([-0.006, 0.535], [0.12, 0.55]); C.limb([[0.13, 0.36], [0.165, 0.45], [0.16, 0.55], [0.168, 0.65], [0.135, 0.74]], [0.005, 0.009, 0.0075, 0.009, 0.005], 0.029); C.line([[0.13, 0.36], [0.135, 0.74]], 0.002, 0.0015); fist(C, 0.152, 0.552, 0.0335, 0.9); }
  else if (hold === 'tusk') { A([-0.004, 0.54], [0.09, 0.6]); C.limb([[0.05, 0.6], [0.16, 0.625], [0.25, 0.67], [0.31, 0.745]], [0.024, 0.021, 0.015, 0.004], 0.0335); fist(C, 0.12, 0.606, 0.035, 0.9); }
  else if (hold === 'cub') { A([-0.01, 0.52], [0.11, 0.55]); C.mass([[0.06, 0.58], [0.1, 0.56], [0.17, 0.57], [0.2, 0.61], [0.18, 0.65], [0.12, 0.65], [0.07, 0.62]], 0.032, 0.03); C.mass([[0.175, 0.63], [0.215, 0.625], [0.235, 0.65], [0.215, 0.685], [0.18, 0.68]], 0.0335, 0.02); C.beads([[0.184, 0.69], [0.185, 0.691]], 0.011, 0.005); C.limb([[0.15, 0.57], [0.16, 0.52]], [0.012, 0.009], 0.032); C.limb([[0.08, 0.57], [0.075, 0.51]], [0.013, 0.009], 0.032); C.line([[0.21, 0.645], [0.234, 0.643]], 0.003, -0.003); palm(C, 0.112, 0.548); }
  else if (hold === 'yoke') { A([0.02, 0.575], [0.05, 0.69]); C.limb([[-0.13, 0.725], [0.04, 0.735], [0.19, 0.725]], [0.0085, 0.0095, 0.0085], 0.0335, { k: 0 }); fist(C, 0.054, 0.722, 0.0345, 0.75); for (const x of [-0.125, 0.185]) { for (const d of [-0.03, 0, 0.03]) C.limb([[x, 0.72], [x + d, 0.55]], [0.0022, 0.0022], 0.02, { c: 0 }); C.mass([[x - 0.044, 0.55, 1], [x + 0.044, 0.55, 1], [x + 0.034, 0.47], [x, 0.456], [x - 0.034, 0.47]], 0.027, 0.024); for (let i = 0; i < 3; i++) C.fold([[x - 0.042 + i * 0.004, 0.53 - i * 0.022], [x, 0.522 - i * 0.022], [x + 0.042 - i * 0.004, 0.53 - i * 0.022]], 0.012, 0.0032); } }
  else if (hold === 'flower') { A([-0.014, 0.53], [0.088, 0.575 + up]); C.limb([[0.118, 0.56 + up], [0.124, 0.64 + up], [0.128, 0.695 + up]], [0.0032, 0.003, 0.0032], 0.026, { c: [0.003, 0.003] }); C.mass([[0.128, 0.69 + up], [0.142, 0.71 + up], [0.13, 0.735 + up], [0.117, 0.71 + up]], 0.028, 0.012); fist(C, 0.116, 0.582 + up, 0.0335, 0.85); if (dv) { farArm(C, [0.05, 0.48], [0.1, 0.46], 0.022); palm(C, 0.104, 0.459, 0.0235, -0.15, 0.85); } }
  else if (lead) { A([-0.006, 0.54], [0.09, 0.61 + up]); palm(C, 0.098, 0.616 + up, 0.0315, 0.5); }
  else if (back) { A([0.03, 0.575], [0.13, 0.655]); palm(C, 0.14, 0.66, 0.031, 0.1); }
  else if (dv) { A([-0.03, 0.53], [0.03, 0.49]); palm(C, 0.034, 0.488, 0.0325, 0.5, 0.9); }   // the hand laid on the belt
  else { A([-0.036, 0.525], [-0.004, 0.41]); fist(C, 0.004, 0.392, 0.0315, 0.85); }
  C.ink = 'shield'; if (shield) { C.mass([[0.075, 0.22], [0.05, 0.4], [0.07, 0.57], [0.16, 0.63], [0.25, 0.57], [0.265, 0.4], [0.24, 0.23], [0.16, 0.18]], 0.0345, 0.05, { e: 0.5, k: 0 }); C.line([[0.09, 0.24], [0.068, 0.4], [0.086, 0.55], [0.16, 0.605], [0.234, 0.55], [0.247, 0.4], [0.226, 0.25], [0.16, 0.204], [0.09, 0.24]], 0.0034, -0.003); C.mass([[0.13, 0.4], [0.16, 0.37], [0.19, 0.4], [0.16, 0.43]], 0.0375, 0.02, { c: 0 }); }
  const beard = hat !== 'curly' && dress !== 'dhoti', hs = strHash(JSON.stringify(o)), look = hs % 9, wear = 0.3 + look * 0.04;   // nine faces, their curls and wear, shared by all
  const head = { t: 'hf', ox: HEAD_O[0], oy: HEAD_O[1], s: HEAD_S, zs: 1.22, up: 0.0025, k: 0.001, v: { crown: hat === 'fluted' ? 'fluted' : hat === 'cap' ? 'cap' : hat === 'bare' || hat === 'fillet' ? 'band' : 'none', hair: hat !== 'curly' && hat !== 'hood', beard, ear: hat !== 'hood' && hat !== 'fluted' && hat !== 'cap', earFront: hat !== 'fluted' && hat !== 'cap', seed: 11 + look * 37, wear } };
  const D = carve(); hats(D, hat);
  if (o.crown) tallCrown(D, o.crown); if (o.beard === 'long') longBeard(D);
  return { R: { ops: C.ops, over: D.ops }, L: [head], S: [], box: [-0.2, -0.01, 0.36, 0.995], head: HEAD_BOX };
}
export const meta = {
  id: 'persepolis-site/relief-people', name: { fa: 'مردان نقش‌برجسته‌ها', en: 'The people of the reliefs' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 0.56, d: 0.035, h: 0.99 }, sources: ['places/persepolis-site/NOTES.md#reliefs'],
};
