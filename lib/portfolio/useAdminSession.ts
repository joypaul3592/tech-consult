"use client";

import { useSyncExternalStore } from "react";
import { authService } from "./authService";

function subscribe(onChange: () => void) {
  window.addEventListener("habib_auth_updated", onChange);
  return () => window.removeEventListener("habib_auth_updated", onChange);
}

/**
 * Whether an admin session exists (sessionStorage).
 * Returns `null` during server rendering / hydration, when it is unknown.
 */
export function useAdminSession(): boolean | null {
  return useSyncExternalStore(
    subscribe,
    () => authService.isAuthenticated(),
    () => null,
  );
}
