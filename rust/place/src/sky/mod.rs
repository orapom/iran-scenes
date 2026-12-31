// The shared sky: sun, moon, stars, clouds and the air's colours for a date, an hour and a weather. src/lib/sky.js (its driver), step for step; a library for every place.
// The page tells the day, the minute and the weather (its time bar is the site's own); what the shaders are told is worked out here and put down by name (Out): `put(tag, name, numbers)`,
// tag: '' for every surface of the place, else one of the sky's own things (tools/carry/page.js, tagOf()).
pub mod air; pub mod astro; pub mod kinds; pub mod light; pub mod weather;
use crate::math::*; use air::*; use astro::*; use kinds::*;
use std::collections::HashMap;

// numbers told to shaders by name; the order of telling is the same in every picture, so a name is looked up once only
#[derive(Default)]
pub struct Out { pub at: HashMap<(String, String), usize>, pub v: Vec<[f32; 16]>, pub n: Vec<u8>, pub age: Vec<u32>, i: usize, pub things: HashMap<&'static str, (bool, M4)> }
impl Out {
    pub fn begin(&mut self) { self.i = 0; }
    pub fn put(&mut self, tag: &str, name: &str, v: &[f64]) { let i = self.i; self.i += 1; let mut a = [0f32; 16]; for (q, x) in a.iter_mut().zip(v) { *q = *x as f32; } if i == self.v.len() { self.at.insert((tag.into(), name.into()), i); self.v.push(a); self.n.push(v.len() as u8); self.age.push(1); } else if self.v[i] != a { self.v[i] = a; self.age[i] = self.age[i].wrapping_add(1); } }
    pub fn thing(&mut self, tag: &'static str, on: bool, m: M4) { self.things.insert(tag, (on, m)); }
}
// what is known of the place (tools/carry/page.js writes it out of the site's own tables)
#[derive(Clone, Default)]
pub struct Where { pub lat: f64, pub lon: f64, pub heading: f64, pub lim: f64, pub sqm: f64, pub mw: f64, pub city: f64, pub bortle: f64, pub dry: bool, pub true_height: bool, pub exact: bool, pub sun_only: bool, pub floor: f64, pub cam: V3, pub look: V3, pub mist_base: f64, pub mist_height: f64, pub snow_line: f64, pub snow_blend: f64, pub wet_floor: f64, pub no_snow: bool }
#[derive(Clone, Default)]
pub struct Told { pub day: i64, pub minutes: f64, pub zone: f64, pub kind: usize, pub seed: u32, pub haste: f64, pub brought: bool, pub levels: [f64; 11] }   // levels: mist fog rain snow hail snowCover wetness wind storm dust windDir
struct Heap { rel0: f64, el: f64, dist: f64, w: f64, hw: f64, kind: usize, seed: i32, gate: f64 }
#[derive(Default)]
pub struct Sky {
    pub place: Where, pub told: Told, pub b: Bodies, pub air: Air, pub walk: f64, pub time: f64, sky_t: f64, key: (i64, usize, u32), wind: V2, off: V2, tint: C, heaps: Vec<Heap>, pub haze: f64,
    pub show: [V3; 2], pub real: [V3; 2], pub draw: [V3; 2], m_info: (f64, f64), m_draw: (f64, f64), hf: V3, right: V3, pitch: f64, pub wx: weather::Weather, pub clouds: Vec<f32>, pub heads: Vec<f32>, heads_of: Vec<(usize, i32, i64)>, pub heads_new: bool, pub clouds_n: usize, pub stars_new: Option<[f32; 5 * 7]>, stars_at: (i64, i64), pub fog_k: f64,
}
const SUNC: [(f64, u32); 8] = [(-3., 0xff4a18), (-1., 0xff6a2c), (1., 0xff9450), (3., 0xffb878), (7., 0xffd6a4), (15., 0xffecd0), (30., 0xfff4e4), (90., 0xfff8ec)]; const MOONC: [(f64, u32); 6] = [(-1., 0xff9a50), (1., 0xffb070), (4., 0xffd09a), (9., 0xffe6c4), (18., 0xf6efe2), (90., 0xeeece4)];
const D: f64 = 700.0; pub const HEAPS: usize = 28;
// light's numbers to the screen's (three.js tells the fog's colour so)
pub fn enc(c: C) -> C { c.map(|v| if v < 0.0031308 { v * 12.92 } else { 1.055 * v.powf(0.41666) - 0.055 }) }
fn wrap(x: f64) -> f64 { (x + 540.0) % 360.0 - 180.0 }
fn knee(x: f64, max: f64) -> f64 { let (a, k) = (x.abs(), 0.72 * max); if a <= k { x } else { x.signum() * (k + (max - k) * ((a - k) / (max - k)).tanh()) } }
pub fn chance(a: &mut i32) -> f64 { *a = a.wrapping_add(0x6D2B79F5); let s = *a; let mut t = (s ^ ((s as u32) >> 15) as i32).wrapping_mul(1 | s); t = t.wrapping_add((t ^ ((t as u32) >> 7) as i32).wrapping_mul(61 | t)) ^ t; ((t ^ ((t as u32) >> 14) as i32) as u32) as f64 / 4294967296.0 }
fn about(axis: V3, a: f64, v: V3) -> V3 { let (s, c) = a.sin_cos(); add(add(mul(v, c), mul(cross(axis, v), s)), mul(axis, dot(axis, v) * (1. - c))) }
impl Where { pub fn read(v: &[f64]) -> Where { let b = |i: usize| v[i] != 0.; Where { lat: v[0], lon: v[1], heading: v[2], lim: v[3], sqm: v[4], mw: v[5], city: v[6], bortle: v[7], dry: b(8), true_height: b(9), exact: b(10), sun_only: b(11), floor: v[12], cam: [v[13], v[14], v[15]], look: [v[16], v[17], v[18]], mist_base: v[19], mist_height: v[20], snow_line: v[21], snow_blend: v[22], wet_floor: v[23], no_snow: b(24) } } }
impl Sky {
    pub fn dir_of(&self, alt: f64, rel: f64) -> V3 { let (a, r) = (alt * RAD, rel * RAD); add(add(mul(self.hf, r.cos() * a.cos()), mul(self.right, r.sin() * a.cos())), [0., a.sin(), 0.]) }
    pub fn compass(&self, bearing: f64) -> V3 { self.dir_of(0., wrap(bearing - self.place.heading)) }
    pub fn kind(&self) -> &'static Kind { &KINDS[self.told.kind] }
    pub fn wind_back(&mut self, t: f64) { self.time = t; self.sky_t = t; }   // (for pictures beside the live scene)
    fn morning(&self) -> f64 { let h = self.told.minutes / 60.; (1. - smooth(8., 11., h)).max(0.75 * smooth(20., 24., h)) }
    pub fn start(&mut self, w: Where) { let f = norm(sub(w.look, w.cam)); self.pitch = f[1].clamp(-1., 1.).asin() / RAD; self.hf = norm([f[0], 0., f[2]]); self.right = [-self.hf[2], 0., self.hf[0]]; self.place = w; self.wx.begin(); self.heads = vec![0.; 11 * HEAPS * 4]; self.heads_of = vec![(9, 0, 0); HEAPS]; self.clouds = vec![0.; HEAPS * 8]; }
    // where a body is shown in the set view: its true height, turned into the picture when it stands outside; on foot at its true place
    fn shown(&self, b: Body, fov: f64, aspect: f64) -> (V3, f64, f64) {
        let rel = wrap(b.az - self.place.heading); if self.place.exact || self.walk == 1. { return (self.dir_of(b.alt, rel), rel, b.alt); } let vh = fov / 2.; let hh = ((vh * RAD).tan() * aspect).atan() / RAD; let mut r = if rel.abs() > 90. { rel.signum() * 180. - rel } else { rel }; r = knee(r, (hh - 10.).max(4.)); let top = (self.pitch + vh - 5.).max(6.);
        let mut a = if b.alt <= 0. || b.alt < 0.72 * top { b.alt } else { knee(b.alt, top) }; if self.walk > 0. { let e = smooth(0., 1., self.walk); r += wrap(rel - r) * e; a += (b.alt - a) * e; } (self.dir_of(a, r), r, a)
    }
    // before the place's own colours: the bodies, the air. away: 0 in the set view, 1 on foot, 2 at once
    pub fn colours(&mut self, dt: f64, away: u8, fov: f64, aspect: f64) {
        let to = (away > 0) as i32 as f64; if self.walk != to { self.walk = if away == 2 { to } else { (self.walk + (to - self.walk).signum() * dt / 1.2).clamp(0., 1.) }; }
        let mut wx = std::mem::take(&mut self.wx); wx.tick(dt, self); self.wx = wx;
        let t = self.told.clone(); self.b = bodies(t.day, t.minutes, t.zone, self.place.lat, self.place.lon); let k = self.kind(); let key = (t.day, t.kind, t.seed); if key != self.key { self.key = key; self.draw_weather(); }
        let at = (t.day, (t.minutes / 120.).floor() as i64); if at != self.stars_at { self.stars_at = at; self.stars_new = Some(wanderers(self.b.d)); }
        let h = self.place.heading; self.real = [self.dir_of(self.b.sun.alt, wrap(self.b.sun.az - h)), self.dir_of(self.b.moon.alt, wrap(self.b.moon.az - h))]; self.show[0] = self.shown(self.b.sun, fov, aspect).0; let m = self.shown(self.b.moon, fov, aspect); self.show[1] = m.0; self.m_info = (m.1, m.2);
        self.haze = k.haze * if self.place.dry { mixf(1., 0.3, night_of(self.b.sun.alt)) } else { 1. }; let mut a = air(&self.b, self.tint, self.haze); let c = self.place.city * a.night;
        if c > 0. { let (g, m) = (0.94 * c, 1. + 0.25 * a.moonlight); a.sky3 = mixc(a.sky3, mul(hex(0x141821), m), g); a.sky2 = mixc(a.sky2, mul(hex(0x0a0d14), m), g); a.sky1 = mixc(a.sky1, mul(hex(0x06080d), m), g); }
        if k.dim > 0. { a.grade = mixc(a.grade, [0.86, 0.88, 0.92], k.dim * (1. - a.night)); } self.wx.grade(&mut a); self.air = a;
        self.fog_k = (1. + (k.fog.min(if self.wx.own_sky && k.morning { 1.25 } else { 99. }) - 1.) * if k.morning && !self.wx.own_sky { self.morning() } else { 1. }) * self.wx.fog_k();
    }
    fn draw_weather(&mut self) {
        let k = self.kind(); let mut s = (self.told.seed ^ 0x9e37) as i32; let mut r = || chance(&mut s); let (d, v) = (r() * TAU, 0.004 + r() * 0.01); self.wind = [d.cos() * v, d.sin() * v]; self.off = [r() * 500., r() * 500.]; self.tint = hex(k.tint); self.heaps.clear();
        for q in k.shapes { for _ in 0..q.n { let dist = q.far.0 + r().powf(0.7) * (q.far.1 - q.far.0); let w = (q.w.0 + r() * (q.w.1 - q.w.0)) / dist; let el = self.place.floor + q.base.atan2(dist) / RAD * (1. - self.place.floor / 25.); let rel0 = r() * 2. - 1.; let hw = q.hw.0 + r() * (q.hw.1 - q.hw.0); let seed = (r() * 997.).floor() as i32 + 1; let gate = r(); self.heaps.push(Heap { rel0, el, dist, w, hw, kind: q.kind, seed, gate }); } }
        self.heaps.sort_by(|a, b| b.dist.partial_cmp(&a.dist).unwrap());
    }
    // on foot both stand where the light comes from, so that shadows fall away from them
    fn settle(&mut self, lit: Option<V3>) {
        self.draw = self.show; self.m_draw = self.m_info; if self.place.sun_only && !self.place.exact { self.draw[0] = self.real[0]; } if self.walk == 0. { return; } let e = smooth(0., 1., self.walk); let lit = lit.and_then(|l| if hypot(l[0], l[2]) < 0.05 { None } else { Some(dot(l, self.right).atan2(dot(l, self.hf)) / RAD) });
        let go = |d: V3, b: Body, share: f64| { let r0 = dot(d, self.right).atan2(dot(d, self.hf)) / RAD; let a0 = d[1].clamp(-1., 1.).asin() / RAD; let mut r1 = wrap(b.az - self.place.heading); if let Some(l) = lit { let off = wrap(l - r1); r1 += off * share * smooth(1., 3., off.abs()); } (r0 + wrap(r1 - r0) * e, a0 + (b.alt - a0) * e) };
        let s = go(self.draw[0], self.b.sun, 1.); let m = go(self.draw[1], self.b.moon, smooth(-3., -6., self.b.sun.alt)); self.draw = [self.dir_of(s.1, s.0), self.dir_of(m.1, m.0)]; self.m_draw = m;
    }
    fn cloud_light(&self, alt: f64, dark: f64) -> (C, C) {
        let a = &self.air; let n = a.night; let lit = add(mul(table(&SUNC, alt), smooth(-2.5, 3., alt) * (0.95 - 0.25 * dark)), mul([0.55, 0.6, 0.72], 0.25 * a.moonlight * n)); let mut m = add(mul(mixc(a.sky2, a.sky1, 0.4), 0.35), mul([0.08, 0.08, 0.085], 1. - n)); m = add(m, mul(a.sky3, 0.15)); (lit, add(m, mul(hex(0x5c4a3e), 0.22 * self.place.city * n)))
    }
    // the sky's own things and what their shaders are told; lit: where the place's light comes from, if there is any
    pub fn things(&mut self, o: &mut Out, dt: f64, cp: V3, fov: f64, aspect: f64, px: f64, lit: Option<V3>, size: (f64, f64)) {
        self.settle(lit); self.time += dt; self.sky_t += dt * (1. + self.told.haste * 60. / 400.); let (k, a, b) = (self.kind(), self.air, self.b); let hide = self.wx.hide(); let tele = (fov / 2. * RAD).tan() / (22. * RAD).tan(); let lens = tele.clamp(0.35, 1.); let sl = if self.place.sun_only { tele.clamp(0.05, 1.) } else { lens };
        let (sa, ma) = (b.sun.alt, b.moon.alt); let up = smooth(-1.2, 0.6, sa) * (1. - k.dim * 0.5) * (1. - 0.95 * hide); let c = table(&SUNC, sa); let sat = add(mul(self.draw[0], D), cp); let on = up > 0.01; let sc = |x: f64, y: f64| M4::scale(x, y, x);
        o.thing("sun", on, sc(sl, sl * (1. - 0.18 * smooth(6., 0., sa))).at(sat[0], sat[1], sat[2])); o.put("sun", "diffuse", &mixc(c, [1., 0.99, 0.96], smooth(10., 40., sa))); o.put("sun", "opacity", &[up]);
        let g = D * 0.05 * sl * (1. + 0.6 * smooth(8., 0., sa)); o.thing("glare", on, sc(g, g).at(sat[0], sat[1], sat[2])); o.put("glare", "diffuse", &c); o.put("glare", "opacity", &[0.9 * up]); let g = D * 0.4 * sl; o.thing("wide", on, sc(g, g).at(sat[0], sat[1], sat[2])); o.put("wide", "diffuse", &mul(c, 0.9)); o.put("wide", "opacity", &[(0.08 + 0.1 * smooth(10., 0., sa) + 0.03 * k.haze) * up]);
        // the moon, its lit side toward the sun
        let mu = smooth(-1., 0.8, ma); let up3 = [0., 1., 0.]; let q = -(self.m_draw.0 - wrap(b.moon.az - self.place.heading)) * RAD; let mut ld = about(up3, q, self.real[0]); let m1 = about(up3, q, self.real[1]); ld = about(norm(cross(m1, up3)), (self.m_draw.1 - ma) * RAD, ld); let day = 1. - a.night;
        o.put("moon", "L", &ld); o.put("moon", "tint", &table(&MOONC, ma)); o.put("moon", "bright", &[mixf(1., 0.9, day)]); o.put("moon", "day", &[day]); o.put("moon", "earth", &[0.06 * (1. - b.illum).powi(3) * a.night]); o.put("moon", "opacity", &[mu * mixf(1., 0.75, day * smooth(-6., 10., sa)) * (1. - 0.95 * hide)]);
        let mat = add(mul(self.draw[1], D), cp); let big = lens * (1. + 0.15 * smooth(12., 0., ma)); let seen = mu > 0.01 && b.illum > 0.004; let turn = M4::rot_x(0.25).times(&M4::rot_y(-0.6)).times(&M4([0.1f64.cos(), 0.1f64.sin(), 0., 0., -0.1f64.sin(), 0.1f64.cos(), 0., 0., 0., 0., 1., 0., 0., 0., 0., 1.])); o.thing("moon", seen, turn.times(&M4::scale(big, big, big)).at(mat[0], mat[1], mat[2]));
        let g = D * 0.1 * lens * (1. + self.haze); o.thing("halo", seen && a.night > 0.05, sc(g, g).at(mat[0], mat[1], mat[2])); o.put("halo", "diffuse", &mul(mixc(hex(0xe4e6e0), hex(0xe6e2cf), a.night), 0.6)); o.put("halo", "opacity", &[0.32 * a.night * b.illum.powf(1.5) * mu]);
        // the dome
        o.thing("dome", true, M4::move_to(cp[0], cp[1], cp[2])); let p = |o: &mut Out, n: &str, v: &[f64]| o.put("dome", n, v); for (n, v) in [("top", a.sky1), ("mid", a.sky2), ("bot", a.sky3), ("glow", a.glow), ("sunCol", a.sun), ("sun2", a.sun2), ("sun3", a.sun3), ("sunDir", self.draw[0]), ("moonDir", self.draw[1])] { p(o, n, &v); }
        for (n, v) in [("glowK", a.glowk), ("glowW", a.gloww), ("sunK", a.sunk), ("belt", a.belt), ("night", a.night), ("sunUp", up * (1. - a.night)), ("lens", if sa > -4. { sl } else { lens }), ("moonK", a.night * b.illum * b.illum * mu), ("hazeK", self.haze), ("city", self.place.city * a.night)] { p(o, n, &[v]); }
        // stars: from the equator's sky into this view
        let (th, ph, h0) = (b.lst * RAD, self.place.lat * RAD, self.place.heading * RAD); let e = add(mul(self.hf, h0.sin()), mul(self.right, h0.cos())); let n = add(mul(self.hf, h0.cos()), mul(self.right, -h0.sin()));
        let rm = M4([-th.sin(), -ph.sin() * th.cos(), ph.cos() * th.cos(), 0., th.cos(), -ph.sin() * th.sin(), ph.cos() * th.sin(), 0., 0., ph.cos(), ph.sin(), 0., 0., 0., 0., 1.]); let eq = M4::basis(e, n, up3).times(&rm).at(cp[0], cp[1], cp[2]);
        let dark = smooth(-4., -16., sa); let base = 10f64.powf(-0.4 * self.place.sqm); let ratio = (base + 10f64.powf(-0.4 * 18.4) * a.moonlight.powf(1.4)) / base; let nl = self.place.lim - 1.25 * ratio.log10() - 1.2 * self.haze; let nm = self.place.mw * ratio.powf(-0.42) * (1. - 0.7 * self.haze); let dense = self.place.mw * (0.45 + 0.55 * ratio.powf(-0.35)) * (1. - self.haze); let boost = 0.85 * dense;
        let l = &self.wx.cur; let murk = (l[1] + l[2] + l[3] + l[9] + l[0] * 0.4).min(1.); let lim = mixf(0.5, nl + 1.7 * dense, dark) - k.dim * 2. - murk * 5.; let vis = smooth(-2., -7., sa) * (1. - hide); let mv = dark * nm * (1. - hide);
        o.thing("stars", vis > 0.003, eq); o.thing("milky", mv > 0.003, eq); for (n, v) in [("time", self.time), ("lim", lim), ("vis", vis), ("px", px), ("boost", boost)] { o.put("stars", n, &[v]); } o.put("milky", "vis", &[mv * (1. + 1.4 * boost)]);
        // clouds in layers, then those with a shape
        let sun_h = |h: f64| sa + (2. * h / 6371.).sqrt() / RAD; o.thing("layers", true, M4::move_to(cp[0], cp[1], cp[2])); o.put("layers", "sunDir", &self.draw[0]); o.put("layers", "moonDir", &self.draw[1]); o.put("layers", "horizon", &a.sky3); o.put("layers", "halo", &[k.halo]); o.put("layers", "sunVis", &[smooth(-1., 4., sa)]); o.put("layers", "moonVis", &[a.night * b.illum * mu * (1. - hide)]); o.put("layers", "lens", &[lens]); let fm = if k.morning { if self.wx.own_sky { 1. } else { self.morning() } } else { 1. };
        for i in 0..3 { let (na, nb, nl, nm) = (["A0", "A1", "A2"][i], ["B0", "B1", "B2"][i], ["lit0", "lit1", "lit2"][i], ["amb0", "amb1", "amb2"][i]); let q = &k.layers[i]; let s = self.sky_t * (1. + i as f64 * 0.6); let (li, am) = if q.kind == 0 { ([0.; 3], [0.; 3]) } else { let (l, m) = self.cloud_light(sun_h(q.h), q.dark); (l, add(m, [self.wx.flash * 0.9; 3])) };
            if q.kind == 0 { o.put("layers", na, &[0., 1., 0., 0.]); o.put("layers", nb, &[0., 0., 1., 0.]); } else { o.put("layers", na, &[q.kind as f64, q.h, q.cov * if i == 0 { fm } else { 1. }, q.den]); o.put("layers", nb, &[self.off[0] + self.wind[0] * s, self.off[1] + self.wind[1] * s, q.sc, q.dark]); } o.put("layers", nl, &li); o.put("layers", nm, &am); }
        let hr = self.told.minutes / 60.; let f = if k.diurnal { smooth(9., 13., hr) * (1. - smooth(17.5, 20., hr)) } else { 1. }; let hh = ((fov / 2. * RAD).tan() * aspect).atan() / RAD + 12.; let mut n = 0; self.heads_new = false;
        for i in 0..self.heaps.len() { let s = &self.heaps[i]; let g = ((f - s.gate * 0.85) * 4.).clamp(0., 1.); if g <= 0. || n == HEAPS { continue; } let rel = s.rel0 * hh + (self.sky_t * 0.02 * if self.wind[0] > 0. { 1. } else { -1. }) % (2. * hh); let d = self.dir_of(s.el, (rel + hh).rem_euclid(2. * hh) - hh); let hw = s.hw * (0.6 + 0.4 * g); let v = [d[0], d[1], d[2], s.dist, s.w * (0.55 + 0.45 * g), hw, s.kind as f64, s.seed as f64]; for j in 0..4 { self.clouds[n * 4 + j] = v[j] as f32; self.clouds[HEAPS * 4 + n * 4 + j] = v[4 + j] as f32; } let key = (s.kind, s.seed, (hw * 1000.).round() as i64); if self.heads_of[n] != key { self.heads_of[n] = key; self.heads_new = true; heads(&mut self.heads[n * 44..n * 44 + 44], s.kind, s.seed, hw); } n += 1; }
        self.clouds_n = n; o.thing("heaps", n > 0, M4::ID); let (li, am) = self.cloud_light(sun_h(1.8), 0.4); for (nm, v) in [("sunDir", self.draw[0]), ("horizon", a.sky3), ("lit", li), ("amb", am), ("base", mul(am, 0.8))] { o.put("heaps", nm, &v); } o.put("heaps", "time", &[self.time]);
        o.put("", "uSkyGrade", &a.grade); let mut wx = std::mem::take(&mut self.wx); wx.things(o, self, cp, size); self.wx = wx;
    }
}
fn bv(b: f64) -> [f64; 3] { let k = [[-0.3, 0.66, 0.75, 1.], [0., 0.84, 0.9, 1.], [0.4, 1., 0.98, 0.95], [0.8, 1., 0.91, 0.78], [1.2, 1., 0.83, 0.64], [1.7, 1., 0.74, 0.5]]; for w in k.windows(2) { if b <= w[1][0] { let t = (b - w[0][0]) / (w[1][0] - w[0][0]); return std::array::from_fn(|j| w[0][j + 1] + (w[1][j + 1] - w[0][j + 1]) * t); } } [1., 0.74, 0.5] }
// the five planets as stars: place, colour, brightness
fn wanderers(d: f64) -> [f32; 35] { let mut o = [0f32; 35]; for (i, (ra, dec, mag)) in planets(d).into_iter().enumerate() { let (a, e) = (ra * RAD, dec * RAD); let v = [e.cos() * a.cos() * 800., e.cos() * a.sin() * 800., e.sin() * 800.]; let c = bv([0.9, 0.75, 1.4, 0.85, 1.05][i]); for j in 0..3 { o[i * 3 + j] = v[j] as f32; o[15 + i * 3 + j] = c[j] as f32; } o[30 + i] = mag as f32; } o }
// the big heads of a cloud (src/lib/sky/puffs.js, makeHeads)
fn heads(o: &mut [f32], kind: usize, seed: i32, hw: f64) {
    let mut s = seed.wrapping_mul(7919); let h = hw * 2.; for i in 0..11 { let (a, b, c) = (chance(&mut s), chance(&mut s), chance(&mut s)); let f = i as f64; let (mut x, mut y, mut r, mut q) = (0., 0., 0., 1.);
        match kind { 0 => { let t = (f + 0.2 + 0.6 * a) / 11. * 2. - 1.; let e = 1. - t * t; r = (0.2 + 0.2 * c) * (0.55 + 0.6 * e); x = t * 0.74; y = 0.1 + (0.25 + 0.75 * b) * e * (h * 0.95 - r - 0.1).max(0.05); } 1 => { r = (0.36 + c * 0.2) * (1. - f / 26.); x = (a - 0.5) * 0.95 * (1. - f / 13.); y = 0.1 + f / 10. * (h * 0.9 - r - 0.1); }
            2 => if i < 7 { r = 0.32 + c * 0.24; x = (a - 0.5) * 0.7; y = f / 7. * h * 0.72 + 0.2; } else { r = 0.5 + c * 0.2; x = (a - 0.5) * 1.1 + 0.1; y = h * (0.84 + b * 0.05); q = 4.5; }, _ => if i < 4 { r = 0.92 - f * 0.16 - c * 0.1; x = (a - 0.5) * 0.25; y = 0.25 + f * 0.22 * h / 0.9; q = 7. + b * 3.; } }
        for (j, v) in [x, y, r, q].into_iter().enumerate() { o[i * 4 + j] = v as f32; } }
}
