// The door to Tang-e Chogan: fetches and builds the gorge's near model (index.js) when the eye comes within some 300 m, shows it within
// 230 m, and until then costs the set view nothing. Its ground for explore mode is worked out, not drawn (plan.js, site.js), so a jump
// there from the map lands true before anything has loaded.
import { groundY } from '../site.js';
import { BOUNDS, FOOT_N, FOOT_S, THREAD, STREAM, nearest, rockN, rockS, inPoly, deck, mix } from './plan.js';
import { solids } from '../fortress/solid.js';
import { inHill } from '../fortress/plan.js';
import { bridgeFloor, bridgeStop } from '../bridges/plan.js';
import { RING, EAST, uv, edgeDist } from '../outline.js';
import { towers } from '../city/wall.js';
import { shaders, turn } from '../share.js';
import { drawn } from '../neighbours/plan.js';   // S of the gorge's own sheet the land is drawn on its 10 m grid

const MOUTH = [600, -450, 95];   // the road's bridge: the gorge's own ground, water and trees only when one is close to it (the third number is added to the distance)
const MARKS = [MOUTH, [760, -330], [860, -420], [950, -350], [1060, -300], [1160, -280], [1300, -330], [1390, -330]];
export function gorge(ctx, { scene, real = scene, renderer, city, onshow }) {
  let hoped = false, failed = 0, wantedNow = false, G = null, asked = false, on = false, seen = 1e9, last = null, posts = [], cells = new Map();
  const away = (p) => MARKS.reduce((m, [x, z, more = 0]) => Math.min(m, more + Math.hypot(p.x - x, p.y < 160 ? p.y - 20 : 140 + (p.y - 160) * 0.1, p.z - z)), 1e9), pause = () => turn(wish()), whole = ctx.era === 'complete';
  async function load() {
    const m = await import('./index.js'); G = await m.build(ctx, pause); G.visible = false; if (last) G.userData.applyColors(...last);
    for (const p of G.userData.posts) { const k = Math.floor(p[0] / 4) + ',' + Math.floor(p[1] / 4); cells.has(k) ? cells.get(k).push(p) : cells.set(k, [p]); }
    await shaders(renderer, G, true); scene.add(G); posts = G.userData.posts;
  }
  // (hoped: somebody is on the way here by the map. Their distance says nothing until they come: until 30 Dec 2026 the first picture of the flight, still over the town, took the wish back, nobody gave it again, and the gorge
  // was built last of all parts: 42 s and more in the air before it on a slowed phone. A load that fails says so and may be asked for again, three times in all)
  const begin = () => { if (asked) return; asked = true; load().catch((e) => { console.warn('the gorge:', e); G = null; asked = ++failed > 2; }); }, wish = () => hoped || wantedNow, building = () => asked && failed < 3 && !G?.parent;   // (three times failed: nobody waits for it any more)
  const far = []; scene.traverse((m) => { if (m.name === 'river-gorge' || m.name === 'river-trees-gorge' || (m.isGroup && m.name === 'fortress-far')) far.push(m); }); const fort = solids(whole);   // what stands in for it from afar
  const show = (b) => { on = b; G.visible = b; G.userData.cut(b); for (const w of far) w.visible = !b; onshow(b); };
  // explore mode's ground here: the land, the bridge, the weir. Where it lies over the city's own ground (24 m along their edge) it is a hair
  // lower on the city's half and higher on this one, so that the walk and the flight change over in the middle, whichever way they go
  const edge = city.concat([city[0]]);
  const coarse = (x, z) => z > (x > 664 && x < 1004 ? -84 : -110), land = (x, z) => (coarse(x, z) ? drawn(x, z) : groundY(x, z));
  const height = (x, z) => { const h = coarse(x, z) ? drawn(x, z) : bridgeFloor(x, z, deck(x, z, groundY(x, z), whole), whole); return inPoly(city, x, z) && Math.abs(nearest(edge, x, z).d) > 8 ? h - 0.02 : h + 0.02; };
  const val = (P, q) => mix(P[q.k][2], P[q.k + 1][2], q.t);
  // the town's E wall and the wall of the E gate, 270
  const T = whole ? towers() : [], walled = (x, z) => { const [u, v] = uv(x, z), g = EAST.gate, a = (u - g.at[0]) * g.n[0] + (v - g.at[1]) * g.n[1], b = -(u - g.at[0]) * g.n[1] + (v - g.at[1]) * g.n[0]; if (Math.abs(a) < 11 && Math.abs(b) < 11) return Math.abs(b) > 1.85 && a > -5.6 && a < 9; return edgeDist(EAST.line, u, v, false) < 2.7 || edgeDist(RING, u, v) < 2.7 || T.some((t) => Math.hypot(u - t[0], v - t[1]) < t[2] + 0.35); };
  const blocked = (x, z, h) => {
    const br = bridgeStop(x, z, groundY, whole); if (br !== null) return br; if (whole && (x > 676 || z > -300) && walled(x, z)) return true;
    if (inHill(x, z) && fort(x, z)) return true;   // the fortress's walls
    const n = rockN(x, z), s = rockS(x, z), dS = s.d; if (n.d > -5.4) { const w = val(FOOT_N, n), out = Math.abs(x - 1063) < 9 ? 5.2 : Math.abs(x - 1041) < 7 ? 2.7 : 2.4; if (w > 2.5 && n.d > -out) return true; if (n.d > 0 && Math.abs(land(x + 0.5, z) - h) + Math.abs(land(x, z + 0.5) - h) > 0.75) return true; }
    if (dS > -2) { const w = val(FOOT_S, s); if (w > 2.5 && dS > -1.7 && dS < 6) return true; if (dS > 0 && Math.abs(land(x + 0.5, z) - h) + Math.abs(land(x, z + 0.5) - h) > 0.75) return true; }
    if (Math.abs(nearest(THREAD, x, z).d) < 3.6 && h < groundY(x, z) + 0.3) return true; if (n.d < 0 && Math.abs(nearest(STREAM, x, z).d) < 1.2 && h < groundY(x, z) + 0.3) return true;   // too deep to wade
    if (posts.length) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of cells.get((Math.floor(x / 4) + i) + ',' + (Math.floor(z / 4) + j)) || []) if (Math.hypot(p[0] - x, p[1] - z) < p[2]) return true;
    return false;
  };
  return {
    level: { id: 'gorge', bounds: BOUNDS, terrain: { height, blocked } }, get on() { return on; }, get model() { return G; }, fetch() { hoped = true; begin(); }, forgo() { hoped = false; }, get failed() { return failed; }, get lost() { return failed > 2; }, get waits() { return asked && failed < 3 && !on && seen < 225; }, get wanted() { return wish() && building(); }, get busy() { return building(); },
    ground: () => (on ? G.userData.ground : null),
    update(t, dt, cam) { const d = seen = away(cam.position); wantedNow = d < 225; if (d < 300) begin(); if (!G?.parent) return; if (on ? d > 255 : d < 230) show(!on); if (on) { G.userData.near(cam); G.userData.update(t, dt, cam); } },
    applyColors(col, night, bounce) { last = [col, night, bounce.clone()]; G?.userData.applyColors(...last); },
  };
}
