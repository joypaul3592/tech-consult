import React from "react";
import { cn } from "@/lib/utils";
import {
  NOTCH_HEIGHT,
  NOTCH_MAX_W,
  NOTCH_ROUND,
  NOTCH_SLANT,
  NOTCH_STRIP,
} from "./notch";

/* The navbar "notch" outline, shared so other places can hang the exact
   same shape: a thin strip along the top and a trapezoid below it, wider
   at the top. The slanted sides are fixed-size SVG wedges (so the rounded
   corners never stretch) around a plain centre box. Each wedge rounds two
   corners: the concave one where the slant meets the strip, and the convex
   one at the bottom. Everything fills with currentColor. */

const WEDGE_W = NOTCH_SLANT + NOTCH_ROUND * 2;
const WEDGE_PATH = (() => {
  const H = NOTCH_HEIGHT;
  const S = NOTCH_STRIP;
  const R = NOTCH_ROUND;
  // Slant runs from J (meets the strip) down to C (meets the bottom edge).
  const len = Math.hypot(NOTCH_SLANT, H - S);
  const [dx, dy] = [NOTCH_SLANT / len, (H - S) / len];
  const J = [R, S];
  const C = [R + NOTCH_SLANT, H];
  const f = (n: number) => +n.toFixed(2);
  const p1 = [f(C[0] - dx * R), f(C[1] - dy * R)];
  const p3 = [f(J[0] + dx * R), f(J[1] + dy * R)];
  return [
    `M0 0 H${WEDGE_W} V${H}`,
    `Q${C[0]} ${C[1]} ${p1[0]} ${p1[1]}`, // rounded bottom corner
    `L${p3[0]} ${p3[1]}`,
    `Q${J[0]} ${J[1]} 0 ${S}`, // rounded corner into the strip
    "Z",
  ].join(" ");
})();

export function NotchWedge({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WEDGE_W} ${NOTCH_HEIGHT}`}
      width={WEDGE_W}
      height={NOTCH_HEIGHT}
      fill="currentColor"
      className={cn("shrink-0", className)}
    >
      <path d={WEDGE_PATH} />
    </svg>
  );
}

/** The full notch: strip, wedge, centre, wedge, strip. `children` go in the
    centre box (the navbar puts its content there). */
export function NotchShape({
  className,
  centerClassName,
  children,
}: {
  className?: string;
  centerClassName?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("flex w-full items-start", className)}>
      {/* Top strip, left of the notch */}
      <div className="h-1.5 min-w-0 flex-1 bg-current" />

      <div className="flex w-full" style={{ maxWidth: NOTCH_MAX_W }}>
        {/* -1px overlaps hide sub-pixel seams between the pieces. */}
        <NotchWedge className="-mr-px" />
        <div className={cn("h-16 min-w-0 flex-1 bg-current", centerClassName)}>
          {children}
        </div>
        <NotchWedge className="-ml-px -scale-x-100" />
      </div>

      {/* Top strip, right of the notch */}
      <div className="h-1.5 min-w-0 flex-1 bg-current" />
    </div>
  );
}
