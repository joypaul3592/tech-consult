/* Geometry of the navbar "notch", shared with the hero's circuit baseline so
   the baseline's drop is an exact copy of the notch's sides: same slant,
   same depth, same rounded corners, at the same x positions.

   The notch is NOTCH_MAX_W wide (full width below that), centred. A thin
   strip (NOTCH_STRIP) runs along the top; each slanted side runs
   NOTCH_SLANT across and NOTCH_HEIGHT - NOTCH_STRIP down. Each side's SVG
   wedge starts NOTCH_ROUND before its slant, and both corners of a slant
   are rounded by NOTCH_ROUND (a quadratic curve controlled at the corner). */

export const NOTCH_MAX_W = 1344; // 84rem
export const NOTCH_HEIGHT = 64; // h-16
export const NOTCH_STRIP = 6; // h-1.5
export const NOTCH_SLANT = 40;
export const NOTCH_ROUND = 10;

/** Vertical run of a slant. */
export const NOTCH_DROP = NOTCH_HEIGHT - NOTCH_STRIP;

/** Unit vector along a slant, pointing down and inward (left side). */
export const NOTCH_DIR = (() => {
  const len = Math.hypot(NOTCH_SLANT, NOTCH_DROP);
  return [NOTCH_SLANT / len, NOTCH_DROP / len] as const;
})();

/** x of the left slant's top (outer) and bottom (inner) ends, in px. */
export function notchSlantX(viewportWidth: number) {
  const left = Math.max(0, (viewportWidth - NOTCH_MAX_W) / 2);
  const outer = left + NOTCH_ROUND;
  return { outer, inner: outer + NOTCH_SLANT };
}
