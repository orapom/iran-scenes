// Draws a place: what is in sight from the eye, its shadows, what a wet floor mirrors, in the order three.js draws, with the very shaders three.js hands the card. Asks for files as they are needed.
use crate::crowd::*; use crate::gl; use crate::math::*; use crate::rules::{self, Now}; use crate::table::*;
const DYN: [&str; 18] = ["projectionMatrix", "viewMatrix", "cameraPosition", "directionalLights[0].direction", "hemisphereLights[0].direction", "directionalShadowMatrix[0]", "directionalLightShadows[0].shadowBias", "directionalLightShadows[0].shadowMapSize", "fogDensity", "scale", "uPlain", "uNear[0]", "uTM", "modelMatrix", "modelViewMatrix", "normalMatrix", "isOrthographic", "gl_DrawID"];
const NONE: i32 = -2; const TEX: u8 = 32;
#[derive(Default, Clone)]
struct Program { id: u32, asked: bool, ready: bool, loc: Vec<i32>, last: Vec<u32>, unit: Vec<i8>, units: i8, dy: [i32; 18], view: u32 }
struct Cam { eye: V3, view: M4, proj: M4, no: u32, plain: f32 }
#[derive(Default)]
pub struct Play {
    pub t: Table, progs: Vec<Program>, parts: Vec<u8>, packs: Vec<u8>, here: Vec<bool>, bufs: Vec<u32>, vaos: Vec<u32>, texs: Vec<bool>, held: Vec<i64>, state: usize, prog: usize, views: u32, passed: bool, shade: Option<([f64; 5], M4, f64, i32)>, stale: bool, msize: (i32, i32), mseen: [f64; 17], mdrawn: bool, first: bool, small: bool, pub ask: Vec<(u8, u32)>, pub drawn: u32, pub triangles: u32, pub waits: u32, pub time: f64, near: [f32; 30], lamp_at: V3, fog: usize, turn: usize, was: V3, used: Vec<f64>,
}
// what is drawn: a thing of the table, or one person of a crowd near by (his outside, his inside)
#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
enum It { Thing(usize), Man(usize, usize, usize) }
type Item = (f32, usize, f64, usize, It, M4);
fn f3(v: V3) -> [f32; 3] { v.map(|x| x as f32) }
impl Play {
    pub fn new(t: Table, small: bool) -> Play { let (n, k, g, x, p, s, b) = (t.progs.len(), t.names.len(), t.geos.len(), t.texs.len(), t.parts.len(), t.packs.len(), t.bufs.len()); Play { progs: vec![Program { loc: vec![NONE; k], last: vec![0; k], unit: vec![-1; k], dy: [NONE; 18], ..Default::default() }; n], parts: vec![0; p], packs: vec![0; s], here: vec![false; x], bufs: vec![0; b], vaos: vec![0; g], texs: vec![false; x], used: vec![0.0; x], held: vec![-1; 32], state: usize::MAX, prog: usize::MAX, first: true, small, stale: true, fog: t.names.iter().position(|n| n == "fogColor").unwrap_or(usize::MAX), t, ..Default::default() } }
    fn want_part(&mut self, p: usize) { if self.parts[p] == 0 { self.parts[p] = 1; self.ask.push((0, p as u32)); } }
    fn want_pack(&mut self, p: usize) { if self.packs[p] == 0 { self.packs[p] = 1; self.ask.push((1, p as u32)); } }
    pub fn part_here(&mut self, p: usize) { self.parts[p] = 2; }
    // the next numbers of a part that has come go to the card, at most so many bytes at a time; true: all have, the page may let go of it
    pub fn send(&mut self, p: usize, mut most: usize) -> bool {
        for i in 0..self.t.bufs.len() { let b = &self.t.bufs[i]; if b.part != p || self.bufs[i] != 0 || b.what == 2 { continue; } self.bufs[i] = unsafe { gl::buffer(p as i32, b.at, b.len, (b.what == 1) as i32) }; if b.len >= most { return false; } most -= b.len; }
        for k in 0..self.t.texs.len() { let x = &self.t.texs[k]; if x.src.0 != 2 || self.here[k] || self.t.bufs[x.src.1].part != p { continue; } let b = &self.t.bufs[x.src.1]; unsafe { gl::sheet(k as i32, x.w, x.h, x.d, x.ifmt, x.kind, x.levels, x.flags as i32, x.par.as_ptr(), x.f, x.ty, p as i32, b.at, b.len); } self.here[k] = true; self.held.fill(-1); if b.len >= most { return false; } most -= b.len; }
        self.parts[p] = 3; self.stale = true; true
    }
    pub fn sheet_here(&mut self, k: usize) { self.here[k] = true; self.held.fill(-1); }
    // the drawn sheets that nothing has asked for the longest time go off the card, a pack at a time; false: none is that old. Their mean colours stand in should one come back, until they are painted anew
    pub fn let_go(&mut self, age: f64) -> bool {
        let old = (0..self.t.packs.len()).filter(|&p| self.t.packs[p].iter().any(|&k| self.here[k])).map(|p| (self.t.packs[p].iter().map(|&k| self.used[k]).fold(0.0, f64::max), p)).min_by(|a, b| a.0.partial_cmp(&b.0).unwrap()); let Some((t, p)) = old else { return false }; if self.time - t < age { return false; }
        for i in 0..self.t.packs[p].len() { let k = self.t.packs[p][i]; self.here[k] = false; unsafe { gl::drop(k as i32); } } self.packs[p] = 0; self.held.fill(-1); true
    }
    fn ask_program(&mut self, p: usize) { let q = &mut self.progs[p]; if q.asked { return; } q.asked = true; let d = &self.t.progs[p]; let text = |l: &Vec<u32>| { let mut s = String::with_capacity(l.len() * 40); for i in l { s.push_str(&self.t.lines[*i as usize]); s.push('\n'); } s }; let (v, f) = (text(&d.text[0]), text(&d.text[1])); q.id = unsafe { gl::program(v.as_ptr(), v.len(), f.as_ptr(), f.len(), d.at.as_ptr(), d.at.len()) }; }
    fn program_ready(&mut self, p: usize) -> bool { if self.progs[p].ready { return true; } self.ask_program(p); if unsafe { gl::program_ready(self.progs[p].id) } == 0 { return false; } self.progs[p].ready = true; true }
    // is everything of this shape on the card? what is not is asked for
    fn shape(&mut self, g: usize) -> bool {
        if self.vaos[g] != 0 { return true; } let mut ok = true; let mut need = vec![]; { let q = &self.t.geos[g]; for b in q.at.iter().map(|a| a.buf).chain(q.index) { if self.bufs[b] == 0 { ok = false; need.push(self.t.bufs[b].part); } } } for p in need { self.want_part(p); } if !ok { return false; }
        let q = &self.t.geos[g]; unsafe { let v = gl::vao(); for a in &q.at { let b = &self.t.bufs[a.buf]; let kind = if b.by == 0 { 0 } else { b.card as i32 }; gl::attr(a.loc as u32, self.bufs[a.buf], a.size as i32, kind, a.each as i32, if kind == 0 { a.stride } else { 8 }, a.off); } if let Some(i) = q.index { gl::bind_index(self.bufs[i]); } gl::bind_vao(0); self.vaos[g] = v; } true
    }
    // sheets of numbers must be there; drawn sheets are asked for, their mean colour stands in for them
    fn sheets(&mut self, l: &Look) -> bool {
        let mut ok = true; for s in &l.sets { let s = &self.t.sets[*s as usize]; if s.kind != TEX || s.v[0] < 0.0 { continue; } let k = s.v[0] as usize; self.used[k] = self.time; if self.here[k] { continue; } let x = &self.t.texs[k]; match x.src { (1, p, _) => { self.waits += 1; self.want_pack(p) } (2, b, _) => { ok = false; let p = self.t.bufs[b].part; self.want_part(p) } _ => {} } } ok
    }
    unsafe fn set(&mut self, l: &Look, plain: bool) {
        let q = &mut self.progs[l.prog]; if self.prog != l.prog { gl::use_program(q.id); self.prog = l.prog; } if self.state != l.state { gl::state(self.t.states[l.state].as_ptr()); self.state = l.state; }
        for &s in &l.sets { let d = &self.t.sets[s as usize]; let n = d.name;
            if d.kind == TEX { if q.unit[n] < 0 { q.unit[n] = q.units; q.units += 1; let name = &self.t.names[n]; let u = gl::uniform(q.id, name.as_ptr(), name.len()); if u >= 0 { gl::put(u, 33, [q.unit[n] as f32].as_ptr(), 1); } } let k = d.v[0] as i32; let u = q.unit[n] as usize; let mark = if k < 0 { -9 } else { k as i64 }; if self.held[u] != mark && k >= 0 { let x = &self.t.texs[k as usize]; gl::bind(u as i32, k, x.kind, x.mean.as_ptr()); self.held[u] = mark; } continue; }
            let fog = plain && n == self.fog; let mark = (s + 1) | (fog as u32) << 31; if q.last[n] == mark { continue; } q.last[n] = mark; if q.loc[n] == NONE { let name = &self.t.names[n]; q.loc[n] = gl::uniform(q.id, name.as_ptr(), name.len()); } if q.loc[n] >= 0 { if fog { let v: Vec<f32> = d.v.iter().map(|x| lin(*x as f64) as f32).collect(); gl::put(q.loc[n], 3, v.as_ptr(), 3); } else { gl::put(q.loc[n], d.kind as i32, d.v.as_ptr(), d.v.len()); } } }   // (in a mirror's picture the fog's colour is told in light's own numbers, as three.js does)
    }
    unsafe fn dynamic(&mut self, p: usize, c: &Cam, m: &M4, now: &Now, h: usize, scale: f64, tm: &M4) {
        let q = &mut self.progs[p]; if q.dy[0] == NONE { for (i, n) in DYN.iter().enumerate() { q.dy[i] = gl::uniform(q.id, n.as_ptr(), n.len()); } } let d = q.dy; let put = |i: usize, kind: i32, v: &[f32]| if d[i] >= 0 { gl::put(d[i], kind, v.as_ptr(), v.len()); };
        if q.view != c.no { q.view = c.no; put(0, 16, &c.proj.f32()); put(1, 16, &c.view.f32()); put(2, 3, &f3(c.eye)); put(3, 3, &f3(norm(c.view.dir(self.t.sun[h].0)))); put(4, 3, &f3(norm(c.view.dir([0., 1., 0.])))); if let Some((_, sm, bias, size)) = &self.shade { put(5, 16, &sm.f32()); put(6, 1, &[*bias as f32]); put(7, 2, &[*size as f32, *size as f32]); } put(8, 1, &[now.fog as f32]); put(9, 1, &[scale as f32]); put(10, 33, &[c.plain]); if d[11] >= 0 { put(11, 3, &self.near); } put(12, 16, &tm.f32()); }
        put(13, 16, &m.f32()); if d[14] >= 0 || d[15] >= 0 { let mv = c.view.times(m); put(14, 16, &mv.f32()); if d[15] >= 0 { put(15, 9, &mv.normal().map(|v| v as f32)); } }
    }
    unsafe fn strike(&mut self, g: usize) {
        let q = &self.t.geos[g]; gl::bind_vao(self.vaos[g]); let ix = q.index.map_or(0, |i| if self.t.bufs[i].card == 1 { 4 } else { 2 }); self.drawn += 1;
        if !q.multi.is_empty() { let n: Vec<i32> = q.multi.iter().map(|m| m.0).collect(); let o: Vec<i32> = q.multi.iter().map(|m| m.1 * ix).collect(); self.triangles += n.iter().sum::<i32>() as u32 / 3; gl::draw_multi(q.mode as i32, n.as_ptr(), o.as_ptr(), n.len() as i32, ix); return; } if q.mode == 4 { self.triangles += (q.n / 3 * q.many.max(1)) as u32; } gl::draw(q.mode as i32, q.n, ix, q.many);
    }
    // before the first picture: what gold and tile mirror, drawn by the card into small sheets
    fn passes(&mut self) -> bool {
        if self.passed { return true; } let ps = std::mem::take(&mut self.t.passes); let mut ok = true; for p in &ps { if let Pass::Draw { geo, look, .. } = p { ok &= self.shape(*geo) & self.program_ready(look.prog) & self.sheets(look); } }
        if ok { let mut made = vec![false; self.t.texs.len()]; for p in &ps { match p {
            Pass::Draw { geo, look, tex, face, level, port } => unsafe { if !made[*tex] { made[*tex] = true; self.make(*tex); } gl::into(3, *tex as i32, *face as i32, *level as i32); gl::port(port[0], port[1], port[2], port[3]); self.held.fill(-1); self.set(look, false); self.strike(*geo); }, Pass::Mips(Some(k)) if made[*k] => unsafe { gl::mips(*k as i32); self.held.fill(-1); }, _ => {} } } unsafe { gl::into(0, 0, 0, 0); } self.passed = true; self.drawn = 0; } self.t.passes = ps; ok
    }
    fn make(&mut self, k: usize) { let x = &self.t.texs[k]; if self.texs[k] { return; } self.texs[k] = true; self.here[k] = true; unsafe { gl::sheet(k as i32, x.w, x.h, x.d, x.ifmt, x.kind, x.levels, x.flags as i32, x.par.as_ptr(), x.f, x.ty, -1, 0, 0); } }
    fn seen(&self, e: V3, h: usize) -> Vec<usize> { let q = self.t.seen(e); (0..self.t.things.len()).filter(|&i| { let t = &self.t.things[i]; t.main[h].is_some() && q[t.bit >> 5] >> (t.bit & 31) & 1 == 1 }).collect() }
    fn seen_bit(&self, e: V3, i: usize) -> bool { let b = self.t.things[i].bit; self.t.seen(e)[b >> 5] >> (b & 31) & 1 == 1 }
    // asks for all that a picture from here needs; how much is still missing (0: it can be drawn whole)
    pub fn prepare(&mut self, e: V3, dir: V3, fov: f64, aspect: f64, h: usize) -> u32 {
        let now = rules::now(e); let view = M4::look_at(e, add(e, dir), [0., 1., 0.]).at(e[0], e[1], e[2]).inverse(); let planes = frustum(&M4::perspective(fov, aspect, now.near, now.far).times(&view)); let mut below = planes; if now.mirror { let v = M4::look_at([e[0], -e[1], e[2]], [e[0] + dir[0], -e[1] - dir[1], e[2] + dir[2]], [0., 1., 0.]).at(e[0], -e[1], e[2]).inverse(); below = frustum(&M4::perspective(fov, aspect, now.near, now.far).times(&v)); }
        let open = self.t.parts.iter().position(|p| p == "open").unwrap(); self.want_part(open); let things = std::mem::take(&mut self.t.things); self.t.things = things; let l = self.seen(e, h); let things = std::mem::take(&mut self.t.things); let mut miss = 0; self.waits = 0;
        for i in l { let t = &things[i]; if let Some((g, s)) = &t.shade { if !self.shape(*g) || !self.program_ready(s.prog) | !self.sheets(s) { miss += 1; } } if t.cull() && !sees(&planes, t.c, t.r) && !(now.mirror && t.mirrored() && sees(&below, t.c, t.r)) { continue; } let k = t.main[h].as_ref().unwrap(); if !self.shape(t.geo) { miss += 1; } if !self.sheets(k) { miss += 1; } if !self.program_ready(k.prog) { miss += 1; } } self.t.things = things;
        let mut crowds = std::mem::take(&mut self.t.crowds); for c in &mut crowds { if !self.seen_bit(e, c.thing) { continue; } c.levels(e, if self.small { 2 } else { 5 }); for p in &c.men { if p.lod < 2 && sees(&planes, [p.at[0], p.at[1] + 0.9, p.at[2]], 1.4) { let k = if p.lod == 0 { p.close } else { p.near }; for g in k { if !self.shape(g) { miss += 1; } } for l in c.looks.iter().map(|l| &l[h]) { if !self.program_ready(l.prog) | !self.sheets(l) { miss += 1; } } } } } self.t.crowds = crowds;
        if miss > 0 { let ps = std::mem::take(&mut self.t.passes); for p in &ps { if let Pass::Draw { geo, look, .. } = p { self.shape(*geo); self.ask_program(look.prog); } } self.t.passes = ps; miss += 1; } else if !self.passes() { miss += 1; } miss + self.waits   // (drawn only when no shader is being made any more: asking one anything waits for all)
    }
    // what stands round about but outside the picture is brought in after it, a few things a picture; then what is round the places a few steps on
    fn round(&mut self, list: &[usize], things: &[Thing], h: usize) { let n = list.len(); if n == 0 { return; } for k in 0..n.min(24) { let t = &things[list[(self.turn + k) % n]]; if let Some(l) = &t.main[h] { self.shape(t.geo); if !self.progs[l.prog].asked { self.ask_program(l.prog); } let w = self.waits; self.sheets(l); self.waits = w; } } self.turn = (self.turn + 24) % n; }
    pub fn idle(&mut self) { if self.progs.iter().any(|p| p.asked && !p.ready) { for i in 0..self.progs.len() { if self.progs[i].asked && !self.progs[i].ready && !self.program_ready(i) { return; } } } if let Some(i) = self.progs.iter().position(|p| !p.asked) { self.ask_program(i); } }
    fn sun(&self, n: &Now, h: usize) -> (M4, M4, f64) {
        let d = self.t.sun[h].0; let (y0, y1, metres, tall) = rules::SHADE; let (lo, hi) = ([n.mid[0] - n.half, y0, n.mid[2] - n.half], [n.mid[0] + n.half, y1, n.mid[2] + n.half]); let mid = mul(add(lo, hi), 0.5); let x = norm(cross([0., 1., 0.], d)); let y = cross(d, x); let (mut w, mut hh, mut z) = (0f64, 0f64, 0f64);
        for i in 0..8 { let c = sub([if i & 1 == 0 { lo[0] } else { hi[0] }, if i >> 1 & 1 == 0 { lo[1] } else { hi[1] }, if i >> 2 == 0 { lo[2] } else { hi[2] }], mid); w = w.max(dot(c, x).abs()); hh = hh.max(dot(c, y).abs()); z = z.max(dot(c, d).abs()); }
        let far = 1.0 + tall + 2.0 * z; let pos = add(mid, mul(d, 1.0 + tall + z)); let world = M4::look_at(pos, mid, [0., 1., 0.]).at(pos[0], pos[1], pos[2]); (world.inverse(), M4::ortho(-w, w, hh, -hh, 1.0, far), -metres / (far - 1.0))
    }
    // draws the things of the list that are ready and in the picture, in three.js's order
    fn many(&mut self, list: &[usize], things: &[Thing], crowds: &[Crowd], c: &Cam, now: &Now, h: usize, scale: f64, tm: &M4, start: V3, mirror: bool) {
        let pv = c.proj.times(&c.view); let planes = frustum(&pv); let mut solid: Vec<Item> = vec![]; let mut clear: Vec<Item> = vec![]; let real = self.t.view.0;
        for &i in list { let t = &things[i]; if mirror && !t.mirrored() { continue; } let crowd = crowds.iter().position(|c| c.thing == i); if crowd.is_none() && t.cull() && !sees(&planes, t.c, t.r) { continue; } let l = t.main[h].as_ref().unwrap();
            if let Some(k) = crowd { let q = &crowds[k]; let (fr, ba) = (&q.looks[0][h], &q.looks[1][h]); if self.program_ready(fr.prog) & self.program_ready(ba.prog) & self.sheets(fr) { for (n, p) in q.men.iter().enumerate() { if p.lod > 1 || !sees(&planes, [p.at[0], p.at[1] + 0.9, p.at[2]], 1.4) { continue; } if self.figure(p).is_none() { continue; } let z = pv.point(p.at)[2]; solid.push((0.0, q.mat, z, 0, It::Man(k, n, 0), p.m)); solid.push((0.001, q.mat, z, 0, It::Man(k, n, 1), p.m)); } } }
            let ok = self.shape(t.geo) & self.program_ready(l.prog); if !(ok & self.sheets(l)) { continue; }
            let m = if t.moves() { let e = t.m[h].0; t.m[h].at(e[12] - real[0] + start[0], e[13] - real[1] + start[1], e[14] - real[2] + start[2]) } else { t.m[h] }; let z = pv.point([m.0[12], m.0[13], m.0[14]])[2]; if t.clear() { clear.push((t.order, 0, -z, t.id, It::Thing(i), m)); } else { solid.push((t.order, t.mat, z, t.id, It::Thing(i), m)); } }
        let by = |a: &Item, b: &Item| a.0.partial_cmp(&b.0).unwrap().then(a.1.cmp(&b.1)).then(a.2.partial_cmp(&b.2).unwrap_or(std::cmp::Ordering::Equal)).then(a.3.cmp(&b.3)).then(a.4.cmp(&b.4)); solid.sort_by(by); clear.sort_by(by);
        for (_, _, _, _, i, m) in solid.into_iter().chain(clear) { match i {
            It::Thing(i) => { let t = &things[i]; let l = t.main[h].as_ref().unwrap(); unsafe { self.set(l, c.plain > 0.0); self.dynamic(l.prog, c, &m, now, h, scale, tm); if let Some(q) = crowds.iter().find(|c| c.thing == i) { self.far_off(t.geo, q, &planes); } else { self.strike(t.geo); } } }
            It::Man(k, n, back) => { let q = &crowds[k]; let p = &q.men[n]; let l = &q.looks[back][h]; let Some(g) = self.figure(p) else { continue }; unsafe { self.set(l, c.plain > 0.0); self.dynamic(l.prog, c, &things[q.thing].m[h], now, h, scale, tm); let m = p.m.f32(); for a in 0..4 { gl::plain(q.loc[0] + a, m[a as usize * 4..].as_ptr()); gl::plain(q.loc[1 + a as usize], p.d[a as usize * 4..].as_ptr()); } self.strike(g[back]); } }
        } }
    }
    // a figure's shapes if they are here: the full one, else the near one; both are asked for
    fn figure(&mut self, p: &Man) -> Option<[usize; 2]> { if p.lod == 0 && self.shape(p.close[0]) & self.shape(p.close[1]) { return Some(p.close); } if self.shape(p.near[0]) & self.shape(p.near[1]) { return Some(p.near); } None }
    // a crowd from afar: everyone not near, who is in the picture, at his level; nobody is missing while his near figure is on its way
    unsafe fn far_off(&mut self, g: usize, q: &Crowd, planes: &[([f64; 3], f64); 6]) {
        let (mut n, mut o) = (vec![], vec![]); let ix = self.t.geos[g].index.map_or(4, |i| if self.t.bufs[i].card == 1 { 4 } else { 2 });
        for p in &q.men { let here = p.lod < 2 && self.figure(p).is_some(); if here || !sees(planes, [p.at[0], p.at[1] + 0.9, p.at[2]], 1.4) { n.push(0); o.push(0); continue; } let (a, c) = p.tier[(p.lod.max(2) - 2) as usize]; n.push(c); o.push(a * ix); self.triangles += c as u32 / 3; }
        gl::bind_vao(self.vaos[g]); self.drawn += 1; gl::draw_multi(4, n.as_ptr(), o.as_ptr(), n.len() as i32, ix);
    }
    pub fn picture(&mut self, eye: V3, dir: V3, fov: f64, w: i32, h_: i32, h: usize, ms: f64) {
        self.drawn = 0; self.triangles = 0; self.waits = 0; self.time = ms; if !self.passes() { return; } self.state = usize::MAX; self.prog = usize::MAX; self.held.fill(-1);
        let now = rules::now(eye); let list = self.seen(eye, h); let things = std::mem::take(&mut self.t.things); let mut crowds = std::mem::take(&mut self.t.crowds); for c in &mut crowds { if list.contains(&c.thing) { c.levels(eye, if self.small { 2 } else { 5 }); } } let scale = h_ as f64 * 0.5; let shadow = self.t.texs.iter().position(|t| t.src.0 == 3).unwrap(); let mirror = self.t.texs.iter().position(|t| t.src.0 == 4);
        if now.indoors && sub(eye, self.lamp_at) != [0.0; 3] { self.lamp_at = eye; let mut l: Vec<(f64, V3)> = self.t.lamps.iter().map(|p| { let d = sub(*p, eye); (dot(d, d), *p) }).collect(); l.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap()); for i in 0..10 { let p = l.get(i).map_or([0.0, -999.0, 0.0], |q| q.1); for k in 0..3 { self.near[i * 3 + k] = p[k] as f32; } } }
        // the shadows, anew when the eye has gone a stretch, the hour changed or something new has come
        let key = [now.mid[0], now.mid[2], now.half, h as f64, now.indoors as i32 as f64]; if self.shade.as_ref().map_or(true, |s| s.0 != key) || self.stale {
            let size = match &self.shade { Some(s) => s.3, None => { self.here[shadow] = true; unsafe { gl::shadow(shadow as i32, if self.small { 2048 } else { 4096 }) } } }; let (v, p, bias) = self.sun(&now, h); let half = M4([0.5, 0., 0., 0., 0., 0.5, 0., 0., 0., 0., 0.5, 0., 0.5, 0.5, 0.5, 1.]); if self.shade.as_ref().map_or(true, |s| s.0[3] != key[3]) { self.mdrawn = false; } self.shade = Some((key, half.times(&p).times(&v), bias, size)); self.stale = false; self.views += 1;
            let c = Cam { eye: [0.0; 3], view: v, proj: p, no: self.views, plain: 0.0 }; let planes = frustum(&p.times(&v)); unsafe { gl::into(1, shadow as i32, 0, 0); gl::port(0, 0, size, size); gl::clear(0); }
            for &i in &list { let t = &things[i]; let Some((g, l)) = &t.shade else { continue }; if t.cull() && !sees(&planes, t.c, t.r) { continue; } if !(self.shape(*g) & self.program_ready(l.prog) & self.sheets(l)) { continue; } unsafe { self.set(l, false); self.dynamic(l.prog, &c, &t.m[h], &now, h, scale, &M4::ID); self.strike(*g); } } unsafe { gl::into(0, 0, 0, 0); } self.held.fill(-1); self.state = usize::MAX;
        }
        let world = M4::look_at(eye, add(eye, dir), [0., 1., 0.]).at(eye[0], eye[1], eye[2]); let view = world.inverse(); let proj = M4::perspective(fov, w as f64 / h_ as f64, now.near, now.far); let mut tm = M4::ID;
        // the wet floor's mirror (three.js Reflector over y = 0), kept while the eye all but stands still
        if let Some(k) = mirror { let floor = things.iter().find(|t| t.main[h].as_ref().map_or(false, |l| l.sets.iter().any(|s| { let s = &self.t.sets[*s as usize]; s.kind == TEX && s.v[0] == k as f32 }))); if let Some(f) = floor {
            let (mw, mh) = (((w as f64 * 0.34).round() as i32).max(256), ((h_ as f64 * 0.34).round() as i32).max(256)); if self.msize != (mw, mh) { self.msize = (mw, mh); unsafe { gl::mirror(k as i32, mw, mh); } self.here[k] = true; self.held.fill(-1); self.mdrawn = false; self.mseen = [1e9; 17]; }
            let (mv, mp, mt) = reflected(&world, &proj, now.far, f.m[h]); tm = mt; let e = &world.0; let mut moved = 0f64; for i in 0..15 { moved = moved.max((e[i] - self.mseen[i]).abs() * if i < 12 { 6.0 } else { 1.0 }); }
            if !now.mirror { if self.mdrawn || self.first { self.mdrawn = false; unsafe { gl::into(2, k as i32, 0, 0); gl::clear(1); gl::into(0, 0, 0, 0); } } }
            else if !self.mdrawn || moved >= 0.03 || proj.0[5] != self.mseen[15] || ms - self.mseen[16] >= 125.0 {
                for i in 0..15 { self.mseen[i] = e[i]; } self.mseen[15] = proj.0[5]; self.mseen[16] = ms; self.mdrawn = true; self.views += 1; let me = mv.inverse(); let ce = [me.0[12], me.0[13], me.0[14]]; let c = Cam { eye: ce, view: mv, proj: mp, no: self.views, plain: 1.0 };
                unsafe { gl::into(2, k as i32, 0, 0); gl::port(0, 0, mw, mh); gl::clear(1); } self.many(&list, &things, &crowds, &c, &now, h, scale, &tm, eye, true); unsafe { gl::into(0, 0, 0, 0); } self.held.fill(-1); self.state = usize::MAX;
            } } }
        self.views += 1; let c = Cam { eye, view, proj, no: self.views, plain: 0.0 }; unsafe { gl::into(0, 0, 0, 0); gl::port(0, 0, w, h_); gl::clear(1); } self.many(&list, &things, &crowds, &c, &now, h, scale, &tm, eye, false); unsafe { gl::bind_vao(0); } if !self.first { self.round(&list, &things, h); let d = sub(eye, self.was); let l = len(d); if l > 0.01 && l < 3.0 { let k = 9.0 / l; let on = self.seen([eye[0] + d[0] * k, eye[1], eye[2] + d[2] * k], h); self.round(&on, &things, h); } self.was = eye; }
        self.t.things = things; self.t.crowds = crowds; self.first = false;
    }
}
// the eye below the floor that sees what the floor mirrors, its projection cut at the floor, and the matrix that lays the picture on (three.js Reflector.js, its plane level)
fn reflected(world: &M4, proj: &M4, _far: f64, floor: M4) -> (M4, M4, M4) {
    let e = &world.0; let y = floor.0[13]; let n = [0.0, 1.0, 0.0]; let eye = [e[12], 2.0 * y - e[13], e[14]]; let look = [e[12] - e[8], e[13] - e[9], e[14] - e[10]]; let target = [look[0], 2.0 * y - look[1], look[2]]; let up = [e[4], -e[5], e[6]]; let _ = n;
    let w = M4::look_at(eye, target, up).at(eye[0], eye[1], eye[2]); let v = w.inverse(); let mut p = *proj; p.0[8] = -p.0[8]; p.0[12] = -p.0[12]; let half = M4([0.5, 0., 0., 0., 0., 0.5, 0., 0., 0., 0., 0.5, 0., 0.5, 0.5, 0.5, 1.]); let tm = half.times(&p).times(&v).times(&floor);
    let pn = v.dir([0., 1., 0.]); let at = v.point([floor.0[12], y, floor.0[14]]); let c = [pn[0], pn[1], pn[2], -dot(pn, at)]; let sg = |x: f64| if x > 0.0 { 1.0 } else if x < 0.0 { -1.0 } else { 0.0 }; let q = [(sg(c[0]) + p.0[8]) / p.0[0], (sg(c[1]) + p.0[9]) / p.0[5], -1.0, (1.0 + p.0[10]) / p.0[14]]; let k = 2.0 / (c[0] * q[0] + c[1] * q[1] + c[2] * q[2] + c[3] * q[3]);
    p.0[2] = c[0] * k; p.0[6] = c[1] * k; p.0[10] = c[2] * k + 1.0 - 0.003; p.0[14] = c[3] * k; (v, p, tm)
}
fn frustum(m: &M4) -> [([f64; 3], f64); 6] { let e = &m.0; let row = |r: usize, s: f64| { let n = [e[3] + s * e[r], e[7] + s * e[4 + r], e[11] + s * e[8 + r]]; let l = len(n); (mul(n, 1.0 / l), (e[15] + s * e[12 + r]) / l) }; [row(0, -1.0), row(0, 1.0), row(1, 1.0), row(1, -1.0), row(2, -1.0), row(2, 1.0)] }
fn sees(p: &[([f64; 3], f64); 6], c: V3, r: f64) -> bool { p.iter().all(|(n, d)| dot(*n, c) + d >= -r) }
