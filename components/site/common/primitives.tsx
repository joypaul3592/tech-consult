import React from "react";
import { cn } from "@/lib/utils";

/* Shared layout primitives for the public site, so every section follows the
   same grid, rhythm and type scale. */

export function Container({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", className)}>
      {children}
    </div>
  );
}

export function Section({
  id,
  tone = "default",
  className,
  children,
}: {
  id?: string;
  tone?: "default" | "muted";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-16 py-20 lg:py-28",
        tone === "muted" && "border-y border-border bg-muted/60",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  action,
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-12 grid grid-cols-1 gap-6 lg:mb-16 lg:grid-cols-12 lg:items-end lg:gap-12">
      <div className="lg:col-span-7">
        <p className="flex items-center gap-3 text-sm font-medium text-primary">
          <span className="tabular-nums text-muted-foreground">{index}</span>
          <span aria-hidden="true" className="h-px w-8 bg-border" />
          {eyebrow}
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
          {title}
        </h2>
      </div>
      {(description || action) && (
        <div className="lg:col-span-5">
          {description && (
            <p className="text-base leading-relaxed text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          {action && <div className={cn(description && "mt-6")}>{action}</div>}
        </div>
      )}
    </div>
  );
}

export function FilterChips({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "noBar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0",
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              "h-9 shrink-0 cursor-pointer rounded-full border px-4 text-sm whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
              active
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export const btn = {
  primary: cn(
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90",
    focusRing,
  ),
  secondary: cn(
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-sm font-medium whitespace-nowrap text-foreground transition-colors hover:border-foreground/25 hover:bg-muted",
    focusRing,
  ),
  ghost: cn(
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
    focusRing,
  ),
  link: cn(
    "inline-flex cursor-pointer items-center gap-1.5 rounded text-sm font-medium text-foreground transition-colors hover:text-primary",
    focusRing,
  ),
};

/* Variants for controls sitting on the solid hero/navbar band. */
const heroFocusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-hero";

export const heroBtn = {
  primary: cn(
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-medium whitespace-nowrap text-hero transition-colors hover:bg-white/90",
    heroFocusRing,
  ),
  secondary: cn(
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/35 px-5 text-sm font-medium whitespace-nowrap text-white transition-colors hover:border-white/60 hover:bg-white/10",
    heroFocusRing,
  ),
  ghost: cn(
    "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium whitespace-nowrap text-white/80 transition-colors hover:bg-white/10 hover:text-white",
    heroFocusRing,
  ),
};
