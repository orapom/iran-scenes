// Glazed brick (banna'i) nets and framed tile panels of the prayer hall vaults (drawn, refs r01, r03, r05, r08, r11, r12).
import { rng } from "../../../tex.js";
import { canvas, tex } from "./canvas.js";

// ---- banna'i (refs r01, r03, r08): square glazed brick ends (~3 cm) in a grid, laid as big stepped lozenges (~0.6 m)
// outlined in cobalt and black with turquoise, each holding a square-kufic knot, on the buff ground. 1.2 m per repeat.
const KUFIC = [   // two square-kufic knots, 11 x 11 (1 = glazed)
  ['11111111111', '10000000001', '10111111101', '10100000101', '10101110101', '10101010101', '10100010101', '10111110101', '10000000101', '11111111101', '00000000001'],
  ['11111011111', '10001010001', '10101010101', '10100000101', '11101110111', '00001010000', '11101110111', '10100000101', '10101010101', '10001010001', '11111011111'],
];
// variant 1, the side aisles' bay vaults (r05, r11): a net of cobalt lozenges outlined in black on the buff, a
// turquoise stepped star with a white heart in each, small black crosses between.
export function bannaiTexture(S = 1024, variant = 0) {
  const [c, g] = canvas(S, S), R = rng(7 + variant), N = 40, s = S / N;
  const col0 = (i, j) => {
    const a = ((i % 20) + 20) % 20 - 10, b = ((j % 20) + 20) % 20 - 10, d = Math.abs(a) + Math.abs(b);
    const cell = (Math.floor(i / 20) + Math.floor(j / 20)) % 2;
    if (d === 10 || d === 9) return '#1d2f7a';                         // the lozenge's double outline, cobalt
    if (d === 7) return cell ? '#2a2a30' : '#2f9db3';                    // inner ring, black or turquoise
    if (Math.abs(a) <= 5 && Math.abs(b) <= 5) {                         // the kufic knot in the middle
      const K = KUFIC[cell], v = K[b + 5][a + 5];
      return v === '1' ? (cell ? '#1d2f7a' : '#202026') : null;
    }
    // between the lozenges: small stepped crosses in turquoise
    const a2 = ((i + 10) % 20) - 10, b2 = ((j + 10) % 20) - 10;
    if (Math.abs(a2) + Math.abs(b2) <= 1) return '#2f9db3';
    return null;
  };
  const col1 = (i, j) => {
    const a = ((i % 10) + 10) % 10 - 5, b = ((j % 10) + 10) % 10 - 5, d = Math.abs(a) + Math.abs(b);
    if (d === 5) return null;                                            // buff between the lozenges
    if (d === 4) return '#1c1c24';                                       // black outline
    if (d <= 1 || (d === 2 && (a === 0 || b === 0))) return d === 0 ? '#e8e2d2' : '#2f9db3';   // star with a white heart
    return '#1f3378';                                                    // cobalt field
  };
  const col = variant ? col1 : col0;
  g.fillStyle = '#b9a47c'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const k = col(i, j), x = i * s, y = j * s, v = 0.93 + R() * 0.1;
    g.fillStyle = k ?? `rgb(${Math.round(214 * v)},${Math.round(192 * v)},${Math.round(150 * v)})`; g.fillRect(x + 1.5, y + 1.5, s - 3, s - 3);
    g.fillStyle = `rgba(255,255,255,${0.04 + 0.08 * R()})`; g.fillRect(x + 3, y + 3, s - 7, (s - 6) * 0.35);
  }
  return tex(c);
}
