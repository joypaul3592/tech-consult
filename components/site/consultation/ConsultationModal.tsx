import React, { useEffect, useId, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  MessageSquareIcon,
  XIcon,
} from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { storageService } from "@/lib/portfolio/storageService";
import { ServiceCategory } from "@/types/portfolio";

interface ConsultationModalProps {
  isOpen: boolean;
  preselectedCategory?: string;
  onClose: () => void;
}

/* Consultation booking, in the site's own language: a brand-red header
   band (same surface as the Skills / Contact cards), then three numbered
   steps with underline fields like the Contact form, service chips and
   pill toggles, and a pinned footer with the submit button.
   Closes on Esc, on the backdrop and on the close button; the page behind
   is locked (Lenis stopped) while it is open. */

const CATEGORY_OPTIONS: { id: ServiceCategory | "other"; label: string }[] = [
  { id: "pc_build", label: "Custom PC Build" },
  { id: "laptop_buying", label: "Laptop Buying" },
  { id: "smartphone_advice", label: "Smartphone Advice" },
  { id: "display_tv", label: "TV & Monitor" },
  { id: "server_workstation", label: "Workstation / Server" },
  { id: "cctv_security", label: "CCTV & Security" },
  { id: "laptop_repair", label: "Laptop Repair" },
  { id: "mobile_repair", label: "Mobile Diagnostics" },
  { id: "networking_wifi", label: "Mesh Wi-Fi & Networking" },
  { id: "software_optimization", label: "OS Optimization" },
  { id: "general_it", label: "General / Office IT" },
];

/* Portfolio "request similar" passes project categories; map them onto
   the service ids above so the right chip is preselected. */
const PROJECT_TO_SERVICE: Record<string, string> = {
  custom_pc: "pc_build",
  networking: "networking_wifi",
  cctv: "cctv_security",
  hardware_repair: "laptop_repair",
  it_infra: "server_workstation",
};
const normalizeCategory = (c?: string) =>
  c ? (PROJECT_TO_SERVICE[c] ?? c) : "pc_build";
const categoryLabel = (id: string) =>
  CATEGORY_OPTIONS.find((o) => o.id === id)?.label ?? id;

const URGENCY = [
  { id: "immediate_48h", label: "Within 48h" },
  { id: "within_week", label: "This week" },
  { id: "flexible", label: "Flexible" },
] as const;

const CONTACT_METHODS = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "phone", label: "Call" },
  { id: "email", label: "Email" },
] as const;

const BUDGET = { min: 15000, max: 500000, step: 5000 };
const taka = (n: number) => `৳${n.toLocaleString("en-IN")}`;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hero focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:focus-visible:ring-[#ffc9b5]";

const input =
  "mt-2 block w-full rounded-none border-0 border-b border-border bg-transparent px-0 pt-1 pb-3 text-[15px] text-foreground placeholder:text-muted-foreground/60 focus:ring-0 focus:outline-none";

/** Label + control + an underline that draws in on focus (as in Contact). */
function Field({
  id,
  label,
  optional,
  className,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("group relative", className)}>
      <label
        htmlFor={id}
        className="flex items-baseline gap-2 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase transition-colors group-focus-within:text-hero sm:text-[11px] dark:group-focus-within:text-[#ffc9b5]"
      >
        {label}
        {optional && (
          <span className="tracking-normal normal-case opacity-70">
            optional
          </span>
        )}
      </label>
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-hero transition-transform duration-500 ease-out group-focus-within:scale-x-100 dark:bg-[#ffc9b5]"
      />
    </div>
  );
}

/** "01 —— What you need" step heading. */
function Step({ n, title }: { n: number; title: string }) {
  return (
    <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-hero uppercase dark:text-[#ffc9b5]">
      <span className="text-muted-foreground tabular-nums">
        {String(n).padStart(2, "0")}
      </span>
      <span aria-hidden="true" className="h-px w-6 bg-border" />
      {title}
    </p>
  );
}

/** Pill toggle group backed by radio inputs. */
function Segmented<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase sm:text-[11px]">
        {legend}
      </legend>
      <div className="mt-3 inline-flex rounded-full p-1 ring-1 ring-border">
        {options.map((o) => (
          <label
            key={o.id}
            className="cursor-pointer rounded-full px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground has-[:checked]:bg-foreground has-[:checked]:font-medium has-[:checked]:text-background has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-hero"
          >
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const emptyForm = (category?: string) => ({
  fullName: "",
  email: "",
  phone: "",
  serviceCategory: normalizeCategory(category),
  budgetBDT: 75000,
  primaryUseCase: "",
  preferredBrands: "",
  currentDeviceOrSpecs: "",
  technicalIssueDescription: "",
  location: "Dhaka",
  urgency: "within_week" as (typeof URGENCY)[number]["id"],
  preferredContactMethod: "whatsapp" as (typeof CONTACT_METHODS)[number]["id"],
});

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  preselectedCategory,
  onClose,
}) => {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const dialogRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  const [formData, setFormData] = useState(() =>
    emptyForm(preselectedCategory),
  );
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync the preselected category when the prop changes (adjust state during render)
  const [prevCategory, setPrevCategory] = useState(preselectedCategory);
  if (preselectedCategory !== prevCategory) {
    setPrevCategory(preselectedCategory);
    if (preselectedCategory) {
      setFormData((prev) => ({
        ...prev,
        serviceCategory: normalizeCategory(preselectedCategory),
      }));
    }
  }

  // The parent passes an inline onClose, which changes on every parent
  // render (e.g. while the page scrolls). Read it through a ref so the
  // effect below runs only on open/close and never steals focus mid-typing.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Lock the page behind, close on Esc, and move focus into the dialog.
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    lenis?.stop();
    dialogRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [isOpen, lenis]);

  if (!isOpen) return null;

  const update = (patch: Partial<typeof formData>) =>
    setFormData((prev) => ({ ...prev, ...patch }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formData.primaryUseCase.trim()) {
      setErrorMsg("Tell us what it's for: the workload or main use case.");
      return;
    }
    if (!formData.fullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!formData.email.trim() || !formData.email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!formData.phone.trim() || formData.phone.length < 8) {
      setErrorMsg("Please provide a valid phone or WhatsApp number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = storageService.createInquiry({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        whatsapp: formData.phone.trim(),
        serviceCategory: formData.serviceCategory,
        budgetBDT: Number(formData.budgetBDT) || 0,
        primaryUseCase: formData.primaryUseCase.trim(),
        preferredBrands: formData.preferredBrands.trim(),
        currentDeviceOrSpecs: formData.currentDeviceOrSpecs.trim(),
        technicalIssueDescription: formData.technicalIssueDescription.trim(),
        location: formData.location.trim(),
        urgency: formData.urgency,
        preferredContactMethod: formData.preferredContactMethod,
      });
      setSubmittedId(created.id);
    } catch {
      setErrorMsg(
        "Couldn't record your request. Please try again or message us on WhatsApp.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDone = () => {
    setSubmittedId(null);
    setFormData(emptyForm(preselectedCategory));
    onClose();
  };

  const settings = storageService.getSettings();
  const ownerFirst = settings.ownerName?.split(" ").pop() || "there";
  const alertEmail =
    settings.notificationSettings?.adminNotificationEmail ||
    settings.contactEmail;
  const waPhone = (
    settings.notificationSettings?.adminNotificationPhone ||
    settings.whatsappNumber ||
    ""
  ).replace(/[^0-9]/g, "");
  const waText = encodeURIComponent(
    `Hello ${ownerFirst},\n\nI just requested a consultation on Tech Consult BD.\n• Reference: ${submittedId}\n• Name: ${formData.fullName}\n• Service: ${categoryLabel(formData.serviceCategory)}\n• Budget: ${taka(Number(formData.budgetBDT) || 0)}\n• Urgency: ${URGENCY.find((u) => u.id === formData.urgency)?.label}\n• Notes: ${formData.technicalIssueDescription || formData.primaryUseCase || "N/A"}`,
  );
  const budgetPct =
    ((formData.budgetBDT - BUDGET.min) / (BUDGET.max - BUDGET.min)) * 100;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-sm motion-safe:animate-[modal-fade_200ms_ease-out] sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id("title")}
        tabIndex={-1}
        className="relative flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-card text-card-foreground shadow-[0_40px_90px_-30px_rgb(0_0_0/0.6)] ring-1 ring-border outline-none motion-safe:animate-[modal-rise_320ms_cubic-bezier(0.22,1,0.36,1)] sm:max-h-[90vh] sm:rounded-2xl"
      >
        {/* ---------- Header band ---------- */}
        <header className="relative isolate shrink-0 overflow-hidden bg-hero px-6 pt-6 pb-7 text-white sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_90%_at_0%_0%,rgb(255_255_255/0.14),transparent_70%),radial-gradient(ellipse_60%_90%_at_100%_100%,rgb(0_0_0/0.3),transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 mask-[linear-gradient(to_left,black,transparent_65%)] bg-[radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1px)] bg-size-[18px_18px]"
          />
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-[#ffc9b5] uppercase">
                Consultation
                <span aria-hidden="true" className="h-px w-6 bg-white/30" />
                <span className="text-white/60">Free first call</span>
              </p>
              <h2
                id={id("title")}
                className="mt-3 text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-[1.75rem]"
              >
                {submittedId
                  ? "Request received."
                  : "Tell us what you're planning."}
              </h2>
              {!submittedId && (
                <p className="mt-2 max-w-md text-sm leading-relaxed text-white/70">
                  A few details now means a clear, costed plan back within 4–12
                  business hours.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 transition-colors hover:bg-white hover:text-hero focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <XIcon className="size-4" />
            </button>
          </div>
        </header>

        {submittedId ? (
          /* ---------- Success ---------- */
          <div className="overflow-y-auto px-6 py-10 sm:px-8">
            <span className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2Icon className="size-6" />
            </span>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
              Your request is logged and an alert has gone to{" "}
              <span className="font-medium text-foreground">{alertEmail}</span>.
              Expect a reply within 4 to 12 business hours, by{" "}
              {CONTACT_METHODS.find(
                (m) => m.id === formData.preferredContactMethod,
              )?.label.toLowerCase()}
              .
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs text-muted-foreground ring-1 ring-border">
              Ref
              <span className="text-foreground">{submittedId}</span>
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {waPhone && (
                <a
                  href={`https://wa.me/${waPhone}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-600/90",
                    focusRing,
                  )}
                >
                  <MessageSquareIcon className="size-4" />
                  Send a copy on WhatsApp
                </a>
              )}
              <button
                type="button"
                onClick={handleDone}
                className={cn(
                  "inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-hero hover:text-hero dark:hover:border-[#ffc9b5] dark:hover:text-[#ffc9b5]",
                  focusRing,
                )}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* ---------- Form ---------- */
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex min-h-0 flex-1 flex-col"
          >
            <div
              data-lenis-prevent
              className="min-h-0 flex-1 space-y-10 overflow-y-auto px-6 py-8 sm:px-8"
            >
              {/* 01 — What you need */}
              <section className="space-y-7">
                <Step n={1} title="What you need" />

                <fieldset>
                  <legend className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase sm:text-[11px]">
                    Service
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {CATEGORY_OPTIONS.map((opt) => (
                      <label
                        key={opt.id}
                        className="cursor-pointer rounded-full border border-border px-3.5 py-2 text-sm text-foreground transition-colors hover:border-foreground/40 has-[:checked]:border-hero has-[:checked]:bg-hero has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-hero has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card"
                      >
                        <input
                          type="radio"
                          name="serviceCategory"
                          value={opt.id}
                          checked={formData.serviceCategory === opt.id}
                          onChange={() => update({ serviceCategory: opt.id })}
                          className="sr-only"
                        />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <div className="flex items-end justify-between gap-4">
                    <label
                      htmlFor={id("budget")}
                      className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase sm:text-[11px]"
                    >
                      Hardware budget
                    </label>
                    <output
                      htmlFor={id("budget")}
                      className="text-xl font-semibold tracking-tight text-foreground tabular-nums"
                    >
                      {taka(formData.budgetBDT)}
                      {formData.budgetBDT >= BUDGET.max && "+"}
                    </output>
                  </div>
                  <input
                    id={id("budget")}
                    type="range"
                    min={BUDGET.min}
                    max={BUDGET.max}
                    step={BUDGET.step}
                    value={formData.budgetBDT}
                    onChange={(e) =>
                      update({ budgetBDT: Number(e.target.value) })
                    }
                    style={{
                      background: `linear-gradient(to right, var(--hero) ${budgetPct}%, var(--border) ${budgetPct}%)`,
                    }}
                    className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full accent-hero [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-hero [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-hero [&::-webkit-slider-thumb]:shadow-[0_2px_6px_rgb(0_0_0/0.35)]"
                  />
                  <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground tabular-nums">
                    <span>{taka(BUDGET.min)}</span>
                    <span>{taka(250000)}</span>
                    <span>{taka(BUDGET.max)}+</span>
                  </div>
                </div>
              </section>

              {/* 02 — The details */}
              <section className="space-y-7">
                <Step n={2} title="The details" />
                <Field id={id("use")} label="What's it for?">
                  <input
                    id={id("use")}
                    type="text"
                    required
                    placeholder="4K DaVinci Resolve editing, 240Hz Valorant, office network…"
                    value={formData.primaryUseCase}
                    onChange={(e) => update({ primaryUseCase: e.target.value })}
                    className={input}
                  />
                </Field>
                <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-8">
                  <Field id={id("device")} label="Current device" optional>
                    <input
                      id={id("device")}
                      type="text"
                      placeholder="Core i5 8th gen, 8GB RAM, GTX 1060"
                      value={formData.currentDeviceOrSpecs}
                      onChange={(e) =>
                        update({ currentDeviceOrSpecs: e.target.value })
                      }
                      className={input}
                    />
                  </Field>
                  <Field id={id("brands")} label="Preferred brands" optional>
                    <input
                      id={id("brands")}
                      type="text"
                      placeholder="AMD, ASUS, WD, MikroTik"
                      value={formData.preferredBrands}
                      onChange={(e) =>
                        update({ preferredBrands: e.target.value })
                      }
                      className={input}
                    />
                  </Field>
                </div>
                <Field id={id("notes")} label="Anything else" optional>
                  <textarea
                    id={id("notes")}
                    rows={3}
                    placeholder="Cooling issues, room size, storage needs, vendor quotes you want reviewed…"
                    value={formData.technicalIssueDescription}
                    onChange={(e) =>
                      update({ technicalIssueDescription: e.target.value })
                    }
                    className={cn(input, "resize-none leading-relaxed")}
                  />
                </Field>
              </section>

              {/* 03 — How to reach you */}
              <section className="space-y-7">
                <Step n={3} title="How to reach you" />
                <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-8">
                  <Field id={id("name")} label="Full name">
                    <input
                      id={id("name")}
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="e.g. Arif Hossain"
                      value={formData.fullName}
                      onChange={(e) => update({ fullName: e.target.value })}
                      className={input}
                    />
                  </Field>
                  <Field id={id("email")} label="Email">
                    <input
                      id={id("email")}
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="name@domain.com"
                      value={formData.email}
                      onChange={(e) => update({ email: e.target.value })}
                      className={input}
                    />
                  </Field>
                  <Field id={id("phone")} label="Phone / WhatsApp">
                    <input
                      id={id("phone")}
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+880 1711 000000"
                      value={formData.phone}
                      onChange={(e) => update({ phone: e.target.value })}
                      className={input}
                    />
                  </Field>
                  <Field id={id("location")} label="Location">
                    <input
                      id={id("location")}
                      type="text"
                      autoComplete="address-level2"
                      placeholder="Mirpur, Dhaka"
                      value={formData.location}
                      onChange={(e) => update({ location: e.target.value })}
                      className={input}
                    />
                  </Field>
                </div>
                <div className="flex flex-wrap gap-x-10 gap-y-6">
                  <Segmented
                    name="urgency"
                    legend="When"
                    options={URGENCY}
                    value={formData.urgency}
                    onChange={(v) => update({ urgency: v })}
                  />
                  <Segmented
                    name="contactMethod"
                    legend="Reply via"
                    options={CONTACT_METHODS}
                    value={formData.preferredContactMethod}
                    onChange={(v) => update({ preferredContactMethod: v })}
                  />
                </div>
              </section>
            </div>

            {/* ---------- Footer ---------- */}
            <div className="shrink-0 border-t border-border bg-card px-6 py-4 sm:px-8">
              {errorMsg && (
                <p
                  role="alert"
                  className="mb-3 flex items-center gap-2 text-sm text-danger"
                >
                  <AlertCircleIcon className="size-4 shrink-0" />
                  {errorMsg}
                </p>
              )}
              <div className="flex items-center justify-between gap-4">
                <p className="hidden font-mono text-[11px] tracking-[0.08em] text-muted-foreground sm:block">
                  Confidential · no spam
                </p>
                <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={onClose}
                    className={cn(
                      "h-11 cursor-pointer rounded-full px-5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                      focusRing,
                    )}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={cn(
                      "group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-hero pr-1.5 pl-5 text-sm font-semibold text-white transition-colors hover:bg-hero/90 disabled:cursor-wait disabled:opacity-70",
                      focusRing,
                    )}
                  >
                    {isSubmitting ? "Sending…" : "Request consultation"}
                    <span className="relative flex size-8 items-center justify-center overflow-hidden rounded-full bg-white/15">
                      <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-[200%]" />
                      <ArrowRightIcon className="absolute size-4 -translate-x-[200%] transition-transform duration-300 group-hover:translate-x-0" />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
