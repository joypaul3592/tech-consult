"use client";

import React, { useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import type Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

// (ScrollTrigger is registered by the components that use it.)

/* Smooth (inertia) scrolling for the public site, via Lenis.
   - Lenis runs its own frame loop (autoRaf) and every scroll is reported
     to ScrollTrigger (LenisBridge), so all scroll animations stay in sync.
   - Scrollable areas inside modals/panels keep native scrolling: anything
     inside a dialog, an overflow-auto container, or [data-lenis-prevent].
   - Reduced motion: Lenis is not started; the page scrolls natively. */

let instance: Lenis | null = null;

/** Smooth-scroll to an element or y position (falls back to native). */
export function smoothScrollTo(target: HTMLElement | number) {
  if (instance) {
    // Offset by the element's scroll-margin-top (scroll-mt-16 on sections
    // clears the sticky navbar), as native scrollIntoView would.
    const offset =
      typeof target === "number"
        ? 0
        : -(parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
    instance.scrollTo(target, { duration: 1.4, offset });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else target.scrollIntoView();
}

const preventNested = (node: HTMLElement) =>
  !!node.closest(
    "[role='dialog'], [data-lenis-prevent], .overflow-y-auto, .overflow-auto",
  );

/* Lives inside ReactLenis, so it only runs once the Lenis instance
   exists: forwards each scroll to ScrollTrigger and exposes the instance
   to smoothScrollTo(). */
function LenisBridge() {
  const lenis = useLenis(() => ScrollTrigger.update());
  useEffect(() => {
    instance = lenis ?? null;
    if (lenis) ScrollTrigger.refresh();
    return () => {
      instance = null;
    };
  }, [lenis]);
  return null;
}

/* ScrollTrigger measures start/end/pin positions once; it only re-measures
   on window resize. When the page's height changes without a resize
   (images loading, "See more" expanding the services grid, fonts...), pins
   would start/stop at stale positions. Watch the document height and
   refresh (debounced). The height left by the refresh is remembered so the
   refresh itself, which re-applies pin spacing, cannot trigger a loop. */
function useAutoRefresh() {
  useEffect(() => {
    let timer = 0;
    let settledHeight = document.documentElement.scrollHeight;
    const onRefresh = () => {
      settledHeight = document.documentElement.scrollHeight;
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);

    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const h = document.documentElement.scrollHeight;
        if (Math.abs(h - settledHeight) > 1) ScrollTrigger.refresh();
      }, 200);
    });
    observer.observe(document.body);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      ScrollTrigger.removeEventListener("refresh", onRefresh);
    };
  }, []);
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useAutoRefresh();

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced) return <>{children}</>;

  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.09,
        wheelMultiplier: 1,
        prevent: preventNested,
      }}
    >
      <LenisBridge />
      {children}
    </ReactLenis>
  );
}
