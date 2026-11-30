import React, { useState } from "react";
import {
  ChevronDownIcon,
  DownloadIcon,
  RefreshIcon,
  SendIcon,
} from "@/components/icons/Icons";
import { NotificationSettings, SiteSettings } from "@/types/portfolio";
import { storageService } from "@/lib/portfolio/storageService";
import { cn } from "@/lib/utils";
import { ConfirmModal } from "../common/ConfirmModal";
import {
  Button,
  Field,
  FormSection,
  Input,
  PageHeader,
  Panel,
  SaveBar,
  Switch,
  Toast,
  useToast,
} from "./ui";

interface AdminSettingsManagerProps {
  settings: SiteSettings;
  onUpdate: (newSettings: SiteSettings) => void;
  onRefreshAll: () => void;
}

export const AdminSettingsManager: React.FC<AdminSettingsManagerProps> = ({
  settings,
  onUpdate,
  onRefreshAll,
}) => {
  const [form, setForm] = useState<SiteSettings>({ ...settings });
  const [baseline, setBaseline] = useState(() => JSON.stringify(settings));
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [toast, notify] = useToast();

  const dirty = JSON.stringify(form) !== baseline;
  const ns = form.notificationSettings;

  const set = (patch: Partial<SiteSettings>) =>
    setForm((f) => ({ ...f, ...patch }));

  // Patch notification settings, seeding defaults from the contact details.
  const setNotify = (patch: Partial<NotificationSettings>) =>
    setForm((f) => ({
      ...f,
      notificationSettings: {
        adminNotificationEmail: f.contactEmail,
        adminNotificationPhone: f.whatsappNumber,
        notifyByEmail: true,
        notifyByWhatsApp: true,
        ...f.notificationSettings,
        ...patch,
      },
    }));

  const handleSendTestAlert = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.success) {
        setTestResult({
          ok: true,
          text: data.logs?.[0]?.details || "Test alert sent.",
        });
      } else {
        setTestResult({
          ok: false,
          text: data.error || "The test notification could not be sent.",
        });
      }
    } catch (err) {
      setTestResult({
        ok: false,
        text: `Network error: ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    storageService.saveSettings(form);
    onUpdate(form);
    setBaseline(JSON.stringify(form));
    notify("Settings saved.");
  };

  const handleExportAll = () => {
    const blob = new Blob([storageService.exportDataJson()], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `site_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmReset = () => {
    storageService.resetAllToDefaults();
    setIsResetModalOpen(false);
    onRefreshAll();
    notify("All content restored to the default seed data.");
  };

  return (
    <div className="space-y-6 pb-20">
      <PageHeader
        title="Settings & backups"
        description="Business details, inquiry alerts and data backups."
      />

      <form onSubmit={handleSave}>
        <Panel>
          <FormSection
            title="Business"
            description="Currency used for prices, plus the hours and address shown to clients."
          >
            <div className="grid grid-cols-2 gap-4">
              <Field label="Currency code" required>
                {(id) => (
                  <Input
                    id={id}
                    required
                    value={form.currencyCode}
                    onChange={(e) => set({ currencyCode: e.target.value })}
                    className="font-mono uppercase"
                  />
                )}
              </Field>
              <Field label="Symbol" required>
                {(id) => (
                  <Input
                    id={id}
                    required
                    value={form.currencySymbol}
                    onChange={(e) => set({ currencySymbol: e.target.value })}
                    className="font-mono"
                  />
                )}
              </Field>
            </div>
            <Field label="Business hours" required>
              {(id) => (
                <Input
                  id={id}
                  required
                  value={form.businessHours}
                  onChange={(e) => set({ businessHours: e.target.value })}
                />
              )}
            </Field>
            <Field label="Workshop address" required>
              {(id) => (
                <Input
                  id={id}
                  required
                  value={form.address}
                  onChange={(e) => set({ address: e.target.value })}
                  autoComplete="street-address"
                />
              )}
            </Field>
          </FormSection>

          <FormSection
            title="Inquiry alerts"
            description="Where you're notified when a client submits the consultation form."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Alert email" required>
                {(id) => (
                  <Input
                    id={id}
                    type="email"
                    inputMode="email"
                    required
                    value={ns?.adminNotificationEmail ?? form.contactEmail}
                    onChange={(e) =>
                      setNotify({ adminNotificationEmail: e.target.value })
                    }
                  />
                )}
              </Field>
              <Field
                label="Alert WhatsApp"
                required
                hint="With country code, e.g. +8801…"
              >
                {(id) => (
                  <Input
                    id={id}
                    type="tel"
                    inputMode="tel"
                    required
                    value={ns?.adminNotificationPhone ?? form.whatsappNumber}
                    onChange={(e) =>
                      setNotify({ adminNotificationPhone: e.target.value })
                    }
                    className="font-mono"
                  />
                )}
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Switch
                label="Email alerts"
                description="An HTML summary of each inquiry"
                checked={ns?.notifyByEmail !== false}
                onChange={(v) => setNotify({ notifyByEmail: v })}
              />
              <Switch
                label="WhatsApp alerts"
                description="Chat handover plus background alert"
                checked={ns?.notifyByWhatsApp !== false}
                onChange={(v) => setNotify({ notifyByWhatsApp: v })}
              />
            </div>

            <div className="flex flex-col gap-3 rounded-md border border-border bg-background p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Send a test alert
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Uses the saved settings. Save first if you changed anything.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSendTestAlert}
                disabled={isTesting}
                className="w-full sm:w-auto"
              >
                <SendIcon />
                {isTesting ? "Sending…" : "Send test"}
              </Button>
            </div>

            {testResult && (
              <div
                role="status"
                className={cn(
                  "rounded-md border px-3.5 py-3 text-sm",
                  testResult.ok
                    ? "border-success/30 bg-success/5 text-foreground"
                    : "border-danger/30 bg-danger/5 text-foreground",
                )}
              >
                <span
                  className={cn(
                    "font-medium",
                    testResult.ok ? "text-success" : "text-danger",
                  )}
                >
                  {testResult.ok ? "Delivered. " : "Failed. "}
                </span>
                <span className="wrap-break-word text-foreground/80">
                  {testResult.text}
                </span>
              </div>
            )}

            {/* Advanced gateways */}
            <div className="rounded-md border border-border">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                aria-expanded={showAdvanced}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-left"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">
                    Delivery gateways
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    SMTP, CallMeBot WhatsApp API and webhooks
                  </span>
                </span>
                <ChevronDownIcon
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground transition-transform",
                    showAdvanced && "rotate-180",
                  )}
                />
              </button>

              {showAdvanced && (
                <div className="grid gap-5 border-t border-border px-3.5 py-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="CallMeBot API key">
                      {(id) => (
                        <Input
                          id={id}
                          value={ns?.callMeBotApiKey || ""}
                          onChange={(e) =>
                            setNotify({ callMeBotApiKey: e.target.value })
                          }
                          placeholder="123456"
                          className="font-mono"
                          autoComplete="off"
                        />
                      )}
                    </Field>
                    <Field
                      label="Webhook URL"
                      hint="Discord, Telegram or your own endpoint."
                    >
                      {(id) => (
                        <Input
                          id={id}
                          type="url"
                          inputMode="url"
                          value={ns?.webhookUrl || ""}
                          onChange={(e) =>
                            setNotify({ webhookUrl: e.target.value })
                          }
                          placeholder="https://"
                        />
                      )}
                    </Field>
                  </div>

                  <div className="grid grid-cols-[1fr_6rem] gap-4">
                    <Field label="SMTP host">
                      {(id) => (
                        <Input
                          id={id}
                          value={ns?.smtpHost || ""}
                          onChange={(e) =>
                            setNotify({ smtpHost: e.target.value })
                          }
                          placeholder="smtp.gmail.com"
                          className="font-mono"
                        />
                      )}
                    </Field>
                    <Field label="Port">
                      {(id) => (
                        <Input
                          id={id}
                          type="number"
                          inputMode="numeric"
                          value={ns?.smtpPort || 465}
                          onChange={(e) =>
                            setNotify({ smtpPort: Number(e.target.value) })
                          }
                          className="font-mono"
                        />
                      )}
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="SMTP user">
                      {(id) => (
                        <Input
                          id={id}
                          value={ns?.smtpUser || ""}
                          onChange={(e) =>
                            setNotify({ smtpUser: e.target.value })
                          }
                          autoComplete="off"
                        />
                      )}
                    </Field>
                    <Field
                      label="SMTP password"
                      hint="For Gmail, use a 16-character app password."
                    >
                      {(id) => (
                        <Input
                          id={id}
                          type="password"
                          value={ns?.smtpPass || ""}
                          onChange={(e) =>
                            setNotify({ smtpPass: e.target.value })
                          }
                          placeholder="••••••••••••••••"
                          autoComplete="new-password"
                        />
                      )}
                    </Field>
                  </div>
                </div>
              )}
            </div>
          </FormSection>
        </Panel>

        <SaveBar
          dirty={dirty}
          submit
          onDiscard={() => setForm(JSON.parse(baseline))}
          saveLabel="Save settings"
        />
      </form>

      <Panel
        title="Data"
        description="Download a full JSON backup, or restore the original demo content."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col justify-between gap-3 rounded-md border border-border bg-background p-4">
            <div>
              <p className="text-sm font-medium text-foreground">
                Export backup
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Services, projects, skills, certifications, articles and
                inquiries in one file.
              </p>
            </div>
            <Button variant="secondary" onClick={handleExportAll}>
              <DownloadIcon />
              Download JSON
            </Button>
          </div>
          <div className="flex flex-col justify-between gap-3 rounded-md border border-danger/30 bg-danger/5 p-4">
            <div>
              <p className="text-sm font-medium text-danger">
                Reset to defaults
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Replaces all content and inquiries with the seed data. Export a
                backup first.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setIsResetModalOpen(true)}
              className="border-danger/40 text-danger hover:border-danger hover:text-danger"
            >
              <RefreshIcon />
              Reset everything
            </Button>
          </div>
        </div>
      </Panel>

      <ConfirmModal
        isOpen={isResetModalOpen}
        title="Reset all content?"
        description="Every service, project, article and inquiry will be replaced with the default demo content. This can't be undone."
        confirmText="Reset everything"
        isDanger
        onConfirm={handleConfirmReset}
        onClose={() => setIsResetModalOpen(false)}
      />

      <Toast toast={toast} />
    </div>
  );
};
