// The band along the top of the courtyard fronts and of the portal (drawn, after r14, r38). In the building it is an inscription in
// white on cobalt; its text is not established here, so it carries scrollwork, no letters (NOTES.md#inscriptions). 1.6 x 0.66 m.
import { rng } from "../../../tex.js";
import { canvas, tex } from "./canvas.js";
import { TAU, INK, PAL, scroll, blossom, chain, glaze } from "./arabesque.js";
export function friezeTexture() {
  const W = 1.6, H = 0.66, PX = 640, [c, g] = canvas(W * PX, Math.round(H * PX)); g.scale(PX, PX); const P = { ...PAL.cobalt, stem: [INK.white], leaf: [INK.white, INK.aqua, INK.cream], flower: [[INK.white, INK.sky, INK.cobalt], [INK.gold, INK.cream, INK.ochre]], small: [INK.white, INK.gold] };
  g.fillStyle = '#26428a'; g.fillRect(0, 0, W, H);
  g.strokeStyle = INK.white; g.lineWidth = 0.016; g.beginPath(); for (let i = 0; i <= 160; i++) { const x = i / 160 * W; g.lineTo(x, H / 2 + Math.sin(x / W * TAU * 4) * 0.075); } g.stroke();
  for (let i = -1; i < 9; i++) { const x = (i + 0.5) * W / 8, up = i & 1 ? -1 : 1; scroll(g, x, H / 2 + up * 0.075, 0.1, up * -1.57, up, P, i & 1); blossom(g, x + W / 16, H / 2 - up * 0.13, 0.022, INK.gold, INK.white, 5); blossom(g, x, H / 2 - up * 0.17, 0.018, INK.sky, INK.white, 5); }
  for (const y of [0.045, H - 0.045]) { chain(g, [[-0.05, y], [W + 0.05, y]], 0.08, INK.gold, INK.rose, INK.cobalt); g.fillStyle = INK.turq; g.fillRect(0, y < 0.1 ? 0.09 : H - 0.1, W, 0.012); }
  glaze(g, W, H, rng(89)); return tex(c);
}
