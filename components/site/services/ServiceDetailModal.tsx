import React from "react";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  ClockIcon,
  HelpCircleIcon,
  MapPinIcon,
  XIcon,
} from "@/components/icons/Icons";
import { ServiceItem } from "@/types/portfolio";

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onBookService: (service: ServiceItem) => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  onClose,
  onBookService,
}) => {
  if (!service) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-card border border-border/80 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-border bg-card">
          <div>
            <div className="flex items-center gap-2 text-xs text-primary font-mono uppercase tracking-wider mb-1.5">
              <span>{service.categoryLabel}</span>
              <span aria-hidden="true" className="text-muted-foreground/70">
                ·
              </span>
              <span className="text-muted-foreground capitalize">
                {service.mode} Delivery
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
              {service.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            aria-label="Close modal"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-foreground/80">
          {/* Price & Turnaround Summary Bar */}
          <div className="p-4 rounded-xl bg-muted/90 border border-border flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-muted-foreground">
                Consultation Pricing
              </div>
              <div className="text-xl font-bold text-primary font-mono">
                {service.isCustomQuote
                  ? "Custom Scope Quote"
                  : `From ৳${service.startingPriceBDT.toLocaleString()} BDT`}
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-foreground/80">
              <div className="flex items-center gap-1.5">
                <ClockIcon className="w-4 h-4 text-warning" />
                <span>{service.estimatedDuration}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPinIcon className="w-4 h-4 text-success" />
                <span className="capitalize">{service.mode}</span>
              </div>
            </div>
          </div>

          {/* Detailed Overview */}
          <div>
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">
              Service Scope & Philosophy
            </h3>
            <p className="text-foreground leading-relaxed text-sm">
              {service.fullDesc || service.shortDesc}
            </p>
          </div>

          {/* Key Deliverables & Benefits */}
          {service.benefits && service.benefits.length > 0 && (
            <div>
              <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">
                Key Technical Deliverables
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {service.benefits.map((benefit, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-card/50 border border-border/80 text-xs text-foreground"
                  >
                    <CheckCircle2Icon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FAQs Accordion */}
          {service.faqs && service.faqs.length > 0 && (
            <div>
              <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">
                Frequently Asked Questions
              </h3>
              <div className="space-y-2.5">
                {service.faqs.map((faq, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-lg bg-card border border-border/80 text-xs"
                  >
                    <div className="font-semibold text-foreground flex items-center gap-2 mb-1">
                      <HelpCircleIcon className="w-3.5 h-3.5 text-warning" />
                      {faq.question}
                    </div>
                    <p className="text-foreground/80 pl-5.5 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-border bg-card flex items-center justify-between gap-4">
          <div className="text-xs text-muted-foreground hidden sm:block">
            <span>Guaranteed independent advice · No vendor kickbacks</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-foreground/80 hover:text-foreground rounded-lg bg-accent hover:bg-accent transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onBookService(service);
              }}
              className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg shadow-md transition-all active:scale-95"
            >
              <span>Book Consultation for this Service</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
