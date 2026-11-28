"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { assets } from "@/lib/assets";
import { useIsMobile } from "@/lib/hooks";
import MediaSlot from "@/components/ui/MediaSlot";
import Stage from "@/components/ui/Stage";
import { Logo } from "./Nav";

const Horizon = dynamic(() => import("@/components/three/Horizon"), { ssr: false });

export default function Finale() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [p, setP] = useState(0);
  const mobile = useIsMobile();
  useEffect(() => {
    const on = () => {
      const el = section.current;
      if (!el) return;
      const v = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight)));
      progress.current = v;
      setP(v);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const a = p < 0.42;
  return (
    <section ref={section} id="about" aria-labelledby="finale-h" className="relative h-[280vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <MediaSlot
          asset={assets.finalHorizon}
          showSlate={false}
          placeholder={
            <Stage camera={{ fov: 45, position: [0, 1.08, 0.55], near: 0.01, far: 100 }} fallback={<div className="h-full bg-black" />}>
              <Horizon progress={progress} mobile={mobile} />
            </Stage>
          }
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#030304_100%)]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <div className="mono absolute top-24 text-[11px] text-titanium-dim">
            <span className="text-lime">11</span> — The final horizon
          </div>
          <h2
            id="finale-h"
            className="font-display text-5xl leading-[1] font-semibold tracking-tight transition-all duration-1000 md:text-8xl"
            style={{ opacity: a ? 1 : 0, transform: `translateY(${a ? 0 : -30}px)`, filter: a ? "none" : "blur(8px)" }}
          >
            They say the sky
            <br />
            is the limit.
          </h2>
          <div
            className="absolute px-5 transition-all duration-1000"
            style={{ opacity: !a ? 1 : 0, transform: `translateY(${!a ? 0 : 30}px)` }}
          >
            <p className="font-display text-5xl leading-[1] font-semibold tracking-tight md:text-8xl">
              We believe the sky is
              <br />
              <span className="text-lime">our starting point.</span>
            </p>
            <div
              className="mt-14 flex flex-col items-center transition-all duration-1000"
              style={{ opacity: p > 0.7 ? 1 : 0, transform: `scale(${p > 0.7 ? 1 : 0.96})` }}
            >
              <Logo className="text-3xl text-paper md:text-4xl" />
              <p className="mono mt-4 text-[12px] text-titanium">Intelligence Without Limits.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
