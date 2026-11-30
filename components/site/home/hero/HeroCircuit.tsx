"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  NOTCH_DIR,
  NOTCH_DROP,
  NOTCH_ROUND,
  notchSlantX,
} from "../../common/notch";
import { HeroXray } from "./HeroXray";

/* Circuit baseline along the bottom of the headline block, plus the hidden
   x-ray board (HeroXray) clipped to the area above it. The line itself has
   no hover effect.

   The line runs in from the left screen edge, drops onto the stats divider
   level, goes straight across, and rises back to the right edge. It is the
   stats' top border on lg+ (the CSS border is kept below lg, where this is
   hidden). Each drop is an exact copy of the navbar notch's slanted side
   (common/notch.ts): same x positions, same slant and depth, and the same
   rounded corners, so the two line up and match. Two mirrored halves meet
   seamlessly in the middle, so the draw-in runs from both edges inward. */

const BASE = { stroke: "white", strokeOpacity: 0.15, strokeWidth: 1.25 };

/** Same depth as the notch's slant. */
const RISE = NOTCH_DROP;

interface Geometry {
  width: number;
}

function baselineHalves({ width }: Geometry) {
  if (!width) return { halves: ["M0 0", "M0 0"], rise: 0 };
  const high = 1; // y of the raised runs (1px headroom for the stroke)
  const low = RISE + 1; // y of the divider level
  const { outer, inner } = notchSlantX(width);
  const [dx, dy] = NOTCH_DIR;
  const r = NOTCH_ROUND;
  const mid = width / 2;
  const edge = Math.min(-2, outer - r - 1);
  const f = (n: number) => n.toFixed(2);

  // Left half as points; the right half is its mirror (x -> width - x).
  // Both corners are rounded exactly like the notch's: the curve starts r
  // before the corner on one segment and ends r after it on the other.
  const half = (mx: (x: number) => number) =>
    [
      `M${f(mx(edge))} ${high}`,
      `H${f(mx(outer - r))}`,
      `Q${f(mx(outer))} ${high} ${f(mx(outer + dx * r))} ${f(high + dy * r)}`,
      `L${f(mx(inner - dx * r))} ${f(low - dy * r)}`,
      `Q${f(mx(inner))} ${f(low)} ${f(mx(inner + r))} ${f(low)}`,
      `H${f(mid)}`,
    ].join(" ");

  return {
    halves: [half((x) => x), half((x) => width - x)],
    rise: RISE,
  };
}

/** lg breakpoint: below it the baseline is hidden (stats keep a CSS border). */
const LG = 1024;

/* Clip for the x-ray board: everything above the baseline, following its
   shape (raised at the edges, dropped in the middle), so the board never
   shows below the line. Below lg the block's own bottom edge is the limit. */
function xrayClip({ width }: Geometry) {
  if (!width || width < LG) return undefined;
  const { outer, inner } = notchSlantX(width);
  const start = `${outer.toFixed(2)}px`;
  const end = `${inner.toFixed(2)}px`;
  const high = `calc(100% - ${RISE}px)`;
  return `polygon(0 0, 100% 0, 100% ${high}, calc(100% - ${start}) ${high}, calc(100% - ${end}) 100%, ${end} 100%, ${start} ${high}, 0 ${high})`;
}

function Baseline({ geometry }: { geometry: Geometry }) {
  const style = BASE;
  const { halves, rise } = baselineHalves(geometry);

  return (
    <svg
      width="100%"
      height={rise + 2}
      className="absolute left-0 hidden overflow-visible lg:block"
      // Puts the divider-level run exactly on the stats' top edge.
      style={{ top: `calc(100% - ${(rise + 0.5).toFixed(2)}px)` }}
    >
      {halves.map((d, i) => (
        <path
          key={i}
          data-divider
          d={d}
          pathLength={1000}
          fill="none"
          stroke={style.stroke}
          strokeOpacity={style.strokeOpacity}
          strokeWidth={style.strokeWidth}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

export function HeroCircuit() {
  const ref = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState<Geometry>({ width: 0 });

  // Track the block's live width (the gutter depends on it).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const { width } = el.getBoundingClientRect();
      if (!width) return;
      setGeometry((g) => (g.width === width ? g : { width }));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      {/* Hidden x-ray board (cursor reveal), only above the baseline. */}
      <HeroXray clipPath={xrayClip(geometry)} />
      <Baseline geometry={geometry} />
    </div>
  );
}
