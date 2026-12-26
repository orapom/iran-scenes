// Which single copies of a thing set up many times (stones, tufts) may stand in the picture while one walks and turns: the picture is an upright strip on a phone, and the cells round the feet
// (./set-cells.js) reach far beyond its sides: of 1.13 million triangles laid down there 0.32 million could be seen (26 Dec 2026). A cone is the picture made wider at the moment something is laid down;
// it holds as long as the eye looks inside it and has gone no more than `pad` metres. Who flies fast gets none: there whole cells are laid, or all would be laid anew in every picture.
import { Vector3 } from 'three';

const PAD = 1.2, FAST = 9;   // metres; metres a second
export function cones() {
  const last = new Vector3(1e9, 0, 0), ways = [0, 1, 2, 3].map(() => new Vector3()), side = new Vector3(), up = new Vector3(), ahead = new Vector3(); let then = 0, speed = 0, turn = 0;
  return (camera, S) => {
    const now = performance.now(), dt = Math.max(1, now - then), gone = last.distanceTo(S.eye); turn++; then = now; last.copy(S.eye); speed = gone > 5 ? 0 : speed + (gone / dt * 1000 - speed) * Math.min(1, dt / 150);   // (a jump is no flight)
    const e = camera.projectionMatrix.elements; camera.matrixWorld.extractBasis(side, up, ahead); ways.forEach((w, i) => w.copy(ahead).multiplyScalar(-1).addScaledVector(side, ((i & 1 ? 1 : -1) + e[8]) / e[0]).addScaledVector(up, ((i & 2 ? 1 : -1) + e[9]) / e[5]).normalize());
    if (speed > FAST) return null; const sides = S.wide.planes.slice(0, 4).map((p) => p.clone()), eye = S.eye.clone(), room = () => { let m = 1; for (const { normal } of sides) for (const w of ways) m = Math.min(m, normal.dot(w)); return m; }, first = room(); let seen = turn, age = 0;
    return { sides, pad: PAD,
      // 0: as good as new, 1: half used up, 2: something may be missing
      age() { if (seen !== turn) { seen = turn; const g = eye.distanceTo(last), r = room(); age = g > PAD || r < 0 ? 2 : g > PAD / 2 || r < first / 2 ? 1 : 0; } return age; },
      holds(c) { for (const { normal: n, constant: k } of sides) if (n.x * c.x + n.y * c.y + n.z * c.z + k < c.r) return false; return true; } };   // the whole cell
  };
}
