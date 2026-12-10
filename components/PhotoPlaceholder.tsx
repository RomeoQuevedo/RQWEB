import { useId } from "react";
import { DEEP, DUSK, GOLD, INK, ORANGE, PINK, Palm, SAND, StripedSun, svgId } from "./art/primitives";

/**
 * Illustrated portrait placeholder. Swap for next/image once a real photo exists, e.g.
 * <Image src="/romeo-portrait.jpg" alt="Romeo Quevedo" fill sizes="(min-width: 900px) 40vw, 100vw" />
 */
export function PhotoPlaceholder({ label = "Portrait of Romeo Quevedo (placeholder)" }: { label?: string }) {
  const id = `pp-${svgId(useId())}`;
  return (
    <div className="photo-frame">
      <svg viewBox="0 0 400 500" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={DUSK} />
            <stop offset="0.4" stopColor={DEEP} />
            <stop offset="0.75" stopColor={PINK} />
            <stop offset="1" stopColor={ORANGE} />
          </linearGradient>
        </defs>
        <rect width="400" height="500" fill={`url(#${id}-sky)`} />
        <StripedSun id={id} cx={200} cy={300} r={130} />
        <rect y="380" width="400" height="120" fill={DUSK} />
        <rect y="378" width="400" height="3" fill={PINK} />
        <Palm x={60} y={520} scale={0.6} flip color={INK} />
        <Palm x={340} y={520} scale={0.6} color={INK} />
        {/* wrestler silhouette, arms raised */}
        <g fill={INK}>
          <circle cx="200" cy="232" r="30" />
          <path d="M140 500 L148 330 Q152 290 200 286 Q248 290 252 330 L260 500 Z" />
          <path d="M152 300 L96 200 L118 188 L172 284 Z" />
          <path d="M248 300 L304 200 L282 188 L228 284 Z" />
        </g>
        <text x="200" y="470" textAnchor="middle" fontFamily="Big Shoulders Display, sans-serif" fontWeight="900" fontSize="56" fill={GOLD} stroke={INK} strokeWidth="2">
          RQ
        </text>
        <text x="200" y="492" textAnchor="middle" fontFamily="Barlow, sans-serif" fontSize="13" fill={SAND}>
          Photo coming soon
        </text>
      </svg>
    </div>
  );
}
