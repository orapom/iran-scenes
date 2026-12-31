// Builds the Rust side of /rust/: rust/ -> site/rust/hall.wasm (committed, so that the site's own build needs no Rust).
//   node tools/rust/build.mjs [hall|place|sheets]      sheets: the painter alone, for live scenes (src/painted.js); place: the player of places written down by tools/carry (rust/place/ -> site/rust/place.wasm)
// Needs: rustc with its library sources (rust-src), and a linker for wasm: rust-lld or wasm-ld, or `wild` (cargo install wild-linker). Its path in WASM_LD, else .work/tools/bin/wild, else rust-lld.
import { execFileSync } from 'node:child_process'; import { existsSync, mkdirSync, copyFileSync, statSync, readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { gzipSync } from 'node:zlib';
const crate = process.argv[2] || 'hall', [dir, out] = { hall: ['rust', 'site/rust/hall.wasm'], place: ['rust/place', 'site/rust/place.wasm'], sheets: ['rust/sheets', 'site/rust/sheets.wasm'] }[crate];
const ld = process.env.WASM_LD || (existsSync('.work/tools/bin/wild') ? resolve('.work/tools/bin/wild') : 'rust-lld'), here = process.cwd(), lib = execFileSync('rustc', ['--print', 'sysroot']).toString().trim();
// (no path of this computer in the file)
const flags = [`-Clinker=${ld}`, '-Clinker-flavor=wasm-ld', '-Ctarget-feature=+bulk-memory,+simd128,+nontrapping-fptoint,+sign-ext,+mutable-globals', `--remap-path-prefix=${here}=.`, `--remap-path-prefix=${lib}=std`, `--remap-path-prefix=${process.env.HOME}=~`];
execFileSync('nice', ['-n', '15', 'cargo', 'build', '--release', '--target', 'wasm32-unknown-unknown', '-Zbuild-std=std,panic_abort'], { cwd: dir, stdio: 'inherit', env: { ...process.env, RUSTC_BOOTSTRAP: '1', CARGO_ENCODED_RUSTFLAGS: flags.join('\x1f'), CARGO_TARGET_DIR: resolve('.work/target') } });
mkdirSync('site/rust', { recursive: true }); copyFileSync(`.work/target/wasm32-unknown-unknown/release/${crate}.wasm`, out);
console.log(`${out}: ${statSync(out).size} bytes, ${gzipSync(readFileSync(out), { level: 9 }).length} packed`);
