import { baseHeight, column, density, dem, groundY } from '../field.js';
const f = (n) => n.toFixed(0).padStart(4);
console.log('base height'); let l = ' z\\x'; for (let x = -160; x <= 240; x += 16) l += f(x); console.log(l);
for (let z = -110; z <= 130; z += 10) { l = f(z); for (let x = -160; x <= 240; x += 16) l += f(baseHeight(x, z)); console.log(l); }
let t = performance.now(), n = 0; const c = column(50, 30); for (let i = 0; i < 2e5; i++) { density(c, 50, c.H + (i % 40 - 20) / 10, 30); n++; } console.log('us/density', (performance.now() - t) * 1000 / n);
t = performance.now(); for (let i = 0; i < 2e4; i++) column(50 + i % 7, 30 + i % 11); console.log('us/column', (performance.now() - t) / 20);
console.log(groundY(31, -51.5), groundY(22, -40), groundY(5, -60), groundY(54, 28), groundY(54, 0));
