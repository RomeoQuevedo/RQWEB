// Reusable SVG pieces for the illustrated "Miami x Havana" art. All original drawings.

export const INK = "#0E0518";
export const DUSK = "#1B0B2E";
export const PANEL = "#2A1045";
export const DEEP = "#6A2C91";
export const PINK = "#FF2E88";
export const ORANGE = "#FF8A3D";
export const GOLD = "#FFC94A";
export const TEAL = "#19D3C5";
export const SAND = "#FFF1E0";

/** Small deterministic RNG so server and client render identical "random" windows and stars. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function svgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** Palm tree silhouette. Base of the trunk sits at (x, y); natural height ≈ 390 * scale. */
export function Palm({
  x,
  y,
  scale = 1,
  flip = false,
  color = INK,
}: {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} fill={color}>
      <path d="M-12 0 C -2 -100, 22 -200, 52 -302 L 68 -298 C 42 -198, 20 -100, 14 0 Z" />
      <path d="M60 -300 C 110 -334, 168 -326, 210 -280 C 166 -300, 112 -302, 62 -294 Z" />
      <path d="M60 -300 C 16 -344, -44 -342, -88 -298 C -44 -316, 8 -310, 58 -294 Z" />
      <path d="M60 -300 C 82 -364, 126 -394, 178 -384 C 126 -372, 92 -346, 64 -296 Z" />
      <path d="M60 -300 C 38 -372, -4 -402, -46 -396 C -4 -382, 28 -350, 56 -296 Z" />
      <path d="M60 -300 C 104 -290, 136 -250, 146 -196 C 124 -244, 98 -274, 62 -294 Z" />
      <path d="M60 -300 C 18 -284, -14 -248, -24 -196 C -2 -244, 24 -276, 58 -294 Z" />
      <circle cx="60" cy="-296" r="9" />
    </g>
  );
}

/** Retro sun with horizontal cut-out stripes on its lower half. */
export function StripedSun({
  id,
  cx,
  cy,
  r,
  className,
}: {
  id: string;
  cx: number;
  cy: number;
  r: number;
  className?: string;
}) {
  const stripes = Array.from({ length: 6 }, (_, i) => ({
    y: cy + r * (0.12 + i * 0.16),
    h: r * (0.025 + i * 0.022),
  }));
  return (
    <g className={className}>
      <defs>
        <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE7A0" />
          <stop offset="0.4" stopColor={GOLD} />
          <stop offset="0.75" stopColor={ORANGE} />
          <stop offset="1" stopColor={PINK} />
        </linearGradient>
        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x={cx - r} y={cy - r} width={r * 2} height={r * 2}>
          <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill="#fff" />
          {stripes.map((s, i) => (
            <rect key={i} x={cx - r} y={s.y} width={r * 2} height={s.h} fill="#000" />
          ))}
        </mask>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.18} fill={GOLD} opacity="0.18" />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-sun)`} mask={`url(#${id}-mask)`} />
    </g>
  );
}

/** Row of tower silhouettes with a scatter of lit windows. */
export function Skyline({
  seed,
  x0,
  x1,
  base,
  minH,
  maxH,
  color,
  windowColors = [GOLD, PINK],
  windowOpacity = 0.75,
  windowSize = 3,
}: {
  seed: number;
  x0: number;
  x1: number;
  base: number;
  minH: number;
  maxH: number;
  color: string;
  windowColors?: string[];
  windowOpacity?: number;
  windowSize?: number;
}) {
  const rand = rng(seed);
  const towers: { x: number; w: number; h: number; spire: boolean }[] = [];
  let x = x0;
  while (x < x1) {
    const w = Math.round(14 + rand() * 30);
    const h = Math.round(minH + rand() * (maxH - minH));
    towers.push({ x, w, h, spire: rand() > 0.82 });
    x += w + (rand() > 0.7 ? 3 : 0);
  }
  const windows: { x: number; y: number; c: string }[] = [];
  for (const t of towers) {
    const cols = Math.max(1, Math.floor((t.w - 4) / (windowSize * 2.4)));
    const rows = Math.floor((t.h - 6) / (windowSize * 2.6));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (rand() > 0.22) continue;
        windows.push({
          x: t.x + 3 + c * windowSize * 2.4,
          y: base - t.h + 5 + r * windowSize * 2.6,
          c: windowColors[Math.floor(rand() * windowColors.length)],
        });
      }
    }
  }
  return (
    <g>
      <g fill={color}>
        {towers.map((t, i) => (
          <g key={i}>
            <rect x={t.x} y={base - t.h} width={t.w} height={t.h} />
            {t.spire && <rect x={t.x + t.w / 2 - 1} y={base - t.h - 14} width="2" height="14" />}
          </g>
        ))}
      </g>
      <g opacity={windowOpacity}>
        {windows.map((w, i) => (
          <rect key={i} x={w.x} y={w.y} width={windowSize} height={windowSize} fill={w.c} />
        ))}
      </g>
    </g>
  );
}

/** Scattered small stars for night skies. */
export function Stars({ seed, x0, x1, y0, y1, count, r = 1.4 }: { seed: number; x0: number; x1: number; y0: number; y1: number; count: number; r?: number }) {
  const rand = rng(seed);
  return (
    <g fill={SAND}>
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cx={x0 + rand() * (x1 - x0)} cy={y0 + rand() * (y1 - y0)} r={r * (0.5 + rand())} opacity={0.35 + rand() * 0.5} />
      ))}
    </g>
  );
}

/** Arched window: rectangle topped with a half circle. (x, y) is the top-left of the arch box. */
export function ArchWindow({ x, y, w, h, fill }: { x: number; y: number; w: number; h: number; fill: string }) {
  const r = w / 2;
  return <path d={`M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h} Z`} fill={fill} />;
}

/** 1950s two-tone sedan, facing right. Natural size ≈ 190 × 62. */
export function ClassicCar({ x, y, scale = 1, body = TEAL }: { x: number; y: number; scale?: number; body?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="95" cy="60" rx="96" ry="5" fill={INK} opacity="0.55" />
      {/* body + tail fin */}
      <path
        d="M2 42 Q2 30 18 28 L30 26 L34 16 L40 26 L52 25 Q64 8 86 7 L120 7 Q138 9 150 25 L174 27 Q188 29 190 40 L190 48 Q190 53 184 53 L8 53 Q2 53 2 48 Z"
        fill={body}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* white roof (two-tone) */}
      <path d="M56 25 Q66 10 86 9 L120 9 Q136 11 147 25 Z" fill={SAND} stroke={INK} strokeWidth="2" />
      {/* windows */}
      <path d="M64 24 Q71 14 86 13 L101 13 L101 24 Z" fill={DEEP} />
      <path d="M105 13 L119 13 Q132 14 140 24 L105 24 Z" fill={DEEP} />
      {/* chrome trim */}
      <path d="M12 38 L182 38" stroke={SAND} strokeWidth="2" opacity="0.85" />
      <rect x="180" y="40" width="10" height="5" rx="1" fill={SAND} />
      <rect x="2" y="40" width="9" height="5" rx="1" fill={PINK} />
      {/* headlight glow */}
      <circle cx="187" cy="35" r="3" fill={GOLD} />
      <circle cx="187" cy="35" r="9" fill={GOLD} opacity="0.25" />
      {/* wheels */}
      {[42, 150].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="53" r="11" fill={INK} />
          <circle cx={cx} cy="53" r="5" fill={SAND} />
        </g>
      ))}
    </g>
  );
}

/** Street lamp with a soft glow. (x, y) is the foot of the pole. */
export function StreetLamp({ x, y, h = 90, id }: { x: number; y: number; h?: number; id: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={GOLD} stopOpacity="0.7" />
          <stop offset="1" stopColor={GOLD} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y - h} r="26" fill={`url(#${id}-glow)`} />
      <rect x={x - 2} y={y - h} width="4" height={h} fill={INK} />
      <path d={`M${x - 8} ${y - h + 2} L${x + 8} ${y - h + 2} L${x + 5} ${y - h - 10} L${x - 5} ${y - h - 10} Z`} fill={INK} />
      <rect x={x - 5} y={y - h - 8} width="10" height="7" fill={GOLD} />
      <rect x={x - 6} y={y - 6} width="12" height="6" fill={INK} />
    </g>
  );
}
