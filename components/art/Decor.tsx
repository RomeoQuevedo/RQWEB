import { useId } from "react";
import { INK, Palm, StripedSun, svgId } from "./primitives";

/** Striped sun and palms for the right side of page headers (sits on the sunset gradient). */
export function PageHeaderArt() {
  const id = `ph-${svgId(useId())}`;
  return (
    <svg viewBox="0 0 560 320" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <StripedSun id={id} cx={360} cy={250} r={120} />
      <rect x="0" y="300" width="560" height="20" fill={INK} opacity="0.85" />
      <Palm x={250} y={330} scale={0.82} color={INK} />
      <Palm x={470} y={330} scale={1.02} flip color={INK} />
      <Palm x={540} y={330} scale={0.66} color={INK} />
    </svg>
  );
}

/** Standalone palm silhouette (for the sunset band). */
export function PalmSilhouette({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-100 -410 320 420" aria-hidden="true" focusable="false">
      <Palm x={0} y={10} scale={1} color="currentColor" />
    </svg>
  );
}
