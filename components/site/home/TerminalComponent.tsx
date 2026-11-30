import React, { useState } from "react";
import {
  CheckIcon,
  CopyIcon,
  FileCodeIcon,
  PlayIcon,
  TerminalIcon,
} from "@/components/icons/Icons";
import { SiteSettings } from "@/types/portfolio";

interface TerminalComponentProps {
  settings: SiteSettings;
  onRequestConsultation: () => void;
}

export const TerminalComponent: React.FC<TerminalComponentProps> = ({
  settings,
  onRequestConsultation,
}) => {
  const [activeTab, setActiveTab] = useState<"habib" | "services" | "cli">(
    "habib",
  );
  const [copied, setCopied] = useState(false);
  const [cliInput, setCliInput] = useState("");
  const [cliLogs, setCliLogs] = useState<string[]>([
    "Tech Consult BD Consultancy Console v2.6.0 [Bogura Node]",
    'Type "help" to view available consulting commands, or "quote" to start an inquiry.',
  ]);

  const handleCopy = () => {
    navigator.clipboard.writeText(settings.heroCodeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCliSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = cliInput.trim().toLowerCase();
    if (!cmd) return;

    const newLogs = [...cliLogs, `$ ${cliInput}`];

    if (cmd === "help") {
      newLogs.push(
        "Available commands:",
        "  services  - List the 12 available IT consultation services",
        "  pricing   - Display consultation fee structure in BDT",
        "  contact   - Display direct WhatsApp and email channels",
        "  quote     - Open the consultation inquiry booking form",
        "  clear     - Clear the terminal console buffer",
      );
    } else if (cmd === "services") {
      newLogs.push(
        "Active IT Services:",
        "  1. Custom PC Build Planning & Thermal Tuning (৳1,500)",
        "  2. Laptop Buying Advice & TGP Verification (৳800)",
        "  3. Commercial CCTV & IP Video Surveillance (৳3,500)",
        "  4. Multi-Floor MikroTik Mesh Wi-Fi Architecture (৳2,500)",
        "  5. Enterprise Workstation & Proxmox Hypervisors (৳5,000)",
      );
    } else if (cmd === "pricing") {
      newLogs.push(
        "Consultation starting rates: ৳600 - ৳5,000 BDT depending on scope and turnaround.",
      );
    } else if (cmd === "contact") {
      newLogs.push(
        `Email: ${settings.contactEmail} | Phone/WhatsApp: ${settings.phone} (${settings.location})`,
      );
    } else if (cmd === "quote" || cmd === "book") {
      newLogs.push("Opening consultation booking modal...");
      onRequestConsultation();
    } else if (cmd === "clear") {
      setCliLogs([]);
      setCliInput("");
      return;
    } else {
      newLogs.push(
        `Command not recognized: "${cmd}". Type "help" for a list of commands.`,
      );
    }

    setCliLogs(newLogs);
    setCliInput("");
  };

  const tabs = [
    { id: "habib" as const, label: "habib.ts", icon: FileCodeIcon },
    { id: "services" as const, label: "services.json", icon: FileCodeIcon },
    { id: "cli" as const, label: "terminal", icon: TerminalIcon },
  ];

  // Fixed dark palette: a code surface reads as a code surface in both themes.
  const str = "text-emerald-300";
  const kw = "text-sky-300";
  const type = "text-amber-200";

  return (
    <div className="w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 font-mono text-[13px] text-zinc-300 shadow-[0_20px_50px_-24px_rgb(0_0_0/0.5)]">
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
        </div>
        <span className="text-xs text-zinc-500">habib-workspace</span>
        <button
          onClick={handleCopy}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
          title="Copy snippet"
          aria-label="Copy profile snippet"
        >
          {copied ? (
            <CheckIcon className="size-3.5 text-emerald-400" />
          ) : (
            <CopyIcon className="size-3.5" />
          )}
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Workspace files"
        className="noBar flex overflow-x-auto border-b border-zinc-800 bg-zinc-900/60"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px flex shrink-0 cursor-pointer items-center gap-1.5 border-r border-b border-r-zinc-800 px-4 py-2.5 text-xs transition-colors ${
                active
                  ? "border-b-zinc-950 bg-zinc-950 text-zinc-100"
                  : "border-b-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Icon className="size-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="h-[340px] overflow-y-auto p-5 leading-relaxed">
        {activeTab === "habib" && (
          <div className="flex min-h-full flex-col">
            <pre className="flex-1 whitespace-pre-wrap">
              <span className={kw}>import</span> {"{ ITConsultant }"}{" "}
              <span className={kw}>from</span>{" "}
              <span className={str}>&apos;@habib/systems&apos;</span>;{"\n\n"}
              <span className={kw}>export const</span> habib:{" "}
              <span className={type}>ITConsultant</span> = {"{\n"}
              {"  "}name:{" "}
              <span className={str}>&quot;{settings.ownerName}&quot;</span>,
              {"\n"}
              {"  "}brand:{" "}
              <span className={str}>&quot;{settings.brandName}&quot;</span>,
              {"\n"}
              {"  "}headquarters:{" "}
              <span className={str}>&quot;{settings.location}&quot;</span>,
              {"\n"}
              {"  "}status:{" "}
              <span className={str}>
                &quot;{settings.availabilityStatus}&quot;
              </span>
              ,{"\n"}
              {"  "}specialties: [{"\n"}
              {"    "}
              <span className={str}>&quot;Custom PC Architecture&quot;</span>,
              {"\n"}
              {"    "}
              <span className={str}>
                &quot;Laptop Diagnostics & Thermal Overhaul&quot;
              </span>
              ,{"\n"}
              {"    "}
              <span className={str}>
                &quot;Commercial CCTV & IP Security&quot;
              </span>
              ,{"\n"}
              {"    "}
              <span className={str}>
                &quot;Enterprise Mesh Wi-Fi & MikroTik&quot;
              </span>
              {"\n"}
              {"  "}],{"\n"}
              {"  "}consultationCurrency:{" "}
              <span className={str}>
                &quot;{settings.currencyCode} ({settings.currencySymbol})&quot;
              </span>
              ,{"\n"}
              {"  "}verifiedWorkloadEfficiency: <span className={kw}>true</span>
              ,{"\n"}
              {"}"};
            </pre>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-zinc-800 pt-4">
              <span className="text-xs text-zinc-500">
                Ready for Q4 project deployment
              </span>
              <button
                onClick={onRequestConsultation}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-900 transition-colors hover:bg-white"
              >
                <PlayIcon className="size-3 fill-current" />
                Run Consultation
              </button>
            </div>
          </div>
        )}

        {activeTab === "services" && (
          <pre className="whitespace-pre-wrap">
            {`{
  "currency": "BDT",
  "territory": "Bangladesh & International Remote",
  "catalog": [
    { "service": "Custom PC Build Planning", "startingPrice": 1500, "unit": "BDT" },
    { "service": "Laptop Buying Evaluation", "startingPrice": 800, "unit": "BDT" },
    { "service": "CCTV Security Architecture", "startingPrice": 3500, "unit": "BDT" },
    { "service": "MikroTik & Mesh Wi-Fi Deployment", "startingPrice": 2500, "unit": "BDT" },
    { "service": "Workstation & Proxmox Hypervisor", "startingPrice": 5000, "unit": "BDT" },
    { "service": "Laptop Thermal Overhaul (PTM7950)", "startingPrice": 1200, "unit": "BDT" }
  ]
}`}
          </pre>
        )}

        {activeTab === "cli" && (
          <div className="space-y-3">
            <div className="space-y-1">
              {cliLogs.map((log, i) => (
                <div key={i} className="whitespace-pre-wrap">
                  {log.startsWith("$") ? (
                    <span className="text-zinc-100">{log}</span>
                  ) : log.includes("Available commands:") ? (
                    <span className={type}>{log}</span>
                  ) : (
                    <span className="text-zinc-400">{log}</span>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCliSubmit}
              className="flex items-center gap-2 border-t border-zinc-800 pt-3"
            >
              <label htmlFor="habib-cli" className={`shrink-0 ${str}`}>
                habib@dhaka:~$
              </label>
              <input
                id="habib-cli"
                type="text"
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                placeholder="type 'help'..."
                autoComplete="off"
                className="min-w-0 flex-1 border-none bg-transparent text-zinc-100 outline-none placeholder:text-zinc-600 focus:ring-0"
              />
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
