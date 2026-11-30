"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { EducationItem, ExperienceItem, SiteSettings } from "@/types/portfolio";
import { Container } from "../common/primitives";
import { PortraitFX } from "./PortraitFX";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface ExperienceSectionProps {
  experience: ExperienceItem[];
  education: EducationItem[];
  settings: SiteSettings;
  onOpenResume: () => void;
}

/* About, on the brand --hero background (same band as Selected work):
   1. Header like the other sections (rule draws, title words rise).
   2. Profile: a portrait that opens from a clipped inset with a rotating
      badge, an outlined name drifting behind it, and a statement whose
      words light up as you read, over three quick facts.
   3. Journey: experience and education on one timeline. A peach line
      draws down the rail with scroll; each milestone's dot lights up and
      its card slides in out of a blur as the line reaches it.
   4. Principles: three values whose rules draw in. */

const PEACH = "#ffc9b5";

const TITLE = "The engineer behind the advice.";

const STATEMENT =
  "Electronics engineer by training, product and sourcing manager by trade, and a hardware specialist at the bench: helping people buy, build and fix technology the right way.";

const VALUES = [
  {
    title: "Zero retailer bias",
    body: "Independent component evaluation focused strictly on your budget and thermal efficiency.",
  },
  {
    title: "Verified stability",
    body: "Every assembly passes a 2-hour stress test before handover.",
  },
  {
    title: "Post-delivery support",
    body: "Dedicated guidance through warranty and RMA processes in Bangladesh.",
  },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-hero";

const pad = (n: number) => String(n).padStart(2, "0");

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Timeline entries (experience + education, newest first) ---------- */
interface Entry {
  id: string;
  kind: "Experience" | "Education";
  start: string;
  end: string;
  current: boolean;
  title: string;
  org: string;
  meta: string;
  body?: string;
  tags: string[];
}

const year = (d: string) => parseInt(d, 10) || 0;

function buildEntries(
  experience: ExperienceItem[],
  education: EducationItem[],
): Entry[] {
  const jobs: Entry[] = experience.map((e) => ({
    id: e.id,
    kind: "Experience",
    start: e.startDate,
    end: e.isCurrent ? "Present" : e.endDate,
    current: e.isCurrent,
    title: e.title,
    org: e.organization,
    meta: e.employmentType,
    body: e.description,
    tags: e.technologies?.slice(0, 4) ?? [],
  }));
  const studies: Entry[] = education.map((e) => ({
    id: e.id,
    kind: "Education",
    start: e.startDate,
    end: e.endDate,
    current: /ongoing|present/i.test(e.endDate),
    title: e.degree,
    org: e.institution,
    meta: e.result ?? e.field,
    body: e.description,
    tags: [],
  }));
  return [...jobs, ...studies].sort((a, b) => year(b.start) - year(a.start));
}

/* ---------- Rotating badge on the portrait ---------- */
function Badge() {
  return (
    <div
      data-ab-badge
      aria-hidden="true"
      className="absolute top-6 -right-3 z-10 size-24 rounded-full bg-[#ffc9b5] text-hero shadow-[0_18px_40px_-16px_rgb(0_0_0/0.5)] sm:-right-8 lg:size-28"
    >
      <svg data-ab-ring viewBox="0 0 100 100" className="size-full">
        <defs>
          <path
            id="ab-badge-path"
            d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"
          />
        </defs>
        <text
          className="fill-current font-mono text-[7px] font-medium uppercase"
          letterSpacing="1.6"
        >
          <textPath href="#ab-badge-path">
            Hardware • IT • Electronics • Bogura •
          </textPath>
        </text>
      </svg>
      <span
        data-ab-badge-arrow
        className="absolute inset-0 flex items-center justify-center"
      >
        <ArrowUpRightIcon className="size-6" />
      </span>
    </div>
  );
}

/* ---------- Short forms for the facts row ----------
   "BSc in Electrical & Electronic Engineering (EEE)" -> "BSc in EEE"
   "Pundra University of Science & Technology"       -> "PUST"
   The full wording stays as a tooltip and for screen readers. */
const STOP = new Set(["of", "and", "&", "the", "for", "in", "at"]);

const shortDegree = (degree: string) => {
  const d = degree.replace(/\s+In\s+/i, " in ");
  const abbr = d.match(/\(([A-Z]{2,6})\)/)?.[1];
  if (!abbr) return d;
  const [level] = d.split(/\s+in\s+/i);
  return `${level.trim()} in ${abbr}`;
};

const shortInstitution = (name: string) => {
  const base = name.split(",")[0].trim();
  const abbr = base.match(/\(([A-Z]{2,8})\)/)?.[1];
  if (abbr) return abbr;
  const words = base.split(/\s+/).filter((w) => !STOP.has(w.toLowerCase()));
  if (words.length < 3) return base;
  return words.map((w) => w[0].toUpperCase()).join("");
};

/* ---------- Section ---------- */
export const ExperienceSection: React.FC<ExperienceSectionProps> = ({
  experience,
  education,
  settings,
  onOpenResume,
}) => {
  const rootRef = useRef<HTMLElement>(null);
  const entries = buildEntries(experience, education);

  const current = experience.find((e) => e.isCurrent);
  const studying = education.find((e) => /ongoing|present/i.test(e.endDate));
  const place = settings.location
    ? settings.location.split(",").slice(-2).join(",").trim()
    : "";
  const facts = [
    { label: "Based in", value: place, full: "" },
    {
      label: "Currently",
      value: current ? `${current.title} · ${current.organization}` : "",
      full: "",
    },
    {
      label: "Studying",
      value: studying
        ? `${shortDegree(studying.degree)} · ${shortInstitution(studying.institution)}`
        : "",
      full: studying
        ? `${studying.degree} · ${studying.institution.split(",")[0]}`
        : "",
    },
  ].filter((f) => f.value);

  const initials = settings.ownerName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  useAboutMotion(rootRef);
  usePortraitHover(rootRef);

  return (
    <section
      id="about"
      ref={rootRef}
      className="relative isolate scroll-mt-16 overflow-hidden bg-hero py-20 text-white lg:py-32"
    >
      {/* Ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-60 -right-40 size-[44rem] rounded-full bg-white/10 blur-[140px]" />
        <div className="absolute -bottom-60 -left-40 size-[40rem] rounded-full bg-black/25 blur-[130px]" />
      </div>

      <Container>
        {/* ---------- Header ---------- */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p
              className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] uppercase"
              style={{ color: PEACH }}
            >
              <span className="text-white/55 tabular-nums">04</span>
              <span
                data-ab-rule
                aria-hidden="true"
                className="h-px w-8 origin-left bg-white/30"
              />
              About
            </p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-[1.75rem] lg:text-[2rem] lg:leading-[1.2]">
              {TITLE.split(" ").map((word, i) => (
                <React.Fragment key={i}>
                  {i > 0 && " "}
                  <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                    <span data-ab-word className="inline-block">
                      {word}
                    </span>
                  </span>
                </React.Fragment>
              ))}
            </h2>
            <p
              data-ab-head
              className="mt-4 line-clamp-2 max-w-2xl text-base leading-relaxed text-pretty text-white/75"
            >
              From a diploma in electronics to running product sourcing and
              sales: the experience and education behind every recommendation.
            </p>
          </div>
          <button
            data-ab-head
            type="button"
            onClick={onOpenResume}
            className={cn(
              "group inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 self-start rounded-full bg-white pr-2 pl-5 text-sm font-semibold text-hero transition-colors hover:bg-white/90 lg:self-auto",
              focusRing,
            )}
          >
            View full resume
            <span className="flex size-7 items-center justify-center rounded-full bg-hero text-white">
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        </div>

        {/* ---------- Profile ---------- */}
        <div className="relative mt-16 grid grid-cols-1 gap-14 lg:mt-24 lg:grid-cols-12 lg:items-end lg:gap-12">
          {/* Outlined name drifting behind the portrait */}
          <p
            data-ab-mark
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-0 -z-10 -translate-y-1/2 text-[clamp(5rem,15vw,14rem)] leading-none font-semibold tracking-tighter whitespace-nowrap text-transparent select-none [-webkit-text-stroke:1px_rgb(255_255_255/0.14)]"
          >
            {settings.ownerName}
          </p>

          <div
            data-ab-portrait
            className="relative mx-auto w-full max-w-sm lg:col-span-4 lg:mx-0"
          >
            <div
              data-ab-photo
              className="relative aspect-[4/5] overflow-hidden rounded-xl bg-black/20 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]"
            >
              <div
                data-ab-photo-img
                className="absolute inset-x-0 -inset-y-[10%]"
              >
                {settings.profilePhotoUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin-provided URL (any host) */}
                    <img
                      src={settings.profilePhotoUrl}
                      alt={settings.ownerName}
                      referrerPolicy="no-referrer"
                      className="size-full object-cover object-[center_25%]"
                    />
                    {/* WebGL hover: liquid lens + halftone wave */}
                    <PortraitFX src={settings.profilePhotoUrl} />
                  </>
                ) : (
                  <span className="flex size-full items-center justify-center text-6xl font-semibold text-white/70">
                    {initials}
                  </span>
                )}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
              />

              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5">
                <p className="text-lg font-semibold tracking-tight">
                  {settings.ownerName}
                </p>
                {settings.availabilityStatus && (
                  <p className="mt-1.5 flex items-center gap-2 text-xs text-white/80">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-60 motion-reduce:hidden" />
                      <span className="relative inline-flex size-2 rounded-full bg-emerald-300" />
                    </span>
                    {settings.availabilityStatus}
                  </p>
                )}
              </div>
            </div>
            <Badge />
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <p
              data-ab-statement
              className="text-[clamp(1.5rem,2.6vw,2.35rem)] leading-tight font-medium tracking-tight text-pretty"
            >
              {STATEMENT.split(" ").map((w, i) => (
                <React.Fragment key={i}>
                  {i > 0 && " "}
                  <span data-ab-sword>{w}</span>
                </React.Fragment>
              ))}
            </p>

            {facts.length > 0 && (
              <dl className="mt-12 grid grid-cols-1 border-t border-white/15 sm:grid-cols-3">
                {facts.map((f, i) => (
                  <div
                    key={f.label}
                    data-ab-fact
                    className={cn(
                      "border-b border-white/15 py-5 sm:border-b-0 sm:pr-6",
                      i > 0 && "sm:border-l sm:pl-6",
                    )}
                  >
                    <dt className="font-mono text-[10px] tracking-[0.16em] text-white/55 uppercase sm:text-[11px]">
                      {f.label}
                    </dt>
                    <dd
                      title={f.full && f.full !== f.value ? f.full : undefined}
                      className="mt-2 text-[15px] leading-snug font-medium"
                    >
                      {f.full && f.full !== f.value ? (
                        <>
                          <span aria-hidden="true">{f.value}</span>
                          <span className="sr-only">{f.full}</span>
                        </>
                      ) : (
                        f.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        {/* ---------- Journey ---------- */}
        {entries.length > 0 && (
          <div className="mt-24 lg:mt-36">
            <div className="flex items-center justify-between gap-6 font-mono text-[11px] tracking-[0.16em] uppercase">
              <p className="flex items-center gap-3" style={{ color: PEACH }}>
                Journey
                <span
                  data-ab-jrule
                  aria-hidden="true"
                  className="h-px w-8 origin-left bg-white/30"
                />
              </p>
              <p className="text-white/55 tabular-nums">
                ({pad(entries.length)} milestones)
              </p>
            </div>

            <div data-ab-journey className="relative mt-10 lg:mt-12">
              {/* Rail and the scroll-drawn progress line */}
              <span
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-[5px] w-px bg-white/15 md:left-[calc(25%+5px)]"
              >
                <span
                  data-ab-progress
                  className="absolute inset-0 origin-top"
                  style={{ background: PEACH }}
                />
              </span>

              <ol className="space-y-6 lg:space-y-8">
                {entries.map((e) => (
                  <li
                    key={e.id}
                    data-ab-item
                    className="relative grid grid-cols-1 gap-4 pl-10 md:grid-cols-4 md:gap-0 md:pl-0"
                  >
                    {/* Period */}
                    <div
                      data-ab-when
                      className="md:pt-1 md:pr-10 md:text-right"
                    >
                      <p className="text-2xl font-semibold tracking-tighter tabular-nums lg:text-3xl">
                        {e.start}
                        <span className="text-white/40"> — </span>
                        <span className={e.current ? "text-[#ffc9b5]" : ""}>
                          {e.end}
                        </span>
                      </p>
                      <p className="mt-1.5 font-mono text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        {e.kind}
                      </p>
                    </div>

                    {/* Dot on the rail */}
                    <span
                      data-ab-dot
                      aria-hidden="true"
                      className="absolute top-2 left-0 size-[11px] rounded-full ring-4 ring-hero md:left-[25%]"
                      style={{ background: PEACH }}
                    />

                    {/* Card */}
                    <article
                      data-ab-card
                      className="rounded-xl bg-white/[0.06] p-6 ring-1 ring-white/10 backdrop-blur-sm transition-[background-color,box-shadow] duration-300 hover:bg-white/[0.09] hover:ring-white/20 md:col-span-3 md:ml-10 lg:p-8"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                        <div>
                          <h3 className="text-xl font-semibold tracking-tight text-balance lg:text-2xl">
                            {e.title}
                          </h3>
                          <p className="mt-1 text-[15px] text-white/75">
                            {e.org}
                          </p>
                        </div>
                        <span className="rounded-full border border-white/20 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-white/75 uppercase">
                          {e.meta}
                        </span>
                      </div>
                      {e.body && (
                        <p className="mt-4 line-clamp-3 max-w-3xl text-[15px] leading-relaxed text-white/70">
                          {e.body}
                        </p>
                      )}
                      {e.tags.length > 0 && (
                        <ul className="mt-5 flex flex-wrap gap-2">
                          {e.tags.map((t) => (
                            <li
                              key={t}
                              className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/85"
                            >
                              {t}
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {/* ---------- Principles ---------- */}
        <div className="mt-24 lg:mt-36">
          <p
            className="flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] uppercase"
            style={{ color: PEACH }}
          >
            Principles
            <span
              data-ab-prule
              aria-hidden="true"
              className="h-px w-8 origin-left bg-white/30"
            />
          </p>
          <ol className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
            {VALUES.map((v, i) => (
              <li key={v.title} data-ab-value>
                <span
                  data-ab-vline
                  aria-hidden="true"
                  className="block h-px origin-left bg-white/25"
                />
                <p
                  className="mt-6 font-mono text-xs tabular-nums"
                  style={{ color: PEACH }}
                >
                  {pad(i + 1)}
                </p>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">
                  {v.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">
                  {v.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
};

/* ---------- Motion ----------
   Everything is scrubbed to scroll, so it plays both ways.
   Reduced motion: everything is simply shown. */
/* ---------- Portrait hover (badge) ----------
   Fine pointers only, no reduced motion. The photo itself is handled by
   <PortraitFX> (WebGL); here the badge is pulled magnetically toward the
   cursor and its arrow turns, easing back on leave. */
function usePortraitHover(rootRef: React.RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const card = root.querySelector<HTMLElement>("[data-ab-portrait]");
          const badge = card?.querySelector<HTMLElement>("[data-ab-badge]");
          const arrow = card?.querySelector<HTMLElement>(
            "[data-ab-badge-arrow]",
          );
          if (!card || !badge || !arrow) return;

          const ease = { duration: 0.9, ease: "power3.out" };
          const magX = gsap.quickTo(badge, "x", ease);
          const magY = gsap.quickTo(badge, "y", ease);

          const onEnter = () =>
            gsap.to(arrow, { rotate: 45, duration: 0.5, ease: "back.out(2)" });
          const onMove = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            magX(((e.clientX - r.left) / r.width - 0.5) * 30);
            magY(((e.clientY - r.top) / r.height - 0.5) * 30);
          };
          const onLeave = () => {
            magX(0);
            magY(0);
            gsap.to(arrow, { rotate: 0, duration: 0.5, ease: "power3.out" });
          };

          card.addEventListener("pointerenter", onEnter);
          card.addEventListener("pointermove", onMove);
          card.addEventListener("pointerleave", onLeave);
          return () => {
            card.removeEventListener("pointerenter", onEnter);
            card.removeEventListener("pointermove", onMove);
            card.removeEventListener("pointerleave", onLeave);
          };
        },
      );
    },
    { scope: rootRef },
  );
}

function useAboutMotion(rootRef: React.RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || reduced()) return;
      const q = gsap.utils.selector(root);
      const first = (sel: string) => q(sel)[0];

      /* Header */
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
        .from(q("[data-ab-rule]"), { scaleX: 0, duration: 0.4 }, 0)
        .from(
          q("[data-ab-word]"),
          { yPercent: 115, rotate: 4, duration: 0.6, stagger: 0.07 },
          0.05,
        )
        .from(
          q("[data-ab-head]"),
          { y: 30, opacity: 0, duration: 0.5, stagger: 0.12 },
          0.35,
        );

      /* Portrait: opens from a clipped inset and settles from a zoom; the
         badge pops in; then the photo drifts in parallax. */
      const photo = first("[data-ab-photo]");
      if (photo) {
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: {
              trigger: photo,
              start: "top 90%",
              end: "top 40%",
              scrub: 1,
            },
          })
          .fromTo(
            photo,
            { clipPath: "inset(18% 14% 18% 14% round 28px)" },
            { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 1 },
            0,
          )
          .fromTo(
            q("[data-ab-photo-img]"),
            { scale: 1.35 },
            { scale: 1, duration: 1 },
            0,
          )
          .from(
            q("[data-ab-badge]"),
            { scale: 0, rotate: -90, duration: 0.5, ease: "back.out(2)" },
            0.45,
          );

        gsap.fromTo(
          q("[data-ab-photo-img] > *"),
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: photo,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }

      /* Badge ring keeps turning with scroll. */
      gsap.to(q("[data-ab-ring]"), {
        rotate: 360,
        transformOrigin: "50% 50%",
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      /* Outlined name slides across behind the portrait. */
      gsap.fromTo(
        q("[data-ab-mark]"),
        { xPercent: 8 },
        {
          xPercent: -28,
          ease: "none",
          scrollTrigger: {
            trigger: q("[data-ab-mark]")[0],
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );

      /* Statement words light up as it is read; the facts rise in. */
      gsap.fromTo(
        q("[data-ab-sword]"),
        { opacity: 0.2 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.05,
          scrollTrigger: {
            trigger: first("[data-ab-statement]"),
            start: "top 85%",
            end: "bottom 50%",
            scrub: true,
          },
        },
      );
      gsap.from(q("[data-ab-fact]"), {
        y: 30,
        opacity: 0,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: first("[data-ab-fact]"),
          start: "top 92%",
          end: "top 70%",
          scrub: 1,
        },
      });

      /* Journey: the line draws down the rail; each milestone's dot pops
         and its card slides in out of a blur as the line reaches it. */
      const journey = first("[data-ab-journey]");
      if (journey) {
        gsap.from(q("[data-ab-jrule]"), {
          scaleX: 0,
          scrollTrigger: {
            trigger: journey,
            start: "top 95%",
            end: "top 75%",
            scrub: 1,
          },
        });

        gsap.fromTo(
          q("[data-ab-progress]"),
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: journey,
              start: "top 65%",
              end: "bottom 65%",
              scrub: true,
            },
          },
        );

        q("[data-ab-item]").forEach((item) => {
          gsap
            .timeline({
              defaults: { ease: "power3.out" },
              scrollTrigger: {
                trigger: item,
                start: "top 85%",
                end: "top 55%",
                scrub: 1,
              },
            })
            .from(
              item.querySelector("[data-ab-dot]"),
              { scale: 0, duration: 0.3, ease: "back.out(3)" },
              0,
            )
            .from(
              item.querySelector("[data-ab-when]"),
              { y: 24, opacity: 0, duration: 0.5 },
              0.05,
            )
            .from(
              item.querySelector("[data-ab-card]"),
              {
                x: 60,
                opacity: 0,
                filter: "blur(8px)",
                duration: 0.7,
              },
              0.1,
            );
        });
      }

      /* Principles: rules draw, then each value rises. */
      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: first("[data-ab-value]"),
            start: "top 90%",
            end: "top 55%",
            scrub: 1,
          },
        })
        .from(q("[data-ab-prule]"), { scaleX: 0, duration: 0.3 }, 0)
        .from(
          q("[data-ab-vline]"),
          { scaleX: 0, duration: 0.6, stagger: 0.12 },
          0,
        )
        .from(
          q("[data-ab-value] > :not([data-ab-vline])"),
          { y: 24, opacity: 0, duration: 0.5, stagger: 0.06 },
          0.2,
        );
    },
    { scope: rootRef },
  );
}
