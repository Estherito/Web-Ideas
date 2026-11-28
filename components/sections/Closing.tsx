"use client";
import { useRef } from "react";
import { filmSources, films } from "@/lib/assets";
import { useScrollVars } from "@/lib/scroll";
import { Logo } from "./Nav";

/** Closing statement. Bookends the story with a still from the opening film. */
export default function Closing() {
  const ref = useRef<HTMLElement>(null);
  useScrollVars(ref, 0.3);
  const still = filmSources(films.intelligentWorld).poster;
  return (
    <section ref={ref} data-tone="dark" id="about" aria-labelledby="closing-h" className="relative h-[220vh] bg-stone">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={still}
          alt=""
          aria-hidden
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ transform: "scale(calc(1.25 - var(--p, 0) * 0.25))", opacity: "calc(0.25 + var(--p, 0) * 0.25)", objectPosition: "60% 30%" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-stone via-stone/40 to-stone" />
        <div className="relative px-5 text-center">
          <h2 id="closing-h" className="display text-[11vw] text-whiteout md:text-[7vw]">
            <span className="block" style={{ opacity: "calc(1 - clamp(0, (var(--p, 0) - 0.4) * 4, 0.85))" }}>
              They say the sky is the limit.
            </span>
            <span
              className="block"
              style={{ opacity: "clamp(0, calc((var(--p, 0) - 0.3) * 4), 1)", transform: "translateY(calc((1 - clamp(0, (var(--p, 0) - 0.3) * 4, 1)) * 40px))" }}
            >
              We believe the sky is <span className="text-lime">our starting point.</span>
            </span>
          </h2>
          <div className="mt-14 flex flex-col items-center gap-4" style={{ opacity: "clamp(0, calc((var(--p, 0) - 0.65) * 5), 1)" }}>
            <Logo className="text-3xl text-whiteout md:text-4xl" />
            <p className="mono text-[11px] text-whiteout/60">Intelligence Without Limits.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
