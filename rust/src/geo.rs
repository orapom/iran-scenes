// The shapes three.js makes for this scene, step for step: the same corners in the same order, kept in 32 bits after every step.
use crate::math::*;

#[derive(Clone, Default)]
pub struct Geo { pub pos: Vec<f32>, pub nor: Vec<f32>, pub uv: Vec<f32>, pub col: Vec<f32>, pub col4: Vec<f32>, pub edge: Vec<f32>, pub tile: Vec<f32>, pub rho: Vec<f32>, pub idx: Vec<u32> }

fn pick(a: &[f32], n: usize, idx: &[u32]) -> Vec<f32> { if a.is_empty() { return Vec::new(); } let mut o = Vec::with_capacity(idx.len() * n); for &i in idx { let i = i as usize * n; o.extend_from_slice(&a[i..i + n]); } o }
impl Geo {
    pub fn count(&self) -> usize { self.pos.len() / 3 }
    pub fn p(&self, i: usize) -> V3 { [self.pos[i * 3] as f64, self.pos[i * 3 + 1] as f64, self.pos[i * 3 + 2] as f64] }
    pub fn apply(mut self, m: &M4) -> Geo {
        for p in self.pos.chunks_exact_mut(3) { let q = m.point([p[0] as f64, p[1] as f64, p[2] as f64]); for k in 0..3 { p[k] = q[k] as f32; } }
        if !self.nor.is_empty() { let n = m.normal(); for p in self.nor.chunks_exact_mut(3) { let q = norm(nine(&n, [p[0] as f64, p[1] as f64, p[2] as f64])); for k in 0..3 { p[k] = q[k] as f32; } } }
        self
    }
    pub fn shift(self, x: f64, y: f64, z: f64) -> Geo { self.apply(&M4::move_to(x, y, z)) }
    pub fn turn_x(self, a: f64) -> Geo { self.apply(&M4::rot_x(a)) }
    pub fn turn_y(self, a: f64) -> Geo { self.apply(&M4::rot_y(a)) }
    pub fn scale(self, x: f64, y: f64, z: f64) -> Geo { self.apply(&M4::scale(x, y, z)) }
    pub fn no_uv(mut self) -> Geo { self.uv.clear(); self }
    pub fn flat(self) -> Geo {
        if self.idx.is_empty() { return self; } let i = &self.idx;
        Geo { pos: pick(&self.pos, 3, i), nor: pick(&self.nor, 3, i), uv: pick(&self.uv, 2, i), col: pick(&self.col, 3, i), col4: pick(&self.col4, 4, i), edge: pick(&self.edge, 4, i), tile: pick(&self.tile, 4, i), rho: pick(&self.rho, 1, i), idx: Vec::new() }
    }
    pub fn merge(list: Vec<Geo>) -> Geo {
        let mut o = Geo::default();
        for g in list { let b = o.count() as u32; o.idx.extend(g.idx.iter().map(|i| i + b)); o.pos.extend(g.pos); o.nor.extend(g.nor); o.uv.extend(g.uv); o.col.extend(g.col); o.col4.extend(g.col4); o.edge.extend(g.edge); o.tile.extend(g.tile); o.rho.extend(g.rho); }
        o
    }
    pub fn face_normals(mut self) -> Geo {
        let n = self.count(); let mut nor = vec![0f32; n * 3];
        if self.idx.is_empty() {
            for t in 0..n / 3 { let (a, b, c) = (self.p(t * 3), self.p(t * 3 + 1), self.p(t * 3 + 2)); let q = cross(sub(c, b), sub(a, b)); for v in 0..3 { for k in 0..3 { nor[(t * 3 + v) * 3 + k] = q[k] as f32; } } }
        } else {
            for t in self.idx.chunks_exact(3) { let (a, b, c) = (self.p(t[0] as usize), self.p(t[1] as usize), self.p(t[2] as usize)); let q = cross(sub(c, b), sub(a, b)); let was: Vec<V3> = t.iter().map(|&i| { let i = i as usize * 3; [nor[i] as f64, nor[i + 1] as f64, nor[i + 2] as f64] }).collect(); for (v, &i) in t.iter().enumerate() { for k in 0..3 { nor[i as usize * 3 + k] = (was[v][k] + q[k]) as f32; } } }
        }
        for p in nor.chunks_exact_mut(3) { let q = norm([p[0] as f64, p[1] as f64, p[2] as f64]); for k in 0..3 { p[k] = q[k] as f32; } }
        self.nor = nor; self
    }
    // middle and reach of a ball round it all (three.js computeBoundingSphere)
    pub fn ball(&self) -> (V3, f64) {
        let (mut lo, mut hi) = ([f64::INFINITY; 3], [f64::NEG_INFINITY; 3]); for p in self.pos.chunks_exact(3) { for k in 0..3 { lo[k] = lo[k].min(p[k] as f64); hi[k] = hi[k].max(p[k] as f64); } }
        let c = [(lo[0] + hi[0]) * 0.5, (lo[1] + hi[1]) * 0.5, (lo[2] + hi[2]) * 0.5]; let mut r: f64 = 0.0; for p in self.pos.chunks_exact(3) { let d = sub(c, [p[0] as f64, p[1] as f64, p[2] as f64]); r = r.max(dot(d, d)); } (c, r.sqrt())
    }
}

struct Make { p: Vec<f32>, n: Vec<f32>, u: Vec<f32>, i: Vec<u32> }
impl Make {
    fn new() -> Make { Make { p: vec![], n: vec![], u: vec![], i: vec![] } }
    fn put(&mut self, p: V3, n: V3, u: V2) { self.p.extend(p.map(|v| v as f32)); self.n.extend(n.map(|v| v as f32)); self.u.extend(u.map(|v| v as f32)); }
    fn done(self) -> Geo { Geo { pos: self.p, nor: self.n, uv: self.u, idx: self.i, ..Default::default() } }
}

pub fn plane(w: f64, h: f64) -> Geo {
    let mut m = Make::new(); for iy in 0..2 { for ix in 0..2 { m.put([ix as f64 * w - w / 2.0, -(iy as f64 * h - h / 2.0), 0.0], [0., 0., 1.], [ix as f64, 1.0 - iy as f64]); } } m.i.extend([0, 2, 1, 2, 3, 1]); m.done()
}
pub fn cuboid(w: f64, h: f64, d: f64) -> Geo {
    let mut m = Make::new();
    // u, v, w: which of x, y, z each runs along
    for (k, (u, v, z, ud, vd, pw, ph, pd)) in [(2, 1, 0, -1.0, -1.0, d, h, w), (2, 1, 0, 1.0, -1.0, d, h, -w), (0, 2, 1, 1.0, 1.0, w, d, h), (0, 2, 1, 1.0, -1.0, w, d, -h), (0, 1, 2, 1.0, -1.0, w, h, d), (0, 1, 2, -1.0, -1.0, w, h, -d)].into_iter().enumerate() {
        for iy in 0..2 { let y = iy as f64 * ph - ph / 2.0; for ix in 0..2 { let x = ix as f64 * pw - pw / 2.0; let (mut p, mut n) = ([0.0; 3], [0.0; 3]); p[u] = x * ud; p[v] = y * vd; p[z] = pd / 2.0; n[z] = if pd > 0.0 { 1.0 } else { -1.0 }; m.put(p, n, [ix as f64, 1.0 - iy as f64]); } }
        let b = k as u32 * 4; m.i.extend([b, b + 2, b + 1, b + 2, b + 3, b + 1]);
    }
    m.done()
}
// (arch.js box(): its foot at y)
pub fn block(w: f64, h: f64, d: f64, x: f64, y: f64, z: f64) -> Geo { cuboid(w, h, d).shift(x, y + h / 2.0, z) }
pub fn cylinder(rt: f64, rb: f64, h: f64, seg: u32) -> Geo {
    let mut m = Make::new(); let slope = (rb - rt) / h;
    for y in 0..2 { let v = y as f64; let r = v * (rb - rt) + rt; for x in 0..=seg { let u = x as f64 / seg as f64; let (s, c) = ((u * TAU).sin(), (u * TAU).cos()); m.put([r * s, -v * h + h / 2.0, r * c], norm([s, slope, c]), [u, 1.0 - v]); } }
    for x in 0..seg { let (a, b) = (x, seg + 1 + x); if rt > 0.0 { m.i.extend([a, b, a + 1]); } if rb > 0.0 { m.i.extend([b, b + 1, a + 1]); } }
    for (r, sign) in [(rt, 1.0), (rb, -1.0)] {
        if r <= 0.0 { continue; } let c0 = m.p.len() as u32 / 3; for _ in 0..seg { m.put([0., h / 2.0 * sign, 0.], [0., sign, 0.], [0.5, 0.5]); } let c1 = c0 + seg;
        for x in 0..=seg { let t = x as f64 / seg as f64 * TAU; let (s, c) = (t.sin(), t.cos()); m.put([r * s, h / 2.0 * sign, r * c], [0., sign, 0.], [c * 0.5 + 0.5, s * 0.5 * sign + 0.5]); }
        for x in 0..seg { let (c, i) = (c0 + x, c1 + x); if sign > 0.0 { m.i.extend([i, i + 1, c]); } else { m.i.extend([i + 1, i, c]); } }
    }
    m.done()
}
pub fn lathe(pts: &[V2], seg: u32) -> Geo {
    let n = pts.len(); let mut nn: Vec<V3> = vec![]; let mut prev = [0.0; 3];
    for j in 0..n { if j == n - 1 { nn.push(norm(prev)); } else { let q = [pts[j + 1][1] - pts[j][1], -(pts[j + 1][0] - pts[j][0]), 0.0]; nn.push(norm(if j == 0 { q } else { add(q, prev) })); prev = q; } }
    let mut m = Make::new(); let inv = 1.0 / seg as f64;
    for i in 0..=seg { let phi = i as f64 * inv * TAU; let (s, c) = (phi.sin(), phi.cos()); for j in 0..n { m.put([pts[j][0] * s, pts[j][1], pts[j][0] * c], [nn[j][0] * s, nn[j][1], nn[j][0] * c], [i as f64 / seg as f64, j as f64 / (n - 1) as f64]); } }
    let w = n as u32; for i in 0..seg { for j in 0..w - 1 { let a = j + i * w; let (b, c, d) = (a + w, a + w + 1, a + 1); m.i.extend([a, b, d, c, d, b]); } } m.done()
}
pub fn torus(r: f64, t: f64, rs: u32, ts: u32) -> Geo {
    let mut m = Make::new();
    for j in 0..=rs { let v = j as f64 / rs as f64 * TAU; for i in 0..=ts { let u = i as f64 / ts as f64 * TAU; let p = [(r + t * v.cos()) * u.cos(), (r + t * v.cos()) * u.sin(), t * v.sin()]; m.put(p, norm(sub(p, [r * u.cos(), r * u.sin(), 0.0])), [i as f64 / ts as f64, j as f64 / rs as f64]); } }
    let w = ts + 1; for j in 1..=rs { for i in 1..=ts { let (a, b, c, d) = (w * j + i - 1, w * (j - 1) + i - 1, w * (j - 1) + i, w * j + i); m.i.extend([a, b, d, b, c, d]); } } m.done()
}
pub fn circle(r: f64, seg: u32) -> Geo {
    let mut m = Make::new(); m.put([0.; 3], [0., 0., 1.], [0.5, 0.5]);
    for s in 0..=seg { let a = s as f64 / seg as f64 * TAU; let (x, y) = (r * a.cos(), r * a.sin()); m.put([x, y, 0.], [0., 0., 1.], [(x / r + 1.0) / 2.0, (y / r + 1.0) / 2.0]); } for i in 1..=seg { m.i.extend([i, i + 1, 0]); } m.done()
}
pub fn sphere(r: f64, ws: u32, hs: u32) -> Geo {
    let mut m = Make::new();
    for iy in 0..=hs { let v = iy as f64 / hs as f64; let y = r * (v * PI).cos(); let ring = (r * r - y * y).sqrt(); let off = if iy == 0 { 0.5 / ws as f64 } else if iy == hs { -0.5 / ws as f64 } else { 0.0 };
        for ix in 0..=ws { let u = ix as f64 / ws as f64; let phi = u * TAU; let p = [-ring * phi.cos(), y, ring * phi.sin()]; m.put(p, norm(p), [u + off, 1.0 - v]); } }
    let w = ws + 1; for iy in 0..hs { for ix in 0..ws { let (a, b, c, d) = (iy * w + ix + 1, iy * w + ix, (iy + 1) * w + ix, (iy + 1) * w + ix + 1); if iy != 0 { m.i.extend([a, b, d]); } if iy != hs - 1 { m.i.extend([b, c, d]); } } } m.done()
}

// normals averaged over the faces that meet at a corner, unless they stand at more than the crease angle (three.js toCreasedNormals; corners within a centimetre count as one there)
pub fn creased(g: Geo, angle: f64) -> Geo {
    let mut g = g.flat(); let n = g.count(); let f = n / 3; let limit = angle.cos(); let mul_ = (1.0 + 1e-10) * 1e2;
    let mut fnor = Vec::with_capacity(f);
    for t in 0..f { let (a, b, c) = (g.p(t * 3), g.p(t * 3 + 1), g.p(t * 3 + 2)); let q = cross(sub(c, b), sub(a, b)); let l = len(q); fnor.push(mul(q, 1.0 / if l == 0.0 { 1.0 } else { l })); }
    let mut size = 1; while size < n * 2 { size <<= 1; } let mut table = vec![0u32; size]; let mut ids = vec![0u32; n]; let mut keys: Vec<[i32; 3]> = vec![];
    for i in 0..n {
        let q = g.p(i).map(|v| (v * mul_).trunc() as i32); let mut s = (q[0].wrapping_mul(73856093) ^ q[1].wrapping_mul(19349663) ^ q[2].wrapping_mul(83492791)) as u32 as usize & (size - 1);
        loop { let id = table[s]; if id == 0 { keys.push(q); table[s] = keys.len() as u32; ids[i] = keys.len() as u32 - 1; break; } if keys[id as usize - 1] == q { ids[i] = id - 1; break; } s = (s + 1) & (size - 1); }
    }
    let mut off = vec![0u32; keys.len() + 1]; for &i in &ids { off[i as usize + 1] += 1; } for i in 0..keys.len() { off[i + 1] += off[i]; }
    let mut cur = off.clone(); let mut faces = vec![0u32; n]; for (i, &id) in ids.iter().enumerate() { faces[cur[id as usize] as usize] = i as u32 / 3; cur[id as usize] += 1; }
    let mut nor = Vec::with_capacity(n * 3);
    for i in 0..n { let me = fnor[i / 3]; let id = ids[i] as usize; let mut s = [0.0; 3]; for &o in &faces[off[id] as usize..off[id + 1] as usize] { let q = fnor[o as usize]; if dot(me, q) > limit { s = add(s, q); } } let l = len(s); nor.extend(mul(s, 1.0 / if l == 0.0 { 1.0 } else { l }).map(|v| v as f32)); }
    g.nor = nor; g
}
