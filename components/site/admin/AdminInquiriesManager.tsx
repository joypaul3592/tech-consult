import React, { useMemo, useState } from "react";
import {
  DownloadIcon,
  InboxIcon,
  MailIcon,
  MapPinIcon,
  MessageSquareIcon,
  PhoneIcon,
  SaveIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/icons/Icons";
import { ConsultationInquiry, InquiryStatus } from "@/types/portfolio";
import { storageService } from "@/lib/portfolio/storageService";
import { cn } from "@/lib/utils";
import { ConfirmModal } from "../common/ConfirmModal";
import {
  Badge,
  Button,
  EmptyState,
  Field,
  IconButton,
  Input,
  Modal,
  PageHeader,
  Select,
  Textarea,
  Toast,
  buttonClass,
  formatBDT,
  formatDate,
  humanize,
  useMediaQuery,
  useToast,
} from "./ui";
import { INQUIRY_STATUS, statusOf } from "./inquiryStatus";

interface AdminInquiriesManagerProps {
  inquiries: ConsultationInquiry[];
  alertEmail: string;
  onRefresh: () => void;
}

const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export const AdminInquiriesManager: React.FC<AdminInquiriesManagerProps> = ({
  inquiries,
  alertEmail,
  onRefresh,
}) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | "all">(
    "all",
  );
  const [editNotes, setEditNotes] = useState("");
  const [editStatus, setEditStatus] = useState<InquiryStatus>("new");
  const [inquiryToDelete, setInquiryToDelete] =
    useState<ConsultationInquiry | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, notify] = useToast();

  const sorted = useMemo(
    () => [...inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [inquiries],
  );

  const filtered = sorted.filter((i) => {
    if (statusFilter !== "all" && i.status !== statusFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [i.fullName, i.phone, i.email, i.serviceCategory, i.primaryUseCase]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  const selected = inquiries.find((i) => i.id === selectedId) ?? null;
  const isDirty =
    !!selected &&
    (editStatus !== selected.status ||
      editNotes !== (selected.adminNotes || ""));

  const handleSelect = (inq: ConsultationInquiry) => {
    setSelectedId(inq.id);
    setEditNotes(inq.adminNotes || "");
    setEditStatus(inq.status);
  };

  const handleUpdate = () => {
    if (!selected) return;
    storageService.updateInquiryStatus(selected.id, editStatus, editNotes);
    onRefresh();
    notify("Status and notes saved.");
  };

  const handleConfirmDelete = async () => {
    if (!inquiryToDelete) return;
    setIsDeleting(true);
    await storageService.deleteInquiry(inquiryToDelete.id);
    if (selectedId === inquiryToDelete.id) setSelectedId(null);
    const name = inquiryToDelete.fullName;
    setInquiryToDelete(null);
    setIsDeleting(false);
    notify(`Inquiry from ${name} deleted.`);
    onRefresh();
  };

  const handleExportCSV = () => {
    const header = [
      "ID",
      "Name",
      "Email",
      "Phone",
      "Location",
      "Service",
      "Budget (BDT)",
      "Urgency",
      "Status",
      "Received",
      "Notes",
    ];
    const rows = sorted.map((i) =>
      [
        i.id,
        i.fullName,
        i.email,
        i.phone,
        i.location,
        i.serviceCategory,
        i.budgetBDT,
        i.urgency,
        i.status,
        i.createdAt,
        i.adminNotes,
      ]
        .map(csvCell)
        .join(","),
    );
    const blob = new Blob(
      ["﻿" + [header.map(csvCell).join(","), ...rows].join("\n")],
      { type: "text/csv;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `consultation_inquiries_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: inquiries.length };
    inquiries.forEach((i) => (c[i.status] = (c[i.status] ?? 0) + 1));
    return c;
  }, [inquiries]);

  const detail = selected && (
    <InquiryDetail
      inquiry={selected}
      alertEmail={alertEmail}
      editStatus={editStatus}
      editNotes={editNotes}
      setEditStatus={setEditStatus}
      setEditNotes={setEditNotes}
    />
  );

  const detailActions = selected && (
    <>
      <Button
        variant="secondary"
        onClick={() => setInquiryToDelete(selected)}
        className="text-danger hover:text-danger"
      >
        <TrashIcon />
        Delete
      </Button>
      <Button onClick={handleUpdate} disabled={!isDirty}>
        <SaveIcon />
        Save changes
      </Button>
    </>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inquiries"
        description="Review consultation requests, track their status and keep private notes."
        actions={
          <Button
            variant="secondary"
            onClick={handleExportCSV}
            disabled={inquiries.length === 0}
          >
            <DownloadIcon />
            Export CSV
          </Button>
        }
      />

      {/* Search + status filter */}
      <div className="space-y-3">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, phone, email or requirement"
            aria-label="Search inquiries"
            className="pl-9"
          />
        </div>

        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0"
          role="tablist"
          aria-label="Filter by status"
        >
          {[{ id: "all" as const, label: "All" }, ...INQUIRY_STATUS].map(
            (s) => {
              const active = statusFilter === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(s.id)}
                  className={cn(
                    "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s.label}
                  <span
                    className={cn(
                      "font-mono text-[10px] tabular-nums",
                      active ? "text-primary-foreground/80" : "opacity-70",
                    )}
                  >
                    {counts[s.id] ?? 0}
                  </span>
                </button>
              );
            },
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* List */}
        <div className="lg:col-span-7">
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-border bg-card">
              <EmptyState
                icon={<InboxIcon />}
                title={
                  inquiries.length === 0
                    ? "No inquiries yet"
                    : "No inquiries match"
                }
                description={
                  inquiries.length === 0
                    ? "Requests submitted through the consultation form will appear here."
                    : "Try a different search or status filter."
                }
              />
            </div>
          ) : (
            <ul className="space-y-3">
              {filtered.map((inq) => {
                const st = statusOf(inq.status);
                const isSelected = selectedId === inq.id;
                return (
                  <li key={inq.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(inq)}
                      aria-pressed={isSelected}
                      className={cn(
                        "block w-full cursor-pointer rounded-lg border bg-card p-4 text-left transition-[border-color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:p-5",
                        isSelected && isDesktop
                          ? "border-primary shadow-[0_0_0_1px_var(--primary)]"
                          : "border-border hover:border-muted-foreground/40",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-foreground">
                            {inq.fullName}
                          </div>
                          <div className="mt-0.5 truncate text-xs text-muted-foreground">
                            {humanize(inq.serviceCategory)} ·{" "}
                            <span className="font-mono tabular-nums">
                              {formatBDT(inq.budgetBDT)}
                            </span>
                          </div>
                        </div>
                        <Badge tone={st.tone}>{st.label}</Badge>
                      </div>

                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-foreground/75">
                        {inq.primaryUseCase || inq.technicalIssueDescription}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <PhoneIcon className="size-3" />
                          {inq.phone}
                        </span>
                        {inq.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPinIcon className="size-3" />
                            {inq.location}
                          </span>
                        )}
                        <span className="ml-auto">
                          {formatDate(inq.createdAt)}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Desktop inspector */}
        <aside className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-24 rounded-lg border border-border bg-card">
            {selected ? (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-border px-6 py-4">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-foreground">
                      {selected.fullName}
                    </h2>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                      {selected.id}
                    </p>
                  </div>
                  <IconButton
                    label="Delete inquiry"
                    tone="danger"
                    onClick={() => setInquiryToDelete(selected)}
                    className="-mr-2"
                  >
                    <TrashIcon />
                  </IconButton>
                </div>
                <div className="max-h-[calc(100dvh-16rem)] overflow-y-auto px-6 py-5">
                  {detail}
                </div>
                <div className="flex justify-end border-t border-border px-6 py-3">
                  <Button onClick={handleUpdate} disabled={!isDirty}>
                    <SaveIcon />
                    Save changes
                  </Button>
                </div>
              </>
            ) : (
              <EmptyState
                icon={<InboxIcon />}
                title="Select an inquiry"
                description="Pick a request from the list to see the full brief, contact the customer and update its status."
              />
            )}
          </div>
        </aside>
      </div>

      {/* Phone / tablet inspector */}
      <Modal
        open={!isDesktop && !!selected}
        onClose={() => setSelectedId(null)}
        title={selected?.fullName}
        description={selected ? formatDate(selected.createdAt) : undefined}
        footer={detailActions}
      >
        {detail}
      </Modal>

      <ConfirmModal
        isOpen={!!inquiryToDelete}
        title="Delete inquiry?"
        description={
          inquiryToDelete
            ? `The request from ${inquiryToDelete.fullName} will be permanently removed. This can't be undone.`
            : ""
        }
        confirmText="Delete inquiry"
        isDanger
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setInquiryToDelete(null)}
      />

      <Toast toast={toast} />
    </div>
  );
};

/* -------------------------------------------------------------------------- */

interface InquiryDetailProps {
  inquiry: ConsultationInquiry;
  alertEmail: string;
  editStatus: InquiryStatus;
  editNotes: string;
  setEditStatus: (s: InquiryStatus) => void;
  setEditNotes: (s: string) => void;
}

const InquiryDetail: React.FC<InquiryDetailProps> = ({
  inquiry,
  alertEmail,
  editStatus,
  editNotes,
  setEditStatus,
  setEditNotes,
}) => {
  const wa = (inquiry.whatsapp || inquiry.phone).replace(/[^0-9]/g, "");
  const ns = inquiry.notificationStatus;

  const facts: [string, React.ReactNode][] = [
    ["Service", humanize(inquiry.serviceCategory)],
    [
      "Budget",
      <span key="b" className="font-mono tabular-nums">
        {formatBDT(inquiry.budgetBDT)}
      </span>,
    ],
    ["Urgency", humanize(inquiry.urgency)],
    ["Prefers", humanize(inquiry.preferredContactMethod)],
    ["Location", inquiry.location || "—"],
    ["Received", formatDate(inquiry.createdAt)],
  ];
  if (inquiry.currentDeviceOrSpecs)
    facts.push(["Current setup", inquiry.currentDeviceOrSpecs]);
  if (inquiry.preferredBrands)
    facts.push(["Preferred brands", inquiry.preferredBrands]);

  return (
    <div className="space-y-6">
      {/* Contact */}
      <div className="grid grid-cols-3 gap-2">
        <a
          href={`tel:${inquiry.phone}`}
          className={buttonClass("secondary", "sm", "w-full")}
        >
          <PhoneIcon />
          Call
        </a>
        <a
          href={`https://wa.me/${wa}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("secondary", "sm", "w-full")}
        >
          <MessageSquareIcon />
          WhatsApp
        </a>
        <a
          href={`mailto:${inquiry.email}`}
          className={buttonClass("secondary", "sm", "w-full")}
        >
          <MailIcon />
          Email
        </a>
      </div>

      {/* Facts */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
        {facts.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              {k}
            </dt>
            <dd className="mt-1 text-sm wrap-break-word text-foreground">
              {v}
            </dd>
          </div>
        ))}
        <div className="col-span-2 min-w-0">
          <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Contact
          </dt>
          <dd className="mt-1 text-sm break-all text-foreground">
            {inquiry.email}
            <span className="text-muted-foreground"> · </span>
            {inquiry.phone}
          </dd>
        </div>
      </dl>

      {/* Brief */}
      <div>
        <div className="mb-1.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          Customer brief
        </div>
        <div className="rounded-md bg-muted px-3.5 py-3 text-sm leading-relaxed whitespace-pre-wrap text-foreground/85">
          {inquiry.technicalIssueDescription || inquiry.primaryUseCase}
        </div>
      </div>

      {/* Alerts */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>Alerts:</span>
        {ns ? (
          <>
            <Badge tone={ns.emailSent ? "success" : "danger"}>
              Email {ns.emailSent ? "sent" : "failed"}
            </Badge>
            <Badge tone={ns.whatsappSent ? "success" : "danger"}>
              WhatsApp {ns.whatsappSent ? "sent" : "failed"}
            </Badge>
          </>
        ) : (
          <Badge tone="neutral">Not recorded</Badge>
        )}
        <span className="basis-full truncate text-[11px]">
          Recipient: {alertEmail}
        </span>
      </div>

      {/* Workflow */}
      <div className="space-y-4 border-t border-border pt-5">
        <Field label="Status">
          {(id) => (
            <Select
              id={id}
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as InquiryStatus)}
            >
              {INQUIRY_STATUS.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field
          label="Private notes"
          hint="Only visible to admins. Never shown to the customer."
        >
          {(id) => (
            <Textarea
              id={id}
              rows={4}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder="Quoted parts, follow-up date, vendor details…"
            />
          )}
        </Field>
      </div>
    </div>
  );
};
