import { GIFT_CONFIG } from "../giftConfig";

const FULL_CIRCLE = 2 * Math.PI;
const SPIRAL_HEIGHT = 925;
const SPIRAL_TURNS = 3.35;
const SPIRAL_RATE = SPIRAL_HEIGHT / SPIRAL_TURNS;
const LINGER_CUTOFF = 0.76 * 8.04;
const HEAD_START = -1.82;
const TREE_END_TIME = -1.82 + 7.3968;
const VIDEO_E = 100 / 540;
const VIDEO_G = 382 / 540;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const wrapMod = (v, m) => v - Math.floor(v / m) * m;
const smooth = (v) => {
  const c = clamp01(v);
  return c * c * (3 - 2 * c);
};
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function seededRandom(seed) {
  let s = seed;
  return () => ((s = (Math.imul(s, 1664525) + 0x3c6ef35f) >>> 0) / 0x100000000);
}

function spiralAngle(y, offset = 0) {
  return ((SPIRAL_HEIGHT - y) * 2 * Math.PI) / SPIRAL_RATE - 4.78 + offset;
}

function baseRadius(y) {
  const dy = Math.max(0, y - 28);
  const taper = Math.max(0, 1 - dy / 890);
  return dy * (0.486 + 0.15 * taper * taper);
}

function profileScale(y) {
  const t = Math.min(1, Math.max(0, y / SPIRAL_HEIGHT));
  return 1 + 0.24 * (1 - t * t) + 0.1 * Math.sin(Math.PI * t);
}

function ribbonRadius(y, angle) {
  const wobble = 1 + 0.035 * Math.cos(3 * angle + 0.016 * y) + 0.024 * Math.sin(2 * angle - 0.029 * y);
  return Math.max(baseRadius(y), 0.31 * y) * profileScale(y) * wobble;
}

function applyTreeProfile(pt, weight = 1) {
  const shrink = 1 - 0.15 * weight;
  pt.x *= shrink;
  pt.z *= shrink;
  const h = Math.max(0, Math.min(1, pt.y / 952));
  const belly = Math.sin(Math.PI * h);
  const lower = Math.max(0, (h - 0.56) / 0.44);
  const radial = Math.min(1, Math.hypot(pt.x, pt.z) / Math.max(1, 0.43 * pt.y));
  const scale =
    1 +
    weight * (0.059 * lower ** 2 - 0.19 * belly ** 1.25 - 0.045 * Math.max(0, (h - 0.45) / 0.55));
  pt.x *= scale;
  pt.z *= scale;
  pt.y += 91 * weight * lower * lower * radial ** 1.5;
  return pt;
}

function sculptBoughPoint(pt, angleOffset) {
  const { x, y, z } = pt;
  const ang = Math.atan2(x, z);
  const r = Math.hypot(x, z);
  const b = Math.max(1, baseRadius(y));
  const s = Math.max(0, Math.min(1, (r / b - 0.28) / 0.65));
  const c = 0.5 - 0.5 * Math.cos(2 * (ang - spiralAngle(y, angleOffset)));
  const over = Math.max(0, r - 1.06 * b);
  const factor = profileScale(y) * (1 - s * (0.02 + 0.065 * c)) * (1 - (0.58 * over) / Math.max(1, r));
  pt.x *= factor;
  pt.z *= factor;
}

function boughLightLevel(y, angle, isCoarse) {
  const t = 1 - y / SPIRAL_HEIGHT;
  const shadow = isCoarse ? (1 - t) ** 2 * (0.34 + 0.19 * Math.cos(2 * angle - 0.7)) : 0;
  const topBoost = 0.2 * Math.max(0, 1 - 2 * t);
  return (
    0.03 +
    1.03 * t +
    topBoost -
    shadow +
    0.28 * Math.cos(angle - 0.35 + 0.8 * t) +
    0.23 * Math.sin(2 * angle + 12 * t) +
    0.1 * Math.cos(3 * angle - 7 * t)
  );
}

function easeWithTail(t, tail) {
  return t > 1 - tail ? 1 - (1 - t) ** 2 / (2 * tail * (1 - tail / 2)) : t / (1 - tail / 2);
}

function treeSpinAngle(t, start) {
  return ((-140 * Math.PI) / 180) * (1 - easeWithTail(clamp01((t - start) / (6.22 - start)), 0.09));
}

function ribbonPoint(target, progress, strand, angleOffset = 0) {
  const p = clamp01(progress);
  const u = p + 0.055 * Math.sin(Math.PI * p);
  const theta = 3 * FULL_CIRCLE * u - Math.PI / 2;
  const c = Math.cos(theta / 2);
  const yBase = SPIRAL_HEIGHT * (1 - u - 0.032 * (1 + Math.sin(theta)));
  target.y = yBase - 0.035 * (strand === 0 ? 1 : -1) * Math.max(baseRadius(yBase), 0.31 * yBase) * c;
  const ang = spiralAngle(target.y, angleOffset) + strand * Math.PI;
  const rad = ribbonRadius(target.y, ang) + 5 * clamp01(target.y / 55);
  target.x = Math.sin(ang) * rad;
  target.z = Math.cos(ang) * rad;
  return target;
}

function rotatePointAlongSpiral(pt, delta) {
  const ang = Math.atan2(pt.x, pt.z) - delta;
  pt.y += Math.min((SPIRAL_RATE * delta) / FULL_CIRCLE, Math.max(0, 945 - pt.y));
  const r = ribbonRadius(pt.y, ang);
  pt.x = Math.sin(ang) * r;
  pt.z = Math.cos(ang) * r;
}

const B_FOCUS =
  (ribbonPoint({}, 0.92, 0).y + ribbonPoint({}, 0.92, 1).y) / 2;
const COARSE_SPIN_TIME = 6.22 / 1.16;
const COARSE_END_TIME = 1.2 + (COARSE_SPIN_TIME - 1.2) / 0.88;

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return c;
}

function makeRadialFlake(c0, c1, c2, c3) {
  const c = document.createElement("canvas");
  c.width = c.height = 24;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
  g.addColorStop(0, c0);
  g.addColorStop(0.45, c1);
  g.addColorStop(0.72, c2);
  g.addColorStop(1, c3);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 24, 24);
  return c;
}

function makeWindFlakeSprite(idx, soft) {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d");
  ctx.translate(16, 16);
  ctx.rotate((idx - 2) * 0.34);
  ctx.scale(0.64 + (idx % 3) * 0.09, 1);
  const g = ctx.createRadialGradient(-1, -2, 0, 0, 0, 15);
  g.addColorStop(0, idx % 2 ? "#ecfaff" : "#caeaff");
  g.addColorStop(soft ? 0.22 : 0.52, idx % 2 ? "#d7edffd4" : "#a1d6f5cd");
  g.addColorStop(0.78, soft ? "#9bc6eb33" : "#8cc1e984");
  g.addColorStop(1, "#98cbed00");
  ctx.fillStyle = g;
  if (soft) {
    ctx.fillRect(-16, -16, 32, 32);
  } else {
    ctx.beginPath();
    ctx.moveTo(-4, -15);
    ctx.quadraticCurveTo(14, -11, 13, 2);
    ctx.quadraticCurveTo(9, 12, 2, 15);
    ctx.quadraticCurveTo(-13, 9, -14, -2);
    ctx.quadraticCurveTo(-12, -11, -4, -15);
    ctx.fill();
  }
  return c;
}

function createSnowWeather(ctx, isCoarse) {
  const lowBandwidth = isCoarse || navigator.connection?.saveData;
  const rng = seededRandom(12483);

  const farPattern = (() => {
    const c = document.createElement("canvas");
    c.width = 746;
    c.height = 662;
    const gctx = c.getContext("2d");
    gctx.scale(2, 2);
    for (let i = 0; i < 490; i++) {
      const x = 373 * rng();
      const y = 331 * rng();
      const sz = 0.3 + 0.62 * rng() ** 2;
      gctx.globalAlpha = (0.3 + 0.64 * rng()) * (0.77 + 0.23 * Math.cos(FULL_CIRCLE * (x / 373 - (2 * y) / 331)));
      gctx.fillStyle = i % 4 ? "#9dc9e5" : "#e6f5ff";
      gctx.beginPath();
      gctx.ellipse(x, y, 0.77 * sz, sz * (1.1 + 0.7 * rng()), -0.54 + rng(), 0, FULL_CIRCLE);
      gctx.fill();
    }
    return ctx.createPattern(c, "repeat");
  })();

  const sharpFlakes = Array.from({ length: 5 }, (_, i) => makeWindFlakeSprite(i, false));
  const softFlakes = Array.from({ length: 5 }, (_, i) => makeWindFlakeSprite(i, true));

  const midCanvas = document.createElement("canvas");
  midCanvas.width = 784;
  midCanvas.height = 716;
  const midCtx = midCanvas.getContext("2d");
  for (let i = 0; i < 212; i++) {
    const x = rng() * midCanvas.width;
    const y = rng() * midCanvas.height;
    const sz = 2.7 + 4.2 * rng() ** 1.5;
    midCtx.globalAlpha = (0.32 + 0.43 * rng()) * (0.68 + 0.32 * Math.cos(FULL_CIRCLE * (x / 784 + y / 716)));
    midCtx.drawImage(softFlakes[1 + (i % 3)], x, y, 0.76 * sz, 1.35 * sz);
  }
  const rng2 = seededRandom(4129);
  for (let i = 0; i < 320; i++) {
    const r = 0.85 + 1.15 * rng2() ** 2;
    midCtx.fillStyle = r < 1.25 ? "#c2e5ff" : "#e5f5ff";
    midCtx.globalAlpha = 0.46 + 0.48 * rng2();
    midCtx.beginPath();
    midCtx.arc(rng2() * midCanvas.width, rng2() * midCanvas.height, r, 0, FULL_CIRCLE);
    midCtx.fill();
  }
  const midPattern = ctx.createPattern(midCanvas, "repeat");

  const boughCount = lowBandwidth ? 230 : 340;
  const boughFlakes = Array.from({ length: boughCount }, (_, i) => {
    const z = -510 + 1090 * rng();
    return {
      kind: "snow",
      image: sharpFlakes[i % sharpFlakes.length],
      z,
      startZ: z,
      startX: (rng() + rng() - 1) * 1090,
      startY: ((i + rng()) / boughCount) * 1744,
      speed: 32 + 49 * rng(),
      drift: (rng() - 0.36) * 26,
      phase: rng() * FULL_CIRCLE,
      sway: 5 + 16 * rng(),
      frequency: 0.48 + 0.92 * rng(),
      size: 2.8 + 4.4 * rng() ** 1.8,
      light: 0.49 + 0.41 * rng(),
    };
  });

  const coarseStreaks = isCoarse
    ? Array.from({ length: 3 }, (_, i) => {
        const c = document.createElement("canvas");
        c.width = 32;
        c.height = 44;
        const gctx = c.getContext("2d");
        const topX = 11 + 3 * i;
        const g = gctx.createLinearGradient(8, 5, 23, 38);
        g.addColorStop(0, "#b7ddec32");
        g.addColorStop(0.33, "#9bcbe3cf");
        g.addColorStop(0.72, "#dbeff6ec");
        g.addColorStop(1, "#c4e8f2a8");
        gctx.fillStyle = g;
        gctx.beginPath();
        gctx.moveTo(topX, 2);
        gctx.quadraticCurveTo(25, 11, 27, 26);
        gctx.lineTo(21, 39);
        gctx.quadraticCurveTo(16, 44, 12, 37);
        gctx.lineTo(5 + i, 20);
        gctx.quadraticCurveTo(7, 7, topX, 2);
        gctx.fill();
        gctx.fillStyle = "#82b8d055";
        gctx.beginPath();
        gctx.moveTo(topX, 3);
        gctx.lineTo(17, 29);
        gctx.lineTo(20, 39);
        gctx.lineTo(9, 25);
        gctx.closePath();
        gctx.fill();
        return c;
      })
    : [];

  const fgFlakes = Array.from({ length: isCoarse ? 8 : lowBandwidth ? 58 : 96 }, (_, i) => {
    const depth = rng();
    const item = {
      image: softFlakes[i % softFlakes.length],
      u: rng(),
      v: rng(),
      depth,
      phase: rng() * FULL_CIRCLE,
      frequency: 0.44 + 0.85 * rng(),
      drift: (rng() - 0.38) * 19,
      fall: 24 + 42 * depth + 16 * rng(),
      size: 2.4 + 5.8 * depth ** 2,
      light: 0.41 + 0.39 * rng(),
    };
    if (isCoarse) {
      item.image = coarseStreaks[i % coarseStreaks.length];
      item.drift = item.fall * (0.66 + 0.48 * item.u);
      item.size = 8.5 + 6.5 * depth;
      item.u = wrapMod(0.13 + 0.618 * i + 0.12 * item.u, 1);
      item.v = wrapMod(0.17 + 0.293 * i + 0.12 * item.v, 1);
    }
    return item;
  });

  const villageFlakeImg = makeRadialFlake("#ffffff", "#f1faff", "#d9f0ffc4", "#cdeaff00");
  const softDotImg = makeRadialFlake("#f7fcff", "#d9f1ff", "#a9d8ffc4", "#a9d8ff00");

  const powderCount = lowBandwidth ? 235 : 650;
  const powderFlakes = Array.from({ length: powderCount }, (_, i) => {
    const r = rng() ** 2;
    const windblown = i % 3 === 0;
    return {
      u: rng(),
      v: rng(),
      phase: rng() * FULL_CIRCLE,
      rate: 0.46 + 0.48 * rng(),
      fall: 19 + 33 * r + 9 * rng(),
      size: 2.3 + 5.2 * r - 2 * Math.max(0, r - 0.55),
      light: 0.68 + 0.32 * rng(),
      windblown,
      gust: windblown ? 40 + 21 * rng() : 5 + 7 * rng(),
    };
  });

  return {
    drawDistance(w, h, time, cam, alpha, fade = 1) {
      const s = 0.5 * Math.max(0.84, Math.min(1.24, h / 740));
      const dx1 = 3.8 * time + 4 * Math.sin(0.52 * time);
      const dy1 = 15 * time + 0.04 * cam.y;
      ctx.save();
      ctx.translate(dx1, dy1);
      ctx.scale(s, s);
      ctx.globalAlpha = (0.48 + 0.41 * alpha) * fade;
      ctx.fillStyle = farPattern;
      ctx.fillRect(-dx1 / s, -dy1 / s, w / s, h / s);
      ctx.restore();

      const dx2 = 9 * time + 9 * Math.sin(0.67 * time);
      const dy2 = 29 * time + 0.093 * cam.y;
      ctx.save();
      ctx.translate(dx2, dy2);
      ctx.scale(s, s);
      ctx.globalAlpha = (0.6 + 0.29 * alpha) * fade;
      ctx.fillStyle = midPattern;
      ctx.fillRect(-dx2 / s, -dy2 / s, w / s, h / s);
      ctx.restore();
    },
    amongBoughs(time, fade = 1) {
      for (const f of boughFlakes) {
        const ph = f.phase + time * f.frequency;
        const yLoop = wrapMod(f.startY + f.speed * time + 3 * Math.sin(ph), 1744);
        f.y = -660 + yLoop;
        f.x = f.startX + time * f.drift + f.sway * Math.sin(ph) + 13 * Math.sin(0.47 * time + 0.004 * f.startY);
        f.z = f.startZ + f.sway * Math.cos(0.81 * ph);
        f.opacity =
          fade *
          f.light *
          (0.88 + 0.12 * Math.cos(1.6 * ph)) *
          Math.min(1, yLoop / 36, (1744 - yLoop) / 48);
      }
      return boughFlakes;
    },
    drawForeground(w, h, time, cam, alpha = 1, villageMix = 0) {
      const count = isCoarse
        ? Math.min(fgFlakes.length, Math.max(4, Math.round((w * h) / 54000)))
        : Math.min(fgFlakes.length, Math.max(16, Math.round((w * h) / 6500)));
      ctx.save();
      if (villageMix < 1) {
        const n = Math.min(lowBandwidth ? 66 : 144, Math.ceil((w * h) / 5400));
        for (let i = 0; i < n; i++) {
          const f = powderFlakes[powderFlakes.length - 1 - i];
          const ph = f.phase + time * f.rate;
          const x = wrapMod(f.u * w + time * f.fall * 0.35 + 0.55 * f.gust * Math.sin(ph), w + 8) - 4;
          const y = wrapMod(f.v * h + time * f.fall + 5 * Math.cos(ph), h + 8) - 4;
          const sz = 1.45 + 0.34 * f.size;
          ctx.globalAlpha = alpha * (1 - villageMix) * f.light;
          ctx.drawImage(softDotImg, x - sz / 2, y - sz / 2, sz, sz);
        }
      }
      for (let i = 0; i < count; i++) {
        const weight = i < (isCoarse ? 5 : 18) ? 1 : 1 - villageMix;
        if (weight <= 0) continue;
        const f = fgFlakes[i];
        const ph = f.phase + time * f.frequency;
        const parallax = 0.19 + 0.32 * f.depth;
        const spread = 1 + 0.17 * parallax * (1 - cam.wideWeight);
        const rx = w * (0.5 + (f.u - 0.5) * spread) + time * f.drift + (6 + 10 * f.depth) * Math.sin(ph) + 5 * Math.sin(0.62 * time + f.v * FULL_CIRCLE);
        const ry = h * (0.5 + (f.v - 0.5) * spread) + time * f.fall + parallax * (cam.y - 0.4 * h) + 3 * Math.sin(0.84 * ph);
        const sz = f.size * spread;
        const x = wrapMod(rx, w + 28) - 14;
        const y = wrapMod(ry, h + 28) - 14;
        ctx.globalAlpha = alpha * weight * f.light * (0.88 + 0.12 * Math.sin(1.4 * ph));
        if (isCoarse) {
          const vx = f.drift + (6 + 10 * f.depth) * f.frequency * Math.cos(ph) + 3.1 * Math.cos(0.62 * time + f.v * FULL_CIRCLE);
          const sw = sz * (0.38 + 0.1 * Math.sin(1.4 * ph));
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-Math.atan2(vx, f.fall) + 0.12 * Math.sin(ph));
          ctx.drawImage(f.image, -sw / 2, -sz / 2, sw, sz);
          ctx.restore();
        } else {
          const sw = sz * (0.85 + 0.15 * Math.cos(ph));
          ctx.drawImage(f.image, x - sw / 2, y - sz / 2, sw, sz);
        }
      }
      ctx.restore();
    },
    drawVillagePowder(w, h, time, alpha) {
      const count = Math.round(0.92 * Math.min(powderFlakes.length, Math.max(84, (w * h) / 1500)));
      ctx.save();
      for (let i = 0; i < count; i++) {
        const f = powderFlakes[i];
        const ph = f.phase + time * f.rate;
        const wind = f.windblown ? 14 * time - 20 * Math.sin(0.7 * time + 3 * f.v) : 0;
        const x = wrapMod(f.u * w + time * f.fall * 0.24 + wind + f.gust * Math.sin(ph), w + 12) - 6;
        const y = wrapMod(f.v * h + time * f.fall + 0.58 * f.gust * Math.cos(ph), h + 12) - 6;
        ctx.globalAlpha = alpha * f.light;
        ctx.drawImage(villageFlakeImg, x - f.size / 2, y - f.size / 2, f.size, f.size);
      }
      ctx.restore();
    },
  };
}

function makeGlowDisc(blue) {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 47);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.105, "#ffffff");
  g.addColorStop(0.2, blue ? "#cce8ff" : "#e6ffff");
  g.addColorStop(0.34, blue ? "#83c8ffd9" : "#adf7ffd9");
  g.addColorStop(0.55, "#48bfff54");
  g.addColorStop(1, "#389fff00");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 96);
  return c;
}

function makeSnowCapSprite() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext("2d");
  ctx.scale(4, 4);
  ctx.translate(7, 12);
  const g = ctx.createLinearGradient(0, -8, 9, 23);
  [
    [0, "#fff"],
    [0.42, "#edf8fa"],
    [0.77, "#c8dfeb"],
    [1, "#9ebdd4"],
  ].forEach(([stop, col]) => g.addColorStop(stop, col));
  ctx.fillStyle = g;
  ctx.fill(
    new Path2D(
      "M-4 1Q-1-7 10-6q9-4 17 3 4 4 10 5 11 2 15 13 3 8-3 7-3-1-5-6 1 6-3 6-4 0-7-8-1 5-5 3l-4-4q-1 5-5 4-3-1-4-7-7 3-12 0Q-6 10-4 1Z"
    )
  );
  ctx.fillStyle = "rgba(255,255,255,.72)";
  ctx.fill(
    new Path2D(
      "M-3 1Q1-7 10-5q9-4 16 3 5 5 11 6 9 2 12 9-7-7-16-6-5 1-10-4Q17-1 12 0 4-2-3 4Z"
    )
  );
  return c;
}

function makeStarHaloSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  function ray(rx, ry, rot, stops) {
    ctx.save();
    ctx.rotate(rot);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [s, col] of stops) g.addColorStop(s, col);
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  ctx.translate(256, 256);
  ctx.globalCompositeOperation = "lighter";
  ray(245, 239, 0, [
    [0, "#c3fcff"],
    [0.09, "#67bcffdb"],
    [0.26, "#217cff88"],
    [0.61, "#1268f52d"],
    [1, "#005cff00"],
  ]);
  const flare = [
    [0, "#eaffffbb"],
    [0.1, "#a4e6ffb8"],
    [0.42, "#449eff68"],
    [1, "#148bff00"],
  ];
  for (const [rot, h, w] of [
    [-0.12, 7, 242],
    [-0.92, 10, 210],
    [0.71, 8, 173],
    [1.62, 6, 165],
    [-0.53, 3, 179],
    [1.19, 4, 148],
  ]) {
    ray(w, h, rot, flare);
  }
  ray(36, 34, 0, [
    [0, "#ffffff"],
    [0.28, "#ffffff"],
    [0.6, "#c8fcff"],
    [1, "#a6f4ff00"],
  ]);
  return c;
}

function drawTreeStar(ctx, angle) {
  const colors = [
    "#e7eff5",
    "#8496a9",
    "#dce6f3",
    "#a7b8c9",
    "#f5fbff",
    "#8297ab",
    "#b9c9d5",
    "#798e9e",
    "#d8e6ec",
    "#acbcc5",
  ];
  const cos = Math.cos(angle);
  const cx = 7 * Math.sin(angle);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    for (let j = i; j <= i + 1; j++) {
      const a = -Math.PI / 2 + (j * Math.PI) / 5;
      const r = j % 2 ? 15 : 36;
      ctx.lineTo(cos * r * Math.cos(a), r * Math.sin(a));
    }
    ctx.fill();
  }
}

function resizeHiDpi(canvas, w, h, maxDpr = 2) {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr, Math.sqrt(36e5 / (w * h)));
  const cw = Math.max(1, Math.round(w * dpr));
  const ch = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== cw) canvas.width = cw;
  if (canvas.height !== ch) canvas.height = ch;
  return dpr;
}

function createWeatherController(ctx, weather, treeWidth, haloImg, isCoarse) {
  let w, h, dpr, lastTick;
  const cam = { wideWeight: 1, y: 0 };
  return {
    resize(nw, nh) {
      w = nw;
      h = nh;
      dpr = resizeHiDpi(ctx.canvas, nw, nh, isCoarse ? 1.5 : 2);
      lastTick = -1;
    },
    render(timeSec, firRect) {
      const tick = Math.floor(24 * timeSec);
      if (tick === lastTick) return;
      lastTick = tick;
      const t = 12.2 + tick / 24;
      cam.y = firRect.top + (128 * firRect.width) / treeWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const starSize = (224 * firRect.width) / treeWidth;
      ctx.globalAlpha = 0.62;
      ctx.drawImage(haloImg, firRect.left + (firRect.width - starSize) / 2, cam.y - starSize / 2, starSize, starSize);
      ctx.globalAlpha = 1;
      weather.drawVillagePowder(w, h, t, 1);
      weather.drawForeground(w, h, t, cam, 0.65, 1);
    },
  };
}

function treeCameraAt(t, w, h, isCoarse) {
  if (isCoarse) {
    const sWide = Math.min(w / 1012, (0.92 * h) / 1168);
    const aspectBoost = smoothstep(0.72, 1.5, w / h);
    const s0 = Math.min(2.25 * sWide, (h * (1.06 + 0.58 * aspectBoost)) / 1128);
    const s1 = Math.max(s0, Math.min(w / 184, h / 405));
    const n = clamp01(t / COARSE_SPIN_TIME);
    const focus = 865 * (1 - easeWithTail(n, 0.16));
    const zoomIn = smoothstep(0, 0.82, n);
    const scaleMid = s0 + (s1 - s0) * zoomIn;
    const y0 = Math.min(0.68 * h, 0.92 * h - 219 * s0);
    const yMid = y0 + (0.44 * h - y0) * zoomIn - focus * scaleMid;
    const pull = clamp01((t - COARSE_SPIN_TIME) / (9 - COARSE_SPIN_TIME));
    const pullEase = smoothstep(0, 1, pull * (2 - pull));
    const scale = 1 / ((1 - pullEase) / scaleMid + pullEase / sWide);
    const wideWeight = (pullEase * scale) / sWide;
    return {
      x: w / 2,
      y: yMid + (Math.min(0.235 * h, 36 * sWide + 0.54 * (h - 1168 * sWide)) - yMid) * wideWeight,
      scale,
      focus,
      wideWeight,
    };
  }
  const sWide = Math.min(0.68 * h, 0.85 * w) / 1000;
  const yWide = Math.min(0.535 * h - 470 * sWide, 0.94 * h - 1084 * sWide);
  const portrait = 1 - smoothstep(1, 1.2, w / h);
  const sClose =
    ((1 + 0.4 * portrait + 0.07 * (1 - portrait) * (1 - smoothstep(450, 600, h))) *
      Math.min(2.05 * h, Math.max(1.65 * w, 0.76 * h))) /
    1000;
  const sStart = sClose + portrait * Math.max(0, h / 665 - sClose);
  const u = easeWithTail(clamp01(t / TREE_END_TIME), 0.07);
  const sRun = sStart * (1 + (0.05 + 0.09 * portrait) * smoothstep(0, 1.05, t));
  const focus = 865 + (B_FOCUS - 865) * u;
  const yRun = (h * (0.53 + 0.47 * portrait) - 865 * sRun) * (1 - u) + (0.53 * h - sRun * B_FOCUS) * u;
  if (t <= TREE_END_TIME) {
    return { x: w / 2, y: yRun, scale: sRun, focus, wideWeight: 0 };
  }
  const p = clamp01((t - TREE_END_TIME) / 1.8);
  const m = smoothstep(0, 1, p + clamp01((sRun / sWide - 1.8) / 0.8) * p * (1 - p));
  const scale = sRun * (1 - m) + sWide * m;
  return {
    x: w / 2,
    y: yRun * (1 - m) + yWide * m,
    scale,
    focus,
    wideWeight: (sWide * m) / scale,
  };
}

function projectPoint(pt, cosA, sinA, pitch, wideWeight) {
  pt.depth = pt.z * cosA + pt.x * sinA;
  const rx = pt.x * cosA - pt.z * sinA;
  const p1 = 1720 / (1720 - pt.depth);
  const p2 = wideWeight ? 3690 / (3690 - pt.depth) : 0;
  const w1 = (1 - wideWeight) * p1;
  const w2 = wideWeight * p2;
  pt.zoom = w1 + w2;
  pt.px = rx * pt.zoom;
  pt.py = 0.93 * pt.y * pt.zoom + pt.depth * (w1 * pitch + w2 * (0.077 - 470 / 3690));
}

function makeRimePatch(shootCanvas, u, bright, rng) {
  const c = document.createElement("canvas");
  c.width = shootCanvas.width;
  c.height = shootCanvas.height;
  const ctx = c.getContext("2d");
  const cx = 4 + 167 * u;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(cx + (i - 2) * 14 + 10 * rng(), 23 + 25 * rng());
    ctx.rotate((rng() - 0.5) * 0.8);
    ctx.scale(27 + 12 * rng(), 13 + 10 * rng());
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, bright ? "#c3eeffff" : "#70cbefdf");
    g.addColorStop(0.44, bright ? "#50afefdd" : "#2e9bd3b0");
    g.addColorStop(1, "#2e87c900");
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(shootCanvas, 0, 0);
  return c;
}

function makeFrostSprite(rng, bright = false) {
  const c = document.createElement("canvas");
  c.width = 176;
  c.height = 82;
  const ctx = c.getContext("2d");
  for (let i = 0; i < 11; i++) {
    const x = 6 + (i + rng()) * 15;
    const y = 41 + (rng() - 0.5) * 24;
    const slope = rng() - 0.55;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 15);
    g.addColorStop(0, bright ? "#53bdffef" : "#30a1d8cd");
    g.addColorStop(0.55, bright ? "#187bd2ce" : "#2187c09c");
    g.addColorStop(1, "#238bc800");
    ctx.fillStyle = g;
    ctx.fillRect(x - 15, y - 15, 30, 30);
    for (let j = 0; j < 22; j++) {
      const nx = x + (rng() + rng() - 1) * 15;
      const ny = y + (rng() + rng() - 1) * 15;
      ctx.strokeStyle = j < 15 ? (bright ? "#70cbffe8" : "#4fbae8dd") : "#c5ecfbed";
      ctx.lineWidth = 1.2 + 2 * rng();
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(nx + 2 + 5 * rng(), ny + 8 * slope + (rng() - 0.5) * 5);
      ctx.stroke();
    }
  }
  const mask = ctx.createLinearGradient(0, 0, c.width, 0);
  mask.addColorStop(0, "transparent");
  mask.addColorStop(0.16, "#000");
  mask.addColorStop(0.84, "#000");
  mask.addColorStop(1, "transparent");
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

export function createTreeScene(canvas, isCoarse) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const rng = seededRandom(85225);
  const starHalo = makeStarHaloSprite();
  const smallStarHalo = document.createElement("canvas");
  smallStarHalo.width = smallStarHalo.height = 128;
  smallStarHalo.getContext("2d").drawImage(starHalo, 0, 0, 128, 128);

  const coarseSparkle = isCoarse ? null : makeGlowDisc(1);
  const streakImg = (() => {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 80;
    const gctx = c.getContext("2d");
    const img = gctx.createImageData(c.width, c.height);
    for (let x = 0; x < c.width; x++) {
      const u = x / c.width;
      const fade = (1 - u) ** 1.45;
      for (let y = 0; y < c.height; y++) {
        const v = (y + 0.5 - c.height / 2) / (1.4 + 33 * u);
        const a1 = Math.exp(-2.4 * v * v);
        const a2 = Math.exp(-24 * (v + 0.19) ** 2);
        const idx = (y * c.width + x) * 4;
        img.data[idx] = 170 - 80 * u;
        img.data[idx + 1] = 223 - 55 * u;
        img.data[idx + 2] = 255;
        img.data[idx + 3] = (145 * a1 + 83 * a2) * fade;
      }
    }
    gctx.putImageData(img, 0, 0);
    return c;
  })();

  const endTime = isCoarse ? COARSE_END_TIME : 6.22;
  const startTime = isCoarse ? -1.58 : 0;

  // Build tree boughs, ornaments, trunk, dust ribbon, and frost marks
  const treeParts = (() => {
    const lowBandwidth = isCoarse || navigator.connection?.saveData;
    const boughRng = seededRandom(2412);
    const shootVariants = Array.from({ length: 3 }, (_, tier) =>
      Array.from({ length: 6 }, (_, v) => {
        const c = makeCanvas(184, 80);
        const bctx = c.getContext("2d");
        const palettes = [
          ["#192f40", "#304e61", "#50778d", "#779eb3", "#bad8e6"],
          ["#243e53", "#45657e", "#739bb5", "#a3c9dc", "#e2f2fa"],
          ["#34536d", "#607e98", "#90b5cd", "#c6dfed", "#f3faff"],
        ][tier];
        const nr = seededRandom(5143 + 43 * tier + v);
        const arch = 6 + 10 * boughRng();
        const midY = (u) => 41 - 4 * arch * u * (1 - u);
        const stem = bctx.createLinearGradient(4, 0, 171, 0);
        stem.addColorStop(0, tier ? "#3a464d" : "#48443d");
        stem.addColorStop(1, palettes[2]);
        bctx.strokeStyle = stem;
        bctx.lineWidth = 1.6;
        bctx.beginPath();
        bctx.moveTo(4, 41);
        bctx.quadraticCurveTo(88, 41 - 2 * arch, 171, 41);
        bctx.stroke();

        bctx.strokeStyle = palettes[1];
        bctx.lineWidth = 3.4;
        bctx.beginPath();
        for (let i = 1; i < 24; i++) {
          const u = i / 24;
          const x = 4 + 163 * u;
          const y = midY(u);
          const span = (9 + 3 * Math.sin(2.4 * i + v)) * Math.sin(Math.PI * u);
          bctx.moveTo(x + 10, y + span);
          bctx.quadraticCurveTo(x - 3, y, x + 13, y - 1.15 * span);
        }
        bctx.stroke();

        const needles = 13 + 2 * tier + (v % 4);
        for (const side of [-0.48, 0.52, -0.78, 0.8, -1, 1]) {
          for (let i = 0; i < needles; i++) {
            const u = (i + 0.85 * boughRng()) / needles;
            const x = 4 + 163 * u;
            const y = midY(u);
            const env = Math.sin(Math.PI * (0.08 + 0.9 * u)) ** 0.58;
            const len = (16 + 17 * boughRng()) * env * (1 - 0.1 * tier);
            const dx = len * (0.29 + 0.14 * tier + 0.56 * u + 0.44 * boughRng());
            const dy = len * side * (0.74 + 0.32 * boughRng());
            const outer = Math.abs(side) > 0.7;
            const colIdx = Math.min(4, Math.floor(boughRng() * (outer ? 3 : 2)) + +(side < -0.7) + +(u > 0.74));
            bctx.fillStyle = palettes[colIdx];
            bctx.strokeStyle = palettes[Math.max(0, colIdx - 1)];
            bctx.lineWidth = 0.8 + 0.8 * boughRng();
            bctx.beginPath();
            bctx.moveTo(x, y);
            bctx.quadraticCurveTo(x + 0.32 * dx, y + 0.66 * dy, x + dx, y + dy);
            bctx.stroke();
            const hyp = Math.hypot(dx, dy);
            const tufts = 3 + Math.floor(hyp / 5);
            const nx = -dy / hyp;
            const ny = dx / hyp;
            bctx.beginPath();
            for (let j = 0; j < tufts; j++) {
              const t = (j + nr()) / tufts;
              const tx = x + dx * t * (0.64 + 0.36 * t);
              const ty = y + dy * t * (1.32 - 0.32 * t);
              for (const s of [-1, 1]) {
                const nw = (2 + 3.8 * nr()) * (1 - 0.5 * t) * s;
                const nl = 0.12 + 0.12 * nr();
                bctx.moveTo(tx - 0.48, ty);
                bctx.quadraticCurveTo(tx + nx * nw, ty + ny * nw, tx + dx * nl + nx * nw, ty + dy * nl + ny * nw);
                bctx.lineTo(tx + 0.55, ty);
              }
            }
            bctx.fill();
          }
        }
        return c;
      })
    );

    const shadedRamps = [
      isCoarse ? ["#06182be0", "#0c2e4ed6", "#23567bc4"] : ["#061625e0", "#102d45d6", "#26526db7"],
      ["#091f35d5", "#173e61c2", "#376e95b1"],
      ["#0b2843c9", "#29587dab", "#6499b999"],
      ["#103452bd", "#32729898", "#8cbce19e"],
      ["#22435db0", "#6b88aa85", "#b3cce7a3"],
      ["#284c69a5", "#7e97bd78", "#cdddf3ae"],
      ["#36557299", "#94a9ce9c", "#eaf0fdb8"],
    ]
      .filter((_, idx) => isCoarse || idx % 2 === 0)
      .map((stops) =>
        shootVariants.map((row) =>
          row.map((src) => {
            const c = makeCanvas(src.width, src.height);
            const tctx = c.getContext("2d");
            tctx.drawImage(src, 0, 0);
            tctx.globalCompositeOperation = "source-atop";
            const g = tctx.createLinearGradient(4, 0, 171, 0);
            g.addColorStop(0, stops[0]);
            g.addColorStop(0.54, stops[1]);
            g.addColorStop(1, stops[2]);
            tctx.fillStyle = g;
            tctx.fillRect(0, 0, c.width, c.height);
            tctx.fillStyle = "rgba(0, 0, 0, .13)";
            tctx.fillRect(0, 0, c.width, c.height);
            return c;
          })
        )
      );

    const pickShade = (val) =>
      shadedRamps[Math.round(Math.max(0, Math.min(1, (val - 0.31) / 0.9)) * (shadedRamps.length - 1))];

    const randA = seededRandom(8121);
    const randB = seededRandom(9467);
    const [ornGold, ornIce, ornFlake] = Array.from({ length: 3 }, (_, idx) => {
      const c = makeCanvas(144, 144);
      const octx = c.getContext("2d");
      if (idx === 2) {
        octx.save();
        octx.translate(72, 76);
        octx.rotate(0.18);
        octx.lineWidth = 6.44;
        octx.strokeStyle = "#86c6da";
        octx.beginPath();
        for (let k = 0; k < 6; k++) {
          octx.moveTo(0, 0);
          octx.lineTo(0, -56);
          for (const d of [0.44, 0.68]) {
            octx.moveTo(-12.32, -56 * (d + 0.17));
            octx.lineTo(0, -56 * d);
            octx.lineTo(12.32, -56 * (d + 0.17));
          }
          octx.rotate(Math.PI / 3);
        }
        octx.stroke();
        octx.restore();
      } else {
        const isGold = idx === 0;
        octx.strokeStyle = isGold ? "#bfaa79" : "#8eafbc";
        octx.lineWidth = 2;
        octx.beginPath();
        octx.moveTo(73, 1);
        octx.quadraticCurveTo(68, 11, 72, 20);
        octx.stroke();
        const g = octx.createLinearGradient(0, 27, 10, 133);
        const pal = isGold
          ? ["#fff7b8", "#ffdf72", "#dfaa3e", "#58431e", "#332a25", "#9d671d", "#e9ba55"]
          : ["#befbff", "#66d8ed", "#368fc1", "#145078", "#0b2c50", "#1e6793", "#65c4e5"];
        [0, 0.18, 0.36, 0.43, 0.61, 0.84, 1].forEach((stop, si) => g.addColorStop(stop, pal[si]));
        octx.beginPath();
        octx.arc(72, 80, 53, 0, FULL_CIRCLE);
        octx.fillStyle = g;
        octx.fill();
        octx.save();
        octx.clip();
        octx.fillStyle = isGold ? "#372c24ad" : "#103553ae";
        octx.beginPath();
        octx.moveTo(23, 76);
        octx.quadraticCurveTo(53, 70, 87, 73);
        octx.lineTo(85, 96);
        octx.quadraticCurveTo(56, 90, 38, 99);
        octx.closePath();
        octx.fill();
        octx.fillStyle = isGold ? "#ffeaa294" : "#a8f5ff80";
        octx.beginPath();
        octx.moveTo(45, 38);
        octx.lineTo(60, 34);
        octx.lineTo(55, 70);
        octx.lineTo(40, 74);
        octx.closePath();
        octx.fill();
        octx.fillStyle = isGold ? "#ffcf593d" : "#a7e5ff42";
        octx.beginPath();
        octx.ellipse(83, 114, 21, 4.5, -0.24, 0, FULL_CIRCLE);
        octx.fill();
        octx.restore();
        const spec = octx.createRadialGradient(55, 56, 4, 72, 80, 53);
        spec.addColorStop(0, "#ffffff54");
        spec.addColorStop(0.53, "#ffffff00");
        spec.addColorStop(1, "#081322a8");
        octx.beginPath();
        octx.arc(72, 80, 53, 0, FULL_CIRCLE);
        octx.fillStyle = spec;
        octx.fill();
        octx.fillStyle = isGold ? "#57411b" : "#294958";
        octx.fillRect(62, 20, 20, 11);
        octx.fillStyle = isGold ? "#eac87d" : "#b4ccd3";
        for (let x = 64; x < 82; x += 5) octx.fillRect(x, 21, 2, 8);
        octx.fillStyle = "#ffffffc9";
        octx.beginPath();
        octx.ellipse(53, 49, 10, 3.8, -0.55, 0, FULL_CIRCLE);
        octx.fill();
      }
      return c;
    });

    const items = [];
    const snowCaps = [];
    const capRng = seededRandom(7031);
    const heavyLayers = new Set([0, 3, 8, 12, 17, 21, 26, 30]);
    const midLayers = new Set([5, 14, 24, 29]);

    function addShoot(from, to, img, breadth, skip = false) {
      const chosen = img[Math.floor(rng() * img.length)];
      if (skip) return;
      const sz = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
      items.push({ kind: "shoot", ...from, tip: to, size: sz, breadth: (30 + 1.03 * sz) * breadth, image: chosen });
    }

    let prevOrnaments = [];
    const spinOffset = 1.32 * +!!isCoarse;
    for (let layer = 0; layer < 31; layer++) {
      const rowOrns = [];
      const hNorm = layer / 30;
      const yLayer = 914 - 852 * hNorm + (rng() - 0.5) * 12;
      const isFiller = layer % 3 === 1;
      const arms = isFiller ? 4 : 5 + Math.round(6 * (1 - hNorm));
      const basePhase = 2.4 * layer + 0.7 * rng();

      for (let a = 0; a < arms; a++) {
        const j = randA();
        const shortArm = isFiller || j < 0.22;
        let breadthMul = isFiller ? 1.23 : 1;
        if (!isFiller && shortArm) breadthMul = 0.72 + 0.13 * randA();
        if (!isFiller && j > 0.81) breadthMul = 1.1 + 0.1 * randA();

        const phi = basePhase + ((a + 0.54 * rng()) * Math.PI * 2) / arms;
        const theta = Math.PI / 2 - phi;
        const backMask = 0.25 > Math.cos(2 * (theta - spiralAngle(yLayer, spinOffset)));
        const light = boughLightLevel(yLayer, theta, isCoarse) + (j - 0.39) * 0.29;
        const coarseDim = isCoarse
          ? (() => {
              const a1 = Math.max(0, 1 - hNorm / 0.36);
              const a2 = Math.max(0, 1 - Math.abs(hNorm - 0.46 - 0.07 * Math.sin(theta)) / 0.23);
              const wave = (0.5 + 0.5 * Math.cos(3 * theta + 8 * hNorm)) ** 2;
              const mix = a1 * (0.14 + 0.23 * wave) + 0.73 * a2 * wave;
              return (
                mix +
                (1 - mix) *
                  0.95 *
                  Math.max(0, 1 - Math.abs(hNorm - 0.075) / 0.17) *
                  Math.max(0, Math.cos(Math.max(0, Math.acos(Math.cos(theta + 2.05 - 2.5 * hNorm)) - 0.4))) ** 5
              );
            })()
          : 0;
        const armScale = (backMask ? 0.71 + 0.13 * j : shortArm ? 0.85 : 0.96) * (1 - 0.39 * coarseDim);
        const len = (baseRadius(yLayer) + 13 * hNorm) * (isFiller ? 0.44 + 0.35 * rng() : 0.82 + 0.33 * rng());
        const lift = (0.075 + 0.12 * rng()) * (1 - hNorm);
        const droop = -0.06 + 0.22 * rng() + 0.25 * hNorm;
        const curve = (rng() - 0.5) * 0.56;
        const yOff = yLayer + (rng() - 0.5) * (12 + 14 * (1 - hNorm));

        const evalArm = (t) => {
          const ang = phi + curve * t * t;
          const rad = breadthMul * len * t;
          return {
            x: rad * Math.cos(ang),
            z: rad * Math.sin(ang),
            y: yOff + len * (lift * Math.sin(Math.PI * t) - droop * t * t),
          };
        };

        const isHeavy = heavyLayers.has(layer);
        if (isHeavy || (midLayers.has(layer) && !shortArm && a % 3 !== 0)) {
          const p0 = evalArm((isHeavy ? 0.06 : 0.34) + 0.12 * capRng());
          const p1 = evalArm(0.98 + 0.05 * capRng());
          sculptBoughPoint(p0, spinOffset);
          sculptBoughPoint(p1, spinOffset);
          applyTreeProfile(p0);
          applyTreeProfile(p1);
          const cw = (50 + 58 * (1 - hNorm)) * (0.9 + 0.22 * capRng()) * (isHeavy && !shortArm ? 1 : 0.76);
          snowCaps.push({ kind: "snowCap", ...p0, tip: p1, breadth: cw });
        }

        const segs = 2 + Math.floor(len / 77);
        for (let s = 0; s < segs; s++) {
          const u0 = s / segs;
          const u1 = (s + 1) / segs;
          const ramp = pickShade(
            (0.68 * breadthMul * len * (u0 + u1)) / (2 * Math.max(1, baseRadius(yLayer))) +
              0.78 * light -
              0.21 * +!!shortArm -
              0.16 * +!!backMask
          );
          const depthNoise = 0.42 * hNorm + 0.63 * u0 + 0.34 * rng();
          const tierIdx = depthNoise > 0.77 ? 2 : +(depthNoise > 0.35);
          addShoot(evalArm(u0), evalArm(u1), ramp[tierIdx], armScale * (0.75 + 0.42 * rng()));

          for (const side of [-1, 1]) {
            const su = u0 + (0.1 + 0.56 * rng()) / segs;
            const origin = evalArm(su);
            const sang = phi + curve * su * su + side * (0.43 + 0.63 * rng());
            const slen = Math.max(9, len * (0.16 + 0.15 * rng())) * (1 - 0.54 * su * su);
            const sdroop = -0.11 + 0.32 * hNorm + 0.18 * su + (rng() - 0.4) * 0.43;
            const srad = breadthMul * slen * armScale;
            const tip = {
              x: origin.x + Math.cos(sang) * srad,
              z: origin.z + Math.sin(sang) * srad,
              y: origin.y - slen * sdroop,
            };
            const prune = randB() < 0.08 + 0.1 * +!!shortArm + coarseDim * (0.54 + 0.42 * su);
            addShoot(origin, tip, ramp[tierIdx], armScale * (0.83 + 0.54 * rng()), prune);
            if (slen > 24) {
              const bu = 0.4 + 0.29 * rng();
              const blen = slen * (0.39 + 0.36 * rng());
              const bOrig = {
                x: origin.x + (tip.x - origin.x) * bu,
                y: origin.y - sdroop * slen * bu,
                z: origin.z + (tip.z - origin.z) * bu,
              };
              const bang = sang + side * (0.34 + 0.41 * rng());
              addShoot(
                bOrig,
                {
                  x: bOrig.x + breadthMul * blen * Math.cos(bang),
                  z: bOrig.z + breadthMul * blen * Math.sin(bang),
                  y: bOrig.y - blen * (sdroop + 0.19 + 0.2 * rng()),
                },
                ramp[Math.min(2, tierIdx + +(0.32 > rng()))],
                0.94 * armScale,
                prune
              );
            }
          }
        }

        if (!isFiller && len > 36 && (a + layer) % 3 === 0) {
          const pos = evalArm(0.65 + 0.29 * rng());
          const isFlake = (Math.floor(a / 3) + layer) % 5 === 4;
          let img = ornFlake;
          if (!isFlake) {
            let nearest = rowOrns[rowOrns.length - 1];
            if (!nearest) {
              let best = Infinity;
              for (const o of prevOrnaments) {
                const d = Math.hypot(o.x - pos.x, o.y - pos.y, o.z - pos.z);
                if (d < best) {
                  nearest = o;
                  best = d;
                }
              }
            }
            img = nearest?.image === ornGold ? ornIce : ornGold;
          }
          const osz = (25 + 35 * (1 - hNorm)) * (0.85 + 0.27 * rng()) * (img === ornIce ? 0.9 : 1);
          const orn = { kind: "ornament", ...pos, y: pos.y + 0.49 * osz, image: img, size: osz };
          items.push(orn);
          if (!isFlake) rowOrns.push(orn);
        }
      }
      if (rowOrns.length) prevOrnaments = rowOrns;
    }

    addShoot({ x: 0, y: 95, z: 0 }, { x: 0, y: 28, z: 0 }, shadedRamps[shadedRamps.length - 1][2], 0.66);
    snowCaps.push({ kind: "snowCap", x: 0, y: 38, z: 0, tip: { x: 4, y: 78, z: 4 }, breadth: 22 });

    for (const item of items) {
      if (item.kind === "shoot") {
        sculptBoughPoint(item, spinOffset);
        sculptBoughPoint(item.tip, spinOffset);
      } else {
        item.y -= 0.49 * item.size;
        sculptBoughPoint(item, spinOffset);
        item.y += 0.49 * item.size;
      }
    }

    const rRng = seededRandom(6393);
    const step = lowBandwidth ? 8.5 : 6.5;
    for (let strand = 0; strand < 2; strand++) {
      let y = 952;
      while (y > 30) {
        const ang = spiralAngle(y, spinOffset) + strand * Math.PI;
        const light = boughLightLevel(y, ang, isCoarse);
        const dens = 0.5 + 0.3 * Math.sin(0.042 * y + 1.9 * strand) + 0.2 * Math.cos(0.085 * y - strand);
        const rad = ribbonRadius(y, ang);
        const jitter = 0.07 + 0.14 * Math.sin(0.031 * y + strand) + 0.1 * (rRng() - 0.5);
        const rIn = rad * (0.7 + 0.12 * rRng());
        const inner = {
          x: rIn * Math.sin(ang - jitter),
          z: rIn * Math.cos(ang - jitter),
          y: y + (5 + 0.035 * rad) * (0.5 + rRng()),
        };
        const subCount = dens > 0.65 ? 3 : dens > 0.3 ? 2 : 1;
        for (let k = 0; k < subCount; k++) {
          const sa = ang + 0.39 * ((k + 0.25 + 0.5 * rRng()) / subCount - 0.5);
          const droopFlag = k === 0 && 0.18 > rRng();
          const rOut = rad * (0.88 + 0.13 * rRng() + 0.1 * +!!droopFlag);
          const tip = {
            x: rOut * Math.sin(sa),
            z: rOut * Math.cos(sa),
            y: y + (rRng() - 0.6) * (0.075 * rad + 5) - (droopFlag ? 0.033 * rad : 0),
          };
          const highlight = rRng() < 0.32 + 0.24 * dens;
          addShoot(inner, tip, pickShade(0.43 + 0.85 * light + 0.23 * +!!highlight)[highlight ? 2 : 1], 0.62 + 0.28 * rRng());
        }
        if (y > 845) {
          addShoot({ x: 0.48 * inner.x, z: 0.48 * inner.z, y: y - 18 }, inner, shadedRamps[0][1], 0.64);
        }
        y -= (step + 0.0025 * y) * (1.54 - 0.8 * dens) * (0.8 + 0.4 * rRng());
      }
    }

    for (const item of items) {
      if (item.kind === "ornament") item.y -= 0.49 * item.size;
      applyTreeProfile(item);
      if (item.kind === "ornament") item.y += 0.49 * item.size;
      if (item.tip) {
        applyTreeProfile(item.tip);
        item.size = Math.hypot(item.tip.x - item.x, item.tip.y - item.y, item.tip.z - item.z);
        item.breadth *= 0.73;
      }
    }

    // Trunk & snow base
    const base = (() => {
      const c = makeCanvas(184, 220);
      const bctx = c.getContext("2d");
      const br = seededRandom(4201);
      bctx.translate(c.width / 2, c.height - 3);
      bctx.scale(isCoarse ? 1.22 : 1, 1);
      bctx.save();
      const g = bctx.createLinearGradient(-27, 0, 30, 0);
      g.addColorStop(0, "#303941");
      g.addColorStop(0.27, "#867469");
      g.addColorStop(0.44, "#6b574c");
      g.addColorStop(0.69, "#443a37");
      g.addColorStop(1, "#242a30");
      bctx.fillStyle = g;
      bctx.beginPath();
      bctx.moveTo(-13, -220);
      bctx.bezierCurveTo(-11, -141, -16, -72, -21, -35);
      bctx.bezierCurveTo(-24, -16, -38, -9, -60, 0);
      bctx.quadraticCurveTo(-39, 2, -21, -3);
      bctx.quadraticCurveTo(-7, 4, 6, 1);
      bctx.quadraticCurveTo(14, -3, 25, -1);
      bctx.quadraticCurveTo(41, 2, 53, 0);
      bctx.bezierCurveTo(32, -11, 26, -19, 22, -39);
      bctx.bezierCurveTo(18, -99, 14, -175, 15, -220);
      bctx.closePath();
      bctx.fill();
      bctx.clip();
      const bark = ["#352c28", "#a28c78", "#54453b", "#969399"];
      for (let i = 0; i < 88; i++) {
        const bx = 62 * br() - 31;
        const by = -218 + 226 * br();
        const bh = 6 + 32 * br();
        bctx.strokeStyle = bark[i % bark.length];
        bctx.globalAlpha = 0.3 + 0.32 * br();
        bctx.lineWidth = 0.7 + 1.35 * br();
        bctx.beginPath();
        bctx.moveTo(bx, by);
        bctx.quadraticCurveTo(bx + 2, by + 0.4 * bh, bx + 0.09 * bx, by + bh);
        bctx.stroke();
      }
      const rootGlow = bctx.createLinearGradient(0, -42, 0, 1);
      rootGlow.addColorStop(0, "#85736500");
      rootGlow.addColorStop(0.62, "#826d5cd9");
      rootGlow.addColorStop(1, "#514840");
      bctx.globalAlpha = 1;
      bctx.fillStyle = rootGlow;
      bctx.beginPath();
      bctx.moveTo(-14, -48);
      bctx.bezierCurveTo(-17, -27, -26, -13, -51, -4);
      bctx.quadraticCurveTo(-31, -3, -19, -12);
      bctx.quadraticCurveTo(-11, -23, -14, -48);
      bctx.moveTo(13, -37);
      bctx.bezierCurveTo(15, -17, 24, -8, 43, -2);
      bctx.quadraticCurveTo(26, -2, 18, -9);
      bctx.quadraticCurveTo(12, -21, 13, -37);
      bctx.moveTo(-3, -24);
      bctx.quadraticCurveTo(0, -11, -6, 1);
      bctx.lineTo(3, 1);
      bctx.quadraticCurveTo(4, -13, -3, -24);
      bctx.fill();
      const shadow = bctx.createLinearGradient(0, -100, 0, -16);
      shadow.addColorStop(0, "#0c1925d1");
      shadow.addColorStop(1, "#0c192500");
      bctx.globalAlpha = 1;
      bctx.fillStyle = shadow;
      bctx.fillRect(-64, -220, 128, 220);
      bctx.restore();
      bctx.beginPath();
      bctx.moveTo(-70, 1);
      bctx.bezierCurveTo(-61, -2, -53, -8, -44, -6);
      bctx.bezierCurveTo(-32, -9, -29, -2, -16, -4);
      bctx.bezierCurveTo(-7, -7, 1, 1, 10, -2);
      bctx.bezierCurveTo(24, -9, 33, -5, 41, -8);
      bctx.quadraticCurveTo(51, -9, 66, 1);
      bctx.lineTo(66, 4);
      bctx.lineTo(-70, 4);
      bctx.closePath();
      bctx.globalCompositeOperation = "destination-out";
      bctx.fill();
      bctx.globalCompositeOperation = "source-over";
      bctx.clip();
      const baseSnow = bctx.createLinearGradient(0, -9, 0, 3);
      baseSnow.addColorStop(0, "#bfced5d9");
      baseSnow.addColorStop(0.43, "#91a8b6ad");
      baseSnow.addColorStop(1, "#758d9b00");
      bctx.fillStyle = baseSnow;
      bctx.fillRect(-70, -12, 140, 16);
      for (let i = 0; i < 125; i++) {
        bctx.fillStyle = i % 3 ? "#c5dbe783" : "#566b785c";
        bctx.fillRect(128 * br() - 64, -10 + 11 * br(), 1 + 2 * br(), 0.8);
      }
      return c;
    })();

    return { items, snowCaps, base };
  })();

  if (isCoarse) {
    const cache = new Map();
    for (const item of treeParts.items) {
      if (item.kind !== "shoot") continue;
      if (!cache.has(item.image)) {
        const half = document.createElement("canvas");
        half.width = Math.ceil(item.image.width / 2);
        half.height = Math.ceil(item.image.height / 2);
        half.getContext("2d").drawImage(item.image, 0, 0, half.width, half.height);
        cache.set(item.image, half);
      }
      item.smallImage = cache.get(item.image);
    }
  }

  // Light ribbon emitter
  const ribbonEmitter = (() => {
    const rRng = seededRandom(85225);
    const atlas = (() => {
      const c = document.createElement("canvas");
      c.width = 768;
      c.height = 64 * (isCoarse ? 3 : 2);
      const actx = c.getContext("2d");
      for (let col = 0; col < 12; col++) {
        const bright = col < 6;
        const cA = bright ? "#b8faff" : "#76baff";
        const cB = bright ? "#f4ffff" : "#cbeaff";
        for (let i = 0; i < 42; i++) {
          const x = (col + 0.5 + (rRng() + rRng() - 1) * 0.45) * 64;
          const y = (0.5 + (rRng() + rRng() - 1) * 0.43) * 64;
          const r = 0.95 + rRng() ** 2 * 2.25;
          actx.fillStyle = i % 3 ? cB : cA;
          actx.beginPath();
          actx.arc(x, y, r, 0, FULL_CIRCLE);
          actx.fill();
        }
      }
      for (let col = 0; col < 12; col++) {
        const cx = (col + 0.5) * 64;
        const g = actx.createRadialGradient(cx, 96, 0, cx, 96, 30.72);
        const bright = col < 6;
        g.addColorStop(0, bright ? "#b6ffff78" : "#90caff78");
        g.addColorStop(0.36, bright ? "#77e0ff38" : "#6ab0ff38");
        g.addColorStop(1, "#55bfff00");
        actx.fillStyle = g;
        actx.fillRect(64 * col, 64, 64, 64);
        actx.fillStyle = bright ? "#edffff" : "#cbeaff";
        for (let i = 0; i < 28; i++) {
          const px = cx + (rRng() + rRng() - 1) * 23.68;
          const py = 96 + (rRng() + rRng() - 1) * 22.4;
          actx.fillRect(px, py, 1 + 2 * rRng(), 1 + 2 * rRng());
        }
      }
      if (isCoarse) {
        const sr = seededRandom(3087);
        for (let col = 0; col < 12; col++) {
          actx.fillStyle = col < 6 ? "#ddffff" : "#b5daff";
          for (let i = 0; i < 18; i++) {
            const px = (col + 0.15 + 0.7 * sr()) * 64;
            const py = (2.15 + 0.7 * sr()) * 64;
            actx.beginPath();
            actx.arc(px, py, 1.15 + 1.9 * sr(), 0, FULL_CIRCLE);
            actx.fill();
          }
        }
      }
      return { canvas: c, cell: 64, variants: 12 };
    })();

    const lingerRng = seededRandom(7171);
    const heads = [0, 1].map((strand) => ({
      kind: "head",
      strand,
      glow: makeGlowDisc(strand),
      guide: {},
    }));
    const lifeMin = isCoarse ? 0.84 : 0.55;
    const lifeMax = isCoarse ? 2.05 : 1.6;
    const lingerAmt = 0.92 * +!!isCoarse;
    const heatPow = isCoarse ? 0.82 : 1.12;
    const variantsPerStrand = atlas.variants / heads.length;
    const density = isCoarse ? 440 : 590;
    const headDelay = startTime - HEAD_START;
    const spinStart = 0.15 + treeSpinAngle(startTime, startTime) - 0.66;
    const spinOff = 1.32 * +!!isCoarse;

    function evalPath(target, time, strand) {
      const shift = 0.84 * (1 - smooth((time - 1.85) / 2.5));
      return ribbonPoint(target, (headDelay + time - shift) / 8.04, strand, spinOff);
    }

    const endAng = (t) => spiralAngle(evalPath({}, t, 1).y, spinOff) + Math.PI;
    const dAng = (endAng(2.35) - spinStart + FULL_CIRCLE) % FULL_CIRCLE;
    const angSlope = (endAng(2.351) - endAng(2.349)) / 0.002;

    function rawPoint(target, time, strand) {
      const dt = time - headDelay;
      if (!isCoarse || dt >= 4.35) return ribbonPoint(target, time / 8.04, strand, spinOff);
      evalPath(target, dt, strand);
      const blend = smooth((dt - 1.1) / 1.25);
      if (strand === 0 || blend === 1) return target;
      const rise = smooth(dt / 1.25);
      const u = clamp01(dt / 2.35);
      const phi = spinStart + dAng * smooth(u) + 2.35 * u * (1 - u) * (1.22 * (1 - u) - angSlope * u);
      const r0 = 205 + 124 * rise;
      const r = r0 + blend * (Math.hypot(target.x, target.z) - r0);
      const y0 = 1038 - 118 * rise;
      target.y = y0 + blend * (target.y - y0);
      target.x = Math.sin(phi) * r;
      target.z = Math.cos(phi) * r;
      return target;
    }

    function finalPoint(target, time, strand) {
      rawPoint(target, time, strand);
      return applyTreeProfile(target, isCoarse && strand === 1 ? smooth((time - headDelay - 1.42) / (2.35 - 1.42)) : 1);
    }

    const windStart = headDelay + 1.42 * +!!isCoarse;
    const windRng = seededRandom(48321);
    const windFlake = makeRadialFlake("#f7fcff", "#d9f1ff", "#a9d8ffc4", "#a9d8ff00");
    const windRate = isCoarse ? 150 : 195;
    const windParticles = Array.from({ length: Math.floor((8.04 - windStart) * windRate) }, (_, i) => {
      const birth = windStart + (i + windRng()) / windRate;
      const pt = finalPoint({}, birth, 1);
      const j = windRng() - 0.5;
      return {
        kind: "windSnow",
        image: windFlake,
        birth,
        bearing: Math.atan2(pt.x, pt.z) + 0.32 * j,
        radius: Math.hypot(pt.x, pt.z) + 25 + 34 * windRng(),
        height: pt.y + 31 * j + (windRng() - 0.5) * 14,
        spin: 0.72 + 0.72 * windRng(),
        lift: 20 + 33 * windRng(),
        drift: 9 + 24 * windRng(),
        phase: windRng() * FULL_CIRCLE,
        life: 1.65 + (2.7 - 1.65) * windRng(),
        size: 2.8 + 4.7 * windRng() ** 2,
        light: 0.74 + 0.26 * windRng(),
      };
    });

    const sparks = isCoarse
      ? [0.04, 0.46, 0.8, 1.12, 1.42].map((offset, idx) => ({
          ...finalPoint({}, headDelay + offset, 1),
          kind: "spark",
          beat: 0.27 * idx,
          diameter: 36 + 1.5 * idx,
          glow: heads[1].glow,
        }))
      : [];

    const wake1 = (t) => smooth((t - 1.42) / 0.3);
    const wake0 = (t) => smooth((t - 1.8) / 0.82);

    const dustParticles = Array.from({ length: Math.floor(8.04 * density) }, (_, i) => {
      const birth = (i + rRng()) / density;
      const strand = i % heads.length;
      const dt = birth - headDelay;
      const origin = finalPoint({}, birth, strand);
      const next = finalPoint({}, birth + 0.001 * 8.04, strand);
      const vScale = (6 + 11 * rRng()) / 8.04;
      let arc = 0,
        linger = 0,
        rimRadius = 0,
        cropTurn = 0,
        shoulderAngle = 0;
      const skipLinger = isCoarse && strand === 1 && dt < 2.8;
      if (lingerAmt > 0 && birth < LINGER_CUTOFF && !skipLinger) {
        const fade = clamp01((LINGER_CUTOFF - birth) / 0.8);
        const origAng = Math.atan2(origin.x, origin.z);
        const spin = 0.15 + treeSpinAngle(HEAD_START + birth, startTime);
        const diff = origAng - spin;
        const rimStrength = fade * clamp01((Math.abs(Math.sin(diff)) - 0.58) / 0.34);
        if (lingerRng() < 0.89 * rimStrength) {
          const band = ((Math.floor(i / heads.length) % 8) + lingerRng()) / 8;
          arc = 0.09 + 1.23 * band * (0.36 + 0.64 * band);
          rimRadius = Math.sign(Math.sin(diff)) * Math.hypot(origin.x, origin.z);
          shoulderAngle = Math.atan2(Math.sin(diff), Math.abs(Math.cos(diff))) * (0.88 - 0.7 * band);
          const turn = spin + shoulderAngle - (origAng - arc);
          cropTurn = Math.atan2(Math.sin(turn), Math.cos(turn));
          rawPoint(origin, birth, strand);
          rawPoint(next, birth + 0.001 * 8.04, strand);
          rotatePointAlongSpiral(origin, arc);
          rotatePointAlongSpiral(next, arc);
          applyTreeProfile(origin);
          applyTreeProfile(next);
          linger = lingerAmt * rimStrength;
        }
      }
      const wakeStrength = isCoarse ? (strand === 0 ? wake0(dt) : wake1(dt)) : null;
      return {
        kind: "dust",
        origin,
        birth,
        arc,
        linger,
        rimRadius,
        cropTurn,
        shoulderAngle,
        wakeStrength,
        life: lifeMin + (lifeMax - lifeMin) * rRng() + linger,
        vx: (next.x - origin.x) * vScale,
        vy: (next.y - origin.y) * vScale,
        vz: (next.z - origin.z) * vScale,
        driftX: (rRng() - 0.5) * 39,
        driftY: (rRng() - 0.62) * 36,
        driftZ: (rRng() - 0.5) * 39,
        phase: rRng() * FULL_CIRCLE,
        brushX: (strand * variantsPerStrand + Math.floor(rRng() * variantsPerStrand)) * atlas.cell,
        size: 11 + 14 * rRng(),
        shine: 0.63 + 0.37 * rRng(),
      };
    });

    return {
      emit(time, out, leftBound = Infinity, rightBound = leftBound, strength = 1) {
        if (strength <= 0 && !isCoarse) return;
        const t = time - HEAD_START;
        const dt = t - headDelay;
        const wFade = strength * Math.min(1, (8.04 + 1.35 - t) / 1.35);
        if (wFade > 0 && t > windStart) {
          const i0 = Math.max(0, Math.floor((t - windStart - 2.7) * windRate));
          const i1 = Math.min(windParticles.length, Math.ceil((t - windStart) * windRate));
          for (let i = i0; i < i1; i++) {
            const p = windParticles[i];
            const age = t - p.birth;
            if (age <= 0 || age >= p.life) continue;
            const ph = p.phase + 4 * age;
            const ang = p.bearing + p.spin * age + 0.12 * Math.sin(3 * age);
            const r = p.radius + age * (p.drift + 8 * Math.cos(ph));
            p.x = r * Math.sin(ang);
            p.z = r * Math.cos(ang);
            p.y = p.height - age * (p.lift + 9 * Math.sin(ph));
            p.opacity = wFade * p.light * Math.min(1, age / 0.14, (p.life - age) / 0.68);
            out.push(p);
          }
        }
        if (isCoarse && dt < 1.72) {
          for (const sp of sparks) {
            const a = dt - sp.beat;
            const fadeIn = smooth((a + 0.035) / 0.095);
            const fadeOut = sp === sparks[sparks.length - 1] ? 1 : 1 - 0.78 * smooth((a - 0.11) / 0.29);
            sp.alpha = fadeIn * fadeOut * (1 - wake1(dt));
            if (sp.alpha > 0) out.push(sp);
          }
        }
        if (strength > 0 && t > 0 && t < 8.04) {
          for (const hd of heads) {
            finalPoint(hd, t, hd.strand);
            finalPoint(hd.guide, t - 0.01206, hd.strand);
            const ws = isCoarse ? (hd.strand === 0 ? wake0(dt) : wake1(dt)) : strength;
            hd.alpha = clamp01(t / 0.08) * ws;
            if (hd.alpha !== 0) out.push(hd);
          }
        }
        const maxAge = t < LINGER_CUTOFF + lifeMax + lingerAmt ? lifeMax + lingerAmt : lifeMax;
        const d0 = Math.max(0, Math.floor((t - maxAge) * density));
        const d1 = Math.min(dustParticles.length, Math.ceil(t * density));
        for (let i = d0; i < d1; i++) {
          const p = dustParticles[i];
          const age = t - p.birth;
          if (age < 0 || age >= p.life) continue;
          const wave = Math.sin(p.phase + 12 * age);
          const norm = age / p.life;
          const ws = p.wakeStrength ?? (strength < 1 ? strength * clamp01((strength - norm) / 0.15) : 1);
          if (ws === 0) continue;
          let effAge = age;
          let pulse = 0.87 + 0.13 * wave;
          if (p.linger > 0) {
            effAge = age / (1 + 0.8 * p.linger);
            const tw = 0.5 + 0.5 * wave;
            pulse = (pulse + 0.32 * tw * tw) * (1 - 0.3 * p.arc) * clamp01(age / 0.09);
          }
          const ds = effAge * (0.23 + 0.48 * norm);
          const vel = age / (1 + 3 * age);
          p.x = p.origin.x + p.vx * vel + p.driftX * ds;
          p.y = p.origin.y + p.vy * vel + p.driftY * ds - 4.5 * effAge * effAge;
          p.z = p.origin.z + p.vz * vel + p.driftZ * ds;
          let rim = 0;
          const bound = p.rimRadius < 0 ? leftBound : rightBound;
          if (Math.abs(p.rimRadius) > 0.88 * bound) {
            const k = clamp01((Math.abs(p.rimRadius) / bound - 0.88) / 0.5);
            rim = k * k * (3 - 2 * k);
            const ex = Math.max(0, 1 - bound / Math.abs(p.rimRadius));
            const rot = (p.cropTurn - 0.75 * ex * p.shoulderAngle) * rim;
            const c = Math.cos(rot),
              s = Math.sin(rot),
              ox = p.x,
              sc = 1 + 0.025 * rim;
            p.x = (ox * c + p.z * s) * sc;
            p.z = (p.z * c - ox * s) * sc;
          }
          p.alpha = ws * Math.min(1, (1 - norm) ** heatPow * p.shine * pulse * (1 + 0.55 * rim));
          p.heat = p.arc > 0 ? 0 : Math.max(0, 1 - age / 0.45) ** 1.5;
          p.diameter = p.size * (1 - 0.35 * norm) * (1 + 0.16 * rim);
          out.push(p);
        }
      },
      draw(dctx, p) {
        if (p.kind === "spark") {
          const sz = p.diameter * p.zoom;
          dctx.globalAlpha = p.alpha;
          dctx.drawImage(p.glow, p.px - sz / 2, p.py - sz / 2, sz, sz);
          const streak = clamp01((p.y - 1084 + 54) / 44);
          if (streak > 0) {
            dctx.globalAlpha *= 0.27 * streak;
            dctx.drawImage(p.glow, p.px - 0.14 * sz, p.py, 0.28 * sz, 0.85 * sz);
          }
          return;
        }
        const isHead = p.kind === "head";
        let heat = isHead ? 1 : p.heat;
        if (heat > 0) {
          const r = Math.max(1, baseRadius(p.y), 0.31 * p.y);
          const back = clamp01((-p.depth / r - 0.04) / 0.42);
          heat *= 1 - clamp01((p.y - 28) / 32) * back * back * (3 - 2 * back);
        }
        if (isHead && heat === 0) return;
        dctx.globalAlpha = isHead ? p.alpha * heat : p.alpha;
        if (isHead) {
          const dx = p.px - p.guide.px;
          const dy = p.py - p.guide.py;
          const len = Math.hypot(dx, dy) || 1;
          const sz = 57 * p.zoom;
          dctx.save();
          dctx.transform(dx / len, dy / len, -dy / len, dx / len, p.px, p.py);
          dctx.drawImage(p.glow, -(0.56 * sz), -(0.37 * sz), 1.12 * sz, 0.74 * sz);
          dctx.restore();
        } else {
          const sz = p.diameter * p.zoom;
          const row = p.arc > 0 ? 2 * atlas.cell : 0;
          dctx.drawImage(atlas.canvas, p.brushX, row, atlas.cell, atlas.cell, p.px - sz / 2, p.py - sz / 2, sz, sz);
          if (heat > 0) {
            dctx.globalAlpha = p.alpha * heat;
            dctx.drawImage(atlas.canvas, p.brushX, atlas.cell, atlas.cell, atlas.cell, p.px - sz / 2, p.py - sz / 2, sz, sz);
          }
        }
      },
      sampleBoughPasses(cb) {
        for (const hd of heads) {
          const t0 = headDelay + (isCoarse ? (hd.strand ? 1.42 : 1.8) : 0.8);
          for (let t = t0; t < 8.04; t += 0.024) {
            cb(finalPoint({}, t, hd.strand), HEAD_START + t, hd.strand);
          }
          if (!isCoarse) continue;
          const th = headDelay + (hd.strand ? 2.35 : 1.8);
          const y0 = rawPoint({}, th, hd.strand).y;
          for (let y = y0 + 3; y <= 952; y += 3) {
            const ang = spiralAngle(y, spinOff) + hd.strand * Math.PI;
            const r = ribbonRadius(y, ang);
            cb(
              applyTreeProfile({ x: r * Math.sin(ang), y, z: r * Math.cos(ang) }),
              HEAD_START + th + 0.14 + ((y - y0) / (952 - y0)) * 0.95,
              hd.strand,
              true
            );
          }
        }
      },
    };
  })();

  // Frost crystals on shoots
  const frostItems = (() => {
    let prevNode;
    const grid = new Map();
    const rimeCache = new Map();
    const rngA = seededRandom(4011);
    const rngB = seededRandom(2053);
    const samples = [];

    ribbonEmitter.sampleBoughPasses((pt, time, strand, isCrown = false) => {
      const bucket = Math.floor(pt.y / 36);
      if (!grid.has(bucket)) grid.set(bucket, []);
      const patchiness = 0.84 + 0.12 * Math.sin(0.029 * pt.y + strand) + 0.09 * Math.cos(0.078 * pt.y - strand);
      const endWeight = isCoarse
        ? Math.max(0, Math.min(1, Math.max((255 - pt.y) / 190, (pt.y - 675) / 205)))
        : 0;
      const run = strand + 2 * +!!isCrown;
      const ang = Math.atan2(pt.x, pt.z);
      const spec = Math.cos(3 * ang + 0.018 * pt.y) + 0.4 * Math.sin(5 * ang - 0.027 * pt.y);
      const node = {
        ...pt,
        time,
        patchiness,
        distance: 0,
        endWeight,
        run,
        silver: endWeight > 0.15 && spec > 0.72 - endWeight,
      };
      grid.get(bucket).push(node);
      const gap = (8 + 0.025 * pt.y) * (1 - 0.22 * endWeight);
      if (pt.y > 25 - 5 * endWeight && (prevNode?.run !== run || Math.hypot(pt.x - prevNode.x, pt.y - prevNode.y, pt.z - prevNode.z) >= gap)) {
        node.distance = 0.65 + 0.13 * endWeight;
        samples.push(node);
        prevNode = node;
      }
    });

    for (const item of treeParts.items) {
      if (item.kind !== "shoot") continue;
      const dx = item.tip.x - item.x;
      const dy = (item.tip.y - item.y) * 2.85;
      const dz = item.tip.z - item.z;
      const lenSq = dx * dx + dy * dy + dz * dz || 1;
      const crownW = isCoarse ? Math.min(1, Math.max(0, (item.y - 685) / 210)) : 0;
      const rad = (16 + 0.123 * Math.max(item.y, item.tip.y, 0)) * (1 + 0.26 * crownW);
      const radY = rad / 2.85;
      const b0 = Math.floor((Math.min(item.y, item.tip.y) - radY) / 36);
      const b1 = Math.floor((Math.max(item.y, item.tip.y) + radY) / 36);
      let bestDist = 1,
        bestNode,
        bestU;
      for (let b = b0; b <= b1; b++) {
        const list = grid.get(b);
        if (!list) continue;
        for (const node of list) {
          const rx = node.x - item.x;
          const ry = (node.y - item.y) * 2.85;
          const rz = node.z - item.z;
          const u = Math.max(0, Math.min(1, (rx * dx + ry * dy + rz * dz) / lenSq));
          const dist = ((rx - u * dx) ** 2 + (ry - u * dy) ** 2 + (rz - u * dz) ** 2) / (rad * node.patchiness) ** 2;
          if (dist < node.distance) {
            node.distance = dist;
            node.shoot = item;
            node.u = u;
          }
          if (dist < bestDist) {
            bestDist = dist;
            bestNode = node;
            bestU = u;
          }
        }
      }
      if (!bestNode) continue;
      if (!rimeCache.has(item.image)) rimeCache.set(item.image, []);
      const arr = rimeCache.get(item.image);
      const seg = Math.min(2, Math.floor(3 * bestU));
      const silver = bestNode.silver && bestDist < 0.45;
      const tipBright =
        isCoarse &&
        bestNode.y < 238 &&
        bestDist < 0.52 &&
        (silver || bestNode.patchiness > 0.87) &&
        Math.hypot(item.tip.x, item.tip.z) > Math.hypot(item.x, item.z);
      const crown = crownW > 0.15 && bestDist < 0.56 * crownW && (bestNode.silver || bestNode.patchiness > 0.76);
      const isRime = tipBright || crown;
      const key = tipBright ? 6 : crown ? 7 + seg : seg + 3 * +!!silver;
      const center = (seg + 0.5) / 3;
      arr[key] ??= isRime
        ? makeRimePatch(item.image, tipBright ? 0.79 : center, tipBright, rngB)
        : (() => {
            const c = document.createElement("canvas");
            c.width = item.image.width;
            c.height = item.image.height;
            const mctx = c.getContext("2d");
            mctx.drawImage(item.image, 0, 0);
            mctx.globalCompositeOperation = "source-atop";
            const g = mctx.createLinearGradient(4, 0, 171, 0);
            g.addColorStop(0, "#165684b8");
            g.addColorStop(0.55, silver ? "#419fd4e0" : "#167cbbef");
            g.addColorStop(1, silver ? "#b1e5fae8" : "#2ca4dae8");
            mctx.fillStyle = g;
            mctx.fillRect(0, 0, c.width, c.height);
            mctx.strokeStyle = "#a2d6eabd";
            mctx.beginPath();
            for (let i = 0; i < 80; i++) {
              const x = 30 + 141 * rngA();
              const y = 40 + (rngA() + rngA() - 1) * 39;
              mctx.moveTo(x, y);
              mctx.lineTo(x + 1 + 3 * rngA(), y + (y < 40 ? -1 : 1) * 2);
            }
            mctx.stroke();
            mctx.globalCompositeOperation = "destination-in";
            const mx = 4 + 167 * center;
            const mg = mctx.createLinearGradient(mx - 104, 0, mx + 104, 0);
            mg.addColorStop(0, "transparent");
            mg.addColorStop(0.26, "#000b");
            mg.addColorStop(0.5, "#000");
            mg.addColorStop(0.74, "#000c");
            mg.addColorStop(1, "transparent");
            mctx.fillStyle = mg;
            mctx.fillRect(0, 0, c.width, c.height);
            return c;
          })();
      const str = (1 - bestDist) ** (0.6 - 0.2 * crownW) * (0.82 + 0.18 * rngA());
      item.mark = { image: arr[key], time: bestNode.time, rime: isRime, strength: tipBright ? 0.5 + 0.5 * str : str };
    }

    const frostSprites = Array.from({ length: 5 }, () =>
      isCoarse
        ? makeFrostSprite(rngA)
        : (() => {
            const c = document.createElement("canvas");
            c.width = 176;
            c.height = 82;
            const fctx = c.getContext("2d");
            const pal = ["#247dbbc9", "#319cd5dd", "#5ab8e4df", "#95d7efe5", "#d3effaef"];
            for (let i = 0; i < 12; i++) {
              const x = 14 + 143 * rngA();
              const y = 41 + (rngA() + rngA() - 1) * 33;
              const dir = y < 41 ? -1 : 1;
              for (let j = 0; j < 14; j++) {
                const nx = x + (rngA() + rngA() - 1) * 19;
                const ny = y + (rngA() + rngA() - 1) * 9;
                fctx.strokeStyle = pal[Math.floor(rngA() ** 1.7 * pal.length)];
                fctx.lineWidth = 1.2 + 3.8 * rngA();
                fctx.beginPath();
                fctx.moveTo(nx, ny);
                fctx.lineTo(nx + 2 + 11 * rngA(), ny + dir * (1 + 5 * rngA()));
                fctx.stroke();
              }
            }
            return c;
          })()
    );

    const rngC = seededRandom(8041);
    const settledSprites = isCoarse ? Array.from({ length: 3 }, () => makeFrostSprite(rngC, true)) : [];
    const silverTipImg = isCoarse
      ? (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 32;
          const sctx = c.getContext("2d");
          const g = sctx.createRadialGradient(16, 16, 0, 16, 16, 15);
          g.addColorStop(0, "#f4fcff");
          g.addColorStop(0.28, "#dff7ff");
          g.addColorStop(0.57, "#90d7efad");
          g.addColorStop(1, "#88cde600");
          sctx.fillStyle = g;
          sctx.fillRect(0, 0, 32, 32);
          return c;
        })()
      : null;

    const used = new Set();
    const out = [];
    let lastPt;
    for (const node of samples) {
      const sh = node.shoot;
      if (!sh) {
        lastPt = undefined;
        continue;
      }
      const along = (t) => ({
        x: sh.x + t * (sh.tip.x - sh.x),
        y: sh.y + t * (sh.tip.y - sh.y),
        z: sh.z + t * (sh.tip.z - sh.z),
      });
      if (!isCoarse) {
        const span = Math.min(0.6, (9 + 0.036 * node.y) / sh.size);
        const u0 = Math.max(0, Math.min(1 - span, node.u - 0.5 * span));
        out.push({
          kind: "crystals",
          ...along(u0),
          tip: along(u0 + span),
          breadth: Math.min(sh.breadth, 19 + 0.046 * node.y) * (0.66 + 0.52 * rngA()),
          time: node.time,
          strength: (0.78 + 0.22 * rngA()) * (1 - node.distance),
          image: frostSprites[Math.floor(rngA() * frostSprites.length)],
        });
        continue;
      }
      const p = along(node.u);
      const blend = 0.68 * (1 - node.distance);
      const cur = {
        x: p.x + blend * (node.x - p.x),
        y: p.y + blend * (node.y - p.y),
        z: p.z + blend * (node.z - p.z),
        run: node.run,
      };
      const crownW = Math.max(0, Math.min(1, (node.y - 665) / 180));
      const lowTip = node.y < 230;
      if ((lowTip || crownW > 0.55) && node.distance < 0.5 && (node.silver || node.patchiness > 0.83) && !used.has(sh)) {
        const seg = Math.min(2, Math.floor(3 * node.u));
        const key = lowTip ? 6 : 7 + seg;
        const arr = rimeCache.get(sh.image);
        arr[key] ??= makeRimePatch(sh.image, lowTip ? 0.79 : (seg + 0.5) / 3, lowTip, rngB);
        out.push({
          kind: "crystals",
          x: sh.x,
          y: sh.y,
          z: sh.z,
          tip: sh.tip,
          breadth: sh.breadth,
          image: arr[key],
          host: sh,
          contact: lowTip ? 0.79 : node.u,
          silvery: true,
          time: node.time,
          strength: (lowTip ? 0.98 : 0.8) * (1 - 0.45 * node.distance),
        });
        used.add(sh);
      }
      if (lastPt?.run === node.run && crownW < 1) {
        const low = Math.max(0, 1 - node.y / 320);
        const pool = low > 0.18 + 0.09 * Math.sin(0.07 * node.y + node.run) ? settledSprites : frostSprites;
        out.push({
          kind: "settled",
          ...lastPt,
          tip: cur,
          time: node.time,
          host: sh,
          breadth: (24 + 0.066 * node.y) * node.patchiness * (0.83 + 0.35 * rngA()) * (1 + 0.23 * node.endWeight + 0.34 * low),
          strength: (0.76 + 0.24 * rngA()) * (1 - 0.55 * node.distance) * (1 - crownW) ** 2,
          silvery: node.silver || (node.patchiness > 0.88 && 0.52 > rngA()),
          image: pool[Math.floor(rngA() * pool.length)],
        });
      }
      lastPt = cur;
      if (crownW < 0.72 && node.u > 0.45 - 0.14 * node.endWeight && node.distance < 0.24 + 0.1 * node.endWeight && !used.has(sh) && rngA() < (node.silver ? 0.52 : 0.38)) {
        used.add(sh);
        out.push({
          kind: "silverTip",
          ...along(Math.min(1, node.u + 0.12)),
          host: sh,
          time: node.time,
          size: (11 + 0.014 * node.y) * (0.85 + 0.31 * rngA()) * (1 - 0.32 * node.endWeight),
          image: silverTipImg,
        });
      }
    }
    return out;
  })();

  const baseList = treeParts.items.concat(frostItems, { kind: "trunk", x: 0, y: 480, z: 0 });
  const stillList = baseList.concat(treeParts.snowCaps);
  const snowCapImg = makeSnowCapSprite();
  const frameBuf = [];

  function drawCore(dctx, time, focus, topY, botY, wideWeight = 0, rot = 0, strength = 1, extra, list = baseList) {
    const cosA = Math.cos(0.15 + rot);
    const sinA = Math.sin(0.15 + rot);
    const pitch = 0.115 - focus / 1720;
    const xf = dctx.getTransform();
    const leftX = -xf.e / xf.a;
    const rightX = (dctx.canvas.width - xf.e) / xf.a;

    frameBuf.length = 0;
    ribbonEmitter.emit(time, frameBuf, -leftX, rightX, strength);
    if (extra) frameBuf.push(...extra);

    let keep = 0;
    for (const item of frameBuf) {
      const isSnow = item.kind === "snow";
      projectPoint(item, isSnow ? 1 : cosA, isSnow ? 0 : sinA, pitch, wideWeight);
      const r = ((item.kind === "head" ? 40 : item.diameter ?? item.size) / 2) * item.zoom;
      if (item.px + r < leftX || item.px - r > rightX || item.py + r < topY || item.py - r > botY) continue;
      item.sortDepth = item.depth;
      if (item.kind === "head") projectPoint(item.guide, cosA, sinA, pitch, wideWeight);
      frameBuf[keep++] = item;
    }
    frameBuf.length = keep;

    for (const item of list) {
      if (item.time !== undefined && time <= item.time) continue;
      projectPoint(item, cosA, sinA, pitch, wideWeight);
      item.sortDepth = item.depth;
      if (item.tip) {
        projectPoint(item.tip, cosA, sinA, pitch, wideWeight);
        const pad = 0.35 * item.breadth * Math.max(item.zoom, item.tip.zoom);
        if (
          Math.max(item.px, item.tip.px) + pad < leftX ||
          Math.min(item.px, item.tip.px) - pad > rightX ||
          Math.max(item.py, item.tip.py) + pad < topY ||
          Math.min(item.py, item.tip.py) - pad > botY
        ) {
          continue;
        }
        item.sortDepth = (item.depth + item.tip.depth) / 2;
        if (item.kind === "snowCap") item.sortDepth = Math.max(item.depth, item.tip.depth) + 0.8 * item.breadth;
        if (item.kind === "settled" && item.sortDepth > 0) item.sortDepth = Math.max(item.sortDepth, item.host.sortDepth + 0.5);
        if (item.contact !== undefined) {
          const d = item.depth + (item.tip.depth - item.depth) * item.contact;
          item.sortDepth = Math.max(d, item.host.sortDepth) + 0.5;
        }
      } else if (item.kind === "silverTip") {
        item.sortDepth = Math.max(item.depth, item.host.sortDepth) + 0.5;
      }
      frameBuf.push(item);
    }

    frameBuf.sort((a, b) => a.sortDepth - b.sortDepth);
    let dirtyTransform = false;
    let additive = false;

    for (const item of frameBuf) {
      const isAdd = item.kind === "dust" || item.kind === "head" || item.kind === "spark";
      if (isAdd !== additive) {
        dctx.globalCompositeOperation = isAdd ? "lighter" : "source-over";
        additive = isAdd;
      }
      if (item.tip) {
        if (!dirtyTransform) dctx.globalAlpha = 1;
        dirtyTransform = true;
        if (item.kind === "snowCap") {
          const dx = item.tip.px - item.px;
          const dy = item.tip.py - item.py;
          const b = (item.breadth * (item.zoom + item.tip.zoom)) / 2;
          const span = Math.sign(dx || 1) * Math.hypot(dx, 1.45 * b);
          dctx.setTransform((xf.a * span) / 52, (xf.d * (dy - 0.38 * b)) / 52, 0, (xf.d * b) / 30, xf.e + xf.a * (item.px + (dx - span) / 2), xf.f + xf.d * (item.py - 0.43 * b));
          dctx.drawImage(snowCapImg, -7, -12, 64, 40);
        } else {
          const dx = item.tip.px - item.px;
          const dy = item.tip.py - item.py;
          const len = Math.sqrt(dx * dx + dy * dy);
          if (len < 0.1) continue;
          const z = (item.zoom + item.tip.zoom) * 0.5;
          const f = (item.breadth * z) / 167;
          dctx.setTransform((xf.a * dx) / 167, (xf.d * dy) / 167, xf.a * (-dy / len) * f, xf.d * (dx / len) * f, xf.e + xf.a * item.px, xf.f + xf.d * item.py);
          if (item.kind === "crystals" || item.kind === "settled") {
            const mul = item.kind === "settled" ? 0.44 + 0.56 * wideWeight : 1;
            dctx.globalAlpha = item.strength * mul * Math.min(1, (time - item.time) / 0.4);
            if (item.silvery) {
              dctx.globalCompositeOperation = "lighter";
              dctx.globalAlpha *= 0.72;
            }
            dctx.drawImage(item.image, -4, -41);
            if (item.silvery) dctx.globalCompositeOperation = "source-over";
            dctx.globalAlpha = 1;
            continue;
          }
          const sm = extra && item.smallImage;
          if (sm && len * xf.a <= sm.width && f * xf.d * 82 <= sm.height) {
            dctx.drawImage(sm, -4, -41, item.image.width, item.image.height);
          } else {
            dctx.drawImage(item.image, -4, -41);
          }
          if (item.mark && time > item.mark.time) {
            const m = Math.min(1, (time - item.mark.time) / 0.62);
            dctx.globalAlpha = item.mark.strength * m * m * (3 - 2 * m);
            if (item.mark.rime) dctx.globalAlpha *= 0.77 + 0.23 * wideWeight;
            dctx.drawImage(item.mark.image, -4, -41);
            dctx.globalAlpha = 1;
          }
        }
        continue;
      }
      if (dirtyTransform) {
        dctx.setTransform(xf);
        dirtyTransform = false;
      }
      if (item.kind === "treeImage") {
        dctx.globalAlpha = 1;
        dctx.drawImage(item.image, -item.image.width / 2, -item.top);
        continue;
      }
      if (item.kind === "trunk") {
        dctx.globalAlpha = 1;
        dctx.fillStyle = "#0c1b23";
        dctx.beginPath();
        dctx.moveTo(0, 36 * 0.93);
        dctx.lineTo(9, 910 * 0.93);
        dctx.lineTo(-9, 910 * 0.93);
        dctx.fill();
        dctx.drawImage(treeParts.base, -treeParts.base.width / 2, 1008.12 - treeParts.base.height + 3);
        continue;
      }
      if (isAdd) {
        ribbonEmitter.draw(dctx, item);
      } else {
        const sz = item.size * item.zoom;
        if (item.py + sz / 2 < topY || item.py - sz / 2 > botY || item.px + sz / 2 < leftX || item.px - sz / 2 > rightX) continue;
        dctx.globalAlpha = item.kind === "silverTip" ? Math.min(1, (time - item.time) / 0.35) * (0.58 + 0.42 * wideWeight) : item.opacity ?? 1;
        dctx.drawImage(item.image, item.px - sz / 2, item.py - sz / 2, sz, sz);
      }
    }
    if (additive) dctx.globalCompositeOperation = "source-over";
    if (dirtyTransform) dctx.setTransform(xf);
    dctx.globalAlpha = 1;
  }

  // Pre-bake still tree & village miniature tree
  const baked = (() => {
    const treeC = document.createElement("canvas");
    treeC.width = 1240;
    treeC.height = 1145;
    const tctx = treeC.getContext("2d");
    tctx.translate(treeC.width / 2, 128);
    drawCore(tctx, 9, 470, 0, 1012.12, 1, 0, 1, undefined, baseList);

    const reflC = document.createElement("canvas");
    reflC.width = treeC.width;
    reflC.height = 220;
    const rctx = reflC.getContext("2d");
    for (let y = 0; y < reflC.height; y += 2) {
      rctx.globalAlpha = 0.17 * (1 - y / reflC.height);
      rctx.drawImage(treeC, 0, 1136.12 - 2.8 * y, treeC.width, 5, 2.6 * Math.sin(1.8 * y), y, reflC.width, 2);
    }

    const groundC = document.createElement("canvas");
    groundC.width = 2300;
    groundC.height = 290;
    const gctx = groundC.getContext("2d");
    gctx.translate(groundC.width / 2, 0);
    gctx.save();
    gctx.translate(-8, 65);
    gctx.scale(1, 0.16);
    const sh = gctx.createRadialGradient(-8, -10, 5, 0, 0, 148);
    sh.addColorStop(0, "#8dabb88f");
    sh.addColorStop(0.45, "#788f9d4d");
    sh.addColorStop(1, "#526e8500");
    gctx.globalAlpha = 1;
    gctx.fillStyle = sh;
    gctx.beginPath();
    gctx.moveTo(-148, 1);
    gctx.bezierCurveTo(-129, -42, -66, -34, -38, -61);
    gctx.bezierCurveTo(12, -92, 59, -29, 112, -24);
    gctx.bezierCurveTo(165, 11, 66, 68, 14, 51);
    gctx.bezierCurveTo(-41, 64, -112, 39, -148, 1);
    gctx.fill();
    const core = gctx.createRadialGradient(0, 0, 3, 0, 0, 64);
    core.addColorStop(0, "#142029d9");
    core.addColorStop(1, "#14202900");
    gctx.fillStyle = core;
    gctx.fillRect(-64, -64, 128, 128);
    gctx.restore();
    const gRng = seededRandom(416);
    gctx.fillStyle = "#c3d8e1";
    for (let i = 0; i < 540; i++) {
      const gx = (gRng() + gRng() - 1) * 151;
      const gy = (gRng() + gRng() - 1) * 15;
      gctx.globalAlpha = 0.07 + 0.33 * gRng();
      gctx.fillRect(gx, 65 + gy, 1 + 4 * gRng(), 0.5 + gRng());
    }
    const snowDots = ["#75b8dc", "#4e85a3", "#b6d4e2"];
    for (let i = 0; i < 16000; i++) {
      const gx = (rng() - 0.5) * groundC.width;
      const gy = rng() * groundC.height;
      const u = gy / groundC.height;
      gctx.fillStyle = snowDots[i % snowDots.length];
      gctx.globalAlpha = (0.06 + 0.44 * rng()) * Math.sin(u * Math.PI);
      gctx.fillRect(gx, gy, 0.6 + u * rng() * 4.2, 0.4 + 1.35 * u);
    }
    drawTreeStar(tctx, 0);

    const villageC = document.createElement("canvas");
    villageC.width = 640;
    villageC.height = Math.round((treeC.height * villageC.width) / treeC.width);
    const vctx = villageC.getContext("2d");
    vctx.scale(villageC.width / treeC.width, villageC.height / treeC.height);
    vctx.translate(treeC.width / 2, 128);
    drawCore(vctx, 9, 470, 0, 1012.12, 1, 0, 1, undefined, stillList);
    drawTreeStar(vctx, 0);

    return { ground: groundC, reflection: reflC, tree: treeC, villageTree: villageC };
  })();

  const staticTreeList = [{ kind: "treeImage", x: 0, y: 0, z: 0, image: baked.tree, top: 128 }];
  const weather = createSnowWeather(ctx, isCoarse);
  const groundSparks = Array.from({ length: 21 }, (_, i) => {
    const x = (i - 10) * 32 + 20 * rng();
    return { x, y: (955 + 33 * Math.cos(x / 220)) * 0.93, size: 11 + 20 * rng() };
  });

  let width = 0,
    height = 0,
    dpr = 1,
    bgGrad,
    lastFrame = -1,
    lastArrival = false,
    coarseTipX = 0,
    coarseTipY = 0,
    filmCanvas = null,
    filmAspect = 0,
    filmFeathered = false;

  function renderFrame(t, firRect, projector) {
    if (!width || !height) return;
    const tick = Math.floor(30 * Math.min(firRect ? 12.2 : 9, Math.max(0, t)) + 1e-7);
    if (tick === lastFrame && !!firRect === lastArrival) return;
    lastFrame = tick;
    lastArrival = !!firRect;

    const time = tick / 30;
    const cam = treeCameraAt(Math.min(time, 9), width, height, isCoarse);
    const arr = firRect ? smoothstep(0, 2.2, time - 9) : 0;
    const sceneFade = 1 - smoothstep(0.015, 0.83, arr);

    if (firRect) {
      if (filmAspect) {
        const span = Math.max(height, width / filmAspect);
        cam.y = height / 2 + (VIDEO_E - 0.5) * span;
        cam.scale = (VIDEO_G * span) / 1008.12;
      }
      const cx = 0.5 * width;
      const cy = 0.64 * height;
      const targetScale = firRect.width / baked.tree.width;
      const targetX = firRect.left + firRect.width / 2;
      const targetBaseY = firRect.top + 1136.12 * targetScale;
      const ratio = targetScale / cam.scale;
      const zoomBlend = (1 - ratio) * (1 - arr);
      const dx = (targetX - cx - (cam.x - cx) * ratio) * (1 - arr) * (1 + 0.32 * arr);
      const dy = (targetBaseY - cy - (cam.y + 1008.12 * cam.scale - cy) * ratio) * (1 - arr);
      const inv = 1 / (1 - zoomBlend);
      cam.scale = targetScale * inv;
      cam.x = cx + (targetX - cx - dx) * inv;
      cam.y = cy + (targetBaseY - cy - dy) * inv - 1008.12 * cam.scale;
      projector?.project(zoomBlend, dx, dy, cx, cy, arr);
    }

    const prog = clamp01((isCoarse && time > 1.2 ? 1.2 + (time - 1.2) * 0.88 : time) / (isCoarse ? COARSE_SPIN_TIME : 6.22));
    const focusBoost = 94 * smoothstep(0.12, 0.36, prog) * (1 - smoothstep(endTime, endTime + 0.85, time));
    const emitterTime = time >= endTime ? 6.22 + time - endTime : startTime + prog * (6.22 - startTime);
    const rot = treeSpinAngle(emitterTime, startTime);
    const bgVis = smoothstep(0.82, 4.55, time);
    const treeVis = smoothstep(0.8, 1.07, time);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (firRect) {
      ctx.clearRect(0, 0, width, height);
    } else if (bgVis < 1) {
      ctx.fillStyle = "#010405";
      ctx.fillRect(0, 0, width, height);
    }
    if (sceneFade > 0) {
      ctx.globalAlpha = (0.48 + 0.52 * bgVis) * sceneFade;
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }
    if (arr < 1) weather.drawDistance(width, height, time, cam, bgVis, 1 - arr);

    ctx.save();
    ctx.translate(cam.x, cam.y);
    ctx.scale(cam.scale, cam.scale);

    if (sceneFade > 0 && time > endTime) {
      ctx.globalAlpha = 0.87 * cam.wideWeight * sceneFade;
      ctx.drawImage(baked.reflection, -baked.reflection.width / 2, 1008.12);
    }
    if (sceneFade > 0) {
      ctx.globalAlpha = (0.05 + 0.82 * bgVis) * sceneFade;
      ctx.drawImage(baked.ground, -1150, 943.12);
    }

    ctx.globalCompositeOperation = "lighter";
    if (treeVis > 0 && sceneFade > 0) {
      const sp = sceneFade * treeVis * (0.16 + 0.82 * (1 - smoothstep(1, 3, time)));
      for (const gs of groundSparks) {
        ctx.globalAlpha = sp * (0.65 + 0.35 * Math.sin(gs.x + 3 * time));
        const sz = gs.size;
        ctx.drawImage(smallStarHalo, gs.x - sz, gs.y - sz, 2 * sz, 2 * sz);
        ctx.globalAlpha *= 0.44;
        ctx.drawImage(smallStarHalo, gs.x - 0.6 * sz, gs.y, 1.2 * sz, 4 * sz);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    const useStatic = arr >= 0.57;
    const freezeTree = !!firRect || (time >= endTime + 1 && rot === 0 && cam.wideWeight >= 0.999);
    if (useStatic) {
      const mix = smoothstep(0.57, 0.96, arr);
      if (mix < 1) ctx.drawImage(baked.tree, -baked.tree.width / 2, -128);
      ctx.globalAlpha = mix;
      ctx.drawImage(baked.villageTree, -baked.tree.width / 2, -128, baked.tree.width, baked.tree.height);
      ctx.globalAlpha = 1;
    } else {
      drawCore(
        ctx,
        emitterTime,
        cam.focus + focusBoost,
        -cam.y / cam.scale,
        (height - cam.y) / cam.scale,
        cam.wideWeight,
        rot,
        treeVis,
        weather.amongBoughs(time, 1 - smoothstep(0, 0.57, arr)),
        freezeTree ? staticTreeList : undefined
      );
    }

    if (coarseSparkle && treeVis < 1) {
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) {
        const dt = time - 0.22 * i;
        const a = smoothstep(-0.05, 0.08, dt) * (1 - 0.43 * smoothstep(0.12, 0.56, dt));
        const x = (0.89 - 0.31 * i) * coarseTipX;
        const y = coarseTipY - 12 * i;
        const sz = Math.min(68, 0.38 * coarseTipX) * (1 - 0.09 * i);
        ctx.globalAlpha = a * (1 - treeVis);
        ctx.drawImage(coarseSparkle, x - sz / 2, y - sz / 2, sz, sz);
        ctx.globalAlpha *= 0.31;
        ctx.drawImage(coarseSparkle, x - 0.16 * sz, y, 0.32 * sz, 0.95 * sz);
      }
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1;
    if (!freezeTree) drawTreeStar(ctx, rot);
    ctx.restore();

    if (time >= endTime) {
      const fIn = smoothstep(endTime, endTime + 0.36, time);
      const fOut = smoothstep(endTime + 0.36, endTime + 2.1, time);
      const sz = Math.min(1.14 * height, 1.3 * width) * (0.09 + 0.91 * fIn) * (1 - 0.66 * fOut) * (1 - arr) + 224 * cam.scale * arr;
      ctx.save();
      ctx.translate(cam.x, cam.y);
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = fIn * (0.96 - 0.34 * fOut);
      ctx.drawImage(starHalo, -sz / 2, -sz / 2, sz, sz);
      const rayVis = fIn * (1 - fOut);
      ctx.rotate(2.19 + 0.09 * rayVis);
      const rw = Math.min(1.28 * height, 1.4 * width);
      ctx.globalAlpha = fIn * (0.46 - 0.28 * fOut) * sceneFade;
      ctx.drawImage(streakImg, 0, -rw / 8, rw, rw / 4);
      if (rayVis > 0) {
        ctx.globalAlpha = 0.63 * rayVis * sceneFade;
        ctx.rotate(-0.37);
        const rw2 = rw * (0.48 + 0.4 * fIn);
        ctx.drawImage(streakImg, 0, -(0.065 * rw2), rw2, 0.13 * rw2);
        ctx.rotate(-0.91);
        ctx.globalAlpha *= 0.69;
        ctx.drawImage(streakImg, 0, -(0.07 * rw2), 0.76 * rw2, 0.14 * rw2);
      }
      ctx.restore();
    }

    if (arr > 0) weather.drawVillagePowder(width, height, time, arr);
    weather.drawForeground(width, height, time, cam, 1 - 0.35 * arr, arr);

    if (firRect && filmCanvas) {
      const filmFade = 1 - smoothstep(0, 0.8, time - 9);
      if (filmFade > 0) {
        if (arr > 0 && !filmFeathered) {
          const { width: fw, height: fh } = filmCanvas;
          const fctx = filmCanvas.getContext("2d");
          fctx.globalCompositeOperation = "destination-in";
          for (const g of [fctx.createLinearGradient(0, 0, fw, 0), fctx.createLinearGradient(0, 0, 0, fh)]) {
            g.addColorStop(0, "transparent");
            g.addColorStop(0.12, "black");
            g.addColorStop(0.88, "black");
            g.addColorStop(1, "transparent");
            fctx.fillStyle = g;
            fctx.fillRect(0, 0, fw, fh);
          }
          filmFeathered = true;
        }
        const fh = (1008.12 * cam.scale) / VIDEO_G;
        const fw = fh * filmAspect;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = filmFade;
        ctx.drawImage(filmCanvas, cam.x - fw / 2, cam.y - fh * VIDEO_E, fw, fh);
        ctx.globalAlpha = 1;
      } else {
        filmCanvas = null;
      }
    }
  }

  return {
    resize(w, h) {
      const nextDpr = resizeHiDpi(canvas, w, h, isCoarse ? 1.5 : 2);
      if (w !== width || h !== height || nextDpr !== dpr) {
        width = w;
        height = h;
        dpr = nextDpr;
        if (coarseSparkle) {
          const cam = treeCameraAt(0, w, h, isCoarse);
          coarseTipX = Math.min(290, (0.39 * w) / cam.scale);
          coarseTipY = Math.min(1008.12, (0.89 * h - cam.y) / cam.scale);
        }
        bgGrad = ctx.createRadialGradient(0.5 * w, 0.46 * h, 0, 0.5 * w, 0.46 * h, 0.62 * Math.hypot(w, h));
        bgGrad.addColorStop(0, "#10283a");
        bgGrad.addColorStop(0.52, "#050f19");
        bgGrad.addColorStop(1, "#010508");
        lastFrame = -1;
      }
    },
    render: renderFrame,
    captureFilmFrame(video) {
      if (!video.videoWidth || !video.videoHeight || video.readyState < 2) return;
      const c = document.createElement("canvas");
      c.width = video.videoWidth;
      c.height = video.videoHeight;
      const fctx = c.getContext("2d");
      if (fctx) {
        fctx.drawImage(video, 0, 0);
        filmCanvas = c;
        filmAspect = c.width / c.height;
        filmFeathered = false;
      }
    },
    renderArrival(sec, firRect, projector) {
      renderFrame(9 + sec, firRect, projector);
      return sec >= 2.2;
    },
    winterTree: baked.villageTree,
    weather: createWeatherController(ctx, weather, baked.tree.width, starHalo, isCoarse),
  };
}

export function createVillageWeather(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const isCoarse = matchMedia("(pointer: coarse)").matches;
  return createWeatherController(ctx, createSnowWeather(ctx, isCoarse), 1240, makeStarHaloSprite(), isCoarse);
}

export function preloadIntroVideo(videoEl) {
  if (!videoEl.hasAttribute("src")) {
    videoEl.src = GIFT_CONFIG.introVideoFile;
    videoEl.load();
  }
}

export function createIntroPlayback(particleCanvas, treeCanvas, videoEl, isCoarse, onFinish) {
  const pctx = particleCanvas.getContext("2d");
  if (!pctx) return null;

  // Particle dot text engine
  const dotImg = document.createElement("canvas");
  dotImg.width = dotImg.height = 32;
  const dctx = dotImg.getContext("2d");
  dctx.fillStyle = "#fff";
  dctx.beginPath();
  dctx.arc(16, 16, 15, 0, FULL_CIRCLE);
  dctx.fill();

  class Point {
    constructor(p) {
      this.x = p.x;
      this.y = p.y;
      this.z = p.z;
      this.a = p.a;
      this.h = p.h;
    }
  }

  class Dot {
    constructor(x, y) {
      this.p = new Point({ x, y, z: isCoarse ? 2 : 4, a: 1, h: 0 });
      this.e = 0.07;
      this.s = true;
      this.t = new Point(this.p);
      this.q = [];
    }
    _moveTowards(target) {
      const dx = this.p.x - target.x;
      const dy = this.p.y - target.y;
      if (this.p.h === -1) {
        this.p.x = target.x;
        this.p.y = target.y;
        return true;
      }
      if (dx * dx + dy * dy > 1) {
        this.p.x -= dx * this.e;
        this.p.y -= dy * this.e;
      } else {
        if (!(this.p.h > 0)) return true;
        this.p.h--;
      }
      return false;
    }
    move(pt, immediate) {
      const dist = Math.hypot(this.p.x - pt.x, this.p.y - pt.y);
      if (!immediate || dist > 1) this.q.push(pt);
    }
    render() {
      if (this._moveTowards(this.t)) {
        const next = this.q.shift();
        if (next) {
          this.t.x = next.x ?? this.p.x;
          this.t.y = next.y ?? this.p.y;
          this.t.z = next.z ?? this.p.z;
          this.t.a = next.a ?? this.p.a;
          this.p.h = next.h || 0;
        } else if (!this.s) {
          this.move(new Point({ x: this.p.x + 50 * Math.random() - 25, y: this.p.y + 50 * Math.random() - 25 }));
        }
      }
      const da = this.p.a - this.t.a;
      this.p.a = Math.max(0, this.p.a - da * (this.t.a === 0 ? 0.06 : 0.05));
      const dz = this.p.z - this.t.z;
      this.p.z = Math.max(0, this.p.z - dz * (this.t.z === 0 ? 0.06 : 0.05));

      const r = this.p.z * (16 / 15);
      if (
        this.p.a >= 1 / 255 &&
        this.p.x + r >= 0 &&
        this.p.x - r <= particleCanvas.width &&
        this.p.y + r >= 0 &&
        this.p.y - r <= particleCanvas.height
      ) {
        pctx.globalAlpha = this.p.a;
        pctx.drawImage(dotImg, this.p.x - r, this.p.y - r, 2 * r, 2 * r);
      }
    }
  }

  function buildWordDots(text) {
    const c = document.createElement("canvas");
    const cctx = c.getContext("2d", { willReadFrequently: true });
    const font = "Avenir, Helvetica Neue, Helvetica, Arial, sans-serif";
    const baseSize = isCoarse || window.innerWidth < 768 ? 182 : 352;
    cctx.font = `bold ${baseSize}px ${font}`;
    const mw = cctx.measureText(text).width || 1;
    const size = Math.min(baseSize, (0.8 * particleCanvas.width * baseSize) / mw, particleCanvas.height * (/^\d+$/.test(text) ? 0.8 : 0.35));
    const gap = Math.max(1, Math.min(isCoarse ? 4 : 8, Math.floor(size / 12)));
    const cw = Math.ceil((mw * size) / baseSize / gap) + 4;
    const ch = Math.ceil((2 * size) / gap) + 4;
    c.width = cw;
    c.height = ch;
    cctx.font = `bold ${size / gap}px ${font}`;
    cctx.textAlign = "center";
    cctx.textBaseline = "middle";
    cctx.fillText(text, cw / 2, ch / 2);

    const pixels = cctx.getImageData(0, 0, cw, ch).data;
    const dots = [];
    let minX = cw,
      minY = ch,
      maxX = 0,
      maxY = 0;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        if (pixels[(y * cw + x) * 4 + 3] >= 96) {
          dots.push({ x: x * gap, y: y * gap });
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
      }
    }
    return { dots, gap, w: (minX + maxX) * gap, h: (minY + maxY) * gap };
  }

  const dots = [];
  function switchShape(shape) {
    const areaW = particleCanvas.width;
    const areaH = particleCanvas.height;
    const ox = areaW / 2 - shape.w / 2;
    const oy = areaH / 2 - shape.h / 2;
    const cfg =
      isCoarse || window.innerWidth < 768
        ? { minSize: 1, maxSize: 4, minZ: 2, maxZ: 3 }
        : { minSize: 3, maxSize: 12, minZ: 4, maxZ: 8 };

    if (shape.dots.length > dots.length) {
      const add = shape.dots.length - dots.length;
      for (let i = 0; i < add; i++) dots.push(new Dot(areaW / 2, areaH / 2));
    }

    let idx = 0;
    while (shape.dots.length > 0) {
      const pick = Math.floor(Math.random() * shape.dots.length);
      dots[idx].e = isCoarse ? 0.35 : 0.11;
      if (dots[idx].s) {
        dots[idx].move(new Point({ z: Math.random() * (cfg.maxSize - cfg.minSize) + cfg.minSize, a: Math.random(), h: 18 }));
      } else {
        dots[idx].move(new Point({ z: Math.random() * cfg.minZ + cfg.minZ, h: 30 }));
      }
      dots[idx].s = true;
      dots[idx].move(
        new Point({
          x: shape.dots[pick].x + ox,
          y: shape.dots[pick].y + oy,
          a: 1,
          z: Math.min(cfg.minZ, shape.gap / 2),
          h: 0,
        })
      );
      shape.dots[pick] = shape.dots[shape.dots.length - 1];
      shape.dots.pop();
      idx++;
    }
    for (let i = idx; i < dots.length; i++) {
      if (dots[i].s) {
        dots[i].move(new Point({ z: Math.random() * (cfg.maxSize - cfg.minSize) + cfg.minSize, a: 0.25 * Math.random() + 0.75, h: 20 }));
        dots[i].s = false;
        dots[i].e = 0.04;
        dots[i].move(new Point({ x: Math.random() * areaW, y: Math.random() * areaH, a: 1, z: Math.random() * cfg.minZ, h: 0 }));
      }
    }
  }

  function fadeOutDots() {
    const cx = particleCanvas.width / 2;
    const cy = particleCanvas.height / 2;
    for (const d of dots) {
      const a = Math.random() * FULL_CIRCLE;
      const r = Math.max(particleCanvas.width, particleCanvas.height) * (0.5 + 0.5 * Math.random());
      d.move(new Point({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, a: 0, z: 0, h: 0 }));
      d.e = 0.1;
    }
  }

  const interval = isCoarse ? 1750 : 1900;
  const cues = [80, 80 + interval, 180 + 2 * interval, 320 + 3 * interval];
  const totalMs = cues[3] + 850;

  let treeScene,
    words,
    cueIndex,
    elapsed = 0,
    lastTs,
    lastVideoTs,
    rafId,
    bakeTimer,
    running = false,
    useFallback = false;

  function ensureTreeScene() {
    if (treeScene === undefined) treeScene = createTreeScene(treeCanvas, isCoarse);
    treeScene?.resize(particleCanvas.width, particleCanvas.height);
  }

  function scheduleTreeBake() {
    if (treeScene !== undefined || bakeTimer !== undefined) return;
    bakeTimer = window.setTimeout(() => {
      bakeTimer = undefined;
      if (words) ensureTreeScene();
    }, 900);
  }

  function resize(w, h) {
    const wasPortrait = particleCanvas.height > particleCanvas.width;
    if (particleCanvas.width !== w) particleCanvas.width = w;
    if (particleCanvas.height !== h) particleCanvas.height = h;
    treeScene?.resize(w, h);
    if (wasPortrait !== h > w && cueIndex > 0 && cueIndex <= words?.length) {
      dots.length = 0;
      switchShape(buildWordDots(words[cueIndex - 1]));
    }
  }

  function prepare(w, h, withVideo = true) {
    resize(w, h);
    if (withVideo) preloadIntroVideo(videoEl);
    if (!withVideo) {
      ensureTreeScene();
      treeScene?.render(0);
      videoEl.style.opacity = "0";
    }
  }

  function switchToFallback() {
    if (useFallback) return;
    useFallback = true;
    videoEl.pause();
    videoEl.style.opacity = "0";
    ensureTreeScene();
  }

  function loop(now) {
    const dt = Math.max(0, now - lastTs);
    lastTs = now;
    const vidMs = 1000 * videoEl.currentTime;
    const stalled = !videoEl.ended && vidMs <= elapsed && now - lastVideoTs > 1500;
    if (!useFallback && (videoEl.error || stalled)) switchToFallback();
    if (useFallback || videoEl.ended) {
      elapsed += dt;
    } else if (vidMs > elapsed) {
      elapsed = vidMs;
      lastVideoTs = now;
    }
    if (useFallback) treeScene?.render(elapsed / 1000);

    const syncToVideo = !useFallback && onFinish && Number.isFinite(videoEl.duration) && videoEl.duration > 0;
    const timeline = syncToVideo ? (elapsed * totalMs) / (1000 * videoEl.duration) : elapsed;
    while (cueIndex < cues.length && timeline >= cues[cueIndex]) {
      if (cueIndex < words.length) {
        switchShape(buildWordDots(words[cueIndex]));
      } else {
        fadeOutDots();
      }
      cueIndex++;
    }
    pctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    for (const d of dots) d.render();

    if (syncToVideo ? videoEl.ended : elapsed >= totalMs) {
      pause();
      ensureTreeScene();
      if (syncToVideo) treeScene?.captureFilmFrame(videoEl);
      words = null;
      onFinish?.(treeScene);
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  function pause() {
    running = false;
    cancelAnimationFrame(rafId);
    window.clearTimeout(bakeTimer);
    bakeTimer = undefined;
    videoEl.pause();
  }

  function resume() {
    if (running || !words) return;
    running = true;
    lastTs = lastVideoTs = performance.now();
    if (!useFallback && !videoEl.ended) {
      videoEl.playbackRate = 1.25;
      videoEl.play().catch((err) => {
        if (running && err?.name !== "AbortError") switchToFallback();
      });
      scheduleTreeBake();
    }
    rafId = requestAnimationFrame(loop);
  }

  return {
    prepare,
    resize,
    start(nextWords, w, h, fallbackOnly = false) {
      pause();
      words = nextWords;
      cueIndex = elapsed = 0;
      useFallback = false;
      dots.length = 0;
      pctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
      prepare(w, h, !fallbackOnly);
      if (fallbackOnly) {
        switchToFallback();
      } else {
        if (videoEl.error) videoEl.load();
        if (videoEl.currentTime !== 0) videoEl.currentTime = 0;
        videoEl.style.opacity = "1";
      }
      resume();
    },
    skip() {
      pause();
      ensureTreeScene();
      if (!useFallback && videoEl.readyState >= 2) {
        treeScene?.captureFilmFrame(videoEl);
      }
      words = null;
      onFinish?.(treeScene);
    },
    pause,
    resume,
    dispose() {
      pause();
      words = null;
      videoEl.removeAttribute("src");
      videoEl.load();
    },
  };
}
