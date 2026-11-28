"use client";
import Reveal from "@/components/ui/Reveal";
import { useInView } from "@/lib/hooks";
import { Kicker, StatusBadge } from "@/components/ui/Badges";

/**
 * Chapter 06 — Embodied intelligence. Designed placeholder: the robotics film
 * is still in production, so this chapter shows a line drawing of a robot arm
 * being traced, rather than substitute footage.
 */
export default function Embodied() {
  const { ref, seen } = useInView<HTMLDivElement>("-20% 0px");
  return (
    <section data-tone="dark" id="embodied" aria-labelledby="embodied-h" className="relative overflow-hidden bg-stone text-whiteout">
      <div className="mx-auto grid max-w-[1680px] gap-16 px-5 py-28 md:px-10 md:py-40 lg:grid-cols-[1fr_1fr] lg:items-center">
        <Reveal>
          <div data-r>
            <Kicker n="06" title="Embodied intelligence" />
          </div>
          <h2 id="embodied-h" data-r className="display mt-8 text-[11vw] md:text-[5.6vw]">
            From digital intelligence to <span className="text-lime">physical capability.</span>
          </h2>
          <p data-r className="mt-8 max-w-lg text-lg leading-relaxed text-whiteout/75">
            Our long-term ambition is to bring intelligence into the physical world: service robots that work beside
            people, respond to instructions and move with care.
          </p>
          <div data-r className="mt-8 flex flex-wrap items-center gap-3">
            <StatusBadge status="concept" className="text-whiteout" />
            <span className="mono text-[10px] text-whiteout/50">Long-term research</span>
          </div>
        </Reveal>

        <div ref={ref} className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] border border-line bg-stone-2">
          <div className="absolute inset-0 [background-image:linear-gradient(#1f1f1b_1px,transparent_1px),linear-gradient(90deg,#1f1f1b_1px,transparent_1px)] [background-size:40px_40px]" />
          <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden>
            <g fill="none" stroke="#f3f3ee" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              {[
                "M120 260 L280 260",
                "M150 260 L150 240 L250 240 L250 260",
                "M200 240 L200 215",
                "M200 215 m-18 0 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0",
                "M210 200 L262 118",
                "M262 118 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0",
                "M252 108 L196 70",
                "M196 70 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0",
                "M188 64 L170 52 M188 76 L170 88 M170 52 L158 60 M170 88 L158 80",
              ].map((d, i) => (
                <path key={i} d={d} pathLength={1} strokeDasharray="1" strokeDashoffset="1" style={{ animation: seen ? `draw 1.6s ${0.2 + i * 0.25}s cubic-bezier(.6,0,.2,1) forwards` : "none" }} />
              ))}
            </g>
            <circle cx="164" cy="70" r="5" fill="#c8f03c" className="signal" style={{ opacity: seen ? 1 : 0, transition: "opacity .4s 2.8s" }} />
            <circle cx="164" cy="70" r="26" fill="none" stroke="#c8f03c" strokeDasharray="3 5" opacity="0.6" />
          </svg>
          <div className="mono absolute top-5 left-5 text-[10px] text-whiteout/60">Chapter 06 · film in production</div>
          <div className="brackets inset-4" />
        </div>
      </div>
    </section>
  );
}
