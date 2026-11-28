"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { filmSources } from "@/lib/assets";
import { useMedia } from "@/lib/media";

/** Full-screen theater with sound and native controls. Esc or ✕ closes it. */
export default function Theater() {
  const { theater, closeTheater } = useMedia();
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!theater) return;
    close.current?.focus();
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && closeTheater();
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [theater, closeTheater]);
  if (!theater) return null;
  const src = filmSources(theater);
  return (
    <div role="dialog" aria-modal="true" aria-label={`${theater.chapter} film`} className="theater fixed inset-0 z-[90] flex items-center justify-center bg-black">
      <video className="h-full w-full object-contain" src={src.mp4} poster={src.poster} autoPlay controls playsInline loop />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-5 md:p-8">
        <div className="mono text-[11px] text-whiteout/80">
          <span className="text-lime">{theater.id}</span> — {theater.chapter}
        </div>
      </div>
      <button
        ref={close}
        onClick={closeTheater}
        aria-label="Close film"
        className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-whiteout text-stone transition hover:bg-lime md:top-6 md:right-6"
      >
        <X size={18} />
      </button>
    </div>
  );
}
