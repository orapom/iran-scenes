// place.bin: everything of a place but its shapes and sheets: shaders, settings, surfaces, what is drawn from where (written by tools/carry/pack.py; the order of reading here is the order of writing there).
use crate::lzma::unpack; use crate::math::*; use crate::read::*;
pub struct Prog { pub text: [Vec<u32>; 2], pub at: String }
pub struct Set { pub name: usize, pub kind: u8, pub v: Vec<f32> }                    // kind: 1-4 numbers each, 9, 16 matrices, 33 whole numbers, 32 a texture
pub struct Tex { pub w: i32, pub h: i32, pub d: i32, pub ifmt: u32, pub kind: u32, pub levels: i32, pub flags: u8, pub par: [i32; 8], pub f: u32, pub ty: u32, pub src: (u8, usize, usize), pub mean: [u8; 4] }
#[derive(Clone)]
pub struct Buf { pub part: usize, pub off: usize, pub what: u8, pub by: u8, pub card: u8, pub n: usize, pub c: usize, pub step: f64, pub at: usize, pub len: usize }   // at, len: where it lies when made ready for the card
pub struct Attr { pub loc: u8, pub size: u8, pub buf: usize, pub each: u8, pub stride: i32, pub off: i32 }
pub struct Geo { pub mode: u8, pub n: i32, pub many: i32, pub index: Option<usize>, pub at: Vec<Attr>, pub multi: Vec<(i32, i32)> }
pub struct Look { pub prog: usize, pub state: usize, pub sets: Vec<u32> }
pub struct Thing { pub bit: usize, pub id: usize, pub order: f32, pub mat: usize, pub flags: u8, pub m: [M4; 2], pub c: V3, pub r: f64, pub geo: usize, pub main: [Option<Look>; 2], pub shade: Option<(usize, Look)> }
impl Thing { pub fn clear(&self) -> bool { self.flags & 1 != 0 } pub fn cull(&self) -> bool { self.flags & 2 != 0 } pub fn mirrored(&self) -> bool { self.flags & 4 != 0 } pub fn moves(&self) -> bool { self.flags & 8 != 0 } }
pub enum Pass { Draw { geo: usize, look: Look, tex: usize, face: u8, level: u8, port: [i32; 4] }, Mips(Option<usize>) }
pub struct Layer { pub y: f32, pub step: f32, pub x0: f32, pub z0: f32, pub nx: usize, pub nz: usize, pub cells: Vec<u16> }
#[derive(Default)]
pub struct Table { pub names: Vec<String>, pub lines: Vec<String>, pub progs: Vec<Prog>, pub sets: Vec<Set>, pub parts: Vec<String>, pub packs: Vec<Vec<usize>>, pub texs: Vec<Tex>, pub states: Vec<[i32; 14]>, pub bufs: Vec<Buf>, pub geos: Vec<Geo>, pub things: Vec<Thing>, pub crowds: Vec<crate::crowd::Crowd>, pub passes: Vec<Pass>, pub sun: [(V3, f64); 2], pub view: (V3, V3, f64), pub lamps: Vec<V3>, pub words: usize, pub sees: Vec<Vec<u32>>, pub layers: Vec<Layer> }
impl Table {
    pub fn read(packed: &[u8]) -> Table {
        let b = unpack(packed); let mut r = Rd { b: &b, at: 4 }; let mut t = Table::default(); let look = |r: &mut Rd| { let prog = r.uv(); let state = r.uv(); Look { prog, state, sets: r.many(|r| r.uv() as u32) } };
        t.names = r.many(|r| r.st().to_string()); r.uv(); t.lines = r.st().split('\n').map(String::from).collect(); t.progs = r.many(|r| Prog { text: [r.many(|r| r.uv() as u32), r.many(|r| r.uv() as u32)], at: r.many(|r| { let n = r.st().to_string(); format!("{} {}", n, r.u8()) }).join("\n") });
        t.sets = r.many(|r| { let name = r.uv(); let kind = r.u8(); Set { name, kind, v: r.many(|r| r.f()) } }); t.parts = r.many(|r| r.st().to_string()); t.packs = r.many(|r| r.many(|r| r.uv()));
        t.texs = r.many(|r| Tex { w: r.uv() as i32, h: r.uv() as i32, d: r.uv() as i32, ifmt: r.u32(), kind: r.u32(), levels: r.uv() as i32, flags: r.u8(), par: std::array::from_fn(|_| r.uv() as i32), f: r.u32(), ty: r.u32(), src: (r.u8(), r.uv(), r.uv()), mean: r.take(4).try_into().unwrap() });
        t.states = r.many(|r| std::array::from_fn(|_| r.sv() as i32)); t.bufs = r.many(|r| Buf { part: r.uv(), off: r.uv(), what: r.u8(), by: r.u8(), card: r.u8(), n: r.uv(), c: r.uv(), step: r.d(), at: 0, len: 0 });
        let mut end = vec![0usize; t.parts.len()]; for b in &mut t.bufs { b.len = match (b.what, b.by, b.card) { (1, _, 1) => b.n * 4, (1, _, _) => b.n * 2, (2, _, _) => b.n * b.c, (_, 0, k) => b.n * b.c * if k == 0 { 4 } else { 2 }, (_, _, 0) => b.n * b.c * 4, _ => b.n * 8 }; b.at = end[b.part]; end[b.part] += (b.len + 7) & !7; }
        t.geos = r.many(|r| Geo { mode: r.u8(), n: r.uv() as i32, many: r.uv() as i32, index: r.uv().checked_sub(1), at: r.many(|r| Attr { loc: r.u8(), size: r.u8(), buf: r.uv(), each: r.u8(), stride: r.uv() as i32, off: r.uv() as i32 }), multi: r.many(|r| { let q = (r.uv() as i32, r.uv() as i32); r.uv(); q }) });
        t.things = r.many(|r| { let (bit, id, order, mat, flags) = (r.uv(), r.uv(), r.f(), r.uv(), r.u8()); let m = M4(std::array::from_fn(|_| r.d())); let m = [m, if r.u8() == 1 { M4(std::array::from_fn(|_| r.d())) } else { m }]; let c = [r.d(), r.d(), r.d()]; let rad = r.d(); let geo = r.uv(); let main = [0, 1].map(|_| (r.u8() == 1).then(|| look(r))); let shade = (r.u8() == 1).then(|| { let g = r.uv(); (g, look(r)) }); Thing { bit, id, order, mat, flags, m, c, r: rad, geo, main, shade } });
        t.crowds = r.many(|r| crate::crowd::Crowd::read(r, &look)); for c in &mut t.crowds { c.mat = t.things[c.thing].mat; }
        t.passes = r.many(|r| if r.u8() == 1 { Pass::Mips(r.uv().checked_sub(1)) } else { let geo = r.uv(); let prog = r.uv(); let sets = r.many(|r| r.uv() as u32); let state = r.uv(); Pass::Draw { geo, look: Look { prog, state, sets }, tex: r.uv(), face: r.u8(), level: r.u8(), port: std::array::from_fn(|_| r.uv() as i32) } });
        t.sun = [0, 1].map(|_| ([r.d(), r.d(), r.d()], r.d())); t.view = ([r.d(), r.d(), r.d()], [r.d(), r.d(), r.d()], r.d()); t.lamps = r.many(|r| [r.d(), r.d(), r.d()]);
        t.words = r.uv(); let n = r.uv(); let mut last = vec![0u32; t.words]; for _ in 0..n { for q in &mut last { *q ^= r.u32(); } t.sees.push(last.clone()); }
        t.layers = r.many(|r| { let (y, step, x0, z0, nx, nz) = (r.f(), r.f(), r.f(), r.f(), r.uv(), r.uv()); let b = r.take(nx * nz * 2); Layer { y, step, x0, z0, nx, nz, cells: (0..nx * nz).map(|i| b[i] as u16 | (b[nx * nz + i] as u16) << 8).collect() } }); t
    }
    pub fn part_size(&self, p: usize) -> usize { self.bufs.iter().filter(|b| b.part == p).map(|b| b.at + ((b.len + 7) & !7)).max().unwrap_or(0) }
    // a part's file made ready for the card: every row of numbers where `at` says
    pub fn part(&self, p: usize, packed: &[u8]) -> Vec<u8> {
        let s = unpack(packed); let mut o = vec![0u8; self.part_size(p)];
        for b in self.bufs.iter().filter(|b| b.part == p) {
            let d = &mut o[b.at..b.at + b.len]; let s = &s[b.off..]; let n = b.n;
            match (b.what, b.by) {
                (1, _) => { let mut v = 0i32; for i in 0..n { v = v.wrapping_add(zig(s[i] as u32 | (s[n + i] as u32) << 8 | (s[2 * n + i] as u32) << 16)); if b.card == 1 { d[i * 4..i * 4 + 4].copy_from_slice(&(v as u32).to_le_bytes()); } else { d[i * 2..i * 2 + 2].copy_from_slice(&(v as u16).to_le_bytes()); } } }
                (_, 0) => { let w = b.len / n.max(1); for k in 0..w { let s = &s[k * n..(k + 1) * n]; if b.what == 2 && b.card == 1 { let mut v = 0u8; for i in 0..n { v = v.wrapping_add(s[i]); d[i * w + k] = v; } } else { for i in 0..n { d[i * w + k] = s[i]; } } } }
                (_, by) => { let by = by as usize; for k in 0..b.c { let s = &s[k * n * by..(k + 1) * n * by]; let mut v = 0i32; for i in 0..n {
                    let mut z = s[i] as u32 | (s[n + i] as u32) << 8 | (s[2 * n + i] as u32) << 16; if by == 4 { z |= (s[3 * n + i] as u32) << 24; } v = v.wrapping_add(zig(z)); let x = v as f64 * b.step;
                    match b.card { 0 => { let a = (i * b.c + k) * 4; d[a..a + 4].copy_from_slice(&(x as f32).to_le_bytes()); } 1 => { let a = i * 8 + k * 2; d[a..a + 2].copy_from_slice(&((x * 32767.0).round().clamp(-32767.0, 32767.0) as i16).to_le_bytes()); } _ => { let a = i * 8 + k * 2; d[a..a + 2].copy_from_slice(&((x * 65535.0).round().clamp(0.0, 65535.0) as u16).to_le_bytes()); } }
                } } if b.card == 2 && b.c == 3 { for i in 0..n { d[i * 8 + 6] = 255; d[i * 8 + 7] = 255; } } }
            }
        } o
    }
    pub fn seen(&self, e: V3) -> &[u32] {
        let y = e[1]; let i = if y < 6.0 { 0 } else if y < 12.0 { 1 } else if y <= 13.0 { 2 } else if y < 14.0 { 3 } else if y <= 22.0 { 4 } else if y <= 40.0 { 5 } else if y < 57.0 { 6 } else if y < 95.0 { 7 } else if y < 150.0 { 8 } else { 9 }; let l = &self.layers[i.min(self.layers.len() - 1)];
        let at = |v: f64, a: f32, n: usize| (((v as f32 - a) / l.step).floor().max(0.0) as usize).min(n - 1); &self.sees[l.cells[at(e[2], l.z0, l.nz) * l.nx + at(e[0], l.x0, l.nx)] as usize]
    }
}
