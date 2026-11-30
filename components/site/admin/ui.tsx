"use client";

/**
 * Admin UI kit: one set of primitives so every admin screen shares the same
 * spacing, type scale, focus treatment and mobile behaviour.
 *
 * Mobile rules baked in here:
 * - form controls are 16px on phones so iOS Safari never zooms on focus
 * - tap targets are at least 36px
 * - modals become bottom sheets under `sm`, with a sticky footer that clears
 *   the home indicator
 * - tables collapse into stacked cards under `md`
 */

import React, {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  SaveIcon,
  XIcon,
} from "@/components/icons/Icons";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Buttons                                                                     */
/* -------------------------------------------------------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md";

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 active:bg-primary/85",
  secondary:
    "bg-secondary text-foreground border border-border hover:bg-accent",
  outline:
    "border border-border text-foreground hover:border-primary/50 hover:text-primary",
  ghost: "text-muted-foreground hover:bg-accent hover:text-foreground",
  danger:
    "bg-danger text-white shadow-sm hover:bg-danger/90 active:bg-danger/85",
};

const BUTTON_SIZE: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-4 text-sm",
};

export const buttonClass = (
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) => cn(BUTTON_BASE, BUTTON_VARIANT[variant], BUTTON_SIZE[size], className);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}) => (
  <button
    type={type}
    className={buttonClass(variant, size, className)}
    {...props}
  />
);

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  tone?: "default" | "primary" | "danger";
}

export const IconButton: React.FC<IconButtonProps> = ({
  label,
  tone = "default",
  className,
  type = "button",
  children,
  ...props
}) => (
  <button
    type={type}
    aria-label={label}
    title={label}
    className={cn(
      "inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50 [&_svg]:size-4",
      tone === "default" && "hover:bg-accent hover:text-foreground",
      tone === "primary" && "hover:bg-primary/10 hover:text-primary",
      tone === "danger" && "hover:bg-danger/10 hover:text-danger",
      className,
    )}
    {...props}
  >
    {children}
  </button>
);

/* -------------------------------------------------------------------------- */
/* Layout                                                                      */
/* -------------------------------------------------------------------------- */

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  actions,
}) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        {title}
      </h1>
      {description && (
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          {description}
        </p>
      )}
    </div>
    {actions && (
      <div className="flex shrink-0 flex-wrap items-center gap-2 *:flex-1 sm:*:flex-none">
        {actions}
      </div>
    )}
  </div>
);

interface PanelProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

export const Panel: React.FC<PanelProps> = ({
  title,
  description,
  actions,
  className,
  bodyClassName,
  children,
}) => (
  <section
    className={cn(
      "rounded-lg border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
      className,
    )}
  >
    {(title || actions) && (
      <header className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          {title && (
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          )}
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </header>
    )}
    <div className={cn("p-4 sm:p-6", bodyClassName)}>{children}</div>
  </section>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
    {icon && (
      <div className="mb-3 flex size-11 items-center justify-center rounded-md bg-primary/10 text-primary [&_svg]:size-5">
        {icon}
      </div>
    )}
    <p className="text-sm font-semibold text-foreground">{title}</p>
    {description && (
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
        {description}
      </p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Badges                                                                      */
/* -------------------------------------------------------------------------- */

export type Tone = "primary" | "success" | "warning" | "danger" | "neutral";

const TONE: Record<Tone, string> = {
  primary: "bg-primary/10 text-primary ring-primary/25",
  success: "bg-success/10 text-success ring-success/25",
  warning: "bg-warning/10 text-warning ring-warning/25",
  danger: "bg-danger/10 text-danger ring-danger/25",
  neutral: "bg-muted text-muted-foreground ring-border",
};

const DOT: Record<Tone, string> = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  neutral: "bg-muted-foreground/60",
};

export const Badge: React.FC<{
  tone?: Tone;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}> = ({ tone = "neutral", dot = true, className, children }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ring-1 ring-inset",
      TONE[tone],
      className,
    )}
  >
    {dot && <span className={cn("size-1.5 rounded-full", DOT[tone])} />}
    {children}
  </span>
);

export const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
    {children}
  </span>
);

/* -------------------------------------------------------------------------- */
/* Form controls                                                               */
/* -------------------------------------------------------------------------- */

// 16px below `sm` stops iOS zooming into the field on focus.
const CONTROL =
  "w-full rounded-md border border-border bg-background text-base text-foreground shadow-[inset_0_1px_1px_rgb(0_0_0/0.03)] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-muted-foreground/40 focus:border-primary focus:ring-3 focus:ring-primary/15 disabled:opacity-60 sm:text-sm";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(CONTROL, "h-10 px-3", className)} {...props} />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(CONTROL, "min-h-20 px-3 py-2.5 leading-relaxed", className)}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <div className="relative">
    <select
      ref={ref}
      className={cn(CONTROL, "h-10 appearance-none pr-9 pl-3", className)}
      {...props}
    >
      {children}
    </select>
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      fill="currentColor"
    >
      <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" />
    </svg>
  </div>
));
Select.displayName = "Select";

interface FieldProps {
  label: string;
  hint?: string;
  required?: boolean;
  className?: string;
  /** Render-prop receives the generated id so the label is wired up. */
  children: (id: string) => React.ReactNode;
}

export const Field: React.FC<FieldProps> = ({
  label,
  hint,
  required,
  className,
  children,
}) => {
  const id = useId();
  return (
    <div className={cn("min-w-0", className)}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-foreground/85"
      >
        {label}
        {required && <span className="ml-0.5 text-primary">*</span>}
      </label>
      {children(id)}
      {hint && (
        <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
};

/** A labelled group of fields inside a form, with an optional side note. */
export const FormSection: React.FC<{
  title: string;
  description?: string;
  children: React.ReactNode;
}> = ({ title, description, children }) => (
  <div className="grid gap-4 border-t border-border py-6 first:border-t-0 first:pt-0 last:pb-0 lg:grid-cols-[14rem_1fr] lg:gap-8">
    <div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
    <div className="grid min-w-0 gap-4">{children}</div>
  </div>
);

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  className,
}) => {
  const id = useId();
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 rounded-md border border-border bg-background px-3.5 py-3",
        className,
      )}
    >
      <label htmlFor={id} className="min-w-0 cursor-pointer">
        <span className="block text-sm font-medium text-foreground">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {description}
          </span>
        )}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          checked ? "bg-primary" : "bg-muted-foreground/30",
        )}
      >
        <span
          className={cn(
            "inline-block size-5 rounded-full bg-white shadow-sm transition-transform",
            checked ? "translate-x-4.5" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
};

/** Segmented control used for in-page tabs and filters. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: React.ReactNode }[];
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex w-full rounded-md border border-border bg-muted p-1 sm:w-auto",
        className,
      )}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-2 rounded px-3 text-xs font-medium whitespace-nowrap transition-colors sm:flex-none [&_svg]:size-3.5",
              active
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Responsive data table                                                       */
/* -------------------------------------------------------------------------- */

export interface Column<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  /** Shown as the card title on phones. Exactly one column should set it. */
  primary?: boolean;
  hideOnMobile?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  actions?: (row: T) => React.ReactNode;
  onRowClick?: (row: T) => void;
  empty?: React.ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  actions,
  onRowClick,
  empty,
}: DataTableProps<T>) {
  if (rows.length === 0) return <>{empty}</>;

  const primary = columns.find((c) => c.primary) ?? columns[0];
  const rest = columns.filter((c) => c !== primary && !c.hideOnMobile);

  return (
    <>
      {/* md+: real table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {columns.map((c) => (
                <th
                  key={c.header}
                  scope="col"
                  className={cn(
                    "px-4 py-2.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase first:pl-6",
                    c.className,
                  )}
                >
                  {c.header}
                </th>
              ))}
              {actions && (
                <th scope="col" className="px-4 py-2.5 pr-6">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "align-middle transition-colors hover:bg-accent/40",
                  onRowClick && "cursor-pointer",
                )}
              >
                {columns.map((c) => (
                  <td
                    key={c.header}
                    className={cn("px-4 py-3 first:pl-6", c.className)}
                  >
                    {c.cell(row)}
                  </td>
                ))}
                {actions && (
                  <td
                    className="px-4 py-3 pr-6"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-end gap-1">
                      {actions(row)}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* < md: stacked cards */}
      <ul className="divide-y divide-border md:hidden">
        {rows.map((row) => (
          <li
            key={rowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={cn(
              "px-4 py-4",
              onRowClick && "cursor-pointer active:bg-accent/40",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">{primary.cell(row)}</div>
              {actions && (
                <div
                  className="-mt-1 -mr-2 flex shrink-0 items-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  {actions(row)}
                </div>
              )}
            </div>
            {rest.length > 0 && (
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
                {rest.map((c) => (
                  <div key={c.header} className="min-w-0">
                    <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                      {c.header}
                    </dt>
                    <dd className="mt-1 min-w-0 text-sm">{c.cell(row)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Modal / bottom sheet                                                        */
/* -------------------------------------------------------------------------- */

const MODAL_SIZE = {
  sm: "sm:max-w-md",
  md: "sm:max-w-xl",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-3xl",
} as const;

// Several dialogs can stack (an editor plus its delete confirm), so only the
// last one closed gives the page its scroll back.
let openModals = 0;

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  size?: keyof typeof MODAL_SIZE;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** Block Esc / backdrop close, e.g. while a request is in flight. */
  dismissible?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  description,
  size = "lg",
  footer,
  children,
  dismissible = true,
}) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const dismissRef = useRef(dismissible);

  useEffect(() => {
    closeRef.current = onClose;
    dismissRef.current = dismissible;
  });

  useEffect(() => {
    if (!open) return;

    const restore = document.activeElement as HTMLElement | null;
    openModals += 1;
    document.body.style.overflow = "hidden";

    // Focus the first field, else the dialog itself. On touch screens only
    // the dialog is focused, so the keyboard doesn't jump up over the sheet.
    const panel = panelRef.current;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const first = touch
      ? null
      : panel?.querySelector<HTMLElement>(
          "[data-autofocus], input:not([type=hidden]), textarea, select",
        );
    (first ?? panel)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissRef.current) {
        e.stopPropagation();
        closeRef.current();
      }
      if (e.key !== "Tab" || !panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      openModals -= 1;
      if (openModals === 0) document.body.style.overflow = "";
      restore?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-60 flex items-end justify-center bg-black/55 backdrop-blur-[2px] motion-safe:animate-[modal-fade_180ms_ease-out] sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && dismissible) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-lg border border-border bg-card shadow-2xl outline-none motion-safe:animate-[modal-rise_260ms_cubic-bezier(0.22,1,0.36,1)] sm:max-h-[88dvh] sm:rounded-lg",
          MODAL_SIZE[size],
        )}
      >
        {/* grab handle, phones only */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden>
          <span className="h-1 w-10 rounded-full bg-border" />
        </div>

        <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="truncate text-base font-semibold text-foreground"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          <IconButton
            label="Close"
            onClick={onClose}
            disabled={!dismissible}
            className="-mt-1 -mr-2"
          >
            <XIcon />
          </IconButton>
        </header>

        <div
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6"
          data-lenis-prevent
        >
          {children}
        </div>

        {footer && (
          <footer className="flex flex-col-reverse gap-2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6 sm:pb-3 *:w-full sm:*:w-auto">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Toast                                                                       */
/* -------------------------------------------------------------------------- */

export interface ToastState {
  message: string;
  tone: "success" | "error";
  key: number;
}

/** `const [toast, notify] = useToast()` then `<Toast toast={toast} />`. */
export function useToast(duration = 3200) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback(
    (message: string, tone: ToastState["tone"] = "success") => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ message, tone, key: Date.now() });
      timer.current = setTimeout(() => setToast(null), duration);
    },
    [duration],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return [toast, notify] as const;
}

export const Toast: React.FC<{ toast: ToastState | null }> = ({ toast }) => (
  <div
    aria-live="polite"
    className="pointer-events-none fixed inset-x-0 bottom-0 z-70 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:justify-end sm:px-6 sm:pb-6"
  >
    {toast && (
      <div
        key={toast.key}
        role="status"
        className={cn(
          "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-md border bg-card px-4 py-3 text-sm shadow-lg motion-safe:animate-[modal-rise_240ms_cubic-bezier(0.22,1,0.36,1)]",
          toast.tone === "success" ? "border-success/30" : "border-danger/30",
        )}
      >
        {toast.tone === "success" ? (
          <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-success" />
        ) : (
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-danger" />
        )}
        <span className="text-foreground">{toast.message}</span>
      </div>
    )}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Hooks & helpers                                                             */
/* -------------------------------------------------------------------------- */

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const formatBDT = (n: number) => `৳${n.toLocaleString("en-US")}`;

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

export const humanize = (s: string) =>
  s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const splitList = (value: string, sep: string | RegExp = ",") =>
  value
    .split(sep)
    .map((t) => t.trim())
    .filter(Boolean);

/**
 * Bottom save bar for long forms. Always present on phones (thumb reach),
 * slides in on larger screens only once there is something to save.
 */
export const SaveBar: React.FC<{
  dirty: boolean;
  onSave?: () => void;
  onDiscard?: () => void;
  saveLabel?: string;
  /** Set when the bar sits inside a <form>; the button then submits it. */
  submit?: boolean;
}> = ({ dirty, onSave, onDiscard, saveLabel = "Save changes", submit }) => (
  <div
    className={cn(
      "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 sm:px-6 lg:left-64 lg:px-8",
      dirty ? "translate-y-0" : "translate-y-0 sm:translate-y-full",
    )}
  >
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
      <span className="hidden text-sm text-muted-foreground sm:block">
        You have unsaved changes.
      </span>
      <div className="flex w-full gap-2 sm:w-auto">
        {dirty && onDiscard && (
          <Button
            variant="secondary"
            onClick={onDiscard}
            className="flex-1 sm:flex-none"
          >
            Discard
          </Button>
        )}
        <Button
          type={submit ? "submit" : "button"}
          onClick={submit ? undefined : onSave}
          disabled={!dirty}
          className="flex-1 sm:flex-none"
        >
          <SaveIcon />
          {dirty ? saveLabel : "All changes saved"}
        </Button>
      </div>
    </div>
  </div>
);
