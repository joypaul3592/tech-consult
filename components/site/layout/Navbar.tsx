import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowRightIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
  XIcon,
} from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { SiteSettings } from "@/types/portfolio";
import { NOTCH_MAX_W } from "../common/notch";
import { NotchWedge } from "../common/NotchShape";

interface NavbarProps {
  settings: SiteSettings;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onRequestConsultation: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

const NAV_LINKS = [
  { id: "services", label: "Services" },
  { id: "portfolio", label: "Portfolio" },
  { id: "skills", label: "Skills" },
  { id: "about", label: "About" },
  { id: "blog", label: "Blog" },
  { id: "contact", label: "Contact" },
];

/* Scroll-spy order: the page sections top to bottom. The hero has no link,
   so while it is in view no link is active. Sections without a link (e.g.
   Certifications, between About and Blog) keep the previous one lit. */
const SPY_IDS = ["hero", ...NAV_LINKS.map((l) => l.id)];
/** A section becomes active once its top passes this share of the viewport. */
const SPY_LINE = 0.35;
/** Horizontal padding of a desktop link: the active bar spans the label. */
const LINK_PAD = 12;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Label that rolls up letter by letter on hover: each character has a
    copy underneath and both slide up, staggered left to right. */
function RollLabel({ text }: { text: string }) {
  return (
    <span className="relative block overflow-hidden leading-5">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="flex">
        {Array.from(text).map((c, i) => {
          const ch = c === " " ? " " : c;
          return (
            <span
              key={i}
              className="relative inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full motion-reduce:transition-none"
              style={{ transitionDelay: `${i * 18}ms` }}
            >
              <span className="block">{ch}</span>
              <span className="absolute top-full left-0 block">{ch}</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

const focusRing =
  "focus-visible:ring-2 focus-visible:ring-hero focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none";

const iconButton = cn(
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted",
  focusRing,
);

const ctaButton = cn(
  "group hidden h-9 cursor-pointer items-center gap-1.5 rounded-full bg-hero pr-3.5 pl-4 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-hero/90 sm:inline-flex",
  focusRing,
);

/* The bar is a "notch" (see common/NotchShape): a thin strip runs along the
   top of the screen and a trapezoid hangs from it, wider at the top. A
   filter on the wrapper outlines the whole shape, but only after the hero
   has scrolled away (it would otherwise tint the flat hero background). */

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  activeSection,
  onNavigate,
  onRequestConsultation,
  isDarkMode,
  onToggleTheme,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(activeSection);

  /* ---------- Scroll spy ----------
     The last section whose top has passed SPY_LINE is active; at the very
     bottom of the page the last link wins (Contact may be too short to reach
     the line). After a click the target is "locked" so the indicator does
     not stop at every section the smooth scroll passes on its way. */
  const lockRef = useRef<{ id: string; until: number } | null>(null);
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const line = window.innerHeight * SPY_LINE;
      let current = SPY_IDS[0];
      for (const id of SPY_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      const doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4)
        current = SPY_IDS[SPY_IDS.length - 1];

      const lock = lockRef.current;
      if (lock) {
        if (current !== lock.id && performance.now() < lock.until) return;
        lockRef.current = null;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  /* ---------- Desktop indicators ----------
     - Active bar: a short hero-red bar under the active label. Moving
       between links it stretches: the leading edge shoots ahead and the
       trailing edge catches up, so it reads as one elastic stroke.
     - Hover pill: a soft muted pill that glides to whichever link is
       hovered and fades out when the pointer leaves the menu. */
  const navRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const hoverRef = useRef<HTMLSpanElement>(null);
  const barEdges = useRef<{ l: number; r: number } | null>(null);

  const linkEl = (id: string) =>
    navRef.current?.querySelector<HTMLElement>(`[data-nav="${id}"]`) ?? null;

  const placeBar = useCallback(
    (animate: boolean) => {
      const bar = barRef.current;
      if (!bar) return;
      const btn = linkEl(active);
      const reduce = prefersReducedMotion();

      if (!btn) {
        if (barEdges.current) {
          gsap.to(bar, {
            scaleX: 0,
            opacity: 0,
            duration: reduce ? 0 : 0.35,
            ease: "power2.in",
          });
        }
        barEdges.current = null;
        return;
      }

      const target = {
        l: btn.offsetLeft + LINK_PAD,
        r: btn.offsetLeft + btn.offsetWidth - LINK_PAD,
      };
      const apply = (e: { l: number; r: number }) =>
        gsap.set(bar, { x: e.l, width: e.r - e.l });

      const from = barEdges.current;
      if (!from || !animate || reduce) {
        gsap.killTweensOf(from ?? {});
        apply(target);
        if (!from) {
          // First appearance: grow out from the centre.
          gsap.fromTo(
            bar,
            { scaleX: 0, opacity: 0 },
            {
              scaleX: 1,
              opacity: 1,
              duration: reduce ? 0 : 0.5,
              ease: "power3.out",
            },
          );
        }
        barEdges.current = { ...target };
        return;
      }

      gsap.killTweensOf(from);
      gsap.to(bar, { scaleX: 1, opacity: 1, duration: 0.2 });
      const lead = target.l > from.l ? "r" : "l";
      const trail = lead === "r" ? "l" : "r";
      gsap.to(from, {
        [lead]: target[lead],
        duration: 0.38,
        ease: "power3.out",
        onUpdate: () => apply(from),
      });
      gsap.to(from, {
        [trail]: target[trail],
        duration: 0.6,
        delay: 0.07,
        ease: "power3.inOut",
        onUpdate: () => apply(from),
      });
    },
    [active],
  );

  useEffect(() => placeBar(true), [placeBar]);

  // Re-measure when the menu changes size (fonts loading, resize).
  const placeBarRef = useRef(placeBar);
  useEffect(() => {
    placeBarRef.current = placeBar;
  });
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const ro = new ResizeObserver(() => placeBarRef.current(false));
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  const showHover = (id: string) => {
    const pill = hoverRef.current;
    const btn = linkEl(id);
    if (!pill || !btn) return;
    const visible = Number(gsap.getProperty(pill, "opacity")) > 0.05;
    const reduce = prefersReducedMotion();
    if (!visible) gsap.set(pill, { x: btn.offsetLeft, width: btn.offsetWidth });
    gsap.to(pill, {
      x: btn.offsetLeft,
      width: btn.offsetWidth,
      opacity: 1,
      duration: reduce ? 0 : visible ? 0.35 : 0.2,
      ease: "power3.out",
      overwrite: true,
    });
  };
  const hideHover = () =>
    gsap.to(hoverRef.current, {
      opacity: 0,
      duration: 0.25,
      ease: "power2.out",
      overwrite: true,
    });

  // Mobile menu: Esc closes it.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setMobileMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  // Shadow only once the hero is mostly scrolled away: over the hero it would
  // darken the top of the flat --hero background.
  useEffect(() => {
    const onScroll = () =>
      setScrolled(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setActive(id);
    lockRef.current = { id, until: performance.now() + 1800 };
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  const monogram = settings.brandName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0))
    .join("")
    .toUpperCase();

  /* Outline of the notch once the page below is plain background.
     Light: a soft shadow. Dark: no shadow, only a 1px warm hairline
     under the shape so it separates from the near-black page.
     drop-shadow follows the alpha outline, so the hairline traces the
     bottom edge and both slanted sides, not a rectangle. Both states use
     two drop-shadows so the filter interpolates smoothly. */
  const lifted = scrolled || mobileMenuOpen;
  const notchFilter = !lifted
    ? "drop-shadow(0 0 0 transparent) drop-shadow(0 0 0 transparent)"
    : isDarkMode
      ? "drop-shadow(0 1px 0 rgb(255 201 181 / 0.16)) drop-shadow(0 0 0 transparent)"
      : "drop-shadow(0 0 0 transparent) drop-shadow(0 10px 24px rgb(0 0 0 / 0.18))";

  const themeLabel = isDarkMode
    ? "Switch to light theme"
    : "Switch to dark theme";

  return (
    <header className="sticky top-0 z-50 h-16 w-full">
      <div
        className="flex w-full items-start text-background transition-[filter] duration-300"
        style={{ filter: notchFilter }}
      >
        {/* Top strip, left of the notch */}
        <div className="h-1.5 min-w-0 flex-1 bg-background" />

        <div className="flex w-full" style={{ maxWidth: NOTCH_MAX_W }}>
          {/* -1px overlaps hide sub-pixel seams between the pieces. */}
          <NotchWedge className="-mr-px" />
          <div className="flex h-16 min-w-0 flex-1 items-center justify-between gap-6 bg-background px-1 text-foreground sm:px-3">
            <button
              onClick={() => handleLinkClick("hero")}
              className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg ${focusRing}`}
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-hero text-xs font-semibold tracking-tight text-white">
                {monogram}
              </span>
              <span className="text-[15px] font-semibold tracking-tight whitespace-nowrap text-foreground">
                {settings.brandName}
              </span>
            </button>

            <nav
              ref={navRef}
              aria-label="Primary"
              onMouseLeave={hideHover}
              className="relative hidden items-center gap-1 lg:flex"
            >
              <span
                ref={hoverRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-muted opacity-0"
              />
              <span
                ref={barRef}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 left-0 h-0.75 rounded-full bg-hero opacity-0 dark:bg-[#ffc9b5]"
              />
              {NAV_LINKS.map((link) => {
                const isActive = active === link.id;
                return (
                  <button
                    key={link.id}
                    data-nav={link.id}
                    onClick={() => handleLinkClick(link.id)}
                    onMouseEnter={() => showHover(link.id)}
                    onFocus={() => showHover(link.id)}
                    onBlur={hideHover}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "group relative h-9 cursor-pointer rounded-full px-3 text-sm font-medium transition-colors duration-300",
                      focusRing,
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <RollLabel text={link.label} />
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                onClick={onToggleTheme}
                className={iconButton}
                title={themeLabel}
                aria-label={themeLabel}
              >
                {isDarkMode ? (
                  <SunIcon className="size-4.5" />
                ) : (
                  <MoonIcon className="size-4.5" />
                )}
              </button>
              <button onClick={onRequestConsultation} className={ctaButton}>
                Book a Call
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => setMobileMenuOpen((open) => !open)}
                className={cn(iconButton, "lg:hidden")}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <XIcon className="size-5" />
                ) : (
                  <MenuIcon className="size-5" />
                )}
              </button>
            </div>
          </div>
          <NotchWedge className="-ml-px -scale-x-100" />
        </div>

        {/* Top strip, right of the notch */}
        <div className="h-1.5 min-w-0 flex-1 bg-background" />
      </div>

      {/* Mobile menu: a card dropping below the notch, over the page. */}
      {mobileMenuOpen && (
        <div className="absolute inset-x-0 top-full px-5 pt-2 sm:px-8 lg:hidden">
          <div className="mx-auto max-w-336 origin-top rounded-2xl border border-border bg-background p-3 text-foreground shadow-[0_18px_40px_-12px_rgb(0_0_0/0.35)] motion-safe:animate-[nav-drop_320ms_cubic-bezier(0.22,1,0.36,1)]">
            <nav aria-label="Mobile" className="grid gap-1">
              {NAV_LINKS.map((link, i) => {
                const isActive = active === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => handleLinkClick(link.id)}
                    aria-current={isActive ? "location" : undefined}
                    style={{ animationDelay: `${60 + i * 35}ms` }}
                    className={cn(
                      "relative flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] transition-colors motion-safe:animate-[nav-item_420ms_cubic-bezier(0.22,1,0.36,1)_both]",
                      focusRing,
                      isActive
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    {/* Active marker: a short brand bar on the left edge */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-1/2 left-0 h-5 w-0.75 -translate-y-1/2 rounded-r-full bg-hero transition-transform duration-300 dark:bg-[#ffc9b5]",
                        isActive ? "scale-y-100" : "scale-y-0",
                      )}
                    />
                    <span
                      className={cn(
                        "font-mono text-[11px] tabular-nums",
                        isActive
                          ? "text-hero dark:text-[#ffc9b5]"
                          : "text-muted-foreground/70",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {link.label}
                    {isActive && (
                      <span className="ml-auto size-1.5 rounded-full bg-hero dark:bg-[#ffc9b5]" />
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="mt-3 border-t border-border pt-3 sm:hidden">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onRequestConsultation();
                }}
                className={cn(ctaButton, "flex h-11 w-full justify-center")}
              >
                Book a Call
                <ArrowRightIcon className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
