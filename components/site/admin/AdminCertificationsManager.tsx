import React, { useState } from "react";
import {
  AwardIcon,
  EditIcon,
  ExternalLinkIcon,
  PlusIcon,
  SaveIcon,
  TrashIcon,
} from "@/components/icons/Icons";
import { CertificationItem } from "@/types/portfolio";
import { storageService } from "@/lib/portfolio/storageService";
import { ConfirmModal } from "../common/ConfirmModal";
import {
  Button,
  EmptyState,
  Field,
  IconButton,
  Input,
  Modal,
  PageHeader,
  Textarea,
  Toast,
  useToast,
} from "./ui";

interface AdminCertificationsManagerProps {
  certifications: CertificationItem[];
  onRefresh: () => void;
}

export const AdminCertificationsManager: React.FC<
  AdminCertificationsManagerProps
> = ({ certifications, onRefresh }) => {
  const [editing, setEditing] = useState<CertificationItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [toDelete, setToDelete] = useState<CertificationItem | null>(null);
  const [toast, notify] = useToast();

  const createEmpty = (): CertificationItem => ({
    id: `cert-${Date.now()}`,
    title: "",
    issuingOrganization: "",
    issueDate: String(new Date().getFullYear()),
    credentialId: "",
    credentialUrl: "",
    description: "",
  });

  const openEditor = (c: CertificationItem, creating: boolean) => {
    setEditing(c);
    setIsCreating(creating);
  };

  const set = (patch: Partial<CertificationItem>) =>
    setEditing((c) => (c ? { ...c, ...patch } : c));

  const handleSave = () => {
    if (!editing) return;
    if (!editing.title.trim() || !editing.issuingOrganization.trim()) {
      notify("Title and issuing organization are required.", "error");
      return;
    }
    storageService.saveCertification(editing);
    setEditing(null);
    onRefresh();
    notify(isCreating ? "Certification added." : "Certification updated.");
  };

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    storageService.deleteCertification(toDelete.id);
    const title = toDelete.title;
    setToDelete(null);
    onRefresh();
    notify(`“${title}” removed.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Certifications"
        description="Industry credentials and the links clients can use to verify them."
        actions={
          <Button onClick={() => openEditor(createEmpty(), true)}>
            <PlusIcon />
            New certification
          </Button>
        }
      />

      {certifications.length === 0 ? (
        <div className="rounded-lg border border-border bg-card">
          <EmptyState
            icon={<AwardIcon />}
            title="No certifications yet"
            description="Add a credential to show it in the Certifications section."
          />
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {certifications.map((cert) => (
            <li
              key={cert.id}
              className="flex flex-col rounded-lg border border-border bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-5"
            >
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <AwardIcon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm leading-snug font-semibold text-foreground">
                    {cert.title}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {cert.issuingOrganization} · {cert.issueDate}
                  </p>
                </div>
                <div className="-mt-1 -mr-2 flex shrink-0">
                  <IconButton
                    label={`Edit ${cert.title}`}
                    tone="primary"
                    onClick={() => openEditor(cert, false)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    label={`Delete ${cert.title}`}
                    tone="danger"
                    onClick={() => setToDelete(cert)}
                  >
                    <TrashIcon />
                  </IconButton>
                </div>
              </div>

              {cert.description && (
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground/75">
                  {cert.description}
                </p>
              )}

              <div className="min-h-4 flex-1" aria-hidden />
              {(cert.credentialId || cert.credentialUrl) && (
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                  <span className="truncate font-mono text-muted-foreground">
                    {cert.credentialId ? `ID ${cert.credentialId}` : ""}
                  </span>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline"
                    >
                      Verify
                      <ExternalLinkIcon className="size-3" />
                    </a>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={isCreating ? "New certification" : "Edit certification"}
        description={isCreating ? undefined : editing?.title}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <SaveIcon />
              {isCreating ? "Add certification" : "Save changes"}
            </Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-5">
            <Field label="Credential title" required>
              {(id) => (
                <Input
                  id={id}
                  value={editing.title}
                  onChange={(e) => set({ title: e.target.value })}
                  placeholder="e.g. CompTIA A+"
                />
              )}
            </Field>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Field
                label="Issued by"
                required
                className="col-span-2 sm:col-span-2"
              >
                {(id) => (
                  <Input
                    id={id}
                    value={editing.issuingOrganization}
                    onChange={(e) =>
                      set({ issuingOrganization: e.target.value })
                    }
                    placeholder="e.g. CompTIA"
                  />
                )}
              </Field>
              <Field label="Year" className="col-span-2 sm:col-span-1">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.issueDate}
                    onChange={(e) => set({ issueDate: e.target.value })}
                    placeholder="2024"
                  />
                )}
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Credential ID">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.credentialId || ""}
                    onChange={(e) => set({ credentialId: e.target.value })}
                    className="font-mono"
                  />
                )}
              </Field>
              <Field label="Verification URL">
                {(id) => (
                  <Input
                    id={id}
                    type="url"
                    inputMode="url"
                    value={editing.credentialUrl || ""}
                    onChange={(e) => set({ credentialUrl: e.target.value })}
                    placeholder="https://"
                  />
                )}
              </Field>
            </div>

            <Field label="Description">
              {(id) => (
                <Textarea
                  id={id}
                  rows={3}
                  value={editing.description}
                  onChange={(e) => set({ description: e.target.value })}
                />
              )}
            </Field>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={!!toDelete}
        title="Delete certification?"
        description={
          toDelete ? `“${toDelete.title}” will be permanently removed.` : ""
        }
        confirmText="Delete certification"
        isDanger
        onConfirm={handleConfirmDelete}
        onClose={() => setToDelete(null)}
      />

      <Toast toast={toast} />
    </div>
  );
};
