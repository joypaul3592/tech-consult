import React, { useState } from "react";
import {
  EditIcon,
  LayersIcon,
  PlusIcon,
  SaveIcon,
  TrashIcon,
} from "@/components/icons/Icons";
import { ProjectItem, ProjectCategory } from "@/types/portfolio";
import { storageService } from "@/lib/portfolio/storageService";
import { ConfirmModal } from "../common/ConfirmModal";
import {
  Badge,
  Button,
  Chip,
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
  humanize,
  splitList,
  useToast,
} from "./ui";

interface AdminProjectsManagerProps {
  projects: ProjectItem[];
  onRefresh: () => void;
}

const CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: "custom_pc", label: "Custom PC Builds" },
  { id: "hardware_repair", label: "Hardware Repairs" },
  { id: "networking", label: "Networking" },
  { id: "cctv", label: "CCTV & Security" },
  { id: "it_infra", label: "IT Infrastructure" },
  { id: "software_dev", label: "Software Development" },
  { id: "tech_research", label: "Tech Research" },
];

export const AdminProjectsManager: React.FC<AdminProjectsManagerProps> = ({
  projects,
  onRefresh,
}) => {
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [techInput, setTechInput] = useState("");
  const [toDelete, setToDelete] = useState<ProjectItem | null>(null);
  const [toast, notify] = useToast();

  const createEmpty = (): ProjectItem => ({
    id: `proj-${Date.now()}`,
    slug: "",
    title: "",
    category: "custom_pc",
    categoryLabel: "Custom PC Builds",
    summary: "",
    description: "",
    technologies: ["Intel / AMD", "RTX GPU", "NVMe Storage"],
    galleryImages: [],
    challenges: "",
    solutions: "",
    results: "",
    completedDate: new Date().toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    }),
    isFeatured: false,
    isPublished: true,
  });

  const openEditor = (p: ProjectItem, creating: boolean) => {
    setEditing(p);
    setIsCreating(creating);
    setTechInput(p.technologies.join(", "));
  };

  const set = (patch: Partial<ProjectItem>) =>
    setEditing((p) => (p ? { ...p, ...patch } : p));

  const handleSave = () => {
    if (!editing) return;
    if (!editing.title.trim()) {
      notify("Add a project title before saving.", "error");
      return;
    }
    const slug =
      editing.slug.trim() ||
      editing.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    storageService.saveProject({
      ...editing,
      slug,
      technologies: splitList(techInput),
    });
    setEditing(null);
    onRefresh();
    notify(isCreating ? "Project created." : "Project updated.");
  };

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    storageService.deleteProject(toDelete.id);
    const title = toDelete.title;
    setToDelete(null);
    onRefresh();
    notify(`“${title}” deleted.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Portfolio projects"
        description="Case studies for builds, network rollouts, CCTV installs and repairs."
        actions={
          <Button onClick={() => openEditor(createEmpty(), true)}>
            <PlusIcon />
            New project
          </Button>
        }
      />

      <Panel bodyClassName="p-0 sm:p-0">
        <DataTable
          rows={projects}
          rowKey={(p) => p.id}
          empty={
            <EmptyState
              icon={<LayersIcon />}
              title="No projects yet"
              description="Document your first deployment to show it in the portfolio."
            />
          }
          actions={(p) => (
            <>
              <IconButton
                label={`Edit ${p.title}`}
                tone="primary"
                onClick={() => openEditor(p, false)}
              >
                <EditIcon />
              </IconButton>
              <IconButton
                label={`Delete ${p.title}`}
                tone="danger"
                onClick={() => setToDelete(p)}
              >
                <TrashIcon />
              </IconButton>
            </>
          )}
          columns={[
            {
              header: "Project",
              primary: true,
              cell: (p) => (
                <div className="min-w-0 md:max-w-xs">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium text-foreground">
                      {p.title}
                    </span>
                    {p.isFeatured && (
                      <Badge tone="primary" dot={false}>
                        Featured
                      </Badge>
                    )}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {p.summary}
                  </div>
                </div>
              ),
            },
            {
              header: "Category",
              cell: (p) => (
                <span className="text-xs text-foreground/80">
                  {p.categoryLabel || humanize(p.category)}
                </span>
              ),
            },
            {
              header: "Completed",
              cell: (p) => (
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                  {p.completedDate}
                </span>
              ),
            },
            {
              header: "Stack",
              hideOnMobile: true,
              cell: (p) => (
                <div className="flex max-w-56 flex-wrap gap-1">
                  {p.technologies.slice(0, 2).map((t) => (
                    <Chip key={t}>{t}</Chip>
                  ))}
                  {p.technologies.length > 2 && (
                    <span className="text-[10px] text-muted-foreground">
                      +{p.technologies.length - 2}
                    </span>
                  )}
                </div>
              ),
            },
            {
              header: "Status",
              cell: (p) => (
                <Badge tone={p.isPublished ? "success" : "neutral"}>
                  {p.isPublished ? "Published" : "Draft"}
                </Badge>
              ),
            },
          ]}
        />
      </Panel>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={isCreating ? "New project" : "Edit project"}
        description={
          isCreating ? "Add a case study to the portfolio." : editing?.title
        }
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <SaveIcon />
              {isCreating ? "Create project" : "Save changes"}
            </Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-5">
            <Field label="Title" required>
              {(id) => (
                <Input
                  id={id}
                  value={editing.title}
                  onChange={(e) => set({ title: e.target.value })}
                  placeholder="e.g. 4K editing workstation for a Dhaka studio"
                />
              )}
            </Field>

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
              <Field label="Completed">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.completedDate}
                    onChange={(e) => set({ completedDate: e.target.value })}
                    placeholder="October 2026"
                  />
                )}
              </Field>
            </div>

            <Field label="Technologies" hint="Separate with commas.">
              {(id) => (
                <Input
                  id={id}
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="Intel Core i9, RTX 4090, 64GB DDR5, MikroTik"
                />
              )}
            </Field>

            <Field label="Summary" hint="Short lead shown on the project card.">
              {(id) => (
                <Textarea
                  id={id}
                  rows={2}
                  value={editing.summary}
                  onChange={(e) => set({ summary: e.target.value })}
                />
              )}
            </Field>

            <Field label="Overview">
              {(id) => (
                <Textarea
                  id={id}
                  rows={4}
                  value={editing.description}
                  onChange={(e) => set({ description: e.target.value })}
                />
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Challenge">
                {(id) => (
                  <Textarea
                    id={id}
                    rows={3}
                    value={editing.challenges || ""}
                    onChange={(e) => set({ challenges: e.target.value })}
                  />
                )}
              </Field>
              <Field label="Solution">
                {(id) => (
                  <Textarea
                    id={id}
                    rows={3}
                    value={editing.solutions || ""}
                    onChange={(e) => set({ solutions: e.target.value })}
                  />
                )}
              </Field>
            </div>

            <Field label="Result">
              {(id) => (
                <Input
                  id={id}
                  value={editing.results || ""}
                  onChange={(e) => set({ results: e.target.value })}
                  placeholder="Stable under sustained load, temperatures below 78°C"
                />
              )}
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Switch
                label="Published"
                description="Visible in the portfolio"
                checked={editing.isPublished}
                onChange={(v) => set({ isPublished: v })}
              />
              <Switch
                label="Featured"
                description="Shows a featured badge"
                checked={editing.isFeatured}
                onChange={(v) => set({ isFeatured: v })}
              />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={!!toDelete}
        title="Delete project?"
        description={
          toDelete
            ? `“${toDelete.title}” will be permanently removed from the portfolio.`
            : ""
        }
        confirmText="Delete project"
        isDanger
        onConfirm={handleConfirmDelete}
        onClose={() => setToDelete(null)}
      />

      <Toast toast={toast} />
    </div>
  );
};
