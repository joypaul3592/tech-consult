"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRightIcon } from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { BlogPost } from "@/types/portfolio";
import { Container } from "../common/primitives";
import { NotchShape } from "../common/NotchShape";
import { smoothScrollTo } from "../common/SmoothScroll";
import { ArtFX } from "./ArtFX";
import { BlogPostModal } from "./BlogPostModal";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface BlogSectionProps {
  posts: BlogPost[];
}

/* Insights, on the brand --hero background:
   - Header like the other sections, then a row of pill tabs (one per
     guide) with previous / next arrows.
   - A white panel holding a horizontal accordion: every guide is a narrow
     column (number on top, label running up the side); the selected one
     widens to show its title, excerpt, link and artwork. Columns ease
     open/closed (flex-grow); the new content then rises in out of a blur,
     a disc grows behind the title and the artwork wipes up.
   - On lg the pills + panel pin while scrolling and the guides open one
     after another (scroll progress picks the open column); the pills and
     arrows then scroll to their guide instead of switching directly.
   - Below lg only the selected guide is shown, switched by the pills and
     arrows.
   Reduced motion: no animation. */

const PEACH = "#ffc9b5";
const TITLE = "Notes from the bench.";

const IMG = (name: string) => encodeURI(`/assets/service/${name}.png`);
const INSIGHT = (n: number, time: string) =>
  encodeURI(`/assets/Insights/ChatGPT Image Nov 25, 2026, ${time} PM-${n}.png`);
/* Category → artwork. The three Insights collages come first; the service
   renders cover any other category. */
const CATEGORY_IMAGES: [RegExp, string][] = [
  [/pc|build|desktop/i, INSIGHT(1, "04_06_11")],
  [/laptop/i, INSIGHT(2, "04_06_12")],
  [/network|wi-?fi/i, INSIGHT(3, "04_06_13")],
  [/cctv|security/i, IMG("Graphite CCTV Camera with Glowing Shield Panels-6")],
  [/phone|mobile/i, IMG("Graphite Smartphone in Warm Gradient Glow-3")],
  [/repair/i, IMG("Terracotta Laptop Repair Workshop-1")],
];
const imageFor = (category: string) =>
  CATEGORY_IMAGES.find(([re]) => re.test(category))?.[1] ??
  IMG("Floating Download Dashboard Gear-3");

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-hero";
const panelFocus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hero focus-visible:ring-inset";

const pad = (n: number) => String(n).padStart(2, "0");

const formatDate = (d: string) => {
  const date = new Date(d);
  return Number.isNaN(date.getTime())
    ? d
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
};

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function ArrowButton({
  dir,
  onClick,
}: {
  dir: "prev" | "next";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "prev" ? "Previous guide" : "Next guide"}
      className={cn(
        "group flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-white hover:bg-white hover:text-hero",
        focusRing,
      )}
    >
      <ArrowRightIcon
        className={cn(
          "size-4 transition-transform",
          dir === "prev"
            ? "rotate-180 group-hover:-translate-x-0.5"
            : "group-hover:translate-x-0.5",
        )}
      />
    </button>
  );
}

/* ---------- Section ---------- */
export const BlogSection: React.FC<BlogSectionProps> = ({ posts }) => {
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [current, setCurrent] = useState(0);

  const published = posts.filter((p) => p.isPublished);
  const total = published.length;
  const index = Math.min(current, Math.max(0, total - 1));

  /* Set while the lg scroll-driven pin is active (see useInsightsMotion). */
  const stageST = useRef<ScrollTrigger | null>(null);

  const go = (i: number) => {
    const st = stageST.current;
    if (st) {
      const n = Math.max(0, Math.min(total - 1, i));
      smoothScrollTo(st.start + ((n + 0.5) / total) * (st.end - st.start));
      return;
    }
    setCurrent((i + total) % total);
  };

  /* Phones: keep the active pill in view inside the scrolling pill row.
     Scrolls the row only (scrollIntoView would also move the page). */
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = tabsRef.current;
    const tab = row?.children[index] as HTMLElement | undefined;
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left, behavior: "smooth" });
  }, [index]);

  /* Pills: arrow keys move between guides (roving tabs). */
  const onTabKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step || !total) return;
    e.preventDefault();
    const next = (index + step + total) % total;
    go(next);
    rootRef.current
      ?.querySelector<HTMLElement>(`#insight-tab-${published[next].id}`)
      ?.focus();
  };

  /* Switching guides: the opened column's content rises out of a blur,
     the disc grows behind the title and the artwork wipes up. Skipped on
     mount (the scroll reveal covers it) and on StrictMode's repeat run. */
  const shown = useRef(index);
  useGSAP(
    () => {
      if (shown.current === index) return;
      shown.current = index;
      const panel = panelRef.current;
      if (!panel || reduced()) return;
      const open = panel.querySelector(`[data-in-item="${index}"]`);
      if (!open) return;
      const $ = (sel: string) => open.querySelectorAll(sel);

      gsap
        .timeline({ delay: 0.25, defaults: { ease: "power3.out" } })
        .fromTo(
          $("[data-in-blob]"),
          { scale: 0 },
          { scale: 1, duration: 0.7, ease: "back.out(1.6)" },
          0,
        )
        .from(
          $("[data-in-reveal]"),
          {
            y: 28,
            opacity: 0,
            filter: "blur(8px)",
            duration: 0.6,
            stagger: 0.08,
            clearProps: "filter",
          },
          0.05,
        )
        .fromTo(
          $("[data-in-art]"),
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out" },
          0.1,
        )
        .fromTo(
          $("[data-in-art-img]"),
          { scale: 1.25 },
          { scale: 1, duration: 1.1, ease: "expo.out" },
          0.1,
        );
    },
    { dependencies: [index], scope: panelRef },
  );

  useInsightsMotion(rootRef, total, setCurrent, stageST);

  if (total === 0) return null;

  return (
    <section
      id="blog"
      ref={rootRef}
      className="relative isolate scroll-mt-0 overflow-hidden bg-hero pt-28 pb-20 text-white lg:pt-44 lg:pb-32"
    >
      {/* Notch cap: the page background hangs into the section in the exact
          shape of the navbar notch (same slant, depth and corners, same x
          positions), so the two line up when the navbar passes over it.
          scroll-mt-0: jumping here lands the cap exactly under the navbar. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 text-background"
      >
        <NotchShape />
      </div>

      {/* Ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-60 -left-40 size-[44rem] rounded-full bg-white/10 blur-[140px]" />
        <div className="absolute -right-40 -bottom-60 size-[40rem] rounded-full bg-black/25 blur-[130px]" />
      </div>

      <Container>
        {/* ---------- Header ---------- */}
        <div className="max-w-3xl">
          <p
            className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] uppercase"
            style={{ color: PEACH }}
          >
            <span className="text-white/55 tabular-nums">06</span>
            <span
              data-in-rule
              aria-hidden="true"
              className="h-px w-8 origin-left bg-white/30"
            />
            Insights
          </p>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-[1.75rem] lg:text-[2rem] lg:leading-[1.2]">
            {TITLE.split(" ").map((word, i) => (
              <React.Fragment key={i}>
                {i > 0 && " "}
                <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                  <span data-in-word className="inline-block">
                    {word}
                  </span>
                </span>
              </React.Fragment>
            ))}
          </h2>
          <p
            data-in-head
            className="mt-4 line-clamp-2 max-w-2xl text-base leading-relaxed text-pretty text-white/75"
          >
            Practical guides on PC builds, laptop thermals, warranty pitfalls
            and home networks, written from real jobs in Bangladesh.
          </p>
        </div>

        {/* ---------- Stage (pinned on lg): pills + panel ---------- */}
        <div data-in-stage className="mt-10 lg:mt-14">
          <div data-in-head className="flex items-center justify-between gap-6">
            <div
              ref={tabsRef}
              role="tablist"
              aria-label="Guides"
              onKeyDown={onTabKey}
              // min-w-0: without it this flex child grows to fit every pill
              // and overflows the page instead of scrolling. The edge fade
              // shows there is more to swipe to.
              className="noBar -mx-5 flex min-w-0 flex-1 snap-x scroll-px-5 gap-2 overflow-x-auto overscroll-x-contain px-5 mask-[linear-gradient(to_right,transparent,black_1.25rem,black_calc(100%-3rem),transparent)] sm:mx-0 sm:gap-2.5 sm:scroll-px-0 sm:px-0 sm:mask-[linear-gradient(to_right,black_calc(100%-3rem),transparent)] lg:mask-none"
            >
              {published.map((p, i) => {
                const on = i === index;
                return (
                  <button
                    key={p.id}
                    id={`insight-tab-${p.id}`}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls="insights-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => go(i)}
                    className={cn(
                      "h-10 shrink-0 cursor-pointer snap-start rounded-full border px-4 text-[13px] font-medium whitespace-nowrap transition-colors duration-300 sm:h-11 sm:px-5 sm:text-sm",
                      on
                        ? "border-white bg-white text-hero"
                        : "border-white/30 text-white hover:border-white/60 hover:bg-white/10",
                      focusRing,
                    )}
                  >
                    {p.category}
                  </button>
                );
              })}
            </div>
            {total > 1 && (
              <div className="hidden shrink-0 gap-2.5 sm:flex">
                <ArrowButton dir="prev" onClick={() => go(index - 1)} />
                <ArrowButton dir="next" onClick={() => go(index + 1)} />
              </div>
            )}
          </div>

          {/* ---------- Accordion panel ---------- */}
          <div
            ref={panelRef}
            id="insights-panel"
            role="tabpanel"
            aria-labelledby={`insight-tab-${published[index].id}`}
            data-in-panel
            className="mt-6 flex overflow-hidden rounded-xl bg-white text-neutral-900 shadow-[0_30px_70px_-30px_rgb(0_0_0/0.55)] lg:h-[30rem]"
          >
            {published.map((post, i) => {
              const open = i === index;
              return (
                <div
                  key={post.id}
                  data-in-item={i}
                  className={cn(
                    "min-w-0 basis-[5.5rem] overflow-hidden border-neutral-200 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] lg:flex lg:border-r lg:last:border-r-0",
                    open ? "flex grow" : "hidden grow-0",
                  )}
                >
                  {/* Narrow column: number + label up the side */}
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => go(i)}
                    aria-label={`Show ${post.title}`}
                    className={cn(
                      "hidden w-[5.5rem] shrink-0 cursor-pointer flex-col items-center justify-between py-8 transition-colors lg:flex",
                      open ? "cursor-default" : "hover:bg-neutral-50",
                      panelFocus,
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono text-xs tabular-nums transition-colors",
                        open ? "text-hero" : "text-neutral-500",
                      )}
                    >
                      {pad(i + 1)}
                    </span>
                    <span className="max-h-64 truncate text-lg font-medium tracking-tight [writing-mode:vertical-rl] rotate-180">
                      {post.category}
                    </span>
                  </button>

                  {/* Opened content */}
                  {open && (
                    <div className="grid grid-cols-1 min-w-0 flex-1 gap-8 p-6 sm:p-8 lg:min-w-[44rem] lg:grid-cols-12 lg:gap-10 lg:p-10 lg:pl-4">
                      <div className="flex flex-col lg:col-span-7">
                        <p
                          data-in-reveal
                          className="font-mono text-[10px] tracking-[0.16em] text-neutral-500 uppercase tabular-nums sm:text-[11px]"
                        >
                          <span className="text-hero">{post.category}</span>
                          <span className="mx-2 text-neutral-300">/</span>
                          {post.readingTimeMinutes} min read
                          <span className="mx-2 text-neutral-300">/</span>
                          <time dateTime={post.publishedAt}>
                            {formatDate(post.publishedAt)}
                          </time>
                        </p>

                        <h3
                          data-in-reveal
                          className="relative mt-4 line-clamp-3 text-[clamp(1.3rem,1.8vw,1.75rem)] leading-[1.2] font-semibold tracking-tight text-balance"
                        >
                          <span
                            data-in-blob
                            aria-hidden="true"
                            className="absolute -top-2 -left-3 -z-0 size-11 rounded-full bg-hero/15"
                          />
                          <span className="relative">{post.title}</span>
                        </h3>

                        <div className="mt-8 lg:mt-auto">
                          <p
                            data-in-reveal
                            className="line-clamp-3 max-w-xl text-[15px] leading-relaxed text-neutral-600"
                          >
                            {post.excerpt}
                          </p>
                          <button
                            data-in-reveal
                            type="button"
                            onClick={() => setActivePost(post)}
                            className={cn(
                              "group mt-6 inline-flex cursor-pointer items-center gap-2 border-b border-neutral-900 pb-0.5 text-[15px] font-medium text-neutral-900 transition-colors hover:border-hero hover:text-hero",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hero focus-visible:ring-offset-2",
                            )}
                          >
                            Read guide
                            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
                          </button>
                        </div>
                      </div>

                      <div
                        data-in-art
                        className="relative aspect-[4/3] overflow-hidden rounded-lg bg-hero/10 lg:col-span-5 lg:aspect-auto"
                      >
                        <div data-in-art-img className="absolute inset-0">
                          {post.coverImage ? (
                            // eslint-disable-next-line @next/next/no-img-element -- admin-provided URL (any host)
                            <img
                              src={post.coverImage}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="size-full object-cover"
                            />
                          ) : (
                            <Image
                              src={imageFor(post.category)}
                              alt=""
                              fill
                              sizes="(min-width: 1024px) 26vw, 100vw"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <ArtFX
                          src={post.coverImage || imageFor(post.category)}
                          onOpen={() => setActivePost(post)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile arrows + position */}
        {total > 1 && (
          <div className="mt-5 flex items-center justify-between sm:hidden">
            <p className="font-mono text-xs text-white/60 tabular-nums">
              <span className="text-white">{pad(index + 1)}</span> /{" "}
              {pad(total)}
            </p>
            <div className="flex gap-2.5">
              <ArrowButton dir="prev" onClick={() => go(index - 1)} />
              <ArrowButton dir="next" onClick={() => go(index + 1)} />
            </div>
          </div>
        )}
      </Container>

      <BlogPostModal post={activePost} onClose={() => setActivePost(null)} />
    </section>
  );
};

/* ---------- Scroll motion ----------
   Scrubbed, so it plays both ways: rule draws, title words rise, copy and
   pills follow; the panel swings up out of a 3D tilt, then its columns
   and the opened guide's content reveal. */
function useInsightsMotion(
  rootRef: React.RefObject<HTMLElement | null>,
  total: number,
  setCurrent: (i: number) => void,
  stageST: React.RefObject<ScrollTrigger | null>,
) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || reduced()) return;
      const q = gsap.utils.selector(root);

      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: root,
            start: "top 80%",
            end: "top 35%",
            scrub: 1,
          },
        })
        .from(q("[data-in-rule]"), { scaleX: 0, duration: 0.4 }, 0)
        .from(
          q("[data-in-word]"),
          { yPercent: 115, rotate: 4, duration: 0.6, stagger: 0.07 },
          0.05,
        )
        .from(
          q("[data-in-head]"),
          { y: 30, opacity: 0, duration: 0.5, stagger: 0.12 },
          0.35,
        );

      const panel = q("[data-in-panel]")[0];
      if (!panel) return;
      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: panel,
            start: "top 95%",
            end: "top 45%",
            scrub: 1,
          },
        })
        .fromTo(
          panel,
          {
            y: 90,
            rotationX: 14,
            scale: 0.95,
            opacity: 0,
            transformPerspective: 1400,
            transformOrigin: "50% 100%",
          },
          { y: 0, rotationX: 0, scale: 1, opacity: 1, duration: 1 },
          0,
        )
        .from(
          q("[data-in-item] > button"),
          { y: 40, opacity: 0, duration: 0.5, stagger: 0.08 },
          0.35,
        )
        .fromTo(
          q("[data-in-blob]"),
          { scale: 0 },
          { scale: 1, duration: 0.5, ease: "back.out(1.6)" },
          0.5,
        )
        .from(
          q("[data-in-reveal]"),
          { y: 28, opacity: 0, duration: 0.5, stagger: 0.07 },
          0.45,
        )
        .fromTo(
          q("[data-in-art]"),
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7 },
          0.4,
        )
        .fromTo(
          q("[data-in-art-img]"),
          { scale: 1.25 },
          { scale: 1, duration: 0.8 },
          0.4,
        );

      /* lg: pin the pills + panel in the middle of the viewport (a touch
         low, to clear the navbar) and let scroll open the guides in turn
         (0.8 viewport-height of scroll per guide). */
      const stage = q("[data-in-stage]")[0];
      if (!stage || total < 2) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        let last = -1;
        const st = ScrollTrigger.create({
          trigger: stage,
          start: "center 54%",
          end: () => `+=${window.innerHeight * 0.8 * (total - 1)}`,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const i = Math.min(total - 1, Math.floor(self.progress * total));
            if (i !== last) {
              last = i;
              setCurrent(i);
            }
          },
        });
        stageST.current = st;
        return () => {
          stageST.current = null;
        };
      });
    },
    { scope: rootRef, dependencies: [total] },
  );
}
