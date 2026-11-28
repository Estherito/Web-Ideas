"use client";
import { useEffect, useState } from "react";

/** 1.8s boot sequence. Skipped for reduced motion and on repeat visits in a session. */
export default function Boot() {
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("chiwiq-boot") === "1";
      sessionStorage.setItem("chiwiq-boot", "1");
    } catch {}
    if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGone(true);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1600);
      setN(Math.round(k * 100));
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        setDone(true);
        setTimeout(() => setGone(true), 900);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  if (gone) return null;
  const lines = ["Initialising perception", "Resolving physical layer", "Linking intelligence", "Reality online"];
  return (
    <div
      aria-hidden
      onClick={() => setGone(true)}
      className={`fixed inset-0 z-[90] flex flex-col justify-between bg-obsidian p-6 transition-[clip-path] duration-[900ms] ease-[cubic-bezier(.8,0,.2,1)] md:p-10 ${
        done ? "[clip-path:inset(0_0_100%_0)]" : "[clip-path:inset(0_0_0_0)]"
      }`}
    >
      <div className="mono flex justify-between text-[10px] text-titanium-dim">
        <span>CHIWIQ® — Intelligence Without Limits</span>
        <span>Click to skip</span>
      </div>
      <div>
        <div className="mono space-y-1 text-[11px] text-titanium-dim">
          {lines.map((l, i) => (
            <div key={l} style={{ opacity: n > i * 25 ? 1 : 0.15 }}>
              <span className="text-lime">{n > i * 25 + 20 ? "✓" : "·"}</span> {l}
            </div>
          ))}
        </div>
        <div className="font-display mt-6 text-[22vw] leading-[0.8] font-bold tracking-tighter text-paper md:text-[16vw]">
          {n.toString().padStart(3, "0")}
          <span className="text-lime">.</span>
        </div>
        <div className="mt-6 h-px bg-titanium-line">
          <div className="h-px bg-lime" style={{ width: `${n}%` }} />
        </div>
      </div>
    </div>
  );
}
