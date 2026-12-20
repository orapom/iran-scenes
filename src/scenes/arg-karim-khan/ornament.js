// Hand-drawn orosi, lime-plaster ornament and room textiles based on photographs of the citadel.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';

function texture(width, height, paint, repeated = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.lineJoin = 'round';
  paint(ctx, width, height);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  if (repeated) map.wrapS = map.wrapT = RepeatWrapping;
  return map;
}

function trace(ctx, shape, fill, stroke, width = 1) {
  const path = new Path2D(shape);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }
}

function star(ctx, x, y, tips, outer, inner, fill, stroke, width = 1, shift = 0) {
  ctx.beginPath();
  for (let i = 0; i < tips * 2; i++) {
    const angle = Math.PI * i / tips + shift;
    const radius = i % 2 ? inner : outer;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function ellipse(ctx, x, y, rx, ry, angle, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function petals(ctx, x, y, size, count, fill, ink) {
  for (let i = 0; i < count; i++) {
    const a = i * Math.PI * 2 / count;
    ellipse(ctx, x + Math.cos(a) * size * 0.61, y + Math.sin(a) * size * 0.61, size * 0.43, size * 0.18, a, fill);
  }
  ellipse(ctx, x, y, size * 0.27, size * 0.27, 0, ink);
}

function granular(ctx, w, h, amount, seed) {
  const random = rng(seed);
  const image = ctx.getImageData(0, 0, w, h);
  for (let p = 0; p < image.data.length; p += 4) {
    const shade = (random() - 0.5) * amount;
    image.data[p] += shade;
    image.data[p + 1] += shade;
    image.data[p + 2] += shade;
  }
  ctx.putImageData(image, 0, 0);
}

function sash(ctx, w, h) {
  const wood = ctx.createLinearGradient(0, 0, w, 0);
  wood.addColorStop(0, '#35241b');
  wood.addColorStop(0.24, '#553a26');
  wood.addColorStop(0.44, '#332519');
  wood.addColorStop(0.72, '#62412b');
  wood.addColorStop(1, '#3d2d23');
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, w, h);
  const lead = '#4d3e2c';
  const spring = 371;
  const shape = 'M13 774 L13 371 Q19 177 320 10 Q621 177 627 371 L627 774 Z';
  ctx.save();
  ctx.clip(new Path2D(shape));
  ctx.fillStyle = '#4b4f90';
  ctx.fillRect(11, 0, w - 22, 774);
  function windowRose(x, y, radius, small) {
    star(ctx, x, y, 12, radius, radius * 0.9, small ? '#6d55aa' : '#7164bc', lead, 2);
    star(ctx, x, y, 12, radius * 0.84, radius * 0.71, small ? '#bf3046' : '#b62b32', lead);
    star(ctx, x, y, 12, radius * 0.68, radius * 0.51, small ? '#e3ab45' : '#f9d86c', lead);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const r = radius * 0.31;
      ellipse(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, radius * 0.245, radius * 0.078, a, small ? '#c4e1e4' : '#f7f0c3');
    }
    ellipse(ctx, x, y, radius * 0.087, radius * 0.087, 0, '#a97434');
  }
  for (let row = 0; row < 8; row++) for (let col = -2; col < 7; col++) {
    const x = col * 145 + (row % 2) * 72.5 + 29;
    const y = 22 + row * 113;
    windowRose(x, y, 56, false);
    windowRose(x + 73, y + 35, 25, true);
    star(ctx, x + 34, y + 55, 4, 13, 6, '#8db797', lead);
  }
  trace(ctx, shape, null, '#d4af54', 16);
  trace(ctx, shape, null, lead, 5);
  ctx.restore();
  for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
    const x = 24 + col * 122;
    const y = 791 + row * 115;
    ctx.fillStyle = '#a17c48';
    ctx.fillRect(x, y, 107, 105);
    ctx.fillStyle = '#3c2e27';
    ctx.fillRect(x + 4, y + 5, 99, 95);
    windowRose(x + 53, y + 53, 37, true);
  }
  for (const x of [15, 207, 423, 626]) {
    ctx.fillStyle = '#51321c';
    ctx.fillRect(x - 3, x === 207 || x === 423 ? spring * 0.34 : spring, 8, h);
    ctx.fillStyle = '#a37342';
    ctx.fillRect(x - 3, x === 207 || x === 423 ? spring * 0.34 : spring, 2, h);
  }
  const random = rng(290);
  for (let i = 0; i < 180; i++) {
    const x = random() * w;
    trace(ctx, `M${x} 782 q${random() * 4 - 2} 140 ${random() * 6 - 3} 390`, null, '#8f624928', 1);
  }
  granular(ctx, w, h, 7, 71);
}

function plaster(ctx, w, h, seed) {
  ctx.fillStyle = '#c3b99d';
  ctx.fillRect(0, 0, w, h);
  const random = rng(seed);
  for (let i = 0; i < 470; i++) {
    const x = w * random();
    const y = h * random();
    const r = 4 + random() * 74;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = i % 3 ? '#f4e8c8' : '#766756';
    grad.addColorStop(0, light + (i % 3 ? '19' : '16'));
    grad.addColorStop(1, light + '00');
    ellipse(ctx, x, y, r, r, 0, grad);
  }
}

function cartouche(ctx, w, h) {
  plaster(ctx, w, h, 154);
  const ink = '#525159';
  const faded = '#777379';
  const outer = 'M32 710 L32 326 Q90 154 384 25 Q678 154 736 326 L736 710 Z';
  trace(ctx, outer, null, ink, 6);
  trace(ctx, 'M53 686 V337 Q116 172 384 50 Q651 169 715 337 V686 Z', null, ink, 3);
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const x = 384 + side * (343 * t);
      const y = 40 + (t * 168 + t * t * 122);
      star(ctx, x, y, 4, 7, 4.3, ink, null, 1, Math.PI / 4);
    }
  }
  for (let i = 0; i < 30; i++) star(ctx, 46 + 23.3 * i, 700, 4, 8, 4.3, ink);
  const urn = 'M384 169 Q359 193 327 200 Q310 210 334 227 Q356 236 362 253 Q341 261 317 249 Q249 240 224 278 Q194 321 229 377 Q265 425 318 469 Q366 507 373 534 Q368 568 322 597 Q281 626 292 661 L476 661 Q487 626 446 597 Q402 568 395 534 Q403 506 451 467 Q503 425 539 377 Q574 321 544 278 Q519 240 451 249 Q429 261 406 253 Q412 235 434 227 Q458 210 440 200 Q410 191 384 169 Z';
  trace(ctx, urn, faded, ink, 4);
  ctx.save();
  ctx.clip(new Path2D(urn));
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.translate(384, 0);
    ctx.scale(sign, 1);
    trace(ctx, 'M0 531 Q24 480 91 433 Q174 373 153 312 Q139 268 93 280 Q44 287 50 327 Q61 361 102 346 Q123 334 110 309 Q105 296 85 311 M0 527 Q13 451 49 419 Q96 365 126 396 Q143 426 120 443 M2 486 Q52 435 41 388 Q36 363 17 369 Q-2 393 16 407 M3 635 Q27 573 70 601 Q103 623 77 650', null, '#d0c6b3', 9);
    for (const [x, y, s] of [[23, 271, 13], [142, 343, 13], [66, 384, 10], [44, 459, 11], [51, 612, 12], [16, 205, 7]]) {
      petals(ctx, x, y, s, 6, '#cfc4b1', ink);
    }
    ctx.restore();
  }
  ctx.restore();
  star(ctx, 384, 349, 10, 17, 10, '#d5cbb5', ink, 2);
  granular(ctx, w, h, 12, 389);
}

// The remaining red, ochre, blue and green work on the north reception-room corridor.
function bouquet(ctx, w, h) {
  plaster(ctx, w, h, 218);
  const colors = { red: '#965e4f', green: '#777b63', blue: '#577085', ochre: '#8f7551', ink: '#6d5949' };
  const fields = [
    [557, 292, .93, colors.red], [554, 425, .70, colors.blue],
    [214, 317, .85, colors.red], [179, 246, .71, colors.blue],
    [340, 254, .66, colors.red], [411, 205, .5, colors.ochre],
    [469, 348, .7, colors.ochre], [276, 420, .86, colors.blue],
    [458, 452, .55, colors.red], [386, 492, 1.06, colors.blue],
    [193, 457, .66, colors.red], [554, 508, .46, colors.ochre],
    [337, 487, .47, colors.red], [302, 202, .56, colors.green],
    [486, 268, .56, colors.blue], [234, 228, .6, colors.ochre],
  ];
  const rand = rng(3127);
  ctx.save();
  ctx.clip(new Path2D('M33 738 L33 328 Q102 136 384 19 Q666 136 735 328 L735 738 Z'));
  trace(ctx, 'M374 660 Q378 480 425 313 Q448 230 411 199 M398 462 Q470 384 544 358 Q583 325 560 286 M416 365 Q460 295 489 266 M383 523 Q307 457 225 394 Q194 365 212 314 M379 562 Q319 511 249 481 Q217 466 192 451 M394 485 Q434 441 461 449 M378 615 Q342 580 335 487 M365 571 Q284 519 273 418 M383 458 Q290 384 292 310 Q308 264 340 254 M298 309 Q259 241 300 198 M317 365 Q256 373 223 313 Q200 281 177 242 M397 556 Q472 529 509 479 Q539 454 552 423 M509 470 Q524 482 554 506 M439 315 Q452 333 473 350 M208 310 Q219 256 235 225', null, colors.ochre, 5);
  for (const [x, y, size, paint] of fields) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    const wide = 0.8 + rand() * 0.4;
    const rotation = rand() * 0.68 - 0.36;
    ctx.rotate(rotation);
    ctx.scale(wide, 1);
    trace(ctx, 'M0 13 Q-23 2 -31 -17 Q-25 -26 -16 -19 Q-18 -32 -6 -31 Q-4 -37 5 -31 Q16 -33 18 -23 Q30 -29 34 -18 Q29 3 0 13 Z', paint, colors.ink, 2);
    trace(ctx, 'M1 8 Q-15 -1 -23 -18 M1 7 Q-8 -8 -7 -25 M3 7 Q15 -4 17 -17 M4 9 Q24 2 28 -15', null, '#c1a07f', 2.4);
    ellipse(ctx, 1, -3, 7, 4, 0.16, '#c59d61');
    ctx.restore();
  }
  for (const [x, y, direction, s] of [[358,552,-.8,1.4],[354,477,-1.4,1.1],[427,474,.76,1.05],[451,413,.9,.82],
    [482,400,-.64,1.07],[528,365,.9,1.19],[271,390,-.82,1.05],[240,371,2,.78],[308,347,-.85,.82],
    [328,314,1,.9],[426,306,1.2,1.18],[413,274,-.7,.8],[490,313,1,.84],[511,363,-.94,.83],
    [202,378,-.67,.78],[314,510,-1,.83],[254,470,1,.89],[454,527,.71,1.06],[378,597,.77,.94]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(direction);
    ctx.scale(s, s);
    trace(ctx, 'M0 0 Q-15 -6 -13 -17 Q-15 -20 -9 -25 L-9 -31 Q-3 -32 0 -43 Q2 -34 8 -32 Q7 -28 12 -25 Q12 -21 9 -19 Q15 -11 0 0 Z', colors.green, colors.ink, 1.5);
    trace(ctx, 'M0 0 Q3 -16 0 -37 M0 -8 l-9 -7 M2 -13 l7 -7 M2 -22 l-7 -6', null, '#aa9671', 1.5);
    ctx.restore();
  }

  const erasure = rng(1289);
  for (let i = 0; i < 240; i++) {
    const x = 152 + erasure() * 470;
    const y = 167 + erasure() * 482;
    const radius = 0.6 + erasure() ** 3 * 16;
    const age = ctx.createRadialGradient(x, y, 0, x, y, radius);
    age.addColorStop(0, i % 4 === 0 ? '#e0d4baaf' : '#c4b89b6c');
    age.addColorStop(1, '#c4b89b00');
    ellipse(ctx, x, y, radius, radius * (0.4 + erasure()), erasure() * Math.PI, age);
  }
  trace(ctx, 'M59 712 V333 Q134 160 384 54 Q634 160 709 333 V712 Z', null, '#7d655481', 2);
  ctx.restore();
  granular(ctx, w, h, 18, 1712);
}

function ceiling(ctx, w, h) {
  plaster(ctx, w, h, 867);
  const random = rng(1501);
  const red = '#8c3937';
  const black = '#34342d';
  const gold = '#c9a770';
  const pale = '#d6bb80';
  const teal = '#497674';
  for (const [x, y, radius] of [[320, 320, 272], [0, 0, 157], [640, 0, 157], [0, 640, 157], [640, 640, 157]]) {
    star(ctx, x, y, 14, radius, radius * 0.79, black, red, 7, Math.PI / 28);
    star(ctx, x, y, 14, radius * 0.95, radius * 0.73, red, gold, 8, Math.PI / 28);
    star(ctx, x, y, 14, radius * 0.79, radius * 0.67, black, pale, 7, Math.PI / 28);
    star(ctx, x, y, 12, radius * 0.65, radius * 0.54, gold, '#715338', 4);
    for (let i = 0; i < 500; i++) {
      const a = random() * Math.PI * 2;
      const r = radius * (0.21 + random() * 0.57);
      const u = x + Math.cos(a) * r;
      const v = y + Math.sin(a) * r;
      const s = 1 + random() * 4;
      star(ctx, u, v, 5, s, s * 0.52, [pale, '#b2865b', red, black, teal][Math.floor(random() * 5)]);
    }
    star(ctx, x, y, 12, radius * 0.2, radius * 0.133, teal, black, 3);
    petals(ctx, x, y, radius * 0.115, 12, '#639292', gold);
  }
  granular(ctx, w, h, 21, 173);
}

function rug(ctx, w, h) {
  const random = rng(918);
  const sand = '#9c8a6a';
  const ivory = '#aaa292';
  const red = '#784e4c';
  const indigo = '#3c5157';
  const jade = '#587476';
  ctx.fillStyle = red;
  ctx.fillRect(0, 0, w, h);
  const bands = [[6, sand, 9], [17, indigo, 8], [29, sand, 5], [37, jade, 5], [48, indigo, 12], [56, sand, 3]];
  for (const [offset, color, width] of bands) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.strokeRect(offset, offset, w - 2 * offset, h - 2 * offset);
  }
  ctx.fillStyle = '#747e79';
  ctx.fillRect(62, 62, w - 124, h - 124);
  for (let y = 75; y < h - 72; y += 25) {
    for (let x = 75 + (y % 2) * 10; x < w - 72; x += 28) {
      const s = 5 + random() * 6;
      petals(ctx, x, y, s, 5, random() > 0.5 ? sand : '#716365', indigo);
    }
  }
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(1.46, 0.88);
  star(ctx, 0, 0, 12, 141, 103, indigo, ivory, 5);
  star(ctx, 0, 0, 12, 122, 89, sand, red, 3);
  star(ctx, 0, 0, 12, 94, 63, jade, indigo, 3);
  star(ctx, 0, 0, 12, 64, 45, red, ivory, 2);
  petals(ctx, 0, 0, 32, 8, ivory, indigo);
  ctx.restore();
  for (let x = 12; x < w; x += 19) {
    star(ctx, x, 36, 4, 8, 4.9, sand, indigo);
    star(ctx, x, h - 36, 4, 8, 4.9, sand, indigo);
  }
  for (let y = 17; y < h; y += 19) {
    petals(ctx, 36, y, 8, 4, sand, red);
    petals(ctx, w - 36, y, 8, 4, sand, red);
  }
  granular(ctx, w, h, 17, 923);
}

function garland(ctx, w, h) {
  ctx.fillStyle = '#bdb29a';
  ctx.fillRect(0, 0, w, h);
  const ink = '#514d51';
  for (const [y, width] of [[3, 2], [7, 1], [h - 7, 1], [h - 3, 2]]) {
    trace(ctx, `M0 ${y} H${w}`, null, ink, width);
  }
  for (let x = 12; x < w; x += 24) {
    star(ctx, x, h / 2, 4, 12, 6.4, ink, null, 1, Math.PI / 4);
    ellipse(ctx, x + 11, h / 2, 3, 3, 0, '#87746a');
  }
}

export function ornaments() {
  return {
    sash: texture(640, 1173, sash),
    cartouche: texture(768, 768, cartouche),
    bouquet: texture(768, 768, bouquet),
    gilt: texture(640, 640, ceiling, true),
    rug: texture(768, 512, rug),
    garland: texture(576, 46, garland, true),
  };
}
