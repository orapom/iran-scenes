// What a scene does by itself, that is no matter of one surface: its colours by the hour (applyColors) and what follows the eye (update). One place a name; everything else stands in the table.
use crate::math::*; use crate::sky::air::*; use crate::sky::light::Light; use crate::sky::Sky;
#[derive(Clone, Copy, PartialEq, Default, Debug)] pub enum Which { #[default] Shrine, Nasir }
pub struct Now { pub near: f64, pub far: f64, pub fog: f64, pub lo: V3, pub hi: V3, pub bias: f64, pub mirror: bool, pub indoors: bool, pub mirror_size: Option<(i32, i32)>, pub always: bool }
pub const TALL: f64 = 60.0;   // how far the light stands behind its box
fn js_round(x: f64) -> f64 { (x + 0.5).floor() }
// what the hour gives: the fog's own colour, the sun's or moon's light, the sky's light from above and from below; near and far of a plain fog
pub struct Hour { pub fog: C, pub sun: C, pub above: C, pub below: C, pub range: Option<(f64, f64)> }
impl Which {
    pub fn of(id: i32) -> Which { if id == 1 { Which::Nasir } else { Which::Shrine } }
    pub fn begin(self, l: &mut Light) { match self { Which::Shrine => l.begin(229.5, [-0.45, 0.72, 0.4]), Which::Nasir => { let (a, e) = (0.24f64, 0.28f64); l.begin(142., [-a.sin() * e.cos(), e.sin(), -a.cos() * e.cos()]) } } }
    pub fn now(self, e: V3) -> Now {
        match self {
            Which::Shrine => { let court = |x0: f64, x1: f64, z0: f64, z1: f64| hypot((x0 - e[0]).max(0.0).max(e[0] - x1), (z0 - e[2]).max(0.0).max(e[2] - z1)) < 1.0; let k = ((e[1] - 15.0) / 60.0).clamp(0.0, 1.0); let (mx, mz) = (js_round(e[0] / 30.0) * 30.0, js_round((e[2] - 20.0) / 30.0) * 30.0); let h = if e[1] > 40.0 { 260.0 } else { 72.0 };
                Now { near: (e[1] * 0.03).clamp(0.12, 4.0), far: 5000.0, fog: 0.0011 + (0.0007 - 0.0011) * k, lo: [mx - h, -8., mz - h], hi: [mx + h, 44., mz + h], bias: 0.27, mirror: court(-52.25, 52.25, 0.0, 64.0) && e[1] < 12.0, indoors: e[1] < 12.0, mirror_size: None, always: false } }
            Which::Nasir => { let hall = e[0].abs() < 14.4 && e[2] > -6.77 && e[2] < 5.75 && e[1] < 5.6; Now { near: 0.05, far: 400., fog: 0., lo: [-30., -1., -46.], hi: [17., 14., 8.], bias: 0.04, mirror: !hall && e[1] > 0., indoors: false, mirror_size: Some((768, 256)), always: true } }
        }
    }
    pub fn hour(self, s: &Sky, l: &Light) -> Hour {
        let a = &s.air; let n = a.night;
        match self {
            Which::Shrine => { let lamp = smooth(4., -4., s.b.sun.alt); let fog = mixc(mixc(a.sky3, hex(0xd3dde8), 0.4 * (1. - n)), hex(0x121a2a), 0.7 * n); Hour { fog, sun: mul(mixc(hex(0xfff1dc), hex(0x8ea6d6), n), mixf(3.2, 0.3, n) * l.k), above: mul(mixc(hex(0xc6d2e2), hex(0x5d6478), lamp), mixf(1.55, 0.55, lamp) * l.open), below: mul(mixc(hex(0xcdc2ac), hex(0x5a4630), lamp), mixf(1.55, 0.55, lamp) * l.open), range: None } }
            Which::Nasir => { let day = 1. - n; let shade = Which::shade(l); let k = mixf(0.72, 0.8, n) * (1. + (shade - 1.) * day); Hour { fog: a.sky3, sun: mul(hex(0xfff1dc), 62. * day * l.k), above: mul(mixc(hex(0xb9bcc0), hex(0xa39d9f), n), k), below: mul(mixc(hex(0xb3a08c), hex(0x86706c), n), k), range: Some((200., 400.)) } }
        }
    }
    // no sun on the rugs: the eye opens to the glass's own light
    fn shade(l: &Light) -> f64 { 1. + 0.7 * (1. - l.k * smooth(0.3, 0.8, -Which::sun(l)[2])) }
    pub fn sun(l: &Light) -> V3 { let mut d = l.dir; if d[2].abs() < 0.02 { d[2] = if d[2] < 0. { -0.02 } else { 0.02 }; } d }
    // the set view: a slow breath, a little after the pointer (px, py: -1 to 1), another place on a tall screen: eye, direction, lens
    pub fn view(self, t: f64, asp: f64, px: f64, py: f64, base: (V3, V3, f64)) -> (V3, V3, f64) {
        let (c, l, f) = base; let breath = (t * 0.13).sin(); let mut eye = [c[0] + px * 0.9, c[1] + py * 0.35 + breath * 0.08, c[2]]; let mut look = [l[0] + px * 2.2, l[1] + py * 1.2, l[2]]; let mut fov = f * if asp < 0.8 { 1.3 } else { 1. };
        match self { Which::Shrine => if asp < 1. { eye[0] += 6.; eye[2] += 9.; look = [-4.5, 17., 0.]; fov = 80.; }, Which::Nasir => if asp < 0.8 { eye = [-9.5, 1.5 + breath * 0.04, 1.5]; look = [-5.2, 1.95, -4.]; fov = 74.; } } (eye, norm(sub(look, eye)), fov)
    }
    pub fn body(self) -> crate::walk::Body { use crate::walk::Body; match self { Which::Shrine => Body { r: 0.35, step: 0.5, top: 180., ends: [-266., 258., -398., 224.] }, Which::Nasir => Body { r: 0.3, step: 0.42, top: 48., ends: [-60., 36., -70., 30.] } } }
    pub fn up(self) -> f64 { match self { Which::Shrine => 25., Which::Nasir => 14. } }
    // numbers of the scene's own that follow where the sun stands, not only how high
    pub fn own(self, s: &Sky, l: &Light, put: &mut dyn FnMut(&str, &[f64])) { if self == Which::Nasir { let d = Which::sun(l); let day = 1. - s.air.night; put("uSun", &d); put("uFillK", &[0.72 * day * Which::shade(l)]); let h = hypot(d[0], d[2]); put("uN", &[-d[2] / h, 0., d[0] / h]); } }
}
// things shown only from some places: rule 10: from inside the prayer hall
pub fn hidden(rule: u8, e: V3) -> bool { rule == 10 && !(e[0].abs() < 14.4 && e[2] > -6.77 && e[2] < 5.75 && e[1] < 5.6) }
// the Nasir al-Mulk hall, for a new place of the sun d: where the windows' colours fall on the floor, softened (light.js bounceMap: 287 x 126 points of four bytes), and the corners of the beams (beams.js)
pub fn glow(d: V3, g: &(usize, usize, Vec<u8>)) -> (Vec<u8>, Vec<f32>) {
    let (nx, nz) = (287usize, 125usize); let (w, h) = (g.0, g.1); let mut a = vec![0f32; nx * nz * 3]; let rug = [0.53, 0.46, 0.41]; let li: Vec<f32> = (0..256).map(|v| (v as f64 / 255.).powf(2.2) as f32).collect();
    for j in 0..nz { for i in 0..nx { let (x, z) = (-14.35 + (i as f64 + 0.5) * 0.1, -6.82 + (j as f64 + 0.5) * 0.1); let t = (-6.82 - z) / d[2]; if t < 0. { continue; } let (hx, hy) = (x + d[0] * t, d[1] * t); let bx = (hx / 4.1 + 3.5).floor(); if !(0. ..=6.).contains(&bx) { continue; } let (u, v) = ((hx - (bx - 3.) * 4.1) / 3.06 + 0.5, hy / 4.3); if !(0. ..=1.).contains(&u) || !(0. ..=1.).contains(&v) { continue; } let (px, py) = ((((u + bx) / 7. * w as f64) as usize).min(w - 1), (((1. - v) * h as f64) as usize).min(h - 1)); for c in 0..3 { a[(j * nx + i) * 3 + c] = li[g.2[(py * w + px) * 3 + c] as usize] * rug[c]; } } }
    for _ in 0..2 { let soft = |a: &Vec<f32>, n: usize, m: usize, at: &dyn Fn(usize, usize) -> usize| { let mut b = vec![0f32; a.len()]; for j in 0..m { for i in 0..n { let (lo, hi) = (i.saturating_sub(3), (i + 3).min(n - 1)); for c in 0..3 { let s: f32 = (lo..=hi).map(|k| a[at(k, j) * 3 + c]).sum(); b[at(i, j) * 3 + c] = s / (hi - lo + 1) as f32; } } } b }; let b = soft(&a, nx, nz, &|i, j| j * nx + i); a = soft(&b, nz, nx, &|j, i| j * nx + i); }
    let mut o = vec![255u8; nx * nz * 4]; for k in 0..nx * nz { for c in 0..3 { o[k * 4 + c] = (a[k * 3 + c] * 510. + 0.5).min(255.) as u8; } } let l = 9. / hypot(d[0], d[2]); let q = mul(d, -l); let mut b = vec![]; let z = -6.80; for n in 0..7 { for k in 0..7 { let u = (n as f64 - 3.) * 4.1 + ((k as f64 + 0.5) / 7. - 0.5) * 2.96; let p = [[u, 0., z], [u, 4.3, z], [u + q[0], 4.3 + q[1], z + q[2]], [u + q[0], q[1], z + q[2]]]; for i in [0usize, 1, 2, 0, 2, 3] { b.extend(p[i].map(|v| v as f32)); } } } (o, b)
}
// the flag over the dome of the shrine of Imam Reza (dome.js update): 15 x 7 corners of a cloth of 2.6 x 1.6 m, held at one side: places and normals
pub fn cloth(t: f64) -> (Vec<f32>, Vec<f32>) {
    let mut p = vec![[0f64; 3]; 105]; for j in 0..7 { for i in 0..15 { let (x, y) = (i as f64 / 14. * 2.6, 0.8 - j as f64 / 6. * 1.6); let k = x / 2.6; p[j * 15 + i] = [x, y - k * k * 0.25, (x * 2.2 - t * 3.1).sin() * 0.22 * k + (y * 3. + t * 2.3).sin() * 0.05 * k]; } }
    let mut n = vec![[0f64; 3]; 105]; for j in 0..6 { for i in 0..14 { let (a, b, c, d) = (j * 15 + i, (j + 1) * 15 + i, (j + 1) * 15 + i + 1, j * 15 + i + 1); for q in [[a, b, d], [b, c, d]] { let f = cross(sub(p[q[2]], p[q[1]]), sub(p[q[0]], p[q[1]])); for k in q { n[k] = add(n[k], f); } } } }
    (p.iter().flatten().map(|v| *v as f32).collect(), n.iter().flat_map(|v| norm(*v)).map(|v| v as f32).collect())
}
// stones set up many times over, of which each shape is shown at its own distances (the columns of the Nasir al-Mulk hall): rule -> from, to, metres
pub fn stones(rule: u8) -> (f64, f64) { match rule { 1 => (0., 9.), 2 => (9., 1e9), 4 => (0., 5.), 5 => (5., 13.), _ => (0., 1e9) } }
