"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { assets } from "@/lib/assets";
import { useIsMobile } from "@/lib/hooks";
import MediaSlot from "@/components/ui/MediaSlot";
import Stage from "@/components/ui/Stage";

const CityScan = dynamic(() => import("@/components/three/CityScan"), { ssr: false });

const LINES = ["What if you knew", "before it happened?"];

export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [p, setP] = useState(0);
  const [t, setT] = useState(0);
  const mobile = useIsMobile();

  useEffect(() => {
    const on = () => {
      const el = section.current;
      if (!el) return;
      const total = el.offsetHeight - innerHeight;
      const v = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total));
      progress.current = v;
      setP(v);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const id = setInterval(() => setT((x) => x + 1), 120);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      clearInterval(id);
    };
  }, []);

  const phase2 = p > 0.45;
  const coverage = Math.min(100, Math.round(8 + p * 92));

  return (
    <section ref={section} id="top" aria-label="What if you knew before it happened?" className="relative h-[260vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <MediaSlot
          asset={assets.realityAwakening}
          showSlate={false}
          placeholder={
            <Stage
              camera={{ fov: 42, position: [0, 9, 27], near: 0.1, far: 200 }}
              fallback={<div className="h-full w-full bg-[radial-gradient(ellipse_at_50%_70%,#1a1f12,#060708_60%)]" />}
            >
              <CityScan progress={progress} mobile={mobile} />
            </Stage>
          }
        />
        {/* vignette + bottom fade */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#060708_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-obsidian to-transparent" />
        <div className="scanline pointer-events-none absolute inset-0 opacity-40" />

        {/* HUD */}
        <div className="mono pointer-events-none absolute top-24 left-5 hidden text-[10px] leading-5 text-titanium-dim md:left-10 md:block">
          <div>
            <span className="text-lime">●</span> LIVE LAYER — CONCEPT RENDER
          </div>
          <div>LAT 6.5244 N · LON 3.3792 E</div>
          <div>OBJECTS RESOLVED {(1824 + Math.floor(p * 40000) + (t % 37)).toLocaleString()}</div>
        </div>
        <div className="mono pointer-events-none absolute top-24 right-5 hidden text-right text-[10px] leading-5 text-titanium-dim md:right-10 md:block">
          <div>REALITY SCAN</div>
          <div className="text-lime">{coverage.toString().padStart(3, "0")}%</div>
          <div className="mt-1 h-px w-32 bg-titanium-line">
            <div className="h-px bg-lime" style={{ width: `${coverage}%` }} />
          </div>
        </div>

        {/* headline */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <div
            className="transition-all duration-700"
            style={{ opacity: phase2 ? 0 : 1, transform: `translateY(${phase2 ? -40 : 0}px)`, filter: phase2 ? "blur(10px)" : "none" }}
          >
            <p className="mono mb-6 text-[11px] text-lime">CHIWIQ — The future of intelligence</p>
            <h1 className="font-display text-[13vw] leading-[0.9] font-semibold tracking-tight md:text-[8.5vw]">
              {LINES.map((l, i) => (
                <span key={l} className="block overflow-hidden">
                  <span
                    className={`block ${i === 1 ? "text-titanium-metal" : "text-paper"} animate-[rise_1.4s_cubic-bezier(.2,.8,.2,1)_both]`}
                    style={{ animationDelay: `${0.3 + i * 0.15}s` }}
                  >
                    {l}
                  </span>
                </span>
              ))}
            </h1>
          </div>
          <div
            className="absolute px-5 transition-all duration-700"
            style={{ opacity: phase2 ? 1 : 0, transform: `translateY(${phase2 ? 0 : 40}px)` }}
            aria-hidden={!phase2}
          >
            <p className="font-display mx-auto max-w-4xl text-4xl leading-tight font-medium md:text-7xl">
              Intelligence that helps you <span className="text-lime">protect what matters.</span>
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a href="#products" className="mono bg-lime px-6 py-3.5 text-[12px] font-semibold text-obsidian transition hover:bg-paper">
                Explore our products
              </a>
              <a href="#story" className="mono border border-titanium/40 px-6 py-3.5 text-[12px] text-paper transition hover:border-lime hover:text-lime">
                Watch the story ↓
              </a>
            </div>
          </div>
        </div>

        <div className="mono absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] text-titanium-dim" style={{ opacity: 1 - p * 3 }}>
          Scroll to scan reality
          <div className="mx-auto mt-3 h-10 w-px overflow-hidden bg-titanium-line">
            <div className="h-4 w-px animate-[drop_1.6s_ease-in-out_infinite] bg-lime" />
          </div>
        </div>
      </div>
    </section>
  );
}
