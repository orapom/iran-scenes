// Hand-painted seven-colour tile panel, with the combat, miniature landscapes and glazed seams of the east gate.
import { CanvasTexture, SRGBColorSpace } from 'three';

const INK = '#403d38';
const IVORY = '#d9dbcc';
const TURQUOISE = '#399896';
const JADE = '#267467';
const PINK = '#b95c75';
const OCHRE = '#b29c50';

export function mural() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 960;
  const ctx = canvas.getContext('2d');
  let seed = 4764;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function path(d, fill, stroke = INK, width = 2.8) {
    const shape = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(shape);
    }
    return shape;
  }
  function ellipse(x, y, rx, ry, fill, outline, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }
  function flower(x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    path('M0 24 Q8 10 3 -4 M4 13 Q-11 7 -13 12 Q-5 16 4 13 M5 10 Q12 1 17 4 Q15 10 5 10', JADE, JADE, 1.5);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      ellipse(3 + 6 * Math.cos(a), -5 + 6 * Math.sin(a), 6, 3.5, color, INK, a);
    }
    ellipse(3, -5, 2.7, 2.7, OCHRE);
    ctx.restore();
  }
  function hill(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    path('M-30 0 Q-14 -14 3 -7 Q12 -17 33 -3 Q16 -6 7 2 Q-9 -3 -30 0 Z', TURQUOISE, '#56766a', 1.4);
    path('M-7 -5 Q-16 -15 -20 -14 M0 -7 Q-2 -18 -9 -22 M10 -7 Q17 -17 23 -17', null, JADE, 1.5);
    ctx.restore();
  }
  function deer(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    path('M-34 -1 Q-44 -5 -42 -19 Q-35 -12 -31 -13 Q-15 -20 12 -12 L25 -20 34 -35 43 -39 42 -32 50 -30 49 -22 38 -20 33 -2 31 9 35 26 29 29 23 13 21 6 12 12 -6 10 -20 3 -23 18 -18 29 -24 29 -31 19 -28 7 Z', '#95817a');
    path('M35 -34 Q20 -44 28 -53 M30 -42 L34 -50 M41 -37 Q35 -44 43 -51 M-12 -10 Q-13 2 -15 4 M23 -13 L30 -15 M-14 9 L-3 24 -7 27 -19 16', null, INK, 1.6);
    ellipse(42, -27, 1.8, 1.6, INK);
    ctx.restore();
  }
  function pavilion(x, y, scale, roof) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    path('M-40 24 L-39 -16 -11 -17 -11 -32 7 -40 24 -26 24 -14 35 -14 36 24 Z', '#ede8cc', INK, 2);
    path('M-44 -15 L-30 -34 -9 -21 -1 -16 Z M-14 -28 L7 -48 29 -27 Z M23 -12 L34 -24 44 -12 Z', roof, INK, 1.7);
    path('M-30 23 V0 Q-27 -11 -23 0 V23 Z M1 23 V-9 Q7 -24 14 -9 V23 Z M26 23 V3 Q30 -6 32 3 V23 Z', '#298b8c', INK, 1.2);
    path('M-45 25 Q-14 20 0 26 Q23 25 41 26', null, JADE, 7);
    ctx.restore();
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.fillStyle = '#253953';
  ctx.fillRect(0, 0, 800, 960);
  ctx.strokeStyle = '#c1ab55';
  ctx.lineWidth = 3;
  ctx.strokeRect(7, 7, 786, 946);
  ctx.strokeRect(27, 27, 746, 906);
  for (let x = 12; x < 792; x += 15) {
    path(`M${x} 15 l7 -6 7 6 -7 7 Z M${x} 944 l7 -6 7 6 -7 7 Z`, OCHRE, '#87ad9a', 1.2);
  }
  for (let y = 26; y < 931; y += 15) {
    path(`M15 ${y} l6 7 -6 7 -6 -7 Z M785 ${y} l6 7 -6 7 -6 -7 Z`, OCHRE, '#87ad9a', 1.2);
  }
  ctx.strokeStyle = '#65a39a';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(24, 24, 752, 912);
  ctx.fillStyle = IVORY;
  ctx.fillRect(30, 30, 740, 900);
  ctx.save();
  ctx.beginPath();
  ctx.rect(30, 30, 740, 900);
  ctx.clip();

  for (let i = 0; i < 94; i++) {
    const x = 38 + random() * 730;
    const y = 36 + random() * 880;
    if (x < 195 || x > 645 || y < 220 || y > 727) {
      if (i % 4 === 0) hill(x, y, 0.65 + random() * 0.6);
      else flower(x, y, 0.48 + random() * 0.65, [PINK, '#8d494c', TURQUOISE, '#457e8c'][i % 4]);
    }
  }
  pavilion(108, 96, 1.24, '#aaa356');
  pavilion(473, 135, 1, '#6f819b');
  pavilion(718, 163, 1.2, '#b17165');
  pavilion(124, 824, 0.95, '#c5a641');
  deer(92, 206, 0.75);
  deer(91, 653, 0.86);
  deer(690, 618, 0.92);
  deer(385, 826, -0.91);
  deer(317, 892, -1.19);
  deer(108, 885, 0.63);
  deer(672, 889, 1.36);
  path('M516 891 Q534 893 554 870 L557 850 Q562 842 568 850 Q562 860 564 873 Q555 899 535 899 Z', '#396a91');
  for (let i = 0; i < 7; i++) {
    const a = -1.2 + i * 0.24;
    const x = 528 - 40 * Math.cos(a);
    const y = 887 + 47 * Math.sin(a);
    path(`M532 894 L${x} ${y}`, null, '#917253', 2);
    ellipse(x, y, 3.2, 5.4, '#4c6282', OCHRE, a);
  }
  path('M699 620 Q706 574 705 512 Q715 450 732 432 M704 564 Q684 500 673 496 M710 524 Q732 494 747 490 M716 483 Q704 451 695 448', null, '#5e4b3c', 4);
  for (const [x, y, size] of [[732, 432, 1], [681, 496, 0.72], [748, 488, 0.85], [695, 447, 0.73], [729, 474, 0.75]]) {
    flower(x, y, size, TURQUOISE);
  }

  // The small figures beside the distant buildings.
  path('M156 105 Q162 73 179 63 Q185 79 191 70 L196 49 205 50 208 73 223 62 230 88 216 109 207 132 222 178 177 177 189 133 Z', '#535852');
  path('M176 176 Q187 162 204 163 Q219 164 224 179 L236 224 165 224 Z M180 224 L190 260 202 260 202 227 M207 225 L214 260 225 260 221 224', '#447da0');
  path('M581 171 L591 136 605 119 622 114 628 96 619 85 632 85 643 96 651 89 658 99 647 121 660 140 670 174 662 191 660 225 643 226 642 194 623 180 620 207 608 228 597 225 604 204 605 177 589 185 Z', '#756462');
  path('M607 171 L621 158 Q644 165 658 171 L644 194 Z', '#b6697e');

  // Red horse at the left edge, with a yellow bridle and blue saddlecloth.
  path('M31 536 L81 496 80 461 Q79 422 99 382 Q112 357 139 354 L144 330 155 355 170 346 168 375 Q180 393 197 400 L190 415 171 421 148 410 Q125 425 138 466 Q143 493 136 532 L134 579 115 613 102 607 105 572 86 598 69 614 57 605 72 580 64 563 32 575 Z', '#a95e6d', INK, 4);
  path('M31 516 Q74 514 92 482 L103 545 81 559 37 547 Z', '#397c94');
  path('M33 518 Q59 520 78 504 L86 526 Q72 545 35 537 Z M94 480 Q110 493 139 484 L138 494 Q121 502 95 490 Z', OCHRE);
  path('M140 361 Q140 376 173 398 L185 407 M118 374 Q128 359 143 366 Q147 385 166 394 Q134 416 121 436 Q104 453 102 473', null, '#d5b863', 4);
  ellipse(153, 378, 4.5, 3.4, INK);

  // Pale spotted opponent and the sweeping tail. The shape clips the individual hand-drawn spots.
  const demon = path('M470 470 Q473 437 499 430 L552 417 Q548 395 568 375 Q588 354 617 360 Q630 359 642 367 Q668 378 664 410 L676 420 Q669 435 650 438 Q648 449 628 454 L624 474 Q658 488 662 524 Q673 564 661 615 L631 678 L623 721 603 735 591 728 591 708 613 669 628 603 L616 549 Q599 613 557 627 L529 622 524 660 Q522 682 546 696 L522 730 463 733 405 779 351 807 328 836 304 834 299 824 321 804 344 770 370 729 415 692 405 651 368 639 334 618 287 625 265 641 227 638 189 628 155 604 125 601 76 573 87 553 116 572 151 575 195 589 228 590 274 574 322 549 372 532 425 519 467 490 450 463 416 450 372 432 353 408 373 394 414 411 449 415 485 428 Z', '#d7d6c8', INK, 4.4);
  ctx.save();
  ctx.clip(demon);
  for (let i = 0; i < 760; i++) {
    const x = 82 + random() * 600;
    const y = 363 + random() * 480;
    const radius = 0.9 + 3.7 * random();
    ellipse(x, y, radius, radius * 0.8, i % 4 ? '#5d514c' : '#a88f86', null, random() * 6);
  }
  ctx.restore();
  path('M571 396 Q551 367 565 341 Q574 366 594 366 M632 367 Q652 358 649 330 Q669 345 659 370 L649 377', '#424749', INK, 3.2);
  path('M543 665 Q540 724 566 758 Q606 803 607 818 Q604 835 588 823 Q597 818 572 796 Q526 773 511 717 Z', '#78665f', INK, 3.7);
  path('M514 613 Q534 593 572 605 Q592 621 598 658 L586 693 544 734 522 717 494 680 494 642 Z', '#337fa6', '#43435d', 3.8);
  path('M521 622 L534 714 M542 624 L548 710 M564 627 L563 703 M581 637 L577 689 M503 646 L516 702', null, '#4c9aaf', 2.7);
  path('M555 451 Q593 474 629 450 L628 460 Q587 493 554 461 Z M611 678 L632 682 628 692 607 691 Z M339 782 L356 791 349 802 332 795 Z', '#c0ac59');
  path('M579 408 Q576 392 591 392 Q606 394 605 411 Q596 422 579 408 Z M622 406 Q624 390 635 394 Q646 398 642 409 Q635 419 622 406 Z', '#ebe4a9');
  ellipse(592, 404, 5.5, 6.8, '#555a53', INK);
  ellipse(633, 404, 5.3, 6.6, '#555a53', INK);
  path('M604 405 Q604 420 597 422 Q603 427 611 423 M607 434 Q622 431 641 435 Q660 435 670 428 M570 415 Q557 417 552 402 Q563 402 574 398 M587 475 Q594 489 603 492 M546 535 Q550 558 571 555 Q578 552 581 545 M553 573 Q565 586 576 578', null, '#634f48', 3);
  path('M604 720 L703 720 704 729 612 736 Z', '#463f38');
  path('M670 698 Q691 683 711 699 L717 718 740 713 752 725 739 737 717 734 Q702 757 677 745 Q663 732 670 698 Z', '#d0c571');
  path('M715 710 Q731 705 735 716 L732 736 719 740 Z', '#4c4541');
  path('M593 721 Q598 717 605 721 L604 738 Q594 740 589 733 Z M603 724 Q610 717 617 723 L614 735 608 740', '#8b7473', INK);

  // The central rider; raised blade, plumed helmet, armour and the fold of the turquoise sash.
  path('M142 321 Q131 291 134 257 Q137 222 155 204 L166 211 Q146 232 146 260 Q146 294 157 319 Z', '#756d8b');
  path('M157 219 Q148 217 149 204 L153 194 161 196 166 191 173 194 177 203 189 213 186 229 174 233 Z', '#d2b8a6');
  path('M172 227 L189 219 201 264 217 315 245 330 279 329 316 297 366 302 396 343 449 335 515 320 552 295 578 303 565 321 535 338 504 354 462 364 378 392 357 447 345 519 365 562 325 599 239 591 233 560 253 499 264 440 247 395 211 376 181 347 172 293 Z', '#9b874d', INK, 5);
  path('M174 225 L190 221 201 268 224 327 210 351 184 320 174 282 Z M512 321 L551 294 574 306 565 318 525 344 Z', '#a55e73');
  path('M554 300 L570 283 Q581 273 590 281 L597 284 594 290 602 292 598 299 600 307 590 320 574 318 Z', '#cfb4a3');
  path('M575 294 Q584 293 596 298 M577 301 L595 304 M577 308 L592 310 M155 202 L175 224 M160 198 L180 220 M165 196 L184 213', null, '#705953', 2);
  const armor = new Path2D('M217 329 Q246 332 267 327 L313 292 362 294 391 337 439 337 512 321 524 347 480 363 378 395 359 445 345 512 367 552 332 584 239 573 251 513 265 438 245 397 213 372 Z');
  ctx.save();
  ctx.clip(armor);
  for (let y = 311; y < 587; y += 14) {
    for (let x = 211 + (y % 3) * 5; x < 522; x += 16) {
      path(`M${x} ${y} q-8 3 -4 9 q7 7 12 -1 q2 -7 -5 -5 q-4 2 0 4`, null, '#5e5140', 1.8);
    }
  }
  ctx.restore();
  path('M174 234 L194 238 M177 252 L198 254 M181 271 L204 273 M186 292 L210 294 M193 312 L218 313 M524 316 L534 339 M539 306 L551 327 M553 302 L563 320 M245 554 Q279 578 341 559 M252 514 L350 524', null, '#d4b762', 4.3);
  path('M332 423 L337 442 309 538 296 538 315 441 Z', '#b3ab58');
  for (let i = 0; i < 10; i++) ellipse(330 - i * 2.0, 396 + i * 13, 5.7, 5.7, PINK, '#59444a');

  path('M242 565 Q280 580 337 559 L367 575 343 626 Q325 686 274 698 Q226 685 215 653 Q213 615 242 565 Z', '#ae6176', INK, 3.5);
  path('M236 591 Q226 637 248 671 M248 588 Q240 650 264 679 M263 592 Q251 643 281 680 M283 594 Q278 635 293 655 M307 593 Q303 628 315 636', null, '#cf7f89', 2);
  path('M269 679 L278 699 246 719 194 743 179 729 192 716 221 706 232 698 Z M372 668 L375 693 341 712 313 714 307 698 321 683 Z', '#59585c');
  path('M195 716 L206 738 M222 703 L232 728 M247 694 L250 714 M325 684 L333 713', null, '#c8ab60', 3.9);
  path('M357 488 Q420 485 468 469 Q510 466 527 489 Q507 524 469 551 Q435 575 412 617 L411 648 379 692 351 682 324 652 336 618 358 603 375 564 Q353 578 336 561 Z', '#3a9ba2', '#447474', 3.7);
  path('M371 502 Q438 500 501 480 M363 554 Q415 545 451 521 M342 646 Q355 658 369 655 M362 666 L392 666', null, '#6cb6ac', 2.8);
  path('M322 318 Q289 311 279 292 Q301 292 303 265 L305 220 Q302 195 320 182 L358 184 Q379 199 379 226 L374 269 392 290 365 309 345 319 Z', '#52475d');
  path('M307 208 Q310 173 330 146 Q344 130 354 150 Q375 164 380 206 Z', '#796180', '#494654', 3.7);
  path('M310 200 Q346 183 378 200 L380 210 Q343 196 308 214 Z M328 190 L336 156 342 184 353 153 363 188 Z', '#c4a654');
  path('M327 161 Q316 131 292 126 Q285 120 292 110 Q317 97 337 128 L343 152 M351 154 Q355 116 375 108 Q397 102 404 121 Q381 115 375 143 L371 164', '#ad5267', INK, 3);
  path('M314 214 Q339 207 371 214 L372 240 381 252 366 256 Q355 279 337 271 Q321 263 316 246 Z', '#d3a497', '#634b4b', 2.8);
  path('M314 249 Q326 262 341 251 Q353 243 366 253 Q379 259 391 248 Q387 263 368 266 L362 285 Q357 307 341 327 L317 297 313 269 Q302 267 293 256 Q305 262 314 249 Z', '#40403e');
  path('M322 231 Q329 225 340 229 L339 233 Q330 238 322 231 Z M348 229 Q357 221 368 227 L368 231 Q357 236 348 229 Z', '#ecded5', '#6f4c46', 1.6);
  ellipse(332, 231, 2.7, 3, '#3f3b36');
  ellipse(359, 229, 2.7, 3, '#3f3b36');
  path('M322 223 Q332 217 341 222 M349 221 Q359 215 369 218 M343 229 L341 242 348 242 M332 263 Q342 266 353 262 M326 271 L325 297 M341 272 L342 307 M355 273 L350 298', null, '#705653', 1.9);
  ellipse(350, 188, 6, 8, '#cbaa55', INK);

  // Translucent glaze, tile joints and scattered pinholes.
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 12; col++) {
      const x = 30 + col * 740 / 12;
      const y = 30 + row * 900 / 15;
      const opacity = 0.025 + random() * 0.09;
      ctx.fillStyle = random() > 0.46 ? `rgba(236,232,201,${opacity})` : `rgba(91,83,68,${opacity})`;
      ctx.fillRect(x, y, 62, 60);
      ctx.strokeStyle = '#8f837376';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, 740 / 12 - 0.8, 900 / 15 - 0.8);
      if (random() < 0.35) ellipse(x + 9 + random() * 45, y + 4 + random() * 49, 0.8 + random() * 1.6, 1.35, '#71665990');
    }
  }
  for (let i = 0; i < 110; i++) {
    const x = 33 + random() * 731;
    const y = 33 + random() * 893;
    const rx = 4 + random() * 25;
    const ry = 3 + random() * 13;
    const glaze = ctx.createRadialGradient(x, y, 0, x, y, rx);
    glaze.addColorStop(0, i % 5 ? '#e6dfc332' : '#734e3926');
    glaze.addColorStop(1, '#e6dfc300');
    ellipse(x, y, rx, ry, glaze, null, random() * Math.PI);
  }
  ctx.restore();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
