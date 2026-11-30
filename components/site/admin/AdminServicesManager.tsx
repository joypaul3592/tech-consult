import React, { useState } from "react";
import {
  BriefcaseIcon,
  EditIcon,
  PlusIcon,
  SaveIcon,
  TrashIcon,
} from "@/components/icons/Icons";
import { ServiceCategory, ServiceItem, ServiceMode } from "@/types/portfolio";
import { storageService } from "@/lib/portfolio/storageService";
import { ConfirmModal } from "../common/ConfirmModal";
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  Field,
  IconButton,
  Input,
  Modal,
  PageHeader,
  Panel,
  Select,
  Switch,
  Textarea,
  Toast,
  formatBDT,
  humanize,
  splitList,
  useToast,
} from "./ui";

interface AdminServicesManagerProps {
  services: ServiceItem[];
  onRefresh: () => void;
}

const CATEGORIES: { id: ServiceCategory; label: string }[] = [
  { id: "pc_build", label: "Custom PC Builds" },
  { id: "laptop_buying", label: "Laptops" },
  { id: "smartphone_advice", label: "Smartphones" },
  { id: "display_tv", label: "Displays" },
  { id: "server_workstation", label: "Workstations & Servers" },
  { id: "cctv_security", label: "CCTV & Security" },
  { id: "laptop_repair", label: "Hardware Diagnostics" },
  { id: "mobile_repair", label: "Mobile Diagnostics" },
  { id: "software_optimization", label: "System Optimization" },
  { id: "networking_wifi", label: "Networking" },
  { id: "accessories_consultation", label: "Peripherals" },
  { id: "general_it", label: "Managed IT" },
];

const MODES: { id: ServiceMode; label: string }[] = [
  { id: "hybrid", label: "Hybrid (remote & on-site)" },
  { id: "online", label: "Online / remote" },
  { id: "onsite", label: "On-site only" },
];

export const AdminServicesManager: React.FC<AdminServicesManagerProps> = ({
  services,
  onRefresh,
}) => {
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [benefitsInput, setBenefitsInput] = useState("");
  const [toDelete, setToDelete] = useState<ServiceItem | null>(null);
  const [toast, notify] = useToast();

  const rows = [...services].sort((a, b) => a.displayOrder - b.displayOrder);

  const openEditor = (item: ServiceItem, creating: boolean) => {
    setEditing(item);
    setIsCreating(creating);
    setBenefitsInput(item.benefits.join("\n"));
  };

  const createEmpty = (): ServiceItem => ({
    id: `srv-${Date.now()}`,
    slug: "",
    title: "",
    category: "pc_build",
    categoryLabel: "Custom PC Builds",
    shortDesc: "",
    fullDesc: "",
    startingPriceBDT: 1500,
    isCustomQuote: false,
    mode: "hybrid",
    estimatedDuration: "1 - 2 Days",
    benefits: [
      "Clear technical assessment",
      "Verified local warranty guidance",
    ],
    faqs: [],
    icon: "Cpu",
    isFeatured: false,
    isActive: true,
    displayOrder: services.length + 1,
  });

  const set = (patch: Partial<ServiceItem>) =>
    setEditing((s) => (s ? { ...s, ...patch } : s));

  const handleSave = () => {
    if (!editing) return;
    if (!editing.title.trim()) {
      notify("Add a service title before saving.", "error");
      return;
    }
    const slug =
      editing.slug.trim() ||
      editing.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    storageService.saveService({
      ...editing,
      slug,
      benefits: splitList(benefitsInput, "\n"),
    });
    setEditing(null);
    onRefresh();
    notify(isCreating ? "Service created." : "Service updated.");
  };

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    storageService.deleteService(toDelete.id);
    const title = toDelete.title;
    setToDelete(null);
    onRefresh();
    notify(`“${title}” removed.`);
  };

  const toggleActive = (s: ServiceItem) => {
    storageService.saveService({ ...s, isActive: !s.isActive });
    onRefresh();
    notify(s.isActive ? "Service hidden from the site." : "Service is live.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services & pricing"
        description="Set prices in BDT, control what's visible on the site and edit each service's details."
        actions={
          <Button onClick={() => openEditor(createEmpty(), true)}>
            <PlusIcon />
            New service
          </Button>
        }
      />

      <Panel bodyClassName="p-0 sm:p-0">
        <DataTable
          rows={rows}
          rowKey={(s) => s.id}
          empty={
            <EmptyState
              icon={<BriefcaseIcon />}
              title="No services yet"
              description="Add the first service you offer to show it on the website."
            />
          }
          actions={(s) => (
            <>
              <IconButton
                label={`Edit ${s.title}`}
                tone="primary"
                onClick={() => openEditor(s, false)}
              >
                <EditIcon />
              </IconButton>
              <IconButton
                label={`Delete ${s.title}`}
                tone="danger"
                onClick={() => setToDelete(s)}
              >
                <TrashIcon />
              </IconButton>
            </>
          )}
          columns={[
            {
              header: "#",
              hideOnMobile: true,
              className: "w-12",
              cell: (s) => (
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {s.displayOrder}
                </span>
              ),
            },
            {
              header: "Service",
              primary: true,
              cell: (s) => (
                <div className="min-w-0 md:max-w-xs">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium text-foreground">
                      {s.title}
                    </span>
                    {s.isFeatured && (
                      <Badge tone="primary" dot={false}>
                        Featured
                      </Badge>
                    )}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {s.shortDesc || s.categoryLabel}
                  </div>
                </div>
              ),
            },
            {
              header: "Category",
              hideOnMobile: true,
              cell: (s) => (
                <span className="text-xs text-foreground/80">
                  {s.categoryLabel || humanize(s.category)}
                </span>
              ),
            },
            {
              header: "From",
              cell: (s) => (
                <span className="font-mono text-xs font-medium whitespace-nowrap text-foreground tabular-nums">
                  {s.isCustomQuote
                    ? "Custom quote"
                    : formatBDT(s.startingPriceBDT)}
                </span>
              ),
            },
            {
              header: "Mode",
              hideOnMobile: true,
              cell: (s) => (
                <span className="text-xs text-muted-foreground capitalize">
                  {s.mode}
                </span>
              ),
            },
            {
              header: "Status",
              cell: (s) => (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleActive(s);
                  }}
                  title={s.isActive ? "Click to hide" : "Click to publish"}
                  className="cursor-pointer"
                >
                  <Badge tone={s.isActive ? "success" : "neutral"}>
                    {s.isActive ? "Live" : "Hidden"}
                  </Badge>
                </button>
              ),
            },
          ]}
        />
      </Panel>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={isCreating ? "New service" : "Edit service"}
        description={
          isCreating
            ? "Shown on the Services section once live."
            : editing?.title
        }
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <SaveIcon />
              {isCreating ? "Create service" : "Save changes"}
            </Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" required>
                {(id) => (
                  <Input
                    id={id}
                    value={editing.title}
                    onChange={(e) => set({ title: e.target.value })}
                    placeholder="e.g. Custom gaming PC build"
                  />
                )}
              </Field>
              <Field
                label="URL slug"
                hint="Leave empty to generate from the title."
              >
                {(id) => (
                  <Input
                    id={id}
                    value={editing.slug}
                    onChange={(e) => set({ slug: e.target.value })}
                    className="font-mono"
                    placeholder="custom-gaming-pc-build"
                  />
                )}
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category">
                {(id) => (
                  <Select
                    id={id}
                    value={editing.category}
                    onChange={(e) => {
                      const c = CATEGORIES.find(
                        (x) => x.id === e.target.value,
                      )!;
                      set({ category: c.id, categoryLabel: c.label });
                    }}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Delivery mode">
                {(id) => (
                  <Select
                    id={id}
                    value={editing.mode}
                    onChange={(e) =>
                      set({ mode: e.target.value as ServiceMode })
                    }
                  >
                    {MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Field label="Starting price (BDT)">
                {(id) => (
                  <Input
                    id={id}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={editing.startingPriceBDT}
                    disabled={editing.isCustomQuote}
                    onChange={(e) =>
                      set({ startingPriceBDT: Number(e.target.value) })
                    }
                    className="font-mono"
                  />
                )}
              </Field>
              <Field label="Duration">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.estimatedDuration}
                    onChange={(e) => set({ estimatedDuration: e.target.value })}
                    placeholder="1 - 2 Days"
                  />
                )}
              </Field>
              <Field label="Display order" className="col-span-2 sm:col-span-1">
                {(id) => (
                  <Input
                    id={id}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={editing.displayOrder}
                    onChange={(e) =>
                      set({ displayOrder: Number(e.target.value) })
                    }
                    className="font-mono"
                  />
                )}
              </Field>
            </div>

            <Field
              label="Short description"
              hint="One or two lines for the service card."
            >
              {(id) => (
                <Textarea
                  id={id}
                  rows={2}
                  value={editing.shortDesc}
                  onChange={(e) => set({ shortDesc: e.target.value })}
                />
              )}
            </Field>

            <Field label="Full description">
              {(id) => (
                <Textarea
                  id={id}
                  rows={4}
                  value={editing.fullDesc}
                  onChange={(e) => set({ fullDesc: e.target.value })}
                />
              )}
            </Field>

            <Field label="What's included" hint="One benefit per line.">
              {(id) => (
                <Textarea
                  id={id}
                  rows={3}
                  value={benefitsInput}
                  onChange={(e) => setBenefitsInput(e.target.value)}
                />
              )}
            </Field>

            <div className="grid gap-3 sm:grid-cols-3">
              <Switch
                label="Live"
                description="Visible on the website"
                checked={editing.isActive}
                onChange={(v) => set({ isActive: v })}
              />
              <Switch
                label="Featured"
                description="Highlighted first"
                checked={editing.isFeatured}
                onChange={(v) => set({ isFeatured: v })}
              />
              <Switch
                label="Custom quote"
                description="Hide the fixed price"
                checked={editing.isCustomQuote}
                onChange={(v) => set({ isCustomQuote: v })}
              />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={!!toDelete}
        title="Delete service?"
        description={
          toDelete
            ? `“${toDelete.title}” will be removed from the website. Clients will no longer be able to choose it.`
            : ""
        }
        confirmText="Delete service"
        isDanger
        onConfirm={handleConfirmDelete}
        onClose={() => setToDelete(null)}
      />

      <Toast toast={toast} />
    </div>
  );
};
