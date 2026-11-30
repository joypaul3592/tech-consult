/**
 * One place for every status pill in the admin panel.
 *
 * The union is deliberately wide — product, report, order, payout and KYC
 * statuses all share the same visual vocabulary, so they share one map.
 * Look ups from a server payload should still fall back, e.g.
 * `STATUS_CONFIG[value as AppStatus] ?? STATUS_CONFIG.pending`.
 */
export type AppStatus =
  // product
  | "active"
  | "draft"
  | "archived"
  | "approved"
  | "rejected"
  | "suspended"
  // listing lifecycle (mirrors `ListingStatus` in the client)
  | "published"
  | "reserved"
  | "sold"
  | "expired"
  // investment holdings
  | "matured"
  | "exited"
  // investment opportunities
  | "open"
  | "funding"
  | "closed"
  // visibility
  | "public"
  | "private"
  | "admin-only"
  // newsletter
  | "subscribed"
  | "unsubscribed"
  | "bounced"
  | "scheduled"
  | "sent"
  // generic on/off
  | "inactive"
  // support inbox
  | "unread"
  | "read"
  // report / moderation
  | "pending"
  | "reviewed"
  | "resolved"
  | "dismissed"
  // order / payment
  | "processing"
  | "shipped"
  | "delivered"
  | "completed"
  | "paid"
  | "refunded"
  | "cancelled"
  | "failed"
  // account / kyc
  | "verified"
  | "unverified"
  | "banned";

export interface StatusStyle {
  /** Human readable text shown inside the pill. */
  label: string;
  /** Tailwind background utility. */
  bg: string;
  /** Tailwind text-colour utility. */
  text: string;
  /** Tailwind background utility for a small leading dot. */
  dot: string;
}

const success = (label: string): StatusStyle => ({
  label,
  bg: "bg-success/10",
  text: "text-success",
  dot: "bg-success",
});

const warning = (label: string): StatusStyle => ({
  label,
  bg: "bg-warning/10",
  text: "text-warning",
  dot: "bg-warning",
});

const danger = (label: string): StatusStyle => ({
  label,
  bg: "bg-danger/10",
  text: "text-danger",
  dot: "bg-danger",
});

const neutral = (label: string): StatusStyle => ({
  label,
  bg: "bg-muted",
  text: "text-muted-foreground",
  dot: "bg-muted-foreground",
});

const info = (label: string): StatusStyle => ({
  label,
  bg: "bg-indigo-500/10",
  text: "text-indigo-500",
  dot: "bg-indigo-500",
});

const brand = (label: string): StatusStyle => ({
  label,
  bg: "bg-primary/10",
  text: "text-primary",
  dot: "bg-primary",
});

export const STATUS_CONFIG: Record<AppStatus, StatusStyle> = {
  // product
  active: success("Active"),
  draft: neutral("Draft"),
  archived: neutral("Archived"),
  approved: success("Approved"),
  rejected: danger("Rejected"),
  suspended: danger("Suspended"),

  // support inbox — unread is the only one that needs to catch the eye
  unread: warning("Unread"),
  read: info("Read"),

  // report / moderation
  pending: warning("Pending"),
  reviewed: info("Reviewed"),
  resolved: success("Resolved"),
  dismissed: neutral("Dismissed"),

  // order / payment
  processing: info("Processing"),
  shipped: brand("Shipped"),
  delivered: success("Delivered"),
  completed: success("Completed"),
  paid: success("Paid"),
  refunded: warning("Refunded"),
  cancelled: neutral("Cancelled"),
  failed: danger("Failed"),

  // account / kyc
  verified: success("Verified"),
  unverified: warning("Unverified"),
  banned: danger("Banned"),

  // listing lifecycle
  published: success("Published"),
  reserved: info("Reserved"),
  sold: brand("Sold"),
  expired: neutral("Expired"),

  // investment holdings
  matured: success("Matured"),
  exited: neutral("Exited"),

  // investment opportunities
  open: success("Open"),
  funding: info("Funding"),
  closed: neutral("Closed"),

  // visibility
  public: success("Public"),
  private: neutral("Private"),
  "admin-only": warning("Admin Only"),

  // newsletter
  subscribed: success("Subscribed"),
  unsubscribed: neutral("Unsubscribed"),
  bounced: danger("Bounced"),
  scheduled: info("Scheduled"),
  sent: success("Sent"),

  // generic on/off
  inactive: neutral("Inactive"),
};

/** Safe lookup for values that arrive as plain strings. */
export function getStatusStyle(status: string): StatusStyle {
  return STATUS_CONFIG[status as AppStatus] ?? neutral(status || "Unknown");
}
