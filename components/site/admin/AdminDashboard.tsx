import React, { useEffect, useState } from "react";
import {
  AwardIcon,
  BookOpenIcon,
  BriefcaseIcon,
  ChevronRightIcon,
  ExternalLinkIcon,
  GraduationCapIcon,
  InboxIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LogoutIcon,
  MenuIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UserIcon,
  WrenchIcon,
  XIcon,
} from "@/components/icons/Icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  SiteSettings,
  ServiceItem,
  ProjectItem,
  SkillCategoryGroup,
  ExperienceItem,
  EducationItem,
  CertificationItem,
  BlogPost,
  ConsultationInquiry,
} from "@/types/portfolio";
import { authService } from "@/lib/portfolio/authService";
import { cn } from "@/lib/utils";
import { AdminOverview } from "./AdminOverview";
import { AdminProfileManager } from "./AdminProfileManager";
import { AdminServicesManager } from "./AdminServicesManager";
import { AdminProjectsManager } from "./AdminProjectsManager";
import { AdminSkillsManager } from "./AdminSkillsManager";
import { AdminExperienceManager } from "./AdminExperienceManager";
import { AdminCertificationsManager } from "./AdminCertificationsManager";
import { AdminBlogManager } from "./AdminBlogManager";
import { AdminInquiriesManager } from "./AdminInquiriesManager";
import { AdminSettingsManager } from "./AdminSettingsManager";
import { IconButton, buttonClass } from "./ui";

interface AdminDashboardProps {
  settings: SiteSettings;
  services: ServiceItem[];
  projects: ProjectItem[];
  skills: SkillCategoryGroup[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  blogPosts: BlogPost[];
  inquiries: ConsultationInquiry[];
  onRefreshAll: () => void;
  onExitToSite: () => void;
}

const TABS = [
  "overview",
  "inquiries",
  "profile",
  "services",
  "projects",
  "skills",
  "experience",
  "certifications",
  "blog",
  "settings",
] as const;
type Tab = (typeof TABS)[number];

const isTab = (v: string): v is Tab => (TABS as readonly string[]).includes(v);

// The open tab lives in the URL hash so a refresh or a shared link lands on
// the same screen.
const readHashTab = (): Tab => {
  if (typeof window === "undefined") return "overview";
  const h = window.location.hash.slice(1);
  return isTab(h) ? h : "overview";
};

interface NavItem {
  id: Tab;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
  count?: number;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "A";

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  settings,
  services,
  projects,
  skills,
  experience,
  education,
  certifications,
  blogPosts,
  inquiries,
  onRefreshAll,
  onExitToSite,
}) => {
  const [activeTab, setActiveTab] = useState<Tab>(readHashTab);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const currentUser = authService.getCurrentUser();
  const userName = currentUser?.name || "Administrator";

  const newInquiriesCount = inquiries.filter((i) => i.status === "new").length;

  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: "Workspace",
      items: [
        { id: "overview", label: "Overview", icon: LayoutDashboardIcon },
        {
          id: "inquiries",
          label: "Inquiries",
          icon: InboxIcon,
          badge: newInquiriesCount,
        },
      ],
    },
    {
      label: "Content",
      items: [
        { id: "profile", label: "Profile & Identity", icon: UserIcon },
        {
          id: "services",
          label: "Services & Pricing",
          icon: BriefcaseIcon,
          count: services.length,
        },
        {
          id: "projects",
          label: "Portfolio Projects",
          icon: LayersIcon,
          count: projects.length,
        },
        { id: "skills", label: "Skills", icon: WrenchIcon },
        {
          id: "experience",
          label: "Experience & Education",
          icon: GraduationCapIcon,
        },
        {
          id: "certifications",
          label: "Certifications",
          icon: AwardIcon,
          count: certifications.length,
        },
        {
          id: "blog",
          label: "Blog & Guides",
          icon: BookOpenIcon,
          count: blogPosts.length,
        },
      ],
    },
    {
      label: "System",
      items: [
        { id: "settings", label: "Settings & Backups", icon: SettingsIcon },
      ],
    },
  ];

  const activeLabel =
    groups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label ??
    "Overview";

  const selectTab = (tab: string) => {
    if (!isTab(tab)) return;
    setActiveTab(tab);
    setDrawerOpen(false);
    window.history.replaceState(null, "", `#${tab}`);
    window.scrollTo({ top: 0 });
  };

  // Back/forward or a manual hash edit
  useEffect(() => {
    const onHash = () => setActiveTab(readHashTab());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Mobile drawer: lock page scroll, close on Esc, close if resized to desktop
  useEffect(() => {
    if (!drawerOpen) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setDrawerOpen(false);
    const onMq = () => mq.matches && setDrawerOpen(false);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [drawerOpen]);

  const handleSignOut = () => {
    authService.logout();
    onExitToSite();
  };

  return (
    <div className="min-h-dvh bg-background font-sans text-foreground lg:flex">
      {/* Drawer backdrop (mobile / tablet) */}
      <div
        aria-hidden
        onClick={() => setDrawerOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden",
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* Sidebar */}
      <aside
        aria-label="Admin navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-68 max-w-[85vw] flex-col border-r border-border bg-card transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:w-64 lg:translate-x-0",
          drawerOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full",
        )}
      >
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-hero text-white">
              <ShieldCheckIcon className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm leading-tight font-semibold text-foreground">
                {settings.brandName}
              </div>
              <div className="text-[11px] text-muted-foreground">
                Admin portal
              </div>
            </div>
          </div>
          <IconButton
            label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="-mr-2 lg:hidden"
          >
            <XIcon />
          </IconButton>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          {groups.map((group) => (
            <div key={group.label} className="mb-5 last:mb-0">
              <div className="mb-1.5 px-3 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground/80 uppercase">
                {group.label}
              </div>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => selectTab(item.id)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "group relative flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-sm transition-colors",
                          isActive
                            ? "bg-primary/10 font-semibold text-primary"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground",
                        )}
                      >
                        {isActive && (
                          <span className="absolute top-2 bottom-2 -left-3 w-0.75 rounded-r bg-primary" />
                        )}
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            isActive
                              ? "text-primary"
                              : "text-muted-foreground group-hover:text-foreground",
                          )}
                        />
                        <span className="flex-1 truncate text-left">
                          {item.label}
                        </span>
                        {!!item.badge && (
                          <span className="min-w-5 rounded-full bg-primary px-1.5 py-0.5 text-center text-[10px] leading-none font-bold text-primary-foreground">
                            {item.badge}
                          </span>
                        )}
                        {item.count !== undefined && !item.badge && (
                          <span className="font-mono text-[11px] text-muted-foreground/80">
                            {item.count}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Account */}
        <div className="shrink-0 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-3 rounded-md px-2 py-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {initials(userName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-foreground">
                {userName}
              </div>
              {currentUser?.email && (
                <div className="truncate text-[11px] text-muted-foreground">
                  {currentUser.email}
                </div>
              )}
            </div>
            <IconButton label="Sign out" tone="danger" onClick={handleSignOut}>
              <LogoutIcon />
            </IconButton>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <IconButton
              label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className="-ml-2 lg:hidden"
              aria-expanded={drawerOpen}
            >
              <MenuIcon className="size-5!" />
            </IconButton>

            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-sm"
            >
              <span className="hidden text-muted-foreground sm:inline">
                Admin
              </span>
              <ChevronRightIcon className="hidden size-3.5 text-muted-foreground/60 sm:inline" />
              <span className="truncate font-semibold text-foreground">
                {activeLabel}
              </span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={onExitToSite}
              aria-label="View live website"
              className={buttonClass("secondary", "sm", "px-2.5 sm:px-3")}
            >
              <ExternalLinkIcon />
              <span className="hidden sm:inline">View site</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-8 lg:px-8">
          {activeTab === "overview" && (
            <AdminOverview
              ownerName={settings.ownerName}
              inquiries={inquiries}
              services={services}
              projects={projects}
              blogPosts={blogPosts}
              certifications={certifications}
              onSelectTab={selectTab}
            />
          )}

          {activeTab === "inquiries" && (
            <AdminInquiriesManager
              inquiries={inquiries}
              alertEmail={
                settings.notificationSettings?.adminNotificationEmail ||
                settings.contactEmail
              }
              onRefresh={onRefreshAll}
            />
          )}

          {activeTab === "profile" && (
            <AdminProfileManager settings={settings} onUpdate={onRefreshAll} />
          )}

          {activeTab === "services" && (
            <AdminServicesManager
              services={services}
              onRefresh={onRefreshAll}
            />
          )}

          {activeTab === "projects" && (
            <AdminProjectsManager
              projects={projects}
              onRefresh={onRefreshAll}
            />
          )}

          {activeTab === "skills" && (
            <AdminSkillsManager skills={skills} onRefresh={onRefreshAll} />
          )}

          {activeTab === "experience" && (
            <AdminExperienceManager
              experience={experience}
              education={education}
              onRefresh={onRefreshAll}
            />
          )}

          {activeTab === "certifications" && (
            <AdminCertificationsManager
              certifications={certifications}
              onRefresh={onRefreshAll}
            />
          )}

          {activeTab === "blog" && (
            <AdminBlogManager posts={blogPosts} onRefresh={onRefreshAll} />
          )}

          {activeTab === "settings" && (
            <AdminSettingsManager
              settings={settings}
              onUpdate={onRefreshAll}
              onRefreshAll={onRefreshAll}
            />
          )}
        </main>
      </div>
    </div>
  );
};
