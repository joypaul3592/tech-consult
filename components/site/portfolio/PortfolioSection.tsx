"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { ScanFX } from "./ScanFX";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { ProjectItem } from "@/types/portfolio";
import { NotchShape } from "../common/NotchShape";
import { Container } from "../common/primitives";
import { ProjectDetailModal } from "./ProjectDetailModal";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface PortfolioSectionProps {
  projects: ProjectItem[];
  onRequestConsultation: (category?: string) => void;
}

/* Selected work: a pinned, horizontally scrolling gallery of case files on
   the brand --hero background. On lg+ the section pins and vertical scroll
   drives the track sideways; panels grow into focus as they reach the
   centre, their copy slides in and their image opens up. Below lg
   the panels simply stack and reveal on scroll. */

const TITLE = "Work that ships, and keeps running.";
const PEACH = "#ffc9b5";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-hero";

const pad = (n: number) => String(n).padStart(2, "0");
const shortDate = (d: string) => {
  const [month, year] = d.split(" ");
  return month && year ? `${month.slice(0, 3)} ${year}` : d;
};

/* ---------- Case artwork ----------
   One illustration per project category (public/assets/work, 3:4). A
   coverImage set on the project in the admin takes precedence. */
const WORK = (n: number, time: string) =>
  encodeURI(`/assets/work/ChatGPT Image Nov 24, 2026, ${time}-${n}.png`);

const WORK_IMAGE: Record<string, string> = {
  custom_pc: WORK(1, "05_32_10 PM"),
  networking: WORK(2, "05_32_11 PM"),
  cctv: WORK(3, "05_32_13 PM"),
  hardware_repair: WORK(4, "05_32_14 PM"),
  it_infra: WORK(5, "05_32_15 PM"),
};

/* ---------- Case card ----------
   Line art beside the copy on lg+, stacked above it below lg (one column
   on phones, two on tablets). The copy is only the category/date,
   the title and a link to the full case study (details live in the modal). */
function CasePanel({
  project,
  index,
  onOpen,
}: {
  project: ProjectItem;
  index: number;
  onOpen: (p: ProjectItem) => void;
}) {
  return (
    <article
      data-pf-panel
      className="relative flex shrink-0 flex-col overflow-hidden rounded-xl bg-white text-neutral-900 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.5)] lg:h-[360px] lg:w-[640px] lg:flex-row"
    >
      <div className="relative aspect-4/3 w-full shrink-0 p-2.5 lg:aspect-auto lg:w-[275px]">
        <div className="relative size-full overflow-hidden rounded-lg bg-hero">
          <div data-pf-img className="absolute inset-0">
            <Image
              src={
                project.coverImage ||
                WORK_IMAGE[project.category] ||
                WORK_IMAGE.it_infra
              }
              alt=""
              fill
              sizes="(min-width: 1024px) 270px, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          {/* WebGL hover: X-ray scanner */}
          <ScanFX
            src={
              project.coverImage ||
              WORK_IMAGE[project.category] ||
              WORK_IMAGE.it_infra
            }
          />
        </div>
        <span
          data-pf-tag
          className="absolute top-5 left-6 rounded-full bg-black/35 px-2 py-0.5 font-mono text-[11px] tracking-[0.16em] text-white/85 tabular-nums backdrop-blur-sm"
        >
          {pad(index + 1)}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6 lg:p-8">
        <p
          data-pf-reveal
          className="font-mono text-[10px] tracking-[0.16em] uppercase"
        >
          <span className="text-hero">{project.categoryLabel}</span>
          <span className="text-neutral-500">
            {" "}
            · {shortDate(project.completedDate)}
          </span>
        </p>
        <h3
          data-pf-reveal
          className="mt-3 line-clamp-2 min-h-[2lh] text-xl leading-snug font-semibold tracking-tight text-balance text-neutral-900 sm:text-2xl"
        >
          {project.title}
        </h3>
        <p
          data-pf-reveal
          className="mt-3 mb-5 line-clamp-2 text-sm leading-relaxed text-neutral-600"
        >
          {project.summary}
        </p>
        <button
          data-pf-reveal
          onClick={() => onOpen(project)}
          className={cn(
            "group mt-auto flex cursor-pointer items-center justify-between border-t border-neutral-200 pt-5 text-sm font-medium text-neutral-900 transition-colors hover:text-hero",
            focusRing,
          )}
        >
          Read case study
          <span className="flex size-9 items-center justify-center rounded-full bg-hero text-white transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRightIcon className="size-4" />
          </span>
        </button>
      </div>
    </article>
  );
}

/* ---------- Section ---------- */
export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  projects,
  onRequestConsultation,
}) => {
  const rootRef = useRef<HTMLElement>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const published = projects.filter((p) => p.isPublished);
  const total = published.length;

  usePortfolioMotion(rootRef, total);

  return (
    <section
      id="portfolio"
      ref={rootRef}
      className="relative scroll-mt-0 overflow-hidden bg-hero text-white"
    >
      {/* Notch cap: the page background hangs into the section in the exact
          shape of the navbar notch, so the two line up when the navbar
          passes over it (and while the section is pinned at the top).
          scroll-mt-0: jumping here lands the cap exactly under the navbar. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 text-background"
      >
        <NotchShape />
      </div>

      <div className="flex flex-col pt-28 pb-20 lg:h-screen lg:justify-center lg:pt-16 lg:pb-0">
        {/* Header, same structure as the Services header */}
        <Container>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p
                className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] uppercase"
                style={{ color: PEACH }}
              >
                <span className="text-white/55 tabular-nums">02</span>
                <span
                  data-pf-rule
                  aria-hidden="true"
                  className="h-px w-8 origin-left bg-white/30"
                />
                Selected work
              </p>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-[1.75rem] lg:text-[2rem] lg:leading-[1.2]">
                {TITLE.split(" ").map((word, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && " "}
                    <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                      <span data-pf-word className="inline-block">
                        {word}
                      </span>
                    </span>
                  </React.Fragment>
                ))}
              </h2>
              <p
                data-pf-head
                className="mt-4 line-clamp-2 max-w-2xl text-base leading-relaxed text-pretty text-white/75"
              >
                Real deployments across Bangladesh: workstations, networks, CCTV
                and repairs, each with the problem, the fix and the result.
              </p>
            </div>
            <button
              data-pf-head
              onClick={() => onRequestConsultation()}
              className={cn(
                "group inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 self-start rounded-full bg-white pr-2 pl-5 text-sm font-semibold text-hero transition-colors hover:bg-white/90 lg:self-auto",
                focusRing,
              )}
            >
              Start a project
              <span className="flex size-7 items-center justify-center rounded-full bg-hero text-white">
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          </div>
        </Container>

        <div
          data-pf-track
          className="mt-10 flex flex-col gap-6 px-5 sm:grid sm:grid-cols-2 sm:px-8 lg:mt-12 lg:flex lg:w-max lg:flex-row lg:gap-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]"
        >
          {published.map((p, i) => (
            <CasePanel
              key={p.id}
              project={p}
              index={i}
              onOpen={setActiveProject}
            />
          ))}

          {/* Closing panel */}
          <div
            data-pf-panel
            className="flex shrink-0 flex-col justify-center rounded-xl border border-dashed border-white/25 p-8 lg:h-[360px] lg:w-[420px]"
          >
            <p
              data-pf-reveal
              className="font-mono text-[11px] tracking-[0.16em] text-white/60 uppercase"
            >
              Nº{pad(total + 1)} · Next
            </p>
            <p
              data-pf-reveal
              className="mt-4 text-2xl font-semibold tracking-tight text-balance"
            >
              Your project could be next.
            </p>
            <p data-pf-reveal className="mt-3 text-sm text-white/70">
              Builds, networks, CCTV or a rescue job: tell us what you need.
            </p>
            <button
              data-pf-reveal
              onClick={() => onRequestConsultation()}
              className={cn(
                "group mt-8 inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-white py-2.5 pr-2 pl-5 text-sm font-semibold text-hero transition-colors hover:bg-white/90",
                focusRing,
              )}
            >
              Start a project
              <span className="flex size-7 items-center justify-center rounded-full bg-hero text-white">
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          </div>
        </div>

        {/* Gallery progress (desktop) */}
        <Container className="mt-8 hidden lg:block">
          <div className="flex items-center justify-between gap-6 font-mono text-xs tracking-[0.16em] text-white/60 uppercase">
            <span className="shrink-0">Case files</span>
            <span className="shrink-0 tabular-nums">
              <span data-pf-count className="text-white">
                01
              </span>{" "}
              / {pad(total)}
            </span>
          </div>
        </Container>
      </div>

      <ProjectDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onRequestSimilar={(category) => {
          setActiveProject(null);
          onRequestConsultation(category);
        }}
      />
    </section>
  );
};

/* ---------- Motion ----------
   All scrubbed to scroll, so it plays both ways.
   - Header: the rule draws, the title's words rise out of their masks.
   - lg+: the section pins and vertical scroll moves the track sideways.
     Cards swing in as a 3D carousel (upright and full size near centre,
     tipping away as they leave), the track leans with scroll velocity, the
     slides in, and its image drifts in parallax (containerAnimation). The
     progress bar and counter follow the gallery.
   - Below lg: panels rise into place as they scroll in.
   Reduced motion: no pin, no animation; panels simply stack. */
function usePortfolioMotion(
  rootRef: React.RefObject<HTMLElement | null>,
  total: number,
) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(root);

      gsap
        .timeline({
          scrollTrigger: {
            trigger: root,
            start: "top 80%",
            end: "top 35%",
            scrub: 1,
          },
        })
        .from(q("[data-pf-rule]"), { scaleX: 0, duration: 0.4 }, 0)
        .from(
          q("[data-pf-word]"),
          { yPercent: 115, rotate: 4, duration: 0.6, stagger: 0.07 },
          0.05,
        )
        .from(
          q("[data-pf-head]"),
          { y: 30, opacity: 0, duration: 0.5, stagger: 0.12 },
          0.35,
        );

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const track = q("[data-pf-track]")[0];
        const panels = q("[data-pf-panel]");
        const count = q("[data-pf-count]")[0];
        if (!track) return;
        const distance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth);

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (count)
                count.textContent = pad(
                  Math.round(self.progress * (total - 1)) + 1,
                );
            },
          },
        });

        panels.forEach((panel, i) => {
          // The closing panel is the end of the track: the slide stops when
          // its right edge meets the page padding, which leaves its left
          // edge at ~56-61% of the viewport (1024px to 2560px wide). Its
          // triggers must finish before that, or the scrub stalls part way
          // and leaves the copy blurred and the panel under-scaled.
          const isLast = i === panels.length - 1;

          // Each card rises slightly and grows to full size as it comes in
          // from the right; flat, no rotation, no exit motion.
          gsap.fromTo(
            panel,
            { y: 60, scale: 0.96 },
            {
              y: 0,
              scale: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: slide,
                start: "left right",
                end: isLast ? "left 75%" : "left 60%",
                scrub: true,
              },
            },
          );

          // Image opens upward from the bottom and settles from a zoom.
          const img = panel.querySelector("[data-pf-img]");
          if (img)
            gsap.fromTo(
              img,
              { clipPath: "inset(100% 0% 0% 0%)", scale: 1.25, opacity: 0.4 },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                scale: 1,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: slide,
                  start: "left 95%",
                  end: "left 50%",
                  scrub: 1,
                },
              },
            );

          // Number tag pops, then the copy rises out of a blur, one by one.
          gsap.from(panel.querySelectorAll("[data-pf-tag]"), {
            scale: 0,
            ease: "back.out(3)",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: slide,
              start: "left 75%",
              end: "left 60%",
              scrub: 1,
            },
          });
          gsap.from(panel.querySelectorAll("[data-pf-reveal]"), {
            y: 28,
            opacity: 0,
            filter: "blur(6px)",
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: slide,
              start: isLast ? "left 98%" : "left 85%",
              end: isLast ? "left 70%" : "left 45%",
              scrub: 1,
            },
          });
        });
      });

      mm.add("(max-width: 1023.98px)", () => {
        q("[data-pf-panel]").forEach((panel) => {
          gsap.fromTo(
            panel.querySelectorAll("[data-pf-img]"),
            { clipPath: "inset(100% 0% 0% 0%)", scale: 1.25, opacity: 0.4 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              scale: 1,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                start: "top 90%",
                end: "top 50%",
                scrub: 1,
              },
            },
          );
          gsap.from(panel, {
            y: 80,
            rotationX: 14,
            scale: 0.95,
            transformPerspective: 1200,
            transformOrigin: "50% 100%",
            ease: "power3.out",
            scrollTrigger: {
              trigger: panel,
              start: "top bottom",
              end: "top 65%",
              scrub: 1,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );
}
