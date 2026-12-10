import { useId } from "react";
import {
  ArchWindow,
  ClassicCar,
  DEEP,
  DUSK,
  GOLD,
  INK,
  ORANGE,
  PANEL,
  PINK,
  Palm,
  SAND,
  Skyline,
  Stars,
  StreetLamp,
  StripedSun,
  TEAL,
  rng,
  svgId,
} from "./primitives";

/** Large panel: Miami sunset over the water — striped sun, skyline, reflection, palms. */
export function MiamiSunsetArt() {
  const id = `ms-${svgId(useId())}`;
  const rand = rng(7);
  const reflection = Array.from({ length: 15 }, (_, i) => {
    const y = 534 + i * 17 + i * i * 0.6;
    const w = 300 - i * 15 + (rand() - 0.5) * 40;
    return { y, w, h: 3 + i * 0.5, o: 0.85 - i * 0.045 };
  });
  return (
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={DUSK} />
          <stop offset="0.32" stopColor={DEEP} />
          <stop offset="0.62" stopColor={PINK} />
          <stop offset="0.86" stopColor={ORANGE} />
          <stop offset="1" stopColor={GOLD} />
        </linearGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A1D6B" />
          <stop offset="0.5" stopColor={PANEL} />
          <stop offset="1" stopColor={INK} />
        </linearGradient>
      </defs>

      <rect width="800" height="524" fill={`url(#${id}-sky)`} />
      <Stars seed={3} x0={0} x1={800} y0={0} y1={200} count={40} r={1.6} />

      <StripedSun id={id} cx={400} cy={410} r={178} className="hero__sun" />

      {/* streaky clouds crossing the sun */}
      <g fill={DEEP} opacity="0.55">
        <rect x="150" y="300" width="250" height="8" rx="4" />
        <rect x="430" y="328" width="230" height="6" rx="3" />
        <rect x="90" y="352" width="190" height="5" rx="2.5" />
      </g>

      {/* skyline: far layer then near layer */}
      <Skyline seed={11} x0={0} x1={800} base={524} minH={18} maxH={70} color="#7A2E8A" windowOpacity={0} />
      <Skyline seed={21} x0={0} x1={300} base={524} minH={40} maxH={150} color={PANEL} windowColors={[GOLD, PINK, TEAL]} />
      <Skyline seed={31} x0={520} x1={800} base={524} minH={40} maxH={170} color={PANEL} windowColors={[GOLD, PINK, TEAL]} />
      <Skyline seed={41} x0={300} x1={520} base={524} minH={10} maxH={36} color={PANEL} windowColors={[GOLD]} />

      {/* sea */}
      <rect y="522" width="800" height="278" fill={`url(#${id}-sea)`} />
      <rect y="521" width="800" height="3" fill={PINK} opacity="0.8" />
      <g>
        {reflection.map((b, i) => (
          <rect
            key={i}
            x={400 - b.w / 2}
            y={b.y}
            width={b.w}
            height={b.h}
            rx={b.h / 2}
            fill={i < 6 ? GOLD : i < 10 ? ORANGE : PINK}
            opacity={Math.max(0.15, b.o)}
          />
        ))}
      </g>
      <g stroke={SAND} strokeWidth="2" strokeLinecap="round" opacity="0.18">
        <path d="M40 600 h90 M600 588 h120 M120 680 h70 M560 700 h110 M260 760 h60" />
      </g>

      {/* palms */}
      <Palm x={60} y={812} scale={1.32} />
      <Palm x={150} y={812} scale={0.95} />
      <Palm x={748} y={812} scale={1.22} flip />
    </svg>
  );
}

const FACADES = [
  { x: 0, w: 96, top: 172, color: "#7A3E7F", rows: 2 },
  { x: 96, w: 92, top: 146, color: "#B5536F", rows: 3 },
  { x: 188, w: 88, top: 188, color: "#5A2A6E", rows: 2 },
  { x: 276, w: 124, top: 160, color: "#C2645A", rows: 2 },
];

/** "La Habana" panel: colonial facades with arched windows and a dome at dusk, street lamps, a teal sedan. */
export function HavanaArt() {
  const id = `hv-${svgId(useId())}`;
  const rand = rng(19);
  const street = 334;
  return (
    <svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={DUSK} />
          <stop offset="0.38" stopColor={DEEP} />
          <stop offset="0.72" stopColor={PINK} />
          <stop offset="1" stopColor={ORANGE} />
        </linearGradient>
      </defs>
      <rect width="400" height={street} fill={`url(#${id}-sky)`} />
      <Stars seed={5} x0={0} x1={400} y0={0} y1={110} count={18} />

      {/* dome in the distance */}
      <g fill="#3A1757">
        <rect x="236" y="120" width="74" height="40" />
        <path d="M230 122 Q273 40 316 122 Z" />
        <rect x="266" y="52" width="14" height="18" />
        <rect x="272" y="30" width="2" height="22" />
        <rect x="222" y="118" width="102" height="6" />
      </g>

      {/* facades */}
      {FACADES.map((f, i) => {
        const cols = Math.max(2, Math.floor(f.w / 30));
        const gap = f.w / cols;
        const rowH = (street - f.top - 36) / f.rows;
        return (
          <g key={i}>
            <rect x={f.x} y={f.top} width={f.w} height={street - f.top} fill={f.color} />
            <rect x={f.x} y={f.top} width={f.w} height="7" fill={SAND} opacity="0.35" />
            <rect x={f.x - 2} y={f.top + 7} width={f.w + 4} height="3" fill={INK} opacity="0.35" />
            {Array.from({ length: f.rows }, (_, r) =>
              Array.from({ length: cols }, (_, c) => {
                const lit = rand() > 0.42;
                const wx = f.x + gap * c + gap / 2 - 8;
                const wy = f.top + 18 + r * rowH;
                return (
                  <g key={`${r}-${c}`}>
                    <ArchWindow x={wx} y={wy} w={16} h={Math.min(30, rowH - 12)} fill={lit ? GOLD : DUSK} />
                    <rect x={wx - 4} y={wy + Math.min(30, rowH - 12)} width="24" height="3" fill={INK} opacity="0.6" />
                  </g>
                );
              }),
            )}
          </g>
        );
      })}

      {/* arcade at street level */}
      <g fill={DUSK}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <ArchWindow key={i} x={6 + i * 33} y={street - 34} w={24} h={34} fill={DUSK} />
        ))}
      </g>
      <rect y={street - 38} width="400" height="3" fill={SAND} opacity="0.25" />

      {/* street */}
      <rect y={street} width="400" height={420 - street} fill="#140822" />
      <rect y={street} width="400" height="5" fill={PANEL} />
      <g fill={PINK} opacity="0.25">
        <rect x="40" y="378" width="60" height="3" rx="1.5" />
        <rect x="250" y="392" width="80" height="3" rx="1.5" />
      </g>

      <StreetLamp x={44} y={street + 2} h={96} id={`${id}-l1`} />
      <StreetLamp x={362} y={street + 2} h={96} id={`${id}-l2`} />
      <ClassicCar x={110} y={318} scale={1.05} />
    </svg>
  );
}

/** "Miami" panel: a wrestling ring under spotlights with pink/gold/teal neon ropes, skyline behind. */
export function MiamiRingArt() {
  const id = `mr-${svgId(useId())}`;
  // back-left, back-right, front-right, front-left; post heights shrink with distance
  const posts: { x: number; y: number; h: number }[] = [
    { x: 112, y: 252, h: 56 },
    { x: 288, y: 252, h: 56 },
    { x: 352, y: 306, h: 78 },
    { x: 48, y: 306, h: 78 },
  ];
  const ropes: [number, string][] = [
    [0.32, TEAL],
    [0.62, GOLD],
    [0.92, PINK],
  ];
  const back: [number, number][] = [
    [0, 1],
    [3, 0],
    [1, 2],
  ];
  const front: [number, number][] = [[2, 3]];
  const rope = (a: number, b: number, f: number, color: string, key: string) => {
    const p = posts[a];
    const q = posts[b];
    return (
      <g key={key}>
        <line x1={p.x} y1={p.y - p.h * f} x2={q.x} y2={q.y - q.h * f} stroke={color} strokeWidth="7" opacity="0.3" />
        <line x1={p.x} y1={p.y - p.h * f} x2={q.x} y2={q.y - q.h * f} stroke={color} strokeWidth="2.6" />
      </g>
    );
  };
  const rand = rng(23);
  return (
    <svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={INK} />
          <stop offset="0.5" stopColor={PANEL} />
          <stop offset="1" stopColor={DEEP} />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SAND} stopOpacity="0.5" />
          <stop offset="1" stopColor={SAND} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-mat`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9D8F0" />
          <stop offset="1" stopColor="#C9A8DA" />
        </linearGradient>
      </defs>
      <rect width="400" height="420" fill={`url(#${id}-sky)`} />
      <Stars seed={9} x0={0} x1={400} y0={0} y1={90} count={22} />

      {/* skyline with neon edges */}
      <Skyline seed={51} x0={0} x1={400} base={262} minH={50} maxH={170} color="#24103D" windowColors={[PINK, TEAL, GOLD]} />
      <g fill="none" strokeWidth="2">
        <path d="M30 140 v-20 h26 v20" stroke={PINK} opacity="0.9" />
        <path d="M300 112 l14 -16 l14 16" stroke={TEAL} opacity="0.9" />
        <path d="M200 150 h40" stroke={PINK} opacity="0.8" />
      </g>

      {/* spotlights */}
      <g style={{ mixBlendMode: "screen" }}>
        <polygon points="70,0 96,0 210,300 100,300" fill={`url(#${id}-beam)`} opacity="0.45" />
        <polygon points="187,0 213,0 260,300 140,300" fill={`url(#${id}-beam)`} opacity="0.4" />
        <polygon points="304,0 330,0 300,300 190,300" fill={`url(#${id}-beam)`} opacity="0.45" />
      </g>

      {/* ring: mat, apron, back ropes, posts, front ropes */}
      <polygon points="112,252 288,252 352,306 48,306" fill={`url(#${id}-mat)`} stroke={INK} strokeWidth="2" />
      <ellipse cx="200" cy="280" rx="90" ry="14" fill={SAND} opacity="0.35" />
      <rect x="48" y="306" width="304" height="44" fill={DUSK} stroke={INK} strokeWidth="2" />
      <rect x="48" y="306" width="304" height="4" fill={PINK} />
      <text x="200" y="340" textAnchor="middle" fontFamily="Big Shoulders Display, sans-serif" fontWeight="900" fontSize="26" fill={GOLD}>
        RQ
      </text>
      {back.flatMap(([a, b]) => ropes.map(([f, c]) => rope(a, b, f, c, `b${a}${b}${f}`)))}
      {posts.map((p, i) => (
        <g key={i}>
          <rect x={p.x - 3} y={p.y - p.h} width="6" height={p.h} fill={SAND} stroke={INK} strokeWidth="1.5" />
          <rect x={p.x - 4} y={p.y - p.h * 0.95} width="8" height={p.h * 0.7} rx="2" fill={PINK} opacity="0.9" />
        </g>
      ))}
      {front.flatMap(([a, b]) => ropes.map(([f, c]) => rope(a, b, f, c, `f${a}${b}${f}`)))}

      {/* crowd */}
      <g fill={INK}>
        {Array.from({ length: 22 }, (_, i) => {
          const x = i * 19 + (rand() - 0.5) * 6;
          const y = 378 + rand() * 12;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="9" />
              <rect x={x - 13} y={y + 6} width="26" height="40" rx="10" />
            </g>
          );
        })}
      </g>
      <g fill={TEAL}>
        <circle cx="84" cy="366" r="2" />
        <circle cx="236" cy="370" r="2" />
        <circle cx="330" cy="364" r="2" />
      </g>
    </svg>
  );
}
