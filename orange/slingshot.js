(function () {
  if (window.__slingshotBootstrapped) {
    if (typeof window.initSlingshotGame === 'function') {
      window.initSlingshotGame();
    }
    return;
  }
  window.__slingshotBootstrapped = true;

  // Summer Christmas Tropical Festive Palette (from scene.html & full scene.html)
  const INK = '#183642';
  const FESTIVE_RED = '#E12B38';
  const FESTIVE_GREEN = '#18A06E';
  const POUCH_GREEN = '#158059';
  const WOOD_FILL = '#F4C98E';
  const WOOD_SHADE = '#D59E5E';
  const SAND_FILL = '#FDE8BE';
  const SAND_WET = '#ECC989';
  const SEA_DEEP = '#8ED9E6';
  const SEA_MID = '#B6EAF2';
  const SEA_SHALLOW = '#D8F5F8';
  const ISLAND_FAR = '#CFEAD9';
  const ISLAND_SHADE = '#A7D4BE';
  const SUN_GOLD = '#FBBF24';
  const ORANGE_SIZE = 20;

  function makeSvgImg(svg) {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return img;
  }

  const sharedSvgStyles = `
    .ink-stroke { stroke: #183642; stroke-width: 3.8; stroke-linecap: round; stroke-linejoin: round; }
    .fine-ink { stroke: #183642; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
    .wood-fill { fill: #F4C98E; }
    .wood-shade { fill: #D59E5E; }
    .sand-fill { fill: #FDE8BE; }
    .sand-shade { fill: #EBC886; }
    .ocean-fill { fill: #CBEFF2; }
    .island-far { fill: #CFEAD9; }
    .island-shade { fill: #A7D4BE; }
    .band-fill { fill: #E12B38; }
    .festive-red { fill: #E12B38; }
    .festive-green { fill: #18A06E; }
    .pouch-fill { fill: #158059; }
    .sun-gold { fill: #FBBF24; }
    .sun-halo { fill: #FDE68A; fill-opacity: 0.34; }
    .lens-fill { fill: #183642; fill-opacity: 0.9; }
    .band-highlight { stroke: #FFFFFF; stroke-width: 2.0; stroke-linecap: round; stroke-linejoin: round; stroke-opacity: 0.8; }
    .ink-fill { fill: #183642; }
    .white-fill { fill: #FFFFFF; }
    .no-fill { fill: none; }
  `;

  // ================= SLINGSHOT SVG LAYERS =================
  // viewBox="240 76 440 492": ground line y=548 (dy=472), trunk center x=484 (dx=244)
  const slingBaseBackImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="240 76 440 492">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="sand-shade" points="326,548 632,548 618,562 342,562" />
        <polygon class="ink-stroke festive-green" points="326,542 290,516 262,486 284,486 294,496 290,478 312,486 318,502 324,488 342,510 344,536" />
        <polyline class="fine-ink no-fill" points="332,538 308,514 276,492" />
        <polygon class="ink-stroke festive-green" points="310,548 272,534 252,522 272,520 286,526 286,514 316,528 326,548" />
        <polygon class="ink-stroke festive-green" points="622,542 650,518 674,490 654,492 646,502 648,486 632,496 626,508 622,498 608,518 606,538" />
        <polyline class="fine-ink no-fill" points="616,538 636,518 660,498" />
        <polygon class="ink-stroke sand-fill" points="330,548 364,522 426,512 542,512 600,522 630,548" />
        <polygon class="sand-shade" points="542,512 600,522 630,548 534,548 522,520" />
        <polyline class="fine-ink no-fill" points="366,538 396,532 424,538" />
        <polyline class="fine-ink no-fill" points="544,532 572,528 598,536" />
        <polygon class="fine-ink festive-red" points="376,526 382,534 392,534 384,540 387,548 376,543 365,548 368,540 360,534 370,534" />
        <polygon class="fine-ink sun-gold" points="566,546 560,534 572,528 584,534 578,546" />
        <line class="fine-ink no-fill" x1="572" y1="528" x2="572" y2="546" />
        <polygon class="ink-stroke wood-fill" points="402,520 456,464 468,476 420,524" />
        <polygon class="wood-shade" points="410,522 462,470 468,476 420,524" />
        <polygon class="ink-stroke wood-fill" points="384,524 398,504 414,508 408,526" />
        <line class="fine-ink no-fill" x1="398" y1="504" x2="402" y2="524" />
        <polygon class="ink-stroke wood-fill" points="510,464 566,520 548,524 500,476" />
        <polygon class="wood-shade" points="510,464 566,520 556,522 505,470" />
        <polygon class="ink-stroke wood-fill" points="554,508 570,504 584,524 560,526" />
        <line class="fine-ink no-fill" x1="570" y1="504" x2="566" y2="524" />
        <polyline class="fine-ink no-fill" points="398,510 434,492 462,482 484,494 506,482 534,492 568,510" />
        <polygon class="fine-ink festive-red" points="432,492 438,500 432,510 426,500" />
        <polygon class="fine-ink sun-gold" points="484,494 490,502 484,512 478,502" />
        <polygon class="fine-ink festive-green" points="536,492 542,500 536,510 530,500" />
      </g>
    </svg>
  `);

  const slingWoodImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="240 76 440 492">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="ink-stroke wood-fill" points="456,526 456,448 454,378 444,336 414,264 388,200 394,189 385,178 380,152 404,146 422,154 426,176 420,186 428,198 452,264 474,314 488,322 504,314 526,264 550,208 558,198 552,186 558,160 586,156 604,168 598,192 590,202 596,214 564,278 524,340 514,380 510,448 512,526" />
        <polygon class="wood-shade" points="494,332 524,340 514,380 510,448 512,526 494,526 492,448 494,380" />
        <polygon class="wood-shade" points="586,156 604,168 598,192 590,202 596,214 564,278 524,340 508,334 548,274 578,210 584,184" />
        <polygon class="wood-shade" points="406,152 422,154 426,176 420,186 428,198 452,264 474,314 488,322 464,316 440,262 414,196" />
        <polygon class="fine-ink white-fill" points="380,152 404,146 422,154 402,162" />
        <polygon class="fine-ink no-fill" points="392,153 403,150 412,154 402,157" />
        <polygon class="ink-stroke wood-fill" points="454,378 440,368 438,382 454,394" />
        <line class="fine-ink no-fill" x1="440" y1="368" x2="446" y2="380" />
        <polygon class="fine-ink wood-shade" points="484,348 492,362 484,376 476,362" />
        <line class="fine-ink no-fill" x1="484" y1="356" x2="484" y2="368" />
        <polyline class="fine-ink no-fill" points="404,218 424,262 444,308" />
        <polyline class="fine-ink no-fill" points="554,230 532,276 510,318" />
        <line class="fine-ink no-fill" x1="468" y1="352" x2="466" y2="394" />
        <line class="fine-ink no-fill" x1="500" y1="356" x2="498" y2="396" />
        <line class="fine-ink no-fill" x1="472" y1="490" x2="472" y2="520" />
        <line class="fine-ink no-fill" x1="496" y1="486" x2="496" y2="522" />
        <!-- Festive Candy-Cane Grip -->
        <polygon class="ink-stroke white-fill" points="454,404 512,404 510,474 456,474" />
        <polygon class="fine-ink festive-red" points="454,404 494,404 512,414 511,426 455,414" />
        <polygon class="fine-ink festive-red" points="455,428 511,438 511,450 455,440" />
        <polygon class="fine-ink festive-red" points="456,454 510,464 510,474 474,474 456,464" />
        <polygon class="fine-ink festive-green" points="512,434 528,424 532,436 512,440" />
        <polygon class="fine-ink festive-green" points="512,440 532,446 526,458 511,446" />
        <polygon class="fine-ink sun-gold" points="508,435 516,435 516,443 508,443" />
        <polygon class="fine-ink ink-fill" points="458,476 466,476 466,484 458,484" />
        <polygon class="fine-ink ink-fill" points="502,476 510,476 510,484 502,484" />
      </g>
      <!-- Left Fork Red Tie-Wrap -->
      <g>
        <polygon class="ink-stroke band-fill" points="384,180 364,174 360,184 378,190" />
        <polygon class="ink-stroke band-fill" points="384,175 426,171 428,180 386,184" />
        <polygon class="ink-stroke band-fill" points="386,184 428,180 427,190 385,194" />
        <polygon class="ink-stroke band-fill" points="385,193 427,189 429,198 388,202" />
        <line class="band-highlight no-fill" x1="394" y1="184" x2="418" y2="181" />
      </g>
      <!-- Santa Hat on Right Fork -->
      <g>
        <polygon class="ink-stroke festive-red" points="552,158 572,102 608,84 638,104 648,138 634,142 620,118 606,124 606,166" />
        <polyline class="fine-ink no-fill" points="586,104 606,124 612,104" />
        <polygon class="ink-stroke white-fill" points="544,166 550,152 566,154 578,148 594,154 610,154 616,168 604,176 584,172 566,174 550,172" />
        <polygon class="ink-stroke white-fill" points="644,132 654,136 658,146 654,156 644,160 634,156 630,146 634,136" />
      </g>
      <!-- Left Fork Hibiscus & Holly -->
      <g>
        <polygon class="ink-stroke festive-green" points="386,148 354,134 362,126 346,116 372,116 378,104 398,132" />
        <polygon class="ink-stroke festive-green" points="408,148 424,114 434,122 446,116 436,136 444,146 418,154" />
        <polygon class="ink-stroke festive-red" points="396,138 380,120 396,108 412,120" />
        <polygon class="ink-stroke festive-red" points="396,138 412,122 426,136 414,150" />
        <polygon class="ink-stroke festive-red" points="396,138 414,150 400,162 386,150" />
        <polygon class="ink-stroke festive-red" points="396,138 386,152 370,144 374,128" />
        <polygon class="fine-ink sun-gold" points="396,130 404,138 396,146 388,138" />
        <line class="fine-ink no-fill" x1="396" y1="138" x2="378" y2="112" />
        <polygon class="fine-ink sun-gold" points="374,108 382,108 382,116 374,116" />
        <polygon class="fine-ink festive-red" points="418,148 426,148 426,156 418,156" />
        <polygon class="fine-ink festive-red" points="426,154 434,154 434,162 426,162" />
        <polygon class="fine-ink festive-red" points="414,156 422,156 422,164 414,164" />
      </g>
      <!-- Retro Summer Sunglasses on Y-Crotch -->
      <g>
        <polygon class="ink-stroke white-fill" points="444,310 486,312 482,340 454,340" />
        <polygon class="ink-stroke white-fill" points="492,312 534,310 524,340 496,340" />
        <polygon class="ink-stroke white-fill" points="484,314 494,314 493,322 485,322" />
        <polygon class="fine-ink lens-fill" points="451,316 480,317 477,335 458,335" />
        <polygon class="fine-ink lens-fill" points="498,317 527,316 520,335 501,335" />
        <line class="band-highlight no-fill" x1="459" y1="320" x2="455" y2="330" />
        <line class="band-highlight no-fill" x1="467" y1="320" x2="462" y2="332" />
        <line class="band-highlight no-fill" x1="506" y1="320" x2="502" y2="330" />
        <line class="band-highlight no-fill" x1="514" y1="320" x2="509" y2="332" />
      </g>
      <!-- Upper Fairy Lights on Trunk -->
      <g>
        <polyline class="fine-ink no-fill" points="446,346 462,380 486,392 508,380 522,346" />
        <polygon class="fine-ink sun-gold" points="458,378 464,386 458,396 452,386" />
        <polygon class="fine-ink festive-red" points="486,390 492,398 486,408 480,398" />
        <polygon class="fine-ink festive-green" points="512,378 518,386 512,396 506,386" />
      </g>
    </svg>
  `);

  const slingBaseFrontImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="240 76 440 492">
      <defs><style>${sharedSvgStyles}</style></defs>
      <polygon class="sand-fill" points="434,530 458,522 486,526 514,522 534,530 534,546 434,546" />
      <polyline class="ink-stroke no-fill" points="436,530 458,522 486,526 514,522 532,530" />
    </svg>
  `);

  const slingFrontWrapImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="240 76 440 492">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="ink-stroke band-fill" points="594,196 616,192 618,204 596,208" />
        <polygon class="ink-stroke band-fill" points="550,185 598,187 596,197 549,195" />
        <polygon class="ink-stroke band-fill" points="549,195 596,197 595,207 548,205" />
        <polygon class="ink-stroke band-fill" points="548,204 596,206 598,215 550,213" />
        <line class="band-highlight no-fill" x1="560" y1="196" x2="586" y2="198" />
      </g>
    </svg>
  `);

  // ================= CURATED ENVIRONMENT SVGs (from scene.html) =================
  const lighthouseImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 176 268 124">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="fine-ink island-far" points="0,296 0,264 46,256 112,262 178,274 236,286 266,296" />
        <polygon class="island-shade" points="112,262 178,274 236,286 266,296 140,296 102,272" />
        <polygon class="fine-ink white-fill" points="86,266 90,218 104,218 108,266" />
        <polygon class="fine-ink festive-red" points="88,248 106,248 107,258 87,258" />
        <polygon class="fine-ink festive-red" points="89,228 105,228 106,238 88,238" />
        <rect class="fine-ink festive-green" x="85" y="214" width="24" height="5" />
        <rect class="fine-ink sun-gold" x="90" y="202" width="14" height="12" />
        <line class="fine-ink no-fill" x1="97" y1="202" x2="97" y2="214" />
        <polygon class="fine-ink festive-red" points="87,202 97,190 107,202" />
        <line class="fine-ink no-fill" x1="97" y1="190" x2="97" y2="184" />
        <rect class="fine-ink ink-fill" x="94" y="258" width="6" height="8" />
        <polygon class="fine-ink wood-fill" points="78,266 116,266 120,273 74,273" />
        <line class="fine-ink no-fill" x1="152" y1="274" x2="150" y2="250" />
        <polygon class="fine-ink festive-green" points="150,250 138,244 146,240 150,244 162,240 158,248" />
        <polygon class="fine-ink festive-green" points="150,248 142,256 150,252 158,258" />
        <line class="fine-ink no-fill" x1="184" y1="280" x2="188" y2="262" />
        <polygon class="fine-ink festive-green" points="188,262 178,258 186,254 198,258 192,265" />
      </g>
    </svg>
  `);

  const reefIslandImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="846 232 204 68">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="fine-ink island-far" points="852,296 882,276 926,264 976,268 1018,280 1044,296" />
        <polygon class="island-shade" points="956,266 976,268 1018,280 1044,296 968,296 948,274" />
        <polygon class="fine-ink wood-fill" points="938,278 962,278 960,290 940,290" />
        <polygon class="fine-ink festive-red" points="932,278 950,264 968,278" />
        <polygon class="fine-ink white-fill" points="944,278 950,264 956,278" />
        <line class="fine-ink no-fill" x1="910" y1="272" x2="904" y2="246" />
        <polygon class="fine-ink festive-green" points="904,246 890,242 900,236 914,238 918,246 908,248" />
        <line class="fine-ink no-fill" x1="984" y1="274" x2="992" y2="252" />
        <polygon class="fine-ink festive-green" points="992,252 980,248 990,244 1004,248 1000,256" />
      </g>
    </svg>
  `);

  const balloonImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="626 58 64 94">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="fine-ink white-fill" points="658,68 674,72 684,86 682,104 670,120 664,126 652,126 646,120 634,104 632,86 642,72" />
        <polygon class="fine-ink festive-red" points="658,68 666,70 671,86 669,104 662,126 654,126 647,104 645,86 650,70" />
        <polygon class="fine-ink festive-green" points="632,86 642,72 650,70 645,86 647,104 652,126 646,120 634,104" />
        <polyline class="fine-ink no-fill" stroke="#FBBF24" points="633,94 641,90 649,95 658,90 667,95 675,90 683,94" />
        <polygon class="fine-ink sun-gold" points="658,62 661,66 658,70 655,66" />
        <line class="fine-ink no-fill" x1="653" y1="126" x2="654" y2="135" />
        <line class="fine-ink no-fill" x1="663" y1="126" x2="662" y2="135" />
        <polygon class="fine-ink wood-fill" points="650,135 666,135 664,146 652,146" />
      </g>
    </svg>
  `);

  const sailboatImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="716 234 78 78">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <line class="ink-stroke no-fill" x1="752" y1="244" x2="752" y2="294" />
        <polygon class="ink-stroke festive-red" points="752,248 784,288 752,288" />
        <polygon class="ink-stroke white-fill" points="748,256 728,288 748,288" />
        <polygon class="fine-ink sun-gold" points="752,244 766,240 762,249 752,249" />
        <polygon class="ink-stroke wood-fill" points="722,292 786,292 778,306 730,306" />
        <line class="fine-ink" stroke="#18A06E" x1="726" y1="298" x2="782" y2="298" />
      </g>
    </svg>
  `);

  const seaBuoyImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="1084 278 44 52">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="fine-ink white-fill" points="1094,324 1098,302 1112,302 1116,324" />
        <polygon class="fine-ink festive-red" points="1096,312 1114,312 1115,320 1095,320" />
        <polyline class="fine-ink no-fill" points="1099,302 1105,290 1111,302" />
        <polygon class="fine-ink sun-gold" points="1105,283 1108,288 1105,293 1102,288" />
      </g>
    </svg>
  `);

  const palmTreeImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="804 136 156 420">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="ink-stroke wood-fill" points="878,548 886,488 898,420 902,350 896,280 882,216 896,212 914,276 922,350 918,424 910,492 904,548" />
        <polygon class="wood-shade" points="894,214 914,276 922,350 918,424 910,492 904,548 892,548 898,490 906,422 908,350 902,278 889,215" />
        <line class="fine-ink no-fill" x1="885" y1="496" x2="909" y2="494" />
        <line class="fine-ink no-fill" x1="892" y1="454" x2="914" y2="452" />
        <line class="fine-ink no-fill" x1="898" y1="410" x2="918" y2="408" />
        <line class="fine-ink no-fill" x1="902" y1="364" x2="921" y2="362" />
        <line class="fine-ink no-fill" x1="899" y1="316" x2="917" y2="314" />
        <line class="fine-ink no-fill" x1="892" y1="266" x2="910" y2="262" />
        <polygon class="ink-stroke festive-green" points="886,214 852,188 814,196 828,208 844,202 838,216 858,210 864,222 886,222" />
        <polyline class="fine-ink no-fill" points="884,216 852,200 822,198" />
        <polygon class="ink-stroke festive-green" points="888,212 864,166 832,146 844,164 858,166 856,180 872,186 888,214" />
        <polygon class="ink-stroke festive-green" points="894,212 912,166 942,144 934,164 922,170 928,184 912,190 896,216" />
        <polygon class="ink-stroke festive-green" points="896,216 932,202 954,224 938,230 928,220 926,236 912,226 894,224" />
        <polygon class="ink-stroke festive-green" points="884,220 842,224 812,250 832,250 846,240 848,254 868,238 886,228" />
        <polygon class="fine-ink wood-shade" points="876,220 886,218 890,228 882,236 874,230" />
        <polygon class="fine-ink wood-shade" points="888,222 898,220 902,230 894,238 886,232" />
        <polygon class="fine-ink wood-shade" points="882,230 892,228 896,238 888,246 880,240" />
        <!-- Hanging Baubles -->
        <line class="fine-ink no-fill" x1="836" y1="246" x2="836" y2="270" />
        <rect class="fine-ink sun-gold" x="832" y="268" width="8" height="6" />
        <polygon class="ink-stroke festive-red" points="830,274 842,274 848,284 842,294 830,294 824,284" />
        <polyline class="fine-ink no-fill" stroke="#FFFFFF" points="826,284 836,280 846,284" />
        <line class="fine-ink no-fill" x1="934" y1="226" x2="934" y2="252" />
        <rect class="fine-ink festive-red" x="930" y="250" width="8" height="6" />
        <polygon class="ink-stroke sun-gold" points="928,256 940,256 945,266 940,276 928,276 923,266" />
        <polygon class="fine-ink white-fill" points="934,261 938,266 934,271 930,266" />
      </g>
    </svg>
  `);

  // ================= 6 COLOURED GIFT BOX SPRITES =================
  // viewBox 0 0 96 106; front square 72x72 at x=4..76, y=26..98
  function makeGiftSprite(markup, mode) {
    let styles = sharedSvgStyles;
    if (mode === 'flash-gold') {
      styles = `
        .ink-stroke { stroke: #183642; stroke-width: 4.4; stroke-linecap: round; stroke-linejoin: round; }
        .fine-ink { stroke: #183642; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
        .wood-fill { fill: #FBBF24; }
        .wood-shade { fill: #F59E0B; }
        .sand-fill { fill: #FEF3C7; }
        .ocean-fill { fill: #FEF3C7; }
        .festive-red { fill: #FFFFFF; }
        .festive-green { fill: #FFFFFF; }
        .pouch-fill { fill: #F59E0B; }
        .sun-gold { fill: #FFFFFF; }
        .ink-fill { fill: #183642; }
        .white-fill { fill: #FBBF24; }
        .no-fill { fill: none; }
      `;
    } else if (mode === 'flash-red') {
      styles = `
        .ink-stroke { stroke: #FFFFFF; stroke-width: 4.2; stroke-linecap: round; stroke-linejoin: round; }
        .fine-ink { stroke: #FFFFFF; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
        .wood-fill { fill: #E12B38; }
        .wood-shade { fill: #183642; fill-opacity: 0.25; }
        .sand-fill { fill: #E12B38; }
        .ocean-fill { fill: #E12B38; }
        .festive-red { fill: #FFFFFF; }
        .festive-green { fill: #FFFFFF; }
        .pouch-fill { fill: #FFFFFF; }
        .sun-gold { fill: #FBBF24; }
        .ink-fill { fill: #FFFFFF; }
        .white-fill { fill: #E12B38; }
        .no-fill { fill: none; }
      `;
    }

    return makeSvgImg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 106">
        <defs><style>${styles}</style></defs>
        ${markup}
      </svg>
    `);
  }

  const boxDefinitions = {
    candyStripe: `
      <polygon class="ink-stroke white-fill" points="4,26 16,16 88,16 76,26" />
      <polygon class="ink-stroke sand-fill" points="76,26 88,16 88,88 76,98" />
      <rect class="ink-stroke white-fill" x="4" y="26" width="72" height="72" />
      <polygon class="fine-ink festive-red" points="4,34 20,26 36,26 4,50" />
      <polygon class="fine-ink festive-red" points="4,66 56,26 76,26 76,32 4,84" />
      <polygon class="fine-ink festive-red" points="20,98 76,56 76,72 40,98" />
      <rect class="fine-ink sun-gold" x="35" y="26" width="10" height="72" />
      <polygon class="fine-ink sun-gold" points="35,26 47,16 57,16 45,26" />
      <line class="fine-ink no-fill" x1="35" y1="44" x2="22" y2="52" />
      <polygon class="fine-ink white-fill" points="14,52 28,50 32,68 18,70" />
      <line class="fine-ink no-fill" x1="19" y1="58" x2="26" y2="57" />
      <line class="fine-ink no-fill" x1="20" y1="64" x2="27" y2="63" />
      <rect class="ink-stroke no-fill" x="4" y="26" width="72" height="72" />
    `,
    greenDots: `
      <polygon class="ink-stroke festive-green" points="4,26 16,16 88,16 76,26" />
      <polygon class="ink-stroke pouch-fill" points="76,26 88,16 88,88 76,98" />
      <rect class="ink-stroke festive-green" x="4" y="26" width="72" height="72" />
      <polygon class="fine-ink white-fill" points="20,36 26,42 20,48 14,42" />
      <polygon class="fine-ink white-fill" points="60,36 66,42 60,48 54,42" />
      <polygon class="fine-ink white-fill" points="20,76 26,82 20,88 14,82" />
      <polygon class="fine-ink white-fill" points="60,76 66,82 60,88 54,82" />
      <rect class="fine-ink festive-red" x="35" y="26" width="10" height="72" />
      <rect class="fine-ink festive-red" x="4" y="57" width="72" height="10" />
      <polygon class="fine-ink festive-red" points="76,57 88,47 88,57 76,67" />
      <rect class="fine-ink sun-gold" x="34" y="56" width="12" height="12" />
      <rect class="ink-stroke no-fill" x="4" y="26" width="72" height="72" />
    `,
    goldChevron: `
      <polygon class="ink-stroke sun-gold" points="4,26 16,16 88,16 76,26" />
      <polygon class="ink-stroke wood-shade" points="76,26 88,16 88,88 76,98" />
      <rect class="ink-stroke sun-gold" x="4" y="26" width="72" height="72" />
      <polyline class="fine-ink no-fill" points="6,44 16,36 26,44 36,36 46,44 56,36 74,44" />
      <polyline class="fine-ink no-fill" points="6,66 16,58 26,66 36,58 46,66 56,58 74,66" />
      <polyline class="fine-ink no-fill" points="6,86 16,78 26,86 36,78 46,86 56,78 74,86" />
      <rect class="fine-ink festive-green" x="35" y="26" width="10" height="72" />
      <polygon class="fine-ink festive-green" points="35,26 47,16 57,16 45,26" />
      <polygon class="fine-ink festive-green" points="66,24 80,10 88,20 74,28" />
      <polygon class="fine-ink festive-red" points="64,20 71,20 71,27 64,27" />
      <polygon class="fine-ink festive-red" points="70,25 77,25 77,32 70,32" />
      <rect class="ink-stroke no-fill" x="4" y="26" width="72" height="72" />
    `,
    snowflakeWhite: `
      <polygon class="ink-stroke white-fill" points="4,26 16,16 88,16 76,26" />
      <polygon class="ink-stroke ocean-fill" points="76,26 88,16 88,88 76,98" />
      <rect class="ink-stroke white-fill" x="4" y="26" width="72" height="72" />
      <polygon class="fine-ink sun-gold" points="20,34 23,41 30,44 23,47 20,54 17,47 10,44 17,41" />
      <polygon class="fine-ink sun-gold" points="60,70 63,77 70,80 63,83 60,90 57,83 50,80 57,77" />
      <line class="fine-ink no-fill" x1="56" y1="38" x2="66" y2="48" />
      <line class="fine-ink no-fill" x1="66" y1="38" x2="56" y2="48" />
      <line class="fine-ink no-fill" x1="15" y1="74" x2="25" y2="84" />
      <line class="fine-ink no-fill" x1="25" y1="74" x2="15" y2="84" />
      <rect class="fine-ink festive-red" x="35" y="26" width="10" height="72" />
      <rect class="fine-ink festive-red" x="4" y="57" width="72" height="10" />
      <polygon class="fine-ink festive-red" points="76,57 88,47 88,57 76,67" />
      <polygon class="fine-ink festive-red" points="32,24 14,12 16,26" />
      <polygon class="fine-ink festive-red" points="32,24 46,10 50,24" />
      <rect class="ink-stroke no-fill" x="4" y="26" width="72" height="72" />
    `,
    kraftTropical: `
      <polygon class="ink-stroke festive-green" points="4,26 16,16 88,16 76,26" />
      <polygon class="ink-stroke wood-shade" points="76,26 88,16 88,88 76,98" />
      <rect class="ink-stroke wood-fill" x="4" y="26" width="72" height="72" />
      <rect class="ink-stroke festive-green" x="2" y="24" width="76" height="15" />
      <polygon class="ink-stroke pouch-fill" points="78,24 89,15 89,30 78,39" />
      <rect class="fine-ink white-fill" x="24" y="24" width="9" height="74" />
      <line class="fine-ink no-fill" x1="28.5" y1="30" x2="28.5" y2="92" stroke-dasharray="4 4" />
      <polygon class="fine-ink festive-red" points="54,66 46,56 54,50 62,56" />
      <polygon class="fine-ink festive-red" points="54,66 62,58 70,66 62,74" />
      <polygon class="fine-ink festive-red" points="54,66 62,74 54,82 46,74" />
      <polygon class="fine-ink festive-red" points="54,66 46,74 38,66 46,58" />
      <polygon class="fine-ink sun-gold" points="54,62 58,66 54,70 50,66" />
      <rect class="ink-stroke no-fill" x="4" y="26" width="72" height="72" />
    `,
    heroBullseye: `
      <polygon class="ink-stroke festive-red" points="4,26 16,16 88,16 76,26" />
      <polygon class="ink-stroke festive-red" points="76,26 88,16 88,88 76,98" />
      <polygon class="wood-shade" opacity="0.35" points="76,26 88,16 88,88 76,98" />
      <rect class="ink-stroke festive-red" x="4" y="26" width="72" height="72" />
      <rect class="ink-stroke festive-red" x="1" y="23" width="78" height="14" />
      <rect class="fine-ink sun-gold" x="35" y="23" width="10" height="75" />
      <rect class="fine-ink sun-gold" x="4" y="57" width="72" height="10" />
      <polygon class="ink-stroke sun-gold" points="40,22 16,3 12,18 32,24" />
      <polygon class="ink-stroke sun-gold" points="40,22 64,3 68,18 48,24" />
      <polygon class="fine-ink white-fill" points="40,22 26,9 24,17" />
      <polygon class="fine-ink white-fill" points="40,22 54,9 56,17" />
      <rect class="fine-ink festive-green" x="35" y="16" width="10" height="10" />
      <polygon class="ink-stroke white-fill" points="40,42 54,48 60,62 54,76 40,82 26,76 20,62 26,48" />
      <polygon class="fine-ink festive-red" points="40,50 48,54 52,62 48,70 40,74 32,70 28,62 32,54" />
      <polygon class="fine-ink white-fill" points="40,56 45,62 40,68 35,62" />
      <rect class="ink-fill" x="38.5" y="60.5" width="3" height="3" />
    `
  };

  const boxSprites = {};
  Object.keys(boxDefinitions).forEach(function (key) {
    boxSprites[key] = {
      normal: makeGiftSprite(boxDefinitions[key], 'normal'),
      flashGold: makeGiftSprite(boxDefinitions[key], 'flash-gold'),
      flashRed: makeGiftSprite(boxDefinitions[key], 'flash-red')
    };
  });

  let activeCanvas = null;
  let activeCleanup = null;

  function mountGame(canvas) {
    if (!canvas || typeof Matter === 'undefined') return;
    if (activeCanvas === canvas && activeCleanup) return;

    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }

    activeCanvas = canvas;

    const resetBtn = document.getElementById('resetGameBtn');
    const scoreEl = document.getElementById('gameScore');
    const ctx = canvas.getContext('2d');
    const { Engine, World, Bodies, Body, Composite, Events } = Matter;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    let width = 0;
    let height = 0;
    let groundY = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let slingScale = 0.40;
    let pouchScale = 0.90;
    let orangeSize = ORANGE_SIZE;
    let slingDrawX = 0;
    let slingDrawY = 0;
    let slingPivot = { x: 0, y: 0 };
    let restBackPin = { x: 0, y: 0 };
    let restFrontPin = { x: 0, y: 0 };
    let anchor = { x: 0, y: 0 };
    let maxPull = 102;
    let stackCenterX = 0;
    let palletWidth = 168;

    let slingBend = 0;
    let slingBendTarget = 0;

    let envState = {
      clouds: [],
      gulls: [],
      sparkles: [],
      groundSegments: [],
      sandRipples: []
    };

    const GRAVITY_Y = 0.88;
    const STEP_GRAVITY = GRAVITY_Y * 0.001 * (1000 / 60) * (1000 / 60);

    const engine = Engine.create({
      positionIterations: 8,
      velocityIterations: 6
    });
    const world = engine.world;
    engine.gravity.y = GRAVITY_Y;

    let boxes = [];
    let impactFX = [];
    let debris = [];
    let orangeBody = null;

    let isDocked = isTouch;
    let isDragging = false;
    let isFlying = false;
    let settleFrames = 0;
    let hitstopFrames = 0;
    let shakePower = 0;
    let pullPos = { x: 0, y: 0 };
    let bandPos = { x: 0, y: 0 };
    let bandVel = { x: 0, y: 0 };
    let activePointerId = null;

    let rafId = 0;
    let destroyed = false;
    let isInView = true;
    let resizeObserver = null;
    let intersectionObserver = null;
    let frameCounter = 0;
    let animTime = 0;
    let gameExpression = 'neutral';
    let gameExpressionUntil = 0;
    let lastKnockedCount = 0;
    let cachedAccentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#DC5C2C';

    function refreshAccentColor() {
      cachedAccentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#DC5C2C';
      wakeRender();
    }

    function wakeRender() {
      if (destroyed || document.hidden || !isInView || rafId) return;
      rafId = requestAnimationFrame(render);
    }

    function setGameExpression(name, duration) {
      gameExpression = name;
      gameExpressionUntil = duration ? performance.now() + duration : 0;
    }

    function seededRandom(seed) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return function () {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    }

    function buildEnvironment() {
      const rand = seededRandom(Math.round(width * 17 + 41));
      const isMobile = width < 600;

      // Drifting polygonal clouds (keep sky airy, 2 on mobile, 3 on desktop)
      const clouds = [
        { x: width * 0.28, y: Math.max(24, height * 0.16), scale: isMobile ? 0.52 : 0.74, speed: 0.11 },
        { x: width * 0.63, y: Math.max(20, height * 0.12), scale: isMobile ? 0.46 : 0.68, speed: 0.08 }
      ];
      if (!isMobile) {
        clouds.push({ x: width * 0.84, y: Math.max(26, height * 0.17), scale: 0.56, speed: 0.14 });
      }

      // Smoothly gliding seagulls with wing-flap phase
      const gulls = [
        { x: width * 0.40, y: Math.max(28, height * 0.19), scale: isMobile ? 0.54 : 0.72, speed: 0.22, phase: 0.4 },
        { x: width * 0.72, y: Math.max(24, height * 0.16), scale: isMobile ? 0.46 : 0.60, speed: 0.17, phase: 2.3 }
      ];
      if (!isMobile) {
        gulls.push({ x: width * 0.44, y: Math.max(38, height * 0.26), scale: 0.50, speed: 0.19, phase: 1.4 });
      }

      // Subtle twinkling summer-holiday stars in upper sky
      const sparkles = [
        { x: width * 0.55, y: Math.max(28, height * 0.22), r: isMobile ? 4.5 : 6.5, color: SUN_GOLD, phase: 0.2 },
        { x: width * 0.77, y: Math.max(26, height * 0.20), r: isMobile ? 4 : 5.5, color: SUN_GOLD, phase: 2.1 }
      ];
      if (!isMobile) {
        sparkles.push({ x: width * 0.20, y: Math.max(28, height * 0.21), r: 5, color: FESTIVE_RED, phase: 4.0 });
      }

      // Clean segmented ground baseline (matching scene.html)
      const groundSegments = [];
      const slingLeft = slingDrawX + 36 * slingScale;
      const slingRight = slingDrawX + 412 * slingScale;
      const stackHalf = palletWidth * 0.5 + 8;
      const stackLeft = stackCenterX - stackHalf;
      const stackRight = stackCenterX + stackHalf;

      function isProtected(x) {
        return (x > slingLeft - 10 && x < slingRight + 10) || (x > stackLeft - 10 && x < stackRight + 10);
      }

      const step = isMobile ? 38 : 52;
      let gx = 10;
      let cur = [{ x: gx, y: groundY }];
      while (gx < width - 10) {
        const nextX = Math.min(width - 10, gx + step * (0.75 + rand() * 0.5));
        const prot = isProtected(gx) || isProtected(nextX);
        if (!prot && cur.length >= 2 && rand() < 0.18 && nextX < width - 44) {
          groundSegments.push(cur);
          gx = Math.min(width - 14, nextX + 12 + rand() * 14);
          cur = [{ x: gx, y: groundY }];
          continue;
        }
        cur.push({ x: nextX, y: groundY + (prot ? 0 : (rand() - 0.5) * 1.4) });
        gx = nextX;
      }
      if (cur.length > 1) groundSegments.push(cur);

      // Subtle foreground sand texture ripples below groundY
      const sandRipples = [];
      const rippleFracs = isMobile ? [0.18, 0.52, 0.84] : [0.09, 0.34, 0.56, 0.78, 0.92];
      for (let i = 0; i < rippleFracs.length; i++) {
        sandRipples.push({
          x: width * rippleFracs[i],
          y: groundY + 11 + (i % 2) * 3,
          w: isMobile ? 24 : 38
        });
      }

      envState = { clouds, gulls, sparkles, groundSegments, sandRipples };
    }

    function updateMetrics() {
      groundY = height - 22;
      const isMobile = width < 600;
      slingScale = isMobile ? 0.215 : 0.40;
      pouchScale = isMobile ? 0.61 : 0.90;
      orangeSize = isMobile ? 14 : ORANGE_SIZE;
      maxPull = isMobile ? 56 : 102;

      const trunkCenterX = isMobile
        ? Math.max(76, width * 0.25)
        : Math.max(205, Math.min(275, width * 0.24));

      slingDrawX = trunkCenterX - 244 * slingScale;
      slingDrawY = groundY - 472 * slingScale;

      slingPivot = {
        x: slingDrawX + 244 * slingScale,
        y: slingDrawY + 448 * slingScale
      };

      restBackPin = {
        x: slingDrawX + 162 * slingScale,
        y: slingDrawY + 111 * slingScale
      };
      restFrontPin = {
        x: slingDrawX + 326 * slingScale,
        y: slingDrawY + 123 * slingScale
      };
      anchor = {
        x: (restBackPin.x + restFrontPin.x) * 0.5,
        y: (restBackPin.y + restFrontPin.y) * 0.5 + 4 * pouchScale
      };

      stackCenterX = isMobile
        ? width - Math.max(66, width * 0.22)
        : width - Math.max(176, width * 0.20);

      palletWidth = isMobile ? 84 : 168;
    }

    function getSlingTransformParams() {
      return {
        angle: slingBend * 0.58,
        skew: -slingBend * 0.52
      };
    }

    function transformSlingPoint(pt) {
      const p = getSlingTransformParams();
      const dx = pt.x - slingPivot.x;
      const dy = pt.y - slingPivot.y;
      const sx = dx + p.skew * dy;
      const sy = dy;
      const c = Math.cos(p.angle);
      const s = Math.sin(p.angle);
      return {
        x: slingPivot.x + sx * c - sy * s,
        y: slingPivot.y + sx * s + sy * c
      };
    }

    function applySlingCanvasTransform() {
      const p = getSlingTransformParams();
      ctx.translate(slingPivot.x, slingPivot.y);
      ctx.rotate(p.angle);
      ctx.transform(1, 0, p.skew, 1, 0, 0);
      ctx.translate(-slingPivot.x, -slingPivot.y);
    }

    function addBox(x, y, size, kind) {
      const body = Bodies.rectangle(x, y, size, size, {
        restitution: 0.25,
        friction: 0.36,
        frictionStatic: 0.42,
        frictionAir: 0.008,
        density: 0.00085
      });
      body.size = size;
      body.kind = kind;
      body.homeX = x;
      body.homeY = y;
      body.impactTimer = 0;
      body.impactMax = 0;
      body.hitCount = 0;
      body.crackSeed = Math.random() * Math.PI * 2;
      boxes.push(body);
    }

    function updateScoreUI() {
      let knocked = 0;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        const moved = Math.hypot(b.position.x - b.homeX, b.position.y - b.homeY);
        const tilted = Math.abs(b.angle);
        if (moved > b.size * 0.48 || tilted > 0.36) {
          knocked++;
        }
      }
      if (scoreEl) scoreEl.textContent = `${knocked} / ${boxes.length}`;
      if (knocked > lastKnockedCount) setGameExpression('excited', 1100);
      lastKnockedCount = knocked;
    }

    function buildWorld() {
      World.clear(world, false);
      boxes = [];
      impactFX = [];
      debris = [];
      orangeBody = null;
      lastKnockedCount = 0;
      setGameExpression('happy', 700);
      isFlying = false;
      isDragging = false;
      settleFrames = 0;
      hitstopFrames = 0;
      shakePower = 0;
      slingBend = 0;
      slingBendTarget = 0;
      isDocked = isTouch;
      pullPos = { x: anchor.x, y: anchor.y };
      bandPos = { x: anchor.x, y: anchor.y + 8 * pouchScale };
      bandVel = { x: 0, y: 0 };
      document.body.classList.remove('cursor-in-slingshot');

      const ground = Bodies.rectangle(width / 2, groundY + 25, width + 1800, 50, {
        isStatic: true,
        friction: 0.65
      });

      World.add(world, [ground]);

      if (width < 600) {
        const s = 21;
        const gap = 2;
        const step = s + gap;
        const rows = [
          ['candyStripe', 'greenDots', 'goldChevron'],
          ['snowflakeWhite', 'kraftTropical'],
          ['heroBullseye']
        ];

        for (let r = 0; r < rows.length; r++) {
          const rowKinds = rows[r];
          const rowW = (rowKinds.length - 1) * step;
          const startX = stackCenterX - rowW / 2;
          const y = groundY - s / 2 - r * (s + 0.5);
          for (let c = 0; c < rowKinds.length; c++) {
            addBox(startX + c * step, y, s, rowKinds[c]);
          }
        }
      } else {
        const s = 36;
        const gap = 4;
        const step = s + gap;
        const rows = [
          ['candyStripe', 'greenDots', 'goldChevron', 'kraftTropical'],
          ['snowflakeWhite', 'candyStripe', 'greenDots'],
          ['kraftTropical', 'goldChevron'],
          ['heroBullseye']
        ];

        for (let r = 0; r < rows.length; r++) {
          const rowKinds = rows[r];
          const rowW = (rowKinds.length - 1) * step;
          const startX = stackCenterX - rowW / 2;
          const y = groundY - s / 2 - r * (s + 0.5);
          for (let c = 0; c < rowKinds.length; c++) {
            addBox(startX + c * step, y, s, rowKinds[c]);
          }
        }
      }

      World.add(world, boxes);
      updateScoreUI();
      wakeRender();
    }

    function resize(force) {
      if (destroyed) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      if (!force && nextW === Math.round(width) && nextH === Math.round(height) && boxes.length > 0) {
        return;
      }

      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      updateMetrics();
      buildEnvironment();
      buildWorld();
    }

    // Scene-themed Summer Christmas Impact Frames (Restrained, crisp, never obscures visibility)
    function spawnImpactEffect(x, y, intensity, targetBox) {
      const clamped = Math.min(1, Math.max(0.25, intensity / 18));

      if (targetBox) {
        const frames = clamped > 0.55 ? 4 : 3;
        targetBox.impactTimer = Math.max(targetBox.impactTimer, frames);
        targetBox.impactMax = Math.max(targetBox.impactMax, frames);
        targetBox.hitCount = Math.min(3, targetBox.hitCount + 1);
      }

      // Alternating festive red & sun-gold radial rays
      const tickCount = Math.round(6 + clamped * 4);
      const ticks = [];
      for (let i = 0; i < tickCount; i++) {
        const a = (Math.PI * 2 * i) / tickCount + (Math.random() - 0.5) * 0.28;
        ticks.push({
          angle: a,
          inner: (10 + Math.random() * 5) * pouchScale,
          len: (9 + Math.random() * 12) * (0.65 + clamped * 0.55) * pouchScale,
          color: i % 2 === 0 ? FESTIVE_RED : SUN_GOLD
        });
      }

      impactFX.push({
        x: x,
        y: y,
        frame: 0,
        maxFrames: 9,
        starR: (10 + clamped * 9) * pouchScale,
        ringR: 8 * pouchScale,
        ringMaxR: (28 + clamped * 22) * pouchScale,
        rot: Math.random() * Math.PI * 0.25,
        ticks: ticks
      });

      // Holiday confetti diamonds, mini 4-pt stars & coastal seafoam droplets
      const palette = [FESTIVE_RED, FESTIVE_GREEN, SUN_GOLD, SEA_DEEP, '#FFFFFF'];
      const shardCount = Math.round(5 + clamped * 4);
      for (let i = 0; i < shardCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.8 + Math.random() * (3.2 + clamped * 2.6);
        debris.push({
          x: x,
          y: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 2.0,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.28,
          size: (2.8 + Math.random() * 2.8) * pouchScale,
          kind: i % 3 === 0 ? 'star' : (i % 3 === 1 ? 'ribbon' : 'diamond'),
          color: palette[i % palette.length],
          life: 1
        });
      }

      shakePower = Math.max(shakePower, 1.1 + clamped * 1.6);
      if (clamped > 0.52) {
        hitstopFrames = Math.max(hitstopFrames, 2);
      }
    }

    Events.on(engine, 'collisionStart', function (event) {
      for (let i = 0; i < event.pairs.length; i++) {
        const pair = event.pairs[i];
        const a = pair.bodyA;
        const b = pair.bodyB;

        if (orangeBody && (a === orangeBody || b === orangeBody)) {
          const other = a === orangeBody ? b : a;
          if (!other.isStatic) {
            const relVx = orangeBody.velocity.x - other.velocity.x;
            const relVy = orangeBody.velocity.y - other.velocity.y;
            const relSpeed = Math.hypot(relVx, relVy);

            if (relSpeed > 3.0) {
              const mx = (orangeBody.position.x + other.position.x) * 0.5;
              const my = (orangeBody.position.y + other.position.y) * 0.5;
              spawnImpactEffect(mx, my, relSpeed, other);
              setGameExpression('confused', 320);

              const pushBoost = Math.min(0.10, relSpeed * 0.005);
              Body.applyForce(other, other.position, {
                x: relVx * pushBoost * 0.06,
                y: (relVy * pushBoost - 0.014) * 0.06
              });
              Body.setAngularVelocity(
                other,
                other.angularVelocity + (Math.random() > 0.5 ? 1 : -1) * Math.min(0.26, relSpeed * 0.015)
              );

              for (let j = 0; j < boxes.length; j++) {
                const nb = boxes[j];
                if (nb === other) continue;
                const dx = nb.position.x - mx;
                const dy = nb.position.y - my;
                const d = Math.hypot(dx, dy);
                if (d < 102 && d > 1) {
                  const falloff = 1 - d / 102;
                  nb.impactTimer = Math.max(nb.impactTimer, 2);
                  nb.impactMax = Math.max(nb.impactMax, 2);
                  const impulse = falloff * Math.min(0.03, relSpeed * 0.0017);
                  Body.applyForce(nb, nb.position, {
                    x: (dx / d) * impulse,
                    y: (dy / d) * impulse - 0.004 * falloff
                  });
                }
              }
            }
          }
        } else if (!a.isStatic && !b.isStatic) {
          const relSpeed = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
          if (relSpeed > 7.2) {
            const mx = (a.position.x + b.position.x) * 0.5;
            const my = (a.position.y + b.position.y) * 0.5;
            a.impactTimer = Math.max(a.impactTimer, 2);
            a.impactMax = Math.max(a.impactMax, 2);
            b.impactTimer = Math.max(b.impactTimer, 2);
            b.impactMax = Math.max(b.impactMax, 2);
            if (relSpeed > 9.5) {
              spawnImpactEffect(mx, my, relSpeed * 0.45, null);
            }
          }
        }
      }
    });

    function getPointerPos(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    function dist(a, b) {
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    // Reduced slingshot power a bit more (0.63 -> 0.54) for a gentler, more controlled arc
    function getLaunchPower() {
      const targetDist = Math.max(190, stackCenterX - anchor.x);
      const maxVx = Math.min(31, Math.max(16, Math.sqrt(targetDist * 1.18)));
      return (maxVx / maxPull) * 0.60;
    }

    function clampPull(pos) {
      const dx = pos.x - anchor.x;
      const dy = pos.y - anchor.y;
      const d = Math.hypot(dx, dy);
      let nx = pos.x;
      let ny = pos.y;
      if (d > maxPull) {
        const ratio = maxPull / d;
        nx = anchor.x + dx * ratio;
        ny = anchor.y + dy * ratio;
      }
      ny = Math.min(groundY - 18, ny);
      nx = Math.max(16, nx);
      return { x: nx, y: ny };
    }

    function onPointerMove(e) {
      const pos = getPointerPos(e);

      if (isDragging) {
        pullPos = clampPull(pos);
        bandPos.x = pullPos.x;
        bandPos.y = pullPos.y;
        bandVel.x = 0;
        bandVel.y = 0;
        const pullRatioX = (pullPos.x - anchor.x) / maxPull;
        slingBendTarget = Math.max(-0.14, Math.min(0.14, pullRatioX * 0.13));
        setGameExpression('skeptical', 120);
        wakeRender();
        return;
      }

      if (!isTouch && !isFlying) {
        const nearAnchor = dist(pos, anchor) < 72;
        if (nearAnchor && !isDocked) {
          if (orangeBody) {
            Composite.remove(world, orangeBody);
            orangeBody = null;
          }
          isDocked = true;
          pullPos = { x: anchor.x, y: anchor.y };
          document.body.classList.add('cursor-in-slingshot');
          canvas.style.cursor = 'grab';
          wakeRender();
        } else if (!nearAnchor && isDocked) {
          isDocked = false;
          document.body.classList.remove('cursor-in-slingshot');
          canvas.style.cursor = '';
        }
      }
    }

    function onPointerLeave() {
      if (!isDragging && !isTouch) {
        isDocked = false;
        document.body.classList.remove('cursor-in-slingshot');
        canvas.style.cursor = '';
      }
    }

    function onPointerDown(e) {
      if (isFlying) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const pos = getPointerPos(e);
      if (dist(pos, anchor) < 84) {
        if (orangeBody) {
          Composite.remove(world, orangeBody);
          orangeBody = null;
        }
        isDocked = true;
        isDragging = true;
        activePointerId = e.pointerId;
        canvas.setPointerCapture(e.pointerId);
        document.body.classList.add('cursor-in-slingshot');
        canvas.style.cursor = 'grabbing';
        pullPos = clampPull(pos);
        bandPos.x = pullPos.x;
        bandPos.y = pullPos.y;
        bandVel.x = 0;
        bandVel.y = 0;
        const pullRatioX = (pullPos.x - anchor.x) / maxPull;
        slingBendTarget = Math.max(-0.14, Math.min(0.14, pullRatioX * 0.13));
        wakeRender();
      }
    }

    function releasePointerCaptureSafe(pointerId) {
      try {
        if (canvas.hasPointerCapture && canvas.hasPointerCapture(pointerId)) {
          canvas.releasePointerCapture(pointerId);
        }
      } catch (err) {}
    }

    function onPointerCancel(e) {
      if (!isDragging || e.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      releasePointerCaptureSafe(e.pointerId);
      canvas.style.cursor = '';
      document.body.classList.remove('cursor-in-slingshot');
      slingBendTarget = 0;
      pullPos = { x: anchor.x, y: anchor.y };
      isDocked = isTouch;
    }

    function onPointerUp(e) {
      if (!isDragging || e.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      releasePointerCaptureSafe(e.pointerId);
      canvas.style.cursor = '';
      document.body.classList.remove('cursor-in-slingshot');

      const dx = anchor.x - pullPos.x;
      const dy = anchor.y - pullPos.y;
      const pullDist = Math.hypot(dx, dy);

      slingBendTarget = 0;

      if (pullDist < 12) {
        pullPos = { x: anchor.x, y: anchor.y };
        isDocked = isTouch;
        return;
      }

      const power = getLaunchPower();
      orangeBody = Bodies.rectangle(pullPos.x, pullPos.y, orangeSize, orangeSize, {
        restitution: 0.42,
        friction: 0.25,
        frictionAir: 0.002,
        density: 0.018
      });

      World.add(world, orangeBody);
      Body.setVelocity(orangeBody, { x: dx * power, y: dy * power });

      bandVel.x = dx * 0.34;
      bandVel.y = dy * 0.34;

      isFlying = true;
      setGameExpression('surprised', 900);
      isDocked = false;
      settleFrames = 0;
      pullPos = { x: anchor.x, y: anchor.y };
      wakeRender();
    }

    function onWindowResize() {
      resize(false);
    }

    function onPageShow(e) {
      if (e.persisted) {
        refreshAccentColor();
        resize(true);
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        wakeRender();
      }
    }

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('pageshow', onPageShow);
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('orange-theme-changed', refreshAccentColor);

    if (resetBtn) {
      resetBtn.addEventListener('click', buildWorld);
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(function () {
        resize(false);
      });
      resizeObserver.observe(canvas);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(function (entries) {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        if (isInView) {
          wakeRender();
        } else {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
          if (!isDragging) {
            document.body.classList.remove('cursor-in-slingshot');
          }
        }
      }, { rootMargin: '80px 0px', threshold: 0 });
      intersectionObserver.observe(canvas);
    }

    function updateSlingshotBend() {
      const ease = isDragging ? 0.26 : 0.22;
      slingBend += (slingBendTarget - slingBend) * ease;
      if (Math.abs(slingBend - slingBendTarget) < 0.0005) {
        slingBend = slingBendTarget;
      }
    }

    function updateBandPhysics(liveAnchor) {
      if (isDragging) return;
      const targetX = liveAnchor.x;
      const targetY = isDocked ? liveAnchor.y : liveAnchor.y + 12 * pouchScale;
      const stiffness = 0.28;
      const damping = 0.76;
      bandVel.x = (bandVel.x + (targetX - bandPos.x) * stiffness) * damping;
      bandVel.y = (bandVel.y + (targetY - bandPos.y) * stiffness) * damping;
      bandPos.x += bandVel.x;
      bandPos.y += bandVel.y;
    }

    function updateEnvironmentMotion() {
      for (let i = 0; i < envState.clouds.length; i++) {
        const c = envState.clouds[i];
        c.x += c.speed;
        if (c.x > width + 65) c.x = -65;
      }
      for (let i = 0; i < envState.gulls.length; i++) {
        const g = envState.gulls[i];
        g.x += g.speed;
        if (g.x > width + 36) g.x = -36;
      }
    }

    function localToWorld(origin, angle, lx, ly) {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      return {
        x: origin.x + lx * c - ly * s,
        y: origin.y + lx * s + ly * c
      };
    }

    function getPouchAngle(liveAnchor) {
      if (isDragging) {
        const dx = liveAnchor.x - pullPos.x;
        const dy = liveAnchor.y - pullPos.y;
        if (Math.hypot(dx, dy) > 4) {
          return Math.atan2(dy, dx);
        }
      }
      return 0;
    }

    function drawSun(x, y, scale) {
      const pulse = 1 + Math.sin(animTime * 0.03) * 0.05;
      const rayAngle = animTime * 0.004;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Soft breathing outer warm halo
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(253, 230, 138, 0.30)';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        const px = Math.cos(a) * 44;
        const py = Math.sin(a) * 44;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Slowly rotating chiseled sunbeams
      ctx.save();
      ctx.rotate(rayAngle);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
        ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.stroke();
      }
      ctx.restore();

      // Octagonal Sun Core
      ctx.fillStyle = SUN_GOLD;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        const px = Math.cos(a) * 19;
        const py = Math.sin(a) * 19;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crisp highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        const px = Math.cos(a) * 11;
        const py = Math.sin(a) * 11;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    function drawDriftwoodFairyFence(startX, endX, baseY) {
      const span = endX - startX;
      if (span < 120) return;

      const postCount = span > 260 ? 4 : 3;
      const posts = [];
      for (let i = 0; i < postCount; i++) {
        posts.push(startX + (span * i) / (postCount - 1));
      }

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Draped fairy-light cords with tiny breeze sag
      const sway = Math.sin(animTime * 0.035) * 0.9;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.25;
      for (let i = 0; i < posts.length - 1; i++) {
        const x1 = posts[i];
        const x2 = posts[i + 1];
        const mx = (x1 + x2) * 0.5;
        ctx.beginPath();
        ctx.moveTo(x1, baseY - 14);
        ctx.quadraticCurveTo(mx, baseY - 2 + sway, x2, baseY - 14);
        ctx.stroke();
      }

      // Chiseled Driftwood Posts + Tiny Holly Top
      for (let i = 0; i < posts.length; i++) {
        const px = posts[i];
        ctx.fillStyle = WOOD_FILL;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px - 3, baseY - 19);
        ctx.lineTo(px + 3, baseY - 20);
        ctx.lineTo(px + 3.5, baseY + 1);
        ctx.lineTo(px - 2.5, baseY + 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Holly diamond accent
        ctx.fillStyle = FESTIVE_GREEN;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px - 4.5, baseY - 16);
        ctx.lineTo(px, baseY - 20);
        ctx.lineTo(px + 4.5, baseY - 16);
        ctx.lineTo(px, baseY - 13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Softly twinkling Christmas fairy light bulbs along each span
      const bulbColors = [FESTIVE_RED, SUN_GOLD, FESTIVE_GREEN];
      let bulbIdx = 0;
      for (let i = 0; i < posts.length - 1; i++) {
        const x1 = posts[i];
        const x2 = posts[i + 1];
        const fracs = [0.26, 0.5, 0.74];
        for (let j = 0; j < fracs.length; j++) {
          const t = fracs[j];
          const bx = x1 + (x2 - x1) * t;
          const sag = 4 * t * (1 - t) * (12 + sway);
          const by = baseY - 14 + sag;
          const col = bulbColors[bulbIdx % bulbColors.length];
          const glow = 0.55 + 0.45 * Math.sin(animTime * 0.06 + bulbIdx * 1.4);

          // Soft glow halo
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.22 * glow;
          ctx.beginPath();
          ctx.arc(bx, by + 3, 5.2, 0, Math.PI * 2);
          ctx.fill();

          // Faceted diamond bulb
          ctx.globalAlpha = 1;
          ctx.fillStyle = col;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + 2.5, by + 3.2);
          ctx.lineTo(bx, by + 6.8);
          ctx.lineTo(bx - 2.5, by + 3.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          bulbIdx++;
        }
      }

      ctx.restore();
    }

    function drawLivingEnvironment() {
      const isMobile = width < 600;
      const seaH = isMobile ? 28 : 42;
      const horizonY = groundY - seaH;

      ctx.save();

      // 1. Airy Horizon Sky Glow (seamlessly fades into #FFFFFF at top of canvas)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, 'rgba(235, 247, 255, 0)');
      skyGrad.addColorStop(0.55, 'rgba(245, 251, 255, 0.52)');
      skyGrad.addColorStop(1, 'rgba(255, 248, 232, 0.78)');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, horizonY);

      // 2. Radiant Summer Sun (top-left, clear of UI)
      drawSun(isMobile ? 42 : 66, isMobile ? 34 : 44, isMobile ? 0.52 : 0.72);

      // 3. Drifting Polygonal Clouds
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.25;
      ctx.lineJoin = 'round';
      for (let i = 0; i < envState.clouds.length; i++) {
        const c = envState.clouds[i];
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.scale, c.scale);
        ctx.beginPath();
        ctx.moveTo(-42, 12);
        ctx.lineTo(-34, -2);
        ctx.lineTo(-18, -6);
        ctx.lineTo(-4, -18);
        ctx.lineTo(20, -14);
        ctx.lineTo(30, -2);
        ctx.lineTo(44, 3);
        ctx.lineTo(46, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(24, 54, 66, 0.35)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-30, 6);
        ctx.lineTo(30, 6);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Gently Bobbing Holiday Hot Air Balloon (mid-center upper sky)
      if (balloonImg.complete && balloonImg.naturalWidth > 0) {
        const bScale = isMobile ? 0.42 : 0.56;
        const bw = 64 * bScale;
        const bh = 94 * bScale;
        const bx = width * (isMobile ? 0.50 : 0.47) + Math.sin(animTime * 0.011) * 5;
        const by = Math.max(12, height * 0.08) + Math.sin(animTime * 0.022) * 3.5;
        const bTilt = Math.sin(animTime * 0.018) * 0.035;
        ctx.save();
        ctx.translate(bx, by + bh * 0.5);
        ctx.rotate(bTilt);
        ctx.drawImage(balloonImg, -bw * 0.5, -bh * 0.5, bw, bh);
        ctx.restore();
      }

      // 5. Flapping Coastal Seagulls
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round';
      for (let i = 0; i < envState.gulls.length; i++) {
        const g = envState.gulls[i];
        const flap = Math.sin(animTime * 0.11 + g.phase) * 3.2;
        const bob = Math.cos(animTime * 0.055 + g.phase) * 1.4;
        ctx.save();
        ctx.translate(g.x, g.y + bob);
        ctx.scale(g.scale, g.scale);
        ctx.beginPath();
        ctx.moveTo(-15, 2 + flap);
        ctx.lineTo(-7, -4 - flap * 0.35);
        ctx.lineTo(0, 1);
        ctx.lineTo(7, -4 - flap * 0.35);
        ctx.lineTo(15, 2 + flap);
        ctx.stroke();
        ctx.restore();
      }

      // 6. Soft Twinkling Sky Sparkles
      for (let i = 0; i < envState.sparkles.length; i++) {
        const sp = envState.sparkles[i];
        const pulse = 0.78 + 0.22 * Math.sin(animTime * 0.05 + sp.phase);
        const r = sp.r * pulse;
        const ir = r * 0.3;
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.globalAlpha = 0.65 + 0.35 * pulse;
        ctx.fillStyle = sp.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(ir, -ir);
        ctx.lineTo(r, 0);
        ctx.lineTo(ir, ir);
        ctx.lineTo(0, r);
        ctx.lineTo(-ir, ir);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-ir, -ir);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 7. Distant Horizon Landmarks (Lighthouse on far-left desktop + Reef Island in mid-right)
      if (!isMobile && lighthouseImg.complete && lighthouseImg.naturalWidth > 0) {
        const lhS = Math.min(0.56, Math.max(0.36, slingDrawX / 260));
        const lhW = 268 * lhS;
        const lhH = 124 * lhS;
        const lhY = horizonY - 120 * lhS;

        // Subtle pulsing lighthouse golden beacon rays
        const beamAlpha = 0.16 + 0.12 * Math.sin(animTime * 0.045);
        const lampX = 97 * lhS;
        const lampY = lhY + (208 - 176) * lhS;
        ctx.save();
        ctx.fillStyle = `rgba(251, 191, 36, ${beamAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(lampX + 4, lampY);
        ctx.lineTo(lampX + 76 * lhS, lampY - 22 * lhS);
        ctx.lineTo(lampX + 76 * lhS, lampY + 14 * lhS);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.drawImage(lighthouseImg, 0, lhY, lhW, lhH);
      }

      if (reefIslandImg.complete && reefIslandImg.naturalWidth > 0) {
        const riS = isMobile ? 0.42 : 0.62;
        const riW = 204 * riS;
        const riH = 68 * riS;
        const riX = width * (isMobile ? 0.56 : 0.62) - riW * 0.5;
        ctx.drawImage(reefIslandImg, riX, horizonY - 64 * riS, riW, riH);
      }

      // 8. Layered 3-Tone Tropical Ocean (from scene.html)
      ctx.fillStyle = SEA_DEEP;
      ctx.fillRect(0, horizonY, width, seaH * 0.34);

      ctx.fillStyle = SEA_MID;
      ctx.fillRect(0, horizonY + seaH * 0.34, width, seaH * 0.34);

      ctx.fillStyle = SEA_SHALLOW;
      ctx.fillRect(0, horizonY + seaH * 0.68, width, seaH * 0.36);

      // Crisp Ocean Horizon Line
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Sunlit Ocean Reflection Shimmer Dashes Below Sun
      const sunX = isMobile ? 42 : 66;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const shimmer = Math.sin(animTime * 0.05 + i * 1.3) * 3;
        const rw = (isMobile ? 16 : 24) - i * 4;
        const ry = horizonY + 5 + i * (seaH * 0.22);
        ctx.lineWidth = 1.8 - i * 0.25;
        ctx.beginPath();
        ctx.moveTo(sunX - rw + shimmer, ry);
        ctx.lineTo(sunX + rw + shimmer, ry);
        ctx.stroke();
      }

      // Animated Gentle Ocean Wave Ripples
      ctx.strokeStyle = 'rgba(24, 54, 66, 0.42)';
      ctx.lineWidth = 1.15;
      const waveFracs = isMobile ? [0.22, 0.58] : [0.16, 0.38, 0.58, 0.78];
      for (let i = 0; i < waveFracs.length; i++) {
        const drift = Math.sin(animTime * 0.025 + i * 1.7) * 5;
        const wx = width * waveFracs[i] + drift;
        const wy = horizonY + seaH * (i % 2 === 0 ? 0.42 : 0.66);
        const step = isMobile ? 6 : 8;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + step, wy - 2.6);
        ctx.lineTo(wx + step * 2, wy);
        ctx.lineTo(wx + step * 3, wy - 2.6);
        ctx.lineTo(wx + step * 4, wy);
        ctx.stroke();
      }

      // 9. Gently Bobbing Center Festive Sailboat
      if (sailboatImg.complete && sailboatImg.naturalWidth > 0) {
        const sbS = isMobile ? 0.36 : 0.52;
        const sbW = 78 * sbS;
        const sbH = 78 * sbS;
        const sbX = width * (isMobile ? 0.48 : 0.51) + Math.sin(animTime * 0.012) * 4;
        const sbY = horizonY + seaH * 0.16 + Math.sin(animTime * 0.036) * 1.8;
        const sbRock = Math.sin(animTime * 0.032) * 0.04;
        ctx.save();
        ctx.translate(sbX, sbY);
        ctx.rotate(sbRock);
        ctx.drawImage(sailboatImg, -sbW * 0.5, -sbH * 0.85, sbW, sbH);
        ctx.restore();
      }

      // 10. Bobbing Candy-Striped Sea Buoy (Desktop right lagoon)
      if (!isMobile && seaBuoyImg.complete && seaBuoyImg.naturalWidth > 0) {
        const buS = 0.48;
        const buW = 44 * buS;
        const buH = 52 * buS;
        const buX = stackCenterX - palletWidth * 0.5 - 32;
        if (buX > width * 0.58) {
          const buY = horizonY + seaH * 0.56 + Math.sin(animTime * 0.045 + 1.2) * 1.6;
          const buRock = Math.sin(animTime * 0.042 + 0.5) * 0.07;
          ctx.save();
          ctx.translate(buX, buY);
          ctx.rotate(buRock);
          ctx.drawImage(seaBuoyImg, -buW * 0.5, -buH * 0.86, buW, buH);
          ctx.restore();
        }
      }

      // 11. Animated Scalloped Seafoam Breaking on Shoreline + Warm Golden Sand Floor
      const foamY = groundY - (isMobile ? 5 : 7);
      const tideShift = Math.sin(animTime * 0.038) * 1.4;
      const scallopStep = isMobile ? 28 : 40;

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(0, foamY + tideShift);
      for (let sx = 0; sx <= width + scallopStep; sx += scallopStep) {
        const waveOff = Math.sin(animTime * 0.04 + sx * 0.04) * 1.6;
        ctx.lineTo(sx + scallopStep * 0.5, foamY - 3 + waveOff);
        ctx.lineTo(sx + scallopStep, foamY + 2 + tideShift);
      }
      ctx.lineTo(width, groundY + 4);
      ctx.lineTo(0, groundY + 4);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(24, 54, 66, 0.45)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(0, foamY + tideShift);
      for (let sx = 0; sx <= width + scallopStep; sx += scallopStep) {
        const waveOff = Math.sin(animTime * 0.04 + sx * 0.04) * 1.6;
        ctx.lineTo(sx + scallopStep * 0.5, foamY - 3 + waveOff);
        ctx.lineTo(sx + scallopStep, foamY + 2 + tideShift);
      }
      ctx.stroke();

      // Wet shoreline sand + Warm beach sand floor
      ctx.fillStyle = SAND_WET;
      ctx.fillRect(0, groundY - 2, width, 6);
      ctx.fillStyle = SAND_FILL;
      ctx.fillRect(0, groundY + 2, width, height - groundY);

      // 12. Low-Profile Driftwood Fairy-Light Fence in Center Corridor (Desktop only, zero clutter)
      if (!isMobile) {
        const fenceStart = Math.max(slingDrawX + 408 * slingScale + 26, width * 0.37);
        const fenceEnd = Math.min(stackCenterX - palletWidth * 0.5 - 28, width * 0.68);
        drawDriftwoodFairyFence(fenceStart, fenceEnd, groundY);
      }

      // 13. Far-Right Leaning Palm Tree with Gentle Wind Sway
      if (palmTreeImg.complete && palmTreeImg.naturalWidth > 0) {
        const palmS = isMobile ? 0.27 : 0.42;
        const pmW = 156 * palmS;
        const pmH = 420 * palmS;
        const sway = Math.sin(animTime * 0.022) * 0.018;
        const baseX = width - pmW * 0.35 - (isMobile ? 2 : 8);
        const baseY = groundY;
        ctx.save();
        ctx.translate(baseX, baseY);
        ctx.rotate(sway);
        ctx.drawImage(palmTreeImg, -pmW * 0.65, -412 * palmS, pmW, pmH);
        ctx.restore();
      }

      ctx.restore();
    }

    function drawBeachGroundAndPallet() {
      const isMobile = width < 600;
      ctx.save();

      // Segmented Shoreline Ground Baseline
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < envState.groundSegments.length; i++) {
        const seg = envState.groundSegments[i];
        ctx.beginPath();
        ctx.moveTo(seg[0].x, seg[0].y);
        for (let j = 1; j < seg.length; j++) {
          ctx.lineTo(seg[j].x, seg[j].y);
        }
        ctx.stroke();
      }

      // Soft Foreground Sand Ripples Below Ground Line
      ctx.strokeStyle = 'rgba(24, 54, 66, 0.34)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < envState.sandRipples.length; i++) {
        const rp = envState.sandRipples[i];
        ctx.beginPath();
        ctx.moveTo(rp.x - rp.w * 0.5, rp.y);
        ctx.lineTo(rp.x, rp.y - 2.2);
        ctx.lineTo(rp.x + rp.w * 0.5, rp.y);
        ctx.stroke();
      }

      // Driftwood Beach Boardwalk Pallet beneath Gift Stack
      const px = stackCenterX - palletWidth * 0.5;
      const pw = palletWidth;
      const ph = isMobile ? 8 : 11;

      ctx.fillStyle = SAND_WET;
      ctx.beginPath();
      ctx.moveTo(px - 2, groundY + ph);
      ctx.lineTo(px + pw + 6, groundY + ph);
      ctx.lineTo(px + pw, groundY + ph + 4);
      ctx.lineTo(px + 4, groundY + ph + 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = WOOD_FILL;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.45;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(px, groundY);
      ctx.lineTo(px + 7, groundY - 5);
      ctx.lineTo(px + pw + 7, groundY - 5);
      ctx.lineTo(px + pw, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = WOOD_FILL;
      ctx.fillRect(px, groundY, pw, ph);
      ctx.strokeRect(px, groundY, pw, ph);

      ctx.fillStyle = WOOD_SHADE;
      ctx.beginPath();
      ctx.moveTo(px + pw, groundY);
      ctx.lineTo(px + pw + 7, groundY - 5);
      ctx.lineTo(px + pw + 7, groundY + ph - 5);
      ctx.lineTo(px + pw, groundY + ph);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = WOOD_SHADE;
      ctx.lineWidth = 1.05;
      const slotW = pw * 0.19;
      const slotH = ph * 0.58;
      const slotY = groundY + ph - slotH;
      const slots = [0.10, 0.41, 0.71];
      for (let i = 0; i < slots.length; i++) {
        ctx.fillRect(px + pw * slots[i], slotY, slotW, slotH);
        ctx.strokeRect(px + pw * slots[i], slotY, slotW, slotH);
      }

      ctx.restore();
    }

    function drawRubberStrap(pin, target, withHalo) {
      const stretch = dist(pin, target);
      const ratio = Math.min(1, stretch / (maxPull + 30));
      const strapW = Math.max(3.4, 6.4 - ratio * 2.6) * pouchScale;
      const slack = !isDragging && !isDocked && Math.hypot(bandVel.x, bandVel.y) < 1.2 ? 6 * pouchScale : 0;

      const midX = (pin.x + target.x) * 0.5;
      const midY = (pin.y + target.y) * 0.5 + slack;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (withHalo) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = strapW + 4.5 * pouchScale;
        ctx.beginPath();
        ctx.moveTo(pin.x, pin.y);
        ctx.quadraticCurveTo(midX, midY, target.x, target.y);
        ctx.stroke();
      }

      ctx.strokeStyle = INK;
      ctx.lineWidth = strapW + 2.4 * pouchScale;
      ctx.beginPath();
      ctx.moveTo(pin.x, pin.y);
      ctx.quadraticCurveTo(midX, midY, target.x, target.y);
      ctx.stroke();

      ctx.strokeStyle = FESTIVE_RED;
      ctx.lineWidth = strapW;
      ctx.beginPath();
      ctx.moveTo(pin.x, pin.y);
      ctx.quadraticCurveTo(midX, midY, target.x, target.y);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1.15 * pouchScale;
      const t1x = pin.x + (target.x - pin.x) * 0.14;
      const t1y = pin.y + (target.y - pin.y) * 0.14 + slack * 0.24;
      const t2x = pin.x + (target.x - pin.x) * 0.86;
      const t2y = pin.y + (target.y - pin.y) * 0.86 + slack * 0.24;
      ctx.beginPath();
      ctx.moveTo(t1x, t1y);
      ctx.quadraticCurveTo(midX, midY, t2x, t2y);
      ctx.stroke();

      ctx.restore();
    }

    function drawPouchBack(origin, angle) {
      ctx.save();
      ctx.translate(origin.x, origin.y);
      ctx.rotate(angle);
      ctx.scale(pouchScale, pouchScale);
      ctx.fillStyle = POUCH_GREEN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-20, -7);
      ctx.lineTo(-5, -18);
      ctx.lineTo(12, -14);
      ctx.lineTo(9, 13);
      ctx.lineTo(-13, 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function drawPouchFront(origin, angle) {
      ctx.save();
      ctx.translate(origin.x, origin.y);
      ctx.rotate(angle);
      ctx.scale(pouchScale, pouchScale);

      ctx.fillStyle = POUCH_GREEN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(-20, -6);
      ctx.lineTo(-29, -1);
      ctx.lineTo(-27, 10);
      ctx.lineTo(-17, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-25, 2);
      ctx.lineTo(-19, 1);
      ctx.stroke();

      ctx.fillStyle = POUCH_GREEN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-20, -4);
      ctx.lineTo(-12, -7);
      ctx.lineTo(-11, 7);
      ctx.lineTo(11, 7);
      ctx.lineTo(7, 17);
      ctx.lineTo(-13, 19);
      ctx.lineTo(-20, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.15;
      ctx.setLineDash([2.5, 3]);
      ctx.beginPath();
      ctx.moveTo(-16, -2);
      ctx.lineTo(-15, 12);
      ctx.lineTo(5, 13);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = SUN_GOLD;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.fillRect(4, -15, 5.5, 5.5);
      ctx.strokeRect(4, -15, 5.5, 5.5);
      ctx.fillRect(4, 9, 5.5, 5.5);
      ctx.strokeRect(4, 9, 5.5, 5.5);

      ctx.restore();
    }

    function drawTensionFX(origin, angle) {
      const pullDist = dist(anchor, pullPos);
      if (pullDist < 24 * pouchScale) return;
      const alpha = Math.min(1, (pullDist - 24 * pouchScale) / (maxPull - 24 * pouchScale));

      ctx.save();
      ctx.translate(origin.x, origin.y);
      ctx.rotate(angle);
      ctx.scale(pouchScale, pouchScale);
      ctx.strokeStyle = `rgba(24, 54, 66, ${0.82 * alpha})`;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-35, -10);
      ctx.lineTo(-40, 2);
      ctx.lineTo(-34, 14);
      ctx.stroke();

      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-43, -7);
      ctx.lineTo(-46, 2);
      ctx.lineTo(-42, 11);
      ctx.stroke();
      ctx.restore();
    }

    // Normalized medium eye geometry matching orange-core.js FIGMA_REACTIONS
    const SLING_FIGMA_PATHS = typeof Path2D !== 'undefined' ? {
      neutral:   [new Path2D('M27 27h10v22H27Z'), new Path2D('M63 27h10v22H63Z')],
      happy:     [new Path2D('M23 42 32 30l9 12-5 4-4-5-4 5Z'), new Path2D('M59 42 68 30l9 12-5 4-4-5-4 5Z')],
      excited:   [new Path2D('m23 29 9 4 9-4-3 18H26Z'), new Path2D('m59 29 9 4 9-4-3 18H62Z')],
      skeptical: [new Path2D('m23 38 18-5 2 6-18 5Z'), new Path2D('m61 30 14 2-2 14-14-2Z')],
      surprised: [new Path2D('m32 27 9 11-9 11-9-11Z'), new Path2D('m68 27 9 11-9 11-9-11Z')],
      confused:  [new Path2D('m24 33 15 4-2 10-15-4Z'), new Path2D('m62 28 13 6-6 14-13-6Z')]
    } : null;

    function drawOrange(x, y, angle, lookX, lookY, inPouch) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(orangeSize / ORANGE_SIZE, orangeSize / ORANGE_SIZE);

      if (inPouch) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-ORANGE_SIZE / 2 - 2.2, -ORANGE_SIZE / 2 - 2.2, ORANGE_SIZE + 4.4, ORANGE_SIZE + 4.4);
      }

      ctx.fillStyle = cachedAccentColor;
      ctx.fillRect(-ORANGE_SIZE / 2, -ORANGE_SIZE / 2, ORANGE_SIZE, ORANGE_SIZE);

      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.strokeRect(-ORANGE_SIZE / 2, -ORANGE_SIZE / 2, ORANGE_SIZE, ORANGE_SIZE);

      const expression = (gameExpressionUntil && performance.now() < gameExpressionUntil)
        ? gameExpression
        : (isDragging ? 'skeptical' : (isFlying ? 'surprised' : 'neutral'));
      const maxOff = expression === 'neutral' ? 1.8 : 1.0;
      const ex = Math.max(-maxOff, Math.min(maxOff, lookX));
      const ey = Math.max(-maxOff, Math.min(maxOff, lookY));

      ctx.save();
      ctx.beginPath();
      ctx.rect(-ORANGE_SIZE / 2, -ORANGE_SIZE / 2, ORANGE_SIZE, ORANGE_SIZE);
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      if (SLING_FIGMA_PATHS) {
        const paths = SLING_FIGMA_PATHS[expression] || SLING_FIGMA_PATHS.neutral;
        ctx.translate(ex, ey);
        ctx.scale(ORANGE_SIZE / 72, ORANGE_SIZE / 72);
        ctx.translate(-50, -36);
        for (let i = 0; i < paths.length; i++) ctx.fill(paths[i]);
      } else {
        ctx.fillRect(-5.0 + ex, -3.2 + ey, 2.6, 5.2);
        ctx.fillRect(2.4 + ex, -3.2 + ey, 2.6, 5.2);
      }
      ctx.restore();
      ctx.restore();
    }

    function drawTrajectory() {
      const dx = anchor.x - pullPos.x;
      const dy = anchor.y - pullPos.y;
      if (Math.hypot(dx, dy) < 12) return;

      const power = getLaunchPower();
      let vx = dx * power;
      let vy = dy * power;
      let px = pullPos.x;
      let py = pullPos.y;

      const maxAimDist = Math.max(115, (stackCenterX - anchor.x) * 0.54);
      const pts = [];
      for (let i = 0; i < 24; i++) {
        vx *= 0.998;
        vy = vy * 0.998 + STEP_GRAVITY;
        px += vx;
        py += vy;
        if (py > groundY - 8 || px > width - 20) break;
        if (Math.hypot(px - anchor.x, py - anchor.y) > maxAimDist) break;
        if (i > 1) {
          pts.push({ x: px, y: py });
        }
      }

      if (pts.length < 3) return;

      ctx.save();
      ctx.lineWidth = 1.75;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 0; i < pts.length - 1; i += 2) {
        const p1 = pts[i];
        const p2 = pts[Math.min(pts.length - 1, i + 1)];
        const t = i / (pts.length - 1);
        const alpha = (1 - t * 0.72) * 0.78;
        ctx.strokeStyle = `rgba(24, 54, 66, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      const last = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      const a = Math.atan2(last.y - prev.y, last.x - prev.x);
      ctx.translate(last.x, last.y);
      ctx.rotate(a);
      ctx.strokeStyle = 'rgba(24, 54, 66, 0.58)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-6, -4.5);
      ctx.lineTo(1, 0);
      ctx.lineTo(-6, 4.5);
      ctx.stroke();
      ctx.restore();
    }

    function drawBoxCracks(b, strokeColor) {
      if (b.hitCount <= 0) return;
      const s = b.size * 0.42;
      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeColor === '#FFFFFF' ? 1.6 : 1.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.rotate(b.crackSeed);
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, -s * 0.6);
      ctx.lineTo(-s * 0.15, -s * 0.05);
      ctx.lineTo(s * 0.35, -s * 0.35);
      if (b.hitCount >= 2) {
        ctx.moveTo(-s * 0.15, -s * 0.05);
        ctx.lineTo(s * 0.25, s * 0.55);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawBoxes() {
      const sorted = boxes.slice().sort(function (a, b) {
        if (Math.abs(b.position.y - a.position.y) > 8) {
          return b.position.y - a.position.y;
        }
        return a.position.x - b.position.x;
      });

      ctx.save();
      ctx.fillStyle = 'rgba(213, 158, 94, 0.38)';
      for (let i = 0; i < sorted.length; i++) {
        const b = sorted[i];
        if (b.position.x < -100 || b.position.x > width + 100) continue;
        const clearance = groundY - (b.position.y + b.size * 0.5);
        if (clearance < 24) {
          ctx.beginPath();
          ctx.moveTo(b.position.x - b.size * 0.5, groundY);
          ctx.lineTo(b.position.x + b.size * 0.65, groundY);
          ctx.lineTo(b.position.x + b.size * 0.52, groundY + 4);
          ctx.lineTo(b.position.x - b.size * 0.42, groundY + 4);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();

      for (let i = 0; i < sorted.length; i++) {
        const b = sorted[i];
        if (b.position.x < -120 || b.position.x > width + 120) continue;

        const pair = boxSprites[b.kind] || boxSprites.candyStripe;
        const k = b.size / 72;

        let sprite = pair.normal;
        let scalePop = 1;
        let crackColor = INK;

        // Crisp 2-stage festive flash: Sun-Gold highlight -> Festive Red inversion -> Normal
        if (b.impactTimer > 0) {
          const progress = b.impactTimer / Math.max(1, b.impactMax);
          scalePop = 1 + progress * 0.065;
          if (b.impactTimer >= 3) {
            sprite = pair.flashGold;
            crackColor = INK;
          } else if (b.impactTimer === 2) {
            sprite = pair.flashRed;
            crackColor = '#FFFFFF';
          }
        }

        ctx.save();
        ctx.translate(b.position.x, b.position.y);
        ctx.rotate(b.angle);
        ctx.scale(scalePop, scalePop);

        if (sprite.complete && sprite.naturalWidth > 0) {
          ctx.drawImage(sprite, -b.size / 2 - 4 * k, -b.size / 2 - 26 * k, 96 * k, 106 * k);
        } else {
          ctx.fillStyle = FESTIVE_RED;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.8;
          ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size);
          ctx.strokeRect(-b.size / 2, -b.size / 2, b.size, b.size);
        }

        drawBoxCracks(b, crackColor);

        // Scene-themed target-lock corner brackets (from full scene.html Top_Target_Lock_FX)
        if (b.impactTimer >= 1) {
          ctx.strokeStyle = b.impactTimer >= 2 ? SUN_GOLD : INK;
          ctx.lineWidth = 1.5;
          const pad = b.size * 0.58;
          ctx.beginPath();
          ctx.moveTo(-pad, -pad + 6);
          ctx.lineTo(-pad, -pad);
          ctx.lineTo(-pad + 6, -pad);
          ctx.moveTo(pad - 6, -pad);
          ctx.lineTo(pad, -pad);
          ctx.lineTo(pad, -pad + 6);
          ctx.moveTo(-pad, pad - 6);
          ctx.lineTo(-pad, pad);
          ctx.lineTo(-pad + 6, pad);
          ctx.moveTo(pad - 6, pad);
          ctx.lineTo(pad, pad);
          ctx.lineTo(pad, pad - 6);
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    function drawImpactFX() {
      for (let i = impactFX.length - 1; i >= 0; i--) {
        const fx = impactFX[i];
        const t = fx.frame / fx.maxFrames;
        const alpha = Math.max(0, 1 - t);

        ctx.save();
        ctx.translate(fx.x, fx.y);

        // Coastal Seafoam Splash Octagon Ring
        ctx.globalAlpha = alpha * 0.78;
        ctx.strokeStyle = fx.frame < 2 ? SEA_DEEP : INK;
        ctx.lineWidth = (fx.frame < 2 ? 2.2 : 1.3) * alpha + 0.4;
        ctx.beginPath();
        const sides = 8;
        for (let s = 0; s < sides; s++) {
          const a = (Math.PI * 2 * s) / sides + 0.39;
          const px = Math.cos(a) * fx.ringR;
          const py = Math.sin(a) * fx.ringR;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // Alternating Festive Red & Sun-Gold Impact Rays
        ctx.globalAlpha = alpha * 0.92;
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.55;
        for (let j = 0; j < fx.ticks.length; j++) {
          const tk = fx.ticks[j];
          const r1 = tk.inner + t * 14 * pouchScale;
          const r2 = r1 + tk.len * (1 - t * 0.45);
          ctx.strokeStyle = tk.color;
          ctx.beginPath();
          ctx.moveTo(Math.cos(tk.angle) * r1, Math.sin(tk.angle) * r1);
          ctx.lineTo(Math.cos(tk.angle) * r2, Math.sin(tk.angle) * r2);
          ctx.stroke();
        }

        // Signature 8-Point Holiday Sun-Star Pop (clean, compact, 5 frames)
        if (fx.frame <= 4) {
          const pop = fx.frame === 0 ? 1.18 : 1 - fx.frame * 0.17;
          const r = fx.starR * pop;
          const ir = r * 0.42;
          ctx.rotate(fx.rot + fx.frame * 0.08);
          ctx.globalAlpha = 1 - fx.frame * 0.18;
          ctx.fillStyle = fx.frame === 0 ? SUN_GOLD : '#FFFFFF';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.45;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          const pts = 8;
          for (let p = 0; p < pts * 2; p++) {
            const rad = p % 2 === 0 ? r : ir;
            const a = (Math.PI * p) / pts;
            const px = Math.cos(a) * rad;
            const py = Math.sin(a) * rad;
            if (p === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // White center diamond
          ctx.fillStyle = fx.frame === 0 ? '#FFFFFF' : FESTIVE_RED;
          const dr = r * 0.24;
          ctx.beginPath();
          ctx.moveTo(0, -dr);
          ctx.lineTo(dr, 0);
          ctx.lineTo(0, dr);
          ctx.lineTo(-dr, 0);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      // Festive Confetti Diamonds, Mini 4-Point Stars & Ribbon Bits
      for (let i = debris.length - 1; i >= 0; i--) {
        const d = debris[i];
        if (d.life <= 0 || d.y > groundY + 10) continue;

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.globalAlpha = Math.min(1, d.life * 1.35);
        ctx.fillStyle = d.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;

        if (d.kind === 'star') {
          const r = d.size * 1.15;
          const ir = r * 0.34;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(ir, -ir);
          ctx.lineTo(r, 0);
          ctx.lineTo(ir, ir);
          ctx.lineTo(0, r);
          ctx.lineTo(-ir, ir);
          ctx.lineTo(-r, 0);
          ctx.lineTo(-ir, -ir);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (d.kind === 'ribbon') {
          ctx.fillRect(-d.size * 1.1, -d.size * 0.42, d.size * 2.2, d.size * 0.84);
          ctx.strokeRect(-d.size * 1.1, -d.size * 0.42, d.size * 2.2, d.size * 0.84);
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -d.size);
          ctx.lineTo(d.size * 0.78, 0);
          ctx.lineTo(0, d.size);
          ctx.lineTo(-d.size * 0.78, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function advanceEffects() {
      for (let i = 0; i < boxes.length; i++) {
        if (boxes[i].impactTimer > 0) boxes[i].impactTimer--;
      }
      for (let i = impactFX.length - 1; i >= 0; i--) {
        const fx = impactFX[i];
        fx.ringR += (fx.ringMaxR - fx.ringR) * 0.32;
        fx.frame++;
        if (fx.frame >= fx.maxFrames) {
          impactFX.splice(i, 1);
        }
      }
      for (let i = debris.length - 1; i >= 0; i--) {
        const d = debris[i];
        d.vy += 0.16;
        d.vx *= 0.985;
        d.x += d.vx;
        d.y += d.vy;
        d.rot += d.vrot;
        d.life -= 0.032;
        if (d.life <= 0 || d.y > groundY + 10) {
          debris.splice(i, 1);
        }
      }
    }

    function render() {
      rafId = 0;
      if (destroyed || document.hidden || !isInView) return;
      frameCounter++;

      if (width >= 10 && height >= 10) {
        if (hitstopFrames > 0) {
          hitstopFrames--;
        } else {
          animTime++;
          advanceEffects();
          Engine.update(engine, 1000 / 60);
          updateSlingshotBend();
          updateEnvironmentMotion();
        }

        const liveBackPin = transformSlingPoint(restBackPin);
        const liveFrontPin = transformSlingPoint(restFrontPin);
        const liveAnchor = {
          x: (liveBackPin.x + liveFrontPin.x) * 0.5,
          y: (liveBackPin.y + liveFrontPin.y) * 0.5 + 4 * pouchScale
        };

        if (hitstopFrames <= 0) {
          updateBandPhysics(liveAnchor);
        }

        if (frameCounter % 12 === 0) {
          updateScoreUI();
        }

        ctx.clearRect(0, 0, width, height);

        ctx.save();
        if (shakePower > 0.12) {
          const sx = (Math.random() - 0.5) * shakePower * 2;
          const sy = (Math.random() - 0.5) * shakePower * 2;
          ctx.translate(sx, sy);
          if (hitstopFrames <= 0) {
            shakePower *= 0.72;
          }
        } else {
          shakePower = 0;
        }

        drawLivingEnvironment();
        drawBeachGroundAndPallet();

        const slingW = 440 * slingScale;
        const slingH = 492 * slingScale;

        if (slingBaseBackImg.complete && slingBaseBackImg.naturalWidth > 0) {
          ctx.drawImage(slingBaseBackImg, slingDrawX, slingDrawY, slingW, slingH);
        }

        ctx.save();
        applySlingCanvasTransform();
        if (slingWoodImg.complete && slingWoodImg.naturalWidth > 0) {
          ctx.drawImage(slingWoodImg, slingDrawX, slingDrawY, slingW, slingH);
        }
        ctx.restore();

        if (slingBaseFrontImg.complete && slingBaseFrontImg.naturalWidth > 0) {
          ctx.drawImage(slingBaseFrontImg, slingDrawX, slingDrawY, slingW, slingH);
        }

        const pouchOrigin = isDragging ? pullPos : bandPos;
        const pouchAngle = getPouchAngle(liveAnchor);
        const topEye = localToWorld(pouchOrigin, pouchAngle, 6.8 * pouchScale, -12.2 * pouchScale);
        const botEye = localToWorld(pouchOrigin, pouchAngle, 6.8 * pouchScale, 11.5 * pouchScale);

        drawRubberStrap(liveBackPin, topEye, false);

        if (isDragging) {
          drawTrajectory();
          drawTensionFX(pouchOrigin, pouchAngle);
        }

        drawPouchBack(pouchOrigin, pouchAngle);

        if (isDragging) {
          const dx = liveAnchor.x - pullPos.x;
          const dy = liveAnchor.y - pullPos.y;
          drawOrange(pullPos.x, pullPos.y, pouchAngle, dx * 0.04, dy * 0.04, true);
        } else if (isDocked && !isFlying) {
          drawOrange(pouchOrigin.x, pouchOrigin.y, 0, 1.5, 0, true);
        }

        drawPouchFront(pouchOrigin, pouchAngle);
        drawRubberStrap(liveFrontPin, botEye, true);

        ctx.save();
        applySlingCanvasTransform();
        if (slingFrontWrapImg.complete && slingFrontWrapImg.naturalWidth > 0) {
          ctx.drawImage(slingFrontWrapImg, slingDrawX, slingDrawY, slingW, slingH);
        }
        ctx.restore();

        drawBoxes();

        if (orangeBody) {
          if (orangeBody.position.x > -80 && orangeBody.position.x < width + 80) {
            drawOrange(
              orangeBody.position.x,
              orangeBody.position.y,
              orangeBody.angle,
              orangeBody.velocity.x * 0.25,
              orangeBody.velocity.y * 0.25,
              false
            );
          }

          const speed = Math.hypot(orangeBody.velocity.x, orangeBody.velocity.y);
          const offscreen = orangeBody.position.x > width + 36 || orangeBody.position.x < -60;
          if (speed < 0.22 || offscreen) {
            settleFrames++;
          } else {
            settleFrames = 0;
          }

          if (settleFrames > 16) {
            isFlying = false;
            if (isTouch || offscreen) {
              Composite.remove(world, orangeBody);
              orangeBody = null;
              if (isTouch) isDocked = true;
            }
          }
        }

        drawImpactFX();
        ctx.restore();
      }

      if (!destroyed && !document.hidden && isInView) {
        rafId = requestAnimationFrame(render);
      }
    }

    activeCleanup = function () {
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('resize', onWindowResize);
      window.removeEventListener('pageshow', onPageShow);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('orange-theme-changed', refreshAccentColor);
      if (resetBtn) resetBtn.removeEventListener('click', buildWorld);
      if (resizeObserver) resizeObserver.disconnect();
      if (intersectionObserver) intersectionObserver.disconnect();
      document.body.classList.remove('cursor-in-slingshot');
      World.clear(world, false);
      Engine.clear(engine);
    };

    resize(true);
    wakeRender();
  }

  function checkAndMount() {
    const canvas = document.getElementById('slingshotCanvas');
    if (!canvas) {
      if (activeCleanup) {
        activeCleanup();
        activeCleanup = null;
        activeCanvas = null;
      }
      return;
    }
    if (canvas !== activeCanvas) {
      mountGame(canvas);
    }
  }

  window.initSlingshotGame = checkAndMount;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAndMount);
  } else {
    checkAndMount();
  }

  window.addEventListener('pageshow', checkAndMount);
})();
