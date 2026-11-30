"use client";

import React, { useRef } from "react";
import {
  ArrowRightIcon,
  CameraIcon,
  CpuIcon,
  DownloadIcon,
  LaptopIcon,
  MonitorIcon,
  PackageIcon,
  PhoneIcon,
  ServerIcon,
  SmartphoneIcon,
  WifiIcon,
} from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { SiteSettings } from "@/types/portfolio";
import { Container, heroBtn } from "../common/primitives";
import { HeroCircuit } from "./hero/HeroCircuit";
import { useHeroMotion } from "./hero/useHeroMotion";

interface HeroSectionProps {
  settings: SiteSettings;
  onRequestConsultation: () => void;
  onViewProjects: () => void;
  onOpenResume: () => void;
}

/** Two headline lines. Measured at the 92px desktop size: ~927px and ~838px,
    so line 1 is the longer one. From sm up each stays on one line; on phones only line 1 wraps (3 lines). */
const TITLE: { text: string; className?: string }[] = [
  { text: "Hardware & IT solutions" },
  { text: "built to work for you.", className: "text-[#ffc9b5]" },
];

const BRAND_LEDE =
  "Custom PC builds, laptop diagnostics, CCTV and network deployments — planned, sourced and supported by one accountable consultancy.";

/** Audiences cycled in the eyebrow above the headline. */
const AUDIENCES = ["businesses", "offices", "creators", "gamers", "clinics"];

const SERVICES = [
  { label: "Custom PC Builds", icon: CpuIcon },
  { label: "Laptop Diagnostics", icon: LaptopIcon },
  { label: "CCTV & Surveillance", icon: CameraIcon },
  { label: "Network Infrastructure", icon: WifiIcon },
  { label: "Hardware Procurement", icon: PackageIcon },
  { label: "Server & Storage", icon: ServerIcon },
  { label: "Smartphone Servicing", icon: SmartphoneIcon },
  { label: "Office IT Setup", icon: MonitorIcon },
];

const STATS = [
  {
    value: "120+",
    label: "Custom PC Builds Assembled",
    note: "Zero DOA · 100% Stability",
  },
  {
    value: "250+",
    label: "Consultation Inquiries Solved",
    note: "Laptops, Smartphones, Networks",
  },
  {
    value: "16+",
    label: "CCTV & Commercial Deployments",
    note: "Offices, Hubs & Clinics",
  },
  {
    value: "99.4%",
    label: "Client Satisfaction Rate",
    note: "Documented Testimonials",
  },
];

/** One masked headline line, split into per-character spans for GSAP.
    Words stay intact (nowrap) so a line can never break mid-word. */
function SplitLine({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <span
      data-hero-line
      className={cn(
        "-mb-[0.12em] block overflow-hidden pb-[0.12em]",
        className,
      )}
    >
      {words.map((word, w) => (
        <React.Fragment key={w}>
          {w > 0 && " "}
          <span data-hero-word className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, c) => (
              <span key={c} data-hero-char className="inline-block">
                {char}
              </span>
            ))}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  onRequestConsultation,
  onViewProjects,
  onOpenResume,
}) => {
  const rootRef = useRef<HTMLElement>(null);
  useHeroMotion(rootRef);

  const whatsappUrl = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi ${settings.brandName}, I would like to consult regarding IT hardware and services.`)}`;

  // "Dhormogasa, Gabtali, Bogura, Bangladesh" -> "Bogura, Bangladesh"
  const region = settings.location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(-2)
    .join(", ");

  return (
    <>
      <section
        ref={rootRef}
        id="hero"
        className="relative isolate -mt-16 overflow-hidden bg-hero text-hero-foreground"
      >
        {/* ---------- Ambient backdrop ---------- */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 overflow-hidden"
        >
          {/* Colours: --hero-glow / --hero-shade in globals.css. Centred with
              a negative margin, not a translate: GSAP animates this element's
              transform, which would override a translate-based centring. */}
          {/* <div
            data-hero-glow
            className="absolute -top-72 left-1/2 -ml-[28rem] size-[56rem] rounded-full bg-hero-glow blur-[140px]"
          />
          <div
            data-hero-glow
            className="absolute -bottom-72 -left-40 size-[40rem] rounded-full bg-hero-shade blur-[130px]"
          /> */}
        </div>

        {/* ---------- Headline block, framed by circuit traces ---------- */}
        <div className="relative">
          <HeroCircuit />

          <Container className="pt-32 pb-20 sm:pt-40 lg:pt-44 lg:pb-28">
            <noscript>
              <style>{"[data-hero-head]{visibility:visible!important}"}</style>
            </noscript>
            <div
              data-hero-head
              // Hidden until useHeroMotion takes over, so the content never
              // flashes in its final state before the load animation.
              className="invisible flex flex-col items-center text-center"
            >
              <p
                data-hero-fade
                data-exit="pill"
                // Phones: smaller type so the status fits on one line; a
                // longer admin-entered status truncates instead of wrapping.
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/6 px-3 py-1.5 text-[11.5px] text-white/90 backdrop-blur-sm sm:gap-2.5 sm:px-3.5 sm:text-sm"
              >
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-300" />
                </span>
                <span className="truncate">{settings.availabilityStatus}</span>
              </p>

              {/* data-xray-dim: the x-ray board is faded right down behind
                  these, so the text stays readable. */}
              <p
                data-hero-fade
                data-exit="eyebrow"
                data-xray-dim
                className="mt-8 flex items-center gap-2.5 font-mono text-[11px] tracking-[0.16em] whitespace-nowrap text-white/65 uppercase sm:mt-10 sm:gap-3 sm:text-xs sm:tracking-[0.22em]"
              >
                <span
                  aria-hidden="true"
                  className="h-px w-5 bg-white/35 sm:w-8"
                />
                <span>
                  {/* The brand already sits in the navbar, so phones drop it
                      and the eyebrow stays on one line. */}
                  <span className="hidden sm:inline">
                    {settings.brandName} ·{" "}
                  </span>
                  IT partner for{" "}
                  <span className="sr-only">
                    businesses, offices, creators, gamers and clinics
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-grid overflow-hidden align-bottom text-white"
                  >
                    {AUDIENCES.map((word, i) => (
                      <span
                        key={word}
                        data-rotator-word
                        className={cn(
                          "text-left [grid-area:1/1]",
                          i > 0 && "invisible",
                        )}
                      >
                        {word}
                      </span>
                    ))}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-5 bg-white/35 sm:w-8"
                />
              </p>

              {/* Phones: three lines. 9.2vw keeps the peach line (~9.1em wide)
                  on one line down to 320px, while the white line (~10.1em)
                  always wraps once, balanced into "Hardware & / IT solutions".
                  sm+: the two lines stay on one line each. */}
              <h1
                data-xray-dim
                className="mt-5 text-[clamp(1.75rem,9.2vw,3rem)] leading-[1.02] font-semibold tracking-[-0.05em] text-balance text-white sm:mt-6 sm:text-[clamp(2.5rem,6.6vw,5.75rem)] sm:leading-[0.95]"
              >
                <span className="sr-only">
                  {TITLE.map((line) => line.text).join(" ")}
                </span>
                <span aria-hidden="true" className="block">
                  {TITLE.map((line) => (
                    <SplitLine key={line.text} {...line} />
                  ))}
                </span>
              </h1>

              <p
                data-hero-fade
                data-exit="lede"
                data-xray-dim
                className="mt-6 max-w-2xl text-[15px] leading-relaxed text-pretty text-white/80 sm:mt-8 sm:text-lg"
              >
                {BRAND_LEDE}
              </p>

              <div
                data-hero-fade
                data-exit="cta"
                className="mt-8 flex w-full max-w-sm flex-col items-stretch gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:items-center"
              >
                <div data-magnetic className="flex w-full sm:w-auto">
                  <button
                    onClick={onRequestConsultation}
                    className={cn(
                      heroBtn.primary,
                      // Phones: label centred across the full width with the
                      // arrow pinned right, so it lines up with the button
                      // below. sm+: the arrow follows the label inline.
                      "group relative h-12 w-full rounded-full px-14 font-semibold sm:h-13 sm:w-auto sm:pr-2 sm:pl-6",
                    )}
                  >
                    Get Tech Consultation
                    <span className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full bg-hero text-white sm:relative sm:top-auto sm:right-auto sm:translate-y-0">
                      <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-[200%]" />
                      <ArrowRightIcon className="absolute size-4 -translate-x-[200%] transition-transform duration-300 group-hover:translate-x-0" />
                    </span>
                  </button>
                </div>
                <button
                  onClick={onViewProjects}
                  className={cn(
                    heroBtn.secondary,
                    "h-12 w-full rounded-full px-7 font-semibold backdrop-blur-sm sm:h-13 sm:w-auto sm:font-medium",
                  )}
                >
                  View Projects
                </button>
              </div>

              <div
                data-hero-fade
                data-exit="meta"
                className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm text-white/70"
              >
                <span className="inline-flex items-center gap-2.5">
                  <span className="size-7 shrink-0 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/30">
                    {settings.profilePhotoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs (any host), not optimizable via next/image
                      <img
                        src={settings.profilePhotoUrl}
                        alt=""
                        className="size-full object-cover object-[center_25%]"
                      />
                    ) : (
                      <span className="flex size-full items-center justify-center text-xs font-semibold text-white/80">
                        {settings.ownerName.charAt(0)}
                      </span>
                    )}
                  </span>
                  Led by{" "}
                  <span className="font-medium text-white">
                    {settings.ownerName}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden h-4 w-px bg-white/25 sm:block"
                />
                <span className="hidden sm:inline">{region}</span>
                <span
                  aria-hidden="true"
                  className="hidden h-4 w-px bg-white/25 sm:block"
                />
                <span className="inline-flex items-center gap-1">
                  <button
                    onClick={onOpenResume}
                    className={cn(heroBtn.ghost, "h-8 px-2.5")}
                  >
                    <DownloadIcon className="size-4" />
                    Resume
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(heroBtn.ghost, "h-8 px-2.5")}
                  >
                    <PhoneIcon className="size-4" />
                    WhatsApp
                  </a>
                </span>
              </div>
            </div>
          </Container>
        </div>

        {/* ---------- Stats ----------
            Below lg the grid runs edge to edge so its dividers meet the
            screen sides; lg+ keeps the container inset to line up with the
            animated SVG baseline. */}
        <Container className="px-0 sm:px-0 lg:px-8">
          <ul
            data-hero-stats
            // lg+: the top divider is an animated SVG line (HeroCircuit).
            className="grid grid-cols-2 border-t border-white/15 lg:grid-cols-4 lg:border-t-0"
          >
            {STATS.map((stat, i) => (
              <li
                key={stat.label}
                data-hero-stat
                className={cn(
                  "border-white/15 px-4 py-9 text-center sm:py-11",
                  i % 2 === 1 && "border-l",
                  i >= 2 && "border-t lg:border-t-0",
                  i === 2 && "lg:border-l",
                )}
              >
                <p
                  data-stat-value={stat.value}
                  className="text-4xl font-semibold tracking-[-0.04em] text-white tabular-nums sm:text-5xl"
                >
                  {stat.value}
                </p>
                <p className="mt-3 text-sm font-medium text-white">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-sm text-white/65">{stat.note}</p>
              </li>
            ))}
          </ul>
        </Container>

        {/* ---------- Services marquee ---------- */}
        <div className="relative overflow-hidden border-t border-white/15 py-5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div data-marquee-track className="flex w-max">
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy === 1 ? true : undefined}
                aria-label={copy === 0 ? "Services" : undefined}
                className="flex shrink-0 items-center"
              >
                {SERVICES.map(({ label, icon: Icon }) => (
                  <li
                    key={label}
                    className="flex items-center gap-3 pl-10 text-lg font-medium tracking-tight whitespace-nowrap text-white/85 sm:text-xl"
                  >
                    <Icon aria-hidden="true" className="size-5 text-white/50" />
                    {label}
                    <span aria-hidden="true" className="pl-7 text-white/30">
                      ✦
                    </span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
