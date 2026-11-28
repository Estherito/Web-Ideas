"use client";
import { useEffect, type RefObject } from "react";

/**
 * Writes scroll progress through a tall section into CSS variables on it:
 *   --p  0..1 progress across the section's scroll length
 *   --e  0..1 eased "frame open" amount (reaches 1 at `openAt`)
 *   --z  0..1 exit amount over the last 20%
 * No React re-renders — styles read the variables directly.
 */
export type Tone = "light" | "dark";

export function useScrollVars(
  ref: RefObject<HTMLElement | null>,
  openAt = 0.32,
  reverse = false,
  tone?: (p: number, e: number) => Tone
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const ease = (x: number) => 1 - Math.pow(1 - x, 3);
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / total));
      const open = ease(Math.min(1, p / openAt));
      const e = reverse ? 1 - ease(Math.min(1, Math.max(0, (p - 0.35) / 0.45))) : open;
      const z = Math.min(1, Math.max(0, (p - 0.8) / 0.2));
      el.style.setProperty("--p", p.toFixed(4));
      el.style.setProperty("--e", e.toFixed(4));
      el.style.setProperty("--z", z.toFixed(4));
      if (tone) el.dataset.tone = tone(p, e);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, openAt, reverse]);
}

/** Tone ("light"/"dark") of whatever section sits under a screen point. */
export function toneAt(x: number, y: number, skip?: Element | null): Tone {
  for (const el of document.elementsFromPoint(x, y)) {
    if (skip && skip.contains(el)) continue;
    const t = el.closest<HTMLElement>("[data-tone]");
    if (t) return (t.dataset.tone as Tone) || "dark";
  }
  return "dark";
}
