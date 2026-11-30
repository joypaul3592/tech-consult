"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";

/* Hidden "x-ray" circuit board behind the headline block (clipped to the
   area above the circuit baseline by HeroCircuit). A dense PCB layout
   (chips, parallel trace buses, pads, vias, dot grid) is generated once,
   deterministically, and cached as an SVG data URL, so cursor movement only
   moves a CSS mask and never re-renders the artwork. useHeroMotion writes
   --mx/--my on the hero and fades [data-hero-xray] in while the pointer is
   over it; only a soft circle around the cursor is ever visible.
   Generated only on devices with a fine pointer (no cost on touch). */

const W = 1920;
const H = 1200;
const PITCH = 24;
const COLS = W / PITCH;
const ROWS = H / PITCH;
const INK = "#ffe3d6";

/** 8 grid directions, clockwise from east. Odd indices are diagonals. */
const DIRS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

type Node = [number, number];

/** Small seeded PRNG so the board is identical on every visit. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const px = (n: number) => n * PITCH + PITCH / 2;

function buildBoard(): string {
  const rand = mulberry32(20261124);
  const between = (a: number, b: number) =>
    a + Math.floor(rand() * (b - a + 1));
  const used = new Uint8Array(COLS * ROWS);
  const diagonals = new Set<number>();
  const at = (x: number, y: number) => y * COLS + x;
  const inside = (x: number, y: number) =>
    x >= 1 && y >= 1 && x < COLS - 1 && y < ROWS - 1;
  const free = (x: number, y: number) => inside(x, y) && !used[at(x, y)];

  const traces: string[] = [];
  const pads: string[] = [];
  const vias: string[] = [];
  const chips: string[] = [];

  /** Can we step from (x,y) by direction d without collisions/crossings? */
  const canStep = (x: number, y: number, d: number) => {
    const [dx, dy] = DIRS[d];
    if (!free(x + dx, y + dy)) return false;
    if (d % 2 === 1) {
      const square = at(Math.min(x, x + dx), Math.min(y, y + dy));
      if (diagonals.has(square)) return false;
    }
    return true;
  };

  const take = (x: number, y: number, d: number) => {
    const [dx, dy] = DIRS[d];
    if (d % 2 === 1)
      diagonals.add(at(Math.min(x, x + dx), Math.min(y, y + dy)));
    used[at(x + dx, y + dy)] = 1;
  };

  /** Random walk with momentum and 45-degree turns; returns the step dirs. */
  const walk = (sx: number, sy: number, dir: number, maxLen: number) => {
    const steps: number[] = [];
    let x = sx;
    let y = sy;
    let d = dir;
    for (let i = 0; i < maxLen; i++) {
      // Turn ±45° now and then; diagonals tend to straighten back out.
      const turnChance = d % 2 === 1 ? 0.45 : 0.14;
      if (i > 1 && rand() < turnChance) d = (d + (rand() < 0.5 ? 1 : 7)) % 8;
      if (!canStep(x, y, d)) {
        const alt = (d + (rand() < 0.5 ? 1 : 7)) % 8;
        if (!canStep(x, y, alt)) break;
        d = alt;
      }
      take(x, y, d);
      x += DIRS[d][0];
      y += DIRS[d][1];
      steps.push(d);
    }
    return steps;
  };

  /** Replays a step list from a start node, stopping at the first collision. */
  const replay = (sx: number, sy: number, steps: number[]) => {
    if (!free(sx, sy)) return [];
    used[at(sx, sy)] = 1;
    const done: number[] = [];
    let x = sx;
    let y = sy;
    for (const d of steps) {
      if (!canStep(x, y, d)) break;
      take(x, y, d);
      x += DIRS[d][0];
      y += DIRS[d][1];
      done.push(d);
    }
    return done;
  };

  /** Emits a polyline (corners only) plus its end decorations. */
  const emit = (
    start: Node,
    steps: number[],
    opts: { startCap?: "via" | "none"; lead?: Node } = {},
  ) => {
    if (steps.length < 3) return;
    const corners: Node[] = [start];
    let [x, y] = start;
    steps.forEach((d, i) => {
      x += DIRS[d][0];
      y += DIRS[d][1];
      if (i === steps.length - 1 || steps[i + 1] !== d) corners.push([x, y]);
    });
    const head = opts.lead
      ? `M${opts.lead[0]} ${opts.lead[1]} L${px(start[0])} ${px(start[1])}`
      : `M${px(start[0])} ${px(start[1])}`;
    traces.push(
      head +
        corners
          .slice(1)
          .map(([cx, cy]) => ` L${px(cx)} ${px(cy)}`)
          .join(""),
    );
    const [ex, ey] = corners[corners.length - 1];
    if (rand() < 0.3) {
      vias.push(`<circle cx="${px(ex)}" cy="${px(ey)}" r="4.5"/>`);
      vias.push(`<circle cx="${px(ex)}" cy="${px(ey)}" r="1.6"/>`);
    } else {
      pads.push(`<circle cx="${px(ex)}" cy="${px(ey)}" r="3.2"/>`);
    }
    if (opts.startCap === "via") {
      pads.push(`<circle cx="${px(start[0])}" cy="${px(start[1])}" r="2.4"/>`);
    }
  };

  /* ---------- Chips with pins fanning out ---------- */
  let chipNo = 1;
  for (let attempt = 0; attempt < 400 && chipNo <= 14; attempt++) {
    const w = between(3, 7);
    const h = between(2, 4);
    const x0 = between(3, COLS - w - 4);
    const y0 = between(3, ROWS - h - 4);
    let clear = true;
    for (let y = y0 - 2; y <= y0 + h + 2 && clear; y++)
      for (let x = x0 - 2; x <= x0 + w + 2 && clear; x++)
        if (used[at(x, y)]) clear = false;
    if (!clear) continue;

    // Reserve body + 1-node margin.
    for (let y = y0 - 1; y <= y0 + h + 1; y++)
      for (let x = x0 - 1; x <= x0 + w + 1; x++) used[at(x, y)] = 1;

    const left = px(x0);
    const top = px(y0);
    chips.push(
      `<rect x="${left}" y="${top}" width="${w * PITCH}" height="${h * PITCH}" rx="3"/>`,
      `<circle cx="${left + 7}" cy="${top + 7}" r="2"/>`,
      `<text x="${left + (w * PITCH) / 2}" y="${top + (h * PITCH) / 2 + 3}">U${chipNo}</text>`,
    );

    // Pins on the long sides; each pin leads a trace away from the chip.
    for (let i = 1; i < w; i++) {
      for (const [edgeY, pinY, dir] of [
        [y0, y0 - 1, 6],
        [y0 + h, y0 + h + 1, 2],
      ] as const) {
        const x = x0 + i;
        chips.push(
          `<rect class="pin" x="${px(x) - 2}" y="${px(edgeY) - (dir === 6 ? 5 : 0)}" width="4" height="5"/>`,
        );
        // The pin node is already reserved by the margin; walk out from it.
        if (rand() < 0.75) {
          const steps = walk(x, pinY, dir, between(4, 22));
          emit([x, pinY], steps, { lead: [px(x), px(edgeY)] });
        }
      }
    }
    chipNo++;
  }

  /* ---------- Free buses: a lead trace plus parallel followers ---------- */
  for (let attempt = 0; attempt < 900; attempt++) {
    const sx = between(1, COLS - 2);
    const sy = between(1, ROWS - 2);
    if (!free(sx, sy)) continue;
    const dir = [0, 2, 4, 6][between(0, 3)];
    used[at(sx, sy)] = 1;
    const steps = walk(sx, sy, dir, between(6, 34));
    if (steps.length < 3) continue;
    emit([sx, sy], steps, { startCap: "via" });

    // Followers offset perpendicular to the starting direction.
    const [pxDir, pyDir] = DIRS[(dir + 2) % 8];
    const side = rand() < 0.5 ? 1 : -1;
    const followers = between(0, 3);
    for (let k = 1; k <= followers; k++) {
      const fx = sx + pxDir * k * side;
      const fy = sy + pyDir * k * side;
      const done = replay(fx, fy, steps);
      emit([fx, fy], done, { startCap: "via" });
    }
  }

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<defs><pattern id="g" width="${PITCH}" height="${PITCH}" patternUnits="userSpaceOnUse">`,
    `<circle cx="${PITCH / 2}" cy="${PITCH / 2}" r="0.9" fill="${INK}" fill-opacity="0.22"/></pattern></defs>`,
    `<rect width="100%" height="100%" fill="url(#g)"/>`,
    `<g fill="none" stroke="${INK}" stroke-opacity="0.7" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">`,
    traces.map((d) => `<path d="${d}"/>`).join(""),
    `</g>`,
    `<g fill="${INK}" fill-opacity="0.05" stroke="${INK}" stroke-opacity="0.75" stroke-width="1.2" font-family="ui-monospace,monospace" font-size="9" text-anchor="middle">`,
    chips
      .join("")
      .replace(
        /<text /g,
        `<text fill="${INK}" fill-opacity="0.6" stroke="none" `,
      )
      .replace(
        /class="pin"/g,
        `fill="${INK}" fill-opacity="0.7" stroke="none"`,
      ),
    `</g>`,
    `<g fill="#9b1b06" stroke="${INK}" stroke-opacity="0.85" stroke-width="1.2">${pads.join("")}</g>`,
    `<g fill="none" stroke="${INK}" stroke-opacity="0.6" stroke-width="1.1">${vias.join("")}</g>`,
    `</svg>`,
  ].join("");
  return svg;
}

let cachedUrl: string | null = null;

/** CSS url() of the board as an SVG data URL, built once. */
function boardUrl() {
  cachedUrl ??= `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildBoard())}")`;
  return cachedUrl;
}

/** Scan sweep (no-cursor top-to-bottom scan) is switched off for now.
    Set to true to bring it back; nothing else needs to change. */
const SCAN_SWEEP_ENABLED = false;

/* Scan sweep timing, in seconds. */
const SWEEP_DURATION = 5;
const SWEEP_PAUSE = 4;
/** Peak visibility of the board inside the scan band. */
const SWEEP_STRENGTH = 0.45;

/** `clipPath` limits the board to the area above the circuit baseline. */
export function HeroXray({ clipPath }: { clipPath?: string }) {
  const [ready, setReady] = useState<{ cursor: boolean } | null>(null);
  const sweepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    // Nothing to show without a fine pointer while the scan is off.
    if (!fine.matches && !SCAN_SWEEP_ENABLED) return;
    // Built after mount (client only) so it never bloats the server HTML.
    // The scan runs everywhere; the cursor x-ray needs a fine pointer.
    const id = requestAnimationFrame(() => {
      boardUrl();
      setReady({ cursor: fine.matches });
    });
    return () => cancelAnimationFrame(id);
  }, []);

  /* Scan sweep, no cursor needed: a soft horizontal band moves slowly from
     the top of the hero down to the baseline, and the board shows faintly only inside
     it, like an x-ray scanner passing over. It then rests and repeats.
     Paused while the hero is off screen. */
  useEffect(() => {
    const el = sweepRef.current;
    if (!SCAN_SWEEP_ENABLED || !el || !ready) return;

    // Band travels from fully above the top edge to fully below the bottom.
    const bandH = () => el.offsetHeight * SWEEP_BAND;
    const sweep = gsap.fromTo(
      el,
      { "--sweep-y": () => `${-bandH()}px` },
      {
        "--sweep-y": () => `${el.offsetHeight}px`,
        duration: SWEEP_DURATION,
        ease: "sine.inOut",
        repeat: -1,
        repeatDelay: SWEEP_PAUSE,
        repeatRefresh: true, // re-read the height each pass (resizes)
        delay: 3, // after the hero's entrance
      },
    );

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) sweep.resume();
      else sweep.pause();
    });
    io.observe(el);

    return () => {
      io.disconnect();
      sweep.kill();
    };
  }, [ready]);

  if (!ready) return null;
  const image = boardUrl();

  return (
    <>
      {SCAN_SWEEP_ENABLED && (
        <div
          ref={sweepRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: image, clipPath, ...SWEEP_MASK }}
        />
      )}

      {ready.cursor && (
        <div
          data-hero-xray
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-0"
          style={{ backgroundImage: image, clipPath, ...XRAY_MASK }}
        />
      )}
    </>
  );
}

/* Three mask layers, top first:
   1. CURSOR  - soft circle at --mx/--my: only this area is revealed.
   2. DIM     - soft ellipse over the text block (--dim-x/y/w/h, measured by
                useHeroMotion): fully opaque at the centre, DIM_EDGE towards
                its rim, then fading out.
   3. FULL    - fully opaque.
   FULL "exclude" DIM gives 1 everywhere, 0 at the text's centre and only
   ~(1 - DIM_EDGE) around it; CURSOR "intersect" limits it to the cursor.
   So the board shows normally around the cursor, but only faintly behind
   the headline and copy. */
// Board visibility behind the text: 0% at the centre, ~5% towards the rim.
const DIM_EDGE = 0.95;
const CURSOR = `radial-gradient(circle 240px at var(--mx, -999px) var(--my, -999px), #000 0%, rgb(0 0 0 / 0.55) 40%, transparent 100%)`;
const DIM = `radial-gradient(closest-side, #000 0%, #000 35%, rgb(0 0 0 / ${DIM_EDGE}) 75%, transparent 100%)`;
const FULL = `linear-gradient(#000, #000)`;

const XRAY_MASK: CSSProperties = {
  maskImage: `${CURSOR}, ${DIM}, ${FULL}`,
  maskSize: `100% 100%, var(--dim-w, 0px) var(--dim-h, 0px), 100% 100%`,
  maskPosition: `0 0, var(--dim-x, 0px) var(--dim-y, 0px), 0 0`,
  maskRepeat: "no-repeat",
  maskComposite: "intersect, exclude",
  WebkitMaskImage: `${CURSOR}, ${DIM}, ${FULL}`,
  WebkitMaskSize: `100% 100%, var(--dim-w, 0px) var(--dim-h, 0px), 100% 100%`,
  WebkitMaskPosition: `0 0, var(--dim-x, 0px) var(--dim-y, 0px), 0 0`,
  WebkitMaskRepeat: "no-repeat",
  // Safari's legacy names for intersect / exclude.
  WebkitMaskComposite: "source-in, xor",
};

/* Scan sweep: the same three-layer recipe, with a soft horizontal band
   (SWEEP_BAND of the height, positioned at --sweep-y by GSAP) in place of
   the cursor circle. The band peaks at SWEEP_STRENGTH, so the board stays
   faint even at its centre, and the text dimming still applies. */
const SWEEP_BAND = 0.35;
const SWEEP = `linear-gradient(180deg, transparent 0%, rgb(0 0 0 / ${SWEEP_STRENGTH}) 50%, transparent 100%)`;

const SWEEP_MASK: CSSProperties = {
  maskImage: `${SWEEP}, ${DIM}, ${FULL}`,
  maskSize: `100% ${SWEEP_BAND * 100}%, var(--dim-w, 0px) var(--dim-h, 0px), 100% 100%`,
  maskPosition: `0 var(--sweep-y, -9999px), var(--dim-x, 0px) var(--dim-y, 0px), 0 0`,
  maskRepeat: "no-repeat",
  maskComposite: "intersect, exclude",
  WebkitMaskImage: `${SWEEP}, ${DIM}, ${FULL}`,
  WebkitMaskSize: `100% ${SWEEP_BAND * 100}%, var(--dim-w, 0px) var(--dim-h, 0px), 100% 100%`,
  WebkitMaskPosition: `0 var(--sweep-y, -9999px), var(--dim-x, 0px) var(--dim-y, 0px), 0 0`,
  WebkitMaskRepeat: "no-repeat",
  WebkitMaskComposite: "source-in, xor",
};
