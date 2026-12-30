// The carved shapes (sculta/load.js): packed corners, shade and faces from rust/data/meshes.bin (tools/rust/pack.mjs writes it from the scene's *-mesh.js), unpacked,
// their normals worked out with the part's crease angle, the pictures' coordinates laid on by box or round the axis.
use crate::geo::*; use crate::math::*;
static DATA: &[u8] = include_bytes!("../../data/meshes.bin");
struct Read(usize);
impl Read {
    fn u32(&mut self) -> usize { let v = u32::from_le_bytes(DATA[self.0..self.0 + 4].try_into().unwrap()); self.0 += 4; v as usize }
    fn f64(&mut self) -> f64 { let v = f64::from_le_bytes(DATA[self.0..self.0 + 8].try_into().unwrap()); self.0 += 8; v }
    fn varints(&mut self, n: usize) -> Vec<i32> { let l = self.u32(); let b = &DATA[self.0..self.0 + l]; self.0 += l; let mut o = Vec::with_capacity(n); let (mut v, mut sh) = (0u32, 0); for &c in b { v |= ((c & 127) as u32) << sh; if c & 128 != 0 { sh += 7; } else { o.push(if v & 1 == 1 { -((v as i64 + 1) / 2) as i32 } else { (v / 2) as i32 }); v = 0; sh = 0; } } o }
}
#[derive(Clone, Copy)]
pub enum Uv { Box, Round }
pub fn sculta(name: &str, uv: Uv, m: f64, k: f64, ao_min: f64, ao_pow: f64) -> Geo {
    let mut r = Read(0);
    loop {
        let l = r.u32(); let found = &DATA[r.0..r.0 + l] == name.as_bytes(); r.0 += l; let size = r.u32(); if !found { r.0 += size; continue; }
        let lo: V3 = [r.f64(), r.f64(), r.f64()]; let sz: V3 = [r.f64(), r.f64(), r.f64()]; let crease = r.f64(); let (n, nt) = (r.u32(), r.u32() * 3);
        let (dq, da, di) = (r.varints(n * 3), r.varints(n), r.varints(nt)); let mut shade = [0f32; 256]; for (i, s) in shade.iter_mut().enumerate() { *s = (ao_min + (1.0 - ao_min) * (i as f64 / 255.0).powf(ao_pow)) as f32; }
        let mut g = Geo { pos: Vec::with_capacity(n * 3), col: Vec::with_capacity(n * 3), idx: Vec::with_capacity(nt), ..Default::default() }; let mut q = [0i32; 3]; let mut a = 0;
        for i in 0..n { for c in 0..3 { q[c] += dq[i * 3 + c]; g.pos.push((lo[c] + q[c] as f64 / 32767.0 * sz[c]) as f32); } a += da[i]; let s = shade[a as usize]; g.col.extend([s, s, s]); }
        let mut hw = 0; for d in di { let v = hw - d; g.idx.push(v as u32); if v == hw { hw += 1; } }
        let mut g = creased(g, crease * PI / 180.0); g.uv.reserve(g.count() * 2);
        for i in 0..g.count() { let [x, y, z] = g.p(i); let (ax, ay, az) = (g.nor[i * 3].abs(), g.nor[i * 3 + 1].abs(), g.nor[i * 3 + 2].abs());
            let (u, v) = match uv { Uv::Round => ((z.atan2(x) / TAU + 0.5) * k, y / m), Uv::Box => if ax >= ay && ax >= az { (z / m, y / m) } else if ay >= az { (x / m, z / m) } else { (x / m, y / m) } }; g.uv.extend([u as f32, v as f32]); }
        return g;
    }
}
