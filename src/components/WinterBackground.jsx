import { startTransition, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createVillageWeather } from "../utils/treeEngine";

const SNOW_BRANCHES = [
  [0, 121, -1.04, 0.85, -8],
  [0, 113, 1.1, 1.06, 5],
  [1, 92, -0.95, 0.92, -4],
  [1, 87, 0.9, 0.78, -6],
  [2, 69, -0.72, 0.73, -8],
  [2, 61, 0.76, 0.82, 7],
  [3, 47, -0.54, 0.66, 4],
  [3, 39, 0.57, 0.63, 9],
  [4, 27, -0.37, 0.5, -12],
  [4, 22, 0.32, 0.43, 4],
];

const BACK_STREET = [
  [-395, -82, 0.83],
  [-359, -93, 0.7, "inn"],
  [-251, -118, 0.77, "inn"],
  [-211, -127, 0.63],
  [-168, -135, 0.66],
  [-95, -123, 0.56],
  [-43, -112, 0.53],
  [42, -132, 0.72, "inn"],
  [106, -151, 0.74],
  [302, -166, 0.83, "inn"],
  [382, -182, 0.7],
];

const MID_STREET = [
  [-397, -38, 1.1],
  [-302, -52, 0.73, "inn"],
  [-261, -60, 0.91],
  [-164, -50, 0.76, "inn"],
  [-109, -63, 0.68],
  [25, -64, 0.77, "inn"],
  [131, -77, 0.82, "inn"],
  [232, -91, 0.72],
  [275, -100, 0.95],
  [378, -102, 0.8],
];

const BACK_RIDGE = [
  [-2400, 7],
  [-780, -23],
  [-560, -44],
  [-447, -70],
  ...BACK_STREET,
  [410, -184],
  [455, -179],
  [552, -128],
  [690, -91],
  [920, -44],
  [2400, 7],
]
  .map(([x, y]) => `${x},${y + 1}`)
  .join(" ");

const MID_RIDGE = [
  [-2400, 9],
  [-585, -15],
  [-435, -31],
  ...MID_STREET,
  [424, -105],
  [548, -75],
  [730, -44],
  [2400, 9],
]
  .map(([x, y]) => `${x},${y + 1}`)
  .join(" ");

const FRONT_HOUSES = [
  ["gable", -628, 10, 1.12, "#536eaa"],
  ["porch", -553, 6, 1.08, "#ac746f"],
  ["mansard", -460, 1, 1.08, "#806f99"],
  ["gable", -99, -17, 0.79, "#597eab"],
  ["gable", 72, -28, 0.66, "#957c94"],
  ["mansard", 360, 1, 1.07, "#728ead"],
  ["gable", 449, 5, 1.13, "#b27670"],
  ["mansard", 529, 9, 1.13, "#566fa1"],
  ["bakery", -395, 2, 0.87, "#ae726b"],
  ["chaletBakery", -325, 24, 1.07, "#bf987e"],
  ["chaletInn", 191, 21, 1.03, "#c9aa8f"],
];

const GREETING_SPARKS = [
  [48, 244, 1.6],
  [83, 268, 1.2],
  [140, 256, 1.8],
  [187, 278, 1.1],
  [230, 266, 1.4],
  [274, 272, 0.9],
  [520, 74, 1.2],
  [559, 57, 1.5],
  [637, 82, 1.2],
  [674, 68, 1.6],
];

function GreetingHeader() {
  const uid = useId();
  const url = (k) => `url(#${uid}${k})`;
  return (
    <h1 className="winter-greeting-frame" lang="en" aria-label="Merry Christmas">
      <svg viewBox="0 0 716 317" aria-hidden="true" focusable="false">
        <defs>
          <filter id={`${uid}feather`} x="-15%" y="-30%" width="130%" height="160%">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <mask id={`${uid}moon`} maskUnits="userSpaceOnUse" x="46" y="53" width="92" height="92">
            <circle cx="92" cy="99" r="39" fill="white" filter={url("feather")} />
          </mask>
          <linearGradient id={`${uid}silver`} x2=".15" y2="1">
            <stop stopColor="#fffdf5" />
            <stop offset=".4" stopColor="#f5fcff" />
            <stop offset=".74" stopColor="#c2e2ff" />
            <stop offset="1" stopColor="#edf7ff" />
          </linearGradient>
          <linearGradient id={`${uid}flourish`}>
            <stop stopColor="#a0cced" stopOpacity="0" />
            <stop offset=".44" stopColor="#d4edff" />
            <stop offset="1" stopColor="#91bfdf" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${uid}mist`}>
            <stop stopColor="#f2faff" stopOpacity=".84" />
            <stop offset=".42" stopColor="#c4e3ff" stopOpacity=".53" />
            <stop offset=".77" stopColor="#9bc4ee" stopOpacity=".16" />
            <stop offset="1" stopColor="#8bb7e5" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}cloud-ice`} x1="0" y1="0" x2=".12" y2="1">
            <stop stopColor="#f0f8ff" stopOpacity=".86" />
            <stop offset=".32" stopColor="#cbe5ff" stopOpacity=".65" />
            <stop offset=".7" stopColor="#98bceb" stopOpacity=".32" />
            <stop offset="1" stopColor="#89ace1" stopOpacity="0" />
          </linearGradient>
          <filter id={`${uid}wind`} filterUnits="userSpaceOnUse" x="-16" y="-12" width="406" height="120">
            <feTurbulence type="fractalNoise" baseFrequency=".024 .044" numOctaves="2" seed="7" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="17" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
          <g id={`${uid}snow-cloud`} filter={url("wind")}>
            <ellipse cx="162" cy="64" rx="177" ry="33" fill={url("mist")} opacity=".65" />
            <path
              d="M0 71Q17 50 44 52C51 34 68 26 88 31 101 8 132 8 151 26 169 21 193 30 201 46 227 40 239 50 256 55 289 66 327 65 370 61 323 82 300 87 252 87H0Z"
              fill={url("cloud-ice")}
            />
            <path
              d="M0 75Q26 58 52 64C71 50 93 46 114 54 133 41 159 42 178 58 204 54 222 67 245 68 267 72 291 70 312 67 271 86 231 96 177 97H0Z"
              fill={url("cloud-ice")}
              opacity=".76"
            />
          </g>
          <radialGradient id={`${uid}moonlight`}>
            <stop offset=".35" stopColor="#e5f5ff" stopOpacity=".38" />
            <stop offset=".63" stopColor="#b8d7ff" stopOpacity=".2" />
            <stop offset="1" stopColor="#a0c8ff" stopOpacity="0" />
          </radialGradient>
          <g id={`${uid}crystal-tip`}>
            <path d="M0 0-3.2-8.5 0-17 3.2-8.5Z" fill="#badcf6" />
            <path d="M0 0V-17l3.2 8.5Z" fill="#edf8ff" />
          </g>
          <g id={`${uid}cloud-glint`}>
            <circle r="15" fill={url("mist")} opacity=".8" />
            <path d="M0-9Q.8-1.4 6 0 1 .8 0 9-1 1-6 0-1-1 0-9Z" fill="#f7fcff" />
          </g>
        </defs>
        <g transform="translate(-7 -11)">
          <circle cx="92" cy="99" r="64" fill={url("moonlight")} />
          <image href="/assets/images/winter-starlight.webp" width="716" height="317" mask={url("moon")} />
        </g>
        <g fill="#dcefff" opacity=".68">
          <circle cx="45" cy="62" r="1" />
          <circle cx="153" cy="55" r=".9" />
          <circle cx="207" cy="78" r="1.2" />
          <circle cx="288" cy="49" r=".85" />
          <circle cx="447" cy="61" r="1.1" />
          <circle cx="540" cy="79" r=".9" />
          <circle cx="627" cy="49" r="1.2" />
          <circle cx="665" cy="104" r=".8" />
        </g>
        <g transform="translate(604 97) rotate(14)">
          <circle r="22" fill={url("moonlight")} opacity=".5" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <use key={a} href={`#${uid}crystal-tip`} transform={`rotate(${a})`} />
          ))}
        </g>
        <path d="M638 70q.6 5.8 4.5 6.5-3.9.7-4.5 6.5-.6-5.8-4.5-6.5 3.9-.7 4.5-6.5Z" fill="#d6ebff" opacity=".84" />
        <circle cx="575" cy="109" r="1.7" fill="#c8e6ff" opacity=".76" />
        <g className="greeting-clouds">
          <use href={`#${uid}snow-cloud`} transform="translate(-32 204) rotate(3) scale(1.13 1)" />
          <use href={`#${uid}snow-cloud`} transform="translate(746 9) rotate(-5) scale(-.73 .72)" opacity=".73" />
          <g fill="#eff8ff" opacity=".82">
            {GREETING_SPARKS.map(([x, y, r]) => (
              <circle key={x} cx={x} cy={y} r={r} />
            ))}
          </g>
          <use className="greeting-glint" href={`#${uid}cloud-glint`} transform="translate(79 242) rotate(10)" />
          <use
            className="greeting-glint"
            href={`#${uid}cloud-glint`}
            transform="translate(222 267) scale(.62)"
            style={{ animationDelay: "-2.6s" }}
          />
          <use
            className="greeting-glint"
            href={`#${uid}cloud-glint`}
            transform="translate(635 50) rotate(-12) scale(.9)"
            style={{ animationDelay: "-1.4s" }}
          />
        </g>
        <text
          x="358"
          y="89"
          textAnchor="middle"
          dx="5.5"
          fill="#e3f3ff"
          fontFamily="Georgia, serif"
          fontWeight="400"
          fontSize="27"
          letterSpacing="11"
        >
          MERRY
        </text>
        <path d="M179 78q39-2 81 0-42 2-81 0Zm277 0q42-2 81 0-39 2-81 0Z" fill={url("flourish")} />
        <text
          x="358"
          y="217"
          textAnchor="middle"
          textLength="552"
          lengthAdjust="spacingAndGlyphs"
          fontFamily="'Dancing Script Local', cursive"
          fontWeight="700"
          fontSize="147"
          fill={url("silver")}
          stroke="#eef9ff"
          strokeWidth=".8"
          paintOrder="stroke"
        >
          Christmas
        </text>
      </svg>
    </h1>
  );
}

function VillageRoofline() {
  const uid = useId();
  const ref = (k) => `#${uid}${k}`;
  const url = (k) => `url(${ref(k)})`;
  return (
    <svg className="village-roofline" viewBox="-400 -270 800 280" preserveAspectRatio="none" strokeLinejoin="round">
      <defs>
        <linearGradient id={`${uid}bank`} x2=".15" y2="1">
          <stop stopColor="#dbe8fa" />
          <stop offset=".28" stopColor="#9bb9d7" />
          <stop offset="1" stopColor="#6587ae" />
        </linearGradient>
        <linearGradient id={`${uid}masonry`} x2=".3" y2="1">
          <stop stopColor="#7388a9" />
          <stop offset=".6" stopColor="#4d658c" />
          <stop offset="1" stopColor="#748dab" />
        </linearGradient>
        <linearGradient id={`${uid}tower`} x2="1" y2=".1">
          <stop stopColor="#89808b" />
          <stop offset=".48" stopColor="#cfbca1" />
          <stop offset="1" stopColor="#9795a2" />
        </linearGradient>
        <radialGradient id={`${uid}light`}>
          <stop stopColor="#fffad2" />
          <stop offset=".52" stopColor="#ffe4a1" />
          <stop offset="1" stopColor="#efa963" />
        </radialGradient>
        <g id={`${uid}cottage`}>
          <path d="M-24 0v-23l16-13 14 12v24Z" fill="currentColor" />
          <path d="M6-25l19-6V-4L6 0Z" fill="#667da0" />
          <path d="m-28-23 19-17 18 15 19-6-10-13-26 3-20 16Z" fill="#58749c" />
          <path d="m-29-24 20-19 28-3 11 15-5 2-8-9-8 1-8 2-10-4-17 17Z" fill="#d5e5f5" />
          <path d="m13-41-1-9 5-1 1 9" fill="#8d8fa4" />
          <path d="m11-50 7-1" stroke="#e7f3ff" strokeWidth="2.5" />
          <path d="M-18-20h6v8h-6Zm10 0h6v8h-6Zm8 13h4v5H0ZM11-21l4-1v6l-4 1Zm8-2 4-1v6l-4 1ZM-12-29l4-4 4 4v4h-8Z" fill={url("light")} />
          <path d="m-23-9 29 1 19-6" fill="none" stroke="#d3ddea" strokeWidth="1.4" />
        </g>
        <g id={`${uid}inn`}>
          <path d="M-26 0v-30l12-12 40 8v31Z" fill="currentColor" />
          <path d="m13-28 13-7V-3L13-1Z" fill="#72809a" />
          <path d="m-29-29 9-18 35-2 15 13-13 9Z" fill="#687393" />
          <path d="m-29-29 9-19 35-2 15 13-4 2-13-9-31 1-8 15Z" fill="#dce9f7" />
          <path d="m-9-36 1-9 6-6 7 6v8Z" fill="#bdafaa" />
          <path d="m-10-43 8-9 9 7" fill="none" stroke="#f0f4fb" strokeWidth="2.8" />
          <path d="M-18-22h6v8h-6Zm13 0h6v8h-6Zm13 0h4v8H8Zm-11-22h3v5h-3Zm21 18 4-2v8l-4 1Z" fill={url("light")} />
          <path d="M-23-11H13l12-5" fill="none" stroke="#816e74" strokeWidth="3" />
          <path d="M-10-2v-6h8v6Z" fill="#67718b" />
        </g>
        <g id={`${uid}pine`}>
          <path d="m0-29-5 11 2-1-5 10 3-1-6 9q9 1 12-2 4 2 9 0l-6-9 3 1-6-10 2 1Z" fill="#36597b" />
          <path d="m0-29-5 11 4-3 4 2Zm-1 13-6 8q4-1 6-3l5 2Zm0 8-9 8q5 0 10-3l7 1Z" fill="#acc9de" />
          <path d="m0-26-2 5 2-1 1 1Zm-1 13-3 3 3-1Zm-1 9-4 3 5-1Z" fill="#dfebfa" />
        </g>
        <pattern id={`${uid}viaduct`} width="36" height="36" patternUnits="userSpaceOnUse" viewBox="0 0 36 36">
          <path d="M0 0h36v36h-5V24a13 13 0 0 0-26 0v12H0Z" fill={url("masonry")} />
          <path d="M4 34V24a14 14 0 0 1 28 0v10" fill="none" stroke="#a8b8cf" strokeWidth="2" />
          <path d="M2 4h17m4 0h10M1 29h4m25 2h6" stroke="#94a5bd" strokeWidth=".8" />
        </pattern>
      </defs>
      <polygon points={`${BACK_RIDGE} 2400,12 -2400,12`} transform="translate(0 -3)" fill={url("bank")} />
      {[
        [-374, -84, 1.5],
        [-296, -107, 1.5],
        [-239, -121, 1.9],
        [-180, -130, 2.3],
        [-152, -132, 1.34],
        [-71, -116, 1.8],
        [22, -125, 1.9],
        [89, -143, 1.75],
        [124, -150, 1.6],
        [240, -162, 1.85],
        [280, -161, 1.94],
        [367, -179, 1.7],
      ].map(([x, y, s]) => (
        <use key={x} href={ref("pine")} transform={`translate(${x} ${y}) scale(${s})`} />
      ))}
      {BACK_STREET.map(([x, y, s, k = "cottage"], idx) => (
        <use
          key={x}
          href={ref(k)}
          color={["#ab9289", "#878fa3", "#c0a38d"][idx % 3]}
          transform={`translate(${x} ${y}) scale(${idx % 3 === 1 ? -s : s} ${s})`}
        />
      ))}
      <use href={ref("inn")} transform="translate(234 -162) scale(1.13)" color="#bd9f87" />
      <g transform="translate(246 -162)">
        <path d="M-14 0v-65l19-8 8 7V0Z" fill={url("tower")} />
        <path d="M5-69l9 4V0L5-1Z" fill="#7b8296" />
        <path d="m-17-62 1-9 11-17 4-15 5 15 12 17 1 9-12-6Z" fill="#455e89" />
        <path d="m-16-69 11-19 4-15 2 11-2 12-4-2-8 14Zm17-33 6 15 8 16-5-4-2 1-4-14Z" fill="#edf4fa" />
        <path d="M-1-103v-9q8-4 15 0-7-1-10 3l-5-1" fill="#c96d60" stroke="#9b7d78" strokeWidth=".9" />
        <path d="M-16-42l20-4 11 2m-30 4v3l19-4 10 2" fill="none" stroke="#ded9c9" strokeWidth="2" />
        <circle cx="-4.5" cy="-53" r="7.4" fill={url("light")} stroke="#a78262" strokeWidth="1.6" />
        <path d="M-4.5-58v5l4 2" fill="none" stroke="#6f6371" strokeWidth="1.3" />
        <path d="M-8-8v-13q3-9 7-2v13Zm15-3v-12q2-6 4-2v13Z" fill={url("light")} />
      </g>
      <polyline points={BACK_RIDGE} fill="none" stroke="#e0ebf6" strokeWidth="3" />
      <g transform="translate(-102 -106) rotate(4)">
        <rect width="165" height="36" fill={url("viaduct")} />
        <path d="M0 0h165" stroke="#eaf0f5" strokeWidth="4" />
        <path d="M0-3h165" stroke="#ffe1a1" strokeWidth="1.4" strokeDasharray="2 6" />
      </g>
      <polygon points={`${MID_RIDGE} 2400,12 -2400,12`} transform="translate(0 -4)" fill={url("bank")} />
      {MID_STREET.map(([x, y, s, k = "cottage"], idx) => (
        <use
          key={x}
          href={ref(k)}
          color={["#ab9289", "#878fa3", "#c0a38d"][idx % 3]}
          transform={`translate(${x} ${y}) scale(${idx % 3 === 1 ? -s : s} ${s})`}
        />
      ))}
      <polyline points={MID_RIDGE} fill="none" stroke="#e8f1f6" strokeWidth="3" />
      {[
        [-322, -44, 1.3],
        [-193, -53, 1.2],
        [-184, -54, 0.88],
        [-80, -53, 1.06],
        [4, -59, 1.24],
        [100, -73, 1.57],
        [206, -82, 1.38],
        [290, -91, 1.26],
      ].map(([x, y, s]) => (
        <use key={x} href={ref("pine")} transform={`translate(${x} ${y}) scale(${s})`} />
      ))}
      <path d="M-32-56q27 5 12 19-24 19 61 44H9Q-51-17-28-39q11-10-4-17Z" fill="#e8e1d3" />
    </svg>
  );
}

function VillageStreet() {
  const uid = useId();
  const ref = (k) => `#${uid}${k}`;
  const url = (k) => `url(${ref(k)})`;
  return (
    <svg className="village-street" viewBox="-600 -172 1200 215" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${uid}glass`} x2=".34" y2="1">
          <stop stopColor="#ffda84" />
          <stop offset=".58" stopColor="#fff6c5" />
          <stop offset="1" stopColor="#ffcf73" />
        </linearGradient>
        <linearGradient id={`${uid}snow`} x2=".22" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".55" stopColor="#eff7ff" />
          <stop offset="1" stopColor="#b8d0ed" />
        </linearGradient>
        <linearGradient id={`${uid}road`} x2=".12" y2="1">
          <stop stopColor="#ffe1a0" />
          <stop offset=".2" stopColor="#fbefd1" />
          <stop offset=".55" stopColor="#e3edf2" />
          <stop offset="1" stopColor="#caddec" />
        </linearGradient>
        <linearGradient id={`${uid}doorlight`} x2=".22" y2="1">
          <stop stopColor="#ffdb8a" />
          <stop offset="1" stopColor="#ffedbc" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}glow`}>
          <stop stopColor="#fff4bb" />
          <stop offset=".36" stopColor="#ffdf8b" stopOpacity=".66" />
          <stop offset="1" stopColor="#ffda88" stopOpacity="0" />
        </radialGradient>
        <g id={`${uid}window`}>
          <ellipse cx="6" cy="-7" rx="13" ry="17" fill={url("glow")} opacity=".43" />
          <path d="M0 0v-14q6-7 12 0V0Z" fill={url("glass")} stroke="#516275" strokeWidth="1.5" />
          <path d="M1-14q3 3 2 9l-2 3Zm10 0q-3 3-2 9l2 3Z" fill="#fffae7" opacity=".83" />
          <path d="M6-15V0M1-9h10" stroke="#846e63" strokeWidth=".9" />
          <path d="M-1.5 1h15" stroke="#deedf4" strokeWidth="2" />
        </g>
        <g id={`${uid}wreath`}>
          <circle r="4.5" fill="none" stroke="#2d665b" strokeWidth="2.8" />
          <path d="m0-3-3-2v3l3-1 3 1v-3Z" fill="#bd5456" />
        </g>
        <g id={`${uid}chimney`}>
          <path d="M0 0v-13h7V0" fill="#91686b" />
          <path d="M-1-13h9" stroke="#eff9ff" strokeWidth="3" />
        </g>
        <g id={`${uid}gable`}>
          <path d="M0 0v-79l31-28 28 28V0Z" fill="currentColor" />
          <path d="m59-79 8-6V-3l-8 3Z" fill="#466778" />
          <use href={ref("chimney")} x="46" y="-87" />
          <path d="m-4-78 35-34 34 32-6 5-28-27L0-73Z" fill="#54728a" />
          <path d="m-4-80 34-33q2-2 4 0l30 28h-5l-27-24L1-78q-3 3-5 1Z" fill={url("snow")} />
          <path d="m2-38 55 0M2-5h55" stroke="#dbe8eb" opacity=".65" strokeWidth="2" />
          <circle cx="31" cy="-84" r="5" fill={url("glass")} stroke="#d4dfe5" strokeWidth="2" />
          <use href={ref("window")} x="11" y="-49" />
          <use href={ref("window")} x="37" y="-49" />
          <use href={ref("window")} x="9" y="-14" />
          <path d="M34 0v-24q6-8 14 0V0Z" fill="#365465" />
          <use href={ref("wreath")} x="41" y="-19" />
          <path d="M33-1h17" stroke="#e7f4fa" strokeWidth="2" />
        </g>
        <g id={`${uid}mansard`}>
          <path d="M0 0v-76h70V0Z" fill="currentColor" />
          <path d="m70-76 8-5v77l-8 4Z" fill="#476979" />
          <use href={ref("chimney")} x="10" y="-94" />
          <path d="m-4-74 9-27 56-3 15 27-2 4Z" fill="#527188" />
          <path d="M3-99q1-6 6-6l49-2q5 0 7 4l4 7q-4 1-7-3-5 4-9 0-14 4-26 2-13 3-24 2Z" fill={url("snow")} />
          <path d="m26-78 1-13 9-7 10 7v13Z" fill="#71919e" />
          <path d="m25-90 11-9 11 8" fill="none" stroke="#f1f9ff" strokeWidth="3" />
          <rect x="32" y="-91" width="8" height="10" rx="2" fill={url("glass")} />
          <path d="M-2-75h74M0-37h70" stroke="#d6e4e9" strokeWidth="3" />
          <use href={ref("window")} x="8" y="-48" />
          <use href={ref("window")} x="49" y="-48" />
          <path d="M29-48v-15q6-5 12 0v15Z" fill="#51758c" stroke="#b8cbd4" />
          <use href={ref("window")} x="9" y="-12" />
          <use href={ref("window")} x="49" y="-12" />
          <path d="M29 0v-26q6-5 13 0V0Z" fill="#385768" />
          <use href={ref("wreath")} x="35.5" y="-20" />
          <path d="M26-1h19" stroke="#deedf8" strokeWidth="2.5" />
        </g>
        <g id={`${uid}porch`}>
          <path d="M0 0v-78h89V0Z" fill="currentColor" />
          <path d="m89-78 9-5v79l-9 4Z" fill="#677786" />
          <use href={ref("chimney")} x="16" y="-88" />
          <path d="m-5-77 15-20 63-2 24 17-7 7Z" fill="#698494" />
          <path d="m-5-79 14-19 63-3 9 6-8 15q-3 4-7 1-8 3-13 1-15 2-26 1-17 2-32 1Z" fill={url("snow")} />
          <use href={ref("window")} x="14" y="-49" />
          <use href={ref("window")} x="38" y="-49" />
          <use href={ref("window")} x="63" y="-49" />
          <path d="M8-44h49v-9H8Zm5-7v6m8-6v6m8-6v6m8-6v6m9-6v6" fill="none" stroke="#4e6573" strokeWidth="1.6" />
          <path d="M8-53q12 11 24 0 13 11 25 0" fill="none" stroke="#486f5c" strokeWidth="2.6" />
          <path d="M8-37h49l5 7-8 4H8l-5-5Z" fill={url("snow")} />
          <path d="M9-27h46v21H9Z" fill={url("glass")} stroke="#64707a" strokeWidth="2" />
          <path d="M20-27v20m21-20v20M8-5h48" stroke="#68727b" strokeWidth="2" />
          <path d="M65 0v-24q6-7 14 0V0Z" fill="#4b6671" />
          <use href={ref("wreath")} x="72" y="-18" />
          <path d="M5-4q16-3 31 0l20-1" fill="none" stroke="#f0f8fb" strokeWidth="3" />
        </g>
        <g id={`${uid}bakery`}>
          <path d="M9-1h48l17 13q-32 3-72-1Zm59 0h14l13 10-19-1Z" fill={url("doorlight")} />
          <path d="M0 0v-69h94V0Z" fill="currentColor" />
          <path d="m94-69 12-9v72L94 0Z" fill="#855c60" />
          <use href={ref("chimney")} x="71" y="-89" />
          <path d="M74-106c15-10-13-10-3-21 8-8 3-11 1-14 13 9-9 14 5 22 8 5 6 9-3 13Z" fill="#dfedf3" opacity=".4" />
          <path d="m-5-69 16-24 77-3 22 18-16 11Z" fill="#5c7184" />
          <path d="m-5-71 14-23q2-3 6-3l72-2 16 13-10 14q-2 3-6 2l-3-2q-17 4-29 2-22 3-37 1-12 2-23 0Z" fill={url("snow")} />
          <use href={ref("window")} x="12" y="-45" />
          <use href={ref("window")} x="40" y="-45" />
          <use href={ref("window")} x="69" y="-45" />
          <path d="M3-38h87v37H3Z" fill="#455e61" />
          <path d="M9-29h52v22H9Z" fill={url("glass")} stroke="#705e53" strokeWidth="2" />
          <path d="M13-10q1-8 6-7 4 0 5 7Zm13 0q3-6 6-6t7 6Zm17 0q3-9 7-8t6 8Z" fill="#bc844c" />
          <path d="m18-15-1 2m16-1-1 2m19-4-2 3" stroke="#ffe4aa" />
          <path d="M34-28v20" stroke="#8b705a" strokeWidth="2" />
          <path d="M66-29h18v28H66Z" fill="#5b7779" />
          <path d="M69-26h12v12H69Z" fill={url("glass")} />
          <path d="m2-38 87-1 4 10q-3 4-8 1-4 4-9 0-4 4-9 0-4 4-9 0-5 4-10 0-4 4-9 0-5 4-10 0-5 4-9 0-5 4-10 0-5 4-10 0Z" fill="#f5dec5" />
          <path d="m8-37 8 0-2 10q-4 3-8 0Zm19 0h8l-1 10q-4 3-8 0Zm19 0h8l1 10q-4 3-8 0Zm19 0h8l2 10q-4 3-8 0Zm18-1h6l4 10q-4 3-8 0Z" fill="#b76766" />
          <path d="M2-39q28-2 46 0 25-3 41-1" fill="none" stroke="#eff8fb" strokeWidth="2.6" />
          <path d="M94-44h13v7" fill="none" stroke="#52616a" strokeWidth="1.5" />
        </g>
        <linearGradient id={`${uid}plaster`} x2=".82" y2="1">
          <stop stopColor="#b88d79" />
          <stop offset=".42" stopColor="#efd2a2" />
          <stop offset="1" stopColor="#b69482" />
        </linearGradient>
        <linearGradient id={`${uid}timber`} x2=".16" y2="1">
          <stop stopColor="#ac816b" />
          <stop offset=".4" stopColor="#825e57" />
          <stop offset="1" stopColor="#5d4e58" />
        </linearGradient>
        <linearGradient id={`${uid}pineBough`} x2=".2" y2="1">
          <stop stopColor="#557e74" />
          <stop offset="1" stopColor="#294e4e" />
        </linearGradient>
        <g id={`${uid}planter`}>
          <path d="m-8-7 16 0-2 8H-5Z" fill="#a17563" />
          <path d="M-12-6q-3-6 3-6-2-6 4-5 1-7 6-3 4-4 6 2 6-2 5 4 5 1 2 6Z" fill={url("pineBough")} />
          <path d="M-12-10q0-4 5-4-1-6 4-5 2-5 6-2 4-2 5 4 5 0 5 4-4 1-6-3-2 3-6 1-1 4-5 2Z" fill={url("snow")} />
          <path d="m-6-8 1 0m11-3 1 0m-4 2 1 0" stroke="#b35450" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <g id={`${uid}garland`}>
          <path d="M0-2Q12 9 26-2 38 9 52-2l-1 5q-13 11-25 1Q13 14 1 4Z" fill={url("pineBough")} />
          <path d="M1-2q10 8 23 2m4-1q10 8 23-1" fill="none" stroke="#e1edf1" strokeWidth="2" />
          <path d="m26-2-5-2 1 5 4-2 4 2 1-5Zm-1 3-2 6m4-6 2 5" fill="#b94b44" stroke="#a14f49" strokeWidth="1.2" />
          <path d="M9 4h.3m8 1h.3m17-1h.4m9 0h.4" stroke="#ffdf97" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <g id={`${uid}facade`}>
          <path d="M7 0v-108l50-45 49 43V0Z" fill={url("plaster")} />
          <path d="m106-110 25-11V-8l-25 8Z" fill="#8c736e" />
          <path d="m107-66 25-9m-25 29 25-8m-14-58v101" fill="none" stroke="#6f5e61" strokeWidth="3" />
          <ellipse cx="55" cy="-87" rx="48" ry="26" fill={url("glow")} opacity=".6" />
          <path d="M10-3v-109m92 1V-2M12-106l44-39 45 39m-44-39v24m-32 8 9 11m48-11-9 12" fill="none" stroke="#795e58" strokeWidth="4" />
          <use href={ref("chimney")} transform="translate(106 -127) scale(1.3)" />
          <path d="m-3-108 59-56 33-7 51 51-32 13-52-43-54 49Z" fill="#615e71" />
          <path
            d="m-3-110 57-56q2-3 6-3l28-6q4-1 7 3l48 48q3 5-1 7-5 3-8-2-8 5-12 4-8-1-12 5l-3 9q-2 3-3-6l-47-46q-4 0-8 6L8-106q-3 5-7 3-4 1-4-7Z"
            fill={url("snow")}
          />
          <path d="m4-106 48-46m12 1 39 39" fill="none" stroke="#8a6855" strokeWidth="2" />
          <path d="m6-105 46-44m13 0 36 36" fill="none" stroke="#fff0ac" strokeWidth="3.7" strokeDasharray=".5 7" strokeLinecap="round" />
          <path d="M44-115v-8q12-15 24 0v8Z" fill={url("glass")} stroke="#856554" strokeWidth="2.2" />
          <use href={ref("wreath")} transform="translate(56 -120) scale(1.5)" />
          <path d="M20-76v-22q8-9 17 0v22Zm25 0v-24q13-10 26 0v24Zm34 0v-22q9-9 18 0v22Z" fill={url("glass")} stroke="#755c51" strokeWidth="3" />
          <path d="M28-99v23m30-28v28m30-24v24M20-91h17m8-2h26m8 2h18" fill="none" stroke="#a28767" strokeWidth="1.5" />
          <path d="m21-97 5-2-2 11-3 2Zm44-3 4 2v10q-4-2-4-12Zm16 2 4-2-2 9-2 2Z" fill="#fff6d5" opacity=".88" />
          <path d="M118-93l8-3v17l-8 3Z" fill={url("glass")} />
          <path d="m3-70 100-1 31-11v9l-31 13-100 1Z" fill={url("timber")} />
          <path d="M8-73v-8h93v9m-78-7v7m11-7v7m14-7v7m17-7v7m11-7v7m14-7v7" fill="none" stroke="#795e58" strokeWidth="2.4" />
          <use href={ref("garland")} transform="translate(6 -82) scale(.94)" />
          <use href={ref("garland")} transform="translate(55 -82) scale(.94)" />
          <path d="M3-69q22 3 34-1 25 3 42-1l22-1 11-4" fill="none" stroke="#dfecf5" strokeWidth="2.4" />
          <path d="M9-1q25-3 42 0t50-2l23-4" fill="none" stroke="#e6eff4" strokeWidth="3" />
        </g>
        <g id={`${uid}chaletBakery`}>
          <ellipse cx="61" cy="5" rx="69" ry="16" fill={url("glow")} opacity=".77" />
          <path className="village-smoke" d="M103-139q19-7 7-18-11-12 4-16 13-5 7-12 14 9-1 18-10 6 1 15 7 12-18 13Z" fill="#c2d5e9" opacity=".34" />
          <use href={ref("facade")} />
          <path d="M14-52h85v49H14Z" fill="#6f5e59" />
          <path className="village-window-light" d="M19-43h48v34H19Zm55-2h19v37H74Z" fill={url("glass")} />
          <path d="M23-13q1-8 6-7t7 7Zm14 0q3-9 8-6l5 6Zm13 0q3-8 7-7t6 7Z" fill="#bf8450" />
          <path d="M20-30h47m-24-13v34m32-10h17" fill="none" stroke="#937357" strokeWidth="2" />
          <path d="M11-60h91l8 17-6 6-9-4-7 4-10-4-8 4-10-4-8 4-10-4-9 4-9-4-8 4-9-4-7 4-4-4Z" fill="#fff1d7" />
          <path d="M18-60h9l-3 20-8 3-6-3Zm20 0h10l-2 21-5 2-6-4Zm21 0h10l2 20-6 3-6-3Zm22 0h10l8 20-5 2-8-3Z" fill="#be5b52" />
          <path d="M11-60q18-3 31-1 17-2 35 0l25-1" fill="none" stroke="#eef5f5" strokeWidth="3" />
          <path d="m102 0 3-19 14 1 4 19" fill="#574f54" stroke="#b58e6c" strokeWidth="2" />
          <path d="m108-11 6 .5-1 5h-4Zm6 1q5 0 1 3m-9 4h10" fill="none" stroke="#f2d9b2" />
          <use href={ref("planter")} transform="translate(3 0) scale(.93)" />
        </g>
        <g id={`${uid}chaletInn`}>
          <path className="village-smoke village-smoke-inn" d="M19-144q9-8 4-15-5-9 6-16 6-4 4-9 9 8-2 15-7 5-3 13 3 8-9 12Z" fill="#d4e4f4" opacity=".32" />
          <ellipse cx="66" cy="7" rx="62" ry="13" fill={url("glow")} opacity=".58" />
          <g transform="translate(130) scale(-1 1)">
            <use href={ref("facade")} />
            <path d="m83-135 1-13 7-7 11 7-1 15-8 3Z" fill="#af917e" />
            <path d="m80-145 10-13 14 10-3 2-11-7-8 11Z" fill={url("snow")} />
            <path d="m87-145 5-2 3 3v7l-8 2Z" fill={url("glass")} />
            <path d="M30 0v-35q0-18 15-22 16 3 16 22V0Z" fill="#73615d" stroke="#af9382" strokeWidth="4" />
            <path d="M35 0v-33q0-14 10-17 12 3 12 17V0Z" fill="#9b7461" />
            <use href={ref("wreath")} transform="translate(46 -32) scale(1.3)" />
            <path className="village-window-light village-window-inn" d="M74-19v-22q9-10 18 0v22Z" fill={url("glass")} stroke="#755e56" strokeWidth="3" />
            <path d="M83-45v26m-8-12h16" stroke="#95765e" strokeWidth="1.6" />
            <path d="M22-1h45l4 4H18Zm-6 6h56l4 4H11Z" fill="#bed0de" stroke="#f1f5f7" strokeWidth="1.4" />
            <path d="m14-38 8-1-1 9h-6Z" fill="#ffe5a2" stroke="#76665d" strokeWidth="1.5" />
            <path d="m12-38 5-6 7 5Z" fill="#5d5e66" />
            <use href={ref("planter")} transform="translate(9 0) scale(.78)" />
            <use href={ref("planter")} transform="translate(93 0) scale(1.08)" />
          </g>
        </g>
        <g id={`${uid}winterCoat`}>
          <path d="M-3-25q-3 6-4 17 7 4 14 0-1-10-4-17Z" fill="currentColor" />
          <circle cy="-28" r="4" fill="#e8bb95" />
          <path d="M-5-28q-1-8 6-7 4 1 4 5l2 1Z" fill="#475773" />
          <path d="m-4-24 7-2 1 2-2 1 2 5-2 1-3-5-4 1Z" fill="#edd19f" />
          <path d="m2-21 4 5 5-2" fill="none" stroke="currentColor" strokeWidth="3.4" />
          <circle cx="11" cy="-18" r="1.6" fill="#dfb698" />
        </g>
        <g id={`${uid}shopper`}>
          <ellipse cx="1" cy="0" rx="8" ry="1.5" fill="#91abc0" opacity=".65" />
          <path d="m-2-9-2 8-2 1m8-9 2 8 3 1" fill="none" stroke="#404e65" strokeWidth="2.7" />
          <use href={ref("winterCoat")} />
        </g>
        <g id={`${uid}stall`}>
          <ellipse cx="0" cy="1" rx="38" ry="4" fill="#94adbf" opacity=".6" />
          <path d="M-28-47h55v28h-55Z" fill="#af8567" />
          <ellipse cy="-31" rx="31" ry="17" fill={url("glow")} />
          <path d="M-27-45v44m53-44v44" stroke="#7c6257" strokeWidth="3.4" />
          <path d="M-34-46q6-7 27-11l9-6 8 6 18 5 8 8-8 3-8-3-8 3-9-3-8 3-9-3-10 3-9-2Z" fill="currentColor" />
          <path d="m-34-46 9-7 17-5 10-6 9 6 17 5 6 5q-9-4-15-3-5-4-9-2-7-5-11-4-11 6-18 5Z" fill={url("snow")} />
          <path d="M-33-44q33 12 66-1" fill="none" stroke="#fbe1a2" strokeWidth="2.8" strokeDasharray=".4 6" strokeLinecap="round" />
          <path d="M-31-18h62v17h-62Z" fill={url("timber")} />
          <path d="M-30-18h60" stroke="#f6e7cd" strokeWidth="3.5" />
          <path d="M-24-4h49m-48-10h46" stroke="#b49176" strokeWidth="1.1" />
          <path d="M-17-21q-2-8 4-10 6 0 6 10m-11-1h13" fill="#cb8c50" stroke="#e3b581" strokeWidth="1.5" />
          <path d="M8-25h6l-1 5H9Zm9 0h6l-1 5h-4Z" fill="#f3e3cd" />
          <path d="M-3-19q0-8 4-10 5 2 5 10Z" fill="#7e5252" />
          <circle cx="2" cy="-32" r="3.1" fill="#efc8a0" />
          <path d="M-2-33q1-8 6-4l1 3Z" fill="#ece4d2" />
          <use href={ref("garland")} transform="translate(-22 -18) scale(.85 .74)" />
        </g>
      </defs>

      <path d="M-1600 10Q0 16 1600 10v30H-1600Z" fill="#e6f2fa" />
      <path d="M-40 0Q160 15 480 43H-190Q-82 14-40 0Z" fill={url("road")} opacity=".74" />
      <path d="M-266 4h95l-73 39h-104Z" fill={url("road")} opacity=".52" />

      {FRONT_HOUSES.map(([kind, x, y, sc, col]) => (
        <use key={`${kind}${x}`} href={ref(kind)} transform={`translate(${x} ${y}) scale(${sc})`} color={col} />
      ))}

      {/* Bridge + Strolling Couple */}
      <g transform="translate(34 -35)">
        <path d="M-96 0v-42q93-40 185-5V0H29c0-45-55-48-60 0Z" fill="#758398" />
        <path d="M-96-39q96-39 185-5v10Q0-66-96-29Z" fill="#9dacbb" />
        <path d="M-35 0a35 39 0 0 1 70 0h-6c-1-45-55-48-60 0Z" fill="#b5baca" />
        <path d="m-31-13-5-2m10-9-4-3m13-6-3-5m12 2-1-5m12 5 1-4m10 8 3-5m6 12 5-3m-1 13 5-1" fill="none" stroke="#71839d" strokeWidth="1.4" />
        <path d="m-81-22 14-3m5-9 14-2m-31 19 17-3m88-13 12 1m4 11 14 1m-3-14 15 2" fill="none" stroke="#a8b5c4" strokeWidth="1.2" />
        <path d="M-95-42q96-39 184-5" fill="none" stroke="#edf4fa" strokeWidth="4" />
        <path d="M-93-45v-7m20-1v-7m21 1v-7m22 3v-7m23 5v-7m23 6v-7m22 8v-7m22 11v-7m22 13v-7M-95-52q96-38 184-4" fill="none" stroke="#927661" strokeWidth="2.5" />
        <path d="M-95-54q96-38 184-4" fill="none" stroke="#f4f5ed" strokeWidth="2.4" />
        <use href={ref("wreath")} transform="translate(0 -52) scale(1.65)" />
        {[-38, 38].map((lx) => (
          <g key={lx} transform={`translate(${lx} -19)`}>
            <circle r="13" fill={url("glow")} />
            <path d="m-3-3 6 0-1 7h-4Z" fill="#ffdf96" stroke="#65646b" strokeWidth="1.2" />
          </g>
        ))}
      </g>

      <use href={ref("stall")} transform="translate(-86 42) scale(.95)" color="#467769" />
      <use href={ref("stall")} transform="translate(332 42) scale(1.02)" color="#ab5a57" />
      <use href={ref("shopper")} transform="translate(286 47)" color="#527572" />
      <use href={ref("shopper")} transform="translate(-371 12) scale(.81)" color="#b86e58" />
      <use href={ref("shopper")} transform="translate(-356 13) scale(-.74 .74)" color="#526f87" />

      <g className="village-sled-party" transform="translate(70 21)">
        <g className="sled-run">
          <g transform="scale(-.82 .82)" color="#537e7e">
            <ellipse cy="0" rx="8" ry="1.5" fill="#91abc0" opacity=".65" />
            <g fill="none" stroke="#404e65" strokeWidth="2.7">
              <path className="village-step" d="m-2-9-2 8-2 1" />
              <path className="village-step step-other" d="m2-9 2 8 3 1" />
            </g>
            <use href={ref("winterCoat")} />
          </g>
          <path d="M-9-15Q-13-6-19 1" fill="none" stroke="#957764" strokeWidth="1.1" />
          <g className="sled-glide">
            <path d="m-40 3 15 0 6-2m-18 1-1 3m11-3-1 3m-13 0q12 2 23-1" fill="none" stroke="#9a564d" strokeWidth="1.8" />
            <path d="m-36 1 1-8 4-1 4 7Z" fill="#c29455" />
            <circle cx="-32.5" cy="-10" r="2.7" fill="#e6c1a0" />
            <path d="M-36-10q0-6 5-4l2 3Z" fill="#a65c58" />
            <path className="sled-wave" d="m-32-6 3-1 2-4" fill="none" stroke="#bf875a" strokeWidth="2.2" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function VillageSnowGrove() {
  const uid = useId();
  return (
    <svg className="village-grove" viewBox="0 0 132 168" strokeLinejoin="round">
      <defs>
        <linearGradient id={`${uid}bough`} x2=".45" y2="1">
          <stop stopColor="#467c8a" />
          <stop offset=".55" stopColor="#26596e" />
          <stop offset="1" stopColor="#143a51" />
        </linearGradient>
        <linearGradient id={`${uid}snow`} x2=".1" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".48" stopColor="#e5f2fa" />
          <stop offset="1" stopColor="#bad4ea" />
        </linearGradient>
        <g id={`${uid}boughShape`}>
          <path d="M0 0q9-13 24-11 11 1 20 8-12 3-19 10-8 1-11-3-4 6-14-4Z" fill={`url(#${uid}bough)`} />
          <path d="M2-1q10-12 25-9 10 2 17 7-11-1-19 5-7 1-10-3-4 4-13 0Z" fill={`url(#${uid}snow)`} />
        </g>
        <g id={`${uid}pine`}>
          <path d="M5 5Q7 33 4 70q-3 51 2 83l4 8q-6 4-16 0l3-9Q-3 80 1 43Z" fill="#354758" />
          {SNOW_BRANCHES.map(([i, y, sx, sy, rot]) => (
            <use key={y + i} href={`#${uid}boughShape`} transform={`translate(0 ${y}) scale(${sx} ${sy}) rotate(${rot})`} />
          ))}
          <path d="M2 25q-4-5-1-12l2-5q-1-7 2-7 4 0 3 9l2 6q2 5-1 6l-3-2Z" fill={`url(#${uid}snow)`} />
        </g>
      </defs>
      <path d="M4 158q17-8 48-5 21-8 52-7 18 0 34 4-17 7-44 7-32 11-79 9Z" fill="#a6bfd5" opacity=".55" />
      <use href={`#${uid}pine`} transform="translate(101 48) scale(-.63 .63) rotate(-3)" />
      <use href={`#${uid}pine`} transform="translate(40 1) rotate(2)" />
      <path d="M13 160q15-8 31-4l9 4q-22-1-40 3Zm76-10q9-4 17-2l5 2Z" fill="#ecf6fa" />
    </svg>
  );
}

function VillageBench() {
  const uid = useId();
  return (
    <svg className="village-bench" viewBox="0 0 126 100" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <radialGradient id={`${uid}halo`}>
          <stop stopColor="#fff7ca" />
          <stop offset=".22" stopColor="#ffe5a0" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffce81" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}snow`}>
          <stop stopColor="#ffecbc" stopOpacity=".85" />
          <stop offset="1" stopColor="#fce7bd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="45" cy="91" rx="45" ry="7" fill={`url(#${uid}snow)`} />
      <ellipse cx="82" cy="90" rx="39" ry="3.3" fill="#86acc0" opacity=".57" />
      <path d="m54 81-3 8m50-9 3 10m-50-26 2 16m45-17-2 16" stroke="#395a6c" strokeWidth="3" />
      <path d="m51 65 55-1v5l-55 1Zm0 8 55-1v5l-55 1Zm-4 7 61-1 4 3-64 2Z" fill="#9d7065" stroke="#765b58" strokeWidth="1" />
      <path d="m49 65 19-1 10 1 25-2" stroke="#f0f8fc" strokeWidth="2.5" />
      <circle cx="26" cy="22" r="23" fill={`url(#${uid}halo)`} />
      <path d="M26 32v53l-3 4h7l-3-4" fill="#416373" stroke="#385669" strokeWidth="2.4" />
      <path d="m20 15 12 0-2 15-3 3-4-3Z" fill="#ffebad" stroke="#4b6270" strokeWidth="1.7" />
      <path d="m17 15 9-8 10 8Zm4 15 9 0-4 5Z" fill="#426073" />
      <path d="m18 14 8-7 5 3" fill="none" stroke="#e8f6ff" strokeWidth="1.7" />
      <path d="m23 17 1.7 11" stroke="#ffffdc" strokeWidth="1.3" />
      <path d="M21 39q7 5 13-5-2 8-8 9Z" fill="#40776a" />
      <path d="m25 40-4-3v5l4-1 5 2-1-5Zm0 1-3 7m4-7 3 5" fill="#b75b5a" stroke="#ac5758" strokeWidth=".9" />
    </svg>
  );
}

function VillageFence() {
  const uid = useId();
  return (
    <svg className="village-fence" viewBox="0 0 190 84" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <radialGradient id={`${uid}fenceGlow`}>
          <stop stopColor="#ffe7a3" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffdc94" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M3 36Q81 43 191 77l-2 7Q72 54 3 40Z" fill="#a4bed1" opacity=".7" />
      <path d="M6 20q85 10 186 36m-185-23q77 9 184 41" fill="none" stroke="#9b7c68" strokeWidth="4" />
      <path d="M6 18q85 10 186 36" fill="none" stroke="#f4f8fa" strokeWidth="3" />
      <path d="M7 19q16 16 35 5 21 20 46 10 23 22 49 13 23 24 52 15" fill="none" stroke="#46695f" strokeWidth="4.2" />
      {[
        [7, 20, 4],
        [44, 25, 5],
        [89, 35, 6],
        [139, 47, 7],
        [188, 60, 8],
      ].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d={`M${-r / 2} -5h${r}v${5 * r}h${-r}Z`} fill="#80685f" />
          <path d={`M${-r} -5q0-4 ${r}-4t${r} 4Z`} fill="#f5f9fa" />
          <path d="m-1 0-3-2v4l3-1 4 2V-1Z" fill="#b3534d" />
        </g>
      ))}
      <g transform="translate(139 21)">
        <circle r="24" fill={`url(#${uid}fenceGlow)`} />
        <path d="M0 8v17" stroke="#585968" strokeWidth="3" />
        <path d="m-5-6 11-1-2 14h-7Z" fill="#ffe2a1" stroke="#606071" strokeWidth="2" />
        <path d="m-7-6 7-8 8 7Z" fill="#626676" />
        <path d="m-5-7 5-6 3 3" stroke="#e1ebf2" fill="none" strokeWidth="1.5" />
      </g>
      <g transform="translate(51 49)">
        <ellipse cx="1" cy="3" rx="26" ry="3" fill="#a7becf" opacity=".63" />
        <path d="m-19-3 2-10 7 2-1-6 12 4 5-11 4 9 8-4-1 9 10 1-9 6Z" fill="#55796f" />
        <path d="m-17-9 9 1-1-5 6 3 5-2 4-7 3 6 6-1-3 5-5 1-3-3-3 3-7 1Z" fill="#e7f1f4" />
        <path d="m-21-3 38 1-3 8-29-1Z" fill="#9b7765" />
        <path d="M-22-3q10-3 18 0 9-2 22 0" fill="none" stroke="#f6f9fa" strokeWidth="3" />
        <path d="m-11-6 .3 0m3-2 .3 0m15 2 .3 0" stroke="#b75854" strokeWidth="3" />
      </g>
    </svg>
  );
}

function VillageSnowman({ className = "village-snowman" }) {
  const uid = useId();
  const url = (k) => `url(#${uid}${k})`;
  return (
    <svg className={className} viewBox="0 0 136 152" aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <radialGradient id={`${uid}powder`} cx=".34" cy=".22" r=".86">
          <stop stopColor="#fffdf4" />
          <stop offset=".52" stopColor="#f7fcff" />
          <stop offset=".84" stopColor="#d6e9f5" />
          <stop offset="1" stopColor="#a8c6db" />
        </radialGradient>
        <linearGradient id={`${uid}visor`} x1="0" y1=".1" x2=".95" y2=".8">
          <stop stopColor="#9ceded" />
          <stop offset=".34" stopColor="#65a9d7" />
          <stop offset=".68" stopColor="#697db9" />
          <stop offset="1" stopColor="#b8c0ec" />
        </linearGradient>
        <linearGradient id={`${uid}scarf`} x2=".8" y2=".9">
          <stop stopColor="#ffad83" />
          <stop offset=".48" stopColor="#ee7769" />
          <stop offset="1" stopColor="#b84e60" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="141" rx="43" ry="5" fill="#819fbb" opacity=".36" />
      <path d="M37 94q-10 2-16-7" fill="none" stroke="#735c58" strokeWidth="3.5" />
      <path d="M25 89q-6 4-12-4-4-6 0-9 4-3 8 5 1-4 4-3 3 2 0 6Z" fill="#395e82" />
      <path d="m21 90 5-5" stroke="#8bb2cb" strokeWidth="3.4" />
      <path
        d="M31 126c-1-18 7-40 22-46 12-5 25-3 34 7 10 11 16 31 10 43-5 10-19 13-34 13-18 0-31-4-32-17Z"
        fill={url("powder")}
        stroke="#abc7d9"
        strokeWidth=".9"
      />
      <path d="M39 132q17 11 43 4" fill="none" stroke="#c6deed" strokeWidth="2" />
      <g fill="#42627b">
        <ellipse cx="69" cy="106" rx="2.6" ry="2.9" />
        <ellipse cx="69.5" cy="119" rx="2.5" ry="2.8" />
      </g>
      <path d="M52 79c-8 3-12 11-16 16q-5 5-12 3l3 8q8 3 15-5l13-16Z" fill={url("scarf")} />
      <path d="m29 99 3 7m1-8 3 6" fill="none" stroke="#ffe3bb" strokeWidth="1.6" />
      <g className="snowman-look">
        <path
          d="M34 59c1-18 12-29 29-29 19-1 34 11 34 31 1 17-11 29-31 29-19 0-34-11-32-31Z"
          fill={url("powder")}
          stroke="#afcbde"
          strokeWidth=".85"
        />
        <path d="M34 55q-4-17 9-25 14-10 32-4 11 3 17 14" fill="none" stroke="#344e71" strokeWidth="5" />
        <path d="M34 52q28 0 56-13" fill="none" stroke="#587690" strokeWidth="7" />
        <g transform="rotate(-9 65 45)">
          <path
            d="M40 39q9-5 23-4 17-2 27 2 5 2 2 12-2 5-10 6-6 0-12-4-3-3-6 1-4 6-14 5-10-1-11-10-1-5 1-8Z"
            fill={url("visor")}
            stroke="#344d6b"
            strokeWidth="2.8"
          />
          <path d="m48 40-4 9m13-10-7 14m31-15-4 8" fill="none" stroke="#e3fbff" strokeWidth="2.2" opacity=".8" />
        </g>
        <rect x="29" y="50" width="11" height="19" rx="5.5" fill="#354e70" transform="rotate(-13 34 60)" />
        <path d="m33 55 2 8" stroke="#8dbad1" strokeWidth="2.3" />
        <g fill="#30425b">
          <ellipse cx="65" cy="65" rx="2.45" ry="3.15" />
          <ellipse cx="84" cy="60.8" rx="2.4" ry="3.1" />
        </g>
        <g fill="#fff">
          <circle cx="65.8" cy="63.8" r=".85" />
          <circle cx="84.8" cy="59.6" r=".85" />
        </g>
        <g fill="#f4ada0" opacity=".78">
          <ellipse cx="57" cy="71" rx="4.6" ry="2.5" />
          <ellipse cx="91" cy="65.5" rx="3.3" ry="2" />
        </g>
        <path d="M75 65q3-3 13-3 4 0 1 2-7 5-12 6-4-1-2-5Z" fill="#f4a265" />
        <path d="M68 74q5 5 11-.8" fill="none" stroke="#655453" strokeWidth="1.8" />
      </g>
      <path d="M40 80q23 10 45-1 5-2 7 3l1 3q0 5-6 7-23 9-47-2-5-3-3-7 1-3 3-3Z" fill={url("scarf")} />
      <path d="m76 84 2 8m2-9 2.4 8" stroke="#ffe6c4" strokeWidth="1.9" />
      <g className="snowman-toss">
        <path d="M86 97q11 1 18-7" fill="none" stroke="#765f58" strokeWidth="3.7" />
        <path d="M100 90q1-4 4-6 1-6 4-5 3 1 1 5 4 1 9-2 5-2 5 2-1 7-10 10-6 3-13-4Z" fill="#3f678a" stroke="#365676" strokeWidth="1" />
        <path d="m99 89 6 6" fill="none" stroke="#9fc5d9" strokeWidth="3.5" />
        <g className="snowman-snowball">
          <circle cx="115" cy="77" r="7.5" fill={url("powder")} stroke="#9cbdd3" strokeWidth=".9" />
          <path d="m114 73 1.8 7m-5.3-3 7.7-1.8m-6-1.5 4.6 4.7" fill="none" stroke="#8ab5d1" strokeWidth=".95" />
        </g>
      </g>
    </svg>
  );
}

function SnowDrift({ foreground = false }) {
  const uid = useId();
  if (foreground) {
    return (
      <svg className="village-front-drift" viewBox="0 0 900 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id={uid} x2=".17" y2="1">
            <stop stopColor="#fcfdff" />
            <stop offset=".52" stopColor="#eef6f8" />
            <stop offset="1" stopColor="#d6e9f2" />
          </linearGradient>
        </defs>
        <path d="M0 21q70 2 142 29t174 50H0Zm900-12q-91 8-161 45t-154 46h315Z" fill={`url(#${uid})`} />
        <path d="M900 10q-81 7-158 45t-125 40q62-11 127-36t156-43Z" fill="#fff" opacity=".79" />
      </svg>
    );
  }
  return (
    <svg className="village-square" viewBox="0 0 900 220" preserveAspectRatio="none">
      <defs>
        <linearGradient id={uid} x2=".1" y2="1">
          <stop stopColor="#c6d4e7" />
          <stop offset=".19" stopColor="#f5f2e6" />
          <stop offset=".37" stopColor="#edf5f8" />
          <stop offset=".69" stopColor="#cbdfee" />
          <stop offset="1" stopColor="#e5f1f7" />
        </linearGradient>
      </defs>
      <path d="M-10 7Q147 2 290 9t280 0q149-8 340-2v221H-10Z" fill={`url(#${uid})`} />
    </svg>
  );
}

function FallbackFirSvg() {
  const uid = useId();
  return (
    <svg viewBox="-55 -15 110 120">
      <defs>
        <linearGradient id={uid} x2=".9" y2=".55">
          <stop stopColor="#6bbbe8" />
          <stop offset=".53" stopColor="#337dad" />
          <stop offset="1" stopColor="#194667" />
        </linearGradient>
      </defs>
      <path d="m-2 84-2 15q4 3 9-.5L3 84" fill="#70584f" />
      {[0, 1, 2, 3, 4].map((idx) => {
        const w = 39 - 6.5 * idx;
        const y = (4 - idx) * 14;
        return (
          <g key={idx} transform={`translate(0 ${y}) scale(${w / 36} ${(40 - 4 * idx) / 37})`}>
            <path
              d="M0-2Q-8 13-18 18l4 1q-8 10-20 13-6 3 1 4 8 0 15-3-4 5 3 5l13-4q1 5 6 3l9-4q8 4 12 1l9 1q6-2 0-5-16-6-21-16l3 1Q6 7 0-2Z"
              fill={`url(#${uid})`}
            />
            <path
              d="M0-2q-5 12-15 19l4 1q-6 8-15 11 5 1 11-2-2 4 3 2l8-4q0 4 4 2l6-5q2 3 8 3l-3-4 10 4Q8 14 0-2Z"
              fill="#dceff3"
            />
            <path d="M0-2q-3 12-13 20l5-1q-3 5-7 8 7-2 12-8l3 2 3-6Z" fill="#f7fcff" />
          </g>
        );
      })}
      <path d="M-11 36q10 6 23 4m-33 15q16 11 39 6m-47 14q28 9 54 2" fill="none" stroke="#f0c16e" strokeWidth=".9" />
      {[
        [-9, 34],
        [8, 42],
        [-17, 56],
        [14, 60],
        [-23, 77],
        [2, 79],
        [24, 75],
      ].map(([x, y], i) => (
        <circle key={y} cx={x} cy={y} r="2" fill={i % 2 ? "#d95657" : "#ffc86e"} />
      ))}
      <path d="m0-5 1.4 3.6 3.9.2-3 2.6.9 3.7L0 3.1l-3.2 2 .9-3.7-3-2.6 3.9-.2Z" fill="#fff1a8" />
    </svg>
  );
}

export default function WinterBackground({ intro, backdropRef, winter, reading, onArrived }) {
  const firRef = useRef(null);
  const elapsedRef = useRef(0);
  const landscapeRef = useRef(null);
  const projectorRef = useRef(null);
  const fallbackWeatherRef = useRef(null);

  const treeImg = winter?.tree;
  const treeScene = winter?.scene;
  const weather = winter?.weather;
  const [prewarm, setPrewarm] = useState(false);

  useEffect(() => {
    if (!intro) return;
    const go = () => startTransition(() => setPrewarm(true));
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(go);
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(go, 250);
    return () => window.clearTimeout(id);
  }, [intro]);

  useLayoutEffect(() => {
    if (intro) return;
    const root = landscapeRef.current;
    const planes = [...root.querySelectorAll("[data-depth]")].map((node) => ({
      node,
      depth: Number(node.dataset.depth),
    }));
    const treeCanvas = root.querySelector("[data-intro-tree]");
    if (treeCanvas && treeImg) {
      treeCanvas.width = Math.min(treeImg.width, 640);
      treeCanvas.height = Math.round((treeCanvas.width * treeImg.height) / treeImg.width);
      treeCanvas.getContext("2d")?.drawImage(treeImg, 0, 0, treeCanvas.width, treeCanvas.height);
    }
    let settled = false;
    projectorRef.current = {
      project(zoomBlend, dx, dy, cx, cy, arr) {
        if (arr >= 1 && settled) return;
        settled = arr >= 1;
        for (const { node, depth } of planes) {
          if (settled) {
            node.style.removeProperty("transform");
            node.style.removeProperty("opacity");
            continue;
          }
          const e = Math.min(1, Math.max(0, (arr - 0.1 / depth) / 0.67));
          const vis = e > 0 && depth - zoomBlend > 0.12 && !(treeImg && depth === 1);
          node.style.opacity = vis ? e * e * (3 - 2 * e) : 0;
          if (!vis) continue;
          const f = depth / (depth - zoomBlend);
          const tx = (1 - f) * cx - (dx * f) / depth;
          const ty = (1 - f) * cy - (dy * f) / depth;
          node.style.transform = `matrix(${[f, 0, 0, f, tx, ty].join(",")})`;
        }
      },
    };
    if (!weather) fallbackWeatherRef.current = createVillageWeather(backdropRef.current);
    return () => {
      projectorRef.current = null;
      fallbackWeatherRef.current = null;
    };
  }, [intro, treeImg, weather, backdropRef]);

  useLayoutEffect(() => {
    const renderer = weather || fallbackWeatherRef.current;
    if (intro || !renderer) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let rafId;
    let lastTs;
    let ms = treeScene ? 0 : elapsedRef.current;
    let firRect;

    function draw() {
      return treeScene ? treeScene.renderArrival(ms / 1000, firRect, projectorRef.current) : (renderer.render(ms / 1000, firRect), false);
    }

    function handleResize() {
      (treeScene || renderer).resize(window.innerWidth, window.innerHeight);
      firRect = firRef.current.getBoundingClientRect();
      if (!treeScene) projectorRef.current?.project(0, 0, 0, 0, 0, 1);
      draw();
    }

    function tick(now) {
      if (lastTs !== undefined) ms += now - lastTs;
      lastTs = now;
      if (draw()) onArrived();
      else rafId = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(rafId);
      lastTs = undefined;
      if (reduced.matches) {
        if (treeScene) onArrived();
        return;
      }
      if (!document.hidden && !reading) rafId = requestAnimationFrame(tick);
    }

    handleResize();
    sync();
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(rafId);
      if (!treeScene) elapsedRef.current = ms;
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, [intro, treeScene, weather, reading, onArrived]);

  useEffect(() => {
    if (intro || treeScene || reading) return;
    if (matchMedia("(pointer: coarse)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = landscapeRef.current;
    if (!root) return;
    const planes = [...root.querySelectorAll("[data-depth]")].map((node) => ({
      node,
      depth: Number(node.dataset.depth),
    }));
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    function tick() {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      for (const { node, depth } of planes) {
        const shift = (1 / Math.max(0.55, depth)) * 6;
        node.style.translate = `${(curX * shift).toFixed(2)}px ${(curY * shift * 0.55).toFixed(2)}px`;
      }
      if (Math.hypot(targetX - curX, targetY - curY) > 0.002) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    function onMove(e) {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      for (const { node } of planes) node.style.removeProperty("translate");
    };
  }, [intro, treeScene, reading]);

  const aspect = treeImg ? treeImg.width / treeImg.height : 110 / 120;

  return (
    <div
      className={
        "winter-background" +
        (intro ? " winter-intro" : "") +
        (treeImg ? " winter-from-intro" : "") +
        (treeScene ? " winter-arriving" : "")
      }
    >
      {(!intro || prewarm) && (
        <>
          <div className="winter-aurora" aria-hidden="true" />
          <GreetingHeader />
          <div className="winter-landscape" ref={landscapeRef} aria-hidden="true">
            <div className="village-plane" data-depth="4">
              <VillageRoofline />
            </div>
            <div className="village-plane" data-depth="2">
              <SnowDrift />
            </div>
            <div className="village-plane" data-depth="1.35">
              <VillageStreet />
            </div>
            <div className="village-plane" data-depth="1">
              <div className="winter-scene-fir" style={{ aspectRatio: aspect }}>
                {treeImg ? <canvas data-intro-tree="" /> : <FallbackFirSvg />}
              </div>
            </div>
            <div className="village-plane" data-depth="0.9">
              <VillageSnowGrove />
            </div>
            <div className="village-plane" data-depth="0.82">
              <VillageBench />
            </div>
            <div className="village-plane" data-depth="0.72">
              <VillageFence />
            </div>
            <div className="village-plane" data-depth="0.68">
              <VillageSnowman />
            </div>
            <div className="village-plane" data-depth="0.6">
              <SnowDrift foreground />
            </div>
            <div ref={firRef} className="winter-scene-fir" style={{ aspectRatio: aspect }} />
          </div>
        </>
      )}
      <canvas ref={backdropRef} className="intro-tree-scene" aria-hidden="true" />
    </div>
  );
}
