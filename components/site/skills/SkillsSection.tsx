"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { RippleFX } from "./RippleFX";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRightIcon } from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { SiteSettings, SkillCategoryGroup } from "@/types/portfolio";
import { Container } from "../common/primitives";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface SkillsSectionProps {
  skillGroups: SkillCategoryGroup[];
  settings: SiteSettings;
  onRequestConsultation: () => void;
}

/* Expertise, told as an editorial spread:
   1. Header: same structure as Services / Selected work (eyebrow rule
      draws, title words rise out of masks, copy and button follow).
   2. Deck: one card per discipline. On lg+ each card pins as it reaches
      the top and the next one slides over it, so the deck stacks; covered
      cards shrink and darken.
   3. Ticker: every skill name in two kinetic rows that slide in opposite
      directions with scroll, closing the section. */

const PEACH = "#ffc9b5";

const TITLE = "Skills built on the bench, proven on site.";

const IMG = (name: string) => encodeURI(`/assets/service/${name}.png`);
const PILL_IMAGE = IMG("Premium Red-Glow PC Build Render-1");

/* Expertise illustrations (public/assets/expertise, 4:3). */
const EXP = (n: number, time: string) =>
  encodeURI(`/assets/expertise/ChatGPT Image Nov 26, 2026, ${time}-${n}.png`);

/* An image per discipline, matched on the (admin-defined) group name.
   The four current disciplines use the expertise illustrations; the
   service renders remain as fallbacks for groups an admin may add. */
const KEYWORD_IMAGES: [RegExp, string][] = [
  [/diagnos|repair|hardware|computer/i, EXP(1, "11_15_38 AM")],
  [/network|wi-?fi|telecom/i, IMG("Connected Home Network Glow-4")],
  [/cctv|security/i, IMG("Graphite CCTV Camera with Glowing Shield Panels-6")],
  [/server|operating/i, IMG("Server Rack and Workstation Glow-5")],
  [/software|productivity|office|tool/i, EXP(2, "11_15_39 AM")],
  [/management|professional|sales|business|sourc/i, EXP(3, "11_15_41 AM")],
  [/language|personal|communication/i, EXP(4, "11_15_42 AM")],
];
const imageFor = (name: string) =>
  KEYWORD_IMAGES.find(([re]) => re.test(name))?.[1] ?? PILL_IMAGE;

/* Card surface: every discipline card sits on the brand --hero colour.
   Tiles are glassy (black/15) and flip to white with --hero ink on hover,
   so the classes that tiles use carry their own group-hover variants. */
interface Tone {
  card: string;
  muted: string;
  line: string;
  rule: string;
  lit: string;
  dim: string;
  accent: string;
}
const HERO: Tone = {
  card: "bg-hero text-white ring-1 ring-white/10 shadow-[0_30px_60px_-28px_rgb(0_0_0/0.55)]",
  muted: "text-white/60",
  line: "border-white/15",
  rule: "bg-white/30",
  lit: "bg-[#ffc9b5]",
  dim: "bg-white/20",
  accent: "text-[#ffc9b5]",
};

/* Deck geometry (lg+): where cards pin, and how far each one sits below
   the previous so a sliver of every covered card stays visible. */
const DECK_TOP = 96;
const DECK_STEP = 14;
/* How long (in viewport heights of scroll) the full stack holds once the
   last card has settled, before the deck scrolls away together. */
const DECK_HOLD = 0.3;
const deckSlot = (i: number) => DECK_TOP + i * DECK_STEP;

const LEVEL_RANK: Record<string, number> = {
  Proficient: 1,
  Advanced: 2,
  Expert: 3,
};
const rankOf = (level: string) => LEVEL_RANK[level] ?? 1;

const pad = (n: number) => String(n).padStart(2, "0");

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%/+";

/** Decode effect for [data-sk-scramble] labels: fades in as random glyphs,
    then resolves left to right into data-text. Reversible, so the labels
    turn back into noise when the card's reveal rewinds. */
function scramble(targets: ArrayLike<Element>, duration: number) {
  const tl = gsap.timeline();
  Array.from(targets).forEach((el, k) => {
    const node = el as HTMLElement;
    const text = node.dataset.text ?? node.textContent ?? "";
    const s = { p: 0 };
    let last = -1;
    const render = () => {
      // Re-roll the noise only every few hundredths of progress so it
      // flickers rather than strobes.
      const tick = Math.round(s.p * 40);
      if (tick === last && s.p < 1) return;
      last = tick;
      const done = Math.floor(s.p * text.length);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        out +=
          i < done || c === " "
            ? c
            : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      node.textContent = out;
    };
    tl.fromTo(
      node,
      { opacity: 0 },
      { opacity: 1, duration: 0.15, ease: "none" },
      k * 0.06,
    ).fromTo(
      s,
      { p: 0 },
      { p: 1, duration, ease: "power1.inOut", onUpdate: render },
      k * 0.06,
    );
  });
  return tl;
}

/** Card title: each word rises out of its own mask. */
function CardTitle({ id, text }: { id: string; text: string }) {
  return (
    <h3
      id={id}
      className="text-[1.375rem] leading-[1.15] sm:text-[clamp(1.5rem,2vw,1.75rem)] sm:leading-[1.1] font-semibold tracking-tight text-balance"
    >
      {text.split(" ").map((w, i) => (
        <React.Fragment key={i}>
          {i > 0 && " "}
          <span className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-bottom">
            <span data-sk-tword className="inline-block">
              {w}
            </span>
          </span>
        </React.Fragment>
      ))}
    </h3>
  );
}

/** Mono label that decodes out of random glyphs when its card reveals
    (driven by scramble() in the motion hook). Screen readers get the
    plain text; the animated copy is hidden from them. */
function ScrambleText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" data-sk-scramble data-text={text}>
        {text}
      </span>
    </span>
  );
}

/** "01 —— of 04" label above a card title. */
function CardIndex({
  index,
  label,
  tone,
}: {
  index: number;
  label: string;
  tone: Tone;
}) {
  return (
    <p
      data-sk-index
      className={cn(
        "flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] uppercase tabular-nums",
        tone.muted,
      )}
    >
      <span className="inline-block overflow-hidden">
        <span data-sk-inum className={cn("inline-block", tone.accent)}>
          {pad(index + 1)}
        </span>
      </span>
      <span
        data-sk-cardline
        aria-hidden="true"
        className={cn("h-px w-8 origin-left", tone.rule)}
      />
      <ScrambleText text={label} />
    </p>
  );
}

/* ---------- Signal meter: three ascending bars, lit up to the level ----------
   On reveal the bars spring up and the lit ones charge to peach; on row
   hover they ripple (sk-bar keyframes in globals.css). */
function SignalMeter({ rank, tone }: { rank: number; tone: Tone }) {
  return (
    <span
      aria-hidden="true"
      data-sk-meter
      className="flex h-[14px] shrink-0 items-end gap-[3px]"
    >
      {["h-[6px]", "h-[10px]", "h-[14px]"].map((h, i) => (
        <span
          key={i}
          data-sk-bar
          data-lit={i < rank ? "" : undefined}
          style={{ animationDelay: `${i * 70}ms` }}
          className={cn(
            "w-1 origin-bottom rounded-[1px] group-hover:animate-[sk-bar_0.65s_cubic-bezier(0.22,1,0.36,1)] motion-reduce:group-hover:animate-none",
            h,
            i < rank ? tone.lit : tone.dim,
          )}
        />
      ))}
    </span>
  );
}

/* ---------- Deck cards ---------- */
const cardShell = "relative origin-top overflow-hidden rounded-xl p-5 sm:p-8";

function DisciplineCard({
  group,
  index,
  total,
}: {
  group: SkillCategoryGroup;
  index: number;
  total: number;
}) {
  const tone = HERO;
  const titleId = `skills-${group.id}-title`;

  return (
    <article
      id={`skills-${group.id}`}
      data-sk-card
      aria-labelledby={titleId}
      className="mx-auto w-full lg:max-w-[66rem]"
    >
      <div data-sk-inner className={cn(cardShell, tone.card)}>
        {/* Ambient light + a faint dot grid fading in from the right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Gradients, not blur filters: blurred layers inside the
              scaling, pinned cards re-rasterise every frame and lag. */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_0%_0%,rgb(255_255_255/0.13),transparent_70%),radial-gradient(ellipse_60%_70%_at_100%_100%,rgb(0_0_0/0.28),transparent_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1px)] [mask-image:linear-gradient(to_left,black,transparent_70%)] bg-[size:18px_18px]" />
        </div>

        {/* grid-cols-1 (minmax(0,1fr)), not the implicit auto track: an auto
            track grows to the longest nowrap skill name and pushes the card
            past the screen edge on phones. */}
        <div className="relative grid grid-cols-1 gap-6 sm:gap-8 lg:h-[23rem] lg:grid-cols-12 lg:gap-10">
          {/* Info: index, title, then the skill tiles */}
          <div className="flex min-w-0 flex-col lg:col-span-7">
            <CardIndex index={index} label={`of ${pad(total)}`} tone={tone} />
            <div className="mt-5">
              <CardTitle id={titleId} text={group.name} />
            </div>
            {/* Skills: one row each, sharing the column height evenly */}
            <ul className="mt-6 flex w-full flex-1 flex-col sm:mt-8 lg:mt-7 lg:max-w-lg">
              {group.skills.map((skill, i) => {
                const rank = rankOf(skill.level);
                return (
                  <li
                    key={skill.name}
                    data-sk-row
                    // Phones: name with the level underneath, meter on the right.
                    // sm+: one line of number, name, level, meter.
                    className="group relative grid flex-1 grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 sm:grid-cols-[1.5rem_minmax(0,1fr)_auto_auto] sm:gap-x-4"
                  >
                    {/* Hover wash sweeping in from the left */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-linear-to-r from-white/9 via-white/4 to-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                    />
                    {/* Reveal sweep: a peach band crosses the row once as
                        it enters (hidden unless the motion hook runs) */}
                    <span
                      data-sk-sweep
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#ffc9b5]/5 via-[#ffc9b5]/20 to-[#ffc9b5]/5 opacity-0"
                    />
                    {/* Dividers: drawn left to right on reveal */}
                    {i === 0 && (
                      <span
                        data-sk-line
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-px origin-left bg-white/15"
                      />
                    )}
                    <span
                      data-sk-line
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px origin-left bg-white/15"
                    />
                    {/* Peach trace along the divider on hover */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#ffc9b5] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                    />
                    <span
                      data-sk-num
                      className={cn(
                        "relative row-span-2 font-mono text-[11px] tabular-nums sm:row-span-1 transition-colors duration-300 group-hover:text-[#ffc9b5]",
                        tone.muted,
                      )}
                    >
                      {pad(i + 1)}
                    </span>
                    <span className="relative -my-1 min-w-0 overflow-hidden py-1">
                      <span
                        data-sk-name
                        className="block text-[15px] leading-snug font-medium tracking-tight sm:truncate transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 lg:text-base"
                      >
                        {skill.name}
                      </span>
                    </span>
                    <ScrambleText
                      text={skill.level}
                      className={cn(
                        "relative col-start-2 row-start-2 font-mono text-[10px] tracking-[0.14em] uppercase sm:col-start-3 sm:row-start-1",
                        rank === 3 ? tone.accent : tone.muted,
                      )}
                    />
                    <span className="relative col-start-3 row-span-2 row-start-1 sm:col-start-4 sm:row-span-1">
                      <SignalMeter rank={rank} tone={tone} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Artwork on the right, as tall as the info column; WebGL
              ripple on hover (see RippleFX). */}
          <div
            data-sk-frame
            className="relative aspect-[16/10] overflow-hidden rounded-lg bg-black/15 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.6)] ring-1 ring-white/15 lg:col-span-5 lg:aspect-auto"
          >
            <div data-sk-media className="absolute inset-0">
              <div data-sk-img className="absolute inset-x-0 -inset-y-[12%]">
                <Image
                  src={imageFor(group.name)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 22rem, 100vw"
                  className="object-cover"
                />
                <RippleFX src={imageFor(group.name)} />
              </div>
            </div>
          </div>
        </div>

        <div
          data-sk-shade
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black opacity-0"
        />
      </div>
    </article>
  );
}

/* ---------- Section ---------- */
export const SkillsSection: React.FC<SkillsSectionProps> = ({
  skillGroups,
  onRequestConsultation,
}) => {
  const rootRef = useRef<HTMLElement>(null);
  const groups = skillGroups.filter((g) => g.skills.length > 0);
  const allSkills = groups.flatMap((g) => g.skills);
  const names = allSkills.map((s) => s.name);
  const tickerRows = [names, [...names].reverse()];

  useSkillsMotion(rootRef);

  return (
    <section
      id="skills"
      ref={rootRef}
      className="relative scroll-mt-16 overflow-x-clip bg-background py-20 text-foreground lg:py-32"
    >
      {/* ---------- Intro ---------- */}
      <Container>
        <div
          data-sk-intro
          className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-3xl">
            <p className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-hero uppercase dark:text-[#ffc9b5]">
              <span className="text-muted-foreground tabular-nums">03</span>
              <span
                data-sk-rule
                aria-hidden="true"
                className="h-px w-8 origin-left bg-border"
              />
              Expertise
            </p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-[1.75rem] lg:text-[2rem] lg:leading-[1.2]">
              {TITLE.split(" ").map((word, i) => (
                <React.Fragment key={i}>
                  {i > 0 && " "}
                  <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                    <span data-sk-word className="inline-block">
                      {word}
                    </span>
                  </span>
                </React.Fragment>
              ))}
            </h2>
            <p
              data-sk-head
              className="mt-4 line-clamp-2 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground"
            >
              Electronics training, bench-level repair and hands-on product
              sourcing: {pad(groups.length)} disciplines behind every build, fix
              and recommendation.
            </p>
          </div>
          <button
            data-sk-head
            type="button"
            onClick={onRequestConsultation}
            className="group inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 self-start rounded-full bg-hero pr-2 pl-5 text-sm font-semibold text-white transition-colors hover:bg-hero/90 focus-visible:ring-2 focus-visible:ring-hero focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none lg:self-auto"
          >
            Book a consultation
            <span className="flex size-7 items-center justify-center rounded-full bg-white/15">
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        </div>
      </Container>

      {/* ---------- Deck ---------- */}
      <Container>
        <div
          data-sk-deck
          className="mt-12 flex flex-col gap-6 lg:mt-16 lg:gap-[10vh]"
        >
          {groups.map((g, i) => (
            <DisciplineCard
              key={g.id}
              group={g}
              index={i}
              total={groups.length}
            />
          ))}
        </div>
      </Container>

      {/* ---------- Kinetic ticker ---------- */}
      {names.length > 0 && (
        <div
          aria-hidden="true"
          className="mt-16 border-y border-border py-6 select-none lg:py-8"
        >
          {tickerRows.map((row, ri) => (
            <div
              key={ri}
              data-sk-ticker
              className={cn(
                "flex w-max items-center gap-8 text-[clamp(2rem,5.2vw,4.75rem)] leading-[1.1] font-semibold tracking-tighter whitespace-nowrap",
                ri === 0
                  ? "text-transparent [-webkit-text-stroke:1px_var(--foreground)]"
                  : "mt-2 text-foreground",
              )}
            >
              {[...row, ...row].map((n, i) => (
                <React.Fragment key={i}>
                  <span>{n}</span>
                  <span
                    className="size-[0.22em] shrink-0 rotate-45 rounded-[2px]"
                    style={{ background: ri === 0 ? PEACH : "var(--hero)" }}
                  />
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

/* ---------- Motion ----------
   Everything is scrubbed to scroll, so it plays both ways.
   Reduced motion: nothing animates, nothing pins; cards simply stack. */
function useSkillsMotion(rootRef: React.RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || reduced()) return;
      const q = gsap.utils.selector(root);
      const intro = q("[data-sk-intro]")[0];

      /* Header: the rule draws, the title words rise out of their masks,
         then the copy and button follow. */
      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: intro,
            start: "top 88%",
            end: "top 45%",
            scrub: 1,
          },
        })
        .from(q("[data-sk-rule]"), { scaleX: 0, duration: 0.4 }, 0)
        .from(
          q("[data-sk-word]"),
          { yPercent: 115, rotate: 4, duration: 0.6, stagger: 0.07 },
          0.05,
        )
        .from(
          q("[data-sk-head]"),
          { y: 30, opacity: 0, duration: 0.5, stagger: 0.12 },
          0.35,
        );

      /* Ticker: the two rows slide in opposite directions. */
      q("[data-sk-ticker]").forEach((row, i) => {
        const shift = () => window.innerWidth * 0.35;
        gsap.fromTo(
          row,
          { x: () => (i % 2 ? -shift() : 0) },
          {
            x: () => (i % 2 ? 0 : -shift()),
            ease: "none",
            scrollTrigger: {
              trigger: row,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
              // The ticker sits below the deck: measure it after the last
              // card's pin has added its hold spacing.
              refreshPriority: -1,
            },
          },
        );
      });

      /* Card contents.
         Photo (scrubbed): opens from an inset and settles from a zoom
         while drifting in parallax.
         Text (scrubbed to scroll, per piece): as a piece comes up from the
         bottom edge its reveal advances with the scroll over ENTER of a
         viewport, and as it leaves at the top it winds back over EXIT.
         Scroll down or up and the animation follows the scrollbar, in
         either direction, slowed only by a short smoothing tween.
         - head: the index rule draws, "of 04" decodes, title words rise
           out of a blur;
         - each row: a peach sweep crosses it, the divider draws, the name
           slides up out of its mask, the level decodes and the meter
           springs up and charges, flashing once when full. */
      const ENTER = 0.3;
      const EXIT = 0.22;
      const SMOOTH = 0.45;
      /* Exit line: a piece hides once its bottom passes EXIT_TOP (just under
         the floating navbar) and reveals again when it comes back down.
         On lg+ the deck pins, so a row sits still on screen until every
         pin releases at deckRelease(); from there its card scrolls up from
         its slot, so the row's exit is release + (slot + its offset in the
         card). Below lg (or reduced deck) plain layout positions apply. */
      const EXIT_TOP = 0.1;
      let deckRelease: (() => number) | null = null;
      const exitFor =
        (el: Element, card: Element, cardIndex: number) =>
        (): number | string => {
          if (!deckRelease) return `bottom ${EXIT_TOP * 100}%`;
          const inner = card.querySelector("[data-sk-inner]") ?? card;
          const offset =
            el.getBoundingClientRect().bottom -
            inner.getBoundingClientRect().top;
          return (
            deckRelease() +
            deckSlot(cardIndex) +
            offset -
            window.innerHeight * EXIT_TOP
          );
        };

      /* Maps the scroll position onto the timeline's progress:
         in = how far through the entry band (start → start + ENTER·vh),
         out = how far through the exit band (end − EXIT·vh → end),
         progress = in × (1 − out). Outside the trigger it settles at 0. */
      const clamp01 = gsap.utils.clamp(0, 1);
      const revealOn = (
        el: Element,
        tl: gsap.core.Timeline,
        start: string,
        end: () => number | string,
      ) => {
        const follow = (self: ScrollTrigger) => {
          const vh = window.innerHeight;
          const y = self.scroll();
          const pIn = clamp01((y - self.start) / (vh * ENTER));
          const pOut = clamp01((y - (self.end - vh * EXIT)) / (vh * EXIT));
          gsap.to(tl, {
            progress: pIn * (1 - pOut),
            duration: SMOOTH,
            ease: "power2.out",
            overwrite: true,
          });
        };
        ScrollTrigger.create({
          trigger: el,
          start,
          end,
          // Measured after the deck pins, whose release sets the exit.
          refreshPriority: -1,
          invalidateOnRefresh: true,
          onUpdate: follow,
          onRefresh: follow,
        });
      };

      const cards = q("[data-sk-card]");
      cards.forEach((card, ci) => {
        const $ = (sel: string) => card.querySelectorAll(sel);

        const head = gsap.timeline({
          paused: true,
          defaults: { ease: "expo.out" },
        });
        head
          .from($("[data-sk-cardline]"), { scaleX: 0, duration: 0.9 }, 0)
          .from($("[data-sk-inum]"), { yPercent: 110, duration: 0.7 }, 0.05)
          .add(scramble($("[data-sk-index] [data-sk-scramble]"), 0.6), 0.2)
          .from(
            $("[data-sk-tword]"),
            {
              yPercent: 115,
              rotate: 6,
              opacity: 0,
              filter: "blur(8px)",
              duration: 1.1,
              stagger: 0.07,
              clearProps: "filter",
            },
            0.1,
          );

        const title = card.querySelector("[data-sk-index]");
        // The head's exit follows the title, the last piece of it.
        const titleEnd = card.querySelector("h3") ?? title;
        if (title && titleEnd)
          revealOn(title, head, "top 92%", exitFor(titleEnd, card, ci));

        card.querySelectorAll("[data-sk-row]").forEach((row) => {
          const at = 0;
          const bars = row.querySelectorAll("[data-sk-bar]");
          const lit = row.querySelectorAll("[data-sk-bar][data-lit]");
          const reveal = gsap.timeline({
            paused: true,
            defaults: { ease: "expo.out" },
          });
          reveal
            .fromTo(
              row.querySelector("[data-sk-sweep]"),
              { opacity: 1, scaleX: 0, transformOrigin: "0% 50%" },
              {
                scaleX: 1,
                duration: 0.45,
                ease: "power3.in",
                immediateRender: true,
              },
              at,
            )
            .set(row.querySelector("[data-sk-sweep]"), {
              transformOrigin: "100% 50%",
            })
            .to(
              row.querySelector("[data-sk-sweep]"),
              { scaleX: 0, duration: 0.6, ease: "expo.out" },
              ">",
            )
            .from(
              row.querySelectorAll("[data-sk-line]"),
              { scaleX: 0, duration: 1.1, ease: "expo.inOut" },
              at,
            )
            .from(
              row.querySelector("[data-sk-num]"),
              { x: -10, opacity: 0, duration: 0.6 },
              at + 0.2,
            )
            .from(
              row.querySelector("[data-sk-name]"),
              { yPercent: 110, duration: 0.8 },
              at + 0.2,
            )
            .add(
              scramble(row.querySelectorAll("[data-sk-scramble]"), 0.7),
              at + 0.35,
            )
            .from(
              bars,
              {
                scaleY: 0,
                duration: 0.55,
                stagger: 0.07,
                ease: "back.out(3)",
              },
              at + 0.45,
            )
            .from(
              lit,
              {
                backgroundColor: "rgb(255 255 255 / 0.2)",
                duration: 0.25,
                stagger: 0.07,
                ease: "none",
              },
              at + 0.55,
            )
            .fromTo(
              lit,
              { boxShadow: "0 0 0px 0px rgb(255 201 181 / 0)" },
              {
                boxShadow: "0 0 10px 1px rgb(255 201 181 / 0.85)",
                duration: 0.22,
                yoyo: true,
                repeat: 1,
                ease: "sine.inOut",
              },
              at + 0.55 + lit.length * 0.07,
            );

          revealOn(row, reveal, "top 95%", exitFor(row, card, ci));
        });

        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              end: "top 30%",
              scrub: 1,
            },
          })
          .fromTo(
            $("[data-sk-frame]"),
            { clipPath: "inset(16% 12% 16% 12% round 20px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 8px)",
              duration: 0.8,
              ease: "power2.out",
            },
            0,
          )
          .fromTo(
            $("[data-sk-media]"),
            { scale: 1.35 },
            { scale: 1, duration: 1, ease: "power2.out" },
            0,
          );

        const img = card.querySelector("[data-sk-img]");
        if (img)
          gsap.fromTo(
            img,
            { yPercent: -9 },
            {
              yPercent: 9,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "top top",
                scrub: true,
              },
            },
          );
      });

      /* Deck (lg+): each card pins at its slot and the next slides over
         it; the covered card shrinks back and darkens. The last card
         settles into its slot too and the whole stack holds there for a
         moment (DECK_HOLD) while it shrinks and darkens like the others,
         then every pin releases together and the deck
         scrolls away as one. The last card's pin adds that hold as real
         spacing, so the content below waits for it. */
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const last = cards[cards.length - 1];
        if (!last || cards.length < 2) return;
        const slot = deckSlot;

        // During the hold the last card settles back into the stack the
        // same way the covered cards did (shrinks and darkens), so it reads
        // as placed before the deck leaves.
        const settle = gsap
          .timeline({ defaults: { ease: "none" } })
          .to(last.querySelector("[data-sk-inner]"), { scale: 0.95 }, 0)
          .to(last.querySelector("[data-sk-shade]"), { opacity: 0.5 }, 0);

        const lastPin = ScrollTrigger.create({
          trigger: last,
          start: `top top+=${slot(cards.length - 1)}`,
          end: () => `+=${window.innerHeight * DECK_HOLD}`,
          animation: settle,
          scrub: true,
          pin: true,
          pinSpacing: true,
          // No refreshPriority boost: it must be measured AFTER the pinned
          // Portfolio section above (whose spacing shifts everything down),
          // or it pins too early and shows over that section. Creating it
          // before the other deck pins is enough for them to read its end.
          invalidateOnRefresh: true,
        });

        cards.forEach((card, i) => {
          if (i === cards.length - 1) return;
          ScrollTrigger.create({
            trigger: card,
            start: `top top+=${slot(i)}`,
            end: () => lastPin.end,
            pin: true,
            pinSpacing: false,
            invalidateOnRefresh: true,
          });

          const next = cards[i + 1];
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: next,
                start: "top bottom",
                end: `top top+=${slot(i + 1)}`,
                scrub: true,
              },
            })
            .to(card.querySelector("[data-sk-inner]"), { scale: 0.95 }, 0)
            .to(card.querySelector("[data-sk-shade]"), { opacity: 0.5 }, 0);
        });

        // The reveal triggers were created before these pins existed and
        // measured their exits from plain layout; re-measure now that the
        // deck's release point is known.
        deckRelease = () => lastPin.end;
        ScrollTrigger.refresh();
        return () => {
          deckRelease = null;
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );
}
