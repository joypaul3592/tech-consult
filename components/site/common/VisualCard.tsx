import React, { useState } from "react";
import {
  CpuIcon,
  LaptopIcon,
  LayersIcon,
  ServerIcon,
  ShieldAlertIcon,
  SparklesIcon,
  WifiIcon,
  WrenchIcon,
} from "@/components/icons/Icons";

interface VisualCardProps {
  type:
    | "pc_build"
    | "laptop"
    | "networking"
    | "cctv"
    | "server"
    | "repair"
    | "consultant"
    | "general";
  title?: string;
  subtitle?: string;
  src?: string;
  className?: string;
  aspectRatio?: "16/9" | "4/3" | "1/1" | "auto";
}

export const VisualCard: React.FC<VisualCardProps> = ({
  type,
  title,
  subtitle,
  src,
  className = "",
  aspectRatio = "4/3",
}) => {
  const [imgError, setImgError] = useState(false);

  const getCategoryTheme = () => {
    switch (type) {
      case "pc_build":
        return {
          icon: CpuIcon,
          gradient: "from-primary/10 via-muted to-background",
          accent: "text-primary",
          border: "border-primary/20",
          pattern:
            "radial-gradient(circle at 70% 30%, color-mix(in srgb, var(--primary) 15%, transparent) 0%, transparent 60%)",
          label: "Flagship Rig Architecture",
        };
      case "networking":
        return {
          icon: WifiIcon,
          gradient: "from-primary/10 via-muted to-background",
          accent: "text-primary",
          border: "border-primary/20",
          pattern:
            "radial-gradient(circle at 30% 70%, color-mix(in srgb, var(--primary) 15%, transparent) 0%, transparent 60%)",
          label: "Network Infrastructure",
        };
      case "cctv":
        return {
          icon: ShieldAlertIcon,
          gradient: "from-warning/10 via-muted to-background",
          accent: "text-warning",
          border: "border-warning/20",
          pattern:
            "radial-gradient(circle at 60% 40%, color-mix(in srgb, var(--warning) 12%, transparent) 0%, transparent 60%)",
          label: "Surveillance & Security",
        };
      case "server":
        return {
          icon: ServerIcon,
          gradient: "from-primary/10 via-muted to-background",
          accent: "text-primary",
          border: "border-primary/20",
          pattern:
            "radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--primary) 15%, transparent) 0%, transparent 60%)",
          label: "Hypervisor & Rack Systems",
        };
      case "repair":
        return {
          icon: WrenchIcon,
          gradient: "from-danger/10 via-muted to-background",
          accent: "text-danger",
          border: "border-danger/20",
          pattern:
            "radial-gradient(circle at 40% 60%, color-mix(in srgb, var(--danger) 15%, transparent) 0%, transparent 60%)",
          label: "Precision Diagnostics",
        };
      case "laptop":
        return {
          icon: LaptopIcon,
          gradient: "from-primary/10 via-muted to-background",
          accent: "text-primary",
          border: "border-primary/20",
          pattern:
            "radial-gradient(circle at 70% 50%, color-mix(in srgb, var(--primary) 15%, transparent) 0%, transparent 60%)",
          label: "Mobile Computing",
        };
      case "consultant":
        return {
          icon: SparklesIcon,
          gradient: "from-muted via-primary/10 to-background",
          accent: "text-primary",
          border: "border-primary/30",
          pattern:
            "radial-gradient(circle at 50% 30%, color-mix(in srgb, var(--primary) 20%, transparent) 0%, transparent 70%)",
          label: "Verified IT Consultant",
        };
      default:
        return {
          icon: LayersIcon,
          gradient: "from-muted via-muted to-background",
          accent: "text-primary",
          border: "border-border/50",
          pattern:
            "radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--primary) 10%, transparent) 0%, transparent 60%)",
          label: "Technology Solutions",
        };
    }
  };

  const theme = getCategoryTheme();
  const IconComponent = theme.icon;

  const aspectClass =
    aspectRatio === "16/9"
      ? "aspect-[16/9]"
      : aspectRatio === "1/1"
        ? "aspect-square"
        : aspectRatio === "auto"
          ? ""
          : "aspect-[4/3]";

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-muted border ${theme.border} ${aspectClass} ${className} group`}
      style={{ backgroundImage: theme.pattern }}
    >
      {src && !imgError ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs (any host), not optimizable via next/image
        <img
          src={src}
          alt={title || "Technical showcase visual"}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${theme.gradient} flex flex-col justify-between p-6 relative overflow-hidden select-none`}
        >
          {/* Subtle circuit grid texture */}
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          {/* Top metadata tag - unboxed clean typography */}
          <div className="relative z-10 flex items-center justify-between text-xs font-mono text-muted-foreground">
            <span className="flex items-center gap-1.5 tracking-wider uppercase">
              <span
                className={`w-1.5 h-1.5 rounded-full ${theme.accent.replace("text-", "bg-")}`}
              />
              {theme.label}
            </span>
            <span className="text-muted-foreground/70">HABIB·TECH</span>
          </div>

          {/* Center Graphic Icon */}
          <div className="relative z-10 flex flex-col items-center justify-center my-auto py-4">
            <div
              className={`p-4 rounded-2xl bg-muted/80 border ${theme.border} shadow-2xl backdrop-blur-sm transition-transform duration-300 group-hover:scale-110`}
            >
              <IconComponent className={`w-10 h-10 ${theme.accent}`} />
            </div>
          </div>

          {/* Bottom title & specs */}
          <div className="relative z-10">
            {title && (
              <h4 className="text-sm font-semibold text-foreground tracking-tight line-clamp-1 group-hover:text-primary transition-colors">
                {title}
              </h4>
            )}
            {subtitle && (
              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5 font-mono">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
