// Walking and flying on the JavaScript side, line for line what rust/src/walk.rs does on the other.
const PITCH = 4.1, ROWS = 2.05, WALL_Y = 5.7, END_X = 14.35, WIN_W = 3.06, RECESS_W = 3.03, WIN_Y = WALL_Y + 1.12, R = 0.35, COLS = [-10.25, -6.15, -2.05, 2.05, 6.15, 10.25];
const FURNITURE = [[9.5, 12.1, WALL_Y - 0.4, WALL_Y], [5.35, 7.7, WALL_Y - 0.8, WALL_Y], [11.6, 12.0, -1.25, -0.95], [11.4, 11.8, 1.05, 1.35], [9.2, 9.6, 0.25, 0.55]], clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function free(p, fly) {
  const mid = Math.abs(p[0]) < WIN_W / 2 - R && p[2] < -WALL_Y, bay = Math.floor(p[0] / PITCH + 0.5) * PITCH, recess = Math.abs(p[0] - bay) < RECESS_W / 2 - R && Math.abs(bay) < END_X;
  p[0] = clamp(p[0], -END_X + R, END_X - R); p[2] = Math.min(Math.max(p[2], recess || mid ? -WIN_Y + R : -WALL_Y + R), WALL_Y - R); if (fly && p[1] >= 2.9) return;
  for (const x of COLS) for (const z of [-ROWS, ROWS]) { const dx = p[0] - x, dz = p[2] - z, d = Math.hypot(dx, dz), r = 0.27 + R; if (d < r && d > 1e-6) { p[0] = x + dx / d * r; p[2] = z + dz / d * r; } }
  for (const [x0, x1, z0, z1] of FURNITURE) { const a = x0 - R, b = x1 + R, c = z0 - R, d = z1 + R; if (p[0] > a && p[0] < b && p[2] > c && p[2] < d) { const q = [p[0] - a, b - p[0], p[2] - c, z1 >= WALL_Y ? 1e9 : d - p[2]], k = q.indexOf(Math.min(...q)); if (k < 2) p[0] = [a, b][k]; else p[2] = [c, d][k - 2]; } }
}
export function walker() {
  const at = [-8.6, 1.6, 4.6], v = [0, 0, 0]; let yaw = 0, pitch = 0, fly = false;
  return {
    from(x, y, z, a, b, f) { at[0] = x; at[1] = y; at[2] = z; yaw = a; pitch = b; fly = !!f; },
    step(dt, ahead, aside, up, fast, turn, tilt) {
      yaw += turn; pitch = clamp(pitch + tilt, -1.45, 1.45); const s = Math.sin(yaw), c = Math.cos(yaw), pace = (fly ? 3.2 : 1.7) * (fast ? 2.2 : 1), k = fly ? Math.cos(pitch) : 1, want = [(-s * k * ahead + c * aside) * pace, fly ? (Math.sin(pitch) * ahead + up) * pace : 0, (-c * k * ahead - s * aside) * pace], e = 1 - Math.exp(-dt * 9);
      for (let i = 0; i < 3; i++) v[i] += (want[i] - v[i]) * e; const n = Math.max(1, Math.ceil(Math.hypot(...v) * dt / 0.12)); for (let q = 0; q < n; q++) { for (let i = 0; i < 3; i++) at[i] += v[i] * dt / n; free(at, fly); } at[1] = fly ? clamp(at[1], 0.4, 4.6) : at[1] + (1.6 - at[1]) * (1 - Math.exp(-dt * 6));
    },
    get() { const c = Math.cos(pitch); return { eye: at.slice(), dir: [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c], yaw, pitch }; },
  };
}
