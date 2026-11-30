import React, { useState } from "react";
import {
  BookOpenIcon,
  EditIcon,
  PlusIcon,
  SaveIcon,
  TrashIcon,
} from "@/components/icons/Icons";
import { BlogPost } from "@/types/portfolio";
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
  formatDate,
  splitList,
  useToast,
} from "./ui";

interface AdminBlogManagerProps {
  posts: BlogPost[];
  onRefresh: () => void;
}

const CATEGORIES = [
  { id: "PC Building Guides", label: "PC Building Guides" },
  { id: "Laptop Buying Guides", label: "Laptop Buying Guides" },
  { id: "Networking", label: "Networking & Wi-Fi" },
  { id: "Hardware Diagnostics", label: "Hardware Diagnostics" },
  { id: "CCTV & Security", label: "CCTV & Security" },
  { id: "Technology News", label: "Technology News" },
];

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export const AdminBlogManager: React.FC<AdminBlogManagerProps> = ({
  posts,
  onRefresh,
}) => {
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [tagsInput, setTagsInput] = useState("");
  const [toDelete, setToDelete] = useState<BlogPost | null>(null);
  const [toast, notify] = useToast();

  const rows = [...posts].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  const createEmpty = (): BlogPost => ({
    id: `post-${Date.now()}`,
    slug: "",
    title: "",
    excerpt: "",
    content: "### Introduction\nWrite your guide content here...",
    category: "PC Building Guides",
    tags: ["Hardware", "Guide", "Bangladesh"],
    readingTimeMinutes: 5,
    isPublished: true,
    publishedAt: new Date().toISOString().slice(0, 10),
  });

  const openEditor = (p: BlogPost, creating: boolean) => {
    setEditing(p);
    setIsCreating(creating);
    setTagsInput(p.tags.join(", "));
  };

  const set = (patch: Partial<BlogPost>) =>
    setEditing((p) => (p ? { ...p, ...patch } : p));

  const handleSave = () => {
    if (!editing) return;
    if (!editing.title.trim()) {
      notify("Add an article title before saving.", "error");
      return;
    }
    const slug =
      editing.slug.trim() ||
      editing.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    storageService.saveBlogPost({
      ...editing,
      slug,
      tags: splitList(tagsInput),
    });
    setEditing(null);
    onRefresh();
    notify(isCreating ? "Article created." : "Article updated.");
  };

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    storageService.deleteBlogPost(toDelete.id);
    const title = toDelete.title;
    setToDelete(null);
    onRefresh();
    notify(`“${title}” deleted.`);
  };

  const words = editing ? wordCount(editing.content) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blog & guides"
        description="Buying guides, build breakdowns and networking explainers for the public blog."
        actions={
          <Button onClick={() => openEditor(createEmpty(), true)}>
            <PlusIcon />
            New article
          </Button>
        }
      />

      <Panel bodyClassName="p-0 sm:p-0">
        <DataTable
          rows={rows}
          rowKey={(p) => p.id}
          empty={
            <EmptyState
              icon={<BookOpenIcon />}
              title="No articles yet"
              description="Write your first guide to start the blog."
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
              header: "Article",
              primary: true,
              cell: (p) => (
                <div className="min-w-0 md:max-w-sm">
                  <div className="truncate font-medium text-foreground">
                    {p.title}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {p.excerpt}
                  </div>
                </div>
              ),
            },
            {
              header: "Category",
              cell: (p) => (
                <span className="text-xs text-foreground/80">{p.category}</span>
              ),
            },
            {
              header: "Read time",
              hideOnMobile: true,
              cell: (p) => (
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                  {p.readingTimeMinutes} min
                </span>
              ),
            },
            {
              header: "Date",
              cell: (p) => (
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                  {formatDate(p.publishedAt)}
                </span>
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
        title={isCreating ? "New article" : "Edit article"}
        description={
          isCreating ? "Draft a guide for the blog." : editing?.title
        }
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <SaveIcon />
              {isCreating ? "Create article" : "Save changes"}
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
                  placeholder="e.g. Choosing a GPU for 1440p gaming in 2026"
                  className="font-medium"
                />
              )}
            </Field>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Field label="Category" className="col-span-2 sm:col-span-1">
                {(id) => (
                  <Select
                    id={id}
                    value={editing.category}
                    onChange={(e) => set({ category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Read time (min)">
                {(id) => (
                  <Input
                    id={id}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={editing.readingTimeMinutes}
                    onChange={(e) =>
                      set({ readingTimeMinutes: Number(e.target.value) })
                    }
                    className="font-mono"
                  />
                )}
              </Field>
              <Field label="Publish date">
                {(id) => (
                  <Input
                    id={id}
                    type="date"
                    value={editing.publishedAt}
                    onChange={(e) => set({ publishedAt: e.target.value })}
                  />
                )}
              </Field>
            </div>

            <Field label="Tags" hint="Separate with commas.">
              {(id) => (
                <Input
                  id={id}
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="PC Building, GPUs, Bangladesh"
                />
              )}
            </Field>

            <Field
              label="Excerpt"
              hint="Shown on the blog listing and in search results."
            >
              {(id) => (
                <Textarea
                  id={id}
                  rows={2}
                  value={editing.excerpt}
                  onChange={(e) => set({ excerpt: e.target.value })}
                />
              )}
            </Field>

            <Field
              label="Content"
              hint={`Markdown headings with ###. ${words} words · about ${Math.max(1, Math.round(words / 200))} min read.`}
            >
              {(id) => (
                <Textarea
                  id={id}
                  rows={12}
                  value={editing.content}
                  onChange={(e) => set({ content: e.target.value })}
                  className="font-mono text-sm sm:text-[13px]"
                />
              )}
            </Field>

            <Switch
              label="Published"
              description="Turn off to keep it as a draft."
              checked={editing.isPublished}
              onChange={(v) => set({ isPublished: v })}
            />
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={!!toDelete}
        title="Delete article?"
        description={
          toDelete
            ? `“${toDelete.title}” will be permanently removed from the blog.`
            : ""
        }
        confirmText="Delete article"
        isDanger
        onConfirm={handleConfirmDelete}
        onClose={() => setToDelete(null)}
      />

      <Toast toast={toast} />
    </div>
  );
};
