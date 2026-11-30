import React, { useState } from "react";
import { SiteSettings } from "@/types/portfolio";
import { storageService } from "@/lib/portfolio/storageService";
import {
  Field,
  FormSection,
  Input,
  PageHeader,
  Panel,
  SaveBar,
  Select,
  Textarea,
  Toast,
  useToast,
} from "./ui";

interface AdminProfileManagerProps {
  settings: SiteSettings;
  onUpdate: (newSettings: SiteSettings) => void;
}

const AVAILABILITY: { id: SiteSettings["availabilityColor"]; label: string }[] =
  [
    { id: "emerald", label: "Green · available" },
    { id: "sky", label: "Blue · currently consulting" },
    { id: "amber", label: "Amber · limited capacity" },
  ];

const DOT: Record<string, string> = {
  emerald: "bg-emerald-500",
  sky: "bg-sky-500",
  amber: "bg-amber-500",
};

export const AdminProfileManager: React.FC<AdminProfileManagerProps> = ({
  settings,
  onUpdate,
}) => {
  const [form, setForm] = useState<SiteSettings>({ ...settings });
  const [baseline, setBaseline] = useState(() => JSON.stringify(settings));
  const [toast, notify] = useToast();

  const dirty = JSON.stringify(form) !== baseline;
  const set = (patch: Partial<SiteSettings>) =>
    setForm((f) => ({ ...f, ...patch }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    storageService.saveSettings(form);
    onUpdate(form);
    setBaseline(JSON.stringify(form));
    notify("Profile updated. Changes are live.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-20">
      <PageHeader
        title="Profile & identity"
        description="How you appear across the website: name, headline, bio, contact details and availability."
      />

      <Panel>
        <FormSection
          title="Identity"
          description="Your name and the brand shown in the header and footer."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name" required>
              {(id) => (
                <Input
                  id={id}
                  required
                  value={form.ownerName}
                  onChange={(e) => set({ ownerName: e.target.value })}
                  autoComplete="name"
                />
              )}
            </Field>
            <Field label="Brand name" required>
              {(id) => (
                <Input
                  id={id}
                  required
                  value={form.brandName}
                  onChange={(e) => set({ brandName: e.target.value })}
                  autoComplete="organization"
                />
              )}
            </Field>
          </div>
          <Field label="Headline" required>
            {(id) => (
              <Input
                id={id}
                required
                value={form.headline}
                onChange={(e) => set({ headline: e.target.value })}
              />
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Profile photo" hint="URL or path under /public.">
              {(id) => (
                <Input
                  id={id}
                  value={form.profilePhotoUrl || ""}
                  onChange={(e) => set({ profilePhotoUrl: e.target.value })}
                  placeholder="/assets/profile.jpg"
                  className="font-mono"
                />
              )}
            </Field>
            <Field
              label="Résumé PDF"
              hint="Used by the Download résumé button."
            >
              {(id) => (
                <Input
                  id={id}
                  value={form.resumeUrl || ""}
                  onChange={(e) => set({ resumeUrl: e.target.value })}
                  placeholder="/assets/resume.pdf"
                  className="font-mono"
                />
              )}
            </Field>
          </div>
        </FormSection>

        <FormSection
          title="Availability"
          description="The status pill in the hero. Keep it current so clients know when to expect a reply."
        >
          <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
            <Field label="Status message" required>
              {(id) => (
                <Input
                  id={id}
                  required
                  value={form.availabilityStatus}
                  onChange={(e) => set({ availabilityStatus: e.target.value })}
                />
              )}
            </Field>
            <Field label="Indicator">
              {(id) => (
                <Select
                  id={id}
                  value={form.availabilityColor}
                  onChange={(e) =>
                    set({
                      availabilityColor: e.target
                        .value as SiteSettings["availabilityColor"],
                    })
                  }
                >
                  {AVAILABILITY.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs text-foreground/85">
            <span
              className={`size-2 rounded-full ${DOT[form.availabilityColor] ?? DOT.emerald}`}
            />
            {form.availabilityStatus || "Status preview"}
          </div>
        </FormSection>

        <FormSection
          title="Bio"
          description="The short bio sits in the hero; the full one on the About section."
        >
          <Field label="Short bio" required>
            {(id) => (
              <Textarea
                id={id}
                rows={3}
                required
                value={form.shortBio}
                onChange={(e) => set({ shortBio: e.target.value })}
              />
            )}
          </Field>
          <Field label="Full bio" required>
            {(id) => (
              <Textarea
                id={id}
                rows={6}
                required
                value={form.fullBio}
                onChange={(e) => set({ fullBio: e.target.value })}
              />
            )}
          </Field>
        </FormSection>

        <FormSection
          title="Contact"
          description="Shown on the Contact section and used for the call and WhatsApp buttons."
        >
          <Field label="Email" required>
            {(id) => (
              <Input
                id={id}
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={form.contactEmail}
                onChange={(e) => set({ contactEmail: e.target.value })}
              />
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone" required>
              {(id) => (
                <Input
                  id={id}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={form.phone}
                  onChange={(e) => set({ phone: e.target.value })}
                  className="font-mono"
                />
              )}
            </Field>
            <Field
              label="WhatsApp"
              required
              hint="Include the country code, e.g. +880…"
            >
              {(id) => (
                <Input
                  id={id}
                  type="tel"
                  inputMode="tel"
                  required
                  value={form.whatsappNumber}
                  onChange={(e) => set({ whatsappNumber: e.target.value })}
                  className="font-mono"
                />
              )}
            </Field>
          </div>
          <Field label="Location" required>
            {(id) => (
              <Input
                id={id}
                required
                value={form.location}
                onChange={(e) => set({ location: e.target.value })}
              />
            )}
          </Field>
        </FormSection>

        <FormSection
          title="Hero extras"
          description="The small tagline above the headline and the code snippet in the hero terminal."
        >
          <Field label="Kicker tagline" required>
            {(id) => (
              <Input
                id={id}
                required
                value={form.heroKicker}
                onChange={(e) => set({ heroKicker: e.target.value })}
              />
            )}
          </Field>
          <Field label="Terminal snippet" hint="TypeScript, shown as-is.">
            {(id) => (
              <Textarea
                id={id}
                rows={8}
                value={form.heroCodeSnippet}
                onChange={(e) => set({ heroCodeSnippet: e.target.value })}
                spellCheck={false}
                className="font-mono text-sm sm:text-[13px]"
              />
            )}
          </Field>
        </FormSection>
      </Panel>

      <SaveBar
        dirty={dirty}
        submit
        onDiscard={() => setForm(JSON.parse(baseline))}
        saveLabel="Save profile"
      />
      <Toast toast={toast} />
    </form>
  );
};
