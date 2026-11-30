import React, { useState } from "react";
import {
  BriefcaseIcon,
  EditIcon,
  GraduationCapIcon,
  PlusIcon,
  SaveIcon,
  TrashIcon,
} from "@/components/icons/Icons";
import { ExperienceItem, EducationItem } from "@/types/portfolio";
import { storageService } from "@/lib/portfolio/storageService";
import { ConfirmModal } from "../common/ConfirmModal";
import {
  Badge,
  Button,
  Chip,
  EmptyState,
  Field,
  IconButton,
  Input,
  Modal,
  PageHeader,
  Segmented,
  Select,
  Switch,
  Textarea,
  Toast,
  splitList,
  useToast,
} from "./ui";

interface AdminExperienceManagerProps {
  experience: ExperienceItem[];
  education: EducationItem[];
  onRefresh: () => void;
}

const EMPLOYMENT: ExperienceItem["employmentType"][] = [
  "Full-time",
  "Contract",
  "Consultant",
  "Freelance",
];

export const AdminExperienceManager: React.FC<AdminExperienceManagerProps> = ({
  experience,
  education,
  onRefresh,
}) => {
  const [view, setView] = useState<"experience" | "education">("experience");
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);
  const [editingEdu, setEditingEdu] = useState<EducationItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [achInput, setAchInput] = useState("");
  const [techInput, setTechInput] = useState("");
  const [toDelete, setToDelete] = useState<{
    id: string;
    name: string;
    type: "exp" | "edu";
  } | null>(null);
  const [toast, notify] = useToast();

  const createEmptyExp = (): ExperienceItem => ({
    id: `exp-${Date.now()}`,
    title: "",
    organization: "",
    location: "Dhaka, Bangladesh",
    employmentType: "Consultant",
    startDate: String(new Date().getFullYear()),
    endDate: "Present",
    isCurrent: true,
    description: "",
    achievements: [],
    technologies: [],
  });

  const createEmptyEdu = (): EducationItem => ({
    id: `edu-${Date.now()}`,
    institution: "",
    degree: "",
    field: "",
    startDate: "",
    endDate: "",
    result: "",
    description: "",
  });

  const openExp = (item: ExperienceItem, creating: boolean) => {
    setEditingExp(item);
    setIsCreating(creating);
    setAchInput(item.achievements.join("\n"));
    setTechInput(item.technologies.join(", "));
  };

  const openEdu = (item: EducationItem, creating: boolean) => {
    setEditingEdu(item);
    setIsCreating(creating);
  };

  const setExp = (patch: Partial<ExperienceItem>) =>
    setEditingExp((e) => (e ? { ...e, ...patch } : e));
  const setEdu = (patch: Partial<EducationItem>) =>
    setEditingEdu((e) => (e ? { ...e, ...patch } : e));

  const handleSaveExp = () => {
    if (!editingExp) return;
    if (!editingExp.title.trim() || !editingExp.organization.trim()) {
      notify("Role and organization are required.", "error");
      return;
    }
    storageService.saveExperience({
      ...editingExp,
      endDate: editingExp.isCurrent ? "Present" : editingExp.endDate,
      achievements: splitList(achInput, "\n"),
      technologies: splitList(techInput),
    });
    setEditingExp(null);
    onRefresh();
    notify(isCreating ? "Experience added." : "Experience updated.");
  };

  const handleSaveEdu = () => {
    if (!editingEdu) return;
    if (!editingEdu.institution.trim() || !editingEdu.degree.trim()) {
      notify("Degree and institution are required.", "error");
      return;
    }
    storageService.saveEducation(editingEdu);
    setEditingEdu(null);
    onRefresh();
    notify(isCreating ? "Education added." : "Education updated.");
  };

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    if (toDelete.type === "exp") storageService.deleteExperience(toDelete.id);
    else storageService.deleteEducation(toDelete.id);
    notify(`“${toDelete.name}” deleted.`);
    setToDelete(null);
    onRefresh();
  };

  const itemCard =
    "flex gap-3 rounded-lg border border-border bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:gap-4 sm:p-5";
  const iconTile =
    "hidden size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary sm:flex";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Experience & education"
        description="Your career timeline and academic background, shown on the About section."
        actions={
          view === "experience" ? (
            <Button onClick={() => openExp(createEmptyExp(), true)}>
              <PlusIcon />
              New role
            </Button>
          ) : (
            <Button onClick={() => openEdu(createEmptyEdu(), true)}>
              <PlusIcon />
              New education
            </Button>
          )
        }
      />

      <Segmented
        value={view}
        onChange={setView}
        options={[
          {
            value: "experience",
            label: (
              <>
                <BriefcaseIcon />
                Experience
                <span className="font-mono text-[10px] opacity-60">
                  {experience.length}
                </span>
              </>
            ),
          },
          {
            value: "education",
            label: (
              <>
                <GraduationCapIcon />
                Education
                <span className="font-mono text-[10px] opacity-60">
                  {education.length}
                </span>
              </>
            ),
          },
        ]}
      />

      {view === "experience" &&
        (experience.length === 0 ? (
          <div className="rounded-lg border border-border bg-card">
            <EmptyState
              icon={<BriefcaseIcon />}
              title="No roles yet"
              description="Add your current or past positions."
            />
          </div>
        ) : (
          <ul className="space-y-3">
            {experience.map((item) => (
              <li key={item.id} className={itemCard}>
                <div className={iconTile}>
                  <BriefcaseIcon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        <span className="font-medium text-primary">
                          {item.organization}
                        </span>
                        {" · "}
                        {item.employmentType}
                        {item.location && ` · ${item.location}`}
                      </p>
                    </div>
                    <div className="-mt-1 -mr-2 flex shrink-0">
                      <IconButton
                        label={`Edit ${item.title}`}
                        tone="primary"
                        onClick={() => openExp(item, false)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        label={`Delete ${item.title}`}
                        tone="danger"
                        onClick={() =>
                          setToDelete({
                            id: item.id,
                            name: item.title,
                            type: "exp",
                          })
                        }
                      >
                        <TrashIcon />
                      </IconButton>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>
                      {item.startDate} –{" "}
                      {item.isCurrent ? "Present" : item.endDate}
                    </span>
                    {item.isCurrent && <Badge tone="success">Current</Badge>}
                  </div>
                  {item.description && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-foreground/75">
                      {item.description}
                    </p>
                  )}
                  {item.technologies.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {item.technologies.map((t) => (
                        <Chip key={t}>{t}</Chip>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ))}

      {view === "education" &&
        (education.length === 0 ? (
          <div className="rounded-lg border border-border bg-card">
            <EmptyState
              icon={<GraduationCapIcon />}
              title="No education yet"
              description="Add degrees, diplomas or other formal study."
            />
          </div>
        ) : (
          <ul className="space-y-3">
            {education.map((item) => (
              <li key={item.id} className={itemCard}>
                <div className={iconTile}>
                  <GraduationCapIcon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-foreground">
                        {item.degree}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        <span className="font-medium text-primary">
                          {item.institution}
                        </span>
                        {item.field && ` · ${item.field}`}
                      </p>
                    </div>
                    <div className="-mt-1 -mr-2 flex shrink-0">
                      <IconButton
                        label={`Edit ${item.degree}`}
                        tone="primary"
                        onClick={() => openEdu(item, false)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        label={`Delete ${item.degree}`}
                        tone="danger"
                        onClick={() =>
                          setToDelete({
                            id: item.id,
                            name: item.degree,
                            type: "edu",
                          })
                        }
                      >
                        <TrashIcon />
                      </IconButton>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {(item.startDate || item.endDate) && (
                      <span>
                        {item.startDate} – {item.endDate}
                      </span>
                    )}
                    {item.result && (
                      <Badge tone="primary" dot={false}>
                        {item.result}
                      </Badge>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ))}

      {/* Experience editor */}
      <Modal
        open={!!editingExp}
        onClose={() => setEditingExp(null)}
        title={isCreating ? "New role" : "Edit role"}
        description={isCreating ? undefined : editingExp?.title}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingExp(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveExp}>
              <SaveIcon />
              {isCreating ? "Add role" : "Save changes"}
            </Button>
          </>
        }
      >
        {editingExp && (
          <div className="grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Role" required>
                {(id) => (
                  <Input
                    id={id}
                    value={editingExp.title}
                    onChange={(e) => setExp({ title: e.target.value })}
                    placeholder="e.g. IT Consultant"
                  />
                )}
              </Field>
              <Field label="Organization" required>
                {(id) => (
                  <Input
                    id={id}
                    value={editingExp.organization}
                    onChange={(e) => setExp({ organization: e.target.value })}
                  />
                )}
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Employment type">
                {(id) => (
                  <Select
                    id={id}
                    value={editingExp.employmentType}
                    onChange={(e) =>
                      setExp({
                        employmentType: e.target
                          .value as ExperienceItem["employmentType"],
                      })
                    }
                  >
                    {EMPLOYMENT.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Location">
                {(id) => (
                  <Input
                    id={id}
                    value={editingExp.location}
                    onChange={(e) => setExp({ location: e.target.value })}
                  />
                )}
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Start">
                {(id) => (
                  <Input
                    id={id}
                    value={editingExp.startDate}
                    onChange={(e) => setExp({ startDate: e.target.value })}
                    placeholder="2022"
                  />
                )}
              </Field>
              <Field label="End">
                {(id) => (
                  <Input
                    id={id}
                    value={
                      editingExp.isCurrent ? "Present" : editingExp.endDate
                    }
                    disabled={editingExp.isCurrent}
                    onChange={(e) => setExp({ endDate: e.target.value })}
                    placeholder="2024"
                  />
                )}
              </Field>
            </div>

            <Switch
              label="I currently work here"
              checked={editingExp.isCurrent}
              onChange={(v) =>
                setExp({
                  isCurrent: v,
                  endDate: v
                    ? "Present"
                    : editingExp.endDate === "Present"
                      ? ""
                      : editingExp.endDate,
                })
              }
            />

            <Field label="Description">
              {(id) => (
                <Textarea
                  id={id}
                  rows={3}
                  value={editingExp.description}
                  onChange={(e) => setExp({ description: e.target.value })}
                />
              )}
            </Field>

            <Field label="Key achievements" hint="One per line.">
              {(id) => (
                <Textarea
                  id={id}
                  rows={4}
                  value={achInput}
                  onChange={(e) => setAchInput(e.target.value)}
                />
              )}
            </Field>

            <Field label="Technologies" hint="Separate with commas.">
              {(id) => (
                <Input
                  id={id}
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="Hardware Diagnostics, Networking, Windows Server"
                />
              )}
            </Field>
          </div>
        )}
      </Modal>

      {/* Education editor */}
      <Modal
        open={!!editingEdu}
        onClose={() => setEditingEdu(null)}
        title={isCreating ? "New education" : "Edit education"}
        description={isCreating ? undefined : editingEdu?.degree}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingEdu(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdu}>
              <SaveIcon />
              {isCreating ? "Add education" : "Save changes"}
            </Button>
          </>
        }
      >
        {editingEdu && (
          <div className="grid gap-5">
            <Field label="Degree" required>
              {(id) => (
                <Input
                  id={id}
                  value={editingEdu.degree}
                  onChange={(e) => setEdu({ degree: e.target.value })}
                  placeholder="e.g. BSc in Computer Science"
                />
              )}
            </Field>
            <Field label="Institution" required>
              {(id) => (
                <Input
                  id={id}
                  value={editingEdu.institution}
                  onChange={(e) => setEdu({ institution: e.target.value })}
                />
              )}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Field of study">
                {(id) => (
                  <Input
                    id={id}
                    value={editingEdu.field}
                    onChange={(e) => setEdu({ field: e.target.value })}
                  />
                )}
              </Field>
              <Field label="Result">
                {(id) => (
                  <Input
                    id={id}
                    value={editingEdu.result || ""}
                    onChange={(e) => setEdu({ result: e.target.value })}
                    placeholder="e.g. CGPA 3.6 / 4.0"
                  />
                )}
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Start">
                {(id) => (
                  <Input
                    id={id}
                    value={editingEdu.startDate}
                    onChange={(e) => setEdu({ startDate: e.target.value })}
                    placeholder="2018"
                  />
                )}
              </Field>
              <Field label="End">
                {(id) => (
                  <Input
                    id={id}
                    value={editingEdu.endDate}
                    onChange={(e) => setEdu({ endDate: e.target.value })}
                    placeholder="2022"
                  />
                )}
              </Field>
            </div>
            <Field label="Notes">
              {(id) => (
                <Textarea
                  id={id}
                  rows={3}
                  value={editingEdu.description || ""}
                  onChange={(e) => setEdu({ description: e.target.value })}
                />
              )}
            </Field>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={!!toDelete}
        title={toDelete?.type === "exp" ? "Delete role?" : "Delete education?"}
        description={
          toDelete ? `“${toDelete.name}” will be permanently removed.` : ""
        }
        confirmText="Delete"
        isDanger
        onConfirm={handleConfirmDelete}
        onClose={() => setToDelete(null)}
      />

      <Toast toast={toast} />
    </div>
  );
};
