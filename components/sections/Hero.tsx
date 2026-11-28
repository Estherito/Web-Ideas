"use client";
import { useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { films } from "@/lib/assets";
import { useScrollVars } from "@/lib/scroll";
import Film from "@/components/ui/Film";

/**
 * Chapter 01 — Intelligent world.
 * Opens full-bleed. As the visitor scrolls, the city contracts into a window
 * on Whiteout and the headline hands over to the promise.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  useScrollVars(ref, 0.32, true, (_p, e) => (e < 0.85 ? "light" : "dark"));

  return (
    <section ref={ref} data-tone="dark" id="top" aria-labelledby="hero-h" className="relative h-[240vh] bg-whiteout">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* the world */}
        <div className="frame absolute inset-0">
          <Film film={films.intelligentWorld} eager position="40% 50%" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone via-stone/20 to-stone/40" />
          <div className="sweep pointer-events-none absolute inset-x-0 top-0 h-px bg-lime shadow-[0_0_24px_4px_rgba(200,240,60,0.5)]" />
        </div>

        {/* phase 1 — the question */}
        <div
          className="absolute inset-x-0 bottom-0 px-5 pb-10 md:px-10 md:pb-14"
          style={{ opacity: "calc(1 - var(--p, 0) * 4)", transform: "translateY(calc(var(--p, 0) * -120px))" }}
        >
          <div className="mx-auto flex max-w-[1680px] flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <h1 id="hero-h" className="display text-[15vw] text-whiteout md:text-[9.5vw] lg:text-[8.2vw]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="rise block" style={{ animationDelay: "0.2s" }}>
                  What if you knew
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="rise block" style={{ animationDelay: "0.35s" }}>
                  before it <span className="text-lime">happened?</span>
                </span>
              </span>
            </h1>
            <div className="flex max-w-sm flex-col gap-6 lg:pb-4">
              <p className="text-lg leading-relaxed text-whiteout/80">
                CHIWIQ builds intelligence that helps people understand their operations, prevent avoidable losses and act
                earlier.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="#products" className="mono group inline-flex items-center gap-2 rounded-full bg-lime px-5 py-3 text-[11px] font-medium text-stone">
                  CROP &amp; CIRP <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <a href="#story" className="mono inline-flex items-center gap-2 rounded-full border border-whiteout/40 px-5 py-3 text-[11px] text-whiteout backdrop-blur transition hover:border-whiteout">
                  Begin the story <ArrowDown size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* HUD */}
        <div className="mono pointer-events-none absolute top-24 right-5 hidden text-right text-[10px] leading-5 text-whiteout/70 md:right-10 md:block" style={{ opacity: "calc(1 - var(--p, 0) * 5)" }}>
          <div>
            <span className="signal mr-2 inline-block h-1.5 w-1.5 rounded-full bg-lime" />
            Chapter 01 · Intelligent world
          </div>
          <div>6.5244° N · 3.3792° E</div>
        </div>

        {/* phase 2 — the promise, revealed on Whiteout around the shrinking window */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[3.5vh] text-center text-stone md:top-[5vh]"
          style={{ opacity: "clamp(0, calc((var(--p, 0) - 0.45) * 5), 1)" }}
        >
          <p className="mono text-[10px] text-ash-dark md:text-[11px]">CHIWIQ — Intelligence Without Limits</p>
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[2.5vh] px-5 text-center text-stone md:bottom-[4vh]"
          style={{ opacity: "clamp(0, calc((var(--p, 0) - 0.5) * 5), 1)", transform: "translateY(calc((1 - clamp(0, (var(--p, 0) - 0.5) * 5, 1)) * 30px))" }}
        >
          <p className="display text-[6.5vw] md:text-[3.6vw]">
            Intelligence that helps you protect what matters.
          </p>
        </div>
      </div>
    </section>
  );
}
