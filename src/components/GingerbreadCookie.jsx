import { useId } from "react";

const DEFAULT_COOKIE = { hair: "short", glasses: false, scarf: "berry", photoMode: "face" };

const BODY_TAIL =
  "Q154 123 161 128L170 116C178 104 191 104 198 114 207 127 199 143 184 154 173 162 163 163 155 158Q162 179 157 194L163 209C169 223 161 236 145 237 132 239 122 232 115 222Q111 216 107 222C98 236 85 240 71 235 58 230 55 219 60 207L66 192Q61 175 67 161C55 166 44 161 34 153 23 145 19 134 24 125 30 114 41 112 52 119L62 128Q68 123 77 120Z";
const PATH_DEFAULT = `M77 120C54 113 41 96 41 74 40 38 65 12 104 10 143 7 177 29 181 64 184 92 170 113 147 121${BODY_TAIL}`;
const PATH_HEAD = `M77 120C57 112 46 95 46 74 45 39 67 13 105 10 142 8 172 30 176 65 179 91 168 112 147 121${BODY_TAIL}`;
const PATH_NECK = `M77 120Q111 115 147 121${BODY_TAIL}`;

const HAIR_FRONT = {
  short: "M66 61q-3-30 21-40 22-12 45 0 19 8 23 31-11-1-21-16 1 10 5 14-20-2-30-15-7 15-29 19l5-13q-10 6-14 20Z",
  curly:
    "M65 58q-9-10-1-19-2-13 11-15 3-12 17-10 11-9 22-1 14-7 23 5 14-1 17 12 13 6 7 19 1 9-9 13-10-1-11-13-10 6-18-3-9 9-19 0-10 9-19 0-3 11-12 8Z",
  bob: "M63 83q-9-29 1-49 11-21 38-23 29-4 45 15 15 18 13 48 0 12 6 19-14 2-21-9l1 9q-12-6-11-22 11 4 13-12-17-6-27-27-13 18-46 24-4 17 6 34-10 2-16-9Z",
};

const HAIR_SHINE = {
  short: "M76 41q7-16 22-18m10 1q9 2 15 11",
  curly: "M70 40q-1-8 7-9m10-8q5-5 10-1m10-2q6-3 11 3m12 1q8-1 10 7m5 8q7 1 6 8",
  bob: "M68 66q-4-35 23-43m39 1q15 7 19 22",
};

const HAIR_PHOTO = {
  short:
    "M54 64C51 48 57 32 69 23C83 12 98 13 109 13C133 11 155 21 163 35Q167 42 168 52Q157 46 150 33Q151 38 154 42C142 41 132 34 125 29Q126 34 131 37C119 36 109 30 104 25C96 35 85 40 76 42L81 33Q71 44 62 48L57 63Z",
  curly:
    "M56 56Q51 49 55 42Q50 35 59 29Q59 21 70 20Q77 12 86 15Q95 9 105 14Q115 8 126 14Q137 11 144 18Q154 16 157 25Q168 28 166 37Q173 44 166 52Q159 56 155 48L153 40Q146 42 142 35Q134 38 128 31Q120 36 113 30Q105 36 98 31Q89 39 82 34Q77 42 69 39Q68 47 61 47L59 55Z",
  bob: "M53 86C48 56 57 30 75 21C96 9 126 10 146 21C166 32 169 52 164 71Q162 84 169 91Q159 89 154 80L156 90Q145 83 146 70C158 64 157 48 150 33Q147 37 140 40Q144 33 143 30Q134 38 125 39Q129 35 130 31C118 36 110 31 104 25C95 36 82 40 71 43C62 56 63 74 70 85Q61 83 58 75L58 88Z",
};

const HAIR_PHOTO_SHINE = {
  short: "M64 39Q73 23 90 20M99 18Q111 17 121 24",
  curly:
    "M59 35Q61 27 68 28M74 23Q78 18 84 20M95 18Q100 15 105 19M118 18Q123 15 128 20M140 22Q147 21 150 27",
  bob: "M56 63Q54 36 75 25M86 21Q98 15 111 19",
};

const SCARVES = {
  berry: ["#df5b53", "#a22e36", "#ffe2bd"],
  pine: ["#64aaa0", "#236a64", "#e6f8da"],
  ice: ["#80b6df", "#466fa6", "#e7f8ff"],
};

export function cleanRecipientName(name) {
  const s = typeof name === "string" ? name.trim().normalize("NFC") : "";
  return s === "Noël" || s.toLocaleLowerCase("vi") === "bạn" ? "" : s;
}

function splitNameLines(name) {
  const clean = cleanRecipientName(name);
  if (!clean) return [];
  if (clean.length <= 10 || !clean.includes(" ")) return [clean];
  const parts = clean.split(/\s+/);
  let splitIdx = 1;
  for (let i = 2; i < parts.length; i++) {
    if (
      Math.abs(parts.slice(0, i).join(" ").length - clean.length / 2) <
      Math.abs(parts.slice(0, splitIdx).join(" ").length - clean.length / 2)
    ) {
      splitIdx = i;
    }
  }
  return [parts.slice(0, splitIdx).join(" "), parts.slice(splitIdx).join(" ")];
}

export default function GingerbreadCookie({
  portrait = DEFAULT_COOKIE,
  face,
  name,
  svgRef,
  className,
}) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "") || "cookie";
  const url = (k) => `url(#${uid}${k})`;
  const scarf = SCARVES[portrait.scarf] || SCARVES.berry;
  const hair = HAIR_FRONT[portrait.hair] ? portrait.hair : "short";
  const lines = splitNameLines(name);

  const hasPhoto = Boolean(face && face.trim());
  const isJpegFace = hasPhoto && (face.startsWith("data:image/jpeg;") || /\.(jpe?g)(\?|$)/i.test(face));
  const headPhotoMode = portrait.photoMode === "head" && hasPhoto;
  const clipHeadMode = !headPhotoMode && hasPhoto && !isJpegFace;

  const bodyPath = headPhotoMode ? PATH_NECK : clipHeadMode ? PATH_HEAD : PATH_DEFAULT;
  const photoBox = headPhotoMode ? { x: 33, y: -4, width: 156, height: 130 } : { x: 43, y: 10.333, width: 136, height: 113.333 };

  return (
    <svg
      ref={svgRef}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-13 -32 252 281.25"
      aria-hidden="true"
      focusable="false"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        {isJpegFace && (
          <clipPath id={`${uid}face`}>
            <ellipse cx="111" cy="67" rx="63" ry="52.5" />
          </clipPath>
        )}
        {clipHeadMode && (
          <clipPath id={`${uid}head`}>
            <path d={PATH_HEAD} />
          </clipPath>
        )}
        <radialGradient id={`${uid}dough`} cx=".43" cy=".33" r=".78">
          <stop stopColor="#efb778" />
          <stop offset=".48" stopColor="#d99855" />
          <stop offset=".82" stopColor="#bd743e" />
          <stop offset="1" stopColor="#965633" />
        </radialGradient>
        <radialGradient id={`${uid}blush`}>
          <stop stopColor="#f3a299" />
          <stop offset=".70" stopColor="#e58b80" />
          <stop offset="1" stopColor="#df8877" stopOpacity=".35" />
        </radialGradient>
        <linearGradient id={`${uid}chocolate`} x2=".65" y2="1">
          <stop stopColor="#93593d" />
          <stop offset=".52" stopColor="#70412f" />
          <stop offset="1" stopColor="#512e26" />
        </linearGradient>
        <linearGradient id={`${uid}scarf`} x2=".35" y2="1">
          <stop stopColor={scarf[0]} />
          <stop offset="1" stopColor={scarf[1]} />
        </linearGradient>
        <linearGradient id={`${uid}velvet`} x2=".7" y2="1">
          <stop stopColor="#f37868" />
          <stop offset=".52" stopColor="#d4484b" />
          <stop offset="1" stopColor="#a92c41" />
        </linearGradient>
        <pattern id={`${uid}peppermint`} width="12" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-27)">
          <rect width="12" height="14" fill="#fff3d8" />
          <path d="M0 0h12v5H0z" fill="#be2939" />
        </pattern>
        <pattern id={`${uid}crumbs`} width="19" height="23" patternUnits="userSpaceOnUse">
          <g fill="#82492e" opacity=".23">
            <ellipse cx="3" cy="7" rx=".8" ry=".55" />
            <circle cx="15" cy="17" r=".8" />
            <circle cx="8" cy="20" r=".5" />
          </g>
          <g fill="#fff0c8" opacity=".48">
            <circle cx="7" cy="3" r=".8" />
            <circle cx="12" cy="12" r=".65" />
          </g>
        </pattern>
      </defs>

      <g data-layer="dough">
        <path d={bodyPath} transform="translate(0 2)" fill="#a9663e" stroke="#fff5dc" strokeWidth="7" />
        <path d={bodyPath} fill={url("dough")} stroke="#ae693e" strokeWidth="2.4" />
        <path d={bodyPath} fill={url("crumbs")} />
        <g fill="none" stroke="#ffdfab" strokeWidth="2.1" opacity=".8">
          <path d="M29 132q0-8 7-11m140-7q8-7 15 .2M64 216q0 10 8 14m70 1q8 2 14-5" />
        </g>
      </g>

      <g data-layer="face">
        {(clipHeadMode || headPhotoMode) && (
          <g clipPath={clipHeadMode ? url("head") : undefined}>
            <image href={face} {...photoBox} preserveAspectRatio="xMidYMid slice" />
          </g>
        )}
        {isJpegFace && !headPhotoMode && (
          <>
            <image href={face} x="48" y="14.5" width="126" height="105" clipPath={url("face")} preserveAspectRatio="xMidYMid slice" />
            <ellipse cx="111" cy="67" rx="63" ry="52.5" fill="none" stroke="#ffebc4" strokeWidth="2.6" />
          </>
        )}

        {!isJpegFace && !headPhotoMode && (
          <>
            <g transform={clipHeadMode ? undefined : "translate(111 10) scale(1.28 1.22) translate(-110 -10)"}>
              <path d={clipHeadMode ? HAIR_PHOTO[hair] : HAIR_FRONT[hair]} fill={url("chocolate")} stroke="#955d39" strokeWidth="1.4" />
              <path d={clipHeadMode ? HAIR_PHOTO_SHINE[hair] : HAIR_SHINE[hair]} fill="none" stroke="#c08b68" strokeWidth="2" />
            </g>
            <path
              d="m156 45 1.6 4.5 4.7.4-3.5 3 1.1 4.7-4-2.5-4 2.4 1.1-4.6-3.4-3.1 4.7-.4Z"
              transform={clipHeadMode ? "translate(-6 -17)" : undefined}
              fill="#ffebaa"
              stroke="#b88754"
              strokeWidth="1"
            />
          </>
        )}

        {!hasPhoto && (
          <>
            <g fill={url("blush")}>
              <ellipse cx="68" cy="94" rx="12" ry="7.6" />
              <ellipse cx="155" cy="94" rx="12" ry="7.6" />
            </g>
            <path d="m63 94 2-2m3 3 2-2m81 1 2-2m3 3 2-2" fill="none" stroke="#ffe1c4" strokeWidth="1.6" />
            <g fill="none" stroke="#8a5136" strokeWidth="2.5">
              <path d="M78 69q5-4 10-2m46 .4q6-2.5 10 2.5" />
            </g>
            <g fill="#483028">
              <ellipse cx="84" cy="83" rx="6.7" ry="8.4" />
              <ellipse cx="138" cy="83" rx="6.7" ry="8.4" />
            </g>
            <g fill="#fff9e9">
              <circle cx="82.4" cy="80" r="2.6" />
              <circle cx="136.4" cy="80" r="2.6" />
              <circle cx="86.4" cy="86.8" r="1" />
              <circle cx="140.4" cy="86.8" r="1" />
            </g>
            <ellipse cx="111.5" cy="88.5" rx="3.9" ry="2.5" fill="#c88758" />
            <path d="M102 95q9.5 4 19-.4c-1 8-5 10.7-10 10.7-4.5 0-8-3.5-9-10.3Z" fill="#693a2e" />
            <path d="M106 102q5-4.7 11-.2-5.1 5.1-11 .2Z" fill="#eea399" />
            {portrait.glasses && (
              <g fill="none" stroke="#51404a" strokeWidth="2.8">
                <ellipse cx="84" cy="82" rx="16.5" ry="14" />
                <ellipse cx="138" cy="82" rx="16.5" ry="14" />
                <path d="M100.5 80q10-5.6 21 0m-54-2-9-3m96 3 9-3" />
                <path d="m71 78 3-4m51 4 3-4" stroke="#fff6de" strokeWidth="1.6" />
              </g>
            )}
          </>
        )}
      </g>

      <g data-layer="accessories">

      {/* Santa hat */}
      <g transform="rotate(-11 109 26)">
        <path
          d="M59 28C66 9 80-12 107-20c19-6 34-3 45 9 7 8 13 22 15 34l-8 3c-6-9-14-18-23-21l8 21Z"
          fill={url("velvet")}
          stroke="#fff5dc"
          strokeWidth="3.6"
          paintOrder="stroke"
        />
        <path d="M135 4q8 0 15 6" fill="none" stroke="#ad3544" strokeWidth="2" />
        <path d="M76 7q9-14 23-19" fill="none" stroke="#ffad93" strokeWidth="2.5" />
        <path
          d="M56 26c19-8 64-12 87-7 6 1 7 6 6 11s-4 7-9 6c-24-4-56 0-78 7-5 2-9-1-10-6s-1-9 4-11Z"
          fill="#fff4de"
          stroke="#d9bfa4"
          strokeWidth="1.5"
        />
        <path d="M58 30q17-7 39-9" fill="none" stroke="#fffdf4" strokeWidth="3" />
        <circle cx="165" cy="27" r="9" fill="#fff4de" stroke="#d9bfa4" strokeWidth="1.5" />
        <path d="M160 26q0-3 4-4" fill="none" stroke="#fffdf4" strokeWidth="2.5" />
      </g>

      {/* Scarf */}
      <g transform="translate(-2 20)">
        <path d="M119 105q15 4 23 15l-1 13-6-2-6 3q1-13-15-22Z" fill={url("scarf")} stroke={scarf[1]} strokeWidth="1.7" />
        <path d="M82 96q24 9 54-.6 6-2 8 4.6 2 6-5 9-32 13-59 0-6-3-4-8 1-5 6-5Z" fill={url("scarf")} stroke={scarf[1]} strokeWidth="1.5" />
        <g fill="none" stroke={scarf[2]} strokeWidth="2.6">
          <path d="m85 100-3 5m13-3-3 6m13-4-3 6m15-6-4 6m15-9-4 7m13-10-3 6m-4 18 6-2m-3 8 6-2" />
        </g>
      </g>

      {/* Icing cuffs */}
      <g fill="none" stroke="#fdf1ce" strokeWidth="4">
        <path d="M33 145q7 2 7-4t6-5q7 1 7-5m115-7q-1 6 5 6t5 6q0 6 6 5" />
        <path d="M64 209q5-5 10 0t10 1q5-4 11 0m34-1q5 4 10-1t10-1q5 4 9-1" />
      </g>

      {/* Candy cane */}
      <g transform="rotate(12 187 128)">
        <path
          d="M182 163V88a16 16 0 0 1 32 0v4a5 5 0 0 1-10 0v-4a6 6 0 0 0-12 0v75a5 5 0 0 1-10 0Z"
          fill={url("peppermint")}
          stroke="#fff5dc"
          strokeWidth="3"
          paintOrder="stroke"
        />
        <path d="M184.5 158V88q0-9 7-12" fill="none" stroke="#fff" opacity=".55" strokeWidth="1.6" />
      </g>

      {/* Piped recipient name */}
      <g
        transform="rotate(-4 111 163)"
        fill="#fff9db"
        stroke="#9d613c"
        strokeWidth="2"
        paintOrder="stroke"
        textAnchor="middle"
        fontFamily="'Segoe Print', 'Bradley Hand', 'Snell Roundhand', cursive"
        fontWeight="bold"
      >
        {lines.map((line, i) => (
          <text
            key={i}
            x="110"
            y={(lines.length === 1 ? 172 : 161) + 16 * i}
            fontSize={lines.length === 1 ? 22 : 16}
            textLength={line.length > (lines.length === 1 ? 6 : 8) ? 74 : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {line}
          </text>
        ))}
      </g>

        {/* Heart button */}
        <path d="M111 198q-13-8-7-13 4-3 7 2 4-6 8-2 5 5-8 13Z" fill={scarf[1]} stroke="#ffe8bf" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
