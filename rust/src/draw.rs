// The drawing: the shadow picture once, then every picture: what is in sight, sorted as three.js sorts, with the very shader texts three.js hands the card (rust/shaders/).
use crate::gl; use crate::layout::*; use crate::math::*; use crate::parts::{columns, light}; use crate::scene::*;

const LINES: &str = include_str!("../shaders/shaders.txt"); static ORDER: &[u8] = include_bytes!("../shaders/shaders.bin"); static TABLE: &[u8] = include_bytes!("../data/dfg.bin");
macro_rules! names { ($($id:ident = $n:literal),* $(,)?) => { #[allow(non_camel_case_types, dead_code)] #[derive(Clone, Copy)] enum U { $($id),* } const NAMES: &[&str] = &[$($n),*]; } }
names! { model = "modelMatrix", mv = "modelViewMatrix", proj = "projectionMatrix", view = "viewMatrix", nm = "normalMatrix", eye = "cameraPosition", ortho = "isOrthographic", uvm = "mapTransform", uve = "emissiveMapTransform", opacity = "opacity", map = "map", diffuse = "diffuse", emissive = "emissive", rough = "roughness", metal = "metalness", alpha = "alphaTest",
    sh_i = "directionalLightShadows[0].shadowIntensity", sh_b = "directionalLightShadows[0].shadowBias", sh_n = "directionalLightShadows[0].shadowNormalBias", sh_r = "directionalLightShadows[0].shadowRadius", sh_s = "directionalLightShadows[0].shadowMapSize", sh_m = "directionalShadowMatrix[0]", sh_t = "directionalShadowMap[0]", receive = "receiveShadow",
    sun_d = "directionalLights[0].direction", sun_c = "directionalLights[0].color", he_d = "hemisphereLights[0].direction", he_s = "hemisphereLights[0].skyColor", he_g = "hemisphereLights[0].groundColor", exposure = "toneMappingExposure", dfg = "dfgLUT", fog_n = "fogNear", fog_f = "fogFar",
    s_sun = "uSun", s_z = "uWinZ", s_w = "uWinW", s_c = "uWinCrown", s_p = "uPitch", s_on = "uSunOn", s_gk = "uGlassK", s_bk = "uBounceK", s_fk = "uFillK", s_lk = "uLampK", s_fc = "uFillCol", s_lc = "uLampCol", s_l = "uLamps[0]", s_bm = "uBM", s_os = "uOutSun", s_sk = "uSkyK", s_flk = "uFloodK", s_sc = "uSkyCol", s_flc = "uFloodCol", s_flp = "uFloodP[0]", s_flq = "uFloodC[0]",
    t_glass = "tGlass", t_bounce = "tBounce", t_light = "tLight", t_lighto = "tLightO", t_em = "emissiveMap", t_arch = "tArch", t_dots = "tDots", t_domem = "tDomeM", t_dome = "tDome", t_domes = "tDomeS", t_net = "tNet", t_q = "tQ", t_n = "tN", t_p = "tP", t_w = "tW", blow = "uBlow", tint = "uTint", wear = "uWear", b_n = "uN", b_k = "uBeamK" }

// which unit each fixed sheet lies on; the surface's own sheet is on MAP
const MAP: i32 = 4; const UNITS: &[(U, i32, i32)] = &[(U::sh_t, 0, -3), (U::dfg, 1, -2), (U::t_glass, 2, Sheet::Light as i32), (U::t_light, 2, Sheet::Light as i32), (U::t_lighto, 2, Sheet::Light as i32), (U::t_em, 2, Sheet::Light as i32), (U::t_bounce, 3, -1), (U::t_arch, 5, Sheet::ArchFloral as i32), (U::t_dots, 6, Sheet::Dots as i32), (U::t_domem, 7, Sheet::DomeFloral as i32), (U::t_dome, 7, Sheet::DomeFloral as i32),
    (U::t_domes, 8, Sheet::DomeBrick as i32), (U::t_net, 9, Sheet::Net as i32), (U::t_q, 10, Sheet::Qibla as i32), (U::t_n, 11, Sheet::PanelNorth as i32), (U::t_p, 12, Sheet::PanelMihrab as i32), (U::t_w, 13, Sheet::PanelWest as i32)];

struct Program { id: u32, at: Vec<i32>, still: bool, frame: u32, hour: u32, mat: usize }
impl Program { fn u(&self, u: U) -> i32 { self.at[u as usize] } }
struct Shape { vao: u32, many: u32, first: i32, count: i32, index: i32, ball: (V3, f64) }
#[derive(Default)]
pub struct Renderer { programs: Vec<Program>, shapes: Vec<Shape>, shadow: Option<(M4, M4, i32)>, shaded: bool, frame: u32, hour_no: u32, night: f64, now: Option<light::Hour>, pub short: bool, frames: u32, pub drawn: u32, pub triangles: u32 }

fn f3(v: V3) -> [f32; 3] { v.map(|x| x as f32) }
unsafe fn p3(l: i32, v: V3) { if l >= 0 { gl::u3f(l, v[0] as f32, v[1] as f32, v[2] as f32); } }
unsafe fn p1(l: i32, v: f64) { if l >= 0 { gl::u1f(l, v as f32); } }
unsafe fn p4(l: i32, m: &M4) { if l >= 0 { gl::m4(l, m.f32().as_ptr()); } }

impl Renderer {
    // every shader asked for at once: the card makes them side by side
    pub fn shaders(&mut self) {
        let lines: Vec<&str> = LINES.split('\n').collect(); let mut at = 0; let mut next = || { let v = u16::from_le_bytes([ORDER[at], ORDER[at + 1]]); at += 2; v as usize }; let mut text = || { let n = next(); let mut s = String::with_capacity(64 << 10); for _ in 0..n { s.push_str(lines[next()]); s.push('\n'); } s };
        for _ in 0..PROGS { let (v, f) = (text(), text()); let id = unsafe { gl::program(v.as_ptr(), v.len(), f.as_ptr(), f.len()) }; self.programs.push(Program { id, at: vec![], still: false, frame: 0, hour: 0, mat: usize::MAX }); } unsafe { gl::table(TABLE.as_ptr(), 16, 16); }
    }
    pub fn shaders_left(&self) -> usize { self.programs.iter().filter(|p| unsafe { gl::program_ready(p.id) } == 0).count() }
    // a mesh's numbers go to the card and are let go of here
    pub fn send(&mut self, m: &mut Mesh) {
        let g = std::mem::take(&mut m.geo); let mut ball = g.ball(); unsafe {
            let vao = gl::vao(); let put = |at: u32, a: &Vec<f32>, n: i32| if !a.is_empty() { let b = gl::buffer(0, a.as_ptr() as _, a.len() * 4, 0); gl::attr(at, b, n, 0, 0, 0); }; put(0, &g.pos, 3); put(1, &g.nor, 3); put(2, &g.uv, 2); put(3, &g.col, 3); put(3, &g.col4, 4); put(4, &g.edge, 4); put(5, &g.tile, 4); put(6, &g.rho, 1);
            let mut many = 0; if !m.many.is_empty() { let d = flat(&m.many); many = gl::buffer(0, d.as_ptr() as _, d.len() * 4, 1); for k in 0..4 { gl::attr(8 + k, many, 4, 1, 64, k as i32 * 16); } if m.cull { let c: Vec<V3> = m.many.iter().map(|q| q.point(ball.0)).collect(); let (mut lo, mut hi) = (c[0], c[0]); for q in &c { for k in 0..3 { lo[k] = lo[k].min(q[k]); hi[k] = hi[k].max(q[k]); } } let mid = mul(add(lo, hi), 0.5); ball = (mid, len(sub(hi, mid)) + ball.1); } }
            let index = if g.idx.is_empty() { 0 } else if g.count() > 65535 { gl::buffer(1, g.idx.as_ptr() as _, g.idx.len() * 4, 0); 4 } else { let s: Vec<u16> = g.idx.iter().map(|&i| i as u16).collect(); gl::buffer(1, s.as_ptr() as _, s.len() * 2, 0); 2 };
            gl::bind_vao(0); self.shapes.push(Shape { vao, many, first: 0, count: m.count as i32, index, ball });
        }
    }
    // the programs are made: their uniforms looked up, what never changes set
    fn first(&mut self) {
        for (i, p) in self.programs.iter_mut().enumerate() { if p.still { continue; } unsafe {
            p.at = NAMES.iter().map(|n| gl::uniform(p.id, n.as_ptr(), n.len())).collect(); p.still = true; gl::use_program(p.id);
            for (u, unit, _) in UNITS { if p.u(*u) >= 0 { gl::u1i(p.u(*u), *unit); } } if p.u(U::map) >= 0 { gl::u1i(p.u(U::map), MAP); }
            let id3 = [1f32, 0., 0., 0., 1., 0., 0., 0., 1.]; for u in [U::uvm, U::uve] { if p.u(u) >= 0 { gl::m3(p.u(u), id3.as_ptr()); } } if p.u(U::ortho) >= 0 { gl::u1i(p.u(U::ortho), 0); } if p.u(U::receive) >= 0 { gl::u1i(p.u(U::receive), (i != Prog::Copper as usize) as i32); }
            p1(p.u(U::opacity), 1.0); p1(p.u(U::exposure), 1.0); p1(p.u(U::alpha), 0.5); p1(p.u(U::fog_n), 200.0); p1(p.u(U::fog_f), 400.0); p1(p.u(U::sh_i), 1.0); p1(p.u(U::sh_n), 0.03); p1(p.u(U::sh_r), 4.0);
            p3(p.u(U::s_sun), light::SUN()); p1(p.u(U::s_z), -WIN_Y); p1(p.u(U::s_w), WIN_W); p1(p.u(U::s_c), WIN_CROWN); p1(p.u(U::s_p), PITCH); p1(p.u(U::s_gk), 1.0); p1(p.u(U::s_os), 0.075); p3(p.u(U::s_fc), hex(0xf8ebde)); p3(p.u(U::s_lc), hex(0xf3f3ff)); p3(p.u(U::s_flc), hex(0xd8c4c8));
            let l: Vec<f32> = light::lamps().iter().flat_map(|v| f3(*v)).collect(); if p.u(U::s_l) >= 0 { gl::u3fv(p.u(U::s_l), l.as_ptr(), l.len() / 3); } let b = light::BM; if p.u(U::s_bm) >= 0 { gl::u4f(p.u(U::s_bm), b[0] as f32, b[1] as f32, (b[2] - b[0]) as f32, (b[3] - b[1]) as f32); }
            let a: Vec<f32> = light::FLOODS.iter().flat_map(|f| f3([f.0, f.4, f.1])).collect(); let c: Vec<f32> = light::FLOODS.iter().flat_map(|f| f3(mul(hex(f.2), f.3))).collect(); if p.u(U::s_flp) >= 0 { gl::u3fv(p.u(U::s_flp), a.as_ptr(), a.len() / 3); gl::u3fv(p.u(U::s_flq), c.as_ptr(), c.len() / 3); }
            let s = light::SUN(); let n = norm([s[0], 0.0, s[2]]); p3(p.u(U::b_n), [-n[2], 0.0, n[0]]);
        } }
    }
    // the light's camera, cut to the box (src/lib/sun-light.js): its view, its projection, the bias
    fn sun(&self) -> (M4, M4, f64) {
        let d = light::SUN(); let (lo, hi) = ([-30.0, -1.0, -46.0], [17.0, 14.0, 8.0]); let mid = mul(add(lo, hi), 0.5); let x = norm(cross([0., 1., 0.], d)); let y = cross(d, x); let (mut w, mut h, mut z) = (0f64, 0f64, 0f64);
        for i in 0..8 { let c = sub([if i & 1 == 0 { lo[0] } else { hi[0] }, if i >> 1 & 1 == 0 { lo[1] } else { hi[1] }, if i >> 2 == 0 { lo[2] } else { hi[2] }], mid); w = w.max(dot(c, x).abs()); h = h.max(dot(c, y).abs()); z = z.max(dot(c, d).abs()); }
        let far = 61.0 + 2.0 * z; let pos = add(mid, mul(d, 61.0 + z)); let world = M4::look_at(pos, mid, [0., 1., 0.]).at(pos[0], pos[1], pos[2]); (world.inverse(), M4::ortho(-w, w, h, -h, 1.0, far), -0.04 / (far - 1.0))
    }
    pub fn draw(&mut self, s: &mut Scene, eye: V3, dir: V3, fov: f64, w: i32, h: i32, night: f64) {
        self.frames += 1; self.drawn = 0; self.triangles = 0; if self.programs[0].at.is_empty() { self.first(); unsafe { for (_, unit, t) in UNITS { if *t >= -2 { gl::bind_texture(*unit, *t); } } } }
        if self.now.is_none() || self.night != night { self.now = Some(light::hour(night)); self.night = night; self.hour_no += 1; } let now = self.now.unwrap(); self.frame += 1;
        if columns::levels(s, eye, if self.frames > 3 { Some(dir) } else { None }) || self.frames == 1 { for (m, q) in s.meshes.iter().zip(&self.shapes) { if m.order == -2 && m.shown { let d = flat(&m.many); unsafe { gl::rebuffer(q.many, d.as_ptr() as _, d.len() * 4); } } } }
        if self.shadow.is_none() { let (v, p, b) = self.sun(); let size = unsafe { gl::shadow_target(4096) }; let half = M4([0.5, 0., 0., 0., 0., 0.5, 0., 0., 0., 0., 0.5, 0., 0.5, 0.5, 0.5, 1.]); let m = half.times(&p).times(&v); for p in &self.programs { unsafe { gl::use_program(p.id); p4(p.u(U::sh_m), &m); p1(p.u(U::sh_b), b); if p.u(U::sh_s) >= 0 { gl::u2f(p.u(U::sh_s), size as f32, size as f32); } } } self.shadow = Some((v, p, size)); }
        if !self.shaded { self.shaded = true; self.shade(s); }
        let world = M4::look_at(eye, add(eye, dir), [0., 1., 0.]).at(eye[0], eye[1], eye[2]); let view = world.inverse(); let proj = M4::perspective(fov, w as f64 / h as f64, 0.05, 400.0); let planes = frustum(&proj.times(&view));
        unsafe { gl::target(0, w, h); let b = hex(now.back); gl::state(1, 0, 0, 1); gl::clear(screen(b[0]), screen(b[1]), screen(b[2]), 1); }
        // in sight (the first picture draws all there is, so that nothing is met for the first time while walking), then in order: the solid things by their order, surface and distance; the clear ones after them, the farthest first
        let pv = proj.times(&view); let mut solid: Vec<(i32, usize, f64, usize)> = vec![]; let mut clear = vec![];
        for (i, m) in s.meshes.iter().enumerate() { if !m.shown { continue; } let q = &self.shapes[i]; let t = &s.mats[m.mat]; if t.prog == Prog::Halo && now.halo <= 0.01 || t.prog == Prog::Beam && now.beam <= 0.0 { continue; } if m.cull && self.frames > 1 && !sees(&planes, m.place.point(q.ball.0), q.ball.1) { continue; } let c = [m.place.0[12], m.place.0[13], m.place.0[14]]; let z = pv.point(c)[2]; if t.blend == Blend::No { solid.push((m.order, m.mat, z, i)); } else { clear.push((m.order, 0, -z, i)); } }
        let by = |a: &(i32, usize, f64, usize), b: &(i32, usize, f64, usize)| a.0.cmp(&b.0).then(a.1.cmp(&b.1)).then(a.2.partial_cmp(&b.2).unwrap()).then(a.3.cmp(&b.3)); solid.sort_by(by); clear.sort_by(by);
        let cam = Eye { eye, view, proj, sun: view.dir(light::SUN()), up: view.dir([0., 1., 0.]) }; let mut held = Held { prog: usize::MAX, map: Sheet::None, state: (9, 9, 9, 9) };
        for (_, _, _, i) in solid.into_iter().chain(clear) { let m = &s.meshes[i]; let t = &s.mats[m.mat]; if t.prog == Prog::RugShade { self.one(i, m, t, Prog::RugShadeBack, &cam, &now, &mut held, 1); } self.one(i, m, t, t.prog, &cam, &now, &mut held, 0); }
        unsafe { gl::bind_vao(0); }
    }
    fn one(&mut self, i: usize, m: &Mesh, t: &Mat, prog: Prog, cam: &Eye, now: &light::Hour, held: &mut Held, back: i32) {
        let p = &mut self.programs[prog as usize]; let q = &self.shapes[i]; unsafe {
            let st = ((!t.two || prog == Prog::RugShade || back == 1) as i32, back, t.blend as i32, (t.blend == Blend::No) as i32); if held.state != st { gl::state(st.0, st.1, st.2, st.3); held.state = st; } if held.prog != prog as usize { gl::use_program(p.id); held.prog = prog as usize; }
            if p.frame != self.frame { p.frame = self.frame; p4(p.u(U::proj), &cam.proj); p4(p.u(U::view), &cam.view); p3(p.u(U::eye), cam.eye); p3(p.u(U::sun_d), cam.sun); p3(p.u(U::he_d), cam.up); }
            if p.hour != self.hour_no { p.hour = self.hour_no; p.mat = usize::MAX; p3(p.u(U::sun_c), mul(hex(0xfff1dc), now.sun)); p3(p.u(U::he_s), mul(now.hemi_sky, now.hemi)); p3(p.u(U::he_g), mul(now.hemi_ground, now.hemi)); p1(p.u(U::s_on), now.sun_on); p1(p.u(U::s_bk), now.bounce); p1(p.u(U::s_fk), now.fill); p1(p.u(U::s_lk), 26.0 * now.lamp); p1(p.u(U::s_sk), now.sky); p1(p.u(U::s_flk), now.flood); p3(p.u(U::s_sc), now.sky_col); p1(p.u(U::blow), now.blow); p1(p.u(U::b_k), now.beam); }
            if p.mat != m.mat { p.mat = m.mat; let (c, e) = match prog { Prog::GlassIn => ([now.inside; 3], [0.0; 3]), Prog::GlassOut => ([1.0 - 0.75 * now.lamp; 3], mul([1.0, 0.85, 0.7], 0.9 * now.lamp)), Prog::Copper => (t.color, mul([0.34, 0.12, 0.05], 0.1 * now.lamp)), Prog::Glow => (mul([1.0, 0.98, 0.95], 0.15 + 7.0 * now.lamp), [0.0; 3]), _ => (t.color, t.emissive) };
                p3(p.u(U::diffuse), c); p3(p.u(U::emissive), e); p1(p.u(U::rough), t.rough); p1(p.u(U::metal), t.metal); if prog == Prog::Halo { p1(p.u(U::opacity), now.halo); } p3(p.u(U::tint), t.tint); p1(p.u(U::wear), t.wear); if t.uv != [1.0; 2] { let k = [t.uv[0] as f32, 0., 0., 0., t.uv[1] as f32, 0., 0., 0., 1.]; gl::m3(p.u(U::uvm), k.as_ptr()); } }
            if t.map != Sheet::None && held.map != t.map { gl::bind_texture(MAP, t.map as i32); held.map = t.map; }
            let mv = cam.view.times(&m.place); p4(p.u(U::model), &m.place); p4(p.u(U::mv), &mv); if p.u(U::nm) >= 0 { gl::m3(p.u(U::nm), mv.normal().map(|v| v as f32).as_ptr()); }
            gl::bind_vao(q.vao); gl::draw(q.first, q.count, q.index, m.many.len() as i32);
        } self.drawn += 1; self.triangles += (q.count / 3) as u32 * m.many.len().max(1) as u32;
    }
    fn shade(&mut self, s: &Scene) {
        let (v, p, size) = self.shadow.unwrap(); unsafe { gl::target(1, size, size); gl::state(1, 1, 0, 1); gl::clear(1.0, 1.0, 1.0, 0); }
        for k in [Prog::Shade, Prog::ShadeMany] { let pr = &self.programs[k as usize]; unsafe { gl::use_program(pr.id); p4(pr.u(U::proj), &p); p4(pr.u(U::view), &v); } for (m, q) in s.meshes.iter().zip(&self.shapes) { if !m.cast || !m.shown || m.many.is_empty() != (k == Prog::Shade) { continue; } unsafe { gl::state(!s.mats[m.mat].two as i32, !s.mats[m.mat].two as i32, 0, 1); p4(pr.u(U::model), &m.place); p4(pr.u(U::mv), &v.times(&m.place)); gl::bind_vao(q.vao); gl::draw(q.first, q.count, q.index, m.many.len() as i32); } } }
        unsafe { gl::bind_vao(0); gl::bind_texture(0, -3); }
    }
}
struct Eye { eye: V3, view: M4, proj: M4, sun: V3, up: V3 }
struct Held { prog: usize, map: Sheet, state: (i32, i32, i32, i32) }
fn screen(c: f64) -> f32 { (if c < 0.0031308 { c * 12.92 } else { 1.055 * c.powf(0.41666) - 0.055 }) as f32 }
fn flat(m: &[M4]) -> Vec<f32> { m.iter().flat_map(|q| q.f32()).collect() }
fn frustum(m: &M4) -> [([f64; 3], f64); 6] { let e = &m.0; let row = |r: usize, s: f64| { let n = [e[3] + s * e[r], e[7] + s * e[4 + r], e[11] + s * e[8 + r]]; let l = len(n); (mul(n, 1.0 / l), (e[15] + s * e[12 + r]) / l) }; [row(0, -1.0), row(0, 1.0), row(1, 1.0), row(1, -1.0), row(2, -1.0), row(2, 1.0)] }
fn sees(p: &[([f64; 3], f64); 6], c: V3, r: f64) -> bool { p.iter().all(|(n, d)| dot(*n, c) + d >= -r) }
