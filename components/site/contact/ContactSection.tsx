"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  MessageSquareIcon,
  PhoneIcon,
} from "@/components/icons/Icons";
import { SiteSettings } from "@/types/portfolio";
import { storageService } from "@/lib/portfolio/storageService";
import { cn } from "@/lib/utils";
import { Section } from "../common/primitives";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Contact: header like the other sections; a brand-red "direct lines" card
   (email, call, WhatsApp, base, hours) beside a light, underline-style form
   whose service is picked from chips. Scroll reveals are scrubbed; focus
   draws a brand underline under the active field. */

const SERVICE_OPTIONS = [
  "Custom PC Build Consultation",
  "Laptop Buying Consultation",
  "Smartphone Buying Advice",
  "Server / Workstation Consultation",
  "CCTV Security Planning",
  "Networking & Mesh Wi-Fi",
  "Laptop Diagnostics & Repair",
  "General IT Support",
];

const TITLE = "Let's sort out your tech.";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hero focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface ContactSectionProps {
  settings: SiteSettings;
}

/** Label + control + an underline that draws in on focus. */
function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div data-ct-field className="group relative">
      <label
        htmlFor={id}
        className="block font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase transition-colors group-focus-within:text-hero sm:text-[11px] dark:group-focus-within:text-[#ffc9b5]"
      >
        {label}
      </label>
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-hero transition-transform duration-500 ease-out group-focus-within:scale-x-100 dark:bg-[#ffc9b5]"
      />
    </div>
  );
}

const input =
  "mt-2 block w-full rounded-none border-0 border-b border-border bg-transparent px-0 pt-1 pb-3 text-base text-foreground placeholder:text-muted-foreground/60 focus:ring-0 focus:outline-none";

export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    serviceRequired: "Custom PC Build Consultation",
    budgetRange: "৳50,000 - ৳150,000 BDT",
    message: "",
    contactMethod: "whatsapp" as "whatsapp" | "phone" | "email",
  });

  const [submitted, setSubmitted] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    name: string;
    phone: string;
    service: string;
    message: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.message.trim()
    ) {
      setErrorMsg("Please complete all required fields.");
      return;
    }

    try {
      storageService.createInquiry({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        whatsapp: formData.phone.trim(),
        serviceCategory: formData.serviceRequired,
        budgetBDT: 75000,
        primaryUseCase: `Direct Contact Inquiry: ${formData.serviceRequired}`,
        technicalIssueDescription: formData.message.trim(),
        location: settings.location,
        urgency: "within_week",
        preferredContactMethod: formData.contactMethod,
      });

      setSubmittedPayload({
        name: formData.fullName.trim(),
        phone: formData.phone.trim(),
        service: formData.serviceRequired,
        message: formData.message.trim(),
      });
      setSubmitted(true);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        serviceRequired: "Custom PC Build Consultation",
        budgetRange: "৳50,000 - ৳150,000 BDT",
        message: "",
        contactMethod: "whatsapp",
      });
    } catch {
      setErrorMsg("An error occurred while submitting your message.");
    }
  };

  const whatsappDirectUrl = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi ${settings.ownerName}, I have an inquiry regarding IT consultation & services.`)}`;

  const update = (patch: Partial<typeof formData>) =>
    setFormData((prev) => ({ ...prev, ...patch }));

  const lines: {
    icon: React.ElementType;
    label: string;
    value: string;
    href?: string;
    external?: boolean;
  }[] = [
    {
      icon: MailIcon,
      label: "Email",
      value: settings.contactEmail,
      href: `mailto:${settings.contactEmail}`,
    },
    {
      icon: PhoneIcon,
      label: "Call",
      value: settings.phone,
      href: `tel:${settings.phone.replace(/[^0-9+]/g, "")}`,
    },
    {
      icon: MessageSquareIcon,
      label: "WhatsApp",
      value: settings.whatsappNumber,
      href: whatsappDirectUrl,
      external: true,
    },
    { icon: MapPinIcon, label: "Base", value: settings.address },
    { icon: ClockIcon, label: "Hours", value: settings.businessHours },
  ].filter((l) => l.value);

  useContactMotion(rootRef);

  return (
    <Section id="contact">
      <div ref={rootRef}>
        {/* ---------- Header ---------- */}
        <div className="mb-12 flex flex-col gap-8 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-hero uppercase dark:text-[#ffc9b5]">
              <span className="text-muted-foreground tabular-nums">07</span>
              <span
                data-ct-rule
                aria-hidden="true"
                className="h-px w-8 origin-left bg-border"
              />
              Contact
            </p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-[1.75rem] lg:text-[2rem] lg:leading-[1.2]">
              {TITLE.split(" ").map((word, i) => (
                <React.Fragment key={i}>
                  {i > 0 && " "}
                  <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                    <span data-ct-word className="inline-block">
                      {word}
                    </span>
                  </span>
                </React.Fragment>
              ))}
            </h2>
            <p
              data-ct-head
              className="mt-4 line-clamp-2 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground"
            >
              A workstation build, an honest laptop recommendation or a CCTV
              rollout: tell us what you need and get a clear plan back.
            </p>
          </div>
          {settings.availabilityStatus && (
            <p
              data-ct-head
              className="inline-flex shrink-0 items-center gap-2.5 self-start rounded-full border border-border px-4 py-2 text-sm text-foreground lg:self-auto"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              {settings.availabilityStatus}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* ---------- Direct lines ---------- */}
          <div className="lg:col-span-5">
            <div
              data-ct-card
              className="relative isolate overflow-hidden rounded-xl bg-hero p-6 text-white shadow-[0_30px_60px_-28px_rgb(0_0_0/0.55)] ring-1 ring-white/10 sm:p-8 lg:p-10"
            >
              {/* Same surface as the Skills cards: a soft light from the
                  top-left, shade bottom-right and a dot grid fading in. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_70%_at_0%_0%,rgb(255_255_255/0.13),transparent_70%),radial-gradient(ellipse_60%_70%_at_100%_100%,rgb(0_0_0/0.28),transparent_70%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1px)] mask-[linear-gradient(to_left,black,transparent_70%)] bg-size-[18px_18px]"
              />
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#ffc9b5] uppercase">
                Direct lines
              </p>

              <ul className="mt-6 border-t border-white/15">
                {lines.map(({ icon: Icon, label, value, href, external }) => {
                  const body = (
                    <>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-black/15 ring-1 ring-white/15 transition-colors group-hover:bg-white group-hover:text-hero">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
                          {label}
                        </span>
                        <span className="mt-1 block text-[15px] leading-snug font-medium break-words">
                          {value}
                        </span>
                      </span>
                      {href && (
                        <ArrowUpRightIcon className="size-4 shrink-0 text-white/50 transition-all duration-300 group-hover:rotate-45 group-hover:text-[#ffc9b5]" />
                      )}
                    </>
                  );
                  return (
                    <li key={label} data-ct-row>
                      {href ? (
                        <a
                          href={href}
                          {...(external && {
                            target: "_blank",
                            rel: "noopener noreferrer",
                          })}
                          className="group flex items-center gap-4 border-b border-white/15 py-4 transition-[padding] duration-300 hover:pl-1.5 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                        >
                          {body}
                        </a>
                      ) : (
                        <div className="flex items-center gap-4 border-b border-white/15 py-4">
                          {body}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              <a
                data-ct-row
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-8 flex h-12 items-center justify-between rounded-full bg-white pr-1.5 pl-6 text-sm font-semibold text-hero transition-colors hover:bg-[#ffc9b5] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-hero focus-visible:outline-none"
              >
                Chat on WhatsApp
                <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-full bg-hero text-white">
                  <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-[200%]" />
                  <ArrowRightIcon className="absolute size-4 -translate-x-[200%] transition-transform duration-300 group-hover:translate-x-0" />
                </span>
              </a>
            </div>
          </div>

          {/* ---------- Form ---------- */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div
                role="status"
                className="flex h-full flex-col items-start justify-center rounded-xl border border-border p-8 sm:p-10"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2Icon className="size-6" />
                </span>
                <h3 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">
                  Message received.
                </h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted-foreground">
                  Your inquiry has been logged and an alert sent to{" "}
                  <span className="font-medium text-foreground">
                    {settings.notificationSettings?.adminNotificationEmail ||
                      settings.contactEmail}
                  </span>
                  . Expect a reply within 4 to 12 business hours.
                </p>

                <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                  {submittedPayload && (
                    <a
                      href={`https://wa.me/${(settings.notificationSettings?.adminNotificationPhone || settings.whatsappNumber).replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi Habib, I just submitted an inquiry on Tech Consult BD:\n• Name: ${submittedPayload.name}\n• Service: ${submittedPayload.service}\n• Message: ${submittedPayload.message}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-600/90",
                        focusRing,
                      )}
                    >
                      <MessageSquareIcon className="size-4" />
                      Follow up on WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setSubmittedPayload(null);
                    }}
                    className={cn(
                      "inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-hero hover:text-hero dark:hover:border-[#ffc9b5] dark:hover:text-[#ffc9b5]",
                      focusRing,
                    )}
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate={false}>
                <div
                  data-ct-field
                  className="flex items-end justify-between gap-6"
                >
                  <h3 className="text-xl font-semibold tracking-tight text-foreground">
                    Send a message
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Reply in 4–12 business hours
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-6 flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger"
                  >
                    <AlertCircleIcon className="size-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
                  <Field id="contact-name" label="Full name">
                    <input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="e.g. Arif Hossain"
                      value={formData.fullName}
                      onChange={(e) => update({ fullName: e.target.value })}
                      className={input}
                    />
                  </Field>
                  <Field id="contact-email" label="Email">
                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="name@domain.com"
                      value={formData.email}
                      onChange={(e) => update({ email: e.target.value })}
                      className={input}
                    />
                  </Field>
                  <Field id="contact-phone" label="Phone / WhatsApp">
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+880 1800 000000"
                      value={formData.phone}
                      onChange={(e) => update({ phone: e.target.value })}
                      className={input}
                    />
                  </Field>
                  <fieldset data-ct-field>
                    <legend className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase sm:text-[11px]">
                      Reply via
                    </legend>
                    <div className="mt-2 inline-flex rounded-full border border-border p-1">
                      {(["whatsapp", "email"] as const).map((method) => (
                        <label
                          key={method}
                          className="cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-hero"
                        >
                          <input
                            type="radio"
                            name="contactMethod"
                            checked={formData.contactMethod === method}
                            onChange={() => update({ contactMethod: method })}
                            className="sr-only"
                          />
                          {method === "whatsapp" ? "WhatsApp" : "Email"}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>

                <fieldset data-ct-field className="mt-10">
                  <legend className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase sm:text-[11px]">
                    Service required
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {SERVICE_OPTIONS.map((opt) => (
                      <label
                        key={opt}
                        data-ct-chip
                        className="cursor-pointer rounded-full border border-border px-3.5 py-2 text-sm text-foreground transition-colors hover:border-foreground/40 has-[:checked]:border-hero has-[:checked]:bg-hero has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-hero has-[:focus-visible]:ring-offset-2"
                      >
                        <input
                          type="radio"
                          name="serviceRequired"
                          value={opt}
                          checked={formData.serviceRequired === opt}
                          onChange={() => update({ serviceRequired: opt })}
                          className="sr-only"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-10">
                  <Field id="contact-message" label="Message / requirements">
                    <textarea
                      id="contact-message"
                      required
                      rows={4}
                      placeholder="Your requirements, timeline and any specific questions…"
                      value={formData.message}
                      onChange={(e) => update({ message: e.target.value })}
                      className={cn(input, "resize-none")}
                    />
                  </Field>
                </div>

                <div
                  data-ct-field
                  className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="text-sm text-muted-foreground">
                    All fields are required.
                  </p>
                  <button
                    type="submit"
                    className={cn(
                      "group inline-flex h-12 cursor-pointer items-center justify-between gap-3 rounded-full bg-hero pr-1.5 pl-6 text-sm font-semibold text-white transition-colors hover:bg-hero/90",
                      focusRing,
                    )}
                  >
                    Send message
                    <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-full bg-white/15">
                      <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-[200%]" />
                      <ArrowRightIcon className="absolute size-4 -translate-x-[200%] transition-transform duration-300 group-hover:translate-x-0" />
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
};

/* ---------- Scroll motion (scrubbed, plays both ways) ---------- */
function useContactMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || reduced()) return;
      const q = gsap.utils.selector(root);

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
        .from(q("[data-ct-rule]"), { scaleX: 0, duration: 0.4 }, 0)
        .from(
          q("[data-ct-word]"),
          { yPercent: 115, rotate: 4, duration: 0.6, stagger: 0.07 },
          0.05,
        )
        .from(
          q("[data-ct-head]"),
          { y: 30, opacity: 0, duration: 0.5, stagger: 0.12 },
          0.35,
        );

      /* Direct-lines card swings up, then its rows slide in. */
      const card = q("[data-ct-card]")[0];
      if (card)
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              end: "top 45%",
              scrub: 1,
            },
          })
          .fromTo(
            card,
            {
              y: 90,
              rotationX: 14,
              opacity: 0,
              transformPerspective: 1400,
              transformOrigin: "50% 100%",
              clipPath: "inset(8% 6% 8% 6% round 28px)",
            },
            {
              y: 0,
              rotationX: 0,
              opacity: 1,
              clipPath: "inset(0% 0% 0% 0% round 12px)",
              duration: 1,
            },
            0,
          )
          .from(
            q("[data-ct-row]"),
            { x: -30, opacity: 0, duration: 0.5, stagger: 0.07 },
            0.35,
          );

      /* Form: fields rise one by one, then the service chips pop in. */
      const fields = q("[data-ct-field]");
      if (fields.length)
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: {
              trigger: fields[0],
              start: "top 90%",
              end: "top 35%",
              scrub: 1,
            },
          })
          .from(fields, { y: 36, opacity: 0, duration: 0.5, stagger: 0.08 }, 0)
          .from(
            q("[data-ct-chip]"),
            {
              scale: 0.6,
              opacity: 0,
              duration: 0.35,
              stagger: 0.04,
              ease: "back.out(2)",
            },
            0.4,
          );
    },
    { scope: rootRef },
  );
}
