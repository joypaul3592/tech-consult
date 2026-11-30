"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowUpRightIcon,
  AwardIcon,
  CheckCircle2Icon,
} from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { CertificationItem } from "@/types/portfolio";
import { Section } from "../common/primitives";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface CertificationsSectionProps {
  certifications: CertificationItem[];
}

/* Credentials: each certificate is a ticket-like document (guilloché
   corner, seal, perforated tear line with notches, credential stub).
   - Header like the other sections (rule draws, title words rise).
   - lg+: the cards start as a fanned pile in the middle of the grid and
     are dealt out to their places as you scroll; the tear line draws and
     the seal stamps in. Below lg they simply rise in.
   - Fine pointers: a card tilts toward the cursor in 3D; its edge lights up
     in brand colour where the cursor is, and a thin foil sheen slides
     across the face, like light on a printed certificate.
   Reduced motion: no animation, no tilt. */

const TITLE = "Certified where it counts.";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hero focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const pad = (n: number) => String(n).padStart(2, "0");

/* Ticket notches. The stub has a fixed height so the tear line (1px,
   directly above it) sits at a known distance from the card's bottom; the
   mask punches a hole of NOTCH_R on each side, centred on that line. The
   outline circles in the tear line are 22px (11px radius, 1px border), so
   only their 1px rim survives just outside the hole. */
const STUB_H = 56;
const NOTCH_R = 10;
const NOTCH_AT = `calc(100% - ${STUB_H + 0.5}px)`;
const hole = (x: string) =>
  `radial-gradient(circle at ${x} ${NOTCH_AT}, transparent ${NOTCH_R}px, #000 ${NOTCH_R + 0.5}px)`;
const NOTCH_MASK = `${hole("0")}, ${hole("100%")}`;

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Pile angles the cards are dealt from (cycled). */
const PILE_ROTATE = [-9, 3, 11, -4, 7];

/* ---------- Certificate card ---------- */
function CredentialCard({
  cert,
  index,
}: {
  cert: CertificationItem;
  index: number;
}) {
  return (
    <li
      data-cr-card
      className="perspective-distant"
      // The card's notches are real holes (mask below), which would also
      // cut away an outer box-shadow; drop-shadow on the parent follows the
      // cut-out shape instead, so the shadow shows through the notches.
      style={{
        filter:
          "drop-shadow(0 1px 1px rgb(0 0 0 / 0.05)) drop-shadow(0 16px 22px rgb(0 0 0 / 0.09))",
      }}
    >
      <article
        data-cr-tilt
        className="group relative flex h-full flex-col rounded-xl bg-card text-card-foreground ring-1 ring-border ring-inset"
        style={{
          maskImage: NOTCH_MASK,
          WebkitMaskImage: NOTCH_MASK,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      >
        {/* Top: issuer, year, seal, title, description */}
        <div className="relative flex-1 overflow-hidden rounded-t-xl p-6 sm:p-7">
          {/* Guilloché corner */}
          <svg
            data-cr-guilloche
            aria-hidden="true"
            viewBox="0 0 200 200"
            className="pointer-events-none absolute -top-20 -right-20 size-60 text-hero/15 transition-colors duration-500 group-hover:text-hero/22 dark:text-[#ffc9b5]/15 dark:group-hover:text-[#ffc9b5]/30"
          >
            {Array.from({ length: 10 }, (_, i) => (
              <circle
                key={i}
                cx="100"
                cy="100"
                r={14 + i * 9}
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray={i % 2 ? "2 4" : undefined}
              />
            ))}
          </svg>

          <div className="relative flex items-start justify-between gap-4">
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase sm:text-[11px]">
              {cert.issuingOrganization}
            </p>
            <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {cert.issueDate}
              {cert.expiryDate && ` — ${cert.expiryDate}`}
            </p>
          </div>

          <span
            data-cr-seal
            aria-hidden="true"
            className="relative mt-8 flex size-12 items-center justify-center rounded-full bg-hero text-white ring-1 ring-hero/30 ring-offset-4 ring-offset-card"
          >
            <AwardIcon className="size-5" />
          </span>

          <h3 className="relative mt-6 text-xl leading-snug font-semibold tracking-tight text-balance">
            {cert.title}
          </h3>
          <p className="relative mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">
            {cert.description}
          </p>
        </div>

        {/* Perforated tear line with notches */}
        <div aria-hidden="true" className="relative h-px">
          {/* Notch outlines: circles centred on each edge; the card's mask
              hides everything but the arc that rims the hole. */}
          <span className="absolute top-1/2 -left-2.75 size-5.5 -translate-y-1/2 rounded-full border border-border" />
          <span className="absolute top-1/2 -right-2.75 size-5.5 -translate-y-1/2 rounded-full border border-border" />
          <span
            data-cr-perf
            className="absolute inset-x-5 top-0 origin-left border-t border-dashed border-border"
          />
        </div>

        {/* Stub */}
        <div
          className="flex items-center justify-between gap-4 px-6 sm:px-7"
          style={{ height: STUB_H }}
        >
          <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase tabular-nums sm:text-[11px]">
            Nº {pad(index + 1)}
            {cert.credentialId && (
              <span className="text-foreground"> · {cert.credentialId}</span>
            )}
          </p>
          {cert.credentialUrl ? (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "group/v inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-hero transition-colors hover:text-hero/80 dark:text-[#ffc9b5]",
                focusRing,
              )}
            >
              Verify
              <ArrowUpRightIcon className="size-4 transition-transform group-hover/v:translate-x-0.5 group-hover/v:-translate-y-0.5" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
              <CheckCircle2Icon
                className="size-4 text-hero dark:text-[#ffc9b5]"
                aria-hidden="true"
              />
              Certified
            </span>
          )}
        </div>

        {/* Foil sheen: a narrow diagonal band whose position follows the
            cursor across the card (driven by the tilt code). */}
        <span
          data-cr-glare
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl bg-[linear-gradient(115deg,transparent_40%,var(--sheen)_50%,transparent_60%)] bg-size-[260%_100%] opacity-0 [--sheen:rgb(155_27_6/0.04)] dark:[--sheen:rgb(255_201_181/0.08)]"
        />
        {/* Edge light: a 1px ring, lit only around the cursor
            (--cr-x / --cr-y set by the tilt code). */}
        <span
          data-cr-edge
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl p-px text-hero/55 opacity-0 dark:text-[#ffc9b5]"
          style={{
            background:
              "radial-gradient(220px circle at var(--cr-x, 50%) var(--cr-y, 50%), currentColor, transparent 70%)",
            mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
            WebkitMask:
              "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
          }}
        />
      </article>
    </li>
  );
}

/* ---------- Section ---------- */
export const CertificationsSection: React.FC<CertificationsSectionProps> = ({
  certifications,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const years = certifications
    .map((c) => parseInt(c.issueDate, 10))
    .filter(Boolean);
  const range =
    years.length > 0
      ? Math.min(...years) === Math.max(...years)
        ? `${Math.min(...years)}`
        : `${Math.min(...years)} — ${Math.max(...years)}`
      : "";

  useCredentialsMotion(rootRef);

  return (
    <Section id="certifications">
      <div ref={rootRef}>
        {/* Header, same structure as the Services header */}
        <div className="mb-12 flex flex-col gap-8 lg:mb-20 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-hero uppercase dark:text-[#ffc9b5]">
              <span className="text-muted-foreground tabular-nums">05</span>
              <span
                data-cr-rule
                aria-hidden="true"
                className="h-px w-8 origin-left bg-border"
              />
              Credentials
            </p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-[1.75rem] lg:text-[2rem] lg:leading-[1.2]">
              {TITLE.split(" ").map((word, i) => (
                <React.Fragment key={i}>
                  {i > 0 && " "}
                  <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                    <span data-cr-word className="inline-block">
                      {word}
                    </span>
                  </span>
                </React.Fragment>
              ))}
            </h2>
            <p
              data-cr-head
              className="mt-4 line-clamp-2 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground"
            >
              Formal training behind the bench work: device repair, hardware
              diagnostics and application development.
            </p>
          </div>

          <dl data-cr-head className="flex shrink-0 gap-10 lg:text-right">
            <div className="flex flex-col-reverse">
              <dt className="mt-1 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase sm:text-[11px]">
                Certificates
              </dt>
              <dd className="text-3xl font-semibold tracking-tighter text-foreground tabular-nums sm:text-4xl">
                {pad(certifications.length)}
              </dd>
            </div>
            {range && (
              <div className="flex flex-col-reverse">
                <dt className="mt-1 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase sm:text-[11px]">
                  Earned
                </dt>
                <dd className="text-3xl font-semibold tracking-tighter text-foreground tabular-nums sm:text-4xl">
                  {range}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <ul
          data-cr-grid
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8"
        >
          {certifications.map((cert, i) => (
            <CredentialCard key={cert.id} cert={cert} index={i} />
          ))}
        </ul>
      </div>
    </Section>
  );
};

/* ---------- Motion ---------- */
function useCredentialsMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || reduced()) return;
      const q = gsap.utils.selector(root);
      const grid = q("[data-cr-grid]")[0];
      const cards = q("[data-cr-card]");

      /* Header */
      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: root,
            start: "top 85%",
            end: "top 40%",
            scrub: 1,
          },
        })
        .from(q("[data-cr-rule]"), { scaleX: 0, duration: 0.4 }, 0)
        .from(
          q("[data-cr-word]"),
          { yPercent: 115, rotate: 4, duration: 0.6, stagger: 0.07 },
          0.05,
        )
        .from(
          q("[data-cr-head]"),
          { y: 30, opacity: 0, duration: 0.5, stagger: 0.12 },
          0.35,
        );

      /* Card details: the tear line draws, the seal stamps in, the
         guilloché unwinds. Runs after (or alongside) the deal. */
      const details = (start: string, end: string) =>
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: { trigger: grid, start, end, scrub: 1 },
          })
          .from(
            q("[data-cr-perf]"),
            { scaleX: 0, duration: 0.5, stagger: 0.1 },
            0,
          )
          .from(
            q("[data-cr-seal]"),
            {
              scale: 0,
              rotate: -120,
              duration: 0.5,
              stagger: 0.1,
              ease: "back.out(2.2)",
            },
            0.1,
          )
          .from(
            q("[data-cr-guilloche]"),
            {
              scale: 0.4,
              rotate: -60,
              opacity: 0,
              duration: 0.7,
              stagger: 0.1,
            },
            0,
          );

      const mm = gsap.matchMedia();

      /* lg+: deal the cards out of a fanned pile at the grid's centre. */
      mm.add("(min-width: 1024px)", () => {
        if (!grid) return;
        const toCentre = (card: HTMLElement, axis: "x" | "y") => {
          const g = grid.getBoundingClientRect();
          const c = card.getBoundingClientRect();
          return axis === "x"
            ? g.left + g.width / 2 - (c.left + c.width / 2)
            : g.top + g.height / 2 - (c.top + c.height / 2);
        };

        const deal = gsap.timeline({
          defaults: { ease: "power3.inOut" },
          scrollTrigger: {
            trigger: grid,
            start: "top 90%",
            end: "top 30%",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        cards.forEach((card, i) => {
          deal.fromTo(
            card,
            {
              x: () => toCentre(card, "x"),
              y: () => toCentre(card, "y") + 60,
              rotate: PILE_ROTATE[i % PILE_ROTATE.length],
              scale: 0.9,
              zIndex: cards.length - i,
            },
            {
              x: 0,
              y: 0,
              rotate: 0,
              scale: 1,
              duration: 1,
            },
            i * 0.08,
          );
        });
        details("top 55%", "top 25%");
      });

      /* Below lg: rise in one by one. */
      mm.add("(max-width: 1023.98px)", () => {
        cards.forEach((card) => {
          gsap.from(card, {
            y: 70,
            opacity: 0,
            rotate: 2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 95%",
              end: "top 65%",
              scrub: 1,
            },
          });
        });
        details("top 85%", "top 45%");
      });

      /* 3D tilt + glare on fine pointers. */
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const cleanups = gsap.utils
          .toArray<HTMLElement>("[data-cr-tilt]", root)
          .map((card) => {
            const glare = card.querySelector<HTMLElement>("[data-cr-glare]");
            const lights = card.querySelectorAll(
              "[data-cr-glare], [data-cr-edge]",
            );
            const rx = gsap.quickTo(card, "rotationX", {
              duration: 0.5,
              ease: "power3.out",
            });
            const ry = gsap.quickTo(card, "rotationY", {
              duration: 0.5,
              ease: "power3.out",
            });

            const move = (e: PointerEvent) => {
              const r = card.getBoundingClientRect();
              const px = (e.clientX - r.left) / r.width;
              const py = (e.clientY - r.top) / r.height;
              ry((px - 0.5) * 12);
              rx((0.5 - py) * 10);
              card.style.setProperty("--cr-x", `${px * 100}%`);
              card.style.setProperty("--cr-y", `${py * 100}%`);
              // The band runs right to left as the cursor runs left to
              // right, so it reads as light sliding over foil.
              if (glare)
                glare.style.backgroundPosition = `${(1 - px) * 100}% 0`;
              gsap.to(lights, { opacity: 1, duration: 0.3, overwrite: "auto" });
            };
            const leave = () => {
              rx(0);
              ry(0);
              gsap.to(lights, { opacity: 0, duration: 0.4, overwrite: "auto" });
            };

            card.addEventListener("pointermove", move);
            card.addEventListener("pointerleave", leave);
            return () => {
              card.removeEventListener("pointermove", move);
              card.removeEventListener("pointerleave", leave);
            };
          });
        return () => {
          cleanups.forEach((fn) => fn());
          mm.revert();
        };
      }

      return () => mm.revert();
    },
    { scope: rootRef },
  );
}
