import React, { useState } from "react";
import { PlusIcon, TrashIcon, WrenchIcon } from "@/components/icons/Icons";
import { SkillCategoryGroup } from "@/types/portfolio";
import { storageService } from "@/lib/portfolio/storageService";
import { ConfirmModal } from "../common/ConfirmModal";
import {
  Button,
  EmptyState,
  IconButton,
  Input,
  PageHeader,
  SaveBar,
  Select,
  Toast,
  useToast,
} from "./ui";

interface AdminSkillsManagerProps {
  skills: SkillCategoryGroup[];
  onRefresh: () => void;
}

type Skill = SkillCategoryGroup["skills"][number];
const LEVELS: Skill["level"][] = ["Proficient", "Advanced", "Expert"];

const clone = (g: SkillCategoryGroup[]) =>
  g.map((x) => ({ ...x, skills: x.skills.map((s) => ({ ...s })) }));

export const AdminSkillsManager: React.FC<AdminSkillsManagerProps> = ({
  skills,
  onRefresh,
}) => {
  // Work on a deep copy so edits never mutate the live data until saved.
  const [groups, setGroups] = useState<SkillCategoryGroup[]>(() =>
    clone(skills),
  );
  const [saved, setSaved] = useState(() => JSON.stringify(skills));
  const [groupToDelete, setGroupToDelete] = useState<number | null>(null);
  const [toast, notify] = useToast();

  const isDirty = JSON.stringify(groups) !== saved;

  const updateGroup = (
    gi: number,
    fn: (g: SkillCategoryGroup) => SkillCategoryGroup,
  ) => setGroups((gs) => gs.map((g, i) => (i === gi ? fn(g) : g)));

  const updateSkill = (gi: number, si: number, patch: Partial<Skill>) =>
    updateGroup(gi, (g) => ({
      ...g,
      skills: g.skills.map((s, i) => (i === si ? { ...s, ...patch } : s)),
    }));

  const addSkill = (gi: number) =>
    updateGroup(gi, (g) => ({
      ...g,
      skills: [...g.skills, { name: "", level: "Advanced", note: "" }],
    }));

  const removeSkill = (gi: number, si: number) =>
    updateGroup(gi, (g) => ({
      ...g,
      skills: g.skills.filter((_, i) => i !== si),
    }));

  const addGroup = () =>
    setGroups((gs) => [
      ...gs,
      { id: `skill-${Date.now()}`, name: "New category", skills: [] },
    ]);

  const handleSave = () => {
    const cleaned = groups.map((g) => ({
      ...g,
      name: g.name.trim() || "Untitled category",
      skills: g.skills.filter((s) => s.name.trim()),
    }));
    storageService.saveSkills(cleaned);
    setGroups(clone(cleaned));
    setSaved(JSON.stringify(cleaned));
    onRefresh();
    notify("Skills saved.");
  };

  const handleDiscard = () => {
    setGroups(JSON.parse(saved));
  };

  return (
    <div className="space-y-6 pb-20">
      <PageHeader
        title="Skills"
        description="Grouped skills and proficiency levels shown in the Expertise section."
        actions={
          <Button variant="secondary" onClick={addGroup}>
            <PlusIcon />
            New category
          </Button>
        }
      />

      {groups.length === 0 && (
        <div className="rounded-lg border border-border bg-card">
          <EmptyState
            icon={<WrenchIcon />}
            title="No skill categories"
            description="Create a category, then add the skills that belong to it."
          />
        </div>
      )}

      {groups.map((group, gi) => (
        <section
          key={group.id}
          className="rounded-lg border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
        >
          <header className="flex items-center gap-2 border-b border-border px-4 py-3 sm:px-6">
            <input
              value={group.name}
              onChange={(e) =>
                updateGroup(gi, (g) => ({ ...g, name: e.target.value }))
              }
              aria-label="Category name"
              className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1.5 -ml-2 text-base font-semibold text-foreground outline-none hover:border-border focus:border-primary sm:text-sm"
            />
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
              {group.skills.length}
            </span>
            <IconButton
              label={`Delete ${group.name}`}
              tone="danger"
              onClick={() => setGroupToDelete(gi)}
              className="-mr-2"
            >
              <TrashIcon />
            </IconButton>
          </header>

          <div className="divide-y divide-border">
            {group.skills.map((skill, si) => (
              <div
                key={si}
                className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-2 px-4 py-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_9rem_auto] sm:items-center sm:gap-3 sm:px-6"
              >
                <Input
                  value={skill.name}
                  onChange={(e) =>
                    updateSkill(gi, si, { name: e.target.value })
                  }
                  placeholder="Skill name"
                  aria-label="Skill name"
                  className="font-medium"
                />
                <IconButton
                  label="Remove skill"
                  tone="danger"
                  onClick={() => removeSkill(gi, si)}
                  className="sm:order-last"
                >
                  <TrashIcon />
                </IconButton>
                <Input
                  value={skill.note || ""}
                  onChange={(e) =>
                    updateSkill(gi, si, { note: e.target.value })
                  }
                  placeholder="Short note (optional)"
                  aria-label="Note"
                  className="col-span-2 sm:col-span-1"
                />
                <div className="col-span-2 sm:col-span-1">
                  <Select
                    value={skill.level}
                    onChange={(e) =>
                      updateSkill(gi, si, {
                        level: e.target.value as Skill["level"],
                      })
                    }
                    aria-label="Level"
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border px-4 py-2 sm:px-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => addSkill(gi)}
              className="-ml-3"
            >
              <PlusIcon />
              Add skill
            </Button>
          </div>
        </section>
      ))}

      <SaveBar dirty={isDirty} onSave={handleSave} onDiscard={handleDiscard} />

      <ConfirmModal
        isOpen={groupToDelete !== null}
        title="Delete category?"
        description={
          groupToDelete !== null
            ? `“${groups[groupToDelete]?.name}” and its ${groups[groupToDelete]?.skills.length ?? 0} skills will be removed when you save.`
            : ""
        }
        confirmText="Delete category"
        isDanger
        onConfirm={() => {
          setGroups((gs) => gs.filter((_, i) => i !== groupToDelete));
          setGroupToDelete(null);
        }}
        onClose={() => setGroupToDelete(null)}
      />

      <Toast toast={toast} />
    </div>
  );
};
