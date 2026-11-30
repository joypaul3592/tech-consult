import React from "react";
import {
  ArrowRightIcon,
  AwardIcon,
  BookOpenIcon,
  BriefcaseIcon,
  InboxIcon,
  LayersIcon,
  UserIcon,
} from "@/components/icons/Icons";
import {
  ConsultationInquiry,
  ServiceItem,
  ProjectItem,
  BlogPost,
  CertificationItem,
} from "@/types/portfolio";
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  Panel,
  formatBDT,
  formatDate,
  humanize,
} from "./ui";
import { INQUIRY_STATUS } from "./inquiryStatus";

interface AdminOverviewProps {
  ownerName: string;
  inquiries: ConsultationInquiry[];
  services: ServiceItem[];
  projects: ProjectItem[];
  blogPosts: BlogPost[];
  certifications: CertificationItem[];
  onSelectTab: (tab: string) => void;
}

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  ownerName,
  inquiries,
  services,
  projects,
  blogPosts,
  certifications,
  onSelectTab,
}) => {
  const newInquiries = inquiries.filter((i) => i.status === "new");
  const activeServices = services.filter((s) => s.isActive);
  const publishedProjects = projects.filter((p) => p.isPublished);
  const publishedBlogs = blogPosts.filter((b) => b.isPublished);
  const recent = [...inquiries]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const firstName = ownerName.split(/\s+/)[0] || "there";
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const kpis = [
    {
      tab: "inquiries",
      label: "Inquiries",
      value: inquiries.length,
      meta: `${newInquiries.length} awaiting reply`,
      icon: InboxIcon,
      highlight: newInquiries.length > 0,
    },
    {
      tab: "services",
      label: "Active services",
      value: activeServices.length,
      meta: `of ${services.length} in catalog`,
      icon: BriefcaseIcon,
    },
    {
      tab: "projects",
      label: "Published projects",
      value: publishedProjects.length,
      meta: `${projects.length - publishedProjects.length} in draft`,
      icon: LayersIcon,
    },
    {
      tab: "blog",
      label: "Published articles",
      value: publishedBlogs.length,
      meta: `${blogPosts.length - publishedBlogs.length} in draft`,
      icon: BookOpenIcon,
    },
  ];

  // Pipeline: how many inquiries sit in each status
  const pipeline = INQUIRY_STATUS.map((s) => ({
    ...s,
    count: inquiries.filter((i) => i.status === s.id).length,
  }));
  const pipelineMax = Math.max(1, ...pipeline.map((p) => p.count));

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Greeting */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{today}</p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {newInquiries.length > 0
              ? `You have ${newInquiries.length} new ${newInquiries.length === 1 ? "inquiry" : "inquiries"} waiting for a response.`
              : "You're all caught up. Changes you save here go live immediately."}
          </p>
        </div>
        <Button
          onClick={() => onSelectTab("inquiries")}
          className="w-full sm:w-auto"
        >
          <InboxIcon />
          Open inquiries
          {newInquiries.length > 0 && (
            <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] leading-none font-bold">
              {newInquiries.length}
            </span>
          )}
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.tab}
              type="button"
              onClick={() => onSelectTab(k.tab)}
              className="group flex cursor-pointer flex-col rounded-lg border border-border bg-card p-4 text-left shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors outline-none hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary/50 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {k.label}
                </span>
                <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
                {k.value}
              </div>
              <div
                className={`mt-1 flex items-center gap-1 text-xs ${
                  k.highlight
                    ? "font-medium text-primary"
                    : "text-muted-foreground"
                }`}
              >
                <span className="truncate">{k.meta}</span>
                <ArrowRightIcon className="size-3 shrink-0 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent inquiries */}
        <Panel
          className="lg:col-span-2"
          bodyClassName="p-0 sm:p-0"
          title="Latest inquiries"
          description="The five most recent consultation requests"
          actions={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSelectTab("inquiries")}
            >
              View all
              <ArrowRightIcon />
            </Button>
          }
        >
          <DataTable
            rows={recent}
            rowKey={(i) => i.id}
            onRowClick={() => onSelectTab("inquiries")}
            empty={
              <EmptyState
                icon={<InboxIcon />}
                title="No inquiries yet"
                description="Requests submitted through the consultation form will appear here."
              />
            }
            columns={[
              {
                header: "Customer",
                primary: true,
                cell: (i) => (
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">
                      {i.fullName}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {humanize(i.serviceCategory)}
                    </div>
                  </div>
                ),
              },
              {
                header: "Budget",
                cell: (i) => (
                  <span className="font-mono text-xs text-foreground tabular-nums">
                    {formatBDT(i.budgetBDT)}
                  </span>
                ),
              },
              {
                header: "Status",
                cell: (i) => {
                  const s =
                    INQUIRY_STATUS.find((x) => x.id === i.status) ??
                    INQUIRY_STATUS[0];
                  return <Badge tone={s.tone}>{s.label}</Badge>;
                },
              },
              {
                header: "Received",
                className: "md:text-right",
                cell: (i) => (
                  <span className="text-xs whitespace-nowrap text-muted-foreground">
                    {formatDate(i.createdAt)}
                  </span>
                ),
              },
            ]}
          />
        </Panel>

        <div className="space-y-6">
          {/* Pipeline */}
          <Panel title="Pipeline" description="Inquiries by status">
            <ul className="space-y-3">
              {pipeline.map((p) => (
                <li key={p.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground/85">{p.label}</span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {p.count}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary/80 transition-[width] duration-500"
                      style={{ width: `${(p.count / pipelineMax) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          {/* Content shortcuts */}
          <Panel title="Content" bodyClassName="p-2 sm:p-2">
            <ul>
              {[
                {
                  tab: "profile",
                  label: "Profile & identity",
                  meta: "Bio, contact, availability",
                  icon: UserIcon,
                },
                {
                  tab: "certifications",
                  label: "Certifications",
                  meta: `${certifications.length} credentials`,
                  icon: AwardIcon,
                },
                {
                  tab: "blog",
                  label: "Write an article",
                  meta: `${blogPosts.length} total`,
                  icon: BookOpenIcon,
                },
              ].map((l) => {
                const Icon = l.icon;
                return (
                  <li key={l.tab}>
                    <button
                      type="button"
                      onClick={() => onSelectTab(l.tab)}
                      className="group flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-accent"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground group-hover:text-primary">
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">
                          {l.label}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {l.meta}
                        </span>
                      </span>
                      <ArrowRightIcon className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
};
