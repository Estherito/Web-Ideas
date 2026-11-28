"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Box, Layers, ScanLine } from "lucide-react";
import type { TwinLayout } from "@/lib/twins";
import { useIsMobile } from "@/lib/hooks";
import Stage from "@/components/ui/Stage";

const Twin = dynamic(() => import("@/components/three/Twin"), { ssr: false });

/**
 * Twin viewer + accessible HTML control panel. `autoMorph` ties the
 * physical→digital transformation to scroll position.
 */
export default function TwinExplorer({
  layout,
  autoMorph = true,
  label,
}: {
  layout: TwinLayout;
  autoMorph?: boolean;
  label: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const digital = useRef(0);
  const [mode, setMode] = useState<"auto" | "physical" | "digital">(autoMorph ? "auto" : "digital");
  const [sel, setSel] = useState(-1);
  const [morph, setMorph] = useState(0);
  const mobile = useIsMobile();

  useEffect(() => {
    const on = () => {
      if (mode !== "auto" || !wrap.current) return;
      const r = wrap.current.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.9) - 0.35));
      digital.current = k;
      setMorph(k);
    };
    if (mode === "physical") digital.current = 0;
    if (mode === "digital") digital.current = 1;
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [mode]);

  const zone = sel >= 0 ? layout.zones[sel] : null;
  const shown = mode === "auto" ? morph : mode === "digital" ? 1 : 0;
  const pct = useMemo(() => Math.round(shown * 100), [shown]);

  return (
    <div ref={wrap} className="relative">
      <div className="hud relative h-[70vh] min-h-[480px] w-full touch-pan-y overflow-hidden border border-titanium-line bg-obsidian md:h-[82vh]">
        <Stage
          camera={{ fov: 38, position: layout.overview.camera, near: 0.1, far: 200 }}
          fallback={
            <div className="flex h-full items-center justify-center text-titanium-dim">
              3D view requires WebGL. Use the zone list to explore.
            </div>
          }
        >
          <Twin layout={layout} digital={digital} selected={sel} onSelect={setSel} mobile={mobile} />
        </Stage>

        {/* top bar */}
        <div className="mono pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 text-[10px] text-titanium-dim">
          <span>
            <span className="text-lime">●</span> {label} · digital twin · procedural model
          </span>
          <span>
            Reality → data <span className="text-lime">{pct.toString().padStart(3, "0")}%</span>
          </span>
        </div>

        {/* mode toggle */}
        <div role="group" aria-label="View mode" className="absolute bottom-4 left-4 flex border border-titanium-line bg-obsidian/80 backdrop-blur">
          {(
            [
              ["physical", "Physical", Box],
              ["auto", "Scroll", ScanLine],
              ["digital", "Digital", Layers],
            ] as const
          ).map(([m, l, Icon]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`mono flex items-center gap-1.5 px-3 py-2 text-[10px] transition ${
                mode === m ? "bg-lime text-obsidian" : "text-titanium hover:text-lime"
              }`}
            >
              <Icon size={12} /> {l}
            </button>
          ))}
        </div>
        <p className="mono pointer-events-none absolute right-4 bottom-4 hidden text-[10px] text-titanium-dim md:block">
          Drag to orbit · click a zone
        </p>

        {/* inspector */}
        {zone && (
          <div className="glass absolute top-14 right-4 w-[min(340px,calc(100%-2rem))] p-5" role="region" aria-live="polite" aria-label={`${zone.label} details`}>
            <div className="mono flex items-center justify-between text-[10px]">
              <span className="text-lime">ZONE · {zone.id.toUpperCase()}</span>
              <button onClick={() => setSel(-1)} className="text-titanium-dim hover:text-lime" aria-label="Close zone">
                ✕
              </button>
            </div>
            <h4 className="font-display mt-2 text-2xl">{zone.label}</h4>
            <dl className="mt-4 space-y-2">
              {zone.metrics.map((m) => (
                <div key={m.k} className="flex justify-between border-b border-titanium-line pb-2 text-sm">
                  <dt className="text-titanium-dim">{m.k}</dt>
                  <dd className="font-display tabular-nums">{m.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-l-2 border-lime pl-3 text-sm leading-relaxed text-titanium">{zone.insight}</p>
            <p className="mono mt-4 text-[9px] text-titanium-dim">Illustrative data</p>
          </div>
        )}
      </div>

      {/* accessible zone list (also SEO-crawlable) */}
      <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${label} zones`}>
        {layout.zones.map((z, i) => (
          <li key={z.id}>
            <button
              onClick={() => setSel(sel === i ? -1 : i)}
              aria-pressed={sel === i}
              className={`mono flex items-center gap-2 border px-3 py-2 text-[10px] transition ${
                sel === i ? "border-lime text-lime" : "border-titanium-line text-titanium hover:border-titanium"
              }`}
            >
              {z.label} <ArrowRight size={11} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
