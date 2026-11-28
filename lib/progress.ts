"use client";
import { useEffect, useRef, type RefObject } from "react";

/**
 * Calls `onProgress(p)` (0..1 across a tall section's scroll length) at most once
 * per animation frame. Callers write transforms/opacity straight onto refs, so
 * scrolling never triggers React renders or full-subtree style recalculation.
 */
export function useProgress(ref: RefObject<HTMLElement | null>, onProgress: (p: number) => void) {
  const cb = useRef(onProgress);
  cb.current = onProgress;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const total = Math.max(1, el.offsetHeight - innerHeight);
      cb.current(Math.min(1, Math.max(0, -r.top / total)));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export type Tone = "light" | "dark";

/** Tone ("light"/"dark") of whatever section sits under a screen point. */
export function toneAt(x: number, y: number, skip?: Element | null): Tone {
  for (const el of document.elementsFromPoint(x, y)) {
    if (skip && skip.contains(el)) continue;
    const t = el.closest<HTMLElement>("[data-tone]");
    if (t) return (t.dataset.tone as Tone) || "dark";
  }
  return "dark";
}
