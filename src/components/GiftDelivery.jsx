import { memo, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import GingerbreadCookie, { cleanRecipientName } from "./GingerbreadCookie";

function Reindeer({ coat, lead }) {
  return (
    <g className={lead ? "reindeer reindeer-lead" : "reindeer"}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g className="deer-far-legs" stroke="#604759" strokeWidth="4">
          <path d="M27 61q5 12-7 20L6 83l-4 5M61 58l12 12 14-10 4 .2" />
        </g>
        <path d="M78 31q-10-6-15-14-4-7-4-13m6 15-8-2-6-5m12 2 4-7-1-4m6 21 4-10 1-9m-2 13 6-3 4-5" stroke="#d6bd97" strokeWidth="2.6" />
        <path d="M81 31q-6-9-4-17l2-8m-1 13 6-5 3-7m-7 10-4-5" stroke="#f3d7a2" strokeWidth="2" />
      </g>
      <path d="M22 46Q14 44 8 39q-4 8 6 14l10 1Z" fill="#d8c5af" />
      <path
        d="M14 57q0-12 16-15 13-2 28 0 8-4 13-13 2-7 9-8 9-.5 15 6l11 3q5 3 1 7-4 4-18 3-7 12-14 20-9 9-25 7l-21-3q-15 1-15-7Z"
        fill={coat}
        stroke="#785449"
        strokeWidth="1.2"
      />
      <path d="M74 31q-9-2-13-10 10-1 17 5Z" fill="#9d705a" stroke="#79564a" />
      <path d="M85 29q6 6 16 5l6-1q1 5-6 6l-14 1Z" fill="#eed9b7" />
      <path d="M105 29q7 0 5 4-3 4-7 1Z" fill={lead ? "#c75350" : "#473e45"} />
      <path d="M87 29q3-3 5 .2" fill="none" stroke="#483942" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="90" cy="28" r=".7" fill="#fff7e5" />
      <path d="M84 41q-7 17-18 24l.5-5-6 3 2-6-5 2 3-9q12-3 17-13Z" fill="#e7d1b2" />
      <path d="M24 59q12 6 27 2l-5 5-19-2Z" fill="#d6b99b" />
      <g fill="#a16b55" stroke="#774c42" strokeWidth="1.1" strokeLinejoin="round">
        <g className="deer-hind-leg">
          <path d="M24 53q10-1 9 6-1 8-9 13l-7 7-14-5-8 2-1-3 9-3 12 3 7-11q-3-4 2-9Z" />
          <path d="m-5 73 5-2-1 4-5 2Z" fill="#4e434b" />
        </g>
        <g className="deer-front-leg">
          <path d="M56 55q8-4 11 2l4 12 13-2 8 5-2 3-8-4-14 3q-2 0-4-3l-6-9Z" />
          <path d="m90 71 4 1-1 5-4-2Z" fill="#4e434b" />
        </g>
      </g>
      <path d="m64 42 10 9-3 4-11-10Z" fill="#9c3649" stroke="#e4bb7f" strokeWidth="1.3" />
      <circle cx="70" cy="54" r="2.5" fill="#f0cd89" stroke="#a47c54" strokeWidth=".8" />
      <path d="M26 48q6-4 14-3m5 1 4 .5" fill="none" stroke="#f4d7aa" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

function SleighDriver() {
  return (
    <g className="seated-driver" strokeLinejoin="round" strokeLinecap="round">
      <path d="M60 96q0-18 11-29l13-1q13 9 10 21l9 2-1 10-22 4Z" fill="#ad3748" stroke="#733d49" strokeWidth="1.4" />
      <path d="M65 91q12 5 24-1" fill="none" stroke="#483a46" strokeWidth="3" />
      <g className="driver-head">
        <path d="M68 48q4-11 17-9 9 1 11 10l1 5q8 0 7 5-1 4-8 4-4 11-16 10-14-1-15-14Z" fill="#f0bc9d" stroke="#bf8779" />
        <path d="M65 51q0 11 9 14l-2-5q6 4 14 1l7-3q5 0 7 5-1 13-17 17l1-5q-11 2-16-6-6-8-3-18Z" fill="#f6f0de" stroke="#c0cbd1" />
        <path d="M85 62q5-6 9-4 3 2 8 1-2 6-9 5Z" fill="#fff6e7" />
        <path d="M86 51q4-3 7-1" fill="none" stroke="#fff6e5" strokeWidth="2.4" />
        <circle cx="91" cy="54" r="1.6" fill="#493943" />
        <ellipse cx="98" cy="57" rx="4.1" ry="3.1" fill="#de9180" />
        <path d="M62 48q-4-10-10-8-4 1-7 5 1-14 17-18 19-4 29 14Z" fill="#b7384b" stroke="#8e384a" />
        <path d="M63 43q13-7 28-5 4 1 4 7-17 0-29 7-5 1-3-9Z" fill="#faf1de" stroke="#c6cdd0" />
        <circle cx="45" cy="45" r="4.5" fill="#f7f0e1" />
      </g>
      <path d="M74 72q4-3 8 2l8 8 10-5 3 6-15 6q-4 1-7-3l-9-8Z" fill="#c44951" stroke="#943c49" />
      <path d="m95 78 5-3 4 8-5 3Z" fill="#fff2da" />
      <path d="M99 77q3-5 6-3l2 4q0 4-5 5Z" fill="#3e5966" />
    </g>
  );
}

function SleighSvg() {
  const uid = useId();
  const url = (k) => `url(#${uid}${k})`;
  return (
    <svg viewBox="0 0 360 155" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}wood`} x2=".85" y2="1">
          <stop stopColor="#df7470" />
          <stop offset=".46" stopColor="#ad394b" />
          <stop offset="1" stopColor="#653348" />
        </linearGradient>
        <linearGradient id={`${uid}deer`} x2=".34" y2="1">
          <stop stopColor="#ebc394" />
          <stop offset=".45" stopColor="#bd8967" />
          <stop offset="1" stopColor="#8e6153" />
        </linearGradient>
        <linearGradient id={`${uid}brass`} x2=".6" y2="1">
          <stop stopColor="#ffefbe" />
          <stop offset=".5" stopColor="#ddb377" />
          <stop offset="1" stopColor="#b38960" />
        </linearGradient>
      </defs>
      <g transform="translate(360 0) scale(-1 1)" strokeLinejoin="round">
        <g fill="none" strokeLinecap="round">
          <path d="M103 80Q155 88 210 76T307 53" stroke="#925e48" strokeWidth="2.6" />
          <path d="M103 80Q155 84 210 76T307 53" stroke="#f2ca82" strokeWidth="1.4" />
        </g>
        <g className="runner-sparks" fill="#c3ecff">
          <path d="m9 123 .8 3 3 .9-3 .6-.8 3-.7-3-3-.6 3-.9Zm11 13 .5 1.8 2 .6-2 .5-.5 2-.6-2-1.8-.5 1.8-.6Z" />
          <circle cx="19" cy="121" r="1.2" />
          <circle cx="3" cy="134" r=".9" />
          <circle cx="33" cy="139" r="1.1" />
        </g>
        <path d="M29 92q-6-18 4-24l8-8-2-7 9 3 6-3-3 9q18 9 14 30Z" fill="#23736f" stroke="#24535d" strokeWidth="1.4" />
        <path d="m38 63 14-1" stroke="#e2bb78" strokeWidth="2.2" />
        <SleighDriver />
        <g transform="translate(48 88) scale(-1 1)">
          <image className="cargo-parcel" href="/assets/images/sleigh-cargo.webp" x="-17" y="-17" width="34" height="34" />
        </g>
        <g fill="none" stroke={url("brass")} strokeWidth="3.6" strokeLinecap="round">
          <path d="M54 115q-2 9-9 11m50-13q0 10-8 14" />
          <path d="M24 124q24 10 66 3 28-4 42-18 8-8 1-11-5-1-6 5" />
        </g>
        <path
          d="M24 74Q34 74 41 88q7 12 30 11l27-5q16-2 21-17 5-11 13-8 8 4 3 10-4 4-7 0 2 11-6 21-12 15-44 20-30 5-44-11-8-8-9-22-1-6-5-8Z"
          fill={url("wood")}
          stroke="#794456"
          strokeWidth="1.5"
        />
        <path d="M22 76q11 0 18 14 9 17 36 11l25-5q14-4 20-19 4-10 11-7 6 3 2 7" fill="none" stroke={url("brass")} strokeWidth="3.3" strokeLinecap="round" />
        <path d="M37 97q8 19 38 15 20-2 31-9m-33 6q-6-7-13-5 8-1 9 4m6 1q4-6 12-8" fill="none" stroke="#f0c691" strokeWidth="1.3" strokeLinecap="round" />
        <path d="m80 102 1.1 3.5 3.4 1-3.4 1-1.1 3.5-.9-3.5-3.3-1 3.3-1Z" fill="#f7dfaa" />
        <g transform="translate(192 76) scale(.91) translate(-50 -54)">
          <Reindeer coat={url("deer")} />
        </g>
        <g transform="translate(288 53) scale(.97) translate(-50 -54)">
          <Reindeer coat={url("deer")} lead />
        </g>
      </g>
    </svg>
  );
}

// 3D Gift Parcel projection helpers
const BOX_CORNERS = [
  [14, 53],
  [90, 58],
  [115, 45],
  [39, 40],
];
const UNIT_QUAD = [
  [-0.5, -0.5],
  [0.5, -0.5],
  [0.5, 0.5],
  [-0.5, 0.5],
];

function quadTransform([x0, y0], [x1, y1], [dx0, dy0], [dx1, dy1], sy = 1) {
  const a = (dx1 - dx0) / (x1 - x0);
  const b = (dy1 - dy0 - sy * (y1 - y0)) / (x1 - x0);
  return `matrix(${a} ${b} 0 ${sy} ${dx0 - a * x0} ${dy0 - sy * y0 - b * x0})`;
}

const SIDE_MATRIX = quadTransform(BOX_CORNERS[0], BOX_CORNERS[1], BOX_CORNERS[1], BOX_CORNERS[2]);

function roundedQuad(pts, r) {
  const inset = (a, b) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.min(0.45, r / (Math.hypot(dx, dy) || 1));
    return [a[0] + dx * t, a[1] + dy * t];
  };
  return (
    pts
      .map((pt, i) => {
        const p0 = inset(pt, pts[(i + 3) % 4]);
        const p1 = inset(pt, pts[(i + 1) % 4]);
        return `${i ? "L" : "M"}${p0}Q${pt} ${p1}`;
      })
      .join("") + "Z"
  );
}

function surfaceMatrix([p0, p1, , p3]) {
  return `matrix(${(p1[0] - p0[0]) / 100} ${(p1[1] - p0[1]) / 100} ${(p3[0] - p0[0]) / 100} ${(p3[1] - p0[1]) / 100} ${p0[0]} ${p0[1]})`;
}

function projectParcel(angleDeg = 0, pitchDeg = 0) {
  const rad = Math.PI / 180;
  const ca = Math.cos(angleDeg * rad);
  const sa = Math.sin(angleDeg * rad);
  const cb = Math.cos((angleDeg - 11) * rad);
  const sb = Math.sin((angleDeg - 11) * rad);
  const cp = Math.cos(pitchDeg * rad);
  const sp = Math.sin(pitchDeg * rad);
  const tilt = cp - 0.175 * sp;
  const yAt = (h) => 63 + (h - 16) * tilt;

  function ring(h, scale = 1) {
    return UNIT_QUAD.map(([ux, uy]) => {
      const rx = (ux * cb + uy * sb) * scale;
      const ry = (uy * cb - ux * sb) * scale;
      return [64.5 + 1.02 * (76 * rx + 25 * ry), yAt(h) + (5 * rx - 13 * ry) * cp + (25 * rx - 76 * ry) * sp];
    });
  }

  const top = ring(0);
  const lidTop = ring(-7, 1.075);
  const lidBot = ring(7, 1.075);
  const bot = ring(66);
  const step = tilt >= 0 ? 1 : -1;
  const frontCorner = top.findIndex(([x], i) => top[(i + step + 4) % 4][0] > x && top[(i - step + 4) % 4][0] >= x);
  const cornerAt = (k) => (frontCorner + k * step + 4) % 4;

  const visTop = BOX_CORNERS.map((_, k) => top[cornerAt(k)]);
  const walls = visTop.map((p, k) =>
    quadTransform(BOX_CORNERS[k], BOX_CORNERS[(k + 1) % 4], p, visTop[(k + 1) % 4], (66 * tilt) / 60.5)
  );
  const lidT = BOX_CORNERS.map((_, k) => lidTop[cornerAt(k)]);
  const lidB = BOX_CORNERS.map((_, k) => lidBot[cornerAt(k)]);
  const shade = [0, 1].map((k) => 0.42 * (1 - (visTop[k + 1][0] - visTop[k][0]) / (1.02 * Math.hypot(76, 25))));
  const bowY = yAt(-8);

  return {
    walls,
    shade,
    fromAbove: 1113 * cp + 6401 * sp >= 0,
    frontWallIndex: [0, 1].find((k) => cornerAt(step === 1 ? k : k + 1) === 0),
    floor: bot.map((p) => p.join(",")).join(" "),
    lidSurface: surfaceMatrix(lidTop),
    baseSurface: surfaceMatrix(bot),
    lidUnder: roundedQuad(lidBot, 2.6),
    baseOutline: roundedQuad(bot, 3),
    lidTop: roundedQuad(lidT, 2.6),
    lidFaces: [0, 1].map((k) => ({ d: roundedQuad([lidT[k], lidT[k + 1], lidB[k + 1], lidB[k]], 1.6) })),
    rim: lidB.slice(0, 3).map(([x, y]) => [x, y - 1.4 * tilt].join(",")).join(" "),
    ribbons: [ca, sa].map((u, i) => {
      const v = i === 0 ? sa : -ca;
      const b = v * (0.14 * cp + sp);
      const c = -(0.55 * v);
      const d = cp + (0.55 * u - 0.175) * sp;
      return {
        transform: `matrix(${u} ${b} ${c} ${d} ${63 - 63 * u - 41 * c} ${bowY - 63 * b - 41 * d})`,
        opacity: Math.min(1, Math.max(0, (Math.hypot(u, v * sp) - 0.09) / 0.36)),
      };
    }),
  };
}

const WALL_FRONT = "M14 53 90 58v59q0 2.4-3.3 2.1l-68-5q-4.7-.4-4.7-5.4Z";
const WALL_SIDE = "M90 58 115 45v57.7q0 3.6-3.4 5.4l-18.7 10q-1.4.8-3 .9Z";
const COMET_SEGMENTS = [
  { length: 26, color: "#98e6ff", width: 0.7, opacity: 0.48 },
  { length: 15, color: "#b7f5ff", width: 1.1, opacity: 0.75 },
  { length: 6, color: "#fff3c9", width: 1.5, opacity: 1 },
  { length: 0.1, color: "#fff9d8", width: 3, opacity: 1 },
];

function MiniSantaSvg(props) {
  const uid = useId();
  const url = (k) => `url(#${uid}${k})`;
  return (
    <svg {...props} viewBox="0 0 120 145" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}coat`} x2=".95" y2=".7">
          <stop stopColor="#f48376" />
          <stop offset=".31" stopColor="#c44550" />
          <stop offset=".70" stopColor="#972e43" />
          <stop offset="1" stopColor="#642941" />
        </linearGradient>
        <linearGradient id={`${uid}fur`} x2=".54" y2="1">
          <stop stopColor="#fff7e7" />
          <stop offset=".54" stopColor="#f0e9da" />
          <stop offset="1" stopColor="#b9c6d4" />
        </linearGradient>
        <radialGradient id={`${uid}skin`} cx=".4" cy=".36" r=".8">
          <stop stopColor="#ffe1b8" />
          <stop offset=".74" stopColor="#e9a687" />
          <stop offset="1" stopColor="#cb7a70" />
        </radialGradient>
      </defs>
      <path d="M43 116 61 117 58 136Q51 142 30 137Q28 131 38 129Z" fill="#27394a" />
      <path d="M70 116 83 113 87 128Q100 129 101 135Q92 142 72 137Z" fill="#27394a" />
      <path d="M33 109Q31 86 45 67Q58 60 73 66Q90 76 91 115Q66 129 30 117Z" fill={url("coat")} />
      <path d="M33 92Q62 101 89 90l1 8q-26 12-57 2Z" fill="#3d3441" />
      <path d="M30 111Q61 123 91 109l2 9q-28 14-65 2Z" fill={url("fur")} />
      <path d="M34 43Q28 53 37 68q5 11 16 13l-1 5q19-2 27-15 8-7 5-23Z" fill={url("fur")} />
      <path d="M38 42q7-16 27-15 16 2 17 16 2 20-20 23-23 0-24-24Z" fill={url("skin")} />
      <path d="M33 40Q29 24 20 27q-5 2-9 9Q9 16 26 12q22-12 39-1 11 6 16 21Z" fill={url("coat")} />
      <path d="M31 36q23-12 49-9 6 3 5 11-25-3-50 10-6-2-4-12Z" fill={url("fur")} />
      <circle cx="13" cy="35" r="6.5" fill={url("fur")} />
    </svg>
  );
}

const ParcelDefs = memo(function ParcelDefs({ id }) {
  const url = (k) => `url(#${id}${k})`;
  return (
    <defs>
      <linearGradient id={`${id}glass`} x2=".18" y2="1">
        <stop stopColor="#c8d7ff" />
        <stop offset=".17" stopColor="#627fd9" />
        <stop offset=".62" stopColor="#3457b2" />
        <stop offset=".88" stopColor="#647bca" />
        <stop offset="1" stopColor="#e6daed" />
      </linearGradient>
      <linearGradient id={`${id}lid`} x2=".76" y2=".95">
        <stop stopColor="#fff2ea" />
        <stop offset=".22" stopColor="#afc0fc" />
        <stop offset=".57" stopColor="#556eca" />
        <stop offset=".84" stopColor="#b2c9ff" />
        <stop offset="1" stopColor="#fff0d9" />
      </linearGradient>
      <linearGradient id={`${id}ribbon`}>
        <stop stopColor="#f9f1fc" />
        <stop offset=".12" stopColor="#d9dfff" />
        <stop offset=".48" stopColor="#91aff7" />
        <stop offset=".84" stopColor="#acbdff" />
        <stop offset="1" stopColor="#f8efff" />
      </linearGradient>
      <linearGradient id={`${id}satin`} x1=".12" y1=".1" x2=".78" y2=".94">
        <stop stopColor="#d5e3ff" />
        <stop offset=".22" stopColor="#f5f4ff" />
        <stop offset=".48" stopColor="#b0c7f9" />
        <stop offset=".78" stopColor="#829ddd" />
        <stop offset="1" stopColor="#dce7ff" />
      </linearGradient>
      <linearGradient id={`${id}satinFold`} x2=".35" y2="1">
        <stop stopColor="#536eae" />
        <stop offset=".62" stopColor="#809ad8" />
        <stop offset="1" stopColor="#cbdcff" />
      </linearGradient>
      <clipPath id={`${id}front`}>
        <path d={WALL_FRONT} />
      </clipPath>
      <clipPath id={`${id}side`}>
        <path d={WALL_SIDE} />
      </clipPath>
      <path id={`${id}comet`} pathLength="100" d="M13 87C2 89-2 100 13 101c20 2 49-13 73-24 21-9 43-16 40-24-1.2-3.3-6.8-3.6-11-3.1" />
      <radialGradient id={`${id}iceMist`}>
        <stop stopColor="#edfaff" stopOpacity=".85" />
        <stop offset=".48" stopColor="#c7e5ff" stopOpacity=".44" />
        <stop offset="1" stopColor="#c7e5ff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}snowbank`} x1="0" x2=".13" y2="1">
        <stop stopColor="#f0f8ff" />
        <stop offset=".33" stopColor="#c4dbf5" />
        <stop offset="1" stopColor="#859ed2" />
      </linearGradient>
      <g id={`${id}cloud`} fill={url("iceMist")}>
        <ellipse cx="0" cy="0" rx="19" ry="4.2" />
        <ellipse cx="-5" cy="-1.8" rx="11.5" ry="4" />
        <ellipse cx="8" cy="-.6" rx="10" ry="3.2" />
      </g>
      <g id={`${id}wrap`}>
        <rect width="76" height="62" fill="#324c8b" />
        <use href={`#${id}cloud`} transform="translate(17 22) rotate(-9) scale(1.24 .92)" opacity=".77" />
        <use href={`#${id}cloud`} transform="translate(61 15) rotate(-9) scale(.81 .72)" opacity=".48" />
        <use href={`#${id}cloud`} transform="translate(63 39) rotate(-7) scale(1.6 1.3)" opacity=".68" />
        <g fill="#e2f2ff">
          {[
            [6, 33, 0.37],
            [12, 16, 0.42],
            [22, 35, 0.46],
            [27, 12, 0.34],
            [33, 27, 0.55],
            [44, 18, 0.38],
            [52, 29, 0.45],
            [59, 22, 0.33],
            [69, 33, 0.55],
            [73, 14, 0.36],
          ].map(([cx, cy, r]) => (
            <circle key={cx} cx={cx} cy={cy} r={r} />
          ))}
        </g>
        <path d="M0 47C13 47 20 38 32 40S55 53 76 47V62H0Z" fill={url("snowbank")} opacity=".78" />
        <path d="M0 52C14 54 27 51 38 49S62 50 76 52V62H0Z" fill={url("snowbank")} />
        <path d="M.7 4v52q0 3.5 3 3.5h68q3 0 3-3.5V4" fill="none" stroke="#edf0ff" strokeWidth=".85" />
      </g>
      <g id={`${id}miniSanta`}>
        <ellipse cx="39" cy="50" rx="6.6" ry=".95" fill="#5474a3" opacity=".34" />
        <MiniSantaSvg x="28" y="26" width="22" height="25" />
      </g>
      <g id={`${id}bowLoop`}>
        <path d="M63 41C57 39 48 28 42 30c-3 1-4 4-3 7 2 5 12 6 24 4Z" fill={url("satinFold")} />
        <path d="M63 41C55 37 49 30 43 31c-4 .5-5 4-4 7-7-3-7-12-1-15 9-5 18 5 25 18Z" fill={url("satin")} />
        <path d="M35 29c2-6 8-7 13-4" fill="none" stroke="#edf3ff" strokeOpacity=".8" strokeWidth=".65" strokeLinecap="round" />
      </g>
      <g id={`${id}ribbons`}>
        <path d="M63 40c-8 0-13 4-16 9-2 3-4 6-7 7 4 .7 6-1.5 8-1 1 .2 2 1 2.8 2.1C54 50 58 46 64 44Z" fill={url("satin")} />
        <path d="M63 40c8-1 14 4 18 9 2.5 3.5 4 5 6 6-3.7 1-6-1.5-8-1-1.1.3-2 1.2-2.6 2.2C73 50 69 46 62 44Z" fill={url("satin")} />
        <use href={`#${id}bowLoop`} />
        <use href={`#${id}bowLoop`} transform="translate(126 0) scale(-1 1)" />
        <rect x="59.8" y="37.7" width="6.4" height="7.8" rx="2.2" transform="rotate(12 63 41)" fill={url("satin")} />
      </g>
    </defs>
  );
});

function ParcelFront({ unfolding = false, angle = 0, pitch = 0, ...rest }) {
  const p = projectParcel(angle, pitch);
  const uid = useId();
  const url = (k) => `url(#${uid}${k})`;

  const walls = (
    <g key="walls">
      {[
        ["front", WALL_FRONT],
        ["side", WALL_SIDE],
      ].map(([name, pathD], idx) => (
        <g key={name} transform={p.walls[idx]}>
          <g className={`parcel-${name}-wall`}>
            <g clipPath={url(name)}>
              <path d={pathD} fill={url("glass")} />
              <g transform={idx === 1 ? SIDE_MATRIX : undefined}>
                <g transform="matrix(1 .06579 0 1 14 53)">
                  <use href={`#${uid}wrap`} />
                  {p.frontWallIndex === idx && <use href={`#${uid}miniSanta`} />}
                </g>
              </g>
              <path d={pathD} fill="#273e86" opacity={0.6 * p.shade[idx]} />
            </g>
            {unfolding && <path className="parcel-lining" d={pathD} fill={idx === 0 ? "#c6e9fa" : "#9fbfe0"} stroke="#92b5d4" strokeWidth=".7" />}
          </g>
        </g>
      ))}
    </g>
  );

  const bow = (
    <g className="parcel-bow">
      <use href={`#${uid}ribbons`} {...p.ribbons[1]} />
      <use href={`#${uid}ribbons`} {...p.ribbons[0]} />
    </g>
  );

  const lid = (
    <g key="lid" className="parcel-lid">
      {!p.fromAbove && bow}
      {p.lidFaces.map(({ d }, idx) => (
        <g key={idx}>
          <path d={d} fill={url("glass")} />
          <path d={d} fill="#243579" opacity={p.shade[idx]} />
        </g>
      ))}
      {p.fromAbove ? (
        <>
          <path d={p.lidTop} fill={url("lid")} stroke="#ccefff" strokeWidth=".8" />
          <g transform={p.lidSurface}>
            <rect x="4" y="4" width="92" height="92" rx="3" fill="none" stroke="#e1f6ff" opacity=".65" />
            <use href={`#${uid}cloud`} transform="translate(27 25) rotate(-18) scale(1.17 1.2)" opacity=".75" />
            <use href={`#${uid}cloud`} transform="translate(71 76) rotate(-18) scale(1.25 1.15)" opacity=".8" />
            <path d="M43 0h14v100H43zM0 43h100v14H0z" fill={url("ribbon")} />
          </g>
        </>
      ) : (
        <path d={p.lidUnder} fill="#728dbe" stroke="#bfdbf6" strokeWidth=".7" />
      )}
      <polyline points={p.rim} fill="none" stroke="#f9e9ed" strokeWidth="1" />
      {p.fromAbove && bow}
    </g>
  );

  return (
    <svg {...rest} viewBox="0 0 128 128" aria-hidden="true" focusable="false" strokeLinejoin="round">
      <ParcelDefs id={uid} />
      {p.fromAbove ? [walls, lid] : [lid, walls]}
      {!p.fromAbove && (
        <g className="parcel-base">
          <path d={p.baseOutline} fill={url("glass")} stroke="#b5dcff" strokeWidth=".85" />
          <g transform={p.baseSurface}>
            <rect x="3.5" y="3.5" width="93" height="93" rx="4" fill="none" stroke="#a7ceee" strokeWidth=".8" />
            <path d="m4 4 46 46 46-46M4 96l46-46 46 46" fill="none" stroke="#91b4df" opacity=".55" />
            <image href="/assets/images/wax-seal.svg" x="40" y="40" width="20" height="20" />
          </g>
        </g>
      )}
      <g className="parcel-comet" fill="none" strokeLinecap="round" aria-hidden="true">
        {COMET_SEGMENTS.map(({ length, color, width, opacity }) => (
          <use
            key={length}
            href={`#${uid}comet`}
            strokeDasharray={`${length} 160`}
            style={{ "--tail-start": `${length}px`, "--tail-end": `${length - 130}px` }}
            stroke={color}
            strokeWidth={width}
            opacity={opacity}
          />
        ))}
      </g>
    </svg>
  );
}

function ParcelBehind({ angle = 0, pitch = 0 }) {
  const p = projectParcel(angle, pitch);
  const uid = useId();
  return (
    <svg viewBox="0 0 128 128" aria-hidden="true" focusable="false" strokeLinejoin="round">
      <defs>
        <radialGradient id={`${uid}lining`} cx=".5" cy=".88" r=".95">
          <stop stopColor="#fff2cd" />
          <stop offset=".47" stopColor="#c6eaff" />
          <stop offset="1" stopColor="#759dd9" />
        </radialGradient>
        <linearGradient id={`${uid}risingLight`} x1=".45" y1="1" x2=".55" y2="0">
          <stop stopColor="#fff0c4" />
          <stop offset=".34" stopColor="#b2ffed" stopOpacity=".85" />
          <stop offset=".73" stopColor="#a1c9ff" stopOpacity=".45" />
          <stop offset="1" stopColor="#b5aaff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={p.floor} fill="#f5edd2" stroke="#a7c2d8" />
      <g transform={p.walls[2]}>
        <g className="parcel-back-wall">
          <path d="m39 39 76 6v61l-76-6Z" fill={`url(#${uid}lining)`} stroke="#8cadd2" strokeWidth=".75" />
          <path d="m39.5 39.8 75 5.8" fill="none" stroke="#d6edff" strokeWidth="1.4" />
        </g>
      </g>
      <g transform={p.walls[3]}>
        <g className="parcel-left-wall">
          <path d="m14 53 25-14v61l-25 13Z" fill="#a0c3e2" stroke="#87abc9" strokeWidth=".75" />
        </g>
      </g>
      <g className="parcel-rising-light" fill={`url(#${uid}risingLight)`}>
        <path d="M45 96C44 70 31 53 40 32c6-14 12-20 6-42 21 24 4 40 8 59 3 15 13 25 12 48Z" />
        <path d="M60 99c-1-22 6-28 16-41 15-19 2-34 19-59-8 24 8 38-2 57-9 18-19 27-19 44Z" />
      </g>
    </svg>
  );
}

function InteractiveParcel({ buttonRef, ready, open, onLanded, onOpen }) {
  const poseRef = useRef({ angle: 0, pitch: 0 });
  const [pose, setPose] = useState(poseRef.current);
  const dragRef = useRef(null);
  const movedRef = useRef(false);
  const rafRef = useRef(0);

  function setTargetPose(ang, pit) {
    poseRef.current = { angle: ang % 360, pitch: pit % 360 };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        setPose(poseRef.current);
      });
    }
  }

  function handleMove(e) {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!movedRef.current && Math.hypot(dx, dy) < 7) return;
    movedRef.current = true;
    setTargetPose(d.angle - (360 * dx) / d.fullTurn, d.pitch + (360 * dy) / d.fullTurn);
  }

  function endDrag(e) {
    if (dragRef.current?.id === e.pointerId) {
      dragRef.current = null;
      movedRef.current = true;
    }
  }

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return (
    <div
      className={"parcel-turn-area" + (ready && !open ? " active" : "")}
      onPointerDown={(e) => {
        if (!ready || open || !e.isPrimary || e.button !== 0) return;
        const area = e.currentTarget;
        const btn = buttonRef.current;
        const span = Math.min(btn.offsetWidth, 0.42 * area.clientWidth);
        movedRef.current = false;
        dragRef.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          ...poseRef.current,
          fullTurn: e.pointerType === "touch" ? 1.5 * span : span,
        };
        (btn.contains(e.target) ? btn : area).setPointerCapture(e.pointerId);
      }}
      onPointerMove={handleMove}
      onPointerUp={(e) => {
        if (dragRef.current?.id === e.pointerId) {
          handleMove(e);
          dragRef.current = null;
        }
      }}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
    >
      <button
        ref={buttonRef}
        type="button"
        className={"gift-falling-container" + (ready ? " ready" : "") + (open ? " opening" : "")}
        aria-label="Mở hộp quà"
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
        disabled={!ready || open}
        onKeyDown={(e) => {
          const { angle, pitch } = poseRef.current;
          switch (e.key) {
            case "ArrowLeft":
              setTargetPose(angle + 15, pitch);
              break;
            case "ArrowRight":
              setTargetPose(angle - 15, pitch);
              break;
            case "ArrowUp":
              setTargetPose(angle, pitch - 15);
              break;
            case "ArrowDown":
              setTargetPose(angle, pitch + 15);
              break;
            default:
              return;
          }
          e.preventDefault();
        }}
        onClick={(e) => {
          if (!ready || open || (e.detail !== 0 && movedRef.current)) return;
          const svg = e.currentTarget.firstElementChild;
          const anim = svg.querySelector(".parcel-comet use")?.getAnimations()[0];
          onOpen({
            ...poseRef.current,
            transform: getComputedStyle(svg).transform,
            lightDelay: `${-(anim?.currentTime ?? 0)}ms`,
          });
        }}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && e.animationName === "parcel-drop") onLanded();
        }}
      >
        {!open && <ParcelFront className="delivered-parcel" {...pose} />}
      </button>
    </div>
  );
}

function EnvelopeArt() {
  return (
    <span className="envelope-art" aria-hidden="true">
      <svg className="envelope-back" viewBox="0 0 158 128" strokeLinejoin="round">
        <g transform="rotate(6 88 52)" fill="none" strokeLinecap="round">
          <path d="M100 73q18-25 31-65" stroke="#665b39" strokeWidth="2.8" />
          <g stroke="#45725b" strokeWidth="2.4">
            <path d="m110 55-3-19m6 14 12-8m-9 1-3-19m6 13 14-10m-10 5-1-15m4 8 11-10m-9 5 1-12" />
            <path d="m106 61-3-13m8 5 14-5m-7-8-3-12m9 1 11-8" stroke="#739178" />
          </g>
          <g fill="#af4045" stroke="#833238" strokeWidth=".8">
            <circle cx="107" cy="46" r="3.4" />
            <circle cx="101" cy="42" r="3.2" />
            <circle cx="102" cy="49" r="3" />
          </g>
        </g>
        <rect x="8" y="45" width="140" height="76" rx="4" fill="#d4b28c" stroke="#a38564" strokeWidth="1.5" />
        <rect x="8" y="42" width="140" height="76" rx="4" fill="#c9a57e" stroke="#ac8d67" />
        <path className="envelope-flap-inner" d="M9 44h138L83 92q-5 4-10 0Z" fill="#e3c6a0" stroke="#ad8965" />
      </svg>
      <svg className="envelope-front" viewBox="0 0 158 128" strokeLinejoin="round">
        <path d="M8 45q0-2 2-2l63 47q5 4 10 0l63-47q2 0 2 3v68q0 4-4 4H12q-4 0-4-4Z" fill="#fbefd5" stroke="#ac8d67" />
        <path d="m11 116 52-41m82 40-52-40" fill="none" stroke="#d2b794" strokeWidth="1.5" />
        <g className="envelope-flap-face">
          <path d="M9 44q1-2 4-2h130q3 0 4 2L83 92q-5 4-10 0Z" fill="#f8e5c4" stroke="#b69672" strokeWidth="1.6" />
          <path d="m15 46 59 42q4 3 8 0l58-42" fill="none" stroke="#fff7e7" strokeWidth="1.5" />
          <ellipse cx="79" cy="86" rx="15.5" ry="15.9" fill="#bd996b" />
          <image href="/assets/images/wax-seal.svg" x="62" y="68" width="34" height="34" />
        </g>
      </svg>
    </span>
  );
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawCoverImage(ctx, img, dx, dy, dw, dh) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

async function svgLayersToPngBlob(svgNode, faceSrc, portrait) {
  const hasFacePhoto = Boolean(faceSrc && faceSrc.trim());
  const isJpegFace = hasFacePhoto && (faceSrc.startsWith("data:image/jpeg;") || /\.(jpe?g)(\?|$)/i.test(faceSrc));
  const headPhotoMode = portrait?.photoMode === "head" && hasFacePhoto;

  // If using custom photo, composite in 2 vector SVG passes + direct canvas image draw
  // (avoids iOS WebKit bug where nested <image> inside SVG-as-img is not decoded before canvas drawImage)
  if (hasFacePhoto) {
    const backClone = svgNode.cloneNode(true);
    backClone.setAttribute("width", "896");
    backClone.setAttribute("height", "1000");
    backClone.querySelector('[data-layer="face"]')?.remove();
    backClone.querySelector('[data-layer="accessories"]')?.remove();

    const frontClone = svgNode.cloneNode(true);
    frontClone.setAttribute("width", "896");
    frontClone.setAttribute("height", "1000");
    frontClone.querySelector('[data-layer="dough"]')?.remove();
    frontClone.querySelector('[data-layer="face"]')?.remove();

    const ser = new XMLSerializer();
    const backUrl = URL.createObjectURL(new Blob([ser.serializeToString(backClone)], { type: "image/svg+xml;charset=utf-8" }));
    const frontUrl = URL.createObjectURL(new Blob([ser.serializeToString(frontClone)], { type: "image/svg+xml;charset=utf-8" }));

    try {
      const [backImg, faceImg, frontImg] = await Promise.all([
        loadImage(backUrl),
        loadImage(faceSrc),
        loadImage(frontUrl),
      ]);

      const c = document.createElement("canvas");
      c.width = 896;
      c.height = 1000;
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      ctx.drawImage(backImg, 0, 0, c.width, c.height);

      // Map SVG viewBox="-13 -32 252 281.25" into 896x1000 canvas
      const s = 896 / 252;
      ctx.save();
      ctx.scale(s, s);
      ctx.translate(13, 32);

      if (isJpegFace && !headPhotoMode) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(111, 67, 63, 52.5, 0, 0, Math.PI * 2);
        ctx.clip();
        drawCoverImage(ctx, faceImg, 48, 14.5, 126, 105);
        ctx.restore();

        ctx.beginPath();
        ctx.ellipse(111, 67, 63, 52.5, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffebc4";
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else {
        const box = headPhotoMode ? [33, -4, 156, 130] : [43, 10.333, 136, 113.333];
        drawCoverImage(ctx, faceImg, ...box);
      }
      ctx.restore();

      ctx.drawImage(frontImg, 0, 0, c.width, c.height);

      return await new Promise((resolve, reject) =>
        c.toBlob((b) => (b ? resolve(b) : reject(Error("PNG unavailable"))), "image/png")
      );
    } finally {
      URL.revokeObjectURL(backUrl);
      URL.revokeObjectURL(frontUrl);
    }
  }

  const clone = svgNode.cloneNode(true);
  clone.setAttribute("width", "896");
  clone.setAttribute("height", "1000");
  const svgUrl = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" })
  );
  try {
    const img = await loadImage(svgUrl);
    const c = document.createElement("canvas");
    c.width = 896;
    c.height = 1000;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((resolve, reject) =>
      c.toBlob((b) => (b ? resolve(b) : reject(Error("PNG unavailable"))), "image/png")
    );
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

function CookieStickerModalView({ name, portrait, face }) {
  const svgRef = useRef(null);
  const titleRef = useRef(null);
  const [download, setDownload] = useState(null);

  useEffect(() => {
    let active = true;
    let pngUrl;

    svgLayersToPngBlob(svgRef.current, face, portrait)
      .then((blob) => {
        if (active) setDownload({ url: (pngUrl = URL.createObjectURL(blob)), type: "png" });
      })
      .catch(() => {
        // Keep live SVG visible if PNG export fails
      });

    return () => {
      active = false;
      if (pngUrl) URL.revokeObjectURL(pngUrl);
    };
  }, [name, portrait, face]);

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  const clean = cleanRecipientName(name);
  const heading = clean ? `Bánh gừng ${clean}` : "Bánh gừng";
  const fileBase = clean ? `banh-gung-${clean.replace(/[^\p{L}\p{N}-]+/gu, "-")}` : "banh-gung";

  return (
    <section className="cookie-sticker">
      <h2 id="cookie-title" tabIndex={-1} ref={titleRef}>
        {heading}
      </h2>
      <div className="sticker-art">
        <GingerbreadCookie portrait={portrait} face={face} name={name} svgRef={svgRef} />
        {download && <img src={download.url} alt={`Sticker ${heading}`} />}
      </div>
      {download ? (
        <a className="sticker-download" href={download.url} download={`${fileBase}.${download.type}`}>
          <span aria-hidden="true">↓</span>
          {` Lưu sticker ${download.type.toUpperCase()}`}
        </a>
      ) : (
        <p role="status">Đang làm sticker…</p>
      )}
    </section>
  );
}

function FrostPaperShape() {
  const uid = useId();
  const d =
    "M28 13 Q48 7 67 12 T111 11 T157 12 T205 10 T256 12 T306 10 T355 12 Q382 6 389 27 Q395 44 390 72 T391 133 T390 199 T392 265 T391 335 T389 408 T390 468 Q393 491 367 489 Q342 484 319 490 T266 489 T215 491 T164 488 T114 490 T65 489 T27 489 Q7 490 10 466 Q14 437 10 409 T11 346 T9 281 T11 215 T10 148 T11 88 T10 42 Q8 17 28 13Z";
  return (
    <svg className="frost-paper-shape" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}paper`} x2=".8" y2="1">
          <stop stopColor="#dcf6ff" stopOpacity=".52" />
          <stop offset=".24" stopColor="#669dd3" stopOpacity=".44" />
          <stop offset=".7" stopColor="#447fb6" stopOpacity=".54" />
          <stop offset="1" stopColor="#a4d9f2" stopOpacity=".46" />
        </linearGradient>
        <clipPath id={`${uid}edge`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={`url(#${uid}paper)`} stroke="#d7f6ff" strokeOpacity=".78" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      <g clipPath={`url(#${uid}edge)`}>
        <path d="m3 1 122 7-62 15-14 28-12-24-27 74Zm303 493 34-27 13-31 10 21 32-53 5 92Z" fill="#c2ecff" opacity=".23" />
        <path d="m7 8 44 19-33 37Zm386 474-42-15 29-11Z" fill="#f0fcff" opacity=".48" />
        <path d="M-2 489q40-32 92-13t97 3 100 1 119-28v59H-2Z" fill="#a4d4ea" opacity=".2" />
        <path d="M-4 496q57-23 110-12t107 3 105-4 86-14v36H-2Z" fill="#e1f7ff" opacity=".36" />
      </g>
      <path d={d} transform="translate(6 6) scale(.97 .975)" fill="none" stroke="#b8eaff" strokeOpacity=".42" strokeWidth=".85" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function LetterHolly() {
  return (
    <svg className="letter-holly" viewBox="0 0 120 32" aria-hidden="true">
      <g fill="none" stroke="#b3dace" strokeLinecap="round">
        <path d="M57 23Q44 16 14 13m27 5-10-7m4 6-14-2m22 4-12 4m23-2-7-10m16 12q20-8 44-11m-23 7 9-9m-6 8 13-3m-22 6 10 2" />
      </g>
      <path d="M57 23q-11 1-20-9l8 1-2-5 8 4 1-4q7 5 5 13Zm5-1q0-10 12-15l-1 5 8-2-3 5 5-1q-9 9-21 8Z" fill="#8fcbb7" />
      <g fill="#e67a79" stroke="#944953" strokeWidth=".6">
        <circle cx="57" cy="22" r="3.7" />
        <circle cx="63" cy="21" r="3.3" />
        <circle cx="60.5" cy="26" r="3.3" />
      </g>
    </svg>
  );
}

function InkText({ complete, children }) {
  const txt = String(children ?? "").normalize("NFC");
  if (complete) return txt;
  return (
    <span className="ink-run">
      <span className="ink-accessible">{txt}</span>
      <span aria-hidden="true" />
      <span className="ink-pending" aria-hidden="true">
        {txt}
      </span>
    </span>
  );
}

function LetterReader({ letter, sheetRef, ready, hasFinalGift, onNext }) {
  const paperRef = useRef(null);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    if (ready) paperRef.current.focus({ preventScroll: true });
  }, [ready]);

  useLayoutEffect(() => {
    if (!ready || done) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) {
      setDone(true);
      return;
    }
    const seg = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("vi", { granularity: "grapheme" }) : null;
    const box = paperRef.current;
    const range = document.createRange();
    const runs = Array.from(box.querySelectorAll(".ink-run"), (el) => {
      const [src, typed, pending] = el.children;
      const text = src.textContent;
      const inkNode = document.createTextNode("");
      const restNode = document.createTextNode(text);
      typed.replaceChildren(inkNode);
      pending.replaceChildren(restNode);
      return { ink: inkNode, rest: restNode, chars: (seg ? seg.segment(text) : text)[Symbol.iterator]() };
    });

    let idx = 0;
    let timer;
    let autoScroll = true;
    let lastScroll = box.scrollTop;

    const onScroll = () => {
      if (Math.abs(box.scrollTop - lastScroll) > 1) autoScroll = false;
    };

    const step = () => {
      const run = runs[idx];
      if (!run) {
        setDone(true);
        return;
      }
      const next = run.chars.next();
      if (next.done) {
        idx++;
        timer = setTimeout(step, 120);
        return;
      }
      const ch = next.value.segment ?? next.value;
      run.ink.appendData(ch);
      run.rest.deleteData(0, ch.length);
      if (autoScroll && (/[\s.!?…]/u.test(ch) || !run.rest.length) && box.scrollHeight > box.clientHeight) {
        range.setStart(run.ink, run.ink.length - ch.length);
        range.setEnd(run.ink, run.ink.length);
        const dy = range.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + 12;
        if (dy > 0) {
          box.scrollTop += Math.ceil(dy);
          lastScroll = box.scrollTop;
        }
      }
      timer = setTimeout(step, /[.!?…]/u.test(ch) ? 110 : /[,;:]/u.test(ch) ? 65 : 26);
    };

    const kick = () => {
      clearTimeout(timer);
      if (reduced.matches) setDone(true);
      else if (!document.hidden) step();
    };

    kick();
    box.addEventListener("scroll", onScroll, { passive: true });
    reduced.addEventListener("change", kick);
    document.addEventListener("visibilitychange", kick);
    return () => {
      clearTimeout(timer);
      box.removeEventListener("scroll", onScroll);
      reduced.removeEventListener("change", kick);
      document.removeEventListener("visibilitychange", kick);
    };
  }, [ready, done, letter.greeting, letter.content, letter.signature]);

  return (
    <div className="letter-reading" inert={!ready ? "" : undefined}>
      <div className="gift-reader-nav">
        {!done && (
          <button
            type="button"
            onClick={() => {
              setDone(true);
              paperRef.current.focus({ preventScroll: true });
            }}
          >
            Hiện hết thư
          </button>
        )}
      </div>
      <div className="letter-sheet-slot" ref={sheetRef}>
        <article className="frost-letter">
          <FrostPaperShape />
          <div ref={paperRef} className="letter-paper" tabIndex={0} role="region" aria-label="Nội dung lá thư">
            <LetterHolly />
            {letter.greeting?.trim() && (
              <p className="paper-salutation">
                <InkText complete={done}>{letter.greeting}</InkText>
              </p>
            )}
            {(letter.content || "")
              .split(/\r?\n/)
              .filter((p) => p.trim())
              .map((p, i) => (
                <p key={i}>
                  <InkText complete={done}>{p.trim()}</InkText>
                </p>
              ))}
            {letter.signature?.trim() && (
              <p className="winter-signature">
                <InkText complete={done}>Với tình yêu thương,</InkText>
                <br />
                <strong>
                  <InkText complete={done}>{letter.signature}</InkText>
                </strong>
              </p>
            )}
            {hasFinalGift && (
              <button
                type="button"
                className="winter-next"
                style={{ visibility: done ? "visible" : "hidden" }}
                title="Tiếp tục"
                onClick={onNext}
              >
                Mở món quà tiếp theo <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}

function GiftModal({ parcelPose, letter, recipientName, portrait, face, hasFinalGift, onClose, onNext }) {
  const dialogRef = useRef(null);
  const cookieBtnRef = useRef(null);
  const letterBtnRef = useRef(null);
  const returnFocusRef = useRef(null);
  const choicesRef = useRef(null);
  const sheetRef = useRef(null);

  const [stage, setStage] = useState("opening");
  const startPitch = (((parcelPose.pitch ?? 0) + 540) % 360) - 180;
  const [pitch, setPitch] = useState(startPitch);

  const isOpening = stage === "opening";
  const showChoices = isOpening || stage === "box";
  const isUnsealing = stage === "unsealing";
  const showLetter = isUnsealing || stage === "letter";

  useLayoutEffect(() => {
    if (!isOpening || !startPitch || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let rafId;
    const t0 = performance.now();
    function step(now) {
      const u = Math.min(1, Math.max(0, (now - t0) / 420));
      setPitch(startPitch * (1 - u * u * (3 - 2 * u)));
      if (u < 1) rafId = requestAnimationFrame(step);
    }
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isOpening, startPitch]);

  useLayoutEffect(() => {
    const dlg = dialogRef.current;
    dlg.showModal();
    dlg.focus({ preventScroll: true });
    return () => dlg.close();
  }, []);

  useLayoutEffect(() => {
    if (!isOpening && !isUnsealing) return;
    let ro;
    if (isUnsealing) {
      const slot = sheetRef.current;
      const env = letterBtnRef.current.querySelector(".envelope-art");
      const updateVars = () => {
        const er = env.getBoundingClientRect();
        const sr = slot.getBoundingClientRect();
        slot.style.setProperty("--letter-x", `${er.x + 0.5 * er.width - sr.x - 0.5 * sr.width}px`);
        slot.style.setProperty("--letter-y", `${er.y + 0.81 * er.height - sr.bottom}px`);
        const lw = (0.78 * er.width) / sr.width;
        slot.style.setProperty("--letter-width", lw);
        slot.style.setProperty("--letter-height", Math.min(lw, (0.53 * er.height) / sr.height));
      };
      updateVars();
      ro = new ResizeObserver(updateVars);
      ro.observe(slot);
      ro.observe(env);
    }
    const target = isOpening ? choicesRef.current : sheetRef.current.firstElementChild;
    const animName = isOpening ? "unpack-gifts" : "draw-letter";
    const anim = target.getAnimations().find((a) => a.animationName === animName);
    let active = true;
    const finish = () => active && setStage(isOpening ? "box" : "letter");
    if (anim) anim.finished.then(finish, finish);
    else finish();
    return () => {
      active = false;
      ro?.disconnect();
    };
  }, [isOpening, isUnsealing]);

  useLayoutEffect(() => {
    if (stage === "box") returnFocusRef.current?.current?.focus({ preventScroll: true });
  }, [stage]);

  const closeLabel = showChoices ? "Đóng hộp quà" : "Quay lại hộp quà";
  const handleClose = () => {
    if (showChoices) onClose();
    else setStage("box");
  };

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      style={{ "--parcel-rest-pose": parcelPose.transform, "--parcel-light-delay": parcelPose.lightDelay }}
      className={
        "winter-gift-dialog" +
        (showChoices ? " cookie-box-dialog" : "") +
        (showLetter ? " frost-reader-dialog" : "") +
        (isOpening ? " parcel-unwrapping" : "") +
        (isUnsealing ? " letter-unsealing" : "")
      }
      aria-labelledby={stage === "sticker" ? "cookie-title" : undefined}
      aria-label={showLetter ? "Lá thư Giáng sinh" : showChoices ? "Trong hộp quà" : undefined}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
    >
      <div className="winter-gift-stage">
        {isOpening && (
          <div className="unpack-layer unpack-behind">
            <ParcelBehind angle={parcelPose.angle} pitch={pitch} />
          </div>
        )}
        {isOpening && <div className="unpack-light" aria-hidden="true" />}
        {(showChoices || isUnsealing) && (
          <section
            ref={choicesRef}
            className="gift-choices"
            inert={isOpening || isUnsealing ? "" : undefined}
            aria-label="Bánh gừng và thư Giáng sinh"
          >
            <button
              ref={cookieBtnRef}
              className="gift-choice gift-choice-cookie"
              type="button"
              onClick={() => {
                returnFocusRef.current = cookieBtnRef;
                setStage("sticker");
              }}
            >
              <GingerbreadCookie portrait={portrait} face={face} name={recipientName} />
              <span className="gift-choice-label">Xem bánh</span>
            </button>
            <button
              ref={letterBtnRef}
              className="gift-choice gift-choice-letter"
              type="button"
              onClick={() => {
                returnFocusRef.current = letterBtnRef;
                setStage("unsealing");
              }}
            >
              <EnvelopeArt />
              <span className="gift-choice-label">Mở thư</span>
            </button>
          </section>
        )}
        {isOpening && (
          <div className="unpack-layer unpack-in-front">
            <ParcelFront unfolding angle={parcelPose.angle} pitch={pitch} />
          </div>
        )}
        {stage === "sticker" && <CookieStickerModalView name={recipientName} portrait={portrait} face={face} />}
        {showLetter && (
          <LetterReader
            letter={letter}
            sheetRef={sheetRef}
            ready={!isUnsealing}
            hasFinalGift={hasFinalGift}
            onNext={onNext}
          />
        )}
        <button className="winter-close" type="button" aria-label={closeLabel} title={closeLabel} onClick={handleClose}>
          ×
        </button>
      </div>
    </dialog>
  );
}

export default function GiftDelivery({
  config,
  onOpen,
  onNext,
  onReadingChange,
  onLaugh,
}) {
  const [landed, setLanded] = useState(false);
  const [parcelPose, setParcelPose] = useState(null);
  const [sleighDone, setSleighDone] = useState(false);
  const [restoreFocus, setRestoreFocus] = useState(false);
  const parcelBtnRef = useRef(null);
  const modalOpen = parcelPose !== null;

  useEffect(() => {
    document.body.classList.add("letter-stage");
    return () => document.body.classList.remove("letter-stage");
  }, []);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => {
      if (mq.matches) {
        setSleighDone(true);
        setLanded(true);
      }
    };
    check();
    mq.addEventListener("change", check);
    return () => mq.removeEventListener("change", check);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    document.body.classList.add("reading-letter");
    onReadingChange(true);
    return () => {
      document.body.classList.remove("reading-letter");
      onReadingChange(false);
    };
  }, [modalOpen, onReadingChange]);

  useEffect(() => {
    if (restoreFocus && !modalOpen) parcelBtnRef.current?.focus({ preventScroll: true });
  }, [restoreFocus, modalOpen]);

  return (
    <>
      <div className="gift-delivery">
        {!sleighDone && (
          <div
            className="sleigh-flight"
            aria-hidden="true"
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && e.animationName === "sleigh-pass") setSleighDone(true);
            }}
          >
            <SleighSvg />
            <span className="sleigh-laugh" onAnimationStart={onLaugh}>
              Hô hô hô!
            </span>
          </div>
        )}
        <InteractiveParcel
          buttonRef={parcelBtnRef}
          ready={landed}
          open={modalOpen}
          onLanded={() => setLanded(true)}
          onOpen={(pose) => {
            setSleighDone(true);
            onOpen();
            setParcelPose(pose);
          }}
        />
        {landed && !modalOpen && (
          <p className="gift-hint-pill" aria-hidden="true">
            ✨ Kéo để xoay hộp quà · Chạm để mở
          </p>
        )}
      </div>

      {modalOpen && (
        <GiftModal
          parcelPose={parcelPose}
          letter={config.letter}
          recipientName={config.recipientName}
          portrait={config.cookie}
          face={config.cookie.faceImage}
          hasFinalGift={Boolean(config.finalGift)}
          onClose={() => {
            setRestoreFocus(true);
            setParcelPose(null);
          }}
          onNext={onNext}
        />
      )}
    </>
  );
}
