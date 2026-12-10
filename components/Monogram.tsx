import { useId } from "react";

/** "RQ" monogram sticker in a gold-to-orange gradient — the logo mark. */
export function Monogram({ className = "monogram", title }: { className?: string; title?: string }) {
  const gid = `mg-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE7A0" />
          <stop offset="0.5" stopColor="#FFC94A" />
          <stop offset="1" stopColor="#FF8A3D" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="42" height="42" rx="10" fill="#0E0518" />
      <rect x="1" y="1" width="42" height="42" rx="10" fill="#2A1045" stroke="#0E0518" strokeWidth="2" />
      <text
        x="22"
        y="32"
        textAnchor="middle"
        fontFamily="Big Shoulders Display, sans-serif"
        fontWeight="900"
        fontSize="25"
        fill={`url(#${gid})`}
      >
        RQ
      </text>
    </svg>
  );
}
