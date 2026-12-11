import Image from "next/image";
import { useId, type ReactNode } from "react";
import type { Product, ProductIcon, ProductScene } from "@/lib/productTypes";
import {
  ArchWindow,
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
  StripedSun,
  TEAL,
  svgId,
} from "./art/primitives";

type Props = {
  product: Pick<Product, "name" | "colors" | "image">;
  /** `sizes` hint for next/image when a real photo is used */
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/**
 * Product image. Renders the real photo when `product.image` is set (put files in /public/products),
 * otherwise an illustrated Miami/Havana scene tile with the item silhouette and an "RQ" mark.
 */
export function ProductArt({ product, sizes = "(min-width: 1100px) 25vw, (min-width: 768px) 33vw, 50vw", priority, className }: Props) {
  const uid = `pa-${svgId(useId())}`;

  if (product.image) {
    return (
      <div className={`product-art ${className ?? ""}`}>
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes={sizes}
          priority={priority}
          // Admin uploads (/media/…) are served by a route, not from /public, so skip the optimizer
          unoptimized={product.image.startsWith("/media/")}
          style={{ objectFit: "cover" }}
        />
      </div>
    );
  }

  const { bg, accent, icon, scene = "sunset" } = product.colors;

  return (
    <div className={`product-art ${className ?? ""}`}>
      <svg viewBox="0 0 200 200" role="img" aria-label={`${product.name} (illustration)`}>
        <Scene scene={scene} id={uid} />
        <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          {renderIcon(icon, accent, bg)}
        </g>
        {/* RQ sticker mark */}
        <g transform="translate(10 10)">
          <rect width="34" height="22" rx="6" fill={INK} />
          <text x="17" y="17" textAnchor="middle" fontFamily="Big Shoulders Display, sans-serif" fontWeight="900" fontSize="17" fill={GOLD}>
            RQ
          </text>
        </g>
      </svg>
    </div>
  );
}

function Scene({ scene, id }: { scene: ProductScene; id: string }) {
  switch (scene) {
    case "sunset":
      return (
        <>
          <defs>
            <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={DEEP} />
              <stop offset="0.55" stopColor={PINK} />
              <stop offset="1" stopColor={ORANGE} />
            </linearGradient>
          </defs>
          <rect width="200" height="150" fill={`url(#${id}-sky)`} />
          <StripedSun id={id} cx={100} cy={128} r={62} />
          <rect y="148" width="200" height="52" fill={PANEL} />
          <rect y="147" width="200" height="2" fill={PINK} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={100 - (70 - i * 12)} y={156 + i * 9} width={(70 - i * 12) * 2} height="3" rx="1.5" fill={GOLD} opacity={0.6 - i * 0.1} />
          ))}
        </>
      );
    case "night":
      return (
        <>
          <defs>
            <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={INK} />
              <stop offset="1" stopColor={DEEP} />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill={`url(#${id}-sky)`} />
          <Stars seed={13} x0={0} x1={200} y0={0} y1={80} count={16} r={1} />
          <circle cx="160" cy="36" r="14" fill={SAND} opacity="0.85" />
          <Skyline seed={61} x0={0} x1={200} base={176} minH={30} maxH={110} color="#2A1045" windowColors={[PINK, TEAL, GOLD]} windowSize={2.5} />
          <rect y="174" width="200" height="26" fill={INK} />
          <rect y="174" width="200" height="2" fill={TEAL} />
        </>
      );
    case "beach":
      return (
        <>
          <defs>
            <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={PINK} />
              <stop offset="1" stopColor={GOLD} />
            </linearGradient>
          </defs>
          <rect width="200" height="140" fill={`url(#${id}-sky)`} />
          <circle cx="132" cy="118" r="30" fill="#FFE7A0" opacity="0.9" />
          <rect y="128" width="200" height="30" fill={TEAL} opacity="0.85" />
          <path d="M0 136 q25 -5 50 0 t50 0 t50 0 t50 0" fill="none" stroke={SAND} strokeWidth="2" opacity="0.6" />
          <path d="M0 160 Q60 140 120 152 T200 146 V200 H0 Z" fill="#E3A066" />
          <Palm x={20} y={206} scale={0.4} color={INK} />
        </>
      );
    case "havana":
      return (
        <>
          <defs>
            <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={DUSK} />
              <stop offset="0.6" stopColor={DEEP} />
              <stop offset="1" stopColor={PINK} />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill={`url(#${id}-sky)`} />
          <g fill="#3A1757">
            <path d="M120 70 Q144 22 168 70 Z" />
            <rect x="124" y="68" width="40" height="30" />
            <rect x="142" y="20" width="4" height="12" />
          </g>
          {[
            { x: 0, w: 56, top: 92, c: "#7A3E7F" },
            { x: 56, w: 52, top: 78, c: "#B5536F" },
            { x: 108, w: 46, top: 98, c: "#5A2A6E" },
            { x: 154, w: 46, top: 86, c: "#C2645A" },
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={b.top} width={b.w} height={200 - b.top} fill={b.c} />
              {[0, 1].map((col) => (
                <ArchWindow key={col} x={b.x + 8 + col * (b.w / 2)} y={b.top + 12} w={10} h={18} fill={(i + col) % 2 ? GOLD : DUSK} />
              ))}
            </g>
          ))}
          <rect y="176" width="200" height="24" fill="#140822" />
        </>
      );
  }
}

function Mono({ x, y, size, fill }: { x: number; y: number; size: number; fill: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily="Big Shoulders Display, sans-serif" fontWeight="900" fontSize={size} fill={fill} stroke="none">
      RQ
    </text>
  );
}

function starPoints(cx: number, cy: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

/** Item silhouettes, drawn on a 200×200 canvas. Outline (ink stroke) comes from the parent group. */
function renderIcon(icon: ProductIcon, accent: string, detail: string): ReactNode {
  switch (icon) {
    case "tee":
      return (
        <>
          <path d="M70 56 L90 48 Q100 60 110 48 L130 56 L152 78 L136 94 L128 86 L128 156 L72 156 L72 86 L64 94 L48 78 Z" fill={accent} />
          <Mono x={100} y={118} size={26} fill={detail} />
        </>
      );
    case "hoodie":
      return (
        <>
          <path d="M66 66 Q100 44 134 66 L156 80 L162 148 L146 150 L138 104 L138 158 L62 158 L62 104 L54 150 L38 148 L44 80 Z" fill={accent} />
          <path d="M82 64 Q100 86 118 64" fill="none" stroke={detail} strokeWidth="3" />
          <path d="M78 132 H122 L128 150 H72 Z" fill="none" stroke={detail} strokeWidth="2.5" />
          <Mono x={100} y={122} size={20} fill={detail} />
        </>
      );
    case "tank":
      return (
        <>
          <path d="M80 48 L90 48 Q100 74 110 48 L120 48 Q122 74 132 84 L134 158 L66 158 L68 84 Q78 74 80 48 Z" fill={accent} />
          <Mono x={100} y={128} size={22} fill={detail} />
        </>
      );
    case "cap":
      return (
        <>
          <path d="M54 124 Q54 68 100 66 Q146 68 146 124 Z" fill={accent} />
          <path d="M54 122 H150 Q178 124 176 136 Q172 142 150 140 H54 Z" fill={accent} />
          <path d="M60 108 Q100 96 140 108" fill="none" stroke={PINK} strokeWidth="3" />
          <circle cx="100" cy="66" r="4" fill={detail} />
          <Mono x={100} y={102} size={20} fill={detail} />
        </>
      );
    case "lanyard":
      return (
        <>
          <path d="M66 26 L96 112 M134 26 L104 112" stroke={accent} strokeWidth="9" />
          <rect x="90" y="106" width="20" height="12" fill={GOLD} />
          <rect x="70" y="118" width="60" height="62" rx="5" fill={accent} />
          <rect x="88" y="125" width="24" height="5" rx="2" fill={detail} stroke="none" />
          <Mono x={100} y={166} size={22} fill={detail} />
        </>
      );
    case "band":
      return (
        <g fill="none" strokeWidth="11">
          <ellipse cx="100" cy="76" rx="52" ry="16" stroke={PINK} />
          <ellipse cx="100" cy="102" rx="52" ry="16" stroke={accent} />
          <ellipse cx="100" cy="128" rx="52" ry="16" stroke={TEAL} />
        </g>
      );
    case "ring": {
      const posts: [number, number][] = [
        [100, 96],
        [162, 126],
        [100, 156],
        [38, 126],
      ];
      const ropes: [number, string][] = [
        [12, TEAL],
        [22, GOLD],
        [32, PINK],
      ];
      const edges: [number, number][] = [
        [3, 0],
        [0, 1],
        [1, 2],
        [2, 3],
      ];
      return (
        <>
          <path d="M38 126 L100 156 L162 126 L162 140 L100 170 L38 140 Z" fill={DUSK} />
          <path d="M38 126 L100 96 L162 126 L100 156 Z" fill={accent} />
          {edges.map(([a, b], ei) =>
            ropes.map(([h, color]) => (
              <line
                key={`${ei}-${h}`}
                x1={posts[a][0]}
                y1={posts[a][1] - h}
                x2={posts[b][0]}
                y2={posts[b][1] - h}
                stroke={color}
                strokeWidth="2.5"
                opacity={ei < 2 ? 0.65 : 1}
              />
            )),
          )}
          {posts.map(([x, y], i) => (
            <line key={i} x1={x} y1={y} x2={x} y2={y - 38} stroke={SAND} strokeWidth="4" />
          ))}
        </>
      );
    }
    case "pin":
      return (
        <>
          <circle cx="100" cy="102" r="48" fill={accent} />
          <circle cx="100" cy="102" r="39" fill="none" stroke={detail} strokeWidth="3" />
          <polygon points={starPoints(100, 104, 26, 11)} fill={PINK} />
        </>
      );
    case "photo":
      return (
        <g transform="rotate(-5 100 100)">
          <rect x="54" y="38" width="92" height="126" fill={SAND} />
          <rect x="62" y="46" width="76" height="90" fill={accent} stroke="none" />
          <circle cx="100" cy="78" r="13" fill={DUSK} stroke="none" />
          <path d="M72 136 Q74 98 100 96 Q126 98 128 136 Z" fill={DUSK} stroke="none" />
          <path d="M70 152 q8 -12 14 0 t14 0 t14 0 t18 -6" fill="none" stroke={PINK} strokeWidth="2.5" />
        </g>
      );
    case "poster":
      return (
        <g transform="rotate(3 100 100)">
          <rect x="58" y="28" width="84" height="144" fill={accent} />
          <Mono x={100} y={90} size={40} fill={detail} />
          <rect x="70" y="104" width="60" height="6" fill={detail} stroke="none" />
          <rect x="70" y="116" width="44" height="4" fill={detail} opacity="0.7" stroke="none" />
          <rect x="70" y="124" width="52" height="4" fill={detail} opacity="0.7" stroke="none" />
          <path d="M70 154 q8 -12 14 0 t14 0 t14 0 t16 -6" fill="none" stroke={SAND} strokeWidth="2.5" />
        </g>
      );
  }
}
