// The few things asked of the page (src/rust/glue.js): each a thin pass to WebGL2. Everything made there is known here by a number.
#[link(wasm_import_module = "g")]
extern "C" {
    pub fn program(vert: *const u8, vl: usize, frag: *const u8, fl: usize) -> u32;
    pub fn program_ready(p: u32) -> i32;                    // 1 once the card has made it (without waiting)
    pub fn uniform(p: u32, name: *const u8, len: usize) -> i32;   // -1: this program has none
    pub fn use_program(p: u32);
    pub fn u1i(l: i32, x: i32); pub fn u1f(l: i32, x: f32); pub fn u2f(l: i32, x: f32, y: f32); pub fn u3f(l: i32, x: f32, y: f32, z: f32); pub fn u4f(l: i32, x: f32, y: f32, z: f32, w: f32); pub fn u3fv(l: i32, p: *const f32, n: usize); pub fn m3(l: i32, p: *const f32); pub fn m4(l: i32, p: *const f32);
    pub fn buffer(index: i32, p: *const u8, n: usize, changing: i32) -> u32; pub fn rebuffer(b: u32, p: *const u8, n: usize);
    pub fn vao() -> u32; pub fn bind_vao(v: u32); pub fn attr(at: u32, b: u32, size: i32, each: i32, stride: i32, offset: i32);
    pub fn bind_texture(unit: i32, sheet: i32);              // sheet: its number; -1: the pools' map, -2: the table of highlights, -3: the shadow picture
    pub fn table(p: *const u8, w: i32, h: i32);              // the table of highlights (two half floats a point)
    pub fn shadow_target(size: i32) -> i32;                  // makes the shadow picture; its real size
    pub fn target(shadow: i32, w: i32, h: i32);              // draw into the shadow picture, or onto the canvas
    pub fn clear(r: f32, g: f32, b: f32, color: i32);
    pub fn state(cull: i32, back: i32, blend: i32, write: i32);
    pub fn draw(first: i32, count: i32, index: i32, many: i32);   // index: 0 none, 2 or 4 bytes each
}
