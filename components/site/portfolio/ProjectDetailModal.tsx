import React from "react";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  GithubIcon,
  XIcon,
} from "@/components/icons/Icons";
import { ProjectItem } from "@/types/portfolio";
import { VisualCard } from "../common/VisualCard";

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onRequestSimilar: (category: string) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onRequestSimilar,
}) => {
  if (!project) return null;

  const getVisualType = (cat: string) => {
    switch (cat) {
      case "custom_pc":
        return "pc_build";
      case "networking":
        return "networking";
      case "cctv":
        return "cctv";
      case "hardware_repair":
        return "repair";
      case "it_infra":
        return "server";
      default:
        return "general";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl bg-card border border-border/80 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-border bg-card">
          <div>
            <div className="flex items-center gap-2 text-xs text-primary font-mono uppercase tracking-wider mb-1.5">
              <span>{project.categoryLabel}</span>
              <span aria-hidden="true" className="text-muted-foreground/70">
                ·
              </span>
              <span className="text-muted-foreground flex items-center gap-1">
                <CalendarIcon className="w-3 h-3" />
                {project.completedDate}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
              {project.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
            aria-label="Close project modal"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-foreground/80">
          {/* Visual Showcase Banner */}
          <VisualCard
            type={getVisualType(project.category)}
            title={project.title}
            subtitle={project.categoryLabel}
            aspectRatio="16/9"
            className="w-full"
          />

          {/* Project Summary */}
          <div>
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">
              Project Architecture & Overview
            </h3>
            <p className="text-foreground leading-relaxed text-sm">
              {project.description || project.summary}
            </p>
          </div>

          {/* Key Technologies & Components Stack */}
          {project.technologies && project.technologies.length > 0 && (
            <div>
              <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5">
                Hardware & Engineering Stack
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded bg-card border border-border/80 text-xs font-mono text-primary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Challenge & Solution Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.challenges && (
              <div className="p-4 rounded-xl bg-card border border-border">
                <div className="text-xs font-mono text-warning uppercase tracking-wider mb-1 font-semibold">
                  Engineering Bottlenecks
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed">
                  {project.challenges}
                </p>
              </div>
            )}

            {project.solutions && (
              <div className="p-4 rounded-xl bg-card border border-border">
                <div className="text-xs font-mono text-primary uppercase tracking-wider mb-1 font-semibold">
                  Architectural Solution
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed">
                  {project.solutions}
                </p>
              </div>
            )}
          </div>

          {/* Measured Results */}
          {project.results && (
            <div className="p-4 rounded-xl bg-success/10 border border-success/30">
              <div className="flex items-center gap-2 text-xs font-mono text-success uppercase tracking-wider mb-1 font-semibold">
                <CheckCircleIcon className="w-4 h-4" />
                <span>Verified Deployment Outcome</span>
              </div>
              <p className="text-xs text-success/90 leading-relaxed">
                {project.results}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-border bg-card flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-foreground/80 hover:text-foreground"
              >
                <GithubIcon className="w-4 h-4" />
                <span>Source / Config</span>
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-primary hover:text-primary"
              >
                <ExternalLinkIcon className="w-4 h-4" />
                <span>Live Showcase</span>
              </a>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-foreground/80 hover:text-foreground rounded-lg bg-accent hover:bg-accent transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onRequestSimilar(project.category);
              }}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Request Similar Solution</span>
              <ArrowUpRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
