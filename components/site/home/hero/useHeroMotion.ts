"use client";

import { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Seconds each rotating headline word stays on screen. */
const WORD_HOLD = 2.4;

interface ParsedStat {
  num: number;
  decimals: number;
  suffix: string;
}

function parseStat(raw: string): ParsedStat | null {
  const match = raw.match(/^([\d.]+)(.*)$/);
  if (!match) return null;
  return {
    num: parseFloat(match[1]),
    decimals: (match[1].split(".")[1] ?? "").length,
    suffix: match[2],
  };
}

const formatStat = (value: number, stat: ParsedStat) =>
  `${value.toFixed(stat.decimals)}${stat.suffix}`;

/**
 * All hero motion: split-character headline reveal, baseline
 * draw-in, rotating eyebrow word, cursor x-ray reveal,
 * magnetic CTA, scroll-scrubbed parallax,
 * velocity-reactive marquee and stat counters.
 *
 * Elements opt in through data-* hooks, so the markup stays declarative.
 * With prefers-reduced-motion everything renders in its final state.
 */
export function useHeroMotion(rootRef: RefObject<HTMLElement | null>) {
  useGSAP(
    (_context, contextSafe) => {
      const root = rootRef.current;
      if (!root || !contextSafe) return;

      const q = <T extends Element = HTMLElement>(sel: string) =>
        gsap.utils.toArray<T>(sel, root);

      // The content block ships hidden (no flash before hydration); every
      // path below must make it visible.
      const head = q("[data-hero-head]");

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(head, { visibility: "visible" });
        return;
      }

      /** Cursor reveal waits until the entrance has mostly played. */
      let litReady = false;

      /* ---------- Initial states (set before first paint) ---------- */
      const words = q("[data-rotator-word]");
      const statValues = q("[data-stat-value]");
      const stats = q("[data-hero-stat]");

      // Paths carry pathLength=1000, so one dash of 1000 = the whole line.
      const dividers = q<SVGPathElement>("[data-divider]");
      gsap.set(dividers, { strokeDasharray: 1000, strokeDashoffset: 1000 });
      gsap.set(words.slice(1), { yPercent: 110, autoAlpha: 1 });
      gsap.set(stats, { autoAlpha: 0, y: 32 });
      statValues.forEach((el) => {
        const stat = parseStat(el.dataset.statValue ?? "");
        if (stat) el.textContent = formatStat(0, stat);
      });

      /* ---------- Entrance ---------- */
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.addLabel("reveal", 0.1);

      // (The content itself enters via the scroll timeline further down.)
      tl
        // Baseline draws in from both screen edges and meets in the middle.
        .to(
          dividers,
          { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" },
          "reveal+=0.4",
        )
        .add(() => {
          litReady = true;
        }, "reveal+=1.6");

      /* ---------- Stats: reveal + count up when they scroll in ---------- */
      tl.add(
        contextSafe(() => {
          ScrollTrigger.create({
            trigger: q("[data-hero-stats]")[0],
            start: "top 92%",
            once: true,
            onEnter: contextSafe(() => {
              gsap.to(stats, {
                autoAlpha: 1,
                y: 0,
                duration: 1,
                stagger: 0.08,
                ease: "expo.out",
              });
              statValues.forEach((el, i) => {
                const stat = parseStat(el.dataset.statValue ?? "");
                if (!stat) return;
                const o = { v: 0 };
                gsap.to(o, {
                  v: stat.num,
                  duration: 2,
                  delay: i * 0.08,
                  ease: "power3.out",
                  onUpdate: () => {
                    el.textContent = formatStat(o.v, stat);
                  },
                });
              });
            }),
          });
        }),
        "reveal+=0.5",
      );

      /* ---------- Rotating headline word ---------- */
      let wordIndex = 0;
      const wordCall = gsap
        .delayedCall(WORD_HOLD, function cycle() {
          const current = words[wordIndex];
          wordIndex = (wordIndex + 1) % words.length;
          const next = words[wordIndex];
          gsap.to(current, {
            yPercent: -110,
            duration: 0.8,
            ease: "expo.inOut",
            overwrite: true,
          });
          gsap.fromTo(
            next,
            { yPercent: 110 },
            { yPercent: 0, duration: 0.8, ease: "expo.inOut", overwrite: true },
          );
          wordCall.restart(true);
        })
        .pause();
      if (words.length > 1) tl.add(() => wordCall.restart(true), "reveal+=1");

      /* ---------- Ambient loops ---------- */
      // The top glow stays horizontally centred (it only breathes up/down
      // and in size); the corner shade may drift.
      q("[data-hero-glow]").forEach((glow, i) => {
        gsap.to(glow, {
          x: i ? -60 : 0,
          y: i ? -40 : 60,
          scale: 1.12,
          duration: 9 + i * 3,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });

      /* ---------- Marquee: constant drift, speeds up with scroll ---------- */
      const track = q("[data-marquee-track]")[0];
      if (track) {
        const loop = gsap.to(track, {
          xPercent: -50,
          ease: "none",
          duration: 40,
          repeat: -1,
        });
        ScrollTrigger.create({
          trigger: track,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? loop.resume() : loop.pause()),
          onUpdate: (self) => {
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 5);
            gsap.to(loop, {
              timeScale: boost,
              duration: 0.25,
              overwrite: true,
              onComplete: () => {
                gsap.to(loop, {
                  timeScale: 1,
                  duration: 1.2,
                  ease: "power2.out",
                });
              },
            });
          },
        });
      }

      /* ---------- Pointer: circuit parallax, magnetic CTA ---------- */
      const removers: Array<() => void> = [];
      const listen = <K extends keyof HTMLElementEventMap>(
        el: HTMLElement,
        type: K,
        fn: (e: HTMLElementEventMap[K]) => void,
      ) => {
        el.addEventListener(type, fn);
        removers.push(() => el.removeEventListener(type, fn));
      };

      /* ---------- Text area the circuit board stays faint behind ---------- */
      // Both board layers (cursor x-ray and ambient lines) fade right down
      // behind the text block: publish the block's area (union of
      // [data-xray-dim], in hero coordinates) as --dim-x/y/w/h for HeroXray's
      // masks. Padded so the soft ellipse covers the text. Re-measured after
      // the entrance and on scroll/resize, since the block moves.
      const dimEls = q("[data-xray-dim]");
      const measureDim = () => {
        if (!dimEls.length) return;
        const r = root.getBoundingClientRect();
        let left = Infinity;
        let top = Infinity;
        let right = -Infinity;
        let bottom = -Infinity;
        for (const el of dimEls) {
          const b = el.getBoundingClientRect();
          left = Math.min(left, b.left);
          top = Math.min(top, b.top);
          right = Math.max(right, b.right);
          bottom = Math.max(bottom, b.bottom);
        }
        const w = (right - left) * 1.45 + 120;
        const h = (bottom - top) * 1.55 + 80;
        const cx = (left + right) / 2 - r.left;
        const cy = (top + bottom) / 2 - r.top;
        root.style.setProperty("--dim-x", `${cx - w / 2}px`);
        root.style.setProperty("--dim-y", `${cy - h / 2}px`);
        root.style.setProperty("--dim-w", `${w}px`);
        root.style.setProperty("--dim-h", `${h}px`);
      };
      let dimFrame = 0;
      const queueDim = () => {
        if (!dimFrame)
          dimFrame = requestAnimationFrame(() => {
            dimFrame = 0;
            measureDim();
          });
      };
      measureDim();
      tl.add(measureDim, "reveal+=1.6");
      window.addEventListener("resize", queueDim);
      window.addEventListener("scroll", queueDim, { passive: true });
      removers.push(() => {
        cancelAnimationFrame(dimFrame);
        window.removeEventListener("resize", queueDim);
        window.removeEventListener("scroll", queueDim);
      });

      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        // The hidden x-ray board is masked to a circle at --mx/--my (set on
        // the hero, in hero coordinates, and inherited). A softly lagging
        // proxy drives it so the reveal trails the cursor. The x-ray mounts
        // after hydration, so it is looked up lazily.
        const glowLayers = () =>
          [root.querySelector<HTMLElement>("[data-hero-xray]")].filter(
            (el): el is HTMLElement => !!el,
          );
        const glow = { x: -999, y: -999 };
        const paintGlow = () => {
          root.style.setProperty("--mx", `${glow.x}px`);
          root.style.setProperty("--my", `${glow.y}px`);
        };
        const glowEase = {
          duration: 0.5,
          ease: "power3.out",
          onUpdate: paintGlow,
        };
        const glowX = gsap.quickTo(glow, "x", glowEase);
        const glowY = gsap.quickTo(glow, "y", glowEase);
        let glowOn = false;
        const lastClient = { x: 0, y: 0 };

        // Scrolling with a still cursor: keep the reveal under the cursor.
        const onScroll = () => {
          if (!glowOn) return;
          measureDim();
          const r = root.getBoundingClientRect();
          glowX(lastClient.x - r.left);
          glowY(lastClient.y - r.top);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        removers.push(() => window.removeEventListener("scroll", onScroll));

        listen(root, "pointermove", (e) => {
          lastClient.x = e.clientX;
          lastClient.y = e.clientY;
          if (!litReady) return;
          const r = root.getBoundingClientRect();
          const lx = e.clientX - r.left;
          const ly = e.clientY - r.top;
          if (!glowOn) {
            // Start the glow under the cursor instead of sweeping in.
            glowOn = true;
            measureDim();
            glowX(lx, lx);
            glowY(ly, ly);
            gsap.to(glowLayers(), {
              opacity: 1,
              duration: 0.5,
              overwrite: true,
            });
          } else {
            glowX(lx);
            glowY(ly);
          }
        });
        listen(root, "pointerleave", () => {
          glowOn = false;
          gsap.to(glowLayers(), { opacity: 0, duration: 0.6, overwrite: true });
        });

        q("[data-magnetic]").forEach((el) => {
          const spring = { duration: 0.6, ease: "elastic.out(1, 0.45)" };
          const mx = gsap.quickTo(el, "x", spring);
          const my = gsap.quickTo(el, "y", spring);
          listen(el, "pointermove", (e) => {
            const r = el.getBoundingClientRect();
            mx((e.clientX - (r.left + r.width / 2)) * 0.3);
            my((e.clientY - (r.top + r.height / 2)) * 0.4);
          });
          listen(el, "pointerleave", () => {
            mx(0);
            my(0);
          });
        });
      }

      /* ---------- Content: one timeline for load, scroll and reload ----------
         A single "exit" timeline describes the content leaving in layers:
         - the whole block drifts up slower than the page (parallax)
         - pill and eyebrow lift off first; the eyebrow's letters spread
         - the two title lines part sideways while every word tips back in
           3D, blurs and slides up out of its line mask, edges first
         - copy, CTAs and the "Led by" row follow, blurring/shrinking out
         - the stat columns stay put while their text fades and blurs out
         It is never played on its own; its progress is driven:
         - load / reload: from 1 (gone) eased back to the current scroll
           position, so the entrance is exactly the scroll-up animation, and a
           reload half-way down settles in the right state
         - scroll: smoothly follows the scroll position both ways (0 at the
           top of the page, 1 once the hero has scrolled away). */
      const exit = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      {
        const pick = (name: string) => q(`[data-exit="${name}"]`);
        const [line1, line2] = q("[data-hero-line]");
        const titleWords = q("[data-hero-word]");
        gsap.set(titleWords, {
          transformOrigin: "50% 100%",
          transformPerspective: 800,
        });

        exit
          .to(head, { y: () => -root.offsetHeight * 0.12, duration: 1 }, 0)
          .to(
            pick("pill"),
            { yPercent: -140, opacity: 0, filter: "blur(6px)", duration: 0.3 },
            0,
          )
          .to(
            pick("eyebrow"),
            {
              yPercent: -160,
              opacity: 0,
              letterSpacing: "0.6em",
              duration: 0.35,
            },
            0.03,
          )
          .to(line1, { xPercent: -7, duration: 0.6 }, 0.05)
          .to(line2, { xPercent: 7, duration: 0.6 }, 0.05)
          .to(
            titleWords,
            {
              yPercent: -70,
              rotationX: 60,
              opacity: 0,
              filter: "blur(10px)",
              duration: 0.4,
              stagger: { each: 0.035, from: "edges" },
            },
            0.1,
          )
          .to(
            pick("lede"),
            { yPercent: -60, opacity: 0, filter: "blur(8px)", duration: 0.35 },
            0.16,
          )
          .to(
            pick("cta"),
            { yPercent: -40, scale: 0.9, opacity: 0, duration: 0.3 },
            0.22,
          )
          .to(pick("meta"), { yPercent: -60, opacity: 0, duration: 0.25 }, 0.26)
          // Stat columns stay put (their borders must stay joined to the
          // baseline); only their text fades and blurs out, column by column.
          .to(
            q("[data-hero-stat] > *"),
            {
              opacity: 0,
              filter: "blur(6px)",
              yPercent: -12,
              duration: 0.35,
              stagger: 0.02,
            },
            0.4,
          );
      }

      // Start "gone", then reveal the (still invisible) block.
      exit.progress(1);
      gsap.set(head, { visibility: "visible" });

      let settled = false;
      const follow = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          if (!settled) return; // the load animation owns it until done
          gsap.to(exit, {
            progress: self.progress,
            duration: 0.8,
            ease: "power3.out",
            overwrite: true,
          });
        },
      });

      // Load / reload: ease back from "gone" to the current scroll state.
      gsap.to(exit, {
        progress: follow.progress,
        duration: 2,
        delay: 0.15,
        ease: "power3.out",
        onComplete: () => {
          settled = true;
          // Catch up if the page scrolled (or was restored) meanwhile.
          gsap.to(exit, {
            progress: follow.progress,
            duration: 0.6,
            ease: "power3.out",
            overwrite: true,
          });
        },
      });

      return () => {
        removers.forEach((remove) => remove());
        wordCall.kill();
        gsap.killTweensOf(words);
      };
    },
    { scope: rootRef },
  );
}
