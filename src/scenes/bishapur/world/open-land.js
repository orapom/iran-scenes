// The land between the outlines of the other floors (the town, the gorge, the river bank, the valley, the cave): nobody walks out onto it, but who flies may come down there. Without a floor of its own
// explore mode found none, the eye's height became no number, the picture went blank for good and everything was drawn in full, 13 to 16 million triangles (27 Dec 2026).
// It answers only round the eye, and not where another floor does; from the others it is shut, so that their outlines hold a walker as they did, and open to who already stands on it: back in one walks.
export const meta = {
  id: 'bishapur/open-land', name: { fa: 'زمین باز میان بخش‌ها', en: 'Open land between the parts' }, kind: 'terrain', place: 'bishapur', made: 'code', sources: ['places/bishapur/NOTES.md#one-world-with-shapur-cave'],
};
const ROUND = 80, LAP = 1;   // metres round the eye; metres it reaches in under the others, so that one can step across
const boxOf = (B) => { const X = B.map((p) => p[0]), Z = B.map((p) => p[1]); return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; };
// is (x, z) inside B, and more than `m` metres from its edge?
export function within(B, x, z, m = 0) {
  let c = false, d = Infinity; for (let i = 0, j = B.length - 1; i < B.length; j = i++) {
    const [ax, az] = B[j], [bx, bz] = B[i]; if ((bz > z) !== (az > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) c = !c; if (!m) continue;
    const u = bx - ax, v = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * u + (z - az) * v) / (u * u + v * v || 1))); d = Math.min(d, Math.hypot(ax + u * t - x, az + v * t - z)); }
  return c && d > m;
}
// outlines: those of the other floors; height(x, z): the land; eye: where the visitor is (kept up to date by the caller)
export function openLand({ outlines, height, eye }) {
  const P = outlines.map((B) => ({ B, q: boxOf(B) })), all = boxOf(P.flatMap(({ q }) => [[q[0], q[1]], [q[2], q[3]]])), over = (x, z, m) => P.some(({ B, q }) => x > q[0] && x < q[2] && z > q[1] && z < q[3] && within(B, x, z, m));
  // (the body is 0.2 m round: 2 cm over the line neither floor would hold it. So it stays open until one is well inside; who comes from inside never opens it. `look` is
  // called in every picture: asked only at the edge it would not know where one came from)
  let open = false; const look = () => { if (!over(eye.x, eye.z, 0)) open = true; else if (over(eye.x, eye.z, 0.6)) open = false; };
  return { id: 'land', look, bounds: [[all[0], all[1]], [all[2], all[1]], [all[2], all[3]], [all[0], all[3]]], terrain: {
    height: (x, z) => (Math.hypot(x - eye.x, z - eye.z) > ROUND || over(x, z, LAP) ? NaN : height(x, z)), blocked: () => !open } };
}
