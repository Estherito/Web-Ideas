"use client";
import { useRef } from "react";
import { films } from "@/lib/assets";
import { range, useProgress } from "@/lib/progress";
import Film from "@/components/ui/Film";
import { Logo } from "./Nav";

/** Closing statement over a slow return to the opening film. */
export default function Closing() {
  const ref = useRef<HTMLElement>(null);
  const a = useRef<HTMLSpanElement>(null);
  const b = useRef<HTMLSpanElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);

  useProgress(ref, (p) => {
    const out = range(p, 0.22, 0.36);
    if (a.current) {
      a.current.style.opacity = String(1 - out);
      a.current.style.transform = `translateY(${-out * 40}px)`;
    }
    const kb = range(p, 0.34, 0.5);
    if (b.current) {
      b.current.style.opacity = String(kb);
      b.current.style.transform = `translateY(${(1 - kb) * 40}px)`;
    }
    if (logo.current) logo.current.style.opacity = String(range(p, 0.6, 0.78));
    if (bg.current) bg.current.style.transform = `scale(${1.15 - p * 0.15})`;
  });

  return (
    <section ref={ref} id="about" data-tone="dark" aria-labelledby="closing-h" className="relative h-[220vh] bg-stone">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        <div ref={bg} className="absolute inset-0 opacity-35 will-change-transform">
          <Film film={films.intelligentWorld} position="60% 30%" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-stone via-stone/30 to-stone" />
        <div className="relative px-5 text-center">
          <h2 id="closing-h" className="t-statement mx-auto grid max-w-[16ch] text-whiteout">
            <span ref={a} className="col-start-1 row-start-1 block">
              They say the sky is the limit.
            </span>
            <span ref={b} className="col-start-1 row-start-1 block" style={{ opacity: 0 }}>
              We believe the sky is <span className="text-lime">our starting point.</span>
            </span>
          </h2>
          <div ref={logo} className="mt-14 flex flex-col items-center gap-4" style={{ opacity: 0 }}>
            <Logo className="text-3xl text-whiteout md:text-4xl" />
            <p className="t-label text-whiteout/60">Intelligence Without Limits.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
