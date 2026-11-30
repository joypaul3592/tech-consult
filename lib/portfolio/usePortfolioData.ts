"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_PORTFOLIO_DATA, storageService } from "./storageService";

export type PortfolioData = typeof DEFAULT_PORTFOLIO_DATA;

const UPDATE_EVENTS = [
  "habib_content_updated",
  "habib_auth_updated",
  "storage",
];

const readAll = (): PortfolioData => ({
  settings: storageService.getSettings(),
  services: storageService.getServices(),
  projects: storageService.getProjects(),
  skills: storageService.getSkills(),
  experience: storageService.getExperience(),
  education: storageService.getEducation(),
  certifications: storageService.getCertifications(),
  blogPosts: storageService.getBlogPosts(),
  inquiries: storageService.getInquiries(),
});

// useSyncExternalStore needs a referentially stable snapshot, so cache it and
// only re-read storage when one of the update events fires.
let snapshot: PortfolioData | null = null;

function subscribe(onChange: () => void) {
  const handler = () => {
    snapshot = readAll();
    onChange();
  };
  UPDATE_EVENTS.forEach((e) => window.addEventListener(e, handler));
  return () =>
    UPDATE_EVENTS.forEach((e) => window.removeEventListener(e, handler));
}

const getSnapshot = () => (snapshot ??= readAll());
const getServerSnapshot = () => DEFAULT_PORTFOLIO_DATA;

/** Live portfolio content from localStorage (synced with the server DB). */
export function usePortfolioData(): PortfolioData {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Force every subscriber to re-read storage. */
export function refreshPortfolioData() {
  window.dispatchEvent(new Event("habib_content_updated"));
}
