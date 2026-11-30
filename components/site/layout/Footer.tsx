"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowUpIcon,
  ArrowUpRightIcon,
  ShieldCheckIcon,
} from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { SiteSettings } from "@/types/portfolio";
import { Container } from "../common/primitives";
import { smoothScrollTo } from "../common/SmoothScroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

/* Footer on the brand --hero background:
   1. Marquee: "Let's build something together" runs endlessly across the
      full width. Scrolling speeds it up and flips its direction with the
      scroll; its stars spin. The whole band links to Contact.
   2. Say hello (big email, phone, availability) beside Explore / Follow /
      Visit columns.
   3. Bottom bar: brand mark, copyright, admin portal, back to top.
   Reduced motion: the marquee stands still, nothing animates. */

const PEACH = "#ffc9b5";
const MARQUEE = "Let's build something together";

const LINKS = [
  { id: "services", label: "Services" },
  { id: "portfolio", label: "Portfolio" },
  { id: "skills", label: "Skills" },
  { id: "about", label: "About" },
  { id: "blog", label: "Blog" },
  { id: "contact", label: "Contact" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-hero";

/** Text link whose underline slides in on hover. */
const linkCls = cn(
  "cursor-pointer rounded-sm bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 text-white/75 transition-[background-size,color] duration-300 hover:bg-[length:100%_1px] hover:text-white",
  focusRing,
);

const colTitle =
  "font-mono text-[10px] tracking-[0.16em] uppercase sm:text-[11px]";

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Four-point star used between marquee phrases. */
function Star() {
  return (
    <svg
      data-ft-star
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-[0.55em] shrink-0"
      style={{ color: PEACH }}
    >
      <path
        fill="currentColor"
        d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z"
      />
    </svg>
  );
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigate,
  onOpenAdmin,
}) => {
  const rootRef = useRef<HTMLElement>(null);

  const socials = [
    { label: "Facebook", href: settings.facebookUrl },
    { label: "LinkedIn", href: settings.linkedinUrl },
    { label: "GitHub", href: settings.githubUrl },
    { label: "YouTube", href: settings.youtubeUrl },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  const initials = settings.brandName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useFooterMotion(rootRef);

  /* One run of the phrase; the track holds two so it can loop seamlessly. */
  const run = (key: string) => (
    <span
      key={key}
      className="flex shrink-0 items-center gap-[0.35em] pr-[0.35em]"
    >
      {[0, 1].map((i) => (
        <React.Fragment key={i}>
          <span>{MARQUEE}</span>
          <Star />
        </React.Fragment>
      ))}
    </span>
  );

  return (
    <footer
      ref={rootRef}
      className="relative isolate overflow-hidden bg-hero text-sm text-white"
    >
      {/* Ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-72 -right-40 size-[46rem] rounded-full bg-white/10 blur-[150px]" />
        <div className="absolute -bottom-60 -left-40 size-[40rem] rounded-full bg-black/30 blur-[130px]" />
      </div>

      {/* ---------- Marquee ---------- */}
      <button
        type="button"
        onClick={() => onNavigate("contact")}
        aria-label="Let's build something together: go to the contact form"
        className={cn(
          "group block w-full cursor-pointer overflow-hidden border-b border-white/15 py-10 text-left lg:py-14",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white",
        )}
      >
        <span
          data-ft-track
          aria-hidden="true"
          className="flex w-max text-[clamp(2.75rem,8vw,7.5rem)] leading-none font-semibold tracking-tighter whitespace-nowrap transition-colors duration-500 group-hover:text-[#ffc9b5]"
        >
          {run("a")}
          {run("b")}
        </span>
      </button>

      <Container>
        {/* ---------- Say hello + columns ---------- */}
        <div className="grid grid-cols-1 gap-14 py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div data-ft-col className="lg:col-span-6">
            <p className={colTitle} style={{ color: PEACH }}>
              Say hello
            </p>
            <a
              href={`mailto:${settings.contactEmail}`}
              className={cn(
                "group mt-5 inline-flex max-w-full items-center gap-3 text-[clamp(1.5rem,3vw,2.5rem)] leading-tight font-semibold tracking-tight",
                "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 hover:bg-[length:100%_2px]",
                focusRing,
              )}
            >
              <span className="break-all">{settings.contactEmail}</span>
              <ArrowUpRightIcon className="size-6 shrink-0 transition-transform duration-500 group-hover:rotate-45" />
            </a>
            {settings.phone && (
              <p className="mt-4">
                <a
                  href={`tel:${settings.phone.replace(/[^0-9+]/g, "")}`}
                  className={cn(linkCls, "text-lg")}
                >
                  {settings.phone}
                </a>
              </p>
            )}
            {settings.availabilityStatus && (
              <p className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-1.5 text-white/85">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-300" />
                </span>
                {settings.availabilityStatus}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6">
            <nav aria-label="Footer" data-ft-col>
              <p className={colTitle} style={{ color: PEACH }}>
                Explore
              </p>
              <ul className="mt-5 space-y-3">
                {LINKS.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.id)}
                      className={linkCls}
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            {socials.length > 0 && (
              <div data-ft-col>
                <p className={colTitle} style={{ color: PEACH }}>
                  Follow
                </p>
                <ul className="mt-5 space-y-3">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkCls}
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div data-ft-col className="col-span-2 sm:col-span-1">
              <p className={colTitle} style={{ color: PEACH }}>
                Visit
              </p>
              <ul className="mt-5 space-y-3 leading-relaxed text-white/75">
                {settings.address && <li>{settings.address}</li>}
                {settings.businessHours && (
                  <li className="text-white/60">{settings.businessHours}</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* ---------- Bottom bar ---------- */}
        <div
          data-ft-col
          className="flex flex-col gap-5 border-t border-white/15 py-6 text-white/65 md:flex-row md:items-center md:justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-md bg-white text-[11px] font-bold text-hero">
              {initials}
            </span>
            <p>
              © {new Date().getFullYear()} {settings.brandName}. All rights
              reserved.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onOpenAdmin}
              className={cn(linkCls, "inline-flex items-center gap-1.5")}
            >
              <ShieldCheckIcon className="size-4" />
              Admin Portal
            </button>
            <button
              type="button"
              onClick={() => smoothScrollTo(0)}
              className={cn(
                "group inline-flex cursor-pointer items-center gap-2 text-white/75 transition-colors hover:text-white",
                focusRing,
              )}
            >
              Back to top
              <span className="flex size-8 items-center justify-center rounded-full border border-white/25 transition-colors group-hover:border-white group-hover:bg-white group-hover:text-hero">
                <ArrowUpIcon className="size-4 transition-transform group-hover:-translate-y-0.5" />
              </span>
            </button>
          </div>
        </div>
      </Container>
    </footer>
  );
};

/* ---------- Motion ---------- */
function useFooterMotion(rootRef: React.RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || reduced()) return;
      const q = gsap.utils.selector(root);

      /* Marquee: an endless loop over half the track (it holds the phrase
         twice). Scroll velocity speeds it up and its direction follows the
         scroll; it eases back to cruising speed when scrolling stops. */
      const track = q("[data-ft-track]")[0];
      if (track) {
        const loop = gsap.fromTo(
          track,
          { xPercent: 0 },
          { xPercent: -50, duration: 28, ease: "none", repeat: -1 },
        );
        const stars = gsap.to(q("[data-ft-star]"), {
          rotate: 360,
          duration: 6,
          ease: "none",
          repeat: -1,
        });

        let dir = 1;
        ScrollTrigger.create({
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            dir = self.direction;
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 5);
            gsap.to([loop, stars], {
              timeScale: boost * dir,
              duration: 0.2,
              overwrite: true,
              onComplete: () => {
                gsap.to([loop, stars], {
                  timeScale: dir,
                  duration: 1.2,
                  ease: "power2.out",
                  overwrite: true,
                });
              },
            });
          },
        });

        // The band slides up into place as the footer arrives.
        gsap.from(track, {
          yPercent: 60,
          opacity: 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "top 60%",
            scrub: 1,
          },
        });
      }

      /* Columns and bottom bar rise in. */
      gsap.from(q("[data-ft-col]"), {
        y: 36,
        opacity: 0,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: q("[data-ft-col]")[0],
          start: "top 95%",
          end: "top 60%",
          scrub: 1,
        },
      });
    },
    { scope: rootRef },
  );
}
