import React, { useState } from "react";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  Loader2Icon,
  PrinterIcon,
  XIcon,
} from "@/components/icons/Icons";
import {
  SiteSettings,
  ExperienceItem,
  EducationItem,
  CertificationItem,
  SkillCategoryGroup,
} from "@/types/portfolio";

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SiteSettings;
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  skills: SkillCategoryGroup[];
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  isOpen,
  onClose,
  settings,
  experience,
  education,
  certifications,
  skills,
}) => {
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch("/api/resume/download");
      if (!response.ok) throw new Error("Download request failed");
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = "Ahsan_Habib_Resume.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
    } catch (err) {
      console.warn("Blob download fallback, triggering direct URL:", err);
      const fallbackLink = document.createElement("a");
      fallbackLink.href = "/api/resume/download";
      fallbackLink.download = "Ahsan_Habib_Resume.pdf";
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      document.body.removeChild(fallbackLink);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    const resumeText = `# ${settings.ownerName}
## ${settings.headline}
Location: ${settings.location} | Email: ${settings.contactEmail} | Phone: ${settings.phone}

---

### PROFESSIONAL SUMMARY
${settings.fullBio}

---

### EXPERIENCE
${experience
  .map(
    (e) => `
#### ${e.title} - ${e.organization}
${e.startDate} - ${e.isCurrent ? "Present" : e.endDate} | ${e.location}
${e.description}
Achievements:
${e.achievements.map((a) => `- ${a}`).join("\n")}
`,
  )
  .join("\n")}

---

### EDUCATION
${education
  .map(
    (edu) => `
#### ${edu.degree}
${edu.institution} (${edu.startDate} - ${edu.endDate}) - ${edu.field} ${edu.result ? `[${edu.result}]` : ""}
`,
  )
  .join("\n")}

---

### CERTIFICATIONS
${certifications.map((c) => `- ${c.title} (${c.issuingOrganization}, ${c.issueDate})`).join("\n")}
`;

    navigator.clipboard.writeText(resumeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-4xl bg-card border border-border/80 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border bg-card print:hidden">
          <div className="flex items-center gap-2">
            <FileTextIcon className="w-5 h-5 text-primary" />
            <span className="text-sm font-bold text-foreground font-mono">
              Curriculum Vitae
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCopyText}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-foreground/80 hover:text-foreground bg-accent hover:bg-accent transition-colors"
            >
              {copied ? (
                <>
                  <CheckIcon className="w-3.5 h-3.5 text-success" />
                  <span className="text-success">Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-3.5 h-3.5 text-primary" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-foreground bg-success hover:bg-success/90 transition-colors disabled:opacity-75 cursor-pointer shadow-sm"
              title="Download standard PDF to your device"
            >
              {isDownloading ? (
                <>
                  <Loader2Icon className="w-3.5 h-3.5 animate-spin" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <DownloadIcon className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            <a
              href="/api/resume/download?view=true"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-foreground/80 hover:text-foreground bg-accent hover:bg-accent transition-colors"
              title="Open and view PDF in new browser tab"
            >
              <ExternalLinkIcon className="w-3.5 h-3.5 text-primary" />
              <span className="hidden sm:inline">Open in Tab</span>
            </a>

            <button
              onClick={handlePrint}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-foreground bg-accent hover:bg-accent transition-colors cursor-pointer"
            >
              <PrinterIcon className="w-3.5 h-3.5" />
              <span>Print View</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              aria-label="Close"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Resume Document View */}
        <div className="p-6 sm:p-10 overflow-y-auto space-y-8 text-foreground/80 bg-card text-xs sm:text-sm font-sans print:bg-reverse print:text-primary-foreground">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-border pb-6 print:border-border">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight print:text-primary-foreground">
                {settings.ownerName}
              </h1>
              <p className="text-sm sm:text-base font-semibold text-primary print:text-muted-foreground/70 mt-1">
                {settings.headline}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground font-mono mt-3 print:text-muted-foreground/70">
                <span>{settings.location}</span>
                <span>·</span>
                <span>{settings.contactEmail}</span>
                <span>·</span>
                <span>{settings.phone}</span>
              </div>
            </div>

            {settings.profilePhotoUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs (any host), not optimizable via next/image
              <img
                src={settings.profilePhotoUrl}
                alt={settings.ownerName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border-2 border-primary/50 shadow-lg shrink-0 print:border-muted-foreground/40"
              />
            )}
          </div>

          {/* Objective / Executive Summary */}
          <div>
            <h2 className="text-xs font-mono uppercase tracking-wider text-primary font-bold mb-2 print:text-primary-foreground">
              Career Objective & Professional Summary
            </h2>
            <p className="text-foreground leading-relaxed print:text-muted-foreground/70">
              {settings.fullBio}
            </p>
          </div>

          {/* Core Technical Competencies */}
          <div>
            <h2 className="text-xs font-mono uppercase tracking-wider text-primary font-bold mb-3 print:text-primary-foreground">
              Core Technical Competencies & Skills
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {skills.map((group) => (
                <div
                  key={group.id}
                  className="p-3 rounded-lg bg-card border border-border print:border-muted-foreground/40"
                >
                  <div className="font-semibold text-foreground print:text-primary-foreground text-xs mb-1.5">
                    {group.name}
                  </div>
                  <div className="text-[11px] text-muted-foreground print:text-muted-foreground/70 leading-relaxed">
                    {group.skills.map((s) => s.name).join(" · ")}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Experience Timeline */}
          <div>
            <h2 className="text-xs font-mono uppercase tracking-wider text-primary font-bold mb-4 print:text-primary-foreground">
              Work Experience
            </h2>
            <div className="space-y-6">
              {experience.map((item) => (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-bold text-foreground print:text-primary-foreground text-sm">
                      {item.title} — {item.organization}
                    </span>
                    <span className="text-xs font-mono text-muted-foreground print:text-muted-foreground/70">
                      {item.startDate} —{" "}
                      {item.isCurrent ? "Present" : item.endDate} |{" "}
                      {item.location}
                    </span>
                  </div>
                  <p className="text-foreground/80 print:text-muted-foreground/70 leading-relaxed text-xs">
                    {item.description}
                  </p>
                  <ul className="list-disc list-inside text-xs text-muted-foreground print:text-muted-foreground/70 space-y-1 pl-1">
                    {item.achievements.map((ach, i) => (
                      <li key={i}>{ach}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Certifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-border print:border-border">
            <div>
              <h2 className="text-xs font-mono uppercase tracking-wider text-primary font-bold mb-3 print:text-primary-foreground">
                Academic Background
              </h2>
              <div className="space-y-4">
                {education.map((edu) => (
                  <div key={edu.id} className="text-xs space-y-1">
                    <div className="font-bold text-foreground print:text-primary-foreground">
                      {edu.degree}
                    </div>
                    <div className="text-muted-foreground print:text-muted-foreground/70">
                      {edu.institution} ({edu.startDate} - {edu.endDate})
                    </div>
                    <div className="text-primary print:text-muted-foreground/70 font-mono">
                      {edu.field} {edu.result ? `• ${edu.result}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-mono uppercase tracking-wider text-primary font-bold mb-3 print:text-primary-foreground">
                Trainings & Certifications
              </h2>
              <div className="space-y-3 text-xs">
                {certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="text-foreground/80 print:text-muted-foreground/70"
                  >
                    <div className="font-semibold text-foreground print:text-primary-foreground">
                      {cert.title}
                    </div>
                    <div className="text-[11px] text-primary font-mono">
                      {cert.issuingOrganization} ({cert.issueDate})
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      {cert.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* References Section */}
          {settings.references && settings.references.length > 0 && (
            <div className="pt-4 border-t border-border print:border-border">
              <h2 className="text-xs font-mono uppercase tracking-wider text-primary font-bold mb-3 print:text-primary-foreground">
                References
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {settings.references.map((ref, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-card border border-border/80 text-xs"
                  >
                    <div className="font-bold text-foreground print:text-primary-foreground text-sm">
                      {ref.name}
                    </div>
                    <div className="text-primary font-medium">
                      {ref.title} • {ref.organization}
                    </div>
                    <div className="text-muted-foreground font-mono text-[11px] mt-1.5 space-y-0.5">
                      <div>Phone: {ref.phone}</div>
                      <div>Email: {ref.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
