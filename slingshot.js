(function () {
  if (window.__slingshotBootstrapped) {
    if (typeof window.initSlingshotGame === 'function') {
      window.initSlingshotGame();
    }
    return;
  }
  window.__slingshotBootstrapped = true;

  const INK = '#DC5C2C';
  const ORANGE_SIZE = 22;

  function makeSvgImg(svg) {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return img;
  }

  const sharedSvgStyles = `
    .ink-stroke { stroke: #DC5C2C; stroke-width: 4.0; stroke-linecap: round; stroke-linejoin: round; }
    .fine-ink { stroke: #DC5C2C; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
    .wood-fill { fill: #FFFFFF; }
    .wood-shade { fill: #DC5C2C; fill-opacity: 0.13; }
    .grip-fill { fill: #FFFFFF; }
    .band-fill { fill: #DC5C2C; }
    .band-highlight { stroke: #FFFFFF; stroke-width: 2.0; stroke-linecap: round; stroke-linejoin: round; stroke-opacity: 0.8; }
    .ink-fill { fill: #DC5C2C; }
    .white-fill { fill: #FFFFFF; }
    .no-fill { fill: none; }
  `;

  const slingBaseBackImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="270 136 400 432">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="wood-shade" points="328,548 640,548 626,562 344,562" />
        <polygon class="ink-stroke white-fill" points="334,548 366,524 426,514 542,514 602,524 632,548" />
        <polygon class="wood-shade" points="542,514 602,524 632,548 536,548 522,522" />
        <polyline class="fine-ink no-fill" points="364,538 394,532 422,538" />
        <polyline class="fine-ink no-fill" points="552,534 584,532 606,540" />
        <polygon class="fine-ink white-fill" points="424,536 440,532 446,542 428,544" />
        <polygon class="ink-stroke wood-fill" points="402,520 456,464 468,476 420,524" />
        <polygon class="wood-shade" points="410,522 462,470 468,476 420,524" />
        <polygon class="ink-stroke wood-fill" points="384,524 398,504 414,508 408,526" />
        <line class="fine-ink no-fill" x1="398" y1="504" x2="402" y2="524" />
        <polygon class="ink-stroke wood-fill" points="510,464 566,520 548,524 500,476" />
        <polygon class="wood-shade" points="510,464 566,520 556,522 505,470" />
        <polygon class="ink-stroke wood-fill" points="554,508 570,504 584,524 560,526" />
        <line class="fine-ink no-fill" x1="570" y1="504" x2="566" y2="524" />
        <polyline class="ink-stroke white-fill" points="292,548 282,524 298,536 306,514 316,536 330,522 322,548" />
        <polyline class="ink-stroke white-fill" points="614,548 608,526 622,538 630,516 638,538 650,526 644,548" />
      </g>
    </svg>
  `);

  const slingWoodImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="270 136 400 432">
      <defs><style>${sharedSvgStyles}</style></defs>
      <g>
        <polygon class="ink-stroke wood-fill" points="456,526 456,448 454,378 444,336 414,264 388,200 394,189 385,178 380,152 404,146 422,154 426,176 420,186 428,198 452,264 474,314 488,322 504,314 526,264 550,208 558,198 552,186 558,160 586,156 604,168 598,192 590,202 596,214 564,278 524,340 514,380 510,448 512,526" />
        <polygon class="wood-shade" points="494,332 524,340 514,380 510,448 512,526 494,526 492,448 494,380" />
        <polygon class="wood-shade" points="586,156 604,168 598,192 590,202 596,214 564,278 524,340 508,334 548,274 578,210 584,184" />
        <polygon class="wood-shade" points="406,152 422,154 426,176 420,186 428,198 452,264 474,314 488,322 464,316 440,262 414,196" />
        <polygon class="fine-ink white-fill" points="380,152 404,146 422,154 402,162" />
        <polygon class="fine-ink no-fill" points="392,153 403,150 412,154 402,157" />
        <polygon class="fine-ink white-fill" points="558,160 586,156 604,168 580,174" />
        <polygon class="fine-ink no-fill" points="570,162 585,160 594,166 580,169" />
        <polygon class="ink-stroke wood-fill" points="454,378 440,368 438,382 454,394" />
        <line class="fine-ink no-fill" x1="440" y1="368" x2="446" y2="380" />
        <polygon class="fine-ink wood-shade" points="484,344 492,358 484,374 476,358" />
        <line class="fine-ink no-fill" x1="484" y1="352" x2="484" y2="366" />
        <polyline class="fine-ink no-fill" points="404,218 424,262 444,308" />
        <polyline class="fine-ink no-fill" points="554,230 532,276 510,318" />
        <line class="fine-ink no-fill" x1="468" y1="340" x2="466" y2="394" />
        <line class="fine-ink no-fill" x1="500" y1="352" x2="498" y2="396" />
        <line class="fine-ink no-fill" x1="472" y1="490" x2="472" y2="520" />
        <line class="fine-ink no-fill" x1="496" y1="486" x2="496" y2="522" />
        <polygon class="ink-stroke grip-fill" points="454,404 512,404 510,474 456,474" />
        <polygon class="fine-ink wood-shade" points="454,404 512,414 511,426 455,416" />
        <line class="ink-stroke no-fill" x1="454" y1="416" x2="511" y2="426" />
        <line class="ink-stroke no-fill" x1="455" y1="430" x2="511" y2="440" />
        <polygon class="fine-ink wood-shade" points="455,442 511,452 510,464 456,454" />
        <line class="ink-stroke no-fill" x1="456" y1="454" x2="510" y2="464" />
        <polygon class="fine-ink ink-fill" points="458,476 466,476 466,484 458,484" />
        <polygon class="fine-ink ink-fill" points="502,476 510,476 510,484 502,484" />
      </g>
      <g>
        <polygon class="ink-stroke band-fill" points="384,180 364,174 360,184 378,190" />
        <polygon class="ink-stroke band-fill" points="384,175 426,171 428,180 386,184" />
        <polygon class="ink-stroke band-fill" points="386,184 428,180 427,190 385,194" />
        <polygon class="ink-stroke band-fill" points="385,193 427,189 429,198 388,202" />
        <line class="band-highlight no-fill" x1="394" y1="184" x2="418" y2="181" />
      </g>
    </svg>
  `);

  const slingBaseFrontImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="270 136 400 432">
      <defs><style>${sharedSvgStyles}</style></defs>
      <polygon class="white-fill" points="434,530 458,522 486,526 514,522 534,530 534,546 434,546" />
      <polyline class="ink-stroke no-fill" points="436,530 458,522 486,526 514,522 532,530" />
    </svg>
  `);

  const slingFrontWrapImg = makeSvgImg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="270 136 400 432">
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

  function makeBoxSprite(innerMarkup, topExtra, inverted) {
    const styles = inverted
      ? `
        .ink-stroke { stroke: #FFFFFF; stroke-width: 4.2; stroke-linecap: round; stroke-linejoin: round; }
        .fine-ink { stroke: #FFFFFF; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
        .wood-fill { fill: #DC5C2C; }
        .wood-shade { fill: #FFFFFF; fill-opacity: 0.22; }
        .band-fill { fill: #FFFFFF; }
        .ink-fill { fill: #FFFFFF; }
        .white-fill { fill: #DC5C2C; }
        .no-fill { fill: none; }
      `
      : sharedSvgStyles;

    return makeSvgImg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 92">
        <defs><style>${styles}</style></defs>
        <polygon class="ink-stroke wood-fill" points="4,16 20,4 92,4 76,16" />
        ${topExtra || ''}
        <polygon class="ink-stroke wood-fill" points="76,16 92,4 92,76 76,88" />
        <polygon class="wood-shade" points="76,16 92,4 92,76 76,88" />
        <polygon class="ink-stroke white-fill" points="4,16 76,16 76,88 4,88" />
        ${innerMarkup}
      </svg>
    `);
  }

  const boxDefinitions = {
    crateBrace: {
      inner: `
        <polygon class="fine-ink no-fill" points="14,26 66,26 66,78 14,78" />
        <line class="fine-ink no-fill" x1="14" y1="70" x2="58" y2="26" />
        <line class="fine-ink no-fill" x1="22" y1="78" x2="66" y2="34" />
        <polygon class="ink-fill" points="7,19 11,19 11,23 7,23" />
        <polygon class="ink-fill" points="69,19 73,19 73,23 69,23" />
        <polygon class="ink-fill" points="7,81 11,81 11,85 7,85" />
        <polygon class="ink-fill" points="69,81 73,81 73,85 69,85" />
      `
    },
    tapedBox: {
      inner: `
        <polygon class="fine-ink wood-shade" points="30,16 50,16 50,34 30,34" />
        <line class="fine-ink no-fill" x1="40" y1="34" x2="40" y2="44" />
        <polygon class="fine-ink white-fill" points="20,44 60,44 60,76 20,76" />
        <polygon class="ink-fill" points="40,52 48,60 40,68 32,60" />
        <line class="fine-ink no-fill" x1="26" y1="71" x2="54" y2="71" />
      `
    },
    xBrace: {
      inner: `
        <polygon class="fine-ink no-fill" points="14,26 66,26 66,78 14,78" />
        <line class="fine-ink no-fill" x1="14" y1="26" x2="66" y2="78" />
        <line class="fine-ink no-fill" x1="66" y1="26" x2="14" y2="78" />
        <line class="fine-ink no-fill" x1="81" y1="40" x2="87" y2="35" />
        <line class="fine-ink no-fill" x1="81" y1="51" x2="87" y2="46" />
      `
    },
    bullseyeOct: {
      inner: `
        <polygon class="fine-ink no-fill" points="13,25 67,25 67,79 13,79" />
        <polygon class="ink-stroke white-fill" points="29,33 51,33 59,41 59,63 51,71 29,71 21,63 21,41" />
        <polygon class="ink-fill" points="34,46 46,46 46,58 34,58" />
        <polygon class="fine-ink white-fill" points="81,34 88,29 88,43 81,48" />
      `
    },
    slattedCrate: {
      inner: `
        <line class="fine-ink no-fill" x1="4" y1="40" x2="76" y2="40" />
        <line class="fine-ink no-fill" x1="4" y1="64" x2="76" y2="64" />
        <line class="fine-ink no-fill" x1="14" y1="16" x2="14" y2="88" />
        <line class="fine-ink no-fill" x1="66" y1="16" x2="66" y2="88" />
        <polygon class="ink-fill" points="7,20 11,20 11,24 7,24" />
        <polygon class="ink-fill" points="69,20 73,20 73,24 69,24" />
        <polygon class="ink-fill" points="7,79 11,79 11,83 7,83" />
        <polygon class="ink-fill" points="69,79 73,79 73,83 69,83" />
      `
    },
    heroTarget: {
      inner: `
        <polygon class="fine-ink no-fill" points="13,25 67,25 67,79 13,79" />
        <polygon class="ink-stroke band-fill" points="33,35 47,35 57,45 57,59 47,69 33,69 23,59 23,45" />
        <polygon class="fine-ink white-fill" points="35,41 45,41 51,47 51,57 45,63 35,63 29,57 29,47" />
        <polygon class="ink-fill" points="40,46 46,52 40,58 34,52" />
      `,
      topExtra: `<line class="fine-ink no-fill" x1="38" y1="16" x2="54" y2="4" />`
    }
  };

  const boxSprites = {};
  Object.keys(boxDefinitions).forEach(function (key) {
    const def = boxDefinitions[key];
    boxSprites[key] = {
      normal: makeBoxSprite(def.inner, def.topExtra, false),
      inverted: makeBoxSprite(def.inner, def.topExtra, true)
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

    let slingScale = 0.45;
    let pouchScale = 1;
    let orangeSize = ORANGE_SIZE;
    let slingDrawX = 0;
    let slingDrawY = 0;
    let slingPivot = { x: 0, y: 0 };
    let restBackPin = { x: 0, y: 0 };
    let restFrontPin = { x: 0, y: 0 };
    let anchor = { x: 0, y: 0 };
    let maxPull = 114;
    let stackCenterX = 0;

    let slingBend = 0;
    let slingBendTarget = 0;

    let groundDecor = {
      segments: [],
      mounds: [],
      pebbles: [],
      tufts: [],
      ticks: []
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
    let resizeObserver = null;
    let frameCounter = 0;

    function seededRandom(seed) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return function () {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    }

    function buildGroundDecor() {
      const rand = seededRandom(Math.round(width * 13 + 77));
      const segments = [];
      const mounds = [];
      const pebbles = [];
      const tufts = [];
      const ticks = [];

      const slingLeft = slingDrawX + 26 * slingScale;
      const slingRight = slingDrawX + 370 * slingScale;
      const stackHalf = width < 600 ? 44 : 96;
      const stackLeft = stackCenterX - stackHalf;
      const stackRight = stackCenterX + stackHalf;

      function isProtected(x) {
        return (x > slingLeft - 14 && x < slingRight + 14) || (x > stackLeft - 12 && x < stackRight + 16);
      }

      const totalSpan = width - 28;
      const step = width < 600 ? 34 : 44;
      let x = 14;
      let currentSeg = [{ x: x, y: groundY }];

      while (x < width - 14) {
        const nextX = Math.min(width - 14, x + step * (0.7 + rand() * 0.6));
        const protectedZone = isProtected(nextX) || isProtected(x);

        if (!protectedZone && currentSeg.length >= 2 && rand() < 0.16 && nextX < width - 48) {
          segments.push(currentSeg);
          const gap = 10 + rand() * 14;
          x = Math.min(width - 18, nextX + gap);
          currentSeg = [{ x: x, y: groundY + (rand() - 0.5) * 2.5 }];
          continue;
        }

        const dy = protectedZone ? 0 : (rand() - 0.5) * 4.6;
        currentSeg.push({ x: nextX, y: groundY + dy });
        x = nextX;
      }
      if (currentSeg.length > 1) {
        segments.push(currentSeg);
      }

      const midStart = slingRight + 24;
      const midEnd = stackLeft - 24;
      const midSpan = midEnd - midStart;

      if (midSpan > 80) {
        const moundCount = width < 600 ? 1 : Math.max(2, Math.floor(midSpan / 190));
        for (let i = 0; i < moundCount; i++) {
          const mx = midStart + ((i + 0.5) / moundCount) * midSpan + (rand() - 0.5) * 48;
          const mw = 34 + rand() * 34;
          const mh = 5 + rand() * 5.5;
          mounds.push({ x: mx, w: mw, h: mh, shaded: rand() > 0.35 });
        }

        const tuftCount = width < 600 ? 2 : Math.max(3, Math.floor(midSpan / 115));
        for (let i = 0; i < tuftCount; i++) {
          const tx = midStart + rand() * midSpan;
          tufts.push({
            x: tx,
            scale: 0.55 + rand() * 0.45,
            flip: rand() > 0.5 ? 1 : -1
          });
        }

        const pebbleCount = width < 600 ? 4 : Math.max(6, Math.floor(midSpan / 75));
        for (let i = 0; i < pebbleCount; i++) {
          const px = midStart + rand() * midSpan;
          pebbles.push({
            x: px,
            w: 6 + rand() * 8,
            h: 4 + rand() * 4.5,
            solid: rand() < 0.32
          });
        }
      }

      if (slingLeft > 62) {
        pebbles.push({ x: slingLeft - 26, w: 12, h: 7.5, solid: false });
        pebbles.push({ x: slingLeft - 14, w: 9, h: 5.5, solid: true });
        tufts.push({ x: Math.max(28, slingLeft - 52), scale: 0.72, flip: 1 });
      }

      if (stackRight < width - 28) {
        tufts.push({ x: Math.min(width - 20, stackRight + 14), scale: 0.68, flip: -1 });
      }

      const tickCount = Math.max(10, Math.floor(totalSpan / 58));
      for (let i = 0; i < tickCount; i++) {
        const tx = 24 + rand() * (width - 48);
        ticks.push({
          x: tx,
          y: groundY + 4 + rand() * 8,
          len: 8 + rand() * 20,
          tilt: (rand() - 0.5) * 2
        });
      }

      groundDecor = { segments, mounds, pebbles, tufts, ticks };
    }

    function updateMetrics() {
      groundY = height - 22;
      const isMobile = width < 600;
      slingScale = isMobile ? 0.24 : 0.45;
      pouchScale = isMobile ? 0.68 : 1;
      orangeSize = isMobile ? 15 : ORANGE_SIZE;
      maxPull = isMobile ? 62 : 114;

      const trunkCenterX = isMobile
        ? Math.max(76, width * 0.24)
        : Math.max(180, Math.min(245, width * 0.2));

      slingDrawX = trunkCenterX - 216 * slingScale;
      slingDrawY = groundY - 412 * slingScale;

      slingPivot = {
        x: slingDrawX + 214 * slingScale,
        y: slingDrawY + 388 * slingScale
      };

      restBackPin = {
        x: slingDrawX + 132 * slingScale,
        y: slingDrawY + 51 * slingScale
      };
      restFrontPin = {
        x: slingDrawX + 296 * slingScale,
        y: slingDrawY + 63 * slingScale
      };
      anchor = {
        x: (restBackPin.x + restFrontPin.x) * 0.5,
        y: (restBackPin.y + restFrontPin.y) * 0.5 + 4 * pouchScale
      };

      stackCenterX = isMobile
        ? width - Math.max(58, width * 0.19)
        : width - Math.max(154, width * 0.17);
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
      if (!scoreEl) return;
      let knocked = 0;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        const moved = Math.hypot(b.position.x - b.homeX, b.position.y - b.homeY);
        const tilted = Math.abs(b.angle);
        if (moved > b.size * 0.48 || tilted > 0.36) {
          knocked++;
        }
      }
      scoreEl.textContent = `${knocked} / ${boxes.length}`;
    }

    function buildWorld() {
      World.clear(world, false);
      boxes = [];
      impactFX = [];
      debris = [];
      orangeBody = null;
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
        const s = 23;
        const gap = 2;
        const step = s + gap;
        const rows = [
          ['crateBrace', 'tapedBox', 'xBrace'],
          ['bullseyeOct', 'slattedCrate'],
          ['heroTarget']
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
        const s = 40;
        const gap = 4;
        const step = s + gap;
        const rows = [
          ['crateBrace', 'tapedBox', 'slattedCrate', 'xBrace'],
          ['bullseyeOct', 'crateBrace', 'tapedBox'],
          ['slattedCrate', 'bullseyeOct'],
          ['heroTarget']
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
      buildGroundDecor();
      buildWorld();
    }

    function spawnImpactEffect(x, y, intensity, targetBox) {
      const clamped = Math.min(1, Math.max(0.25, intensity / 18));

      if (targetBox) {
        const frames = clamped > 0.55 ? 4 : 3;
        targetBox.impactTimer = Math.max(targetBox.impactTimer, frames);
        targetBox.impactMax = Math.max(targetBox.impactMax, frames);
        targetBox.hitCount = Math.min(3, targetBox.hitCount + 1);
      }

      const tickCount = Math.round(5 + clamped * 4);
      const ticks = [];
      for (let i = 0; i < tickCount; i++) {
        const a = (Math.PI * 2 * i) / tickCount + (Math.random() - 0.5) * 0.35;
        ticks.push({
          angle: a,
          inner: (9 + Math.random() * 5) * pouchScale,
          len: (10 + Math.random() * 14) * (0.65 + clamped * 0.55) * pouchScale
        });
      }

      impactFX.push({
        x: x,
        y: y,
        frame: 0,
        maxFrames: 8,
        sparkleR: (9 + clamped * 9) * pouchScale,
        ringR: 8 * pouchScale,
        ringMaxR: (26 + clamped * 22) * pouchScale,
        rot: Math.random() * Math.PI * 0.5,
        ticks: ticks
      });

      const shardCount = Math.round(3 + clamped * 3);
      for (let i = 0; i < shardCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 2.0 + Math.random() * (3.6 + clamped * 2.8);
        debris.push({
          x: x,
          y: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1.8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.3,
          size: (3 + Math.random() * 3) * pouchScale,
          filled: i % 2 === 0,
          life: 1
        });
      }

      shakePower = Math.max(shakePower, 1.2 + clamped * 1.8);
      if (clamped > 0.5) {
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

            if (relSpeed > 3.2) {
              const mx = (orangeBody.position.x + other.position.x) * 0.5;
              const my = (orangeBody.position.y + other.position.y) * 0.5;
              spawnImpactEffect(mx, my, relSpeed, other);

              const pushBoost = Math.min(0.11, relSpeed * 0.0052);
              Body.applyForce(other, other.position, {
                x: relVx * pushBoost * 0.06,
                y: (relVy * pushBoost - 0.015) * 0.06
              });
              Body.setAngularVelocity(
                other,
                other.angularVelocity + (Math.random() > 0.5 ? 1 : -1) * Math.min(0.28, relSpeed * 0.016)
              );

              for (let j = 0; j < boxes.length; j++) {
                const nb = boxes[j];
                if (nb === other) continue;
                const dx = nb.position.x - mx;
                const dy = nb.position.y - my;
                const d = Math.hypot(dx, dy);
                if (d < 105 && d > 1) {
                  const falloff = 1 - d / 105;
                  nb.impactTimer = Math.max(nb.impactTimer, 2);
                  nb.impactMax = Math.max(nb.impactMax, 2);
                  const impulse = falloff * Math.min(0.032, relSpeed * 0.0018);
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
          if (relSpeed > 7.5) {
            const mx = (a.position.x + b.position.x) * 0.5;
            const my = (a.position.y + b.position.y) * 0.5;
            a.impactTimer = Math.max(a.impactTimer, 2);
            a.impactMax = Math.max(a.impactMax, 2);
            b.impactTimer = Math.max(b.impactTimer, 2);
            b.impactMax = Math.max(b.impactMax, 2);
            if (relSpeed > 10) {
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

    function getLaunchPower() {
      const targetDist = Math.max(190, stackCenterX - anchor.x);
      const maxVx = Math.min(31, Math.max(16, Math.sqrt(targetDist * 1.18)));
      return (maxVx / maxPull) * 0.63;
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
        return;
      }

      if (!isTouch && !isFlying) {
        const nearAnchor = dist(pos, anchor) < 76;
        if (nearAnchor && !isDocked) {
          isDocked = true;
          pullPos = { x: anchor.x, y: anchor.y };
          document.body.classList.add('cursor-in-slingshot');
          canvas.style.cursor = 'grab';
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
      const pos = getPointerPos(e);
      if (dist(pos, anchor) < 88) {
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
      }
    }

    function onPointerUp(e) {
      if (!isDragging || e.pointerId !== activePointerId) return;
      isDragging = false;
      canvas.releasePointerCapture(e.pointerId);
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
      isDocked = false;
      settleFrames = 0;
      pullPos = { x: anchor.x, y: anchor.y };
    }

    function onWindowResize() {
      resize(false);
    }

    function onPageShow(e) {
      if (e.persisted) {
        resize(true);
      }
    }

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('pageshow', onPageShow);

    if (resetBtn) {
      resetBtn.addEventListener('click', buildWorld);
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(function () {
        resize(false);
      });
      resizeObserver.observe(canvas);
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

    function drawOrganicGround() {
      ctx.save();

      for (let i = 0; i < groundDecor.mounds.length; i++) {
        const m = groundDecor.mounds[i];
        ctx.beginPath();
        ctx.moveTo(m.x - m.w * 0.5, groundY + 1);
        ctx.lineTo(m.x - m.w * 0.22, groundY - m.h);
        ctx.lineTo(m.x + m.w * 0.18, groundY - m.h * 0.88);
        ctx.lineTo(m.x + m.w * 0.5, groundY + 1);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        if (m.shaded) {
          ctx.beginPath();
          ctx.moveTo(m.x + m.w * 0.18, groundY - m.h * 0.88);
          ctx.lineTo(m.x + m.w * 0.5, groundY + 1);
          ctx.lineTo(m.x + m.w * 0.1, groundY + 1);
          ctx.closePath();
          ctx.fillStyle = 'rgba(220, 92, 44, 0.12)';
          ctx.fill();
        }

        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x - m.w * 0.5, groundY + 1);
        ctx.lineTo(m.x - m.w * 0.22, groundY - m.h);
        ctx.lineTo(m.x + m.w * 0.18, groundY - m.h * 0.88);
        ctx.lineTo(m.x + m.w * 0.5, groundY + 1);
        ctx.stroke();
      }

      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.75;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < groundDecor.segments.length; i++) {
        const seg = groundDecor.segments[i];
        ctx.beginPath();
        ctx.moveTo(seg[0].x, seg[0].y);
        for (let j = 1; j < seg.length; j++) {
          ctx.lineTo(seg[j].x, seg[j].y);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(220, 92, 44, 0.32)';
      ctx.lineWidth = 1.15;
      for (let i = 0; i < groundDecor.ticks.length; i++) {
        const t = groundDecor.ticks[i];
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x + t.len * 0.5, t.y + t.tilt);
        ctx.lineTo(t.x + t.len, t.y);
        ctx.stroke();
      }

      for (let i = 0; i < groundDecor.tufts.length; i++) {
        const tf = groundDecor.tufts[i];
        ctx.save();
        ctx.translate(tf.x, groundY + 0.5);
        ctx.scale(tf.scale * tf.flip, tf.scale);
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(-14, -10);
        ctx.lineTo(-6, -4);
        ctx.lineTo(-1, -15);
        ctx.lineTo(4, -5);
        ctx.lineTo(12, -11);
        ctx.lineTo(8, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < groundDecor.pebbles.length; i++) {
        const p = groundDecor.pebbles[i];
        ctx.save();
        ctx.translate(p.x, groundY + 0.5);
        ctx.fillStyle = p.solid ? INK : '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-p.w * 0.5, 0);
        ctx.lineTo(-p.w * 0.6, -p.h * 0.55);
        ctx.lineTo(-p.w * 0.1, -p.h);
        ctx.lineTo(p.w * 0.45, -p.h * 0.78);
        ctx.lineTo(p.w * 0.58, -p.h * 0.25);
        ctx.lineTo(p.w * 0.4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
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
        ctx.lineWidth = strapW + 3.5 * pouchScale;
        ctx.beginPath();
        ctx.moveTo(pin.x, pin.y);
        ctx.quadraticCurveTo(midX, midY, target.x, target.y);
        ctx.stroke();
      }

      ctx.strokeStyle = INK;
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
      ctx.fillStyle = INK;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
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

      ctx.fillStyle = INK;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(-20, -6);
      ctx.lineTo(-29, -1);
      ctx.lineTo(-27, 10);
      ctx.lineTo(-17, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-25, 2);
      ctx.lineTo(-19, 1);
      ctx.stroke();

      ctx.fillStyle = INK;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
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

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.25;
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
      ctx.strokeStyle = `rgba(220, 92, 44, ${0.88 * alpha})`;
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

    function drawOrange(x, y, angle, lookX, lookY, inPouch) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(orangeSize / ORANGE_SIZE, orangeSize / ORANGE_SIZE);

      if (inPouch) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-ORANGE_SIZE / 2 - 2.2, -ORANGE_SIZE / 2 - 2.2, ORANGE_SIZE + 4.4, ORANGE_SIZE + 4.4);
      }

      ctx.fillStyle = INK;
      ctx.fillRect(-ORANGE_SIZE / 2, -ORANGE_SIZE / 2, ORANGE_SIZE, ORANGE_SIZE);

      const ex = Math.max(-2.2, Math.min(2.2, lookX));
      const ey = Math.max(-2.2, Math.min(2.2, lookY));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-5.5 + ex, -3.5 + ey, 2.8, 5.6);
      ctx.fillRect(2.7 + ex, -3.5 + ey, 2.8, 5.6);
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

      const maxAimDist = Math.max(120, (stackCenterX - anchor.x) * 0.56);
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
        ctx.strokeStyle = `rgba(220, 92, 44, ${alpha.toFixed(3)})`;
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
      ctx.strokeStyle = 'rgba(220, 92, 44, 0.55)';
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
      ctx.fillStyle = 'rgba(220, 92, 44, 0.12)';
      for (let i = 0; i < sorted.length; i++) {
        const b = sorted[i];
        if (b.position.x < -100 || b.position.x > width + 100) continue;
        const clearance = groundY - (b.position.y + b.size * 0.5);
        if (clearance < 26) {
          ctx.beginPath();
          ctx.moveTo(b.position.x - b.size * 0.5, groundY);
          ctx.lineTo(b.position.x + b.size * 0.65, groundY);
          ctx.lineTo(b.position.x + b.size * 0.52, groundY + 6);
          ctx.lineTo(b.position.x - b.size * 0.42, groundY + 6);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();

      for (let i = 0; i < sorted.length; i++) {
        const b = sorted[i];
        if (b.position.x < -120 || b.position.x > width + 120) continue;

        const pair = boxSprites[b.kind] || boxSprites.crateBrace;
        const k = b.size / 72;

        let sprite = pair.normal;
        let scalePop = 1;
        let crackColor = INK;

        if (b.impactTimer > 0) {
          const progress = b.impactTimer / Math.max(1, b.impactMax);
          scalePop = 1 + progress * 0.06;
          if (b.impactTimer >= 2) {
            sprite = pair.inverted;
            crackColor = '#FFFFFF';
          }
          b.impactTimer--;
        }

        ctx.save();
        ctx.translate(b.position.x, b.position.y);
        ctx.rotate(b.angle);
        ctx.scale(scalePop, scalePop);

        if (sprite.complete && sprite.naturalWidth > 0) {
          ctx.drawImage(sprite, -b.size / 2 - 4 * k, -b.size / 2 - 16 * k, 96 * k, 92 * k);
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.8;
          ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size);
          ctx.strokeRect(-b.size / 2, -b.size / 2, b.size, b.size);
        }

        drawBoxCracks(b, crackColor);

        if (b.impactTimer >= 1) {
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.4;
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

        fx.ringR += (fx.ringMaxR - fx.ringR) * 0.34;

        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.globalAlpha = alpha * 0.72;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3 * alpha + 0.5;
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

        ctx.globalAlpha = alpha * 0.9;
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.4;
        for (let j = 0; j < fx.ticks.length; j++) {
          const tk = fx.ticks[j];
          const r1 = tk.inner + t * 14 * pouchScale;
          const r2 = r1 + tk.len * (1 - t * 0.45);
          ctx.beginPath();
          ctx.moveTo(Math.cos(tk.angle) * r1, Math.sin(tk.angle) * r1);
          ctx.lineTo(Math.cos(tk.angle) * r2, Math.sin(tk.angle) * r2);
          ctx.stroke();
        }

        if (fx.frame <= 4) {
          const pop = fx.frame === 0 ? 1.15 : 1 - fx.frame * 0.16;
          const r = fx.sparkleR * pop;
          const ir = r * 0.3;
          ctx.rotate(fx.rot);
          ctx.globalAlpha = 1 - fx.frame * 0.18;
          ctx.fillStyle = fx.frame === 0 ? INK : '#FFFFFF';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.5;
          ctx.lineJoin = 'round';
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
        }

        ctx.restore();

        fx.frame++;
        if (fx.frame >= fx.maxFrames) {
          impactFX.splice(i, 1);
        }
      }

      for (let i = debris.length - 1; i >= 0; i--) {
        const d = debris[i];
        if (hitstopFrames <= 0) {
          d.vy += 0.22;
          d.x += d.vx;
          d.y += d.vy;
          d.rot += d.vrot;
          d.life -= 0.04;
        }
        if (d.life <= 0 || d.y > groundY + 10) {
          debris.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.globalAlpha = Math.min(1, d.life * 1.3);
        ctx.fillStyle = d.filled ? INK : '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(0, -d.size);
        ctx.lineTo(d.size * 0.85, d.size * 0.75);
        ctx.lineTo(-d.size * 0.85, d.size * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    function render() {
      if (destroyed) return;
      frameCounter++;

      if (width >= 10 && height >= 10) {
        if (hitstopFrames > 0) {
          hitstopFrames--;
        } else {
          Engine.update(engine, 1000 / 60);
          updateSlingshotBend();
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

        drawOrganicGround();

        const slingW = 400 * slingScale;
        const slingH = 432 * slingScale;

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
            if (isTouch) {
              Composite.remove(world, orangeBody);
              orangeBody = null;
              isDocked = true;
            }
          }
        }

        drawImpactFX();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    }

    activeCleanup = function () {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onWindowResize);
      window.removeEventListener('pageshow', onPageShow);
      if (resetBtn) resetBtn.removeEventListener('click', buildWorld);
      if (resizeObserver) resizeObserver.disconnect();
      document.body.classList.remove('cursor-in-slingshot');
      World.clear(world, false);
      Engine.clear(engine);
    };

    resize(true);
    rafId = requestAnimationFrame(render);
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

  const observer = new MutationObserver(checkAndMount);
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();