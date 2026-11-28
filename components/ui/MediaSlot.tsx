"use client";
import { useEffect, useRef } from "react";
import type { Asset } from "@/lib/assets";
import { useInView, useIsMobile, useReducedMotion } from "@/lib/hooks";

/**
 * Renders a manifest asset. If the asset isn't production-ready yet, renders
 * `placeholder` (usually a procedural scene) plus a small slate identifying
 * the asset to be produced — so nothing ever 404s.
 */
export default function MediaSlot({
  asset,
  placeholder,
  className = "",
  showSlate = true,
}: {
  asset: Asset;
  placeholder?: React.ReactNode;
  className?: string;
  showSlate?: boolean;
}) {
  const { ref, inView } = useInView<HTMLDivElement>("0px");
  const vid = useRef<HTMLVideoElement>(null);
  const mobile = useIsMobile();
  const reduced = useReducedMotion();

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (inView && !reduced) v.play().catch(() => {});
    else v.pause();
  }, [inView, reduced]);

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden ${className}`}>
      {asset.ready && asset.kind === "video" ? (
        <video
          ref={vid}
          className="h-full w-full object-cover"
          src={mobile && asset.mobileSrc ? asset.mobileSrc : asset.src}
          poster={asset.poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
        />
      ) : asset.ready ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset.src} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <>
          {placeholder}
          {showSlate && (
            <div className="mono pointer-events-none absolute right-4 bottom-4 z-10 border border-titanium-line bg-obsidian/70 px-3 py-2 text-[9px] leading-relaxed text-titanium-dim backdrop-blur">
              <div className="text-lime">ASSET {asset.id} · PLACEHOLDER</div>
              <div>{asset.tool}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
