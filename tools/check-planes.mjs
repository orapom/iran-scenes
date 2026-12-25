// Two faces in one plane, facing the same way, that flicker through each other: finds them in any scene, as it stands in the browser.
//   node tools/check-planes.mjs <scene ids, comma separated> <base url> [--gap 0.002 (metres between the two planes)] [--least 0.02 (square metres)] [--at x,y,z (go there in explore mode first: what is built as one comes near)] [--era complete] [--top 15]
// One line for each pair of meshes, largest first: the area that both cover, where the largest cell of it is, their names. What is hidden, seen through, drawn without
// depth or lifted by polygonOffset does not count, nor do triangles under 50 square centimetres or over 2,000 square metres. Not every pair is seen: `(itself)` is one mesh with one
// material, mostly boxes run into each other, seen only where colour or pattern differ. Look at the place before mending (2 to 3 cm of cover do). Half a minute to some minutes a scene.
import { chromium } from 'playwright';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d);
const gap = +val('--gap', 0.002), least = +val('--least', 0.02), top = +val('--top', 15), era = val('--era', ''), at = val('--at', '')?.split(',').filter(Boolean).map(Number), [ids, base] = argv;
if (!ids || !base) { console.log('node tools/check-planes.mjs <ids> <base url>'); process.exit(2); }
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); let bad = 0;
try {
  for (const id of ids.split(',')) {
    const p = await b.newPage({ viewport: { width: 640, height: 400 }, reducedMotion: 'reduce' });
    try {
      await p.goto(`${base}/${id}/?debug=1&date=2026-12-22&time=12:00${era && '&era=' + era}`); await p.waitForFunction(() => window.__view && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 180000 }); await p.waitForTimeout(4000);
      if (at?.length) await p.evaluate(async (a) => { const e = window.__view.explore; await e.start(); e.goto(a); await new Promise((r) => setTimeout(r, 6000)); }, at);
      const r = await p.evaluate(({ gap, least }) => {
        const scene = window.__view.scene; scene.updateMatrixWorld(true);
        const M = [], T = [], planes = new Map(), name = (o) => { const n = []; for (let q = o; q && n.length < 3; q = q.parent) if (q.name) n.push(q.name); return n.join(' < ') || o.geometry.type; };
        scene.traverseVisible((o) => {
          if (!o.isMesh || !o.geometry?.attributes.position || o.isSkinnedMesh || o.isBatchedMesh) return; const mats = [].concat(o.material);
          if (!mats[0] || mats.every((m) => !m || !m.visible || m.transparent || m.depthWrite === false || m.depthTest === false || m.polygonOffset || m.isShaderMaterial)) return;
          const m = M.push(o) - 1, P = o.geometry.attributes.position, I = o.geometry.index, dr = o.geometry.drawRange, nt = Math.floor((I ? I.count : P.count) / 3), t0 = Math.floor(dr.start / 3), t1 = Math.min(nt, t0 + dr.count / 3), n = o.isInstancedMesh ? o.count : 1, V = o.matrixWorld.clone(), W = V.clone();
          for (let k = 0; k < n; k++) {
            if (o.isInstancedMesh) { o.getMatrixAt(k, V); V.premultiply(o.matrixWorld); } else V.copy(W); const e = V.elements, X = [0, 0, 0, 0, 0, 0, 0, 0, 0];
            for (let t = t0; t < t1; t++) {
              for (let c = 0; c < 3; c++) { const i = I ? I.getX(t * 3 + c) : t * 3 + c, x = P.getX(i), y = P.getY(i), z = P.getZ(i); for (let a = 0; a < 3; a++) X[c * 3 + a] = e[a] * x + e[4 + a] * y + e[8 + a] * z + e[12 + a]; }
              const ux = X[3] - X[0], uy = X[4] - X[1], uz = X[5] - X[2], vx = X[6] - X[0], vy = X[7] - X[1], vz = X[8] - X[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); if (!(L > 0.01 && L < 4000)) continue;   // (twice its area; land and sky are left out)
              nx /= L; ny /= L; nz /= L; const key = `${Math.round(nx * 250)},${Math.round(ny * 250)},${Math.round(nz * 250)}`; let G = planes.get(key); if (!G) planes.set(key, G = { n: [nx, ny, nz], list: [] });
              G.list.push(T.length); T.push([m, G.n[0] * X[0] + G.n[1] * X[1] + G.n[2] * X[2], X.slice(), L / 2]);
            }
          }
        });
        const pairs = new Map();
        for (const G of planes.values()) {
          const l = G.list.sort((a, c) => T[a][1] - T[c][1]); if (l.length < 2) continue;
          const [nx, ny, nz] = G.n, a = Math.abs(ny) < 0.9 ? [0, 1, 0] : [1, 0, 0]; let U = [ny * a[2] - nz * a[1], nz * a[0] - nx * a[2], nx * a[1] - ny * a[0]]; const h = Math.hypot(...U); U = U.map((q) => q / h); const Q = [ny * U[2] - nz * U[1], nz * U[0] - nx * U[2], nx * U[1] - ny * U[0]];
          for (let s = 0; s < l.length;) {
            let e = s + 1, area = T[l[s]][3]; while (e < l.length && T[l[e]][1] - T[l[e - 1]][1] <= gap) area += T[l[e++]][3];
            if (e - s > 1) {
              const cell = Math.max(0.05, Math.sqrt(area / 3e4)), seen = new Map();
              for (let q = s; q < e; q++) {
                const [m, , X] = T[l[q]], p2 = [0, 3, 6].map((i) => [(X[i] * U[0] + X[i + 1] * U[1] + X[i + 2] * U[2]) / cell, (X[i] * Q[0] + X[i + 1] * Q[1] + X[i + 2] * Q[2]) / cell]), [A, B, C] = p2, H3 = [0, 3, 6].map((i) => X[i] * nx + X[i + 1] * ny + X[i + 2] * nz), D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(D) < 1e-6) continue;
                const j0 = Math.ceil(Math.min(A[1], B[1], C[1]) - 0.37), j1 = Math.floor(Math.max(A[1], B[1], C[1]) - 0.37), i0 = Math.ceil(Math.min(A[0], B[0], C[0]) - 0.41), i1 = Math.floor(Math.max(A[0], B[0], C[0]) - 0.41);
                for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
                  const x = i + 0.41, y = j + 0.37, w1 = ((B[0] - x) * (C[1] - y) - (C[0] - x) * (B[1] - y)) / D, w2 = ((C[0] - x) * (A[1] - y) - (A[0] - x) * (C[1] - y)) / D; if (w1 < 1e-4 || w2 < 1e-4 || w1 + w2 > 1 - 1e-4) continue;
                  const k = i * 4194304 + j, o = seen.get(k); const h1 = w1 * H3[0] + w2 * H3[1] + (1 - w1 - w2) * H3[2]; if (o === undefined) { seen.set(k, [m, h1]); continue; } if (Math.abs(o[1] - h1) > gap) continue;
                  const pk = o[0] < m ? `${o[0]}|${m}` : `${m}|${o[0]}`; let R = pairs.get(pk); if (!R) pairs.set(pk, R = { area: 0, at: null }); R.area += cell * cell; if (!R.at) { const d = T[l[q]][1]; R.at = [0, 1, 2].map((c) => +(U[c] * x * cell + Q[c] * y * cell + G.n[c] * d).toFixed(2)); }
                }
              }
            }
            s = e;
          }
        }
        return { tris: T.length, meshes: M.length, pairs: [...pairs].filter(([, v]) => v.area >= least).sort((x, y) => y[1].area - x[1].area).map(([k, v]) => { const [x, y] = k.split('|'); return { area: +v.area.toFixed(2), at: v.at, a: name(M[x]), b: x === y ? '(itself)' : name(M[y]) }; }) };
      }, { gap, least });
      if (r.pairs.length) bad++; console.log(`${id}: ${r.meshes} meshes, ${r.tris} faces, ${r.pairs.length} pairs in one plane`); for (const q of r.pairs.slice(0, top)) console.log(`   ${q.area} m2 at ${q.at.join(',')}: ${q.a}  /  ${q.b}`);
    } catch (e) { bad++; console.log(id, 'ERR', String(e).slice(0, 200)); }
    await p.close();
  }
} finally { await b.close(); }
process.exit(bad ? 1 : 0);
