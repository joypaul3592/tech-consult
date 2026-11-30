"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { ServiceCategory, ServiceItem } from "@/types/portfolio";
import { Section } from "../common/primitives";
import { ServiceDetailModal } from "./ServiceDetailModal";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface ServicesSectionProps {
  services: ServiceItem[];
  onRequestConsultation: (preselectedCategory?: string) => void;
}

/* Bento of all 12 services: light cards with title + short description on
   top and the service's 3D image below. Each category has a fixed slot
   (image + grid span on the 6-column lg grid); the content comes from the
   admin data. */
const IMG = (name: string) => encodeURI(`/assets/service/${name}.png`);

const SLOTS: Record<ServiceCategory, { image: string; span: string }> = {
  pc_build: {
    image: IMG("Premium Red-Glow PC Build Render-1"),
    span: "lg:col-span-2 lg:row-span-2",
  },
  laptop_buying: {
    image: IMG("Floating Laptop on Glass Panels-2"),
    span: "lg:col-span-2",
  },
  smartphone_advice: {
    image: IMG("Graphite Smartphone in Warm Gradient Glow-3"),
    span: "lg:col-span-2",
  },
  display_tv: {
    image: IMG("Warm Gradient TV and Monitor Studio-4"),
    span: "lg:col-span-2",
  },
  server_workstation: {
    image: IMG("Server Rack and Workstation Glow-5"),
    span: "lg:col-span-2",
  },
  cctv_security: {
    image: IMG("Graphite CCTV Camera with Glowing Shield Panels-6"),
    span: "lg:col-span-2 lg:row-span-2",
  },
  networking_wifi: {
    image: IMG("Connected Home Network Glow-4"),
    span: "lg:col-span-4",
  },
  laptop_repair: {
    image: IMG("Terracotta Laptop Repair Workshop-1"),
    span: "lg:col-span-2",
  },
  mobile_repair: {
    image: IMG("Magnified Smartphone Internals-2"),
    span: "lg:col-span-2",
  },
  software_optimization: {
    image: IMG("Floating Download Dashboard Gear-3"),
    span: "lg:col-span-2",
  },
  accessories_consultation: {
    image: IMG("Warm Terracotta Gaming Setup-5"),
    span: "lg:col-span-2",
  },
  general_it: {
    image: IMG("Terracotta Monitor and Glowing Headset-6"),
    span: "lg:col-span-2",
  },
};

/* Display order: fills the bento without gaps (2x2 tiles + wide tile). */
const ORDER: ServiceCategory[] = [
  "pc_build",
  "laptop_buying",
  "smartphone_advice",
  "display_tv",
  "server_workstation",
  // Wide networking tile first, so the tall CCTV tile lands on the right.
  "networking_wifi",
  "cctv_security",
  "laptop_repair",
  "mobile_repair",
  "software_optimization",
  "accessories_consultation",
  "general_it",
];

const SECTION_TITLE = "Hardware & IT, handled end to end.";

/** Cards shown before "See more" (fills the bento rows exactly). */
const INITIAL_VISIBLE = 9;

const taka = (n: number) => `৳${n.toLocaleString()}`;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hero focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/* ---------- Slice wave hover ----------
   Over a card image (fine pointers only) the picture splits into SLICES
   vertical strips. Strips near the cursor lift up in a wave (closer = higher)
   that follows the pointer sideways, while the image behind dims, so the
   lifted strips read as layers above it. The cursor becomes a small
   "View details" pill. Leaving lets the strips fall back into one image.
   Each strip holds the same image, positioned from the base image's live
   on-screen rect, so it lines up with the scroll zoom/parallax. */
const SLICES = 10;
const LIFT = 18; // px, at the cursor

function SliceHover({ src }: { src: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const wrap = wrapRef.current;
    // The image box is this overlay's parent. (Read it from the DOM: a
    // parent's ref isn't attached yet when a child's layout effect runs.)
    const box = wrap?.parentElement;
    const pill = pillRef.current;
    if (!box || !wrap || !pill) return;
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const slices = gsap.utils.toArray<HTMLElement>("[data-slice]", wrap);
    const inners = slices.map((s) => s.firstElementChild as HTMLElement);
    gsap.set(wrap, { autoAlpha: 0 });
    gsap.set(pill, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });

    const follow = { duration: 0.5, ease: "power3.out" };
    const pillX = gsap.quickTo(pill, "x", follow);
    const pillY = gsap.quickTo(pill, "y", follow);
    const lifts = slices.map((s) =>
      gsap.quickTo(s, "y", { duration: 0.6, ease: "power3.out" }),
    );

    // Keep every strip's copy of the image aligned with the base image.
    const align = () => {
      const b = box.getBoundingClientRect();
      const img = box.querySelector("[data-svc-media] img");
      const r = img ? img.getBoundingClientRect() : b;
      slices.forEach((_, i) => {
        const left = (b.width / SLICES) * i;
        const inner = inners[i];
        inner.style.left = `${r.left - b.left - left}px`;
        inner.style.top = `${r.top - b.top}px`;
        inner.style.width = `${r.width}px`;
        inner.style.height = `${r.height}px`;
      });
    };

    const wave = (x: number, width: number) => {
      slices.forEach((_, i) => {
        const centre = ((i + 0.5) / SLICES) * width;
        const k = Math.max(0, 1 - Math.abs(centre - x) / (width * 0.35));
        lifts[i](-LIFT * k * k);
      });
    };

    const onEnter = (e: PointerEvent) => {
      const b = box.getBoundingClientRect();
      align();
      gsap.set(pill, { x: e.clientX - b.left, y: e.clientY - b.top });
      gsap.to(wrap, { autoAlpha: 1, duration: 0.3, overwrite: "auto" });
      gsap.to(pill, {
        scale: 1,
        autoAlpha: 1,
        duration: 0.45,
        ease: "back.out(2)",
        overwrite: "auto",
      });
    };

    const onMove = (e: PointerEvent) => {
      const b = box.getBoundingClientRect();
      const x = e.clientX - b.left;
      align();
      pillX(x);
      pillY(e.clientY - b.top);
      wave(x, b.width);
    };

    const onLeave = () => {
      lifts.forEach((lift) => lift(0));
      gsap.to(wrap, {
        autoAlpha: 0,
        duration: 0.4,
        delay: 0.2,
        overwrite: "auto",
      });
      gsap.to(pill, {
        scale: 0,
        autoAlpha: 0,
        duration: 0.3,
        ease: "power2.in",
        overwrite: "auto",
      });
    };

    box.addEventListener("pointerenter", onEnter);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerleave", onLeave);
    return () => {
      box.removeEventListener("pointerenter", onEnter);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerleave", onLeave);
    };
  });

  return (
    <>
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute inset-0 z-[5]"
      >
        {/* Dims the base image so the lifted strips stand out */}
        <div className="absolute inset-0 bg-black/30" />
        {Array.from({ length: SLICES }, (_, i) => (
          <div
            key={i}
            data-slice
            className="absolute top-0 h-full overflow-hidden shadow-[0_10px_24px_-10px_rgb(0_0_0/0.5)]"
            style={{
              left: `${(100 / SLICES) * i}%`,
              // +1px overlap hides sub-pixel seams between strips.
              width: `calc(${100 / SLICES}% + 1px)`,
            }}
          >
            <div className="absolute">
              <Image
                src={src}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Cursor pill */}
      <div
        ref={pillRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute top-0 left-0 z-10 flex items-center gap-1.5 rounded-full bg-neutral-950/85 px-3.5 py-2 text-xs font-medium whitespace-nowrap text-white shadow-lg backdrop-blur-sm"
      >
        View details
        <ArrowUpRightIcon className="size-3.5" />
      </div>
    </>
  );
}

function ServiceCard({
  service,
  onOpen,
  extra = false,
}: {
  service: ServiceItem;
  onOpen: (s: ServiceItem) => void;
  /** Revealed by "See more" (animated in/out by the section). */
  extra?: boolean;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const slot = SLOTS[service.category];
  const tall = slot?.span.includes("row-span-2");
  const wide = slot?.span.includes("col-span-4");

  return (
    <button
      data-svc-tile={extra ? undefined : ""}
      data-svc-extra={extra ? "" : undefined}
      onClick={() => onOpen(service)}
      className={cn(
        "group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card text-left shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.08)] transition-shadow duration-300 hover:shadow-[0_2px_4px_rgb(0_0_0/0.04),0_18px_40px_-16px_rgb(0_0_0/0.18)]",
        wide && "lg:flex-row",
        slot?.span,
        focusRing,
      )}
    >
      <div
        data-svc-copy
        className={cn("p-4 sm:p-5", wide && "lg:w-[42%] lg:self-center")}
      >
        <h3 className="text-lg font-semibold tracking-tight text-card-foreground sm:text-xl">
          {service.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {service.shortDesc}
        </p>
        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-hero dark:text-[#ffc9b5]">
          From {taka(service.startingPriceBDT)}
          {service.isCustomQuote && " · quote"}
          <ArrowUpRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </p>
      </div>

      {slot && (
        // Inset image with its own rounded corners. Fixed ratios (not
        // flex-1) so short cards can't squash it; tall cards grow to fill.
        <div
          ref={boxRef}
          className={cn(
            "relative mx-2.5 mt-auto mb-2.5 overflow-hidden rounded-xl [@media(hover:hover)_and_(pointer:fine)]:cursor-none",
            tall
              ? "aspect-[4/3] lg:aspect-auto lg:min-h-80 lg:flex-1"
              : "aspect-[16/10]",
            wide &&
              "lg:my-2.5 lg:ml-0 lg:aspect-auto lg:min-h-64 lg:flex-1 lg:self-stretch",
          )}
        >
          {/* GSAP zooms/parallaxes this wrapper; the hover zoom stays on the img. */}
          <div data-svc-media className="absolute inset-0">
            <Image
              src={slot.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <SliceHover src={slot.image} />
        </div>
      )}
    </button>
  );
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  services,
  onRequestConsultation,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeModalService, setActiveModalService] =
    useState<ServiceItem | null>(null);

  const active = services
    .filter((s) => s.isActive)
    .sort(
      (a, b) =>
        (ORDER.indexOf(a.category) + 1 || 99) -
        (ORDER.indexOf(b.category) + 1 || 99),
    );

  // The first rows of the bento (the 2x2 / wide layout) show by default;
  // the rest open with "See more".
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? active : active.slice(0, INITIAL_VISIBLE);
  const hiddenCount = active.length - INITIAL_VISIBLE;

  /* "See more" / "Show less": the grid's height eases between its collapsed
     and full size, the extra cards rise in one by one (or drop out from the
     last), and only then does React add/remove them. */
  const gridRef = useRef<HTMLDivElement>(null);
  const collapsedHeight = useRef(0);
  /** Set while "Show less" waits for React to remove the extra cards. */
  const collapsing = useRef(false);
  const reduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid || reduced()) return;

      // Collapse, step 2: the extra cards are gone but the grid is still
      // locked at its expanded height; ease it down to the collapsed size.
      if (!showAll) {
        if (!collapsing.current) return;
        collapsing.current = false;
        gsap.to(grid, {
          height: collapsedHeight.current,
          duration: 0.6,
          ease: "power3.inOut",
          clearProps: "height,overflow",
        });
        return;
      }

      const extras = gsap.utils.toArray<HTMLElement>("[data-svc-extra]", grid);
      gsap.fromTo(
        grid,
        { height: collapsedHeight.current, overflow: "hidden" },
        {
          height: grid.scrollHeight,
          duration: 0.7,
          ease: "power3.inOut",
          clearProps: "height,overflow",
        },
      );
      gsap.fromTo(
        extras,
        {
          y: 70,
          opacity: 0,
          scale: 0.94,
          clipPath: "inset(10% 6% 10% 6% round 24px)",
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          clipPath: "inset(0% 0% 0% 0% round 16px)",
          duration: 0.9,
          stagger: 0.1,
          delay: 0.15,
          ease: "expo.out",
          clearProps: "clipPath,transform",
        },
      );
    },
    { dependencies: [showAll], scope: gridRef },
  );

  const toggleMore = () => {
    const grid = gridRef.current;
    if (!grid || reduced()) {
      setShowAll((v) => !v);
      return;
    }
    if (!showAll) {
      collapsedHeight.current = grid.offsetHeight;
      setShowAll(true);
      return;
    }
    // Collapse, step 1: the extra cards drop out (last first). Then lock
    // the grid at its current height and let React remove them; the effect
    // above eases the height down, so nothing below jumps.
    const extras = gsap.utils.toArray<HTMLElement>("[data-svc-extra]", grid);
    gsap.to(extras, {
      y: 40,
      opacity: 0,
      scale: 0.95,
      duration: 0.4,
      stagger: { each: 0.06, from: "end" },
      ease: "power2.in",
      onComplete: () => {
        gsap.set(grid, { height: grid.offsetHeight, overflow: "hidden" });
        collapsing.current = true;
        setShowAll(false);
      },
    });
  };

  useServicesMotion(rootRef);

  return (
    <Section id="services">
      <div ref={rootRef}>
        <div
          data-svc-head
          className="mb-12 flex flex-col gap-8 lg:mb-16 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-3xl">
            <p className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-hero uppercase dark:text-[#ffc9b5]">
              <span className="text-muted-foreground tabular-nums">01</span>
              <span
                data-svc-rule
                aria-hidden="true"
                className="h-px w-8 origin-left bg-border"
              />
              Services
            </p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-[1.75rem] lg:text-[2rem] lg:leading-[1.2]">
              {SECTION_TITLE.split(" ").map((word, i) => (
                <React.Fragment key={i}>
                  {i > 0 && " "}
                  {/* Each word slides up out of its own mask. */}
                  <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                    <span data-svc-word className="inline-block">
                      {word}
                    </span>
                  </span>
                </React.Fragment>
              ))}
            </h2>
            <p className="mt-4 line-clamp-2 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground">
              Independent advice with no retailer markup, plus hands-on builds,
              installs and repairs planned for local warranties and long-term
              upgrades.
            </p>
          </div>
          <button
            onClick={() => onRequestConsultation()}
            className={cn(
              "group inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 self-start rounded-full bg-hero pr-2 pl-5 text-sm font-semibold text-white transition-colors hover:bg-hero/90 lg:self-auto",
              focusRing,
            )}
          >
            Book a consultation
            <span className="flex size-7 items-center justify-center rounded-full bg-white/15">
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5"
        >
          {visible.map((s, i) => (
            <ServiceCard
              key={s.id}
              service={s}
              onOpen={setActiveModalService}
              extra={i >= INITIAL_VISIBLE}
            />
          ))}
        </div>

        {hiddenCount > 0 && (
          <div className="mt-10 flex justify-center">
            <button
              onClick={toggleMore}
              aria-expanded={showAll}
              className={cn(
                "group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:border-hero hover:text-hero dark:hover:border-[#ffc9b5] dark:hover:text-[#ffc9b5]",
                focusRing,
              )}
            >
              {showAll ? "Show less" : `See more services (${hiddenCount})`}
              <ArrowRightIcon
                className={cn(
                  "size-4 transition-transform",
                  showAll ? "-rotate-90" : "rotate-90",
                )}
              />
            </button>
          </div>
        )}
      </div>

      <ServiceDetailModal
        service={activeModalService}
        onClose={() => setActiveModalService(null)}
        onBookService={(s) => {
          setActiveModalService(null);
          onRequestConsultation(s.category);
        }}
      />
    </Section>
  );
};

/* ---------- Scroll motion ----------
   Everything is scrubbed to the scroll position, so it plays forwards when
   scrolling down and rewinds exactly when scrolling back up.

   Header: the eyebrow rule draws in, the title's words rise out of their
   masks one by one, then the description and button follow.

   Cards (one trigger each, offset by column so a row arrives as a wave):
   - tipped back in 3D, the card swings upright while rising and growing;
   - a rounded clip-path opens from an inset to the full card;
   - the copy slides in just ahead of the image;
   - the image rises in through a circular mask, de-blurring as it settles,
     then keeps a gentle parallax while the card crosses the screen.
   Reduced motion: everything is simply shown. */
function useServicesMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(root);
      const head = q("[data-svc-head]")[0];

      /* Header */
      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: head,
            start: "top 88%",
            end: "top 45%",
            scrub: 1,
          },
        })
        .from(q("[data-svc-rule]"), { scaleX: 0, duration: 0.4 }, 0)
        .from(
          q("[data-svc-word]"),
          { yPercent: 115, rotate: 4, duration: 0.6, stagger: 0.07 },
          0.05,
        )
        .from(
          q("[data-svc-head] > div > p:last-child, [data-svc-head] > button"),
          { y: 30, opacity: 0, duration: 0.5, stagger: 0.12 },
          0.35,
        );

      /* Cards */
      const cols = () =>
        window.matchMedia("(min-width: 1024px)").matches
          ? 3
          : window.matchMedia("(min-width: 640px)").matches
            ? 2
            : 1;

      q("[data-svc-tile]").forEach((card, i) => {
        const col = i % cols();
        const copy = card.querySelector("[data-svc-copy]");
        const media = card.querySelector("[data-svc-media]");

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: card,
              // Starts just below the fold, so the card is already moving as it
              // appears at the bottom edge.
              start: `top+=${col * 60} bottom+=120`,
              end: `top+=${col * 60} 58%`,
              scrub: 0.9,
            },
          })
          .fromTo(
            card,
            {
              y: 110,
              scale: 0.9,
              rotationX: 22,
              opacity: 0,
              transformPerspective: 1400,
              transformOrigin: "50% 100%",
              clipPath: "inset(8% 6% 8% 6% round 28px)",
            },
            {
              y: 0,
              scale: 1,
              rotationX: 0,
              opacity: 1,
              clipPath: "inset(0% 0% 0% 0% round 16px)",
              duration: 1,
            },
            0,
          )
          .from(copy, { x: -24, opacity: 0, duration: 0.6 }, 0.25)
          // Image: a soft circular "sunrise" mask opens from the bottom while
          // it de-blurs and settles. Settles at 1.14 (not 1) so the ±6%
          // parallax never shows an edge.
          .fromTo(
            media,
            {
              clipPath: "circle(0% at 50% 100%)",
              scale: 1.4,
              filter: "blur(12px)",
            },
            {
              clipPath: "circle(150% at 50% 100%)",
              scale: 1.14,
              filter: "blur(0px)",
              duration: 1,
            },
            0.15,
          );

        // Ongoing parallax of the image while the card crosses the screen.
        if (media)
          gsap.fromTo(
            media.querySelector("img"),
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
      });
    },
    { scope: rootRef },
  );
}
