"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/providers/ThemeProvider";
import { storageService } from "@/lib/portfolio/storageService";
import {
  refreshPortfolioData,
  usePortfolioData,
} from "@/lib/portfolio/usePortfolioData";
import { useAdminSession } from "@/lib/portfolio/useAdminSession";
import { Navbar } from "./layout/Navbar";
import { SmoothScroll, smoothScrollTo } from "./common/SmoothScroll";
import { Footer } from "./layout/Footer";
import { HeroSection } from "./home/HeroSection";
import { ServicesSection } from "./services/ServicesSection";
import { PortfolioSection } from "./portfolio/PortfolioSection";
import { SkillsSection } from "./skills/SkillsSection";
import { ExperienceSection } from "./experience/ExperienceSection";
import { CertificationsSection } from "./certifications/CertificationsSection";
import { BlogSection } from "./blog/BlogSection";
import { ContactSection } from "./contact/ContactSection";
import { ConsultationModal } from "./consultation/ConsultationModal";
import { ResumeModal } from "./resume/ResumeModal";
import { AdminLogin } from "./admin/AdminLogin";
import { AdminDashboard } from "./admin/AdminDashboard";

interface SiteAppProps {
  /** "public" renders the website, "admin" the protected admin portal. */
  area?: "public" | "admin";
}

export default function SiteApp({ area = "public" }: SiteAppProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const isAdminAuthenticated = useAdminSession();
  const {
    settings,
    services,
    projects,
    skills,
    experience,
    education,
    certifications,
    blogPosts,
    inquiries,
  } = usePortfolioData();

  const [activeSection, setActiveSection] = useState("hero");

  // Modals
  const [consultationModalOpen, setConsultationModalOpen] = useState(false);
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<
    string | undefined
  >(undefined);
  const [resumeModalOpen, setResumeModalOpen] = useState(false);

  // Sync with persistent server database on boot
  useEffect(() => {
    storageService.syncWithServer();
  }, []);

  const isDarkMode = resolvedTheme === "dark";
  const handleToggleTheme = () => setTheme(isDarkMode ? "light" : "dark");

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    if (area !== "public") {
      router.push(`/#${sectionId}`);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) smoothScrollTo(target);
  };

  const handleOpenConsultation = (category?: string) => {
    setSelectedServiceCategory(category);
    setConsultationModalOpen(true);
  };

  const handleOpenAdmin = () => router.push("/admin");
  const handleExitToSite = () => router.push("/");

  // Admin portal
  if (area === "admin") {
    // Session lives in sessionStorage, unknown until the client hydrates
    if (isAdminAuthenticated === null) {
      return <div className="min-h-screen bg-background" />;
    }

    if (!isAdminAuthenticated) {
      return (
        <AdminLogin
          onSuccess={refreshPortfolioData}
          onExit={handleExitToSite}
        />
      );
    }

    return (
      <AdminDashboard
        settings={settings}
        services={services}
        projects={projects}
        skills={skills}
        experience={experience}
        education={education}
        certifications={certifications}
        blogPosts={blogPosts}
        inquiries={inquiries}
        onRefreshAll={refreshPortfolioData}
        onExitToSite={handleExitToSite}
      />
    );
  }

  // Public website view
  return (
    <SmoothScroll>
      <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
        <Navbar
          settings={settings}
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onRequestConsultation={() => handleOpenConsultation()}
          isDarkMode={isDarkMode}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1">
          {/* Hero */}
          <HeroSection
            settings={settings}
            onRequestConsultation={() => handleOpenConsultation()}
            onViewProjects={() => handleNavigate("portfolio")}
            onOpenResume={() => setResumeModalOpen(true)}
          />

          {/* 12-Service Consultancy Section */}
          <ServicesSection
            services={services}
            onRequestConsultation={(cat) => handleOpenConsultation(cat)}
          />

          {/* Portfolio & Case Studies */}
          <PortfolioSection
            projects={projects}
            onRequestConsultation={(cat) => handleOpenConsultation(cat)}
          />

          {/* Skills + interactive terminal */}
          <SkillsSection
            skillGroups={skills}
            settings={settings}
            onRequestConsultation={() => handleOpenConsultation()}
          />

          {/* Career Experience & Education */}
          <ExperienceSection
            experience={experience}
            education={education}
            settings={settings}
            onOpenResume={() => setResumeModalOpen(true)}
          />

          {/* Industry Certifications */}
          <CertificationsSection certifications={certifications} />

          {/* Technology Blog & Guides */}
          <BlogSection posts={blogPosts} />

          {/* Contact Form & Dhaka Base Channels */}
          <ContactSection settings={settings} />
        </main>

        <Footer
          settings={settings}
          onNavigate={handleNavigate}
          onOpenAdmin={handleOpenAdmin}
        />

        {/* Consultation Booking Modal */}
        <ConsultationModal
          isOpen={consultationModalOpen}
          preselectedCategory={selectedServiceCategory}
          onClose={() => setConsultationModalOpen(false)}
        />

        {/* Resume Document Modal */}
        <ResumeModal
          isOpen={resumeModalOpen}
          onClose={() => setResumeModalOpen(false)}
          settings={settings}
          experience={experience}
          education={education}
          certifications={certifications}
          skills={skills}
        />
      </div>
    </SmoothScroll>
  );
}
