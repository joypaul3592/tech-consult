import type { InquiryStatus } from "@/types/portfolio";
import type { Tone } from "./ui";

export const INQUIRY_STATUS: {
  id: InquiryStatus;
  label: string;
  tone: Tone;
}[] = [
  { id: "new", label: "New", tone: "primary" },
  { id: "contacted", label: "Contacted", tone: "warning" },
  { id: "in_progress", label: "In progress", tone: "warning" },
  { id: "quoted", label: "Quoted", tone: "neutral" },
  { id: "completed", label: "Completed", tone: "success" },
  { id: "cancelled", label: "Cancelled", tone: "danger" },
];

export const statusOf = (id: InquiryStatus) =>
  INQUIRY_STATUS.find((s) => s.id === id) ?? INQUIRY_STATUS[0];
